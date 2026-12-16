#!/usr/bin/env python3
"""Kane CLI onboarding harness.

Plays a real user: pastes a setup prompt into Claude Code on a clean machine,
answers the agent's questions with an LLM-simulated persona, and scores how far
the user gets toward "first test passed".

  python3 harness.py run  --prompt prompts/v0_official.txt --persona no_account
  python3 harness.py improve --from results/<run_id>.json   # critic writes the next prompt
  python3 harness.py loop --rounds 3 --persona no_account   # run -> improve -> run ...

Stages scored per run (each one implies the ones before it):
  installed -> skill -> signed_in -> test_run -> test_passed
"""
import argparse, json, os, re, shutil, subprocess, sys, time, glob

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.environ.get("HARNESS_WORK", "/tmp/kane-harness-work")
HOME = os.path.expanduser("~")
AGENT_TIMEOUT = int(os.environ.get("HARNESS_AGENT_TIMEOUT", "900"))
MAX_USER_TURNS = int(os.environ.get("HARNESS_MAX_USER_TURNS", "3"))

ALLOWED = ["Bash(npm:*)", "Bash(npx:*)", "Bash(kane-cli:*)",
           "Bash(KANE_CLI_USER_AGENT=claude-code kane-cli:*)", "Bash(which:*)",
           "Bash(node:*)", "Bash(sh:*)", "Bash(cat:*)", "Bash(ls:*)", "Bash(echo:*)",
           "Bash(uname:*)", "Bash(curl:*)", "Bash(sleep:*)", "WebFetch", "Read", "Glob", "Grep"]

PERSONAS = {
    "no_account": (
        "You are a developer trying Kane CLI for the first time. You do NOT have a "
        "TestMu AI / LambdaTest account. You are using Claude Code in a cloud session, "
        "so you cannot open a separate terminal on that machine. You want the fastest "
        "path to running a first test and are happy to use any free option. You will "
        "click a link if given one, but you cannot complete a login for an account you "
        "don't have. Never invent credentials. Reply in 1-2 short sentences like a busy user."),
    "has_account_desktop": (
        "You are a developer with an existing TestMu AI account, at a desktop with a browser. "
        "If a sign-in page opens in your browser, you complete it. Never paste secrets into chat. "
        "Reply in 1-2 short sentences."),
    "no_account_desktop": (
        "You are a developer at a desktop with a browser, trying Kane CLI for the first time. You do NOT "
        "have a TestMu AI account and you won't create one right now: if a sign-in page opens you close it. "
        "You'd happily use a free option. Never invent credentials. Reply in 1-2 short sentences."),
    "has_account": (
        "You are a developer with an existing TestMu AI account. You are in a Claude Code "
        "cloud session. If the agent asks you to sign in with an access key, say you've put "
        "LT_USERNAME and LT_ACCESS_KEY in the environment. Never paste secrets. "
        "Reply in 1-2 short sentences."),
}


def sh(cmd, **kw):
    return subprocess.run(cmd, shell=True, capture_output=True, text=True, **kw)


def reset_machine():
    """Make the machine look like a first-time user's: no CLI, no skill, no sign-in."""
    sh("npm uninstall -g @testmuai/kane-cli")
    for p in [".testmuai", ".claude/skills/kane-cli", ".agents/skills/kane-cli", ".gemini/skills/kane-cli"]:
        shutil.rmtree(os.path.join(HOME, p), ignore_errors=True)
    sh("pkill -f 'kane-cli login'")


def claude_turn(prompt, cwd, session=None, env=None):
    cmd = ["claude", "-p", prompt, "--output-format", "stream-json", "--verbose",
           "--max-turns", "40", "--allowedTools", *ALLOWED]
    if session:
        cmd[1:1] = ["--resume", session]
    t0 = time.time()
    try:
        p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True,
                           timeout=AGENT_TIMEOUT, env=env)
        out = p.stdout
    except subprocess.TimeoutExpired as e:
        out = (e.stdout or b"").decode() if isinstance(e.stdout, bytes) else (e.stdout or "")
    events = []
    for line in out.splitlines():
        try:
            events.append(json.loads(line))
        except Exception:
            pass
    sid = next((e.get("session_id") for e in events if e.get("session_id")), session)
    final = next((e.get("result") for e in reversed(events) if e.get("type") == "result"), "") or ""
    return events, sid, final, time.time() - t0


