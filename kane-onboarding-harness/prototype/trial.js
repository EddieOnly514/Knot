// Prototype: the whole free-onboarding flow in one step (challenge -> PoW -> trial -> login --token-stdin).
const crypto = require('crypto'), { spawnSync } = require('child_process');
const [real, ident] = process.argv.slice(2);
const HOST = 'https://auth.lambdatest.com';
const post = async (p, b) => { const r = await fetch(HOST + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); if (!r.ok) throw new Error(`${p} -> HTTP ${r.status}`); return r.json(); };
(async () => {
  const ch = await post('/api/agentic/trial/challenge', {});
  let n = 0;
  for (;; n++) { const h = crypto.createHash('sha256').update(`${ch.challenge}:${n}`).digest(); let z = 0; for (const b of h) { if (b === 0) { z += 8; continue; } z += Math.clz32(b) - 24; break; } if (z >= ch.difficulty) break; }
  const t = await post('/api/agentic/trial', { device_id: crypto.randomUUID(), client_name: ident, challenge: ch.challenge, nonce: String(n) });
  const r = spawnSync(real, ['login', '--token-stdin', '--identity', ident], { input: t.access_token, encoding: 'utf8' });
  if (r.status !== 0) { process.stderr.write(r.stdout + r.stderr); process.exit(r.status || 1); }
  console.log(JSON.stringify({ type: 'trial_login', authenticated: true, expires_at: t.expires_at, claim_url: t.claim_url,
    next: `Signed in to a free 1-hour trial. Open claim_url before ${t.expires_at} to keep your runs.` }));
})().catch(e => { console.error(JSON.stringify({ type: 'error', code: 'TRIAL_FAILED', message: String(e.message) })); process.exit(2); });
