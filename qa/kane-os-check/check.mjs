// Runs Kane CLI onboarding checks on the current OS and writes results.json + a
// markdown summary. Signed-out checks always run; signed-in checks run only when
// LT_USERNAME and LT_ACCESS_KEY are set (as repo secrets).
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const isWin = process.platform === 'win32';
const results = [];
const secrets = [process.env.LT_ACCESS_KEY, process.env.LT_USERNAME].filter(Boolean);
const redact = (s) => secrets.reduce((t, v) => t.split(v).join('***'), s);
const strip = (s) => redact(s.replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, '').replace(/\r/g, ''));

function run(name, args, { timeoutMs = 30000, cwd, killSignal = 'SIGTERM', env } = {}) {
  return new Promise((resolve) => {
    const started = Date.now();
    let out = '';
    const child = spawn('kane-cli', args, {
      cwd,
      shell: isWin, // Windows resolves kane-cli.cmd only through a shell
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    let timedOut = false;
    const t = setTimeout(() => {
      timedOut = true;
      child.kill(killSignal);
    }, timeoutMs);
    child.on('error', (e) => (out += `\n[spawn error] ${e.message}`));
    child.on('close', (code, signal) => {
      clearTimeout(t);
      const r = {
        name,
        cmd: redact(`kane-cli ${args.join(' ')}`),
        exit: code,
        signal,
        timedOut,
        seconds: Math.round((Date.now() - started) / 100) / 10,
        output: strip(out).trim().slice(0, 3000),
      };
      results.push(r);
      console.log(`\n### ${name}\n$ ${r.cmd}\n${r.output}\n[exit ${code}${signal ? ' signal ' + signal : ''}${timedOut ? ' TIMED OUT' : ''} after ${r.seconds}s]`);
      resolve(r);
    });
  });
}

// Does a stop signal actually end a hung login? (not meaningful on Windows)
function stopSignalCheck() {
  return new Promise((resolve) => {
    if (isWin) return resolve(null);
    const child = spawn('kane-cli', ['login', '--oauth'], { stdio: 'ignore' });
    const started = Date.now();
    setTimeout(() => child.kill('SIGTERM'), 5000);
    const hardStop = setTimeout(() => child.kill('SIGKILL'), 35000);
    child.on('close', (code, signal) => {
      clearTimeout(hardStop);
      const secs = Math.round((Date.now() - started) / 1000);
      const r = { name: 'login stops on SIGTERM', cmd: 'kane-cli login --oauth, SIGTERM after 5 s', exit: code, signal, timedOut: secs >= 35, seconds: secs, output: secs >= 35 ? 'Still running 30 s after SIGTERM; needed SIGKILL' : `Exited ${secs - 5} s after SIGTERM` };
      results.push(r);
      console.log(`\n### ${r.name}\n${r.output}`);
      resolve(r);
    });
  });
}

const spacedDir = join(process.cwd(), 'folder with spaces');
mkdirSync(spacedDir, { recursive: true });

await run('version', ['--version']);
await run('help', ['--help']);
await run('bare command (no TTY)', []);
await run('whoami signed out', ['whoami']);
await run('whoami signed out --agent', ['whoami', '--agent']);
await run('config show signed out', ['config', 'show']);
await run('login with no flags (no TTY)', ['login']);
await run('run signed out', ['run', 'check the home page loads', '--url', 'https://ecommerce-playground.lambdatest.io', '--agent', '--headless']);
await run('doctor', ['doctor'], { timeoutMs: 60000 });
await run('whoami from a folder with spaces', ['whoami'], { cwd: spacedDir });
await run('login --oauth, first 30 s', ['login', '--oauth'], { timeoutMs: 30000 });
await run('login --oauth, full wait', ['login', '--oauth'], { timeoutMs: 150000 });
await stopSignalCheck();

if (process.env.LT_USERNAME && process.env.LT_ACCESS_KEY) {
  await run('login with key', ['login', '--username', process.env.LT_USERNAME, '--access-key', process.env.LT_ACCESS_KEY], { timeoutMs: 60000 });
  await run('whoami signed in', ['whoami', '--agent']);
  await run('balance before', ['balance']);
  await run('first test, headless', ['run', 'search for iphone and check results appear', '--url', 'https://ecommerce-playground.lambdatest.io', '--agent', '--headless'], { timeoutMs: 300000 });
  await run('first test, no --headless', ['run', 'check the home page loads', '--url', 'https://ecommerce-playground.lambdatest.io', '--agent'], { timeoutMs: 300000 });
  await run('firefox', ['run', 'check the home page loads', '--url', 'https://ecommerce-playground.lambdatest.io', '--agent', '--headless', '--browser', 'firefox'], { timeoutMs: 300000 });
  await run('bad --timeout value', ['run', 'check the home page loads', '--url', 'https://ecommerce-playground.lambdatest.io', '--agent', '--headless', '--timeout', 'abc'], { timeoutMs: 300000 });
  await run('test from a folder with spaces', ['run', 'check the home page loads', '--url', 'https://ecommerce-playground.lambdatest.io', '--agent', '--headless'], { timeoutMs: 300000, cwd: spacedDir });
  await run('balance after', ['balance']);
  await run('logout', ['logout']);
  await run('whoami after logout', ['whoami']);
} else {
  console.log('\nNo LT_USERNAME / LT_ACCESS_KEY secrets: signed-in checks skipped.');
}

const label = `${process.platform}-${process.arch}`;
writeFileSync(`results-${label}.json`, JSON.stringify({ platform: label, node: process.version, results }, null, 2));
if (process.env.GITHUB_STEP_SUMMARY) {
  const rows = results.map((r) => `| ${r.name} | ${r.exit ?? ''}${r.signal ? ' ' + r.signal : ''}${r.timedOut ? ' (timed out)' : ''} | ${r.seconds}s | ${r.output.split('\n').filter(Boolean).slice(-2).join(' / ').replace(/\|/g, '\\|').slice(0, 200)} |`);
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## ${label}\n\n| Check | Exit | Time | Last output |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n\n`);
}
