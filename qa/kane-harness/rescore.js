// Re-reads the dashboard for every recorded result and recomputes the verdict
// (use after improving dashboard.js / verdict rules). Rewrites results/results.jsonl.
const fs = require('fs'); const path = require('path');
const { readDashboard } = require('./dashboard'); const { verdict } = require('./harness');
const F = path.join(__dirname, 'results', 'results.jsonl');
(async () => {
  const rows = fs.readFileSync(F, 'utf8').trim().split('\n').map(JSON.parse);
  for (const r of rows) {
    const d = await readDashboard(r.kane.test_url);
    r.dashboard = { ...d, raw: undefined };
    r.verdict = verdict(r.kane, d, r.ground_truth, { id: r.id });
    console.error(r.id, r.verdict.agree ? 'AGREE' : 'DISAGREE', r.verdict.flags.filter((f) => !/RENAMED|STEP/.test(f)).join(','));
  }
  fs.writeFileSync(F, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
  require('child_process').execFileSync('node', [path.join(__dirname, 'report.js')], { stdio: 'inherit' });
})();
