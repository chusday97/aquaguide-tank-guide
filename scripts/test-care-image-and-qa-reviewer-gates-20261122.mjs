import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { latestCareGuides } from '../src/data/latestCareGuideCatalog.ts';
import { isCareImageApprovedForPublication } from '../src/data/careImagePublication.ts';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const formal = JSON.parse(readFileSync('evals/visual-audit/CARE_IMAGE_APPROVAL_MANIFEST_2026-11-03.json', 'utf8'));
const allImages = latestCareGuides.flatMap(guide =>
  [guide.coverUrl, ...guide.steps.map(step => step.imageUrl)]);
assert.equal(latestCareGuides.length, 34);
assert.equal(allImages.length, 136);
assert.equal(new Set(allImages).size, 136);
assert.equal(formal.summary.approved, 0);
assert.equal(allImages.filter(isCareImageApprovedForPublication).length, 0,
  'QA candidate PASS cannot grant publishing rights');
for (const item of formal.items) {
  if (item.reviewStatus !== 'approved' || item.canRelease !== true) continue;
  assert.match(item.sha256, /^[0-9a-f]{64}$/);
  assert.ok(item.approvedBy && item.reviewedAt && item.licenseEvidence);
  const onDisk = resolve('public', item.path.replace(/^\//, ''));
  assert.ok(existsSync(onDisk), 'approved file missing: '+item.path);
  assert.equal(sha(readFileSync(onDisk)), item.sha256, 'stale reviewed bytes: '+item.path);
}
const ui = readFileSync('src/pages/CareEncyclopedia.tsx', 'utf8');
assert.doesNotMatch(ui, /export const isCareGuideStepImageApprovedForDisplay[\s\S]{0,160}return true;/);
assert.match(ui, /isCareImageApprovedForPublication\(step.imageUrl\)/);
assert.match(ui, /isCareDraftPreviewEnabled = import.meta.env.DEV/);
assert.match(ui, /data-care-image-draft-label/);
assert.match(ui, /data-care-image-awaiting-review/);
assert.match(ui, /!isCareDraftPreviewEnabled && !isCareImageApprovedForPublication\(resolved\)/);
assert.doesNotMatch(ui, /src=\{topic.imageUrl\}/, 'Care cover bypasses release gate');
const sql = readFileSync('supabase/migrations/20261027123406_aquarium_qa_knowledge_gap_queue.sql','utf8');
const check = sql.match(/constraint aquarium_qa_gap_promoted_requires_review_check check \(([\s\S]*?)\n\s*\)\n\);/)?.[1];
assert.ok(check,'promoted review CHECK must exist');
assert.match(check,/promotion_reference is not null/);
assert.match(check,/review_note is not null/);
assert.match(check,/reviewed_at is not null/);
assert.doesNotMatch(check,/\band reviewed_by is not null\b/,
  'deleting reviewer would violate promoted check');
assert.match(sql,/reviewed_by uuid references auth.users\(id\) on delete set null/);
assert.match(sql,/create or replace trigger aquarium_qa_gap_reviewer_on_promotion/);
assert.match(sql,/before insert or update of promotion_status on public.aquarium_qa_knowledge_gaps/);
assert.match(sql,/if new.promotion_status = 'promoted' and new.reviewed_by is null/);
assert.match(sql,/old.promotion_status is distinct from 'promoted'/);
assert.match(sql,/security invoker/);
assert.match(sql,/revoke all on public.aquarium_qa_knowledge_gaps from anon, authenticated/);
assert.match(sql,/grant execute on function public.record_aquarium_qa_knowledge_gap[\s\S]*to service_role/);
console.log('CARE_IMAGE_AND_QA_SQL_STATIC_GATES_PASS',JSON.stringify({images:136,formallyApproved:0,gatePublishingFalse:136,devDraftPreview:true,sqlReviewerTrigger:true,rightsRequired:true}));
