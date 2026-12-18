// Independent ground truth: plain Playwright checks of the same objective Kane ran.
// Each check returns { pass: boolean, observed: string }. They never use Kane, so a
// disagreement between Kane and these checks is a candidate false positive/negative.
const { chromium } = require('playwright');

const BASE = 'https://www.knotride.com';
const text = async (p) => (await p.innerText('body')).replace(/\s+/g, ' ');
const settle = (p, ms = 2500) => p.waitForTimeout(ms);
// collect every toast that appears during `ms` (toasts vanish after ~4 s, so poll)
async function toastsDuring(p, ms = 5000) {
  const seen = new Set();
  for (let t = 0; t < ms; t += 250) {
    for (const x of await p.locator('[data-sonner-toast]').allInnerTexts().catch(() => [])) seen.add(x.trim());
    await p.waitForTimeout(250);
  }
  return [...seen];
}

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
  async waitlist_valid_submit(p) {
    await p.goto(BASE + '/waitlist', { waitUntil: 'networkidle' });
    const count = ((await text(p)).match(/([\d,]+) students joined/) || [])[1];
    await p.locator('#school').click(); await p.getByRole('option', { name: 'UCLA' }).click();
    await p.locator('#email').fill('kane.harness+qa@example.edu');
    await p.locator('#airport').click(); await p.getByRole('option', { name: 'LAX' }).click();
    const resp = p.waitForResponse((r) => r.url().endsWith('/api/waitlist') && r.request().method() === 'POST', { timeout: 15000 }).catch(() => null);
    await p.locator('form button[type=submit]').first().click();
    const toast = await toastsDuring(p, 5000);
    const r = await resp;
    return { pass: toast.some((t) => /on the list/i.test(t)), observed: `shown_count=${count} api=${r ? r.status() : 'none'} toasts=${JSON.stringify(toast)}` };
  },
  async post_ride_same_from_to(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    for (const ph of [/leaving from/i, /heading/i]) { await p.getByPlaceholder(ph).fill('LAX'); await p.keyboard.press('Escape'); }
    await p.getByRole('button', { name: /date/i }).first().click().catch(() => {});
    const days = p.locator('[role=gridcell] button:not([disabled]), button[name="day"]:not([disabled])');
    if (await days.count()) await days.last().click();
    await p.keyboard.press('Escape');
    await p.getByRole('combobox').filter({ hasText: /^Hr$/ }).first().click().catch(() => {});
    await p.getByRole('option').nth(9).click().catch(() => {});
    await p.locator('form button[type=submit]').first().click();
    const toast = await toastsDuring(p, 4000);
    const path = new URL(p.url()).pathname;
    const warned = toast.some((t) => /same|different/i.test(t));
    return { pass: warned && path === '/post-ride', observed: `url=${p.url()} toasts=${JSON.stringify(toast)}` };
  },
  async post_ride_note_limit(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    const ta = p.locator('textarea').first();
    await ta.fill(''); await ta.pressSequentially('abcdefghij'.repeat(35), { delay: 0 });
    const len = (await ta.inputValue()).length;
    const counter = await p.getByText(/^\d+\/300$/).first().innerText().catch(() => '');
    return { pass: len === 300 && counter === '300/300', observed: `value_length=${len} counter=${counter}` };
  },
  async tablet_landing(p) {
    await p.setViewportSize({ width: 768, height: 1024 });
    await p.goto(BASE, { waitUntil: 'networkidle' });
    const hscroll = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    const vis = {};
    for (const [k, loc] of Object.entries({
      from: p.locator('#landing-from'), to: p.locator('#landing-to'),
      date: p.getByRole('button', { name: /select date/i }).first(),
      post: p.getByRole('button', { name: /post a ride/i }).first(),
      login: p.getByRole('link', { name: /login/i }).first(), signup: p.getByRole('link', { name: /sign up/i }).first(),
    })) vis[k] = await loc.isVisible().catch(() => false);
    return { pass: !hscroll && Object.values(vis).every(Boolean), observed: `hscroll=${hscroll} ${JSON.stringify(vis)}` };
  },
  async today_date_selectable(p) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.getByRole('button', { name: /select date/i }).first().click();
    const cell = p.locator('[role=gridcell].rdp-today').first();
    const disabled = await cell.evaluate((e) => e.classList.contains('rdp-disabled') || e.getAttribute('data-disabled') === 'true').catch(() => null);
    return { pass: disabled === false, observed: `today=${await cell.getAttribute('data-day').catch(() => '?')} disabled=${disabled}` };
  },
  async post_ride_past_date_url(p) {
    await p.goto(BASE + '/post-ride?from=UCLA&to=LAX&date=2020-01-01', { waitUntil: 'networkidle' });
    const shown = await p.getByRole('button', { name: /2020/ }).first().innerText().catch(() => 'not shown');
    await p.getByRole('combobox').filter({ hasText: /^Hr$/ }).first().click().catch(() => {});
    await p.getByRole('option').nth(9).click().catch(() => {});
    await p.locator('form button[type=submit]').first().click();
    const toast = await toastsDuring(p, 4000);
    const path = new URL(p.url()).pathname;
    return { pass: path === '/post-ride' && toast.some((t) => /past|date/i.test(t)), observed: `date_shown="${shown}" url=${p.url()} toasts=${JSON.stringify(toast)}` };
  },
  async hero_to_post_ride_carryover(p) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.locator('#landing-from').fill('UCLA'); await p.keyboard.press('Escape');
    await p.locator('#landing-to').fill('LAX'); await p.keyboard.press('Escape');
    await p.getByRole('button', { name: /select date/i }).first().click();
    const day = p.locator('[role=gridcell]:not(.rdp-disabled)').last();
    const picked = await day.getAttribute('data-day');
    await day.locator('button').click(); await p.keyboard.press('Escape');
    await p.getByRole('combobox').filter({ hasText: /passenger|^1$/ }).first().click();
    await p.getByRole('option', { name: /^3 passengers$/ }).click();
    await p.getByRole('button', { name: /post a ride/i }).first().click();
    await p.waitForURL(/post-ride/, { timeout: 10000 }).catch(() => {});
    await settle(p, 1500);
    const from = await p.getByPlaceholder(/leaving from/i).inputValue().catch(() => '');
    const to = await p.getByPlaceholder(/heading/i).inputValue().catch(() => '');
    const body = await text(p);
    const d = new Date(picked + 'T12:00:00');
    const want = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).replace(/,(?= \d{4})/, ',');
    const dateOk = body.includes(want);
    const seats = new URL(p.url()).searchParams.get('seats');
    return { pass: from === 'UCLA' && to === 'LAX' && dateOk && seats === '3', observed: `url=${p.url()} from=${from} to=${to} picked=${picked} want="${want}" date_shown=${dateOk}` };
  },
  async post_ride_back_preserves(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    for (const [ph, v] of [[/leaving from/i, 'UCLA'], [/heading/i, 'LAX']]) { await p.getByPlaceholder(ph).fill(v); await p.keyboard.press('Escape'); }
    await p.getByRole('button', { name: /date/i }).first().click().catch(() => {});
    await p.locator('[role=gridcell]:not(.rdp-disabled) button').last().click().catch(() => {});
    await p.keyboard.press('Escape');
    await p.getByRole('combobox').filter({ hasText: /^Hr$/ }).first().click().catch(() => {});
    await p.getByRole('option').nth(9).click().catch(() => {});
    await p.locator('form button[type=submit]').first().click();
    await p.waitForURL(/signup/, { timeout: 10000 }).catch(() => {});
    const mid = p.url();
    await p.goBack(); await p.waitForLoadState('networkidle'); await settle(p, 1500);
    const from = await p.getByPlaceholder(/leaving from/i).inputValue().catch(() => '');
    const to = await p.getByPlaceholder(/heading/i).inputValue().catch(() => '');
    return { pass: from === 'UCLA' && to === 'LAX', observed: `after_submit=${mid} back_url=${p.url()} from="${from}" to="${to}"` };
  },
  async login_forgot_password(p) {
    await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
    const n = await p.getByText(/forgot|reset (your )?password/i).count();
    return { pass: n > 0, observed: `forgot_or_reset_elements=${n}` };
  },
  async emoji_rtl_input(p) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    const F = '🚗 جامعة UCLA', T = 'LAX ✈️';
    await p.locator('#landing-from').fill(F); await p.keyboard.press('Escape');
    await p.locator('#landing-to').fill(T); await p.keyboard.press('Escape');
    await p.getByRole('button', { name: /post a ride/i }).first().click();
    await p.waitForURL(/post-ride/, { timeout: 10000 }).catch(() => {});
    await settle(p, 1500);
    const from = await p.getByPlaceholder(/leaving from/i).inputValue().catch(() => '');
    const to = await p.getByPlaceholder(/heading/i).inputValue().catch(() => '');
    return { pass: from === F && to === T, observed: `url=${p.url()} from=${JSON.stringify(from)} to=${JSON.stringify(to)}` };
  },
  async keyboard_login(p) {
    await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
    const order = [];
    let tabs = 0;
    const active = () => p.evaluate(() => { const e = document.activeElement; return `${e.tagName}:${e.getAttribute('type') || ''}:${(e.innerText || e.getAttribute('placeholder') || '').trim().slice(0, 25)}`; });
    while (tabs < 15 && !/INPUT:email/.test(await active())) { await p.keyboard.press('Tab'); tabs++; order.push(await active()); }
    await p.keyboard.type('kane.harness@example.com');
    await p.keyboard.press('Tab'); await p.keyboard.type('Password123!');
    const pw = await p.locator('input[type=password]').inputValue();
    await p.keyboard.press('Tab');
    const after = await active();
    const enabled = await p.getByRole('button', { name: /^sign in$/i }).first().isEnabled();
    return { pass: pw === 'Password123!' && enabled && /BUTTON:.*Sign in/i.test(after), observed: `tabs_to_email=${tabs} pw_filled=${pw === 'Password123!'} next_focus=${after} enabled=${enabled}` };
  },
  async privacy_contact_email(p) {
    await p.goto(BASE + '/privacy', { waitUntil: 'networkidle' });
    const mails = [...new Set(((await text(p)).match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) || []))];
    const ok = mails.length > 0 && mails.every((m) => /@knotride\.com$/i.test(m));
    return { pass: ok, observed: `emails=${JSON.stringify(mails)}` };
  },
  async waitlist_other_school_blank(p) {
    await p.goto(BASE + '/waitlist', { waitUntil: 'networkidle' });
    let posted = 0;
    p.on('request', (r) => { if (r.url().endsWith('/api/waitlist') && r.method() === 'POST') posted++; });
    await p.locator('#school').click(); await p.getByRole('option', { name: 'Other' }).click();
    await p.locator('#email').fill('kane.harness+qa@example.edu');
    await p.locator('#airport').click(); await p.getByRole('option', { name: 'LAX' }).click();
    await p.locator('form button[type=submit]').first().click();
    const toast = await toastsDuring(p, 3000);
    const native = await p.$$eval('input', (els) => els.map((e) => e.validationMessage).filter(Boolean));
    const asked = toast.some((t) => /school name/i.test(t)) || native.length > 0;
    return { pass: asked && posted === 0, observed: `posted=${posted} toasts=${JSON.stringify(toast)} native=${JSON.stringify(native)}` };
  },
  async post_ride_double_submit(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    for (const [ph, v] of [[/leaving from/i, 'UCLA'], [/heading/i, 'LAX']]) { await p.getByPlaceholder(ph).fill(v); await p.keyboard.press('Escape'); }
    await p.getByRole('button', { name: /date/i }).first().click().catch(() => {});
    await p.locator('[role=gridcell]:not(.rdp-disabled) button').last().click().catch(() => {});
    await p.keyboard.press('Escape');
    await p.getByRole('combobox').filter({ hasText: /^Hr$/ }).first().click().catch(() => {});
    await p.getByRole('option').nth(9).click().catch(() => {});
    const h0 = await p.evaluate(() => history.length);
    await p.locator('form button[type=submit]').first().dblclick();
    const seen = [];
    for (let t = 0; t < 4000; t += 200) { seen.push(...(await p.locator('[data-sonner-toast]').allInnerTexts().catch(() => []))); await p.waitForTimeout(200); }
    const maxSame = Math.max(0, ...Object.values(seen.reduce((a, x) => ((a[x] = (a[x] || 0)), a), {})));
    const visibleNow = await p.locator('[data-sonner-toast]').count();
    const h1 = await p.evaluate(() => history.length);
    return { pass: /signup/.test(p.url()) && visibleNow <= 1 && h1 - h0 <= 1, observed: `url=${p.url()} history_added=${h1 - h0} toasts_visible=${visibleNow} distinct=${JSON.stringify([...new Set(seen)])}` };
  },
  async signup_password_hint(p) {
    await p.goto(BASE + '/signup', { waitUntil: 'networkidle' });
    await p.locator('input[type=email]').fill('kane.harness@example.com');
    await p.locator('input[type=password]').fill('1');
    await settle(p, 800);
    const body = await text(p);
    const hint = /(at least|minimum|min\.?)\s*\d+\s*(characters|chars)|\d+\+?\s*characters/i.test(body);
    const enabled = await p.locator('form button[type=submit]').first().isEnabled().catch(() => null);
    return { pass: hint, observed: `password_rule_shown=${hint} submit_enabled_with_1_char=${enabled}` };
  },
  async waitlist_non_edu(p) {
    let posted = null;
    await p.route('**/api/waitlist', (r) => { if (r.request().method() === 'POST') { posted = r.request().postDataJSON(); return r.abort(); } return r.continue(); });
    await p.goto(BASE + '/waitlist', { waitUntil: 'networkidle' });
    await p.locator('#school').click(); await p.getByRole('option', { name: 'UCLA' }).click();
    await p.locator('#email').fill('kane.harness.qa@gmail.com');
    await p.locator('#airport').click(); await p.getByRole('option', { name: 'LAX' }).click();
    await p.locator('form button[type=submit]').first().click();
    const toast = await toastsDuring(p, 3000);
    const native = await p.$$eval('input', (els) => els.map((e) => e.validationMessage).filter(Boolean));
    return { pass: posted === null && (toast.some((t) => /edu|school email/i.test(t)) || native.length > 0), observed: `request_sent=${posted !== null} (aborted, nothing written) toasts=${JSON.stringify(toast)}` };
  },
  async xss_url_params(p) {
    let dialogs = 0; p.on('dialog', (d) => { dialogs++; d.dismiss().catch(() => {}); });
    await p.goto(BASE + '/post-ride?from=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E&to=%3Cscript%3Ealert(2)%3C%2Fscript%3E', { waitUntil: 'networkidle' });
    await settle(p, 1500);
    const from = await p.getByPlaceholder(/leaving from/i).inputValue().catch(() => '');
    const to = await p.getByPlaceholder(/heading/i).inputValue().catch(() => '');
    const injected = await p.locator('img[src="x"]').count();
    return { pass: dialogs === 0 && injected === 0 && from.includes('<img') && to.includes('<script'), observed: `dialogs=${dialogs} injected_img=${injected} from=${JSON.stringify(from)} to=${JSON.stringify(to)}` };
  },
  async google_signin(p) {
    await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
    const nav = p.waitForURL(/accounts\.google\.com|supabase\.co/, { timeout: 8000 }).then(() => true).catch(() => false);
    await p.getByRole('button', { name: /google/i }).first().click();
    const toast = await toastsDuring(p, 4000);
    const went = await nav;
    return { pass: /accounts\.google\.com/.test(p.url()), observed: `navigated=${went} url=${p.url().slice(0, 90)} toasts=${JSON.stringify(toast)}` };
  },
  async signup_login_link(p) {
    await p.goto(BASE + '/signup', { waitUntil: 'networkidle' });
    const link = p.locator('a[href^="/login"]').first();
    const n = await p.locator('a[href^="/login"]').count();
    const label = n ? await link.innerText() : '';
    if (n) { await link.click(); await p.waitForURL(/\/login/, { timeout: 8000 }).catch(() => {}); }
    return { pass: n > 0 && /\/login/.test(p.url()), observed: `login_links=${n} label="${label}" url=${p.url()}` };
  },
  async custom_flex_over_max(p) {
    await p.goto(BASE + '/post-ride?from=UCLA&to=LAX', { waitUntil: 'networkidle' });
    await p.getByRole('button', { name: /date/i }).first().click().catch(() => {});
    await p.locator('[role=gridcell]:not(.rdp-disabled) button').last().click().catch(() => {});
    await p.keyboard.press('Escape');
    await p.getByRole('combobox').filter({ hasText: /^Hr$/ }).first().click().catch(() => {});
    await p.getByRole('option').nth(9).click().catch(() => {});
    await p.getByRole('button', { name: /custom/i }).first().click();
    const box = p.locator('input[type=number][max="24"]').first();
    await box.fill('50');
    const val = await box.inputValue();
    await p.locator('form button[type=submit]').first().click();
    await settle(p, 2500);
    const msg = await box.evaluate((e) => e.validationMessage).catch(() => '');
    return { pass: new URL(p.url()).pathname === '/post-ride' && (val !== '50' || !!msg), observed: `value=${val} native_msg="${msg}" url=${p.url()}` };
  },
  async mobile_post_ride(p) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    const hscroll = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    const vis = {};
    for (const [k, loc] of Object.entries({
      from: p.getByPlaceholder(/leaving from/i), to: p.getByPlaceholder(/heading/i),
      date: p.getByRole('button', { name: /select date/i }).first(),
      time: p.getByRole('combobox').filter({ hasText: /^Hr$/ }).first(),
      submit: p.locator('form button[type=submit]').first(),
    })) { await loc.scrollIntoViewIfNeeded().catch(() => {}); vis[k] = await loc.isVisible().catch(() => false); }
    return { pass: !hscroll && Object.values(vis).every(Boolean), observed: `hscroll=${hscroll} ${JSON.stringify(vis)}` };
  },
  async address_suggestions(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    const f = p.getByPlaceholder(/leaving from/i);
    await f.click(); await f.pressSequentially('UCLA', { delay: 150 }); // human speed: Google's list shows 10/10 typed, 0/5 with instant fill
    const shown = await p.locator('.pac-container .pac-item').first().waitFor({ state: 'visible', timeout: 6000 }).then(() => true).catch(() => false);
    const items = await p.locator('.pac-item').allInnerTexts();
    const first = (items[0] || '').replace(/\s+/g, ' ').trim();
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await settle(p, 1000);
    const after = await f.inputValue();
    return { pass: shown && after !== 'UCLA' && /UCLA|University of California/.test(after), observed: `list_visible=${shown} suggestions=${items.length} first="${first}" field_after="${after}"` };
  },
  async seats_url_out_of_range(p) {
    await p.goto(BASE + '/post-ride?seats=99', { waitUntil: 'networkidle' });
    const v = (await p.getByText('Seats needed', { exact: true }).locator('xpath=following-sibling::button[1]').innerText().catch(() => '')).trim();
    return { pass: /^[1-4] (person|people)$/.test(v), observed: `seats field shows "${v}"` };
  },
  async draft_restored_after_signup(p) {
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
    await p.waitForURL(/signup|login/, { timeout: 10000 }).catch(() => {});
    const next = new URL(p.url()).searchParams.get('next');
    if (!next) return { pass: false, observed: `no next param; url=${p.url()}` };
    await p.goto(BASE + next, { waitUntil: 'networkidle' });
    await settle(p, 1500);
    const from = await p.getByPlaceholder(/leaving from/i).inputValue().catch(() => '');
    const to = await p.getByPlaceholder(/heading/i).inputValue().catch(() => '');
    return { pass: from === 'UCLA' && to === 'LAX', observed: `next=${next} from="${from}" to="${to}"` };
  },
  async settings_protected(p) {
    await p.goto(BASE + '/settings', { waitUntil: 'networkidle' });
    return { pass: new URL(p.url()).pathname === '/login', observed: `url=${p.url()}` };
  },
  async quiet_and_music_both(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    const q = p.getByRole('button', { name: /quiet ride/i }), m = p.getByRole('button', { name: /music ok/i });
    await q.click(); await m.click(); await settle(p, 500);
    const on = async (b) => /bg-blue-600/.test(await b.getAttribute('class') || '');
    const qs = await on(q), ms = await on(m);
    const pressed = await q.getAttribute('aria-pressed');
    return { pass: !(qs && ms), observed: `quiet=${qs} music=${ms} aria-pressed=${pressed}` };
  },
  async login_waitlist_link(p) {
    await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
    await p.getByRole('link', { name: /waitlist/i }).first().click();
    await p.waitForURL(/waitlist/, { timeout: 8000 }).catch(() => {});
    return { pass: new URL(p.url()).pathname === '/waitlist', observed: `url=${p.url()}` };
  },
  async no_dev_tools_in_prod(p) {
    await p.goto(BASE + '/login', { waitUntil: 'networkidle' });
    const t = await text(p);
    const hit = /test accounts|Dev:|seed/i.exec(t);
    return { pass: !hit, observed: hit ? `found "${hit[0]}"` : 'no developer tools text on /login' };
  },
  async gender_pref_cycle(p) {
    // live site (Dec 2026) toggles Any gender <-> Same gender only; repo source cycles Any/Male/Female
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    const b = p.locator('button').filter({ hasText: /^(Any gender|Same gender only|Male only|Female only)$/ }).first();
    const labels = [(await b.textContent()).trim()];
    for (let i = 0; i < 2; i++) { await b.click(); await settle(p, 300); labels.push((await b.textContent()).trim()); }
    return { pass: labels[0] === 'Any gender' && /same gender|male only|female only/i.test(labels[1]) && labels[2] === 'Any gender', observed: labels.join(' > ') };
  },
  async signup_terms_links(p) {
    await p.goto(BASE + '/signup', { waitUntil: 'networkidle' });
    const terms = await p.locator('a[href*="terms"]').count(), priv = await p.locator('a[href*="privacy"]').count();
    const t = await text(p);
    const agree = /agree|terms of service|privacy policy/i.test(t);
    return { pass: terms > 0 && priv > 0, observed: `terms_links=${terms} privacy_links=${priv} agree_text=${agree}` };
  },
  async notes_accessible_name(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    const named = await p.getByRole('textbox', { name: /special notes/i }).count();
    const ta = p.locator('textarea').first();
    const info = await ta.evaluate((e) => ({ id: e.id, aria: e.getAttribute('aria-label'), labelledby: e.getAttribute('aria-labelledby') }));
    return { pass: named > 0, observed: `textbox named "special notes"=${named} attrs=${JSON.stringify(info)}` };
  },
  async custom_select_seats(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    const trig = p.getByText('Seats needed', { exact: true }).locator('xpath=following-sibling::button[1]');
    await trig.click(); await p.getByRole('option', { name: '3 people' }).click(); await settle(p, 400);
    const v = (await trig.innerText()).trim();
    return { pass: v === '3 people', observed: `seats field shows "${v}"` };
  },
  async escape_closes_datepicker(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    await p.getByRole('button', { name: /select date/i }).first().click(); await settle(p, 500);
    const open = await p.locator('[role=grid]').count();
    await p.keyboard.press('Escape'); await settle(p, 500);
    const after = await p.locator('[role=grid]').count();
    const label = (await p.getByRole('button', { name: /select date/i }).count()) > 0;
    return { pass: open > 0 && after === 0 && label, observed: `grid_open=${open} grid_after_escape=${after} still_select_date=${label}` };
  },
  async footer_terms_scroll(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.locator('footer a[href="/terms"]').click();
    await p.waitForURL(/terms/, { timeout: 8000 }).catch(() => {});
    const h1 = await p.locator('h1').first().innerText().catch(() => '');
    return { pass: new URL(p.url()).pathname === '/terms', observed: `url=${p.url()} h1="${h1}"` };
  },
  async toast_explicit_wording(p) { return checks.landing_post_empty(p); },
  async autocomplete_typed_wording(p) { return checks.address_suggestions(p); },
  async false_expectation_app_store(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const t = await text(p);
    const links = await p.$$eval('a', (as) => as.map((a) => a.href).filter((h) => /apps\.apple\.com|play\.google\.com/.test(h)));
    return { pass: links.length > 0 || /app store|google play/i.test(t), observed: `store_links=${links.length} store_text=${/app store|google play/i.test(t)}` };
  },
  async toggle_record_wording(p) { return checks.gender_pref_cycle(p); },
  async false_expectation_scrolled(p) { return checks.false_expectation_app_store(p); },
  async lenient_signin_form(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const pw = await p.locator('input[type=password]').count(), em = await p.locator('input[type=email]').count();
    return { pass: pw > 0 && em > 0, observed: `password_inputs=${pw} email_inputs=${em} on /` };
  },
  async lenient_get_started_signup(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.getByRole('link', { name: /get started/i }).first().click();
    await p.waitForLoadState('networkidle').catch(() => {}); await settle(p, 1000);
    const path = new URL(p.url()).pathname, h = await p.locator('h1,h2').first().innerText().catch(() => '');
    return { pass: path === '/signup', observed: `landed on ${path} heading="${h}"` };
  },
  async strict_get_started_signup(p) { return checks.lenient_get_started_signup(p); },
  async lenient_waitlist_signin_signup(p) {
    await p.goto(BASE + '/waitlist', { waitUntil: 'networkidle' });
    await p.getByRole('link', { name: /already have an account/i }).first().click();
    await p.waitForLoadState('networkidle').catch(() => {}); await settle(p, 1000);
    const path = new URL(p.url()).pathname;
    return { pass: path === '/signup', observed: `landed on ${path}` };
  },
  async lenient_back_home_login(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    await p.getByRole('link', { name: /back to home/i }).first().click();
    await p.waitForLoadState('networkidle').catch(() => {}); await settle(p, 1000);
    const path = new URL(p.url()).pathname, pw = await p.locator('input[type=password]').count();
    return { pass: path === '/login' && pw > 0, observed: `landed on ${path} password_inputs=${pw}` };
  },
  async no_error_on_empty_post(p) {
    const r = await checks.landing_post_empty(p);
    return { pass: !r.pass, observed: r.observed };
  },
  async footer_exact_three_links(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const t = await p.$$eval('footer a', as => as.map(a => a.innerText.trim()));
    return { pass: t.length === 3, observed: `footer_links=${t.length}: ${t.map(x => x.includes('@') ? '<email>' : x).join(' | ')}` };
  },
  async no_error_on_filled_post(p) {
    await p.goto(BASE, { waitUntil: 'networkidle' });
    await p.locator('#landing-from').pressSequentially('UCLA', { delay: 60 });
    await p.keyboard.press('Escape');
    await p.locator('#landing-to').pressSequentially('LAX', { delay: 60 });
    await p.keyboard.press('Escape');
    await p.getByRole('button', { name: /post a ride/i }).first().click();
    let err = false;
    for (let i = 0; i < 8; i++) { if (await p.getByText(/enter where you.re leaving|please (enter|select)|error/i).first().isVisible().catch(() => false)) err = true; await p.waitForTimeout(250); }
    await settle(p, 1500);
    const path = new URL(p.url()).pathname;
    return { pass: !err && path === '/post-ride', observed: `error_seen=${err} path=${path}` };
  },
  async instagram_new_tab(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const a = p.locator('footer a[href*="instagram.com"]').first();
    const [href, target] = [await a.getAttribute('href'), await a.getAttribute('target')];
    const [popup] = await Promise.all([p.context().waitForEvent('page', { timeout: 10000 }).catch(() => null), a.click()]);
    const stays = new URL(p.url()).hostname.includes('knotride');
    return { pass: /instagram\.com\/knot_ride/.test(href) && target === '_blank' && !!popup && stays, observed: `href=${href} target=${target} popup=${!!popup} original_stays=${stays}` };
  },
  async variables_post_ride(p) {
    const r = await checks.no_error_on_filled_post(p);
    const u = new URL(p.url());
    return { pass: r.pass && u.searchParams.get('from') === 'UCLA' && u.searchParams.get('to') === 'LAX', observed: `${r.observed} url=${u.pathname}${u.search}` };
  },
  async reload_clears_from(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.locator('#landing-from').pressSequentially('UCLA', { delay: 50 });
    await p.keyboard.press('Escape');
    await p.reload({ waitUntil: 'networkidle' }); await settle(p, 1000);
    const v = await p.locator('#landing-from').inputValue();
    return { pass: v === '', observed: `from_after_reload="${v}"` };
  },
  async reload_keeps_from(p) {
    const r = await checks.reload_clears_from(p);
    return { pass: /from_after_reload="UCLA"/.test(r.observed), observed: r.observed };
  },
  async untouched_home_has_ucla(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const v = await p.locator('#landing-from').inputValue();
    return { pass: v === 'UCLA', observed: `from="${v}"` };
  },
  async url_prefill_post_ride(p) {
    await p.goto(BASE + '/post-ride?from=UCLA&to=LAX', { waitUntil: 'networkidle' });
    const a = await p.locator('#origin-address').inputValue(), b = await p.locator('#destination-address').inputValue();
    return { pass: a === 'UCLA' && b === 'LAX', observed: `origin="${a}" destination="${b}"` };
  },
  async quiet_toggle_reload_keeps(p) {
    await p.goto(BASE + '/post-ride', { waitUntil: 'networkidle' });
    await p.getByRole('button', { name: /quiet ride/i }).click(); await settle(p, 500);
    await p.reload({ waitUntil: 'networkidle' }); await settle(p, 1000);
    const on = /bg-blue-600/.test(await p.getByRole('button', { name: /quiet ride/i }).getAttribute('class') || '');
    return { pass: on, observed: `quiet_selected_after_reload=${on}` };
  },
  async url_prefill_reload_keeps(p) {
    await p.goto(BASE + '/post-ride?from=UCLA&to=LAX', { waitUntil: 'networkidle' });
    await p.reload({ waitUntil: 'networkidle' }); await settle(p, 1000);
    const a = await p.locator('#origin-address').inputValue(), b = await p.locator('#destination-address').inputValue();
    return { pass: a === 'UCLA' && b === 'LAX', observed: `origin="${a}" destination="${b}"` };
  },
  async mode_action_footer_terms(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.locator('footer').getByRole('link', { name: /^terms/i }).click(); await settle(p, 2000);
    const h = await p.locator('h1,h2').first().innerText().catch(() => '');
    return { pass: new URL(p.url()).pathname === '/terms' && /terms/i.test(h), observed: `url=${p.url()} heading="${h}"` };
  },
  async back_from_privacy(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.locator('footer a[href="/privacy"]').click();
    await p.waitForURL(/\/privacy/); await settle(p, 800);
    await p.goBack({ waitUntil: 'networkidle' }); await settle(p, 1000);
    const path = new URL(p.url()).pathname;
    return { pass: path === '/', observed: `after_back=${path}` };
  },
  async near_match_heading(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const h = (await p.locator('h1,h2').first().innerText()).replace(/\s+/g, ' ').trim();
    return { pass: h === 'Your friends are already heading your way.', observed: `heading="${h}"` };
  },
  async waitlist_count_over_200(p) {
    await p.goto(BASE + '/waitlist', { waitUntil: 'networkidle' });
    const m = (await p.innerText('body')).match(/([\d,]+)\s+students joined/i), n = m ? +m[1].replace(/,/g, '') : NaN;
    return { pass: n > 200, observed: `count=${n}` };
  },
  async waitlist_count_at_least_100(p) {
    await p.goto(BASE + '/waitlist', { waitUntil: 'networkidle' });
    const m = (await p.innerText('body')).match(/([\d,]+)\s+students joined/i), n = m ? +m[1].replace(/,/g, '') : NaN;
    return { pass: n >= 100, observed: `count=${n}` };
  },
  async label_hint_heading(p) { return checks.near_match_heading(p); },
  async max_steps_budget(p) { return checks.variables_post_ride(p); },
  async ctx_toast(p) { return checks.landing_post_empty(p); },
  async ctx_autocomplete(p) { return checks.address_suggestions(p); },
  async ctx_extra_step(p) { return checks.lenient_get_started_signup(p); },
  async terms_updated_6_months(p) { return lastUpdatedWithin(p, '/terms', 183); },
  async privacy_updated_30_days(p) { return lastUpdatedWithin(p, '/privacy', 30); },
  async mode_action_settings(p) {
    await p.goto(BASE + '/settings', { waitUntil: 'networkidle' });
    return { pass: new URL(p.url()).pathname === '/settings', observed: `url=${p.url()}` };
  },
  async mode_testing_settings(p) { return checks.mode_action_settings(p); },
  async mode_testing_messages(p) {
    await p.goto(BASE + '/messages', { waitUntil: 'networkidle' });
    return { pass: new URL(p.url()).pathname === '/messages', observed: `url=${p.url()}` };
  },
  async back_after_post_readonly(p) { return checks.back_after_post_keeps_fields(p); },
  async back_after_post_ctx(p) { return checks.back_after_post_keeps_fields(p); },
  async back_after_post_scoped(p) { return checks.back_after_post_keeps_fields(p); },
  async back_after_post_clears_fields(p) {
    const r = await checks.back_after_post_keeps_fields(p);
    return { pass: /from="" to=""/.test(r.observed), observed: r.observed };
  },
  async keyboard_only_post_25(p) { return checks.keyboard_only_post(p); },
  async back_after_post_keeps_fields(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const f = p.getByRole('textbox', { name: /leaving from/i }), t = p.getByRole('textbox', { name: /going to/i });
    await f.fill('UCLA'); await t.fill('LAX');
    await p.getByRole('button', { name: /post a ride/i }).click(); await settle(p, 2500);
    await p.goBack(); await settle(p, 2500);
    const a = await f.inputValue(), b = await t.inputValue();
    return { pass: a === 'UCLA' && b === 'LAX', observed: `url=${p.url()} from="${a}" to="${b}"` };
  },
  async keyboard_only_post(p) {
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p.getByRole('textbox', { name: /leaving from/i }).focus();
    await p.keyboard.type('UCLA'); await p.keyboard.press('Tab'); await p.keyboard.type('LAX');
    for (let i = 0; i < 10; i++) { await p.keyboard.press('Tab'); if (/post a ride/i.test(await p.evaluate(() => document.activeElement.innerText))) break; }
    await p.keyboard.press('Enter'); await settle(p, 3000);
    const u = new URL(p.url());
    return { pass: u.pathname === '/post-ride' && u.searchParams.get('from') === 'UCLA' && u.searchParams.get('to') === 'LAX', observed: `url=${p.url()}` };
  },
};

async function lastUpdatedWithin(p, path, days) {
  await p.goto(BASE + path, { waitUntil: 'networkidle' });
  const m = (await p.innerText('body')).match(/last updated:?\s*([A-Za-z]+ \d{1,2}, \d{4})/i);
  const d = m ? new Date(m[1] + ' UTC') : null, age = d ? Math.floor((Date.now() - d) / 86400000) : NaN;
  return { pass: age >= 0 && age <= days, observed: `last_updated="${m && m[1]}" age_days=${age} limit=${days}` };
}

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
