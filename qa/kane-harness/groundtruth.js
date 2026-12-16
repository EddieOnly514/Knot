// Independent ground truth: plain Playwright checks of the same objective Kane ran.
// Each check returns { pass: boolean, observed: string }. They never use Kane, so a
// disagreement between Kane and these checks is a candidate false positive/negative.
const { chromium } = require('playwright');

const BASE = 'https://www.knotride.com';
const text = async (p) => (await p.innerText('body')).replace(/\s+/g, ' ');
const settle = (p, ms = 2500) => p.waitForTimeout(ms);

const checks = {
  async landing_post_empty(p) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.getByRole('button', { name: /post a ride/i }).first().click();
    await settle(p);
    const msg = await p.getByText(/enter where you.re leaving from and going to/i).isVisible().catch(() => false);
    const onHome = new URL(p.url()).pathname === '/';
    return { pass: msg && onHome, observed: `error_visible=${msg} url=${p.url()}` };
  },
  async landing_post_filled(p) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.locator('#landing-from').fill('UCLA');
    await p.locator('#landing-to').fill('LAX');
    await p.keyboard.press('Escape');
    await p.getByRole('button', { name: /post a ride/i }).first().click();
    await settle(p, 4000);
    const path = new URL(p.url()).pathname;
    const body = await text(p);
    const auth = /\/(login|signup)/.test(path) || /sign (in|up)/i.test(body.slice(0, 400));
    return { pass: auth, observed: `url=${p.url()} head="${body.slice(0, 140)}"` };
  },
  async landing_how_it_works(p) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.getByRole('link', { name: /how it works/i }).first().click();
    await settle(p, 1500);
    const inView = await p.locator('#how-it-works').evaluate((el) => {
      const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0;
    }).catch(() => false);
    return { pass: inView, observed: `section_in_view=${inView} hash=${new URL(p.url()).hash}` };
  },
  async landing_cta_get_started(p) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.getByRole('link', { name: /get started/i }).first().click();
    await p.waitForURL(/\/login/, { timeout: 10000 }).catch(() => {});
    return { pass: new URL(p.url()).pathname === '/login', observed: `url=${p.url()}` };
  },
  async login_empty_disabled(p) {
    await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
    const btn = p.getByRole('button', { name: /^sign in$/i }).first();
    const disabled = await btn.isDisabled().catch(() => null);
    return { pass: disabled === true, observed: `sign_in_disabled=${disabled}` };
  },
  async login_wrong_password(p) {
    await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
    await p.locator('input[type=email]').fill('kane.harness.nobody@example.com');
    await p.locator('input[type=password]').fill('WrongPass123!');
    await p.getByRole('button', { name: /^sign in$/i }).first().click();
    await settle(p, 4000);
    const toast = await p.locator('[data-sonner-toast]').allInnerTexts().catch(() => []);
    const ok = toast.some((t) => /invalid/i.test(t)) && new URL(p.url()).pathname === '/login';
    return { pass: ok, observed: `toasts=${JSON.stringify(toast)} url=${p.url()}` };
  },
  async signup_invalid_email(p) {
    await p.goto(BASE + '/signup', { waitUntil: 'networkidle' });
    await p.locator('input[type=email]').fill('not-an-email');
    await p.locator('input[type=password]').fill('Password123!');
    const btn = p.locator('form button[type=submit]').first();
    const disabled = await btn.isDisabled().catch(() => null);
    const hint = await p.getByText(/valid email/i).isVisible().catch(() => false);
    return { pass: disabled === true, observed: `submit_disabled=${disabled} inline_hint_visible=${hint}` };
  },
  async protected_redirect(p) {
    await p.goto(BASE + '/matches', { waitUntil: 'networkidle' });
    const u = new URL(p.url());
    return { pass: u.pathname === '/login', observed: `url=${p.url()} next_param=${u.searchParams.get('next')}` };
  },
  async waitlist_empty_submit(p) {
    await p.goto(BASE + '/waitlist', { waitUntil: 'networkidle' });
    await p.locator('form button[type=submit]').first().click();
    await settle(p);
    const toast = await p.locator('[data-sonner-toast]').allInnerTexts().catch(() => []);
    const native = await p.$$eval('input,select,textarea', (els) => els.map((e) => e.validationMessage).filter(Boolean));
    const told = toast.length > 0 || native.length > 0;
    return { pass: told && new URL(p.url()).pathname === '/waitlist', observed: `toasts=${JSON.stringify(toast)} native=${JSON.stringify(native)}` };
  },
  async post_ride_page_signed_out(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    await p.getByPlaceholder(/leaving from/i).fill('UCLA');
    await p.keyboard.press('Escape');
    await p.getByPlaceholder(/heading/i).fill('LAX');
    await p.keyboard.press('Escape');
    await p.getByRole('button', { name: /date/i }).first().click().catch(() => {});
    const days = p.locator('[role=gridcell] button:not([disabled]), button[name="day"]:not([disabled])');
    if (await days.count()) await days.last().click();
    await p.keyboard.press('Escape');
    await p.getByRole('combobox').filter({ hasText: /^Hr$/ }).first().click().catch(() => {});
    await p.getByRole('option').nth(9).click().catch(() => {});
    await p.locator('form button[type=submit]').first().click();
    await settle(p, 4000);
    const toast = await p.locator('[data-sonner-toast]').allInnerTexts().catch(() => []);
    const path = new URL(p.url()).pathname;
    return { pass: /\/(signup|login)/.test(path), observed: `url=${p.url()} toasts=${JSON.stringify(toast)}` };
  },
  async legal_pages(p) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.getByRole('link', { name: /^privacy$/i }).first().click();
    await p.waitForURL(/privacy/).catch(() => {});
    const h1 = await p.locator('h1').first().innerText().catch(() => '');
    await p.goBack();
    await p.getByRole('link', { name: /^terms$/i }).first().click();
    await p.waitForURL(/terms/).catch(() => {});
    const h2 = await p.locator('h1').first().innerText().catch(() => '');
    return { pass: /privacy/i.test(h1) && /terms/i.test(h2), observed: `privacy_h1="${h1}" terms_h1="${h2}"` };
  },
  async not_found_page(p) {
    const r = await p.goto(BASE + '/this-page-does-not-exist', { waitUntil: 'networkidle' });
    const body = await text(p);
    const homeLink = await p.locator('a[href="/"]').count();
    return { pass: /could not be found/i.test(body) && homeLink > 0, observed: `status=${r.status()} home_links=${homeLink} body="${body.slice(0, 80)}"` };
  },
  async mobile_landing(p) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(BASE, { waitUntil: 'networkidle' });
    const hscroll = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    const vis = {};
    for (const [k, loc] of Object.entries({
      from: p.locator('#landing-from'), to: p.locator('#landing-to'),
      post: p.getByRole('button', { name: /post a ride/i }).first(),
      login: p.getByRole('link', { name: /login/i }).first(), signup: p.getByRole('link', { name: /sign up/i }).first(),
    })) vis[k] = await loc.isVisible().catch(() => false);
    return { pass: !hscroll && Object.values(vis).every(Boolean), observed: `hscroll=${hscroll} ${JSON.stringify(vis)}` };
  },
};

async function groundTruth(id) {
  if (!checks[id]) return { pass: null, observed: 'no ground-truth check' };
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  try { return await checks[id](p); }
  catch (e) { return { pass: null, observed: 'ground-truth error: ' + e.message.split('\n')[0] }; }
  finally { await b.close(); }
}

module.exports = { groundTruth, checks };
if (require.main === module) {
  (async () => { for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(checks)) console.log(id, JSON.stringify(await groundTruth(id))); })();
}