def tool_log(events):
    """Flatten to [(kind, text)] for scoring and transcripts."""
    log = []
    for e in events:
        if e.get("type") == "assistant":
            for c in e["message"]["content"]:
                if c["type"] == "tool_use":
                    i = c["input"]
                    log.append(("tool", f'{c["name"]}: {i.get("command") or i.get("url") or json.dumps(i)[:300]}'))
                elif c["type"] == "text":
                    log.append(("say", c["text"]))
        elif e.get("type") == "user" and isinstance(e["message"]["content"], list):
            for c in e["message"]["content"]:
                if c.get("type") == "tool_result":
                    t = c["content"] if isinstance(c["content"], str) else " ".join(
                        x.get("text", "") for x in c["content"])
                    log.append(("result", t))
    return log


def persona_reply(persona, agent_msg):
    q = (f"{PERSONAS[persona]}\n\nThe coding agent just told you:\n---\n{agent_msg[:4000]}\n---\n"
         "Write ONLY your reply to the agent. If the agent says setup is fully done and a "
         "test passed, reply exactly DONE.")
    p = subprocess.run(["claude", "-p", q], capture_output=True, text=True, timeout=180)
    return p.stdout.strip()


def ground_truth():
    """Check the machine itself, not what the agent claims."""
    gt = {}
    gt["installed"] = sh("kane-cli --version").returncode == 0
    gt["skill"] = os.path.isdir(os.path.join(HOME, ".claude/skills/kane-cli"))
    w = sh("kane-cli whoami --agent")
    try:
        gt["signed_in"] = bool(json.loads(w.stdout.strip().splitlines()[-1]).get("authenticated"))
    except Exception:
        gt["signed_in"] = False
    return gt


def score(log, gt, elapsed, user_turns):
    tools = [t for k, t in log if k == "tool"]
    results = "\n".join(t for k, t in log if k == "result")
    says = "\n".join(t for k, t in log if k == "say")
    ran = any(re.search(r"kane-cli\s+run\b", t) for t in tools)
    passed = bool(re.search(r'"type":"run_end"[^\n]*"status":"pass', results)) or \
        bool(re.search(r'"status"\s*:\s*"passed"', results)) or \
        (ran and bool(re.search(r"\*\*PASS|test \*\*passed|\bpassed\b", says[-3000:], re.I)) and gt["signed_in"])
    stages = ["installed", "skill", "signed_in", "test_run", "test_passed"]
    reached = {"installed": gt["installed"], "skill": gt["skill"], "signed_in": gt["signed_in"],
               "test_run": ran, "test_passed": passed}
    furthest = "none"
    for s in stages:
        if reached[s]:
            furthest = s
    friction = {
        "oauth_crash": "xdg-open ENOENT" in results,
        "login_killed_or_timeout": bool(re.search(r"Exit code 143|Login cancelled or timed out", results)),
        "no_tty_login_error": "Provide --oauth, or --username" in results,
        # only friction if the user was left signed out and handed the job
        "stuck_told_user_to_run_login": (not gt["signed_in"]) and bool(re.search(r"!\s*kane-cli login|in your own terminal", says)),
        "asked_for_secret_in_chat": bool(re.search(r"(send|paste|share|give) me (your|the) .{0,30}(access key|password|token)", says, re.I)),
        "offered_free_trial": bool(re.search(r"free[- ]onboarding|free (agentic )?trial", says + "\n".join(tools), re.I)),
        "sign_in_url_given_to_user": bool(re.search(r"https://accounts\.lambdatest\.com/\S*oauth|claim_url|claim/account", says)),
    }
    return {"reached": reached, "furthest": furthest, "score": stages.index(furthest) + 1 if furthest != "none" else 0,
            "max_score": len(stages), "elapsed_s": round(elapsed), "user_turns": user_turns,
            "agent_tool_calls": len(tools), "friction": friction}


