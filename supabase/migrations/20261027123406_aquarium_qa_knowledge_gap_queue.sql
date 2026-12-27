begin;

create table if not exists public.aquarium_qa_knowledge_gaps (
  id uuid primary key default gen_random_uuid(),
  normalized_topic text not null unique check (char_length(normalized_topic) between 1 and 240),
  sample_query text not null check (char_length(sample_query) between 1 and 800),
  risk text not null check (risk in ('low', 'medium', 'high')),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  occurrence_count integer not null default 1 check (occurrence_count > 0),
  retrieval_outcome text not null check (retrieval_outcome in ('canonical_miss', 'external_supported', 'external_insufficient')),
  promotion_status text not null default 'observed' check (promotion_status in ('observed', 'queued_for_review', 'promoted', 'held')),
  priority_score integer not null default 0 check (priority_score >= 0),
  external_source_urls jsonb not null default '[]'::jsonb check (jsonb_typeof(external_source_urls) = 'array'),
  review_note text,
  promotion_reference text,
  -- The reviewer identity is recorded on approval, but auth user deletion may
  -- legally anonymize the FK. Keep the immutable decision timestamp, note and
  -- promotion reference as the durable evidence of prior review.
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint aquarium_qa_gap_promoted_requires_review_check check (
    promotion_status <> 'promoted'
    or (
      promotion_reference is not null
      and char_length(btrim(promotion_reference)) > 0
      and review_note is not null
      and char_length(btrim(review_note)) > 0
      -- reviewed_by may become NULL only if auth.users deletes the reviewer;
      -- the admin route requires a real signed-in reviewer at promotion time.
      and reviewed_at is not null
    )
  )
);

-- A reviewer can later be removed from auth.users. The FK may then become
-- NULL without invalidating a previously approved record's source, note,
-- and review timestamp. Promotion itself still requires a real reviewer.
create or replace function public.require_aquarium_qa_reviewer_on_promotion()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.promotion_status = 'promoted' and new.reviewed_by is null then
    if tg_op = 'INSERT' then
      raise exception 'promoted knowledge gap must have a reviewer at approval time';
    elsif old.promotion_status is distinct from 'promoted' then
      raise exception 'promoted knowledge gap must have a reviewer at approval time';
    end if;
  end if;
  return new;
end;
$$;

create or replace trigger aquarium_qa_gap_reviewer_on_promotion
before insert or update of promotion_status on public.aquarium_qa_knowledge_gaps
for each row execute function public.require_aquarium_qa_reviewer_on_promotion();

revoke all on function public.require_aquarium_qa_reviewer_on_promotion()
  from public, anon, authenticated;

create index if not exists aquarium_qa_knowledge_gaps_review_queue_idx
  on public.aquarium_qa_knowledge_gaps(promotion_status, priority_score desc, last_seen_at desc);

alter table public.aquarium_qa_knowledge_gaps enable row level security;

revoke all on public.aquarium_qa_knowledge_gaps from anon, authenticated;
grant select, insert, update on public.aquarium_qa_knowledge_gaps to service_role;

create or replace function public.record_aquarium_qa_knowledge_gap(
  p_normalized_topic text,
  p_sample_query text,
  p_risk text,
  p_retrieval_outcome text,
  p_external_source_urls jsonb default '[]'::jsonb
)
returns table (
  id uuid,
  occurrence_count integer,
  promotion_status text,
  priority_score integer
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_row public.aquarium_qa_knowledge_gaps%rowtype;
begin
  if p_normalized_topic is null
    or char_length(btrim(p_normalized_topic)) = 0
    or char_length(p_normalized_topic) > 240
  then
    raise exception 'invalid normalized topic';
  end if;

  if p_sample_query is null
    or char_length(btrim(p_sample_query)) = 0
    or char_length(p_sample_query) > 800
  then
    raise exception 'invalid sample query';
  end if;

  if p_risk not in ('low', 'medium', 'high') then
    raise exception 'invalid risk';
  end if;

  if p_retrieval_outcome not in ('canonical_miss', 'external_supported', 'external_insufficient') then
    raise exception 'invalid retrieval outcome';
  end if;

  if p_external_source_urls is null or jsonb_typeof(p_external_source_urls) <> 'array' then
    raise exception 'invalid external source urls';
  end if;

  insert into public.aquarium_qa_knowledge_gaps as gap (
    normalized_topic, sample_query, risk, first_seen_at, last_seen_at,
    occurrence_count, retrieval_outcome, promotion_status, priority_score,
    external_source_urls, created_at, updated_at
  )
  values (
    btrim(p_normalized_topic),
    btrim(p_sample_query),
    p_risk,
    v_now,
    v_now,
    1,
    p_retrieval_outcome,
    case when p_risk = 'high' then 'queued_for_review' else 'observed' end,
    (case p_risk when 'high' then 100 when 'medium' then 50 else 20 end)
      + 5
      + (case p_retrieval_outcome when 'external_insufficient' then 20 when 'canonical_miss' then 10 else 5 end),
    p_external_source_urls,
    v_now,
    v_now
  )
  on conflict (normalized_topic) do update
  set
    sample_query = excluded.sample_query,
    risk = case
      when gap.risk = 'high' or excluded.risk = 'high' then 'high'
      when gap.risk = 'medium' or excluded.risk = 'medium' then 'medium'
      else 'low'
    end,
    last_seen_at = v_now,
    occurrence_count = gap.occurrence_count + 1,
    retrieval_outcome = excluded.retrieval_outcome,
    promotion_status = case
      when gap.promotion_status in ('promoted', 'held') then gap.promotion_status
      when gap.risk = 'high' or excluded.risk = 'high' or gap.occurrence_count + 1 >= 3
        then 'queued_for_review'
      else gap.promotion_status
    end,
    priority_score =
      (case
        when gap.risk = 'high' or excluded.risk = 'high' then 100
        when gap.risk = 'medium' or excluded.risk = 'medium' then 50
        else 20
      end)
      + least(20, gap.occurrence_count + 1) * 5
      + (case excluded.retrieval_outcome
          when 'external_insufficient' then 20
          when 'canonical_miss' then 10
          else 5
        end),
    external_source_urls = excluded.external_source_urls,
    updated_at = v_now
  returning gap.* into v_row;

  return query
  select v_row.id, v_row.occurrence_count, v_row.promotion_status, v_row.priority_score;
end;
$$;

revoke all on function public.record_aquarium_qa_knowledge_gap(text, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.record_aquarium_qa_knowledge_gap(text, text, text, text, jsonb)
  to service_role;

commit;
