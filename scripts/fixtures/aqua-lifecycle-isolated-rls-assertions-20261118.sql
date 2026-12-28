-- Execute AFTER migration in a fresh PostgreSQL cluster.
-- All changes are in a disposable isolated cluster, not Production.
do $$ begin
  if array_to_string(enum_range(null::public.aquarium_life_stage),',')
    <> 'unknown,fry,juvenile,subadult,adult' then
    raise exception 'ENUM_MIGRATION_INCORRECT';
  end if;
  if (select count(*) from public.aquarium_species_batches
      where life_stage='adult')<>1 or
     (select count(*) from public.aquarium_species_batches
      where life_stage='unknown')<>1 then
    raise exception 'PREEXISTING_LIFE_STAGE_LOST';
  end if;
end $$;
-- User A authenticated writes two documented new lifecycle batches.
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',true);
insert into public.aquarium_species_batches
(id,aquarium_species_id,quantity,entry_date,life_stage) values
('11100000-0000-0000-0000-000000000002','11000000-0000-0000-0000-000000000001',2,'2026-11-18','fry'),
('11100000-0000-0000-0000-000000000003','11000000-0000-0000-0000-000000000001',1,'2026-11-18','subadult');
do $$ begin
  if (select count(*) from public.aquarium_species_batches
      where life_stage in ('fry','subadult'))<>2 then
    raise exception 'OWNER_WRITE_FAILED';
  end if;
  if (select count(*) from public.aquarium_species_batches)<>3 then
    raise exception 'RLS_SELECT_LEAKED_OTHER_TANK';
  end if;
end $$;
commit;
-- User B in an independent session may see only own legacy batch and cannot
-- read, update, delete, or insert records for owner A's fish.
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',true);
do $$ declare changed int;begin
  if (select count(*) from public.aquarium_species_batches)<>1 then
    raise exception 'CROSS_TENANT_READ';
  end if;
  update public.aquarium_species_batches set life_stage='subadult'
    where id='11100000-0000-0000-0000-000000000002';
  get diagnostics changed=row_count;
  if changed<>0 then raise exception 'CROSS_TENANT_UPDATE'; end if;
  delete from public.aquarium_species_batches
    where id='11100000-0000-0000-0000-000000000002';
  get diagnostics changed=row_count;
  if changed<>0 then raise exception 'CROSS_TENANT_DELETE'; end if;
end $$;
do $$ begin
  begin
    insert into public.aquarium_species_batches
      (id,aquarium_species_id,quantity,entry_date,life_stage)
    values('99900000-0000-0000-0000-000000000009',
      '11000000-0000-0000-0000-000000000001',1,'2026-11-18','fry');
    raise exception 'CROSS_TENANT_INSERT_ALLOWED';
  exception
    when insufficient_privilege then null;
  end;
end $$;
commit;
-- Anonymous caller has no authenticated owner's private records.
begin;
set local role anon;
do $$ declare visible_count integer; begin
  begin
    select count(*) into visible_count from public.aquarium_species_batches;
    if visible_count<>0 then raise exception 'ANONYMOUS_READ_LEAK'; end if;
  exception when insufficient_privilege then
    -- Equally valid deny: no privilege to traverse the owner chain.
    null;
  end;
end $$;
commit;
-- Reconnect as owner A to simulate a fresh read/reload after committed writes.
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',true);
do $$ declare stages text;begin
  select string_agg(life_stage::text,',' order by life_stage)
    into stages from public.aquarium_species_batches where deleted_at is null;
  if stages <> 'fry,subadult,adult' then
    raise exception 'REFRESH_FAILED_OR_STAGE_REORDERED: %', stages;
  end if;
end $$;
-- Owner A may edit only own batch, with new enum and old data retained.
update public.aquarium_species_batches set life_stage='juvenile'
 where id='11100000-0000-0000-0000-000000000003';
do $$ begin
  if (select life_stage::text from public.aquarium_species_batches
    where id='11100000-0000-0000-0000-000000000003') <> 'juvenile'
  then raise exception 'OWNER_BATCH_PATCH_FAILED'; end if;
end $$;
-- A user may PATCH their own batch without losing its source stage after saving.
update public.aquarium_species_batches set life_stage='subadult'
 where id='11100000-0000-0000-0000-000000000003';
commit;
-- Unknown/fry/subadult/adult/juvenile all remain representable.
select 'AQUA_ISOLATED_POSTGRES_OWNER_STAGE_RLS_REFRESH_PASS' as outcome,
  array_to_string(enum_range(null::public.aquarium_life_stage),',') as available_stages,
  (select count(*) from public.aquarium_species_batches) as total_isolated_rows;