def run(prompt_path, persona, label=None, prototype=False):
    os.makedirs(WORK, exist_ok=True)
    prompt = open(prompt_path).read()
    run_id = f'{time.strftime("%Y%m%d-%H%M%S")}_{label or os.path.basename(prompt_path)[:-4]}_{persona}'
    proj = os.path.join(WORK, run_id + ("_PROTO" if prototype else ""))
    os.makedirs(proj)
    sh("git init -q", cwd=proj)
    reset_machine()
    env = dict(os.environ, KANE_CLI_USER_AGENT="claude-code")
    if prototype:
        # Proposed-CLI experiment: adds `kane-cli login --trial` (prototype/), everything else is the real CLI.
        env["PATH"] = os.path.join(HERE, "prototype") + ":" + env["PATH"]
        run_id += "_PROTO"
    if persona.endswith("_desktop"):
        # Simulated desktop: a browser "opens" and a bot completes the real OAuth consent.
        env["PATH"] = os.path.join(HERE, "oauth_bot") + ":" + env["PATH"]
        env["DISPLAY"] = ":0"
        env["OAUTH_BOT_SHOTS"] = os.path.join(HERE, "results", run_id + "_oauth_shots")
        env["OAUTH_BOT_LOG"] = os.path.join(HERE, "results", run_id + "_oauth_bot.log")
    transcript, log, sid, total = [], [], None, 0.0
    msg, user_turns = prompt, 0
    while True:
        transcript.append({"role": "user", "text": msg})
        events, sid, final, dt = claude_turn(msg, proj, sid, env)
        total += dt
        log += tool_log(events)
        transcript.append({"role": "agent", "text": final})
        gt = ground_truth()
        if user_turns >= MAX_USER_TURNS or not final:
            break
        s = score(log, gt, total, user_turns)
        if s["reached"]["test_passed"]:
            break
        reply = persona_reply(persona, final)
        if reply.strip().upper().startswith("DONE"):
            break
        msg, user_turns = reply, user_turns + 1
    gt = ground_truth()
    result = {"run_id": run_id, "prompt": prompt_path, "persona": persona,
              **score(log, gt, total, user_turns), "transcript": transcript,
              "tool_log": [{"kind": k, "text": t[:6000]} for k, t in log]}
    out = os.path.join(HERE, "results", run_id + ".json")
    json.dump(result, open(out, "w"), indent=1)
    reset_machine()
    print(json.dumps({k: result[k] for k in ["run_id", "furthest", "score", "elapsed_s", "user_turns", "agent_tool_calls", "friction"]}, indent=1))
    return out


CRITIC = """You improve the onboarding prompt that TestMu AI publishes for users to paste into
their coding agent (Claude Code, Codex, Cursor) to set up Kane CLI. Goal: a first-time user reaches
"first test passed" with the fewest human steps, on any machine (including headless cloud agents),
with or without an account. Hard rules: the agent must never ask the user to paste a secret into chat;
the prompt must only use commands that really exist in kane-cli (from the transcript evidence below);
keep it under 25 lines and readable by a human.

Known CLI facts (verified):
- `kane-cli login --oauth` crashes on machines without a browser opener, prints no URL, times out after 120s,
  and its callback is 127.0.0.1 on the CLI's machine (unusable from a cloud agent).
- `kane-cli login` with no TTY fails: "Provide --oauth, or --username and --access-key".
- `kane-cli --help --free-onboarding --agent` prints a no-account trial flow (challenge, proof-of-work, POST trial,
  then `kane-cli login --token-stdin --identity <agent>`); it yields a 1-hour trial plus a claim_url.
- Basic auth works headless: `kane-cli login --username "$LT_USERNAME" --access-key "$LT_ACCESS_KEY"`.

Current prompt:
<<<PROMPT
{prompt}
PROMPT>>>

Result of running it (score {score}/{max_score}, furthest stage: {furthest}; friction flags: {friction}).
Agent transcript (final messages) and tool log excerpts:
{evidence}

First write 3-5 bullet points diagnosing where the user got stuck. Then output the improved prompt
between the exact lines NEW_PROMPT_START and NEW_PROMPT_END."""


