#!/usr/bin/env bash
set -euo pipefail
# LOCAL PostgreSQL integration only. No Supabase network/database writes.
cd "$(dirname "$0")/.."
PG=/opt/homebrew/opt/postgresql@17/bin
TMP="$(mktemp -d /tmp/aqua-m2-staging-it-XXXXXXXX)"
chmod 700 "$TMP"
cleanup() {
  LC_ALL=C "$PG/pg_ctl" -D "$TMP/data" -m immediate stop > /dev/null 2>&1 || true
  rm -rf "$TMP"
}
trap cleanup EXIT
LC_ALL=C "$PG/initdb" -D "$TMP/data" -A trust -U postgres --locale=C --encoding=UTF8 --no-instructions > "$TMP/init.log" 2>&1
LC_ALL=C "$PG/pg_ctl" -D "$TMP/data" -l "$TMP/postgres.log" -o "-c listen_addresses= -k $TMP" start > "$TMP/start.log" 2>&1 || {
  tail -25 "$TMP/postgres.log"; exit 1;
}
psql_local() { LC_ALL=C psql -X -v ON_ERROR_STOP=1 -h "$TMP" -U postgres -d postgres "$@"; }
psql_local -c "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;" > /dev/null
python3 - <<'PY' > "$TMP/fixture.sql"
import json
report = json.load(open("evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json"))
print("create table public.species (id uuid primary key default gen_random_uuid(), catalog_key text unique not null, scientific_name text not null, status text not null, deleted_at timestamptz);")
print("create table public.species_compatibility_field_reviews (id uuid primary key default gen_random_uuid(), species_id uuid, field text);")
for item in report["aquacompatMatchedSpecies"]:
    key = item["speciesId"].replace("'", "''")
    scientific = item["originalScientificName"].replace("'", "''")
    print(f"insert into public.species(catalog_key,scientific_name,status) values ('{key}','{scientific}','published');")
PY
psql_local -f "$TMP/fixture.sql" >/dev/null
psql_local -f supabase/migrations/20261123092334_aqua_m2_private_source_staging.sql >/dev/null
python3 scripts/aqua_m2_prepare_staging_import.py > "$TMP/prepare.log"
for run in 1 2; do
  psql_local -f evaluation/product/aqua-m2-20261123-aquacompat29-private-staging-import.sql > "$TMP/import-$run.log"
done
psql_local <<'SQL' > "$TMP/verification.log"
do $gate$
begin
  if (select count(*) from aqua_import.source_batches) <> 1 then raise exception 'batch idempotence FAIL'; end if;
  if (select count(*) from aqua_import.source_rows) <> 29 then raise exception 'source rows FAIL'; end if;
  if (select count(*) from aqua_import.source_rows where identity_status='exact_match') <> 10 then raise exception 'exact match FAIL'; end if;
  if (select count(*) from aqua_import.source_rows where identity_status='unmatched') <> 19 then raise exception 'unmatched preservation FAIL'; end if;
  if (select count(*) from aqua_import.field_candidates) <> 70 then raise exception 'candidate fields FAIL'; end if;
  if (select count(*) from aqua_import.field_candidates where review_state <> 'scope_hold') <> 0 then raise exception 'unreviewed gate FAIL'; end if;
  if (select count(*) from public.species_compatibility_field_reviews) <> 0 then raise exception 'formal reviewed rows changed'; end if;
  if (select count(*) from public.species) <> 10 then raise exception 'formal species rows changed'; end if;
  if has_schema_privilege('anon','aqua_import','USAGE')
    or has_schema_privilege('authenticated','aqua_import','USAGE') then
    raise exception 'public schema exposed';
  end if;
  if (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='aqua_import' and c.relkind='r' and not c.relrowsecurity) <> 0
    then raise exception 'staging RLS disabled'; end if;
end $gate$;
select json_build_object(
  'batchCount',(select count(*) from aqua_import.source_batches),
  'sourceRows',(select count(*) from aqua_import.source_rows),
  'exactMatches',(select count(*) from aqua_import.source_rows where identity_status='exact_match'),
  'unmatchedRows',(select count(*) from aqua_import.source_rows where identity_status='unmatched'),
  'fieldCandidates',(select count(*) from aqua_import.field_candidates),
  'formalFieldReviews',(select count(*) from public.species_compatibility_field_reviews),
  'anonSchemaAccess',has_schema_privilege('anon','aqua_import','USAGE')
) as validation_result;
SQL
if psql_local -c "update aqua_import.field_candidates set review_state='approved' where id=(select id from aqua_import.field_candidates limit 1);" >/dev/null 2>&1; then
  echo "AQUA_M2_ILLEGAL_APPROVAL_ACCEPTED" >&2; exit 1
fi
if psql_local -c "set role anon; select count(*) from aqua_import.source_rows;" >/dev/null 2>&1; then
  echo "AQUA_M2_ANON_READ_ACCEPTED" >&2; exit 1
fi
echo 'AQUA_M2_PRIVATE_STAGING_ISOLATED_POSTGRES_PASS'
grep -F '"batchCount"' "$TMP/verification.log"
echo 'DUPLICATE_IMPORT_INSERTED_ZERO_ADDITIONAL_ROWS=true'
echo 'ILLEGAL_APPROVAL_REJECTED=true'
echo 'ANON_READ_REJECTED=true'
echo 'PRODUCTION_WRITES=0'
