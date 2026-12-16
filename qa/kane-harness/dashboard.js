// Reads what the LambdaTest Test Manager dashboard recorded for a run, from the
// share link Kane prints in run_end.test_url (renders without a login).
const { chromium } = require('playwright');

async function readDashboard(url, shotPath) {
  if (!url) return { ok: false, error: 'no test_url from CLI' };
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  try {
    await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
    await p.getByText(/Test case summary loaded|Step/).first().waitFor({ timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(4000);
    const body = await p.innerText('body');
    if (shotPath) await p.screenshot({ path: shotPath, fullPage: true }).catch(() => {});
    const lines = body.split('\n').map((s) => s.trim()).filter(Boolean);
    const idx = lines.findIndex((l) => /^#TC-\d+/.test(l));
    const status = ['Unverified', 'Passed', 'Failed', 'Verified', 'Draft', 'Active'].find((s) => lines.includes(s)) || null;
    const headerSteps = (body.match(/(\d+)\s+Steps?\b/) || [])[1];
    // the step list sits between the objective line and the "Why this approach?" footer
    const end = lines.findIndex((l) => /Why this approach\?/.test(l));
    const countLine = lines.findIndex((l, i) => i > idx && /^\d+$/.test(l));
    const steps = countLine > 0 && end > countLine ? lines.slice(countLine + 2, end).filter((l) => !/^(Assert|==|Assertion True|Assertion False|Fail test immediately|true|false|\{\{.*\}\})$/.test(l)) : [];
    return {
      ok: idx > 0,
      title: idx > 0 ? lines[idx - 2] : null,
      status,
      tc: idx > 0 ? lines[idx] : null,
      folder: idx > 0 ? lines[idx + 1] : null,
      author: lines.find((l, i) => lines[i + 1] === 'updated this test case') || null,
      header_steps: headerSteps ? Number(headerSteps) : null,
      listed_steps: countLine > 0 ? Number(lines[countLine]) : null,
      steps,
      assertion_false: /Assertion False/.test(body),
      failure_banner: (body.match(/Step not achievable|Product bug found|Final verification failed[^\n]*/) || [null])[0],
      raw: body.slice(0, 3000),
    };
  } catch (e) {
    return { ok: false, error: e.message.split('\n')[0] };
  } finally {
    await b.close();
  }
}

module.exports = { readDashboard };
if (require.main === module) readDashboard(process.argv[2], process.argv[3]).then((r) => console.log(JSON.stringify({ ...r, raw: undefined }, null, 2)));
