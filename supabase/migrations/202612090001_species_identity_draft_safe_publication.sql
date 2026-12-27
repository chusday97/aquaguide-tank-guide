-- Aqua: identity-only admin drafts, not a new catalog or reviewer subsystem.
-- No published species can lack the legacy mandatory care columns; identity-only
-- draft rows are not public or eligible for compatibility/stocking reads.
begin;

alter table public.species
  add column if not exists identity_only_draft boolean not null default false;

alter table public.species
  alter column difficulty drop not null,
  alter column water_temperature_text drop not null,
  alter column ph_level_text drop not null,
  alter column water_change_cycle_days drop not null,
  alter column description drop not null,
  alter column diet drop not null,
  alter column tank_size_text drop not null,
  alter column temperament drop not null,
  alter column size_class drop not null;

alter table public.species
  add constraint species_published_care_complete_guard
  check (
    status <> 'published' or (
      identity_only_draft = false
      and difficulty is not null and
      water_temperature_text is not null and
      ph_level_text is not null and
      water_change_cycle_days is not null and
      description is not null and
      diet is not null and
      tank_size_text is not null and
      temperament is not null and
      size_class is not null
    )
  );

-- Strict canonical IDs and draft-only status for new identity candidates.
-- Published variants retain their existing historical names and statuses.
alter table public.species add constraint species_identity_draft_canonical_status_guard
  check (not identity_only_draft or (
    status = 'draft' and catalog_key ~ '^sp_[0-9]{4,}$'
  ));

-- Never apply global taxon uniqueness: existing published species contain
-- legitimate duplicate scientific names for distinct varieties.
create unique index species_identity_draft_scientific_name_unique
  on public.species (lower(btrim(scientific_name)))
  where identity_only_draft = true;

-- A caller may not publish an identity-only draft by updating its status.
-- Status/identity guard remains server-enforced independently of the Admin API.
comment on column public.species.identity_only_draft is
  'Internal identity candidate. Must remain draft until original Reviewer and Field Authority complete; not a publication entitlement.';

commit;
