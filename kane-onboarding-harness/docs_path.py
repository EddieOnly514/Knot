#!/usr/bin/env python3
"""Docs-path harness: mimics a person (or agent) typing the commands in Kane CLI's
official docs, and checks one rule for every step: the user must never be stuck.
A step passes if it works, or if its output tells the user exactly what to do next.

  python3 docs_path.py run [--version 0.10.19] [--skip-runs]   # one scorecard
  python3 docs_path.py loop                                     # re-run whenever npm has a new version
  python3 docs_path.py report                                   # compare scorecards across versions

Existing-account steps need LT_USERNAME / LT_ACCESS_KEY in the environment (never printed).
Each case carries the telemetry metric it explains, so a fix can be confirmed in the data.
"""
import argparse, json, os, pty, re, select, shutil, signal, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).parent
WORK = Path(os.environ.get("KANE_HARNESS_WORK", "/tmp/kane-docs-path"))
RESULTS = Path(os.environ.get("KANE_HARNESS_RESULTS", HERE / "results"))
DOCS = "https://www.testmuai.com/docs/kane-cli-%s.md"
SECRETS = [v for v in (os.environ.get("LT_USERNAME"), os.environ.get("LT_ACCESS_KEY")) if v]

def redact(s):
    for v in SECRETS: s = s.replace(v, "<redacted>")
    s = re.sub(r"eyJ[\w.-]{20,}", "<jwt>", s)
    s = re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+", "<email>", s)
    s = re.sub(r"(code_challenge|state|client_id)=[\w.-]+", r"\1=<x>", s)
    s = re.sub(r"/share/[\w-]+", "/share/<token>", s)
    return re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]", "", s)

def sh(cmd, env, tty=False, timeout=30, display=False):
    """Run a command line the way a user would. tty=True gives it a real terminal."""
    if display and sys.platform.startswith("linux"): cmd = "xvfb-run -a " + cmd   # macOS and Windows have a screen
    t0 = time.time(); out = b""
    if tty:
        pid, fd = pty.fork()
        if pid == 0:
            os.execvpe("bash", ["bash", "-c", cmd], env)
        code = None
        while time.time() - t0 < timeout:
            r, _, _ = select.select([fd], [], [], 0.5)
            if r:
                try: d = os.read(fd, 65536)
                except OSError: d = b""
                if not d: break
                out += d
            p, st = os.waitpid(pid, os.WNOHANG)
            if p: code = os.waitstatus_to_exitcode(st); break
        if code is None:
            try: os.kill(pid, signal.SIGKILL); os.waitpid(pid, 0)
            except OSError: pass
            code = "timeout"
    else:
        p = subprocess.Popen(["bash", "-c", cmd], env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                             stderr=subprocess.STDOUT, start_new_session=True)
        try: out, _ = p.communicate(timeout=timeout); code = p.returncode
        except subprocess.TimeoutExpired:
            os.killpg(p.pid, signal.SIGKILL); out, _ = p.communicate(); code = "timeout"
    return code, redact(out.decode("utf8", "ignore")), round(time.time() - t0, 1)

# ---- pass rules -------------------------------------------------------------
NEXT_LOGIN = r"kane-cli login"
def names(rx):      return lambda c, o: bool(re.search(rx, o))
def ok():           return lambda c, o: c == 0
def ok_and(rx):     return lambda c, o: c == 0 and bool(re.search(rx, o))
def run_passed():   # agent mode: the run_end line; terminal mode: a pass with no failure on screen
    return lambda c, o: '"status":"passed"' in o or ('"type":"run_end"' not in o and bool(re.search(r"(?i)\bpassed\b", o)) and not re.search(r"(?i)\bfailed\b|✗|could not|wrong link", o))
def explained():    # a failure is fine if it says something a person can act on
    return lambda c, o: c == 0 or bool(re.search(r'(?im)"type":"error"|^(error|failed|.*not (supported|installed|found))',
                                                 re.sub(r"(?im)^.*skill.*$", "", o)))   # the skill-update notice is not an explanation

