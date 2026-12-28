#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
PG=/opt/homebrew/opt/postgresql@17/bin
TMP="$(mktemp -d /tmp/aqua-m2-bmelf-social-XXXXXXXX)"
chmod 700 "$TMP"
cleanup() { LC_ALL=C "$PG/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
LC_ALL=C "$PG/initdb" -D "$TMP/data" -A trust -U postgres --locale=C --encoding=UTF8 --no-instructions > "$TMP/init.log" 2>&1
LC_ALL=C "$PG/pg_ctl" -D "$TMP/data" -l "$TMP/postgres.log" -o "-c listen_addresses= -k $TMP" start > "$TMP/start.log" 2>&1
psql_local() { LC_ALL=C psql -X -v ON_ERROR_STOP=1 -h "$TMP" -U postgres -d postgres "$@"; }
psql_local -c "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;" >/dev/null
python3 - <<'PY' > "$TMP/fixture.sql"
import json
p='evaluation/product/aqua-m2-bmelf-1998-social-field-screen-20261123.json'
d=json.load(open(p))
assert len(d['verifiedRows'])==6
print("create table public.species (id uuid primary key default gen_random_uuid(), catalog_key text unique not null, scientific_name text not null, status text not null, deleted_at timestamptz);")
print("create table public.species_compatibility_profiles (id uuid primary key default gen_random_uuid(), deleted_at timestamptz);")
print("create table public.species_compatibility_field_reviews (id uuid primary key default gen_random_uuid(), deleted_at timestamptz);")
for x in d['verifiedRows']:
 k=x['speciesId'].replace("'","''")
 latin=x['scientificName'].replace("'","''")
 print(f"insert into public.species(catalog_key,scientific_name,status) values ('{k}','{latin}','published');")
for i in range(480):
 print(f"insert into public.species(catalog_key,scientific_name,status) values ('test_fish_{i}','Fixture fish {i}','published');")
print("insert into public.species_compatibility_profiles select gen_random_uuid(),null from generate_series(1,137);")
PY
psql_local -f "$TMP/fixture.sql" >/dev/null
psql_local -f supabase/migrations/20261123092334_aqua_m2_private_source_staging.sql >/dev/null
for i in 1 2; do
 psql_local -f evaluation/product/aqua-m2-bmelf-1998-social-field-private-staging.sql > "$TMP/import-$i.log"
done
psql_local <<'SQL' > "$TMP/readback.log"
do $gate$
begin
 if (select count(*) from aqua_import.source_batches)<>1 then raise exception 'batch replay not idempotent'; end if;
 if (select count(*) from aqua_import.source_rows)<>6 then raise exception 'six-source record invariant broken'; end if;
 if (select count(*) from aqua_import.source_rows where identity_status='exact_match')<>6 then raise exception 'exact identity missing'; end if;
 if (select count(*) from aqua_import.field_candidates where field_key='social_behavior' and review_state='scope_hold')<>6 then raise exception 'six new social review candidates missing'; end if;
 if (select count(*) from aqua_import.field_candidates where review_state<>'scope_hold')<>0 then raise exception 'review bypass'; end if;
 if (select count(*) from public.species)<>486 or (select count(*) from public.species_compatibility_profiles)<>137 or (select count(*) from public.species_compatibility_field_reviews)<>0 then raise exception 'formal data mutated'; end if;
 if has_schema_privilege('anon','aqua_import','USAGE') or has_schema_privilege('authenticated','aqua_import','USAGE') then raise exception 'staging exposed'; end if;
 if (select count(*) from aqua_import.field_candidates f join aqua_import.source_rows r on r.id=f.source_row_id where r.species_id is null)<>0 then raise exception 'unmatched candidate attached'; end if;
end $gate$;
select json_build_object('batches',(select count(*) from aqua_import.source_batches),
 'sourceRows',(select count(*) from aqua_import.source_rows),
 'reviewCandidates',(select count(*) from aqua_import.field_candidates),
 'approvedScientificFields',(select count(*) from public.species_compatibility_field_reviews),
 'anonymousAllowed',has_schema_privilege('anon','aqua_import','USAGE')) as result;
SQL
if psql_local -c "update aqua_import.field_candidates set review_state='approved' where id=(select id from aqua_import.field_candidates limit 1);" >/dev/null 2>&1; then
 echo "FAIL: approved status incorrectly accepted" >&2; exit 1
fi
if psql_local -c "set role anon; select count(*) from aqua_import.source_rows;" >/dev/null 2>&1; then
 echo "FAIL: anonymous staging read allowed" >&2; exit 1
fi
echo "AQUA_M2_BMELF6_ISOLATED_POSTGRES_TWICE_PASS"
grep '"batches"' "$TMP/readback.log"
echo "REPLAY_DUPLICATES=0; ANON_READ_REJECTED=true; FORGED_APPROVAL_REJECTED=true"
