#!/usr/bin/env node
// Knot QA harness: Kane CLI run -> Test Manager dashboard read -> independent Playwright
// ground truth -> verdict. Usage:
//   node harness.js                 # every case in cases.json
//   node harness.js login_wrong_password mobile_landing   # selected cases
// Env: KANE_PROJECT (Test Manager project id), MAX_STEPS, KANE_HEADLESS=0 to watch.
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { groundTruth } = require('./groundtruth');
const { readDashboard } = require('./dashboard');

const DIR = __dirname;
const OUT = path.join(DIR, 'results');
const RUN_TAG = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN_DIR = path.join(OUT, RUN_TAG);
fs.mkdirSync(RUN_DIR, { recursive: true });
const PROJECT = process.env.KANE_PROJECT || '01M9YSQHAYRM217D8PSTY9JATW'; // "Knot QA Harness"

function kane(args) {
  return execFileSync('kane-cli', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    .split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l));
}

const folderCache = {};
function folderFor(feature) {
  const name = feature.split('/')[0].trim();
  if (folderCache[name]) return folderCache[name];
  let f = kane(['folders', 'list', '--project', PROJECT, '--search', name, '--limit', '50', '--agent']).find((x) => x.name === name);
  if (!f) f = kane(['folders', 'create', name, '--project', PROJECT, '--agent'])[0];
  return (folderCache[name] = f.id);
}

function runKane(c) {
  return new Promise((resolve) => {
    const args = ['run', c.objective, '--url', c.url, '--agent', '--max-steps', String(c.maxSteps || process.env.MAX_STEPS || '25'),
      '--timeout', '600', '--bug-detection', 'continue', '--final-validation', 'on', '--name', `harness_${c.id}`];
    if (process.env.KANE_HEADLESS !== '0') args.push('--headless');
    if (c.mode) args.push('--mode', c.mode);
    if (c.variables) args.push('--variables', JSON.stringify(c.variables));
    if (c.localContext) args.push('--local-context', require('path').resolve(__dirname, c.localContext));
    const t0 = Date.now();
    const child = spawn('kane-cli', args, { cwd: RUN_DIR });
    let out = ''; let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('close', (code) => {
      fs.writeFileSync(path.join(RUN_DIR, `${c.id}.ndjson`), out);
      fs.writeFileSync(path.join(RUN_DIR, `${c.id}.stderr.log`), err);
      const events = out.split('\n').filter((l) => l.startsWith('{')).map((l) => { try { return JSON.parse(l); } catch { return {}; } });
      const end = events.find((e) => e.type === 'run_end') || {};
      const steps = events.filter((e) => e.step && e.status === 'done').map((e) => e.remark);
      const bugs = events.filter((e) => /bug/i.test(e.type || ''));
      resolve({ exit: code, secs: Math.round((Date.now() - t0) / 1000), status: end.status || 'no_run_end',
        reason_code: end.reason_code, summary: end.summary || (end.per_flow_metadata || [])[0]?.summary,
        one_liner: end.one_liner, credits: end.credits_consumed, test_url: end.test_url, steps, bug_events: bugs.length,
        stderr_tail: err.split('\n').filter((l) => l && !/Skill update/.test(l)).slice(-4).join(' | ') });
    });
  });
}

