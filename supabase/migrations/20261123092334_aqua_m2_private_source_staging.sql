-- Aqua M2 private, non-publishing source staging.
-- Production application requires separate database-change approval.
create schema if not exists aqua_import;
revoke all on schema aqua_import from public, anon, authenticated;
grant usage on schema aqua_import to service_role;

create table aqua_import.source_batches (
  id uuid primary key default gen_random_uuid(),
  dataset_key text not null check (length(btrim(dataset_key)) between 2 and 120),
  source_version text not null check (length(btrim(source_version)) between 2 and 100),
  source_uri text not null check (source_uri ~ '^https://'),
  source_sha256 text not null check (source_sha256 ~ '^[a-f0-9]{64}$'),
  source_license text not null check (source_license in ('CC-BY-4.0', 'CC-BY-NC-4.0', 'OTHER', 'UNKNOWN')),
  license_uri text not null check (license_uri ~ '^https://'),
  authorized_use text not null default 'unverified'
    check (authorized_use in ('noncommercial', 'commercial', 'unverified')),
  rights_verified boolean not null default false,
  status text not null default 'staged'
    check (status in ('staged', 'held', 'rejected')),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now(),
  unique (dataset_key, source_sha256)
);

create table aqua_import.source_rows (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references aqua_import.source_batches(id) on delete restrict,
  row_key text not null check (length(btrim(row_key)) between 1 and 250),
  scientific_name text not null check (length(btrim(scientific_name)) between 3 and 250),
  raw_row jsonb not null check (jsonb_typeof(raw_row) = 'object'),
  row_sha256 text not null check (row_sha256 ~ '^[a-f0-9]{64}$'),
  species_id uuid references public.species(id) on delete restrict,
  identity_status text not null default 'unmatched'
    check (identity_status in ('exact_match', 'unmatched', 'ambiguous', 'identity_hold')),
  created_at timestamptz not null default now(),
  unique (batch_id, row_key),
  constraint exact_match_requires_catalog_species check (
    (identity_status = 'exact_match' and species_id is not null)
    or (identity_status <> 'exact_match' and species_id is null)
  )
);
create index source_rows_matched_species_idx on aqua_import.source_rows(species_id)
  where species_id is not null;

create table aqua_import.field_candidates (
  id uuid primary key default gen_random_uuid(),
  source_row_id uuid not null references aqua_import.source_rows(id) on delete restrict,
  field_key text not null check (field_key in (
    'water', 'temperature', 'ph', 'gh', 'adult_size', 'tank_size',
    'social_behavior', 'territoriality', 'predation')),
  source_value jsonb not null check (jsonb_typeof(source_value) = 'object'),
  source_semantics text not null check (length(btrim(source_semantics)) between 3 and 200),
  review_state text not null default 'unreviewed'
    check (review_state in ('unreviewed', 'identity_hold', 'license_hold',
                           'scope_hold', 'ready_for_review', 'rejected')),
  created_at timestamptz not null default now(),
  unique (source_row_id, field_key)
);
create index field_candidates_by_review_state_idx
  on aqua_import.field_candidates(review_state, field_key);

-- No approved state and no trigger into official field reviews or PairRules.
alter table aqua_import.source_batches enable row level security;
alter table aqua_import.source_rows enable row level security;
alter table aqua_import.field_candidates enable row level security;
revoke all on all tables in schema aqua_import from public, anon, authenticated;
grant select, insert, update on all tables in schema aqua_import to service_role;
revoke delete, truncate, references, trigger on all tables in schema aqua_import from service_role;

comment on schema aqua_import is 'Private import staging excluded from Data API, not scientific or stocking authority.';
comment on table aqua_import.source_batches is 'Versioned source input hashes and reuse rights; do not publish.';
comment on table aqua_import.source_rows is 'Raw publisher records with exact catalog identity or explicit unmatched state.';
comment on table aqua_import.field_candidates is 'Unreviewed source traits; formal approval uses existing Field Authority.';