def cases(skip_runs):
    out_ = "signed_out"; in_ = "signed_in"
    C = [
     # id, state, tty, display, command, rule, timeout, what the user wants, metric it explains
     ("whoami-signed-out", out_, 0, 0, "kane-cli whoami", names(NEXT_LOGIN), 20, "Am I signed in? If not, how?",
        "266 signed-out machines got whoami exit 1; 71 left right after it"),
     ("config-signed-out", out_, 0, 0, "kane-cli config show", names(NEXT_LOGIN), 20, "Check setup",
        "29 signed-out machines' last command was config"),
     ("balance-signed-out", out_, 0, 0, "kane-cli balance", names(NEXT_LOGIN), 20, "Check credits", "28 left after balance exit 2"),
     ("run-signed-out", out_, 0, 0, 'kane-cli run "Open https://example.com" --agent --headless', names(NEXT_LOGIN + r"[\s\S]*(free|No account)"), 30,
        "Just try a test", "46 signed-out machines tried run"),
     ("login-no-terminal", out_, 0, 0, "kane-cli login", names(r"https://\S+"), 20, "Agent runs the docs' sign-in command: needs a link to hand the user",
        "147 machines had login exit 1 with no reason logged"),
     ("login-oauth-no-browser", out_, 0, 0, "PATH=$NOOPEN kane-cli login --oauth", names(r"https://accounts\.\S+"), 15,
        "Sign in over SSH / in a container: needs a link", "about 95 machines tried login and never got in"),
     ("login-oauth-prints-link", out_, 0, 0, "PATH=$FAKEOPEN:$PATH kane-cli login --oauth", names(r"https://accounts\.\S+"), 15,
        "Browser opened in the wrong place or not at all: needs a link to copy", "47 machines killed login (exit 143)"),
     ("login-wizard-default", out_, 1, 0, "kane-cli login", names(r"(?i)(❯|>|›)\s*(oauth|browser)"), 12,
        "Quickstart says `kane-cli login` opens the browser", "27% take over 10 minutes to sign in"),
     ("login-bad-key", out_, 0, 0, "kane-cli login --username nobody --access-key wrong", names(r"(?i)not valid|invalid|incorrect"), 30, "Typo in the key", ""),
     ("no-account-path", out_, 0, 0, "kane-cli login --help", names(r"(?i)no account|sign ?up|free-onboarding|free trial"), 20, "I have no account. What now?",
        "about 85 machines never tried login at all"),
     ("help-start-here", out_, 0, 0, "kane-cli --help | head -30", names(r"(?m)^\s+run |kane-cli run"), 20, "What do I type first?",
        "about 110 users signed in and never ran a test"),
     ("bare-command-hint", out_, 0, 0, "kane-cli", lambda c, o: 'kane-cli run' in o and 'kane-cli "objective"' not in o, 20,
        "Agent runs kane-cli with no arguments", "run exit 2: 170+ users"),
     ("login-existing-account", in_, 0, 0, 'kane-cli login --username "$LT_USERNAME" --access-key "$LT_ACCESS_KEY"', ok(), 60, "Sign in with my account", ""),
     ("login-says-next-step", in_, 0, 0, 'kane-cli login --username "$LT_USERNAME" --access-key "$LT_ACCESS_KEY"', ok_and(r"kane-cli run"), 60,
        "I'm in. What now?", "about 110 users signed in and never ran a test"),
     ("whoami-signed-in", in_, 0, 0, "kane-cli whoami", ok(), 30, "Confirm sign-in", "52 signed-in machines got whoami exit 1"),
     ("balance-signed-in", in_, 0, 0, "kane-cli balance", ok(), 30, "Check credits", ""),
     ("typo-timeout", in_, 0, 0, 'kane-cli run "Open https://example.com" --agent --headless --timeout abc',
        lambda c, o: '"type":"run_end"' not in o and bool(re.search(r"(?i)timeout", o)), 20, "Mistyped a flag", "run exit 2: 170+ users"),
     ("bad-browser", in_, 0, 0, 'kane-cli run "Open https://example.com" --agent --headless --browser firefox', explained(), 60,
        "Try Firefox", "run exit 2 with no reason logged"),
     ("old-habit-objective", in_, 0, 0, 'kane-cli "Open https://example.com"', names(r'kane-cli run "'), 20, "Forgot the word run", ""),
    ]
    R = [
     ("no-screen-no-headless", in_, 0, 0, 'kane-cli run "Open https://example.com and confirm the heading says Example Domain" --agent --timeout 120',
        lambda c, o: run_passed()(c, o) or "--headless" in o, 150, "Agent in a container forgets --headless", "run exit 2: 170+ users"),
     ("no-url", in_, 0, 0, 'kane-cli run "Verify the homepage loads" --agent --headless --timeout 120', names(r"--url"), 150,
        "Quickstart example with no site named", "first test fails for 29%"),
     ("quickstart-example-1", in_, 1, 1, QUICK.get(1, "kane-cli run \"Click the 'More information' link\" --url https://example.com"), run_passed(), 200,
        "Paste the quickstart's first test, on a desktop", "first test fails for 29%"),
     ("prompt-proof-run", in_, 0, 0, 'kane-cli run "Go to https://ecommerce-playground.lambdatest.io and verify the search box is visible" --agent --headless --timeout 120',
        run_passed(), 200, "The setup prompt's proof-it-works test", "52% of signed-in users reach a pass"),
     ("localhost", in_, 0, 0, 'kane-cli run "Open http://localhost:8765 and confirm a directory listing is shown" --agent --headless --timeout 120',
        run_passed(), 200, "Test my own app on localhost", "67 users failed on unreachable/localhost sites"),
    ]
    return C + ([] if skip_runs else R)

