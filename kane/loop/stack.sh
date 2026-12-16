#!/usr/bin/env bash
# Local stack for the Kane loop: Docker -> local Supabase -> Knot's migrations -> Next dev on :3000.
#   stack.sh up        start everything that is not already running
#   stack.sh reset-db  drop the public schema and replay every migration in web/supabase
#   stack.sh seed      reset the knot-test.dev riders through the app's own dev endpoint
#   stack.sh status
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
STACK="$ROOT/kane/stack"
LOGS="${KANE_LOOP_TMP:-/tmp/kane-loop}"
mkdir -p "$LOGS"
PGURL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"
APP_URL="http://localhost:3000"

# Well-known Supabase CLI demo keys: they only work against the local stack.
ANON="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0"
SERVICE="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU"

docker_up() {
  docker info >/dev/null 2>&1 && return
  (dockerd >"$LOGS/dockerd.log" 2>&1 &)
  for _ in $(seq 30); do docker info >/dev/null 2>&1 && return; sleep 1; done
  echo "dockerd did not start; see $LOGS/dockerd.log" >&2; exit 1
}

supabase_up() {
  if pg_isready -h 127.0.0.1 -p 54322 >/dev/null 2>&1; then return; fi
  (cd "$STACK" && supabase start -x imgproxy,studio,edge-runtime,logflare,vector,supavisor,mailpit,postgres-meta >"$LOGS/supabase.log" 2>&1)
}

reset_db() {
  psql "$PGURL" -q -v ON_ERROR_STOP=1 >/dev/null 2>&1 <<'SQL'
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON SCHEMA public TO postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
DELETE FROM auth.users;
SQL
  local f n
  for f in $(ls "$ROOT"/web/supabase/[0-9]*.sql | sort); do
    psql "$PGURL" -q -v ON_ERROR_STOP=1 -f "$f" >>"$LOGS/migrate.log" 2>&1 || { echo "migration failed: $f (see $LOGS/migrate.log)" >&2; exit 1; }
    n="$(basename "$f" | cut -d_ -f1)"
    if [ -f "$STACK/fixups/after_$n.sql" ]; then
      psql "$PGURL" -q -v ON_ERROR_STOP=1 -f "$STACK/fixups/after_$n.sql" >>"$LOGS/migrate.log" 2>&1
    fi
  done
  psql "$PGURL" -q -c "NOTIFY pgrst, 'reload schema';" >/dev/null
}

write_env() {
  cat >"$ROOT/web/.env.local" <<EOF
# Written by kane/loop/stack.sh for the local Kane loop. Local demo keys only.
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON
SUPABASE_SERVICE_ROLE_KEY=$SERVICE
NEXT_PUBLIC_APP_URL=$APP_URL
EOF
}

app_up() {
  if curl -s -o /dev/null -m 5 "$APP_URL/"; then return; fi
  write_env
  [ -d "$ROOT/web/node_modules" ] || (cd "$ROOT/web" && npm ci >"$LOGS/npm.log" 2>&1)
  (cd "$ROOT/web" && nohup npx next dev --turbopack -p 3000 >"$LOGS/next.log" 2>&1 &)
  for _ in $(seq 60); do curl -s -o /dev/null -m 5 "$APP_URL/" && return; sleep 2; done
  echo "Next dev did not come up; see $LOGS/next.log" >&2; exit 1
}

# Warm the pages the tests visit so Kane does not time out on first compile.
warm() {
  local p
  for p in / /signup /login /onboarding /home /profile /post /matches /messages /settings; do
    curl -s -o /dev/null -m 120 "$APP_URL$p" || true
  done
}

seed() {
  # POST first deletes every @knot-test.dev user (including riders that signup tests created),
  # then recreates the seeded riders, rides, groups and messages.
  curl -sf -X POST "$APP_URL/api/seed-matches" >"$LOGS/seed.json"
}

case "${1:-up}" in
  up)
    docker_up; supabase_up
    psql "$PGURL" -tAc "SELECT to_regclass('public.rides')" | grep -q rides || reset_db
    app_up; seed; warm; echo "stack ready at $APP_URL" ;;
  reset-db) reset_db; echo "database rebuilt from web/supabase" ;;
  seed) seed; echo "seeded" ;;
  warm) warm ;;
  status)
    docker info >/dev/null 2>&1 && echo "docker: up" || echo "docker: down"
    pg_isready -h 127.0.0.1 -p 54322 >/dev/null 2>&1 && echo "postgres: up" || echo "postgres: down"
    curl -s -o /dev/null -m 5 "$APP_URL/" && echo "app: up ($APP_URL)" || echo "app: down" ;;
  *) echo "usage: $0 up|reset-db|seed|warm|status" >&2; exit 2 ;;
esac
