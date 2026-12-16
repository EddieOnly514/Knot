# Kane loop journal

Newest entries at the bottom. Each cycle lists the change, what Kane was expected to do, what it did, and the friction along the way. Kane findings worth filing are marked **[file]**.

## Cycle 000: setup (2026-12-16)

**Environment**
- Kane CLI 0.10.19 (npm `@testmuai/kane-cli`), Linux x64, headless, no desktop.
- Knot web on `next dev` at localhost:3000, against a local Supabase (CLI 3.6.0, Postgres 17) in Docker.
- The database is rebuilt from `web/supabase/*.sql` in about 2 seconds, then seeded through Knot's own `/api/seed-matches` (15 riders, 15 rides, 2 groups).

**Knot finding (not Kane)**
- The migrations in `web/supabase/` don't replay from scratch. `008_messages.sql` assumes the legacy `messages` table from `001` was dropped by hand, so it fails with `column "conversation_id" does not exist`, and so do 014, 027, 028 and 029. Local workaround: `stack/fixups/after_007.sql`. The real fix belongs in the migrations.

**Kane findings from setup**
1. **[file] `kane-cli login --oauth` crashes on a machine with no desktop.** It spawns `xdg-open`, which doesn't exist, and dies with `Uncaught exception: Error: spawn xdg-open ENOENT`. Expected: print the sign-in URL and keep waiting, as `gh auth login` does. This is the exact situation of a coding agent in a cloud sandbox, which is Kane CLI's main audience.
2. **[file] The OAuth callback wait is hard-coded to 120 seconds** (`waitForCallback`, `12e4`). When it runs out, Kane crashes with `Unhandled rejection: Error: Login cancelled or timed out` instead of exiting with a clear message. 120 seconds is too short when the person signing in is not at the same machine, for example when an agent sends them the link. Worked around locally by raising it to 24 hours in this machine's copy.
3. **[file] There is no headless sign-in that works for a remote agent.** The callback goes to `127.0.0.1` on the machine running Kane, so a person signing in from their own laptop can't finish the flow without relaying the redirect URL. A device-code flow (show a code, sign in from any browser) would solve this. Basic auth with an access key works, but there's no prompt for it in the OAuth path.
4. **[note] `kane-cli login --username x --access-key y` with bad values prints `Credentials not valid` and exits.** That's good. It doesn't say which account or environment it tried.
5. **[note] Every command prints `Skill update available: not installed → 0.1.4` to stderr**, including under `--agent`. It's harmless, but noisy for agents parsing output.