QUICK = {}
def fetch_docs():
    d = WORK / "docs"; d.mkdir(parents=True, exist_ok=True); txt = {}
    for p in ("installation", "quickstart", "authentication", "claude-code", "codex"):
        try:
            txt[p] = subprocess.run(["curl", "-sfL", "-m", "30", DOCS % p], capture_output=True, text=True, check=True).stdout
            (d / f"{p}.md").write_text(txt[p])
        except Exception as e: txt[p] = ""; print("docs fetch failed", p, e)
    txt["AGENTS"] = subprocess.run(["curl", "-sfL", "-m", "30", "https://www.testmuai.com/kane-cli-agent/AGENTS.md"], capture_output=True, text=True).stdout
    runs = re.findall(r'kane-cli run "[^"\n]+"(?: --url \S+)?', txt.get("quickstart", ""))
    runs = [r for r in runs if "your objective" not in r]
    for i, r in enumerate(runs, 1): QUICK[i] = r
    return txt

def doc_checks(txt, kane_pkg, version):
    res = []
    def add(i, okv, want, got, metric=""): res.append(dict(id=i, state="docs", passed=bool(okv), want=want, output=got, metric=metric, cmd="(read the docs)"))
    launcher = (kane_pkg / "bin/kane-cli.cjs").read_text() if (kane_pkg / "bin/kane-cli.cjs").exists() else ""
    m = re.search(r"MIN_MAJOR\s*=\s*(\d+)", launcher); need = m.group(1) if m else "?"
    d = re.search(r"Node\.js (\d+)", txt["installation"]); says = d.group(1) if d else "?"
    add("docs-node-version", need == says, "Install page names the Node version the CLI really needs", f"docs say {says}, CLI needs {need}")
    v = re.search(r"kane-cli --version[\s\S]{0,200}?\n(\d+\.\d+\.\d+)", txt["installation"]); shown = v.group(1) if v else "?"
    add("docs-sample-version", shown.split(".")[:2] == version.split(".")[:2], "Sample output looks like what the user sees", f"docs show {shown}, real {version}")
    for p in ("quickstart", "authentication"):
        add(f"docs-{p}-no-account", re.search(r"(?i)no account|sign ?up|free trial|create an account", txt[p]), f"{p} page tells a person with no account what to do",
            "mentioned" if re.search(r"(?i)no account|sign ?up|free trial|create an account", txt[p]) else "not mentioned", "about 85 machines never tried login")
    prompt = (HERE / "prompts/v0_official.txt").read_text()
    conflict = "own terminal" in prompt and re.search(r"run `kane-cli login --oauth` for them", txt["AGENTS"])
    add("docs-prompt-agrees-with-agents-md", not conflict, "Setup prompt and AGENTS.md give the same sign-in instruction",
        "prompt: user signs in themselves; AGENTS.md: agent runs login" if conflict else "agree")
    add("docs-headless-mentioned", "--headless" in txt["quickstart"], "Quickstart tells container/SSH users about --headless",
        "mentioned" if "--headless" in txt["quickstart"] else "not mentioned", "run exit 2: 170+ users")
    return res

def install(version):
    d = WORK / f"cli-{version}"
    if not (d / "node_modules/.bin/kane-cli").exists():
        d.mkdir(parents=True, exist_ok=True)
        subprocess.run(["npm", "install", "--silent", "--prefix", str(d), f"@testmuai/kane-cli@{version}"], check=True)
    return d

def latest():
    return subprocess.run(["npm", "view", "@testmuai/kane-cli", "version"], capture_output=True, text=True).stdout.strip()