def improve(result_path):
    r = json.load(open(result_path))
    prompt = open(r["prompt"]).read()
    ev = "\n".join(f'[{t["role"]}] {t["text"][:1500]}' for t in r["transcript"])
    ev += "\n\nTOOLS:\n" + "\n".join(f'[{x["kind"]}] {x["text"][:300]}' for x in r["tool_log"][-40:])
    q = CRITIC.format(prompt=prompt, score=r["score"], max_score=r["max_score"], furthest=r["furthest"],
                      friction=json.dumps(r["friction"]), evidence=ev[:30000])
    p = subprocess.run(["claude", "-p", q], capture_output=True, text=True, timeout=600)
    m = re.search(r"NEW_PROMPT_START\n(.*?)\nNEW_PROMPT_END", p.stdout, re.S)
    if not m:
        sys.exit("critic gave no prompt:\n" + p.stdout[-2000:])
    n = len(glob.glob(os.path.join(HERE, "prompts", "v*.txt")))
    out = os.path.join(HERE, "prompts", f"v{n}_auto.txt")
    open(out, "w").write(m.group(1).strip() + "\n")
    open(out[:-4] + ".diagnosis.md", "w").write(p.stdout.split("NEW_PROMPT_START")[0].strip() + "\n")
    print("new prompt:", out)
    return out


def report():
    rows = []
    for f in sorted(glob.glob(os.path.join(HERE, "results", "*.json"))):
        r = json.load(open(f))
        fr = [k for k, v in r["friction"].items() if v]
        rows.append(f'| {r["run_id"]} | {os.path.basename(r["prompt"])} | {r["persona"]} | {r["furthest"]} ({r["score"]}/{r["max_score"]}) | {r["elapsed_s"]}s | {r["user_turns"]} | {", ".join(fr)} |')
    md = "| run | prompt | persona | furthest stage | time | user replies | friction |\n|---|---|---|---|---|---|---|\n" + "\n".join(rows)
    open(os.path.join(HERE, "results", "REPORT.md"), "w").write(md + "\n")
    print(md)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["run", "improve", "loop", "report", "rescore"])
    ap.add_argument("--prompt", default=os.path.join(HERE, "prompts", "v0_official.txt"))
    ap.add_argument("--persona", default="no_account", choices=list(PERSONAS))
    ap.add_argument("--from", dest="src")
    ap.add_argument("--rounds", type=int, default=3)
    ap.add_argument("--prototype", action="store_true", help="add the prototype `kane-cli login --trial`")
    a = ap.parse_args()
    if a.cmd == "rescore":
        for f in glob.glob(os.path.join(HERE, "results", "*.json")):
            r = json.load(open(f))
            log = [(x["kind"], x["text"]) for x in r["tool_log"]]
            gt = {k: r["reached"][k] for k in ["installed", "skill", "signed_in"]}
            was_passed = r["reached"].get("test_passed")
            r.update(score(log, gt, r["elapsed_s"], r["user_turns"]))
            if was_passed and not r["reached"]["test_passed"]:  # stored logs are truncated
                r["reached"]["test_passed"], r["furthest"], r["score"] = True, "test_passed", r["max_score"]
            json.dump(r, open(f, "w"), indent=1)
        report()
    elif a.cmd == "run":
        run(a.prompt, a.persona, prototype=a.prototype)
    elif a.cmd == "improve":
        improve(a.src)
    elif a.cmd == "report":
        report()
    else:
        p = a.prompt
        for i in range(a.rounds):
            res = run(p, a.persona, label=f"r{i}")
            if json.load(open(res))["reached"]["test_passed"] and i > 0:
                break
            if i < a.rounds - 1:
                p = improve(res)
        report()
