# Kane loop on Knot

A continuous dogfooding loop for Kane CLI (TestMu AI / LambdaTest). It checks whether Kane works as an ongoing loop on one evolving app, rather than as a one-time test generator.

Each cycle:

1. **Reset**: rebuild the local database from `web/supabase/` and reseed the `knot-test.dev` riders (about 2 seconds).
2. **Change**: make the next small change from `changes/backlog.md` in Knot. If it is a spec change, update `spec/` too.
3. **Reconcile**: `kane-cli maintain reconcile` with the new spec, then `maintain evolve --from-stale` for tests that are now out of date.
4. **Run**: `kane-cli testrun run --override-start-url http://localhost:3000 --headless` across the whole suite.
5. **Judge**: compare what Kane did with what it should have done (`changes/backlog.md`). Record findings, friction, credits and timings in `LOOP_LOG.md`.

Everything runs on one machine: Kane drives a local headless Chrome against `next dev` on localhost:3000, backed by a local Supabase in Docker. Nothing touches production data.

## Layout

| Path | What |
|------|------|
| `spec/` | Requirement documents that Kane ingests (its "sources") |
| `.testmuai/context.md` | Notes for the Kane agent about the local app |
| `.testmuai/variables/knot.json` | Test variables (local test password, seeded rider email) |
| `changes/backlog.md` | Planned changes, with what Kane is expected to do for each |
| `loop/stack.sh` | Local stack: Docker, Supabase, migrations, Next dev, seed |
| `loop/k.sh` | Runs one kane-cli command as a recorded stage (NDJSON, exit code, time, credits) |
| `stack/` | Local Supabase config, plus `fixups/` for local-only migration repairs |
| `runs/<cycle>/` | Raw Kane output for every stage of every cycle |
| `LOOP_LOG.md` | Running journal: what changed, what Kane did, what it got right or wrong |

## Running it

```bash
kane/loop/stack.sh up
```

```bash
kane/loop/k.sh 001 coverage cover --mode agent
```

Kane needs a signed-in profile (`kane-cli login`, or `kane-cli login --username … --access-key …`).
