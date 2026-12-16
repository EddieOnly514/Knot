// Builds results/REPORT.md from results/results.jsonl (latest result per case + history).
const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, 'results');
const rows = fs.readFileSync(path.join(OUT, 'results.jsonl'), 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const latest = {}; const hist = {};
for (const r of rows) { latest[r.id] = r; (hist[r.id] ||= []).push(r.verdict.agree === null ? '?' : r.verdict.agree ? '✓' : '✗'); }
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, 160);
let md = `# Kane CLI harness report\n\nGenerated ${new Date().toISOString()} from ${rows.length} recorded case runs.\n\n`;
md += `Columns: **Kane** = CLI verdict; **Dashboard** = what Test Manager recorded (share link); **Ground truth** = independent Playwright check; **Agree** = Kane matches ground truth.\n\n`;
md += `| Case | Feature | Kane | Dashboard | Ground truth | Agree | Flags | History |\n|---|---|---|---|---|---|---|---|\n`;
for (const r of Object.values(latest)) {
  const d = r.dashboard;
  md += `| ${r.id} | ${r.feature} | ${r.kane.status} (${r.kane.secs}s, ${Math.round(r.kane.credits || 0)} cr) | ${d.ok ? `${d.status} ${d.tc} “${esc(d.title)}”` : 'unreadable'} | ${r.ground_truth.pass} — ${esc(r.ground_truth.observed)} | ${r.verdict.agree === null ? '⚠️' : r.verdict.agree ? '✅' : '❌'} | ${r.verdict.flags.join(', ')} | ${hist[r.id].join('')} |\n`;
}
md += `\n## Kane summaries (latest)\n\n`;
for (const r of Object.values(latest)) md += `- **${r.id}** — ${esc(r.kane.one_liner)}: ${esc(r.kane.summary)}${r.kane.test_url ? ` ([dashboard](${r.kane.test_url}))` : ''}\n`;
fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
console.log('wrote results/REPORT.md');
