import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const migration = readFileSync(resolve(import.meta.dirname, '../supabase/migrations/20261027123406_aquarium_qa_knowledge_gap_queue.sql'), 'utf8');
const adminRoute = readFileSync(resolve(import.meta.dirname, '../apps/api/src/routes/admin-aquarium-qa.ts'), 'utf8');
const answerService = readFileSync(resolve(import.meta.dirname, '../apps/api/src/aquarium-qa-answer-service.ts'), 'utf8');
const adminIndex = readFileSync(resolve(import.meta.dirname, '../apps/api/src/routes/admin.ts'), 'utf8');

assert.match(migration, /create table if not exists public\.aquarium_qa_knowledge_gaps/i);
assert.match(migration, /normalized_topic text not null unique/i);
assert.match(migration, /enable row level security/i);
assert.match(migration, /revoke all on public\.aquarium_qa_knowledge_gaps from anon, authenticated/i);
assert.match(migration, /security invoker/i);
assert.match(migration, /set search_path = ''/i);
assert.match(migration, /on conflict \(normalized_topic\) do update/i);
assert.match(migration, /occurrence_count = gap\.occurrence_count \+ 1/i);
assert.match(migration, /gap\.occurrence_count \+ 1 >= 3/i);
assert.match(migration, /case when p_risk = 'high' then 'queued_for_review'/i);
assert.match(migration, /revoke all on function public\.record_aquarium_qa_knowledge_gap[\s\S]*from public, anon, authenticated/i);
assert.match(migration, /grant execute on function public\.record_aquarium_qa_knowledge_gap[\s\S]*to service_role/i);
assert.match(migration, /promotion_status <> 'promoted'[\s\S]*promotion_reference[\s\S]*review_note[\s\S]*reviewed_at/i);
const checkStart = migration.indexOf("constraint aquarium_qa_gap_promoted_requires_review_check check (");
const checkEnd = migration.indexOf("\n);", checkStart);
const promotedCheck = checkStart >= 0 && checkEnd > checkStart ? migration.slice(checkStart, checkEnd) : "";
assert.ok(promotedCheck, 'promoted evidence constraint is required');
assert.doesNotMatch(promotedCheck, /and reviewed_by is not null/i, 'reviewer deletion must not invalidate completed review');
assert.match(migration, /reviewed_by uuid references auth\.users\(id\) on delete set null/i);
assert.match(migration, /create or replace trigger aquarium_qa_gap_reviewer_on_promotion/i);
assert.match(migration, /if new\.promotion_status = 'promoted' and new\.reviewed_by is null/i);
assert.match(migration, /old\.promotion_status is distinct from 'promoted'/i);
assert.match(migration, /revoke all on function public\.require_aquarium_qa_reviewer_on_promotion\(\)/i);
assert.doesNotMatch(migration, /security definer/i);

assert.match(adminRoute, /promotionStatus: z\.enum\(\['queued_for_review', 'promoted', 'held'\]\)/);
assert.match(adminRoute, /Promoted 必须提供 canonical promotion reference/);
assert.match(adminRoute, /observed: new Set\(\['queued_for_review', 'held'\]\)/);
assert.match(adminRoute, /queued_for_review: new Set\(\['held', 'promoted'\]\)/);
assert.match(adminRoute, /held: new Set\(\['queued_for_review'\]\)/);
assert.match(adminRoute, /promoted: new Set\(\)/);
assert.match(adminIndex, /adminRouter\.use\('\/aquarium-qa', adminAquariumQaRouter\)/);

assert.match(answerService, /shouldRecordKnowledgeGap/);
assert.match(answerService, /knowledgeGapRecorder/);
assert.doesNotMatch(adminRoute, /\.from\('(species|care|knowledge_sources|species_knowledge)'\)/);
assert.doesNotMatch(migration, /insert into public\.(species|care|knowledge_sources|species_knowledge)/i);

console.log('Aquarium Q&A Knowledge Gap DB contract PASS: RLS, service-role-only atomic aggregation, review-state transitions, and no automatic canonical mutation preserved');
