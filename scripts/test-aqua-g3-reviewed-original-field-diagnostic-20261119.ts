import {readFileSync} from 'node:fs';
import {reviewedProfessionalIssueFacts} from '../src/data/reviewedProfessionalIssueFacts';
import {parseAquaAtomicReview} from './aqua-rag-m0-atomic-entailment';
import {resolveAquaRegisteredAtomicProof} from './aqua-rag-m0-source-cause-ranker';
const lines=readFileSync('/private/tmp/aqua-g3-quoted-review-20261119.log','utf8').split('\n');
const line=lines.find(s=>s.startsWith('AQUA_G3_REVIEWED_ORIGINAL_QUOTE_LIVE '));
if(!line)throw Error('EXPECTED_REAL_MODEL_TRACE_MISSING');
const log=JSON.parse(line.slice('AQUA_G3_REVIEWED_ORIGINAL_QUOTE_LIVE '.length));
const writer=log.traces.find(t=>t.stage==='local_reviewed_source_writer_raw')?.detail.raw;
const reviewer=log.traces.find(t=>t.stage==='local_reviewed_source_reviewer_raw')?.detail.raw;
if(!writer||!reviewer)throw Error('WRITER_AND_REVIEWER_REQUIRED');
const evidence=reviewedProfessionalIssueFacts.map(f=>{
const causal='relationKind' in f&&f.relationKind==='causal';
return {id:f.id,sourceId:f.sourceId,sourceUrl:f.sourceUrl,sourceTitle:f.sourceTitle,
 publisher:f.publisher,quote:f.originalQuote,visibleWhen:f.condition,
 boundedZh:f.contentZh,facet:causal?('cause' as const):('observable' as const),sourceRelationApproved:causal,
 ...('originalHtmlSha256' in f?{originalHtmlSha256:f.originalHtmlSha256}:{})};
});
const proofs=evidence.map(e=>({id:e.id,proof:resolveAquaRegisteredAtomicProof(e)}));
const parsed=parseAquaAtomicReview(reviewer,writer,'鱼打架怎么办',[],evidence,{requireRegisteredAtom:true});
console.log('AQUA_ORIGINAL_QWEN_ATOMIC_FIELD_TRACE',JSON.stringify({
 proofs:proofs.map(p=>({id:p.id,registered:Boolean(p.proof),relationKind:p.proof?.relationKind})),
 parts:parsed?.verifiedParts.map(v=>({text:v.text,valid:v.valid,sourceProven:v.sourceProven})),
 rejected:parsed?.rejectedParts, approved:parsed?.approvals.size
}));
