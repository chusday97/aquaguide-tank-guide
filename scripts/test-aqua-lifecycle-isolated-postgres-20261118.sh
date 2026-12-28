#!/usr/bin/env bash
# Disposable Postgres 17 cluster; NEVER connect to project/remote Supabase.
set -euo pipefail
export LC_ALL=C LANG=C
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MIGRATION="$ROOT/supabase/migrations/20261118151922_aqua_livestock_fry_subadult_life_stages.sql"
FIXTURE="$ROOT/scripts/fixtures/aqua-lifecycle-isolated-rls-schema-20261118.sql"
ASSERTIONS="$ROOT/scripts/fixtures/aqua-lifecycle-isolated-rls-assertions-20261118.sql"
TMP="$(mktemp -d /private/tmp/aqua-lifecycle-isolated-pg.XXXXXXXX)"
PORT="$(python3 - <<'PY'
import socket
with socket.socket() as s:
 s.bind(('127.0.0.1',0))
 print(s.getsockname()[1])
PY
)"
cleanup(){
  pg_ctl -D "$TMP/cluster" -m immediate stop >/dev/null 2>&1 || true
  # Only remove files under the unique directory this script created.
  rm -rf -- "$TMP"
}
trap cleanup EXIT
initdb -D "$TMP/cluster" --encoding=UTF8 --locale=C --auth-local=trust --auth-host=trust --no-instructions > "$TMP/initdb.log"
if ! pg_ctl -D "$TMP/cluster" -o "-c listen_addresses=127.0.0.1 -p $PORT -c unix_socket_directories=$TMP" -l "$TMP/postgres.log" -w start > "$TMP/start.log" 2>&1; then
  echo 'ISOLATED_POSTGRES_START_FAILED' >&2
  cat "$TMP/start.log" "$TMP/postgres.log" >&2
  exit 1
fi
P=(psql -X -v ON_ERROR_STOP=1 -h 127.0.0.1 -p "$PORT" -d postgres)
"${P[@]}" -q -f "$FIXTURE"
"${P[@]}" -q -f "$MIGRATION"
# Migration must be idempotent; a reapply cannot destroy existing rows.
"${P[@]}" -q -f "$MIGRATION"
"${P[@]}" -q -f "$ASSERTIONS"
# A NEW psql process (not the first backend session) must see both committed stages.
FRESH_READBACK="$("${P[@]}" -q -At -c "set role authenticated; select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',false); select string_agg(life_stage::text,',' order by life_stage) from public.aquarium_species_batches where deleted_at is null")"
printf '%s\n' "$FRESH_READBACK" | grep -q '^fry,subadult,adult$' || { echo 'FRESH_CONNECTION_READBACK_FAILED' >&2; exit 1; }
echo 'AQUA_FRESH_POSTGRES_CONNECTION_BOTH_NEW_STAGES_PASS fry,subadult,adult'
echo "AQUA_TEST_POSTGRES_CLUSTER_DISPOSABLE true"
echo "AQUA_DATABASE_TARGET local-loopback-only"
echo "AQUA_PRODUCTION_WRITES 0"
