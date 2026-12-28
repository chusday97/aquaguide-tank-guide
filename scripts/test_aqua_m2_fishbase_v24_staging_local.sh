#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
PG=/opt/homebrew/opt/postgresql@17/bin
TMP=$(mktemp -d /tmp/aqua-m2-fishbase-pg-XXXXXXXX)
chmod 700 "$TMP"
cleanup() { LC_ALL=C "$PG/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
LC_ALL=C "$PG/initdb" -D "$TMP/data" -A trust -U postgres --locale=C --encoding=UTF8 --no-instructions > "$TMP/init.log" 2>&1
LC_ALL=C "$PG/pg_ctl" -D "$TMP/data" -l "$TMP/postgres.log" -o "-c listen_addresses= -k $TMP" start > "$TMP/start.log" 2>&1
psql_local() { LC_ALL=C psql -X -v ON_ERROR_STOP=1 -h "$TMP" -U postgres -d postgres "$@"; }
psql_local -c "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;" >/dev/null
python3 - <<'PY' > "$TMP/catalog.sql"
import json,collections
d=json.load(open('evaluation/product/aqua-308-professional-licensed-field-diff-20261121.json'))
sc=collections.defaultdict(list)
for x in d['species']:
 if x['sourceMatch']=='EXACT_NAME':sc[x['fishBaseSpecCode']].append(x)
m=[v[0] for v in sc.values() if len(v)==1]
assert len(m)==98
print("create table public.species (id uuid primary key default gen_random_uuid(), catalog_key text unique not null, scientific_name text not null, status text not null, deleted_at timestamptz);")
print("create table public.species_compatibility_profiles (id uuid primary key default gen_random_uuid(), deleted_at timestamptz);")
print("create table public.species_compatibility_field_reviews (id uuid primary key default gen_random_uuid(), deleted_at timestamptz);")
for x in m:
 k=x['speciesId'].replace("'","''");n=x['scientificName'].replace("'","''")
 print(f"insert into public.species(catalog_key,scientific_name,status) values ('{k}','{n}','published');")
for i in range(388):
 print(f"insert into public.species(catalog_key,scientific_name,status) values ('fixture_{i}','Fixture fish {i}','published');")
print("insert into public.species_compatibility_profiles(id) select gen_random_uuid() from generate_series(1,137);")
PY
psql_local -f "$TMP/catalog.sql" >/dev/null
psql_local -f supabase/migrations/20261123092334_aqua_m2_private_source_staging.sql >/dev/null
for run in 1 2; do
 for table in species ecology diet fooditems; do
  psql_local -f "evaluation/product/aqua-m2-fishbase-v24-private-staging-$table.sql" > "$TMP/$run-$table.log"
 done
done
psql_local <<'SQL' > "$TMP/readback.log"
do $verify$
begin
 if (select count(*) from aqua_import.source_batches)<>4 then raise exception 'four versioned source batches required'; end if;
 if (select count(*) from aqua_import.source_rows)<>586 then raise exception 'source row count mismatch'; end if;
 if (select count(*) from aqua_import.field_candidates)<>199 then raise exception 'candidate count mismatch'; end if;
 if (select count(*) from aqua_import.field_candidates where review_state<>'scope_hold')<>0 then raise exception 'candidate review escalation'; end if;
 if (select count(*) from aqua_import.source_rows where identity_status='exact_match' and species_id is null)<>0 then raise exception 'broken exact FK'; end if;
 if (select count(*) from aqua_import.source_rows where identity_status='identity_hold' and species_id is not null)<>0 then raise exception 'invented duplicate identity match'; end if;
 if (select count(*) from public.species)<>486 or (select count(*) from public.species_compatibility_profiles)<>137 or (select count(*) from public.species_compatibility_field_reviews)<>0 then raise exception 'official content mutated'; end if;
 if has_schema_privilege('anon','aqua_import','USAGE') or has_schema_privilege('authenticated','aqua_import','USAGE') then raise exception 'private schema leaked'; end if;
end $verify$;
select json_build_object('batches',(select count(*) from aqua_import.source_batches),
 'sourceRows',(select count(*) from aqua_import.source_rows),
 'exactMatches',(select count(*) from aqua_import.source_rows where identity_status='exact_match'),
 'identityHeld',(select count(*) from aqua_import.source_rows where identity_status='identity_hold'),
 'candidates',(select count(*) from aqua_import.field_candidates),
 'approvedScientificFields',(select count(*) from public.species_compatibility_field_reviews),
 'anonSchemaAccess',has_schema_privilege('anon','aqua_import','USAGE')) as verification;
SQL
echo "AQUA_M2_FISHBASE_586_ISOLATED_POSTGRES_TWICE_PASS"
grep '\"batches\"' "$TMP/readback.log"
echo "PUBLIC_FIELD_APPROVALS=0; ANON_USAGE=false; DUPLICATE_IMPORT_ADDED=0"
