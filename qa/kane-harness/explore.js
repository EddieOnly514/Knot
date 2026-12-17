#!/usr/bin/env node
// Exploration half of the harness:
//  1. kane-cli explore run (local orchestration, headless Chrome, read_only policy)
//  2. reads the exploration map/findings through `kane-cli explore view` (the same data
//     the Test Manager exploration page shows)
//  3. cross-validates: CLI explore_end totals vs viewer; every accessibility finding is
//     re-checked with axe-core; analytics beacons flagged as "safety" are marked noise.
// Usage: node explore.js [--leases 8] [--prompt "..."]
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const PROJECT = process.env.KANE_EXPLORE_PROJECT || '01M8ZY03JH35TTNZ2NS2GTJ1ZF'; // "Exploration of knotride.com"
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const LEASES = opt('--leases', '8');
const PROMPT = opt('--prompt', 'Map every public screen and flow of the Knot website: the landing hero form, how it works, login, signup, waitlist, post-ride, privacy and terms. Look for broken flows, confusing copy and missing next steps.');
const OUT = path.join(__dirname, 'results', 'explore-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19));
fs.mkdirSync(OUT, { recursive: true });
const ANALYTICS = /(google-analytics|analytics\.google|doubleclick|googletagmanager|www\.google\.com\/g\/collect|vercel-insights|vitals\.vercel|play\.google\.com\/log|ogads-pa\.clients6\.google\.com)/;

function run(cmd, args, file) {
  return new Promise((res) => {
    const c = spawn(cmd, args, { cwd: OUT }); let o = '';
    c.stdout.on('data', (d) => (o += d)); c.stderr.on('data', () => {});
    c.on('close', (code) => { fs.writeFileSync(path.join(OUT, file), o); res({ code, events: o.split('\n').filter((l) => l.startsWith('{')).map((l) => { try { return JSON.parse(l); } catch { return {}; } }) }); });
  });
}

async function axeCheck(url, rule) {
  const src = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  let b;
  try {
    b = await chromium.launch(); const p = await b.newPage();
    await p.goto(url, { waitUntil: 'networkidle' }); await p.addScriptTag({ content: src });
    const count = () => p.evaluate(async (r) => { const v = (await axe.run(document, { runOnly: [r] })).violations[0]; return v ? v.nodes.length : 0; }, rule);
    const first = await count();
    if (first > 0) return first;
    // some findings only exist in an opened state (e.g. the date picker's day buttons): open it and re-check
    const opener = p.getByRole('button', { name: /date/i }).first();
    if (await opener.count()) { await opener.click().catch(() => {}); await p.waitForTimeout(800); return await count(); }
    return first;
  } catch (e) { return null; } finally { if (b) await b.close(); }
}

(async () => {
  const ex = await run('kane-cli', ['explore', 'run', '--project', PROJECT, '--local-orchestration', '--browser', 'local', '--headless',
    '--policy', opt('--policy', 'read_only'), '--max-leases', LEASES, '--prompt', PROMPT, '--agent'], 'explore.ndjson');
  const end = ex.events.find((e) => e.type === 'explore_end') || {};
  const done = ex.events.find((e) => e.type === 'done') || {};
  const started = ex.events.find((e) => e.type === 'explore_run_started') || {};
  console.error(`explore: ${done.state} ${done.stop_reason} leases=${ex.events.filter((e) => e.type === 'lease_end').length}/${LEASES} findings=${end.totals?.findings}`);

  // read the viewer API (the dashboard's data) while `explore view` serves it
  const port = 7400 + Math.floor(Math.random() * 20);
  const view = spawn('kane-cli', ['explore', 'view', '--exploration-id', started.exploration_id || done.exploration_id, '--port', String(port), '--agent'], { detached: true, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 12000));
  const get = async (p) => { const r = await fetch(`http://127.0.0.1:${port}/api/view/${p}`); return r.json(); };
  let summary = {}, flows = {}, findings = { rows: [] };
  try { [summary, flows, findings] = await Promise.all([get('summary'), get('flows'), get('findings')]); } catch (e) { console.error('viewer read failed', e.message); }
  try { process.kill(-view.pid, 'SIGTERM'); } catch {}
  fs.writeFileSync(path.join(OUT, 'viewer.json'), JSON.stringify({ summary, flows, findings }, null, 2));

  const checks = [];
  const cliFindings = end.totals?.findings; const viewFindings = (findings.rows || []).length;
  checks.push({ check: 'finding count CLI vs viewer', cli: cliFindings, viewer: viewFindings, ok: cliFindings === viewFindings });
  const leases = ex.events.filter((e) => e.type === 'lease_end').length;
  checks.push({ check: 'lease budget respected', cli: leases, viewer: Number(LEASES), ok: leases <= Number(LEASES) });

  const verdicts = [];
  for (const f of findings.rows || []) {
    const v = { id: f.id.slice(0, 10), kind: f.kind, severity: f.severity, title: f.title };
    const m = f.kind === 'accessibility' && f.description.match(/On (\S+), (\d+) elements? breaks? the rule ([\w-]+)/);
    if (m) {
      const got = await axeCheck('https://' + m[1].replace(/\?.*$/, (q) => q.replace(/(\w+)(?=&|$)/g, '$1=')), m[3]);
      v.ground_truth = `axe ${m[3]}=${got}`; v.verdict = got === null ? 'UNVERIFIED' : got > 0 ? 'TRUE_POSITIVE' : 'FALSE_POSITIVE';
    } else if (ANALYTICS.test(`${f.title} ${f.description}`)) {
      v.verdict = 'NOISE (analytics beacon blocked by read_only policy)';
    } else if (f.kind === 'coverage') {
      v.verdict = 'COVERAGE_GAP (needs credentials)';
    } else v.verdict = 'NEEDS_HUMAN_REVIEW';
    verdicts.push(v); console.error(`  ${v.verdict.padEnd(22)} ${v.severity} ${v.title}`);
  }
  const report = { run: path.basename(OUT), exploration_id: started.exploration_id, run_id: started.run_id, state: done.state, stop_reason: done.stop_reason,
    remark: done.remark, totals: end.totals, credits: end.credits?.total, checks, findings: verdicts };
  fs.writeFileSync(path.join(OUT, 'explore-report.json'), JSON.stringify(report, null, 2));
  fs.appendFileSync(path.join(__dirname, 'results', 'explore-results.jsonl'), JSON.stringify(report) + '\n');
  console.log(JSON.stringify({ ...report, findings: undefined, finding_verdicts: verdicts.map((v) => v.verdict) }, null, 2));
  process.exit(0);
})();