def run(version, skip_runs):
    version = version or latest(); d = install(version); txt = fetch_docs()
    homes = {s: WORK / f"home-{version}-{s}" for s in ("signed_out", "signed_in")}
    for h in homes.values(): shutil.rmtree(h, ignore_errors=True); h.mkdir(parents=True)
    fake = WORK / "fakeopen"; fake.mkdir(exist_ok=True)
    for n in ("xdg-open", "open"): (fake / n).write_text("#!/bin/sh\nexit 0\n"); (fake / n).chmod(0o755)
    noopen = WORK / "noopen"; noopen.mkdir(exist_ok=True)   # PATH with the CLI and basics but no opener
    for n in ("kane-cli",): 
        if not (noopen / n).exists(): os.symlink(d / "node_modules/.bin/kane-cli", noopen / n)
    for n in ("node", "bash", "sh", "env", "head"):
        p = shutil.which(n)
        if p and not (noopen / n).exists(): os.symlink(p, noopen / n)
    have_creds = len(SECRETS) == 2
    srv = subprocess.Popen([sys.executable, "-m", "http.server", "8765"], cwd=str(fake), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    results = doc_checks(txt, d / "node_modules/@testmuai/kane-cli", version)
    try:
        for cid, state, tty, disp, cmd, rule, to, want, metric in cases(skip_runs):
            if state == "signed_in" and not have_creds:
                results.append(dict(id=cid, state=state, passed=None, want=want, output="skipped: LT_USERNAME / LT_ACCESS_KEY not set", metric=metric, cmd=cmd)); continue
            env = dict(os.environ, HOME=str(homes[state]), PATH=f"{d}/node_modules/.bin:" + os.environ["PATH"], NOOPEN=str(noopen), FAKEOPEN=str(fake))
            env.pop("DISPLAY", None)
            if state == "signed_out": env.pop("LT_USERNAME", None); env.pop("LT_ACCESS_KEY", None)
            code, out, secs = sh(cmd, env, tty=bool(tty), timeout=to, display=bool(disp))
            passed = bool(rule(code if code != "timeout" else 124, out))
            results.append(dict(id=cid, state=state, tty=bool(tty), cmd=redact(cmd), exit=code, secs=secs, passed=passed, want=want, metric=metric, output=re.sub(r"[─│╭╮╰╯ ]{3,}", " ", out)[-2500:]))
            print(f"{'PASS' if passed else 'STUCK':5} {cid:28} exit={code} {secs}s", flush=True)
    finally:
        srv.kill()
        subprocess.run(["pkill", "-9", "-f", str(d)], capture_output=True)   # login --oauth ignores SIGTERM
    scored = [r for r in results if r["passed"] is not None]
    RESULTS.mkdir(parents=True, exist_ok=True)
    card = dict(platform=sys.platform, version=version, date=time.strftime("%Y-%m-%d"), total=len(scored), passed=sum(r["passed"] for r in scored),
                skipped=len(results) - len(scored), results=results)
    out = RESULTS / f"docs_path_{version}.json"; out.write_text(json.dumps(card, indent=1))
    print(f"\n{card['passed']}/{card['total']} steps leave the user unstuck on {version} ({card['skipped']} skipped) -> {out}")
    return card

def report():
    cards = sorted((json.loads(p.read_text()) for p in RESULTS.glob("docs_path_*.json")), key=lambda c: [int(x) for x in c["version"].split(".")])
    if not cards: return print("no scorecards yet")
    ids = [r["id"] for r in cards[-1]["results"]]
    L = ["# Docs-path scorecard", "", "A step passes if it works or tells the user exactly what to do next.", "",
         "| Step | What the user wants | " + " | ".join(c["version"] for c in cards) + " | Data it explains |", "|---|---|" + "---|" * (len(cards) + 1)]
    for i in ids:
        row = []; want = metric = ""
        for c in cards:
            r = next((r for r in c["results"] if r["id"] == i), None)
            row.append("–" if not r or r["passed"] is None else ("pass" if r["passed"] else "**stuck**"))
            if r: want, metric = r["want"], r["metric"]
        L.append(f"| {i} | {want} | " + " | ".join(row) + f" | {metric} |")
    L += ["", "| Version | Score |", "|---|---|"] + [f"| {c['version']} ({c['date']}) | {c['passed']}/{c['total']} |" for c in cards]
    (RESULTS.parent / ("DOCS_PATH_REPORT.md" if RESULTS == HERE / "results" else f"DOCS_PATH_REPORT_{RESULTS.name}.md")).write_text("\n".join(L) + "\n"); print("\n".join(L[-len(cards) - 2:]))

def loop(interval):
    while True:
        v = latest()
        if v and not (RESULTS / f"docs_path_{v}.json").exists(): run(v, False); report()
        time.sleep(interval)

if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("cmd", choices=["run", "loop", "report"])
    a.add_argument("--version"); a.add_argument("--skip-runs", action="store_true"); a.add_argument("--interval", type=int, default=21600)
    g = a.parse_args()
    if g.cmd == "run": run(g.version, g.skip_runs); report()
    elif g.cmd == "report": report()
    else: loop(g.interval)