function verdict(k, d, g, c) {
  const flags = [];
  const kanePass = k.status === 'passed';
  if (g.pass === null) flags.push('GROUND_TRUTH_UNAVAILABLE');
  else if (kanePass && !g.pass) flags.push('KANE_FALSE_POSITIVE');
  else if (!kanePass && g.pass) flags.push('KANE_FALSE_NEGATIVE');
  if (!k.test_url) flags.push('NO_TEST_MANAGER_RECORD'); // Kane returned no test_url: run not saved to Test Manager
  else if (!d.ok) flags.push('DASHBOARD_UNREADABLE');
  else {
    const dashFailed = Boolean(d.assertion_false || d.failure_banner);
    if (kanePass && dashFailed) flags.push('DASHBOARD_SHOWS_FAILURE_ON_PASS');
    if (!kanePass && !dashFailed) flags.push('DASHBOARD_HIDES_FAILURE');
    if (!kanePass && d.status === 'Unverified') flags.push('FAILED_RUN_BADGED_UNVERIFIED');
    if (d.title && d.title !== `harness_${c.id}`) flags.push(`DASHBOARD_RENAMED("${d.title}")`);
    if (d.header_steps != null && d.listed_steps != null && d.header_steps !== d.listed_steps) flags.push(`STEP_COUNT_MISMATCH(${d.header_steps}vs${d.listed_steps})`);
    if (k.steps.length && d.steps.length && Math.abs(k.steps.length - d.steps.length) > 1) flags.push(`CLI_DASH_STEPS_DIFFER(${k.steps.length}vs${d.steps.length})`);
  }
  let agree = g.pass !== null && kanePass === g.pass;
  if (/^infra_error/.test(k.reason_code || '')) { agree = null; flags.unshift('KANE_INCONCLUSIVE_INFRA'); }
  // stuck.max_steps = the step budget ran out before any verdict on the product: not a false negative
  if (/^stuck\.max_steps/.test(k.reason_code || '')) { agree = null; const i = flags.indexOf('KANE_FALSE_NEGATIVE'); if (i >= 0) flags.splice(i, 1); flags.unshift('KANE_INCONCLUSIVE_BUDGET'); }
  return { agree, product_ok: g.pass, flags };
}

module.exports = { verdict };
if (require.main === module) (async () => {
  const all = JSON.parse(fs.readFileSync(path.join(DIR, 'cases.json'), 'utf8'));
  const want = process.argv.slice(2);
  const cases = want.length ? all.filter((c) => want.includes(c.id)) : all;
  const balance = () => Number((execFileSync('kane-cli', ['balance'], { encoding: 'utf8' }).match(/([\d.]+)\s*$/m) || [])[1]);
  const bal0 = balance();
  execFileSync('kane-cli', ['config', 'project', PROJECT], { stdio: 'ignore' });
  const results = [];
  for (const c of cases) {
    process.stderr.write(`\n▶ ${c.id} — ${c.feature}\n`);
    try { execFileSync('kane-cli', ['config', 'folder', folderFor(c.feature)], { stdio: 'ignore' }); } catch (e) { c._folderFailed = true; process.stderr.write(`  folder setup failed (run will be filed in the previous folder): ${e.message}\n`); }
    execFileSync('kane-cli', ['config', 'set-window', c.window || '1920x1080'], { stdio: 'ignore' });
    const k = await runKane(c);
    process.stderr.write(`  kane: ${k.status} (${k.reason_code}) ${k.secs}s ${k.credits?.toFixed?.(1)} cr\n`);
    const d = await readDashboard(k.test_url, path.join(RUN_DIR, `${c.id}.dashboard.png`));
    process.stderr.write(`  dashboard: ${d.ok ? `${d.status} "${d.title}" ${d.tc} folder=${d.folder}` : d.error}\n`);
    const g = await groundTruth(c.id);
    process.stderr.write(`  ground truth: ${g.pass} — ${g.observed}\n`);
    const v = verdict(k, d, g, c);
    process.stderr.write(`  verdict: ${v.agree === null ? 'INCONCLUSIVE' : v.agree ? 'AGREE' : 'DISAGREE'} ${v.flags.join(', ')}\n`);
    const r = { run: RUN_TAG, id: c.id, feature: c.feature, objective: c.objective, kane: k, dashboard: { ...d, raw: undefined }, ground_truth: g, verdict: v };
    results.push(r);
    fs.appendFileSync(path.join(OUT, 'results.jsonl'), JSON.stringify(r) + '\n');
  }
  execFileSync('kane-cli', ['config', 'set-window', '1920x1080'], { stdio: 'ignore' });
  const bal1 = balance(); const reported = results.reduce((a, r) => a + (r.kane.credits || 0), 0);
  const credit = { balance_before: bal0, balance_after: bal1, balance_delta: +(bal0 - bal1).toFixed(2), cli_reported: +reported.toFixed(2) };
  process.stderr.write(`credits: ${JSON.stringify(credit)}\n`);
  fs.appendFileSync(path.join(OUT, 'credits.jsonl'), JSON.stringify({ run: RUN_TAG, ...credit }) + '\n');
  fs.writeFileSync(path.join(RUN_DIR, 'summary.json'), JSON.stringify(results, null, 2));
  execFileSync('node', [path.join(DIR, 'report.js')], { stdio: 'inherit' });
})();
