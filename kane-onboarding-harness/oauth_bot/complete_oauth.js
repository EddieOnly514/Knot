// Completes a kane-cli OAuth sign-in like a human at a desktop browser.
// Records every page it passes through (url, heading, screenshot) so the
// harness can count human clicks and spot confusing screens.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const url = process.argv[2];
const email = process.env.KANE_TEST_EMAIL, password = process.env.KANE_TEST_PASSWORD;
const outDir = process.env.OAUTH_BOT_SHOTS || '/tmp/oauth_bot_shots';
fs.mkdirSync(outDir, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const steps = [];
  const snap = async (name) => {
    const f = path.join(outDir, `${steps.length}-${name}.png`);
    await p.screenshot({ path: f }).catch(() => {});
    steps.push({ name, url: p.url(), text: (await p.evaluate(() => document.body.innerText).catch(() => '')).replace(/\s+/g, ' ').slice(0, 300), shot: f });
  };
  try {
    await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    await snap('landing');
    if (!email || !password) { steps.push({ name: 'stopped', why: 'KANE_TEST_EMAIL/KANE_TEST_PASSWORD not set' }); return; }
    await p.fill('input[type=email], input[name=email]', email);
    await p.fill('input[type=password]', password);
    await snap('filled');
    await p.getByRole('button', { name: /^login$/i }).click();
    await p.waitForLoadState('networkidle', { timeout: 60000 });
    await snap('after-login');
    // Consent / authorize screen, if any.
    for (let i = 0; i < 3 && !/127\.0\.0\.1|localhost/.test(p.url()); i++) {
      const btn = p.getByRole('button', { name: /authori[sz]e|allow|approve|continue/i }).first();
      if (!(await btn.count())) break;
      await btn.click();
      await p.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
      await snap(`consent-${i}`);
    }
  } catch (e) {
    steps.push({ name: 'error', error: String(e) });
    await snap('error');
  } finally {
    fs.writeFileSync(path.join(outDir, 'steps.json'), JSON.stringify(steps, null, 1));
    console.log(JSON.stringify({ oauth_bot: steps.map(s => s.name), final_url: p.url() }));
    await b.close();
  }
})();
