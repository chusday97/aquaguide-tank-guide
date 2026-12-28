/** Aqua M2 independent field-science reviewer, invoked ONLY for source-
 * qualified items from the existing batch. One-way attempt ledger; no retries.
 * Never grants CatalogFieldReview, PairRule or stocking permissions.
 */
import assert from 'node:assert/strict';
import { aquaM2ReviewerResponseSchema, aquaM2IdentityReviewerResponseSchema, validateAquaM2ReviewerSourceResponse, validateAquaM2IdentityReviewerResponse, verifyAquaM2MiniParrotOriginalSources } from './aqua-m2-independent-reviewer-contract';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {verifyAquaM2OriginalPublisherHtml} from '../src/services/compatibility/aqua-m2-original-publisher-html-evidence.service';
import {verifyAquaM2NaturalisBeaufortiaSourceRights} from '../src/services/compatibility/aqua-m2-naturalis-original-pdf-license-sidecar.service';
import { callAquaModelScope, getAquaModelScopeConfig } from '../apps/api/src/aquarium-qa-modelscope-provider';
import { catalogFieldReviews } from '../src/data/catalogFieldReviews';
import { fishData } from '../src/data/fishData';

const arg = (key: string) => process.argv.find(v => v.startsWith('--' + key + '='))?.slice(key.length + 3);
const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
type ReviewerMessage={role:'system'|'user';content:string};
const OLLAMA_BASE_URL='http://127.0.0.1:11434';
const OLLAMA_MODEL='qwen3.5:9b';
const callAquaLocalOllama=async(messages:ReviewerMessage[],signal:AbortSignal,format:object=aquaM2ReviewerResponseSchema):Promise<string>=>{
 const response=await fetch(OLLAMA_BASE_URL+'/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:OLLAMA_MODEL,messages,stream:false,think:false,format,
   keep_alive:'2m',options:{temperature:0,num_predict:2048}}),signal,
 });
 const payload:any=await response.json().catch(()=>null);
 if(!response.ok)throw Error('AQUA_M2_OLLAMA_HTTP_'+response.status);
 const output=payload?.message?.content;
 if(typeof output!=='string'||!output.trim())throw Error('AQUA_M2_OLLAMA_EMPTY_RESPONSE');
 if(payload?.done===false||payload?.done_reason==='length')throw Error('AQUA_M2_OLLAMA_TRUNCATED_RESPONSE');
 return output.trim();
};
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const persist = (path: string, content: unknown) => {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = path + '.tmp';
  writeFileSync(tmp, JSON.stringify(content, null, 2) + '\n');
  renameSync(tmp, path);
};
// T1 two GH original source local Reviewer one-shot under T0 exact SHA scope.
// Reuses existing independent Reviewer provider, schema and durable ledger.
// This DOES NOT grant scientific field approval or any positive PairRule.
if (arg('dispatch-gh2-source-reviewer-local') === 'true') {
  const flags = ['--dispatch-gh2-source-reviewer-local=true','--dispatch=true',
    '--verify-only=false','--provider=ollama','--allow-local-inference=true',
    '--max-requests=2'];
  if (process.argv.slice(2).length !== flags.length
      || flags.some(v => !process.argv.slice(2).includes(v)))
    throw Error('AQUA_T1_GH2_EXACT_LOCAL_FLAGS_REQUIRED');
  const scopePath='evals/AQUA_T0_GH_LOCAL_REVIEWER_2_ONESHOT_SCOPE_20261210.json';
  const expectedScopeSHA='e3fc420d8ed8f76ebc70a47b62f1840ffadff172bd2129ca7f8453694a8ba241';
  if (hash(readFileSync(scopePath)) !== expectedScopeSHA)
    throw Error('AQUA_T1_GH2_T0_SCOPE_CHANGED');
  const scope=read(scopePath);
  const ledgerPath='evaluation/product/aqua-m2-independent-field-review-attempts.json';
  const expectedOutput='evals/AQUA_T1_GH_TWO_LOCAL_SOURCE_REVIEWER_RECEIPTS_20261210.json';
  const ledgerRaw=readFileSync(ledgerPath);
  const attempts=JSON.parse(ledgerRaw.toString('utf8'));
  if (scope.kind!=='AQUA_T0_GH_TWO_EXACT_ORIGINAL_SOURCE_LOCAL_REVIEWER_ONESHOT_SCOPE'
      || scope.owner!=='T0' || scope.nextOwner!=='T1'
      || scope.reviewerScript!=='scripts/run-aqua-m2-independent-field-review.ts'
      || scope.provider!=='ollama-local' || scope.model!==OLLAMA_MODEL
      || scope.originalLedgerPath!==ledgerPath
      || scope.originalLedgerSHA256Before!==hash(ledgerRaw)
      || scope.originalLedgerAttemptCountBefore!==62
      || !Array.isArray(attempts.entries) || attempts.entries.length!==62
      || scope.outputPath!==expectedOutput || existsSync(expectedOutput)
      || scope.maxActualModelRequests!==2 || !scope.noAutomaticRetries
      || scope.allowedFieldAuthorityWrites!==0 || scope.allowedPositivePairRules!==0
      || scope.allowedPublicationWrites!==0 || scope.allowProductionWrites!==0
      || !Array.isArray(scope.allowedTasks) || scope.allowedTasks.length!==2
      || JSON.stringify(scope.allowedTasks.map((x:any)=>x.speciesId))!==JSON.stringify(['sp_0437','sp_0438'])
      || new Set(scope.allowedTasks.map((x:any)=>x.taskId)).size!==2
      || hash(readFileSync(scope.originalPrior40ProofPath))!==scope.prior40ProofSHA256)
    throw Error('AQUA_T1_GH2_SOURCE_SCOPE_OR_LEDGER_CHANGED');
  const inventory=read(scope.originalPrior40ProofPath);
  const selected=scope.allowedTasks.map((item:any)=>{
    const prior=inventory.results.find((r:any)=>r.speciesId===item.speciesId);
    const fieldDraft=catalogFieldReviews.find((r:any)=>r.speciesId===item.speciesId
      && r.field==='gh' && r.status==='draft'
      && r.citationIds.includes(item.sourceId));
    const fish=fishData.find((f:any)=>f.id===item.speciesId);
    if (!prior || prior.status!=='MATCHED_REFERENCE_ONLY' || !fieldDraft
        || fieldDraft.usageScope!=='husbandry_decision'
        || prior.catalogLatin!==item.scientificName
        || prior.originalSourceId!==item.sourceId
        || prior.url!==item.sourceUrl || fish?.scientificName!==item.scientificName
        || item.field!=='gh' || !item.originalSourceArchivePath.startsWith(
           '/Users/chuchu/Library/Application Support/AquaGuide/SpeciesBatch/runs/20261210-gh2-reviewed-original-source/')
        || item.originalSourceArchivePath!==('/Users/chuchu/Library/Application Support/AquaGuide/SpeciesBatch/runs/20261210-gh2-reviewed-original-source/'+item.speciesId+'.html')
        || !existsSync(item.originalSourceArchivePath)
        || realpathSync(item.originalSourceArchivePath)!==item.originalSourceArchivePath
        || hash(readFileSync(item.originalSourceArchivePath))!==item.originalPageSHA256
        || typeof item.originalPassage!=='string' || item.originalPassage.length<30
        || item.originalPassage.length>190
        || hash(item.originalPassage)!==item.originalPassageSHA256
        || item.sourceRightsFinalApproval!==false
        || item.signedGHDecisionApproval!==false
        || (fieldDraft.proposedValue as {min:number;max:number})?.min!==item.candidateGH[0]
        || (fieldDraft.proposedValue as {min:number;max:number})?.max!==item.candidateGH[1]
        || !fieldDraft.conflictNotes.some((x:string)=>x.includes(prior.originalPageSHA256)))
      throw Error('AQUA_T1_GH2_SOURCE_ID_VALUE_ARCHIVE_OR_LICENSE_HOLD');
    const page=readFileSync(item.originalSourceArchivePath).toString('utf8');
    const normalized=page.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
    const numericSnippet='Hardness '+item.candidateGH[0]+'–'+item.candidateGH[1]+' dGH';
    if(!page.toLowerCase().includes(item.scientificName.toLowerCase())
       || !normalized.includes(numericSnippet)
       || !item.originalPassage.includes(numericSnippet)
       || attempts.entries.some((x:any)=>x.taskId===item.taskId))
      throw Error('AQUA_T1_GH2_INEXACT_SOURCE_SPAN_OR_PRIOR_ATTEMPT');
    return item;
  });
  const tagsResponse=await fetch(OLLAMA_BASE_URL+'/api/tags',{signal:AbortSignal.timeout(5000)});
  const installed:any=await tagsResponse.json().catch(()=>null);
  if (!tagsResponse.ok||!Array.isArray(installed?.models)
      || !installed.models.some((m:any)=>m.name===OLLAMA_MODEL))
    throw Error('AQUA_T1_GH2_ORIGINAL_OLLAMA_REVIEWER_NOT_INSTALLED');
  const system=[
    'AQUA_M2_INDEPENDENT_FIELD_SOURCE_REVIEW. Independent source reviewer.',
    'Review only the ORIGINAL publisher passage for one species GH German degrees field.',
    'The page SHA and scientific name are verified independently against the private HTML.',
    'Source-support can be true but cannot certify long-term captive GH suitability.',
    'Do not infer life stage, commercial reuse rights, another species, or positive stocking.',
    'sourceVerbatimSpan must be a verbatim substring of originalPassage.',
    'For chemistry relationSupported means a source species-field association;',
    'outcomeSupported means quoted numeric value; lifeStageVerified=false unless stated.',
    'Return JSON matching aquaM2ReviewerResponseSchema; taskId unchanged.',
    'canPublishField=false and canPublishPositivePair=false; no extra JSON keys.'
  ].join('\n');
  const results:any[]=[];
  for(const item of selected){
    const requestId=hash(item.taskId+':'+item.originalPageSHA256+':'+item.originalPassageSHA256);
    if(attempts.entries.some((x:any)=>x.requestId===requestId))
      throw Error('AQUA_T1_GH2_REPEAT_REQUEST_FORBIDDEN');
    const attempt:any={requestId,taskId:item.taskId,sourceId:item.sourceId,
      provider:'ollama-local',model:OLLAMA_MODEL,status:'REQUEST_DISPATCH_STARTED',
      attempts:1,retryAllowed:false,scientificAuthorityGranted:false,
      fieldAuthorityApproved:false,positivePairAllowed:false,productionWrites:0};
    attempts.entries.push(attempt);
    persist(ledgerPath,attempts);
    let raw:string|null=null,verdict:any=null,errorCode:string|null=null;
    try{
      raw=await callAquaLocalOllama([
       {role:'system',content:system},
       {role:'user',content:JSON.stringify({
        taskId:item.taskId,speciesId:item.speciesId,scientificName:item.scientificName,
        originalSourceUrl:item.sourceUrl,originalSourceSHA256:item.originalPageSHA256,
        originalPassageSHA256:item.originalPassageSHA256,
        originalPassage:item.originalPassage,field:'gh',
        candidateGhDgh:item.candidateGH,originalPublisher:'Seriously Fish',
        originalPageContainsBinomialVerified:true,scientificFieldAuthorityApprovalAllowed:false
       })}],AbortSignal.timeout(120000),aquaM2ReviewerResponseSchema);
      verdict=validateAquaM2ReviewerSourceResponse(JSON.parse(raw),
        item.taskId,item.originalPassage);
      if(verdict.canPublishField!==false||verdict.canPublishPositivePair!==false)
        throw Error('AQUA_T1_GH2_MODEL_ATTEMPTED_PUBLICATION');
    }catch(e){
      errorCode=e instanceof Error?e.message:'AQUA_T1_GH2_UNKNOWN_MODEL_ERROR';
    }
    attempt.status=errorCode?'SOURCE_RESULT_UNKNOWN_OR_INVALID_NO_RETRY'
      :'SOURCE_SCOPED_REVIEWER_RECEIPT_ONLY';
    attempt.completedAt=new Date().toISOString();
    attempt.errorCode=errorCode;
    attempt.receiptPath=expectedOutput;
    persist(ledgerPath,attempts);
    results.push({taskId:item.taskId,requestId,sourceId:item.sourceId,
      originalSourcePageSha256:item.originalPageSHA256,
      originalPassageSha256:item.originalPassageSHA256,
      sourceQuote:item.originalPassage,
      rawModelResponse:raw,validatedSourceVerdict:verdict,errorCode,
      reviewerStatus:attempt.status,scienceApprovals:0,fieldAuthorityApproved:false,
      rightsReleaseApproved:false,canPublishField:false,
      canPublishPositivePair:false,productionWrites:0});
    persist(expectedOutput,{kind:'AQUA_T1_GH_TWO_SOURCE_ORIGINAL_REVIEWER_RECEIPTS_20261210',
      t0Scope:scopePath,localModel:OLLAMA_MODEL,allowedCalls:2,
      attemptedCalls:results.length,retries:0,results,
      scientificApprovals:0,fieldAuthorityWrites:0,positivePairRules:0,
      productionWrites:0,status:errorCode?'HOLD_UNKNOWN_NO_RETRY':'SOURCE_REVIEW_ONLY'});
    console.log('AQUA_T1_GH2_ORIGINAL_REVIEW_RECEIPT',JSON.stringify({
      taskId:item.taskId,sourceSupport:verdict?.sourceSupport??null,
      relationSupported:verdict?.relationSupported??null,
      outcomeSupported:verdict?.outcomeSupported??null,
      exactSpecies:verdict?.exactSpecies??null,modelError:errorCode,approvedFields:0}));
    if(errorCode){console.log('AQUA_T1_GH2_STOP_NO_RETRY');process.exit(2);}
  }
  console.log('AQUA_T1_GH2_ORIGINAL_REVIEWER_FINAL',JSON.stringify({
    executedCalls:results.length,independentSourceReceipts:results.length,
    publicGhApprovals:0,scienceApprovals:0,retries:0,productionWrites:0}));
  process.exit(0);
}
// T1 source-only canary uses THIS original Reviewer provider/schema/attempt ledger.
if (arg('dispatch-catalog14-source-reviewer-local') === 'true') {
  const flags = ['--dispatch-catalog14-source-reviewer-local=true','--dispatch=true',
    '--verify-only=false','--provider=ollama','--allow-local-inference=true','--max-requests=2'];
  if (process.argv.slice(2).length !== flags.length
      || flags.some(v => !process.argv.slice(2).includes(v)))
    throw Error('AQUA_CATALOG14_ORIGINAL_REVIEWER_EXACT_FLAGS_REQUIRED');
  const scopeFile = 'evals/AQUA_T0_CATALOG14_ORIGINAL_REVIEWER_TWO_FIELD_ONESHOT_SCOPE_20261209.json';
  const t0 = read(scopeFile);
  const ledgerFile = 'evaluation/product/aqua-m2-independent-field-review-attempts.json';
  if (t0?.kind !== 'AQUA_T0_CATALOG14_ORIGINAL_REVIEWER_TWO_FIELD_ONESHOT_SCOPE_20261209'
      || t0.owner !== 'T0' || t0.nextOwner !== 'T1'
      || t0.originalReviewer !== 'scripts/run-aqua-m2-independent-field-review.ts'
      || t0.provider !== 'ollama-local' || t0.model !== OLLAMA_MODEL
      || t0.maxRequests !== 2 || t0.noAutomaticRetries !== true
      || t0.sourceReviewOnly !== true || t0.allowedScientificApprovals !== 0
      || t0.allowedProductionWrites !== 0 || t0.allowedPositivePairRules !== 0
      || t0.originalLedgerPath !== ledgerFile || !Array.isArray(t0.allowedTasks)
      || t0.allowedTasks.length !== 2
      || hash(readFileSync(ledgerFile)) !== t0.ledgerSHA256Before
      || hash(readFileSync(t0.originalQueuePath)) !== t0.originalQueueSHA256
      || existsSync(t0.outputPath))
    throw Error('AQUA_CATALOG14_ORIGINAL_REVIEWER_SCOPE_OR_LEDGER_CHANGED');
  const queue = read(t0.originalQueuePath);
  const attempts = read(ledgerFile);
  if (queue.schema !== 'AQUA_T1_CATALOG14_QUEUED_IN_ORIGINAL_REVIEWER_NOT_DISPATCHED_V1'
    || queue.counts.freshCandidateClaims !== 56
    || queue.counts.readyByReviewedIdentity !== 37
    || queue.counts.heldForIdentity !== 19
    || !Array.isArray(queue.tasks) || !Array.isArray(attempts.entries)
    || attempts.entries.length !== 51)
    throw Error('AQUA_CATALOG14_ORIGINAL_QUEUE_CHANGED');
  const selected = t0.allowedTasks.map((approved: any) => {
    const item = queue.tasks.find((row: any) => row.taskId === approved.taskId);
    if (!item || item.queueStatus !== 'ORIGINAL_REVIEWER_READY_BUT_NOT_DISPATCHED'
      || item.scientificName !== approved.scientificName
      || item.originalSourceSHA256 !== approved.expectedSourceSHA256
      || item.originalContextSHA256 !== approved.expectedContextSHA256
      || !['sp_0487','sp_0488'].includes(item.catalogKey)
      || !item.originalSourceUrl.startsWith('https://www.seriouslyfish.com/species/')
      || attempts.entries.some((e: any) => e.taskId === item.taskId)
      || hash(item.originalContextExcerpt) !== item.originalContextSHA256
      || !item.originalPrivateArchivePath.startsWith(
        '/Users/chuchu/Library/Application Support/AquaGuide/SpeciesBatch/runs/20261209T-catalog14-seriouslyfish-original/')
      || !item.originalPrivateArchivePath.endsWith('.html')
      || !existsSync(item.originalPrivateArchivePath))
      throw Error('AQUA_CATALOG14_NOT_EXACT_FRESH_ORIGINAL_TASK');
    const bytes = readFileSync(item.originalPrivateArchivePath);
    if (hash(bytes) !== item.originalSourceSHA256
      || !bytes.toString('utf8').toLowerCase().includes(item.scientificName.toLowerCase()))
      throw Error('AQUA_CATALOG14_EXACT_PAGE_SHA_OR_TAXON_MISSING');
    if (item.field === 'group_count_source_minimum'
        && !item.originalContextExcerpt.includes('group of at least 8-10')
      || item.field === 'adult_size_standard_length_mm'
        && !item.originalContextExcerpt.includes('25mm SL'))
      throw Error('AQUA_CATALOG14_EXACT_FIELD_NUMBER_MISSING');
    return item;
  });
  const models: any = await fetch(OLLAMA_BASE_URL + '/api/tags',
    {signal: AbortSignal.timeout(5000)}).then(r => r.json());
  if (!Array.isArray(models.models) || !models.models.some((v: any) => v.name === OLLAMA_MODEL))
    throw Error('AQUA_CATALOG14_LOCAL_ORIGINAL_REVIEWER_MODEL_MISSING');
  const system = `AQUA_M2_INDEPENDENT_FIELD_SOURCE_REVIEW
You are independent from the original publisher/extractor. The ORIGINAL
Seriously Fish page bytes, species name and context are SHA verified.
Check whether the named species is tied to this SINGLE household source
field/value. Source-support review is NOT independent scientific Field
Authority approval. Do not conflate source association and final science.
For a group size, validate the source's numerical recommendation, not a
universal stocking minimum. SL means standard length excluding the tail.
relationSupported means this source associates the field with the species;
outcomeSupported means the quoted source contains the numeric claim;
lifeStageVerified only when original text explicitly says a life stage.
Return sourceSupport supported/partial/insufficient/contradicted and caveats.
sourceVerbatimSpan must be an EXACT nonempty substring of originalContext.
canPublishField and canPublishPositivePair must both be false, always.
Return JSON following the existing independent Reviewer schema.`;
  const receipts: any[] = [];
  for (const item of selected) {
    const requestId = hash(item.taskId + ':' + item.originalSourceSHA256
      + ':' + item.originalContextSHA256);
    const attempt: any = {requestId,taskId:item.taskId,sourceId:item.originalSourceUrl,
      provider:'ollama-local',model:OLLAMA_MODEL,status:'REQUEST_DISPATCH_STARTED',
      attempts:1,retryAllowed:false,scientificAuthorityGranted:false,
      positivePairAllowed:false,productionWrites:0};
    attempts.entries.push(attempt);
    persist(ledgerFile, attempts); // one-way durable BEFORE inference
    let raw: string | null = null;
    let verdict: any = null;
    let errorCode: string | null = null;
    try {
      raw = await callAquaLocalOllama([
        {role:'system',content:system},
        {role:'user',content:JSON.stringify({taskId:item.taskId,
          speciesId:item.catalogKey,scientificName:item.scientificName,
          sourcePublisher:'Seriously Fish',sourceUrl:item.originalSourceUrl,
          originalPageSHA256:item.originalSourceSHA256,field:item.field,
          candidateValue:item.candidateValue,originalContext:item.originalContextExcerpt,
          scientificApprovalAllowed:false})},
      ],AbortSignal.timeout(120000));
      verdict = validateAquaM2ReviewerSourceResponse(
        JSON.parse(raw),item.taskId,item.originalContextExcerpt);
      if (verdict.canPublishField !== false || verdict.canPublishPositivePair !== false)
        throw Error('AQUA_CATALOG14_MODEL_ATTEMPTED_UNAUTHORIZED_PUBLICATION');
    } catch (err) {
      errorCode = err instanceof Error ? err.message : 'UNKNOWN_MODEL_ERROR';
    }
    attempt.status = errorCode
      ? 'SOURCE_REVIEW_RESULT_UNKNOWN_NO_RETRY' : 'SOURCE_SCOPED_REVIEWER_RECEIPT_ONLY';
    attempt.errorCode = errorCode;
    attempt.receiptPath = t0.outputPath;
    persist(ledgerFile, attempts);
    receipts.push({taskId:item.taskId,requestId,provider:'ollama-local',
      model:OLLAMA_MODEL,rawModelResponse:raw,validatedSourceVerdict:verdict,
      errorCode,originalPageSHA256:item.originalSourceSHA256,
      originalContextSHA256:item.originalContextSHA256,
      fieldAuthorityApproved:false,canPublishField:false,
      canPublishPositivePair:false,productionWrites:0});
    persist(t0.outputPath,{kind:'AQUA_T1_CATALOG14_TWO_FIELD_ORIGINAL_REVIEWER_RECEIPTS_20261209',
      t0Scope:scopeFile,totalAllowedCalls:2,executedCalls:receipts.length,
      retries:0,receipts,finalScientificApprovals:0,productionWrites:0,
      status:errorCode?'STOP_AFTER_UNKNOWN_NO_RETRY':'SOURCE_RECEIPTS_ONLY'});
    if (errorCode) {
      console.log('AQUA_CATALOG14_REVIEWER_STOP_NO_RETRY',
        JSON.stringify({taskId:item.taskId,errorCode,executedCalls:receipts.length}));
      process.exit(2);
    }
  }
  console.log('AQUA_CATALOG14_ORIGINAL_REVIEWER_TWO_FIELD_SOURCE_ONLY',
    JSON.stringify({realCalls:receipts.length,
      fields:receipts.map(x=>({taskId:x.taskId,
        support:x.validatedSourceVerdict?.sourceSupport,
        exactSpecies:x.validatedSourceVerdict?.exactSpecies})),
      scientificApprovals:0,productionWrites:0,retries:0}));
  process.exit(0);
}
// T1 catalog12: reuse the ORIGINAL independent identity Reviewer, its output
// contract, and the EXISTING one-way attempt ledger. No second Reviewer system.
// Dispatch is possible only for T0's exact signed GBIF10 scope and local Ollama.
const catalog12Remaining = arg('dispatch-catalog12-identity-remaining-local') === 'true';
if (arg('dispatch-catalog12-identity-local') === 'true' || catalog12Remaining) {
  const requiredFlags = [
    catalog12Remaining ? '--dispatch-catalog12-identity-remaining-local=true' : '--dispatch-catalog12-identity-local=true',
    '--dispatch=true', '--verify-only=false', '--provider=ollama',
    '--allow-local-inference=true', catalog12Remaining ? '--max-requests=7' : '--max-requests=10',
  ];
  if (process.argv.slice(2).length !== requiredFlags.length
    || requiredFlags.some(flag => !process.argv.slice(2).includes(flag))) {
    throw Error('AQUA_CATALOG12_IDENTITY_EXACT_LOCAL_DISPATCH_FLAGS_REQUIRED');
  }

  const t0ScopePath = catalog12Remaining
    ? 'evals/AQUA_T0_CATALOG12_IDENTITY_LOCAL_REVIEWER_REMAINING7_ONESHOT_SCOPE_20261209.json'
    : 'evals/AQUA_T0_CATALOG12_IDENTITY_LOCAL_REVIEWER_ONESHOT_SCOPE_20261209.json';
  const t0ScopeSha = catalog12Remaining
    ? '26901abef22b88a4fb2ecd1f1bb655172b348cc54c0dae19d64c489210e9d8a7'
    : 'a145c35b3f323e6146a71d4d8d091f9c24cd3485b01ba63947dd455f04185840';
  const originalIntakePath = 'evals/AQUA_T1_CATALOG12_ORIGINAL_FIELD_AUTHORITY_DRAFT_INTAKE_20261209.json';
  const originalIntakeSha = 'e434e47ec746ce968d1a84bd2390e5078df754f2a43792f7f0b3b270e1e5c44d';
  const sourceArchivePath = '/Users/chuchu/Library/Application Support/AquaGuide/SpeciesBatch/fishbase-catalog12-snapshots-20261208/catalog12-gbif-strict-identity-verification-20261209.json';
  const sourceArchiveSha = '836d6017d1789795b806f18bec5717f78c5f4efd449d16066ea52fe607290d8a';
  const ledgerPath = 'evaluation/product/aqua-m2-independent-field-review-attempts.json';
  const originalLedgerSha = catalog12Remaining
    ? '371a5f6016216027e9b9cd9faa9655b3712da8b2e5e647fb09254ab0cfef6a7e'
    : '8b6bed642f52563d51146131a1a0fa69b615d094b27b693a434161b3bb1cffa9';
  const outputPath = catalog12Remaining
    ? 'evals/AQUA_T1_CATALOG12_IDENTITY_LOCAL_REVIEWER_REMAINING7_RECEIPTS_20261209.json'
    : 'evals/AQUA_T1_CATALOG12_ORIGINAL_IDENTITY_LOCAL_REVIEWER_RAW_RECEIPTS_20261209.json';

  // Every byte and permission comes from previously accepted T0/T1 evidence.
  if (hash(readFileSync(t0ScopePath)) !== t0ScopeSha
    || hash(readFileSync(originalIntakePath)) !== originalIntakeSha
    || hash(readFileSync(sourceArchivePath)) !== sourceArchiveSha
    || hash(readFileSync(ledgerPath)) !== originalLedgerSha
    || existsSync(outputPath)) throw Error('AQUA_CATALOG12_IDENTITY_IMMUTABLE_INPUT_VERSION_OR_REPLAY_DENIED');

  const t0Scope = read(t0ScopePath);
  const intake = read(originalIntakePath);
  const archive = read(sourceArchivePath);
  const ledger = read(ledgerPath);
  if (t0Scope?.schema !== (catalog12Remaining
    ? 'AQUA_T0_CATALOG12_LOCAL_IDENTITY_REVIEWER_REMAINING7_ONESHOT_SCOPE_V1'
    : 'AQUA_T0_CATALOG12_LOCAL_IDENTITY_REVIEWER_ONESHOT_SCOPE_V1')
    || t0Scope?.task !== (catalog12Remaining
      ? 'T0_CATALOG12_LOCAL_IDENTITY_REVIEWER_REMAINING7_ONESHOT'
      : 'T0_CATALOG12_LOCAL_IDENTITY_REVIEWER_10_EXACT_ONESHOT')
    || t0Scope?.provider !== 'ollama-local' || t0Scope?.model !== OLLAMA_MODEL
    || t0Scope?.maximumRequests !== (catalog12Remaining ? 7 : 10) || t0Scope?.automaticRetries !== 0
    || t0Scope?.verifiedGBIFArchivePath !== sourceArchivePath
    || t0Scope?.verifiedGBIFArchiveSha256 !== sourceArchiveSha
    || t0Scope?.originalIdentityIntakePath !== originalIntakePath
    || t0Scope?.originalIdentityIntakeSha256 !== originalIntakeSha
    || t0Scope?.originalOneWayAttemptLedgerPath !== ledgerPath
    || t0Scope?.originalOneWayAttemptLedgerExpectedSha256 !== originalLedgerSha
    || (catalog12Remaining ? t0Scope?.destinations?.receipts : t0Scope?.destinationRawReceipts) !== outputPath
    || t0Scope?.authorization?.localModelDispatch !== true
    || (catalog12Remaining ? t0Scope?.authorization?.fieldAuthorityWrites : t0Scope?.authorization?.originalFieldAuthorityWrites) !== false
    || t0Scope?.authorization?.productionWrites !== false
    || !Array.isArray(t0Scope.requests) || t0Scope.requests.length !== (catalog12Remaining ? 7 : 10)
    || !Array.isArray(intake.entries) || !Array.isArray(archive.rows)
    || archive.strictAcceptedExactCount !== 10
    || !Array.isArray(ledger.entries)) throw Error('AQUA_CATALOG12_ORIGINAL_REVIEWER_T0_SCOPE_OR_INPUT_INVALID');

  if (catalog12Remaining) {
    const previousReceiptPath = 'evals/AQUA_T1_CATALOG12_ORIGINAL_IDENTITY_LOCAL_REVIEWER_RAW_RECEIPTS_20261209.json';
    if (t0Scope?.originalFirstBatchReceiptPath !== previousReceiptPath
      || t0Scope?.originalFirstBatchReceiptSha256 !== hash(readFileSync(previousReceiptPath))
      || t0Scope?.authorization?.replayPreviousThree !== false
      || t0Scope?.priorAttemptsImmutable?.length !== 3
      || !t0Scope.priorAttemptsImmutable.every((item: any) =>
        item.attempted === true && ledger.entries.some((entry: any) => entry.requestId === item.requestId))) {
      throw Error('AQUA_CATALOG12_REMAINING7_ORIGINAL_ATTEMPTS_NOT_FROZEN');
    }
  }
  const archiveByName = new Map<string, any>(archive.rows.map((item: any) => [item.requestedName, item]));
  const identityDrafts = intake.entries.filter((item: any) => item.review?.field === 'identity');
  if (identityDrafts.length !== 12) throw Error('AQUA_CATALOG12_IDENTITY_DRAFT_COUNT_CHANGED');
  const selected = identityDrafts.filter((item: any) => {
    if (archiveByName.get(item.review.proposedValue.scientificName)?.strictAcceptedExact !== true) return false;
    // The second T0 window only consumes seven NEVER DISPATCHED identities.
    if (!catalog12Remaining) return true;
    return !ledger.entries.some((entry: any) =>
      entry.taskId === 'aqua-catalog12-identity:' + item.review.speciesId);
  });
  if (selected.length !== (catalog12Remaining ? 7 : 10)
    || (catalog12Remaining
      ? t0Scope.excludedHistoricalGenusAliases
      : t0Scope.excludeHistoricalGenusAliasCandidates)?.join('|')
    !== 'aqua_candidate_20261208_10|aqua_candidate_20261208_11') {
    throw Error('AQUA_CATALOG12_IDENTITY_EXACT_OR_ALIAS_HOLD_CHANGED');
  }

  const requests = selected.map((item: any, i: number) => {
    const row = archiveByName.get(item.review.proposedValue.scientificName);
    if (row.status !== 'ACCEPTED' || row.rank !== 'SPECIES'
      || row.matchType !== 'EXACT' || row.confidence !== 99
      || row.canonicalName !== item.review.proposedValue.scientificName
      || item.review.status !== 'draft' || item.review.resolution !== null
      || item.review.reviewedAt !== null || item.provenance.identityStatus
         !== 'exact_match_source_only_not_approved'
      || item.provenance.fieldAuthorityApproved !== false) {
      throw Error('AQUA_CATALOG12_SOURCE_IDENTITY_UNAPPROVED_OR_CHANGED');
    }
    const request = {
      taskId: 'aqua-catalog12-identity:' + item.review.speciesId,
      speciesId: item.review.speciesId,
      scientificName: row.requestedName,
      gbifUsageKey: row.nameUsageKey,
      sourceCitationId: item.review.citationIds[0],
      sourceArchiveSha256: sourceArchiveSha,
    };
    const requestId = hash(JSON.stringify(request));
    const freeze = t0Scope.requests[i];
    if (freeze?.candidateKey !== item.candidateKey
      || freeze?.priorAttempts !== 0
      || freeze?.requestId !== requestId
      || Object.keys(request).some(key => freeze[key] !== (request as any)[key])
      || ledger.entries.some((entry: any) => entry.requestId === requestId)) {
      throw Error('AQUA_CATALOG12_IDENTITY_REVIEW_REQUEST_REPLAY_OR_FINGERPRINT_MISMATCH');
    }
    return {candidateKey: item.candidateKey, requestId, request, gbifRow: row};
  });

  const modelTags = await fetch(OLLAMA_BASE_URL + '/api/tags', {signal: AbortSignal.timeout(5000)});
  const modelInfo: any = await modelTags.json().catch(() => null);
  if (!modelTags.ok || !Array.isArray(modelInfo?.models)
    || !modelInfo.models.some((model: any) => model.name === OLLAMA_MODEL)) {
    throw Error('AQUA_CATALOG12_LOCAL_MODEL_UNAVAILABLE');
  }

  const receipts: any = {
    schema: catalog12Remaining ? 'AQUA_T1_CATALOG12_ORIGINAL_IDENTITY_REVIEWER_REMAINING7_LOCAL_RECEIPTS_V1' : 'AQUA_T1_CATALOG12_ORIGINAL_IDENTITY_REVIEWER_LOCAL_RECEIPTS_V1',
    source: 'original independent Reviewer',
    model: OLLAMA_MODEL, provider: 'ollama-local',
    scopeFile: t0ScopePath, originalIntakeSha256: originalIntakeSha,
    gbifArchiveSha256: sourceArchiveSha,
    results: [] as any[], fieldAuthorityApprovals: 0,
    publicFishCards: 0, productionWrites: 0, automaticRetries: 0,
  };
  let currentLedgerSha = originalLedgerSha;
  for (const item of requests) {
    // One-way attempt persisted BEFORE the model dispatch. No replay/retry,
    // and never overwrite concurrent edits to the existing attempt ledger.
    if (hash(readFileSync(ledgerPath)) !== currentLedgerSha)
      throw Error('AQUA_CATALOG12_REVIEWER_LEDGER_CONCURRENT_MODIFICATION');
    const attempt: any = {
      requestId: item.requestId, taskId: item.request.taskId,
      speciesId: item.request.speciesId,
      sourceId: item.request.sourceCitationId, provider: 'ollama-local',
      model: OLLAMA_MODEL, status: 'REQUEST_DISPATCH_STARTED',
      retryAllowed: false, automaticRetries: 0, attempts: 1,
      reviewerIndependentFromSourceExtraction: true,
      published: false, scientificAuthorityGranted: false,
      positivePairAllowed: false,
    };
    ledger.entries.push(attempt);
    persist(ledgerPath, ledger);
    currentLedgerSha = hash(readFileSync(ledgerPath));
    let raw: string | null = null;
    let parsed: Record<string, unknown> | null = null;
    let errorCode: string | null = null;
    try {
      const messages: ReviewerMessage[] = [
        {role: 'system', content:
          'You are the ORIGINAL Aqua M2 independent SOURCE identity Reviewer. ' +
          'Check the named GBIF exact taxon only. ACCEPTED/EXACT species name ' +
          'is taxonomy evidence but does NOT prove that Aqua product/catalog ' +
          'object binding is independently verified. Set catalogObjectBinding=unverified. ' +
          'No scientific or Field Authority signoff, no fish card publication. ' +
          'Return exact schema JSON echoing all request fields, ' +
          'sourceScientificNameSpan MUST equal task.scientificName verbatim, ' +
          'WITHOUT author names, years, qualifiers, parentheses or suffixes. ' +
          'Include at least one source limitation caveat. ' +
          'Set canApproveIdentity=false, canPublishField=false, canPublishPositivePair=false.'},
        {role: 'user', content: JSON.stringify({
          task: item.request,
          exactGBIFSourceRow: item.gbifRow,
          originalAquaObject: {
            candidateKey: item.candidateKey,
            identityOnlyDraftUUID: item.request.speciesId,
            reviewState: 'draft', independentCatalogBindingApproved: false,
          },
          sourceArchiveSha256: sourceArchiveSha,
          sourceCitationRegistered: true, originalFieldAuthorityApproved: false,
        })},
      ];
      raw = await callAquaLocalOllama(messages, AbortSignal.timeout(100000), aquaM2IdentityReviewerResponseSchema);
      parsed = validateAquaM2IdentityReviewerResponse(JSON.parse(raw), item.request);
      if (parsed.catalogObjectBinding !== 'unverified')
        throw Error('AQUA_CATALOG12_ORIGINAL_REVIEWER_OBJECT_BINDING_UNVERIFIED_REQUIRED');
    } catch (error) {
      errorCode = error instanceof Error ? error.message : 'AQUA_CATALOG12_UNKNOWN_MODEL_ERROR';
    }
    attempt.status = errorCode
      ? 'REVIEW_RESULT_UNKNOWN_OR_INVALID_NO_RETRY'
      : 'SOURCE_SCOPED_IDENTITY_REVIEWER_RECEIPT_ONLY';
    attempt.errorCode = errorCode;
    attempt.receiptPath = raw ? outputPath : null;
    attempt.completedAt = new Date().toISOString();
    receipts.results.push({
      requestId: item.requestId, candidateKey: item.candidateKey,
      speciesId: item.request.speciesId, taskId: item.request.taskId,
      status: attempt.status, errorCode, rawModelResponse: raw,
      parsedResponse: parsed, reviewerReceiptFromRealModel: raw !== null,
      canApproveIdentity: false, fieldAuthorityApproved: false,
      productionWrites: 0,
    });
    persist(outputPath, receipts);
    if (hash(readFileSync(ledgerPath)) !== currentLedgerSha)
      throw Error('AQUA_CATALOG12_REVIEWER_LEDGER_CONCURRENT_MODIFICATION_POST_CALL');
    persist(ledgerPath, ledger);
    currentLedgerSha = hash(readFileSync(ledgerPath));
    console.log('AQUA_CATALOG12_ORIGINAL_REVIEWER_ONE_SHOT_RESULT', JSON.stringify({
      candidateKey: item.candidateKey, taskId: item.request.taskId,
      sourceTaxonVerdict: parsed?.taxonomySupport ?? null,
      objectBinding: parsed?.catalogObjectBinding ?? null,
      failure: errorCode, automaticRetries: 0, productionWrites: 0,
    }));
    if (errorCode) break; // No repeated calls after uncertainty.
  }
  console.log('AQUA_CATALOG12_ORIGINAL_REVIEWER_BATCH_DONE', JSON.stringify({
    attempted: receipts.results.length,
    validResponses: receipts.results.filter((row: any) => row.parsedResponse).length,
    failures: receipts.results.filter((row: any) => row.errorCode).length,
    retainedAliasIdentityHolds: 2, sourceScopedOnly: true,
    fieldAuthorityApprovals: 0, productionWrites: 0,
    receiptPath: outputPath,
  }));
  if (receipts.results.some((row: any) => row.errorCode)) process.exit(1);
  process.exit(0);
}

// Exact Aqua catalog-object/GBIF identity evidence enters the ORIGINAL Reviewer
// as a zero-dispatch intake check. It is NOT a scientific Reviewer decision:
// no identity receipt, Field Authority or runtime facts can be emitted here.
if (arg('verify-identity-only') === 'true' || arg('dispatch-identity-local') === 'true') {
  // The exact T0 one-shot local window is separate from read-only intake.
  const identityLocalDispatch = arg('dispatch-identity-local') === 'true';
  const localModeAllowed = identityLocalDispatch
    && arg('verify-only') === 'false'
    && arg('dispatch') === 'true'
    && arg('provider') === 'ollama'
    && arg('allow-local-inference') === 'true'
    && arg('max-requests') === '3'
    && !arg('allow-possibly-billed')
    && !arg('identity-response')
    && !arg('identity-packet')
    && !arg('identity-archive');

  // Conflicting repeated CLI control flags must never downgrade a no-dispatch gate.
  const identityControlFlags = ['verify-identity-only', 'verify-only', 'verify-source-only',
    'dispatch', 'max-requests', 'allow-possibly-billed', 'allow-local-inference',
    'provider', 'dispatch-identity-local', 'identity-response'];
  if (identityControlFlags.some(key => process.argv.filter(value => value.startsWith('--' + key + '=')).length > 1))
    throw Error('AQUA_M2_IDENTITY_PRECHECK_ZERO_DISPATCH_ONLY');
  if (identityLocalDispatch ? !localModeAllowed : (
      arg('verify-only') !== 'true' || arg('dispatch') === 'true'
      || Number(arg('max-requests') || 0) !== 0
      || arg('verify-source-only') === 'true' || arg('allow-possibly-billed') === 'true'
      || arg('allow-local-inference') === 'true')) {
    throw Error('AQUA_M2_IDENTITY_PRECHECK_ZERO_DISPATCH_ONLY');
  }
  const packet = read(arg('identity-packet') || 'evals/AQUA_T1_FOCUS9_EXACT_IDENTITY_REVIEW_PACKET_20261206.json');
  const archivePath = arg('identity-archive') || 'evaluation/product/aqua-gbif-licensed-taxonomy-308-fish-20261118.json';
  const archiveBytes = readFileSync(archivePath);
  const expectedArchiveSha = '5d9314c49474e9ef10753ec310ef06fe4fcc648ab3bea947d3b587b5a69830d2';
  if (packet?.sourceArchive?.sha256 !== expectedArchiveSha || hash(archiveBytes) !== expectedArchiveSha)
    throw Error('AQUA_M2_IDENTITY_ARCHIVE_SHA_INVALID');
  const archive = JSON.parse(archiveBytes.toString('utf8'));
  const exactObjects: Record<string, { scientificName: string; usageKey: number }> = {
    sp_0135: { scientificName: 'Pseudomugil furcatus', usageKey: 2411765 },
    sp_0467: { scientificName: 'Hyphessobrycon megalopterus', usageKey: 2354646 },
    sp_0113: { scientificName: 'Epiplatys annulatus', usageKey: 2348780 },
  };
  if (packet?.schema !== 'AQUA_FOCUS9_ORIGINAL_IDENTITY_REVIEW_INTAKE_PACKET_V1'
      || packet?.sourceArchive?.path !== archivePath
      || packet?.sourceArchive?.license !== 'CC BY 4.0'
      || packet?.sourceArchive?.attributionRequired !== true
      || !Array.isArray(archive.rows) || archive.rows.length !== 308
      || !Array.isArray(packet.items) || packet.items.length !== 3) {
    throw Error('AQUA_M2_IDENTITY_EXACT_PACKET_SCOPE_INVALID');
  }
  const seen = new Set<string>();
  for (const item of packet.items) {
    const expected = exactObjects[item.speciesId];
    if (!expected || seen.has(item.speciesId)
        || item.scientificName !== expected.scientificName
        || item.expectedGbifMatch?.usageKey !== expected.usageKey
        || item.expectedGbifMatch?.canonicalName !== expected.scientificName
        || item.expectedGbifMatch?.rank !== 'SPECIES'
        || item.expectedGbifMatch?.status !== 'ACCEPTED'
        || item.expectedGbifMatch?.matchType !== 'EXACT'
        || item.expectedGbifMatch?.confidence !== 99) {
      throw Error('AQUA_M2_IDENTITY_EXACT_OBJECT_TUPLE_INVALID');
    }
    seen.add(item.speciesId);
    const row = archive.rows.find((candidate: any) => candidate.speciesId === item.speciesId);
    if (!row || row.aquaScientificName !== expected.scientificName
        || row.requestStatus !== 'ok'
        || row.gbifTaxon?.canonicalName !== expected.scientificName
        || row.gbifTaxon?.usageKey !== expected.usageKey
        || row.gbifTaxon?.rank !== 'SPECIES'
        || row.gbifTaxon?.status !== 'ACCEPTED'
        || row.gbifTaxon?.matchType !== 'EXACT'
        || row.gbifTaxon?.confidence !== 99
        || row.compatibilityOrStockingPermission !== 'NOT_GRANTED')
      throw Error('AQUA_M2_IDENTITY_GBIF_CATALOG_BINDING_MISMATCH');
    const citationId = `m2-focus9-gbif-${expected.usageKey}-${expected.scientificName.toLowerCase().replace(/ /g, '-')}-identity-20261206`;
    const drafts = catalogFieldReviews.filter(review => review.speciesId === item.speciesId
      && review.field === 'identity' && review.citationIds.includes(citationId));
    if (item.exactSourceCitationId !== citationId
        || drafts.length !== 1
        || drafts[0].status !== 'draft'
        || drafts[0].resolution !== null || drafts[0].reviewedAt !== null
        || drafts[0].confidence !== 'unknown'
        || (drafts[0].proposedValue as any)?.scientificName !== expected.scientificName
        || item.sourceVerified !== true
        || item.originalFieldReview?.status !== 'draft'
        || item.originalFieldReview?.resolution !== null
        || item.originalFieldReview?.confidence !== 'unknown'
        || item.originalFieldReview?.reviewedAt !== null
        || item.identityObjectReview?.independentReviewReceipt !== null
        || item.identityObjectReview?.reviewerDecision !== null
        || item.identityObjectReview?.reviewerIdentity !== null
        || item.identityObjectReview?.reviewedAt !== null
        || item.identityObjectReview?.fieldAuthorityApproved !== false) {
      throw Error('AQUA_M2_IDENTITY_DRAFT_OR_REVIEW_RECEIPT_MISMATCH');
    }
  }

  // Distinguish GBIF taxonomic match from the household common-name binding.
  // The original catalog is read-only here; never promote a source claim.
  const digitalCatalogNameReview = packet.items.map((item: any) => {
    const fish = fishData.filter(row => row.id === item.speciesId);
    if (fish.length !== 1 || fish[0].scientificName !== item.scientificName)
      throw Error('AQUA_M2_DIGITAL_CATALOG_OBJECT_ID_OR_TAXON_CHANGED');
    const exactReview = catalogFieldReviews.find(review => review.speciesId === item.speciesId
      && review.field === 'identity' && review.citationIds.includes(item.exactSourceCitationId));
    const historicalConflict = exactReview?.conflictNotes.some(note =>
      note.includes('common-name identity CONFLICT / HOLD')) === true;
    let commonNameStatus = historicalConflict ? 'name_conflict_hold' : 'source_review_candidate';
    // A corrected catalog label is NOT independent Field Authority approval.
    // Keep the retailer-name mismatch as permanent review history, but never
    // treat its removal from the live label as permission to replay old calls.
    if (item.speciesId === 'sp_0467') {
      if (!historicalConflict)
        throw Error('AQUA_M2_DIGITAL_CATALOG_COMMON_NAME_CONFLICT_GUARD_MISSING');
      if (fish[0].name === '黑扯旗')
        commonNameStatus = 'source_review_candidate';
      else if (fish[0].name !== '黑尾大勾')
        throw Error('AQUA_M2_DIGITAL_CATALOG_COMMON_NAME_UNREVIEWED');
    }
    return {speciesId: item.speciesId, commonName: fish[0].name,
      scientificName: fish[0].scientificName,
      taxonNameExact: true,
      digitalCatalogCommonNameStatus: commonNameStatus,
      originalIdentityFieldAuthorityApproved: false};
  });

  if (identityLocalDispatch) {
    // T0 separately registered these three exact request IDs and exact T1
    // write paths. Never consume a source-only precheck or simulate signatures.
    const T0Scope = read('evals/AQUA_T0_FOCUS9_LOCAL_IDENTITY_REVIEW_ONESHOT_SCOPE_20261207.json');
    const attemptLedgerPath = 'evaluation/product/aqua-m2-independent-field-review-attempts.json';
    const receiptsPath = 'evals/AQUA_T1_FOCUS9_LOCAL_IDENTITY_REAL_REVIEW_RECEIPTS_20261207.json';
    const originalLedgerSha = 'be62dfe62284c68ed7a5ccfd9a7183b50c4c6092a63df20a2bba7375b1af213d';
    const ledgerBytes = readFileSync(attemptLedgerPath);
    if (T0Scope?.task !== 'T0-FOCUS9_LOCAL_IDENTITY_REVIEW_ONESHOT_SCOPE_01'
        || T0Scope?.provider !== 'ollama-local' || T0Scope?.model !== OLLAMA_MODEL
        || T0Scope?.maximumRequests !== 3 || T0Scope?.requests?.length !== 3
        || T0Scope?.destinationAttemptLedger !== attemptLedgerPath
        || T0Scope?.destinationRawReceipts !== receiptsPath
        || hash(ledgerBytes) !== originalLedgerSha
        || existsSync(receiptsPath)) throw Error('AQUA_M2_FOCUS9_LOCAL_REVIEW_SCOPE_OR_LEDGER_NOT_FRESH');
    const ledger = JSON.parse(ledgerBytes.toString('utf8'));
    if (!Array.isArray(ledger.entries)) throw Error('AQUA_M2_FOCUS9_LOCAL_REVIEW_LEDGER_INVALID');
    const requests = packet.items.map((item: any) => ({
      taskId: `aqua-m2-focus9-identity:${item.speciesId}`,
      speciesId: item.speciesId,
      scientificName: item.scientificName,
      gbifUsageKey: item.expectedGbifMatch.usageKey,
      sourceCitationId: item.exactSourceCitationId,
      sourceArchiveSha256: expectedArchiveSha,
    }));
    const hashRequest = (request: any) => hash(JSON.stringify(request));
    for (let i = 0; i < requests.length; i++) {
      const requestId = hashRequest(requests[i]);
      if (T0Scope.requests[i]?.speciesId !== requests[i].speciesId
          || T0Scope.requests[i]?.requestId !== requestId
          || T0Scope.requests[i]?.priorAttempts !== 0
          || ledger.entries.some((entry: any) => entry.requestId === requestId))
        throw Error('AQUA_M2_FOCUS9_LOCAL_REVIEW_REQUEST_REPLAY_DENIED');
    }
    const response = await fetch(OLLAMA_BASE_URL + '/api/tags', {signal: AbortSignal.timeout(5000)});
    const tags: any = await response.json().catch(() => null);
    if (!response.ok || !Array.isArray(tags?.models)
        || !tags.models.some((row: any) => row.name === OLLAMA_MODEL))
      throw Error('AQUA_M2_FOCUS9_LOCAL_REVIEW_MODEL_UNAVAILABLE');
    const output: any = {
      schema: 'AQUA_T1_FOCUS9_LOCAL_IDENTITY_REVIEWER_RAW_RECEIPTS_V1',
      provider: 'ollama-local', model: OLLAMA_MODEL,
      archiveSha256: expectedArchiveSha, source: 'original Reviewer',
      scopeFile: 'evals/AQUA_T0_FOCUS9_LOCAL_IDENTITY_REVIEW_ONESHOT_SCOPE_20261207.json',
      results: [] as any[],
      fieldAuthorityApprovals: 0, productionWrites: 0,
    };
    for (const request of requests) {
      const requestId = hashRequest(request);
      // The original attempt ledger is durable BEFORE inference starts.
      const attempt: any = {
        requestId, taskId: request.taskId, speciesId: request.speciesId,
        sourceId: request.sourceCitationId, provider: 'ollama-local',
        model: OLLAMA_MODEL, status: 'REQUEST_DISPATCH_STARTED',
        retryAllowed: false, automaticRetries: 0, attempts: 1,
        reviewerIndependentFromSourceExtraction: true,
        published: false, scientificAuthorityGranted: false,
        positivePairAllowed: false,
      };
      ledger.entries.push(attempt);
      persist(attemptLedgerPath, ledger);
      let raw: string | null = null;
      let parsed: Record<string, unknown> | null = null;
      let errorCode: string | null = null;
      try {
        const messages: ReviewerMessage[] = [
          {role:'system',content:`You are an independent reviewer checking exact species identity candidate records.
Be conservative. GBIF ACCEPTED/EXACT names establish nomenclature, but do not by
themselves prove the origin of a physical aquarium stock or the reviewed Aqua
catalog identity. Distinguish taxonomySupport from catalogObjectBinding.
If catalog-object evidence is incomplete, return catalogObjectBinding=unverified.
You must NOT claim any Field Authority or publication approval. Output only
JSON matching the supplied response schema. Echo every ID, SHA and taskId
exactly. Set sourceScientificNameSpan to the exact scientificName.
Include at least one specific caveat. Never invent a source or inference.`},
          {role:'user',content:JSON.stringify({task:request,verifiedGbifRow:archive.rows.find((row:any)=>row.speciesId===request.speciesId),catalogReviewStatus:'draft',sourceCitationRegistered:true,reviewerMayApproveIdentity:false})},
        ];
        raw = await callAquaLocalOllama(messages,AbortSignal.timeout(85_000),aquaM2IdentityReviewerResponseSchema);
        parsed = validateAquaM2IdentityReviewerResponse(JSON.parse(raw),request);
      } catch (error) {
        errorCode = error instanceof Error ? error.message : 'AQUA_M2_FOCUS9_LOCAL_REVIEW_UNKNOWN_ERROR';
      }
      attempt.status = errorCode ? 'REVIEW_RESULT_UNKNOWN_OR_INVALID_NO_RETRY'
        : 'SOURCE_SCOPED_IDENTITY_REVIEWER_RECEIPT_ONLY';
      attempt.errorCode = errorCode;
      attempt.receiptPath = raw ? receiptsPath : null;
      attempt.completedAt = new Date().toISOString();
      output.results.push({
        requestId, taskId: request.taskId, speciesId: request.speciesId,
        status: attempt.status, errorCode, rawModelResponse: raw,
        parsedResponse: parsed, reviewerReceiptFromRealModel: raw !== null,
        canApproveIdentity: false, fieldAuthorityApproved: false,
        productionWrites: 0,
      });
      persist(receiptsPath, output);
      persist(attemptLedgerPath, ledger);
      if (errorCode) break; // no retries and no later requests after uncertainty
    }
    console.log('AQUA_M2_FOCUS9_ORIGINAL_REVIEWER_LOCAL_DISPATCH_DONE',JSON.stringify({
      attempted: output.results.length, validResponses: output.results.filter((r:any)=>r.parsedResponse).length,
      failures: output.results.filter((r:any)=>r.errorCode).length,
      automaticRetries: 0, fieldAuthorityApprovals: 0, productionWrites: 0,
      receiptPath: receiptsPath,
    }));
    // A persisted failed/unknown receipt is never a successful dispatch.
    if (output.results.some((row: any) => row.errorCode)) process.exit(1);
    process.exit(0);
  }
  // Validate a returned candidate response against the immutable source tuple.
  // This does not mark it as an actual independent model receipt; the authorized
  // caller must separately prove provider, one-shot ledger and raw response.
  const responsePath = arg('identity-response');
  if (responsePath) {
    const candidateResponse = read(responsePath);
    const item = packet.items.find((row: any) => row.speciesId === candidateResponse?.speciesId);
    if (!item) throw Error('AQUA_M2_IDENTITY_REVIEW_RESPONSE_UNKNOWN_OBJECT');
    const expected = {
      taskId: `aqua-m2-focus9-identity:${item.speciesId}`,
      speciesId: item.speciesId,
      scientificName: item.scientificName,
      gbifUsageKey: item.expectedGbifMatch.usageKey,
      sourceCitationId: item.exactSourceCitationId,
      sourceArchiveSha256: expectedArchiveSha,
    };
    const validated = validateAquaM2IdentityReviewerResponse(candidateResponse, expected);
    console.log('AQUA_M2_ORIGINAL_REVIEWER_IDENTITY_RESPONSE_CONTRACT_PASS', JSON.stringify({
      speciesId: expected.speciesId, taxonomySupport: validated.taxonomySupport,
      catalogObjectBinding: validated.catalogObjectBinding,
      rawResponseValidated: true, independentReviewerReceiptIssued: false,
      identityAuthorityApproved: false, modelCalls: 0, productionWrites: 0,
    }));
  }
  console.log('AQUA_M2_ORIGINAL_REVIEWER_FOCUS9_IDENTITY_PRECHECK_PASS', JSON.stringify({
    exactObjects: seen.size, verifiedGbifArchiveSha256: expectedArchiveSha,
    identityDrafts: seen.size, digitalCatalogNameReview,
    digitalCatalogSourceReviewCandidates: digitalCatalogNameReview.filter(row => row.digitalCatalogCommonNameStatus === 'source_review_candidate').length,
    digitalCatalogNameConflictHolds: digitalCatalogNameReview.filter(row => row.digitalCatalogCommonNameStatus === 'name_conflict_hold').length,
    independentReviewerReceipts: 0, fieldAuthorityApprovals: 0,
    modelCalls: 0, paidRequests: 0, newScripts: 0, productionWrites: 0,
  }));
  process.exit(0);
}


// T1 original Reviewer: two genuine mini-parrot publisher originals are
// privately referenced, checked against immutable hashes, and deliberately
// barred from model dispatch, Catalog Field Authority and article redistribution.
if (arg('verify-miniparrot-sources-only')==='true') {
  const expectedFlags=['--verify-miniparrot-sources-only=true',
    '--verify-only=true','--dispatch=false','--max-requests=0'];
  const actualFlags=process.argv.slice(2);
  if(actualFlags.length!==expectedFlags.length ||
      expectedFlags.some(flag=>!actualFlags.includes(flag))) {
    throw Error('AQUA_T1_MINIPARROT_SOURCE_ONLY_EXACT_ZERO_DISPATCH_FLAGS_REQUIRED');
  }
  const manifest=read('evals/AQUA_T0_MINIPARROT_DUAL_SOURCE_OWNER_SCOPE_20261208.json');
  const sourceDir='/Users/chuchu/Aqua-Recovery/2026-12-08-miniparrot-sapphire-platinum-open-paper-original';
  const paper=manifest.sources?.[0],care=manifest.sources?.[1];
  if(manifest.schema!=='AQUA_T0_MINIPARROT_DUAL_SOURCE_ORIGINAL_OWNER_SCOPE_V1' ||
     manifest.currentScientificApprovals!==0 ||
     manifest.currentAuthorizedProductionWrites!==0 ||
     manifest.currentAquaObjects?.join('|')!=='sp_0021|sp_0147|sp_0148|sp_0222' ||
     manifest.allowedThisWindow?.localReviewerDispatch!==false ||
     manifest.allowedThisWindow?.fieldAuthorityWrites!==false ||
     paper?.privateOriginalPath!==sourceDir+'/biology-15-01043.pdf' ||
     paper.sha256!=='817175da6aba1b95e2d248d8eee8e1f446bfb288a3a5bb81f2aa214802108e36' ||
     !String(paper.rights).startsWith('CC BY') ||
     care?.privateOriginalPath!==sourceDir+'/51redaiyu.html' ||
     care.sha256!=='45a19bdef10b947c2f17ca9814914137d6dd6a78fbd52153f36d3fcafd093bd6' ||
     !String(care.rights).startsWith('All rights reserved') ||
     manifest.secondarySource?.mayClaimPublisherOriginalVerified!==false) {
    throw Error('AQUA_T1_MINIPARROT_EXACT_ORIGINAL_PACKET_CONTRACT_INVALID');
  }
  const paperBytes=readFileSync(paper.privateOriginalPath);
  const htmlBytes=readFileSync(care.privateOriginalPath);
  const pdf=await getDocument({data:new Uint8Array(paperBytes),
    disableFontFace:true,useSystemFonts:true}).promise;
  if(pdf.numPages!==27)throw Error('AQUA_T1_MINIPARROT_PDF_PAGE_COUNT_CHANGED');
  const readPage=async(n:number)=>{
    const p=await pdf.getPage(n);
    const c=await p.getTextContent();
    return c.items.map((item:any)=>item.str||'').join(' ');
  };
  let verified;
  try{
    verified=verifyAquaM2MiniParrotOriginalSources({
      paperBytes,careHtmlBytes:htmlBytes,
      paperLicensePage:await readPage(1),paperClaimPage:await readPage(4),
    });
  }finally{await pdf.cleanup();}
  for(const speciesId of manifest.currentAquaObjects){
    const fish=fishData.find((item:any)=>item.id===speciesId);
    if(!fish?.scientificName?.startsWith('Amatitlania nigrofasciata var.'))
      throw Error('AQUA_T1_MINIPARROT_OBJECT_SOURCE_MAPPING_CHANGED:'+speciesId);
    const identity=catalogFieldReviews.filter((r:any)=>r.speciesId===speciesId
      && r.field==='identity' && r.status==='reviewed' && r.resolution==='supported');
    if(identity.length!==0)
      throw Error('AQUA_T1_MINIPARROT_UNEXPECTED_IDENTITY_FIELD_APPROVAL');
  }
  console.log('AQUA_T1_MINIPARROT_ORIGINAL_REVIEWER_SOURCE_ONLY_PASS',
    JSON.stringify({ ...verified, catalogObjectsHeld:4,
      evidenceOnly:true, initialMeasurementsNotCareRecommendations:true }));
  process.exit(0);
}

// T1 source-only GH intake on the ORIGINAL Reviewer. Exact private publisher
// bytes are checked with zero model dispatch or scientific Field Authority grant.
if (arg('verify-gh-source-only') === 'true') {
  const expectedFlags = ['--verify-gh-source-only=true', '--verify-only=true',
    '--dispatch=false', '--max-requests=0'];
  const actualFlags = process.argv.slice(2);
  if (actualFlags.length !== expectedFlags.length ||
      expectedFlags.some(value => !actualFlags.includes(value))) {
    throw Error('AQUA_T1_GH_SOURCE_ONLY_EXACT_ZERO_DISPATCH_FLAGS_REQUIRED');
  }
  const ghDir = '/Users/chuchu/.aqua-authority-recovery/t1-gh-household-source-archive-20261207';
  const packetBytes = readFileSync(ghDir + '/reviewer-source-packet.json');
  assert.equal(hash(packetBytes), 'ff6afddd4cee5a5449c0a2ad37f461d45cd846c8fb8dfa3499a68063e81116f9',
    'AQUA_T1_GH_SOURCE_PACKET_SHA_MISMATCH');
  const packet = JSON.parse(packetBytes.toString('utf8'));
  const expected = new Map([
    ['sp_0013', { taxon: 'Otocinclus vittatus',
      file: 'sp_0013-aquarisma.html',
      url: 'https://aquarisma.com/en/discover/fish/dwarf-oto',
      sha: '142c2c1871e10ab737a83ae760179ebe13273b687a3a4560ed87311566326cd1',
      environment: [2, 18], household: [2, 15], token: '2–15' }],
    ['sp_0451', { taxon: 'Astronotus ocellatus',
      file: 'sp_0451-seriouslyfish.html',
      url: 'https://www.seriouslyfish.com/species/astronotus-ocellatus',
      sha: '6498ae2cabda73616fc48278b45757f5140ac3c9ecd3e266e3485e9315c435cc',
      environment: [5, 19], household: [5, 20], token: '5–20' }],
    ['sp_0475', { taxon: 'Rhodeus ocellatus',
      file: 'sp_0475-practicalfishkeeping.html',
      url: 'https://www.practicalfishkeeping.co.uk/features/rosy-bitterling-rhodeus-ocellatus-ocellatus/',
      sha: '9d2e5cf634aac7f404e4a3ca02ce5e9e0bce48afaf6fa81f89908a7e63533e86',
      environment: [10, 15], household: null, token: 'harder water' }],
  ] as const);
  if (packet.schema !== 'AQUA_T1_THREE_EXACT_GH_HOUSEHOLD_PRIMARY_SOURCE_EVIDENCE_V1' ||
      packet.owner !== 'T1' || packet.readyForNewPaidDispatch !== 0 ||
      packet.publicApprovedGHAfterReview !== 0 ||
      packet.noModelCalls !== true || packet.noCloudWrites !== true ||
      packet.archiveOnly !== true ||
      !Array.isArray(packet.sourceRows) || packet.sourceRows.length !== expected.size ||
      !Array.isArray(packet.supportingPublisherPDF) ||
      packet.supportingPublisherPDF.length !== 1) {
    throw Error('AQUA_T1_GH_SOURCE_ONLY_ZERO_APPROVAL_CONTRACT_INVALID');
  }
  const seen = new Set<string>();
  let numericHomeCandidates = 0;
  for (const row of packet.sourceRows) {
    const ref = expected.get(row.speciesId);
    const source = row.source;
    if (!ref || seen.has(row.speciesId) ||
        row.scientificName !== ref.taxon || row.field !== 'gh' ||
        row.fieldAuthorityApproved !== false || row.reviewerDecision !== null ||
        row.originalFishBaseLineage?.environmentGH?.min !== ref.environment[0] ||
        row.originalFishBaseLineage?.environmentGH?.max !== ref.environment[1] ||
        row.originalFishBaseLineage?.underlyingBookPageNotVerified !== true ||
        source?.url !== ref.url ||
        source?.archivePath !== ghDir + '/' + ref.file ||
        source?.originalPublisherSha256 !== ref.sha ||
        source?.exactTaxonInPage !== true ||
        source?.mayPublishField !== false ||
        source?.mayDispatchIndependentReviewer !== false ||
        source?.rightsStatus !==
          'SOURCE_PUBLICLY_REFERENCEABLE_BUT_NO_BLANKET_REPUBLICATION_OR_MODEL_DISPATCH_PERMISSION') {
      throw Error('AQUA_T1_GH_SOURCE_ONLY_IDENTITY_RIGHTS_OR_SCOPE_INVALID');
    }
    const candidate = source.candidateGH;
    if (ref.household === null
      ? candidate !== null
      : (candidate?.min !== ref.household[0] ||
         candidate?.max !== ref.household[1] ||
         !['dH', 'dGH'].includes(candidate?.unit))) {
      throw Error('AQUA_T1_GH_SOURCE_ONLY_HOME_RANGE_INVALID');
    }
    const bytes = readFileSync(source.archivePath);
    if (bytes.length !== source.byteCount ||
        bytes.length < 2000 || bytes.length > 900000 ||
        hash(bytes) !== ref.sha) {
      throw Error('AQUA_T1_GH_SOURCE_ONLY_PUBLISHER_SHA_INVALID');
    }
    const page = bytes.toString('utf8');
    if (!/<html\b/i.test(page) ||
        !page.includes(ref.taxon) ||
        !page.includes(ref.token) ||
        hash(source.passage) !== source.passageSha256) {
      throw Error('AQUA_T1_GH_SOURCE_ONLY_TAXON_OR_PASSAGE_INVALID');
    }
    seen.add(row.speciesId);
    if (ref.household !== null) numericHomeCandidates++;
  }
  const sheet = packet.supportingPublisherPDF[0];
  if (sheet.speciesId !== 'sp_0451' ||
      sheet.publisher !== 'Aquarium Industries' ||
      sheet.originalUnit !== 'ppm' ||
      sheet.claimFromVisualPDFSource !== 'General Hardness 100–200 ppm' ||
      sheet.doNotConvertOrMergeWithoutIndependentReview !== true ||
      sheet.approved !== false ||
      sheet.archivePath !== ghDir + '/sp_0451-aquariumindustries-oscar.pdf' ||
      sheet.originalPublisherSha256 !==
        '9b285675ff8d01ec2dfbf5fb8c2fb5c2614ce30f01951038ac9eba1719f7ed64') {
    throw Error('AQUA_T1_GH_SOURCE_ONLY_SUPPORTING_PDF_SCOPE_INVALID');
  }
  const pdfBytes = readFileSync(sheet.archivePath);
  if (pdfBytes.length !== sheet.byteCount ||
      !pdfBytes.subarray(0, 4).equals(Buffer.from('%PDF')) ||
      hash(pdfBytes) !== sheet.originalPublisherSha256) {
    throw Error('AQUA_T1_GH_SOURCE_ONLY_PDF_SHA_INVALID');
  }
  console.log('AQUA_M2_ORIGINAL_REVIEWER_GH_SOURCE_ONLY_INTAKE_PASS',
    JSON.stringify({sourceOnlySpecies: seen.size,
      exactPublisherHtmlVerified: seen.size, supportingPublisherPdfVerified: 1,
      householdNumericCandidates: numericHomeCandidates,
      qualitativeOnlyHold: 1, environmentVsHusbandryConflictsHeld: 2,
      modelCalls: 0, paidRequests: 0, independentReviewerReceipts: 0,
      reviewerDispatchAllowed: false, rightsSigned: false,
      scienceApproved: false, fieldAuthorityWrites: 0,
      pairRules: 0, productionWrites: 0}));
  process.exit(0);
}

const batchFile = arg('batch') || 'evaluation/product/aqua-m2-full-308-existing-reviewer-batch-20261128.json';
const sourceFile = arg('verified-sources') || 'evaluation/product/aqua-m2-full-308-verified-source-passages-20261128.json';
const ledgerFile = arg('ledger') || 'evaluation/product/aqua-m2-independent-field-review-attempts.json';
const outputDir = arg('output-dir') || 'evaluation/product/aqua-m2-independent-review-receipts';
const batch = read(batchFile);
assert.ok(['noncommercial','commercial'].includes(batch.useMode),'AQUA_M2_REVIEWER_USE_MODE_NOT_VALID');
assert.equal(batch.writesRuntime, false);
assert.equal(batch.writesCatalogAuthority, false);
assert.equal(batch.newlyApprovedFields, 0);
const ready = batch.independentReviewerWork || [];
assert.ok(Array.isArray(ready));
if (ready.length === 0 && arg('verify-source-only') !== 'true') {  if(arg('dispatch')==='true') throw Error('AQUA_M2_REVIEWER_DISPATCH_BLOCKED_EMPTY_SOURCE_BATCH');
  console.log('AQUA_M2_INDEPENDENT_FIELD_REVIEW_HOLD', JSON.stringify({
    sourceQualified: 0, modelCalls: 0, noRetry: true, newFieldsApproved: 0,
    reason: 'NO_ORIGINAL_FIELD_CLAIM_WITH_SCIENCE_SCOPE_READY',
  }));
  process.exit(0);
}
const verifyOnly=arg('verify-only')==='true';
const normalize=(t:string)=>t.replace(/\s+/g,' ').trim();
const root=process.cwd();
const verifyPublisherPage=async(fileBytes:Buffer,page:number)=>{
 const doc=await getDocument({data:new Uint8Array(fileBytes),disableFontFace:true,useSystemFonts:true}).promise;
 assert.ok(Number.isInteger(page)&&page>=1&&page<=doc.numPages,
  'AQUA_M2_REVIEWER_PUBLISHER_PAGE_INVALID');
 const c=await (await doc.getPage(page)).getTextContent();
 return normalize(c.items.map((part:any)=>part.str||'').join(' '));
};
const dispatch = arg('dispatch') === 'true';
const maxRequests = Number(arg('max-requests') || 0);
// Exact one-shot local Reviewer scope; no automatic field/science approval.
const groupedModelRun=arg('dispatch-grouped-reviewer-local')==='true';
const groupByOriginalSource=arg('group-by-original-source')==='true';
const tankmateSourcePreflight = batch.kind === 'AQUA_T1_TANKMATE_33_ALL_132_SOURCE_PREFLIGHT_ONLY';
const tankmatePendingPreflight = tankmateSourcePreflight && verifyOnly && !groupByOriginalSource;
if (verifyOnly && ['AQUA_T1_TANKMATE_130_PENDING_SOURCE_PREFLIGHT_ONLY',
    'AQUA_T1_TANKMATE_CURRENT_SOURCE_PREFLIGHT_ONLY'].includes(batch.kind))
 throw Error('AQUA_T1_TANKMATE_USE_ORIGINAL_132_BATCH_AND_ATTEMPT_LEDGER');
if (tankmatePendingPreflight && (dispatch || maxRequests !== 0))
 throw Error('AQUA_T1_TANKMATE_PENDING_PREFLIGHT_ZERO_DISPATCH_ONLY');
const groupScopeArg=arg('scope-file');
if(groupScopeArg && !/^evals\/AQUA_T0_T1_ONE_GROUP_FOUR_FIELDS_ONESHOT_SCOPE_20261209_v[2-9][0-9]*\.json$/.test(groupScopeArg))
 throw Error('AQUA_T1_GROUPED_SCOPE_FILE_PATH_DENIED');if(groupedModelRun){
 const flags=['--batch=evals/AQUA_T1_TANKMATE_33_ORIGINAL_REVIEWER_132_SOURCE_PREFLIGHT_BATCH_20261209.json',
  '--verified-sources=evals/AQUA_T1_TANKMATE_33_ORIGINAL_REVIEWER_132_SOURCE_PREFLIGHT_SOURCES_20261209.json',
  '--dispatch-grouped-reviewer-local=true','--group-by-original-source=true',
  '--verify-only=false','--dispatch=true','--max-requests=1',
  '--provider=ollama','--allow-local-inference=true'];
  if(groupScopeArg) flags.push('--scope-file='+groupScopeArg);
 if(process.argv.slice(2).length!==flags.length||flags.some(x=>!process.argv.slice(2).includes(x)))
  throw Error('AQUA_T1_GROUPED_REVIEWER_EXACT_FLAGS_REQUIRED');
}
if(groupByOriginalSource&&!groupedModelRun&&(!verifyOnly||dispatch||maxRequests!==0||
 batch.kind!=='AQUA_T1_TANKMATE_33_ALL_132_SOURCE_PREFLIGHT_ONLY'))
 throw Error('AQUA_T1_GROUPED_SOURCE_PRECHECK_ZERO_DISPATCH_ONLY');
const provider=arg('provider')||'modelscope';
assert.ok(provider==='modelscope'||provider==='ollama','AQUA_M2_REVIEWER_PROVIDER_NOT_ALLOWED');
if(!verifyOnly&&!groupedModelRun&&provider==='ollama'&&
 (!dispatch||arg('allow-local-inference')!=='true'||maxRequests!==2||ready.length!==2))
 throw Error('AQUA_M2_LOCAL_REVIEWER_DISPATCH_REQUIRES_EXPLICIT_TWO_TASK_APPROVAL');
if (!verifyOnly && provider==='modelscope' && (!dispatch || arg('allow-possibly-billed') !== 'true'
  || !Number.isInteger(maxRequests) || maxRequests < 1 || maxRequests > 3)) {
  throw Error('AQUA_M2_REVIEWER_DISPATCH_REQUIRES_EXPLICIT_BOUNDED_COST_APPROVAL');
}
assert.ok(existsSync(sourceFile), 'AQUA_M2_VERIFIED_ORIGINAL_PASSAGES_NOT_PRESENT');
const sourceRows = read(sourceFile);
assert.ok(Array.isArray(sourceRows));
const sourceByTask = new Map(sourceRows.map((row: any) => [row.taskId, row]));
const attempts = tankmatePendingPreflight || existsSync(ledgerFile)
 ? read(ledgerFile) : { entries: [] };
assert.ok(Array.isArray(attempts.entries));
// One T0-scoped local pair only: cannot reinterpret the 130-row preflight as
// permission for 130 model calls. Validate immutable task IDs + new page SHAs.
const tankSizePairCanary = batch.kind === 'AQUA_T1_TANKMATE_130_TWO_FRESH_SOURCE_REVIEWER_CANARY';
if(tankSizePairCanary){
 const scopePath='evals/AQUA_T0_TANKMATE_TWO_FRESH_130_BOUNDED_REVIEWER_TASKS_20261209.json';
 const expectedScopeSha='67ed65eb00e4d564dd8d47705efa86a6939eb31c83ef41014bc320e61e7debaa';
 const scopeBytes=readFileSync(scopePath);
 assert.ok(batch.t0ScopedApprovalFile===scopePath
   && batch.t0ScopedApprovalSHA256===expectedScopeSha
   && hash(scopeBytes)===expectedScopeSha,'AQUA_T1_TANKSIZE_T0_SCOPE_SHA_MISMATCH');
 const t0=JSON.parse(scopeBytes.toString('utf8'));
 assert.ok(t0.kind==='AQUA_T0_TANKMATE_TWO_FRESH_130_BOUNDED_REVIEWER_TASKS_20261209'
   && t0.maxActualModelCalls===2 && t0.automaticRetryAllowed===false
   && t0.productionWritesAllowed===0 && t0.newFieldAuthorityApprovalsAllowed===0
   && t0.provider==='ollama-local' && t0.model==='qwen3.5:9b'
   && t0.ledgerSHA256Before === 'c2532cafc43071dd354681167feb098700cc88859f47dda01320532e57dd660e',
   'AQUA_T1_TANKSIZE_SCOPE_RESTRICTIONS_CHANGED');
 const allowed=t0.allowedTaskIds;
 assert.ok(Array.isArray(allowed) && allowed.length===2
   && ready.length===2 && sourceRows.length===2,
   'AQUA_T1_TANKSIZE_SCOPE_REQUIRES_EXACT_TWO_TASKS');
 for(const item of ready){
  const approved=allowed.find((a:any)=>a.taskId===item.taskId);
  const proof=sourceByTask.get(item.taskId);
  assert.ok(approved
    && item.field==='tank_size' && proof?.field==='tank_size'
    && item.speciesId===approved.speciesId
    && item.scientificName===approved.scientificName
    && item.sourceId===approved.sourceId
    && proof?.originalPublisherSha256===approved.originalPageSha256
    && proof?.originalPassageSha256===approved.originalContextSha256
    && proof?.originalPublisherUrl===approved.officialPublisherUrl
    && proof?.sourceClaimOriginalValue===approved.sourceClaim
    && batch.source130OriginalSHA256==='576d4157ea5f91461dc28ae694c25cc40ed2d16b0a2c3e5bc0f9d756e1895b13',
    'AQUA_T1_TANKSIZE_SCOPE_EXACT_FIELD_SOURCE_CHANGED');
 }
 if(!verifyOnly) assert.ok(provider==='ollama' && dispatch
   && maxRequests===2 && arg('allow-local-inference')==='true'
   && hash(readFileSync(ledgerFile))===t0.ledgerSHA256Before,
   'AQUA_T1_TANKSIZE_MODEL_DISPATCH_NOT_SCOPED_OR_LEDGER_CHANGED');
}
// Reuse the immutable original page within one read-only preflight run.
const verifiedPreflightPages = new Map<string, {
 bytes: Buffer;
 sha256: string;
 page?: { html: string; visible: string; scientificName: string; url: string };
}>();
const verifyOriginalReviewerInput=async(item:any)=>{
 const source=sourceByTask.get(item.taskId) as any;
 // AQUA_T1_GENERIC_TANKMATE_CURRENT_SOURCE_CONTEXT:
 // The original Reviewer may read the SHA-verified, family-care SOURCE packet.
 // It never treats source-only publisher advice as Field Authority approval.
  const genericCurrentTankmate = (tankSizePairCanary
    || groupedModelRun
    || batch.kind === 'AQUA_T1_33_TANKMATE_CURRENT_HTML_ORIGINAL_REVIEWER_TWO_TASK_CANARY'
    || (tankmateSourcePreflight && verifyOnly && !dispatch && maxRequests === 0))
   && source?.sourceDatasetKey === 'tankmatechecker_species_308_exact'
   && source?.sourcePacketPath === 'evals/AQUA_T1_TANKMATE_33_CURRENT_ORIGINAL_PAGE_132_FIELD_CONTEXT_BATCH_20261209.json'
   && source?.sourcePacketSHA256 === 'a866e4bf771032dff4757753ed25ceda64ece53a7dbe92fe61f44a41605a6b3a'
   && source?.sourceScope === 'original_publisher_table_home_aquarium_reference_only'
   && source?.scientificName === item.scientificName
   && ['ph','temperature','tank_size','adult_size'].includes(item.field);
 const exactCardinalPh = item.speciesId === 'sp_0432' && item.field === 'ph'
   && source?.sourceId === 'm2-tankmatechecker-2026-paracheirodon-axelrodi-household-ph'
   && source?.originalPublisherUrl === 'https://tankmatechecker.com/fish/cardinal-tetra/'
   && source?.originalPublisherArtifactPath === '/Users/chuchu/Aqua-Recovery/2026-12-07-cardinal-household-ph-original/cardinal-tetra.html';
 if (!source || source.sourceId !== item.sourceId || source.speciesId !== item.speciesId
    || source.field !== item.field || source.reuseMode !== batch.useMode
    || source.licenseVerified !== true || source.identityVerified !== true
    || source.fieldPurposeSupported !== true || source.reviewerFromDifferentProvider !== true
    || typeof source.originalPassage !== 'string'
    || source.originalPassage.length < (exactCardinalPh ? 5 : 40)
    || hash(source.originalPassage) !== source.originalPassageSha256
    || typeof source.originalPublisherSha256 !== 'string'
    || !/^[a-f0-9]{64}$/.test(source.originalPublisherSha256))
  throw Error('AQUA_M2_UNVERIFIED_OR_MISMATCHED_REAL_SOURCE:' + item.taskId);
 if(batch.useMode==='commercial'){
   if(!['CC0-1.0','CC-BY-4.0','CC-BY-3.0','PUBLIC-DOMAIN'].includes(source.license)
      || source.upstreamRightsVerified!==true
      || typeof source.licenseEvidenceUri!=='string'
      || !source.licenseEvidenceUri.startsWith('https://')
      || source.scientificName!==item.scientificName
      || source.originalSourceTextVerified!==true
      || source.publisherLicenseDeclarationPresent!==true
      || source.finalRightsSignoff!==false || source.finalScienceSignoff!==false)
     throw Error('AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS');
   if(typeof source.originalPublisherArtifactPath!=='string')
     throw Error('AQUA_M2_REVIEWER_ORIGINAL_SOURCE_ARTIFACT_MISSING');
   const file=realpathSync(resolve(source.originalPublisherArtifactPath));
   if(![root+sep,'/Users/chuchu/Aqua-Recovery/'].some(path=>file.startsWith(path)))
     throw Error('AQUA_M2_REVIEWER_ORIGINAL_SOURCE_PATH_DENIED');
   const meta=statSync(file);
   if(!meta.isFile()||meta.size<80||meta.size>50_000_000)
     throw Error('AQUA_M2_REVIEWER_ORIGINAL_SOURCE_SIZE_INVALID');
   const bytes=readFileSync(file);
   if(hash(bytes)!==source.originalPublisherSha256)
     throw Error('AQUA_M2_REVIEWER_ORIGINAL_SOURCE_HASH_MISMATCH');
   if(source.originalPublisherFormat==='html'){
     if(!file.endsWith('.html'))
       throw Error('AQUA_M2_REVIEWER_HTML_PUBLISHER_EXTENSION_INVALID');
     const safeEvidencePath=(path:string)=>{
       const resolved=realpathSync(resolve(path));
       if(![root+sep,'/Users/chuchu/Aqua-Recovery/'].some(prefix=>resolved.startsWith(prefix))
         ||!resolved.endsWith('.html'))
         throw Error('AQUA_M2_REVIEWER_HTML_EVIDENCE_PATH_DENIED');
       return resolved;
     };
     const proof=verifyAquaM2OriginalPublisherHtml({
       publisherUrl:source.originalPublisherUrl||'',
       originalPublisherSha256:source.originalPublisherSha256,
       scientificName:source.scientificName,
       originalPassage:source.originalPassage,
       originalPassageSha256:source.originalPassageSha256,
       termsUrl:source.licenseEvidenceUri,
       termsSha256:source.originalRightsSha256||'',
       lineageUrl:'https://tankmatechecker.com/how-we-check/',
       lineageSha256:source.originalLineageSha256||'',
     },{
       species:bytes,
       terms:readFileSync(safeEvidencePath(source.originalRightsArtifactPath||'')),
       lineage:readFileSync(safeEvidencePath(source.originalLineageArtifactPath||'')),
     });
     if(!proof.originalSourceTextVerified||!proof.publisherLicenseDeclarationPresent
       ||proof.upstreamRightsVerified||proof.independentlyScientificallyApproved)
       throw Error('AQUA_M2_REVIEWER_HTML_CLAIM_MUST_NOT_APPROVE_RIGHTS_OR_SCIENCE');
   }else{
     if((source.originalPublisherFormat!==undefined&&source.originalPublisherFormat!=='pdf')
       ||!file.endsWith('.pdf')||bytes.subarray(0,4).toString('ascii')!=='%PDF')
       throw Error('AQUA_M2_REVIEWER_ORIGINAL_SOURCE_PDF_INVALID');
     const citedPage=await verifyPublisherPage(bytes,source.originalPassagePage);
     if(!citedPage.includes(normalize(source.originalPassage))||
        !source.originalPassage.includes(item.scientificName))
       throw Error('AQUA_M2_REVIEWER_PASSAGE_NOT_IN_PUBLISHER_PDF');
     if(source.sourceId==='m2-naturalis-beaufortia-1957-beckfordi-aripirangensis-territoriality'){
       const rightsPath=realpathSync(resolve(source.originalRightsArtifactPath||''));
       if(![root+sep,'/Users/chuchu/Aqua-Recovery/'].some(prefix=>rightsPath.startsWith(prefix))
         || !rightsPath.endsWith('.html'))
         throw Error('AQUA_M2_NATURALIS_SOURCE_RIGHTS_PATH_DENIED');
       const checked=verifyAquaM2NaturalisBeaufortiaSourceRights({
         speciesId:source.speciesId,sourceId:source.sourceId,
         sourceScope:source.sourceScope,scientificName:source.scientificName,
         originalPublisherUrl:source.originalPublisherUrl||'',
         originalPublisherSha256:source.originalPublisherSha256,
         license:source.license,licenseEvidenceUri:source.licenseEvidenceUri,
         originalRightsSha256:source.originalRightsSha256||'',
       },bytes,readFileSync(rightsPath));
       if(!checked.recordSpecificOpenLicenseDeclaration||checked.finalRecordRightsSignoff)
         throw Error('AQUA_M2_NATURALIS_LICENSE_SCOPE_NOT_VALID');
     }else{
       const licensePage=await verifyPublisherPage(bytes,source.originalLicensePage);
       if(!/creative commons attribution|cc by/i.test(licensePage))
         throw Error('AQUA_M2_REVIEWER_PUBLISHER_LICENSE_NOT_PROVEN');
     }
   }
 }
 if(batch.useMode==='noncommercial'){
   if(source.scientificName!==item.scientificName
      || !['CC-BY-NC-4.0','CC-BY-4.0','CC0-1.0','PUBLIC-DOMAIN'].includes(source.license)
      || typeof source.licenseEvidenceUri!=='string'
      || !source.licenseEvidenceUri.startsWith('https://')
      || source.originalSourceTextVerified!==true
      || source.finalRightsSignoff!==false || source.finalScienceSignoff!==false
      || typeof source.originalPublisherArtifactPath!=='string')
     throw Error('AQUA_M2_NONCOMMERCIAL_SOURCE_METADATA_NOT_VERIFIED');
   const artifactPath=realpathSync(resolve(source.originalPublisherArtifactPath));
   if(![root+sep,'/Users/chuchu/Aqua-Recovery/'].some(prefix=>artifactPath.startsWith(prefix))
      && !(genericCurrentTankmate
        && artifactPath.startsWith('/Users/chuchu/Library/Application Support/AquaGuide/SpeciesBatch/runs/20261209T-source-refresh-tankmate-34/')))
     throw Error('AQUA_M2_NONCOMMERCIAL_SOURCE_PATH_DENIED');
   const reusePage = verifyOnly && genericCurrentTankmate && artifactPath.endsWith('.html');
   let artifact = reusePage ? verifiedPreflightPages.get(artifactPath) : undefined;
   if (!artifact) {
     const meta=statSync(artifactPath);
     if(!meta.isFile() || meta.size<80 || meta.size>50_000_000)
       throw Error('AQUA_M2_NONCOMMERCIAL_SOURCE_ARTIFACT_INVALID');
     const bytes=readFileSync(artifactPath);
     artifact = { bytes, sha256: hash(bytes) };
   }
   if(artifact.sha256!==source.originalPublisherSha256)
     throw Error('AQUA_M2_NONCOMMERCIAL_SOURCE_HASH_MISMATCH');
   const { bytes } = artifact;
   if(artifactPath.endsWith('.pdf')){
     if(bytes.subarray(0,4).toString('ascii')!=='%PDF')
       throw Error('AQUA_M2_NONCOMMERCIAL_PDF_MAGIC_INVALID');
     const page=await verifyPublisherPage(bytes,source.originalPassagePage);
     if(!page.includes(normalize(source.originalPassage)))
       throw Error('AQUA_M2_NONCOMMERCIAL_PDF_PASSAGE_MISSING');
   }else if(artifactPath.endsWith('.html')){
     // T1 household source review only, not a science or upstream-rights signoff.
     // Reuse the existing publisher HTML/terms/lineage verifier without broadening
     // the commercial reviewer or the legacy noncommercial PDF/Parquet lanes.
     if(source.originalPublisherFormat!=='html'
        || source.license!=='CC-BY-4.0'
        || source.licenseEvidenceUri!=='https://tankmatechecker.com/terms/'
        || source.publisherLicenseDeclarationPresent!==true
        || source.upstreamRightsVerified!==false
        || !((source.sourceId==='m2-tankmatechecker-2026-nannostomus-beckfordi-social'
          && source.speciesId==='sp_0473' && source.field==='social_behavior')
       || (source.sourceId==='m2-tankmatechecker-2026-hyphessobrycon-herbertaxelrodi-social'
          && source.speciesId==='sp_0470'
          && source.scientificName==='Hyphessobrycon herbertaxelrodi'
          && source.originalPublisherUrl==='https://tankmatechecker.com/fish/black-neon-tetra/'
          && source.originalPublisherArtifactPath==='/Users/chuchu/Aqua-Recovery/2026-12-08-top60-two-social-original/black_neon.html'
          && source.field==='social_behavior')
       || exactCardinalPh || genericCurrentTankmate))
       throw Error('AQUA_M2_NONCOMMERCIAL_HTML_RIGHTS_OR_SCOPE_UNVERIFIED');
     const readExactHtml=(filePath:string)=>{
       const full=realpathSync(resolve(filePath||''));
       if(![root+sep,'/Users/chuchu/Aqua-Recovery/'].some(prefix=>full.startsWith(prefix))
          || !full.endsWith('.html'))
         throw Error('AQUA_M2_NONCOMMERCIAL_HTML_EVIDENCE_PATH_DENIED');
       return readFileSync(full);
     };
     if (genericCurrentTankmate) {
       // This is an EXACT original-page and source-span verifier, not a new
       // independent Reviewer and not an approval system. It handles the
       // versioned 33-fish / 132-field packet without species hardcoding.
       const pinnedPacket = readFileSync(source.sourcePacketPath);
       if(hash(pinnedPacket)!==source.sourcePacketSHA256)
         throw Error('AQUA_T1_CURRENT_SOURCE_PACKET_SHA_CHANGED');
       const packet = JSON.parse(pinnedPacket.toString('utf8'));
       const matches = packet?.items?.filter((row:any)=>
         row.catalogKey===item.speciesId && row.field===item.field
         && row.scientificName===item.scientificName);
       if(matches.length!==1)
         throw Error('AQUA_T1_CURRENT_SOURCE_PACKET_IDENTITY_MISSING');
       const row = matches[0];
       if(row.currentOriginalPageSha256!==source.originalPublisherSha256
         || row.currentOriginalPageFile!==source.originalPublisherArtifactPath
         || row.originalPublisherUrl!==source.originalPublisherUrl
         || row.exactVisibleContextSpan!==source.originalPassage
         || row.exactContextSha256!==source.originalPassageSha256
         || row.originalClaim!==source.sourceClaimOriginalValue
         || row.fieldAuthorityApproved===true || row.scientificAuthorityApproved!==false
         || row.eligibleForCompatibility!==false
         || !/^https:\/\/tankmatechecker\.com\/fish\/[a-z0-9-]+\/$/.test(row.originalPublisherUrl))
         throw Error('AQUA_T1_CURRENT_SOURCE_PACKET_FIELD_SHA_AND_STATUS_MISMATCH');
       if (!artifact.page) {
         const pageHtml=bytes.toString('utf8');
         const scripts=[...pageHtml.matchAll(/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
         if(scripts.length!==1) throw Error('AQUA_T1_CURRENT_SOURCE_TAXON_JSONLD_NOT_SINGLE');
         let graph:any[];
         try {graph=JSON.parse(scripts[0][1])?.['@graph'];}
         catch { throw Error('AQUA_T1_CURRENT_SOURCE_TAXON_JSONLD_INVALID'); }
         if(!Array.isArray(graph)) throw Error('AQUA_T1_CURRENT_SOURCE_TAXON_GRAPH_MISSING');
         const taxa=graph.filter((z:any)=>z?.['@type']==='Taxon');
         const webpages=graph.filter((z:any)=>
           Array.isArray(z?.['@type']) && z['@type'].includes('WebPage'));
         const canonical=[...pageHtml.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
         if(taxa.length!==1 || taxa[0].name!==item.scientificName
           || taxa[0].url!==source.originalPublisherUrl
           || webpages.length!==1 || webpages[0].url!==source.originalPublisherUrl
           || canonical.length!==1 || canonical[0][1]!==source.originalPublisherUrl)
           throw Error('AQUA_T1_CURRENT_SOURCE_CANONICAL_TAXON_URL_CHANGED');
         // Exact contiguous original visible text; cannot manufacture a quote
         // or use titles alone to backfill a missing household care claim.
         const visible=pageHtml.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
           .replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ')
           .replace(/&#39;|&apos;/gi,"'")
           .replace(/\s+/g,' ').trim();
         artifact.page = {
           html: pageHtml, visible, scientificName: taxa[0].name, url: canonical[0][1],
         };
         if (reusePage) verifiedPreflightPages.set(artifactPath, artifact);
       } else if (artifact.page.scientificName !== item.scientificName
         || artifact.page.url !== source.originalPublisherUrl) {
         throw Error('AQUA_T1_CURRENT_SOURCE_CANONICAL_TAXON_URL_CHANGED');
       }
       const { html: pageHtml, visible } = artifact.page;
       if(source.originalPassage.length<55 || source.originalPassage.length>200
         || !visible.includes(source.originalPassage)
         || !source.originalPassage.includes(source.sourceClaimOriginalValue))
         throw Error('AQUA_T1_CURRENT_SOURCE_CONTEXT_NOT_VERBATIM');
       if(item.field!=='temperature'
         && (!source.originalPassage.includes(item.scientificName)
           || !source.originalPassage.includes('Minimum tank')
           || !source.originalPassage.includes('Adult size')
           || !source.originalPassage.includes(' pH ')))
         throw Error('AQUA_T1_CURRENT_SOURCE_NUMERIC_SCOPE_MISSING');
       const sourceLabel=item.field==='ph'?'pH':item.field==='tank_size'?'Minimum tank':item.field==='adult_size'?'Adult size':'Water temperature';
       const tableRe=new RegExp('<dt>\\s*'+sourceLabel+'\\s*<\\/dt>\\s*<dd>\\s*(?:<span\\b[^>]*>\\s*<\\/span>\\s*)?([^<]+)\\s*<\\/dd>','gi');
       const tempRe=/<div\s+class="label">Water temperature<\/div>\s*<div\s+class="big">([^<]+)<\/div>/gi;
       const cells=[...pageHtml.matchAll(item.field==='temperature'?tempRe:tableRe)].map((match:any)=>match[1].trim());
       if(cells.length!==1 || cells[0]!==source.sourceClaimOriginalValue)
         throw Error('AQUA_T1_CURRENT_SOURCE_TABLE_FIELD_VALUE_CHANGED');
       const terms=readExactHtml(source.originalRightsArtifactPath).toString('utf8');
       const lineage=readExactHtml(source.originalLineageArtifactPath).toString('utf8');
       // Publisher statements may wrap a single licence claim across HTML tags.
       // Hash immutable raw bytes, but match the statement in normalized visible text.
       const termsVisible=terms.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
       if(hash(terms)!==source.originalRightsSha256
         || hash(lineage)!==source.originalLineageSha256
         || !/species table and the verdicts are shared under CC BY 4\.0/i.test(termsVisible)
         || !/credit TankmateChecker and link to the page/i.test(termsVisible)
         || !/fish illustrations were made for this site and belong to it/i.test(termsVisible)
         || !/FishBase/i.test(lineage)
         || !/CC BY-NC 4\.0/i.test(lineage)
         || !/Seriously Fish/i.test(lineage)
         || !/All rights reserved/i.test(lineage))
         throw Error('AQUA_T1_CURRENT_SOURCE_RIGHTS_OR_LINEAGE_CHANGED');
     } else {
     const proof=verifyAquaM2OriginalPublisherHtml({
       field: exactCardinalPh ? 'ph' : 'social_behavior',
       publisherUrl:source.originalPublisherUrl||'',
       originalPublisherSha256:source.originalPublisherSha256,
       scientificName:source.scientificName,
       originalPassage:source.originalPassage,
       originalPassageSha256:source.originalPassageSha256,
       termsUrl:source.licenseEvidenceUri,
       termsSha256:source.originalRightsSha256||'',
       lineageUrl:'https://tankmatechecker.com/how-we-check/',
       lineageSha256:source.originalLineageSha256||'',
     },{species:bytes,
       terms:readExactHtml(source.originalRightsArtifactPath),
       lineage:readExactHtml(source.originalLineageArtifactPath)});
     if(!proof.originalSourceTextVerified
        || !proof.publisherTableFieldWithinDeclaredCCBYLicense
        || proof.upstreamRightsVerified || proof.independentlyScientificallyApproved
        || proof.minimumGroupSizeApproved!==null || proof.positivePairAllowed)
       throw Error('AQUA_M2_NONCOMMERCIAL_HTML_SOURCE_ONLY_NOT_APPROVED');
     if (exactCardinalPh && (!proof.publisherTablePhRecordVerified
       || proof.publisherTablePhValue !== source.originalPassage
       || proof.sourceClaimRightsScope !== 'publisher_species_table_ph_only'))
       throw Error('AQUA_M2_NONCOMMERCIAL_CARDINAL_PH_TABLE_CLAIM_NOT_VERIFIED');
     }
   }else if(artifactPath.endsWith('.parquet')){
     if(bytes.subarray(0,4).toString('ascii')!=='PAR1'
        || bytes.subarray(-4).toString('ascii')!=='PAR1')
       throw Error('AQUA_M2_NONCOMMERCIAL_PARQUET_MAGIC_INVALID');
     // Binary Parquet row contents require an independent exact-record audit.
   }else{
     throw Error('AQUA_M2_NONCOMMERCIAL_SOURCE_FORMAT_UNSUPPORTED');
   }
 }

 return source;
};
if(groupedModelRun){
 const approvalPath=groupScopeArg||'evals/AQUA_T0_T1_ONE_GROUP_FOUR_FIELDS_ONESHOT_SCOPE_20261209.json';
 const t0Receipt=read('.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json');
 if(t0Receipt.validationEvidence!==approvalPath
  || !String(t0Receipt.changeScope).startsWith('T0_T1_')
  || !String(t0Receipt.nextExecution).startsWith('T1_EXECUTE'))
  throw Error('AQUA_T1_GROUPED_SCOPE_NOT_T0_AUTHORITY_SEALED');
 assert.ok(existsSync(approvalPath),'AQUA_T1_GROUPED_T0_SCOPE_MISSING'); const a=read(approvalPath);
 assert.ok(a.kind==='AQUA_T0_T1_ONE_GROUP_FOUR_FIELDS_ONESHOT_SCOPE_20261209'
 && a.owner==='T0' && a.provider==='ollama-local' && a.model===OLLAMA_MODEL
 && a.maxCalls===1 && a.maxFields===4 && a.retriesAllowed===false
 && a.fieldAuthorityApprovalsAllowed===0 && a.productionWritesAllowed===0
 && a.originalBatchSHA256===hash(readFileSync(batchFile))
 && a.originalProofSHA256===hash(readFileSync(sourceFile))
 && a.originalReviewerSHA256===hash(readFileSync('scripts/run-aqua-m2-independent-field-review.ts'))
 && a.ledgerSHA256Before===hash(readFileSync(ledgerFile))
 && ledgerFile==='evaluation/product/aqua-m2-independent-field-review-attempts.json'
 && batch.kind==='AQUA_T1_TANKMATE_33_ALL_132_SOURCE_PREFLIGHT_ONLY'
 && ready.length===132 && sourceRows.length===132 && typeof a.speciesId==='string'
 && Array.isArray(a.fields) && a.fields.length===4,
 'AQUA_T1_GROUPED_T0_ONESHOT_SCOPE_MISMATCH');
 const selected=ready.filter((item:any)=>item.speciesId===a.speciesId);
 if(selected.length!==4)throw Error('AQUA_T1_GROUPED_FOUR_FIELDS_REQUIRED');
 const pairs:any[]=[];
 for(const item of selected){
  const pin=a.fields.find((x:any)=>x.taskId===item.taskId);
  if(!pin||pin.field!==item.field||pin.scientificName!==item.scientificName
  ||pin.sourceId!==item.sourceId)throw Error('AQUA_T1_GROUPED_FIELD_SCOPE_MISMATCH');
  const source=await verifyOriginalReviewerInput(item);
  if(source.originalPublisherSha256!==a.originalPageSHA256
   ||source.originalPublisherUrl!==a.originalPageURL
   ||source.originalPassageSha256!==pin.originalPassageSHA256)
   throw Error('AQUA_T1_GROUPED_SOURCE_SHA_MISMATCH');
  if(attempts.entries.some((entry:any)=>entry.taskId===item.taskId||
   Array.isArray(entry.taskIds)&&entry.taskIds.includes(item.taskId)))
   throw Error('AQUA_T1_GROUPED_PREVIOUS_ATTEMPT_REPLAY_DENIED');
  pairs.push({item,source});
 }
 if(JSON.stringify(pairs.map(x=>x.item.field).sort())!==
 JSON.stringify(['adult_size','ph','tank_size','temperature']))
 throw Error('AQUA_T1_GROUPED_FIELD_COVERAGE_MISMATCH');
 const tags=await fetch(OLLAMA_BASE_URL+'/api/tags',{signal:AbortSignal.timeout(5000)});
 const tagJSON:any=await tags.json().catch(()=>null);
 if(!tags.ok||!tagJSON?.models?.some((x:any)=>x.name===OLLAMA_MODEL))
 throw Error('AQUA_T1_GROUPED_MODEL_NOT_AVAILABLE');
 const groupRequestId=hash(JSON.stringify(pairs.map(x=>[x.item.taskId,x.source.originalPassageSha256])));
 const receiptPath='evals/AQUA_T1_GROUPED_REVIEWER_CANARY_RECEIPTS_20261209/'+groupRequestId+'.json';
 if(existsSync(receiptPath)||attempts.entries.some((x:any)=>x.groupRequestId===groupRequestId))
 throw Error('AQUA_T1_GROUPED_ONE_SHOT_ALREADY_USED');
 const started:any[] = pairs.map(x=>({
  requestId:hash(groupRequestId+':'+x.item.taskId),groupRequestId,
  taskId:x.item.taskId,sourceId:x.item.sourceId,provider:'ollama-local',
  model:OLLAMA_MODEL,status:'REQUEST_DISPATCH_STARTED',retryAllowed:false,
  attempts:1,published:false,positivePairAllowed:false
 }));
 attempts.entries.push(...started);
 persist(ledgerFile,attempts); // permanent no-retry claim before any inference
 const system=`AQUA_M2_ORIGINAL_INDEPENDENT_REVIEWER_FOUR_FIELDS
 Separate ORIGINAL PUBLISHER SOURCE SUPPORT from FINAL INDEPENDENT SCIENTIFIC APPROVAL.
 The upstream verifier already checked this publisher page's bytes/SHA, canonical
 taxon JSON-LD association and four exact visible original source context spans.
 Judge exactSpecies as "publisher page/source claim is linked to the named species",
 NOT "an unrelated independent biological study proves the taxon".
 Judge sourceSupport as whether THIS publisher passage explicitly supports the
 field value and household context, NOT whether the Field Authority has
 independently established the value as scientifically authoritative.
 A source may be supported while science approval and publication stay FALSE.
 Check correct field, units, temperature or pH minimum AND maximum, and
 distinguish editorial aquarium guidance from breeding/wild data. Missing bounds,
 wrong taxon, conflict or ambiguous context must be partial/insufficient.
 A quoted numeric range does not need experimental uncertainty or error bars
 merely to confirm WHAT THE SOURCE SAYS. Never invent missing units or values.
 Review all FOUR taskIds independently; quote exact substrings from each own
 originalPassage; output JSON {"reviews":[four standard field-review records]}.
 Every canPublishField and canPublishPositivePair MUST be false.
 Never grant scientific Field Authority, stocking or a positive PairRule.`; const format={type:'object',properties:{reviews:{type:'array',
  items:aquaM2ReviewerResponseSchema}},required:['reviews'],additionalProperties:false};
 let raw:string|null=null,errorCode:string|null=null,results:any[]=[];
 try{
  const input={speciesId:a.speciesId,scientificName:pairs[0].item.scientificName,
   originalPageSHA256:a.originalPageSHA256,
   originalPublisherURL:a.originalPageURL,verifiedPublisherTaxonAssociation:true,
   fields:pairs.map(x=>({taskId:x.item.taskId,field:x.item.field,
    originalPassage:x.source.originalPassage,originalValue:x.source.sourceClaimOriginalValue}))};
  raw=await callAquaLocalOllama([{role:'system',content:system},
   {role:'user',content:JSON.stringify(input)}],AbortSignal.timeout(120000),format);
  persist(receiptPath,{groupRequestId,rawModelResponse:raw,
   status:'RAW_RECEIPT_PENDING_VALIDATION',scientificApproval:false,productionWrites:0});
  const response=JSON.parse(raw);
  if(!Array.isArray(response?.reviews)||response.reviews.length!==4
  ||Object.keys(response).length!==1)throw Error('AQUA_T1_GROUPED_INVALID_RESPONSE_LENGTH');
  const seen=new Set<string>();
  for(const row of response.reviews){
   const pair=pairs.find(x=>x.item.taskId===row.taskId);
   if(!pair||seen.has(row.taskId))throw Error('AQUA_T1_GROUPED_DUPLICATE_OR_UNKNOWN_TASK');
   seen.add(row.taskId);
   results.push({taskId:row.taskId,field:pair.item.field,
    originalPassageSHA256:pair.source.originalPassageSha256,
    verdict:validateAquaM2ReviewerSourceResponse(row,row.taskId,pair.source.originalPassage),
    canPublishField:false,scientificApproval:false});
  }
  if(seen.size!==4)throw Error('AQUA_T1_GROUPED_INCOMPLETE_RESPONSE');
 }catch(e){errorCode=e instanceof Error?e.message:'AQUA_T1_GROUPED_UNKNOWN_ERROR';}
 for(const entry of started){
  entry.status=errorCode?'REVIEW_RESULT_UNKNOWN_OR_INVALID_NO_RETRY'
   :'SOURCE_SCOPED_GROUP_REVIEWER_RECEIPT_ONLY';
  entry.errorCode=errorCode;entry.receiptPath=raw?receiptPath:null;
  entry.completedAt=new Date().toISOString();
 }
 if(raw)persist(receiptPath,{groupRequestId,rawModelResponse:raw,
  results,status:started[0].status,errorCode,scienceApprovals:0,
  canPublishField:false,canPublishPositivePair:false,productionWrites:0});
 persist(ledgerFile,attempts);
 console.log('AQUA_T1_GROUPED_REAL_REVIEWER_CANARY',JSON.stringify({
  realModelCalls:1,verifiedFieldReceipts:errorCode?0:results.length,errorCode,
  retryAllowed:false,scienceApprovals:0,productionWrites:0}));
 process.exit(0);
}

// Source-only candidate lane inside the ORIGINAL Reviewer. It cannot dispatch
// a model, populate the scientific Field Authority, or publish a PairRule.
// Candidate websites without record-specific rights remain UNVERIFIED, never
// disguised as licensed inputs to verifyOriginalReviewerInput().
if (arg('verify-source-only') === 'true') {
  if (!verifyOnly || dispatch || maxRequests !== 0 || ready.length !== 0 ||
      batch.useMode !== 'noncommercial') {
    throw Error('AQUA_M2_SOURCE_ONLY_MUST_BE_ZERO_DISPATCH_VERIFY_ONLY');
  }
  const candidates = batch.sourceOnlyCandidates;
  if (!Array.isArray(candidates) || candidates.length === 0 ||
      candidates.length !== sourceRows.length) {
    throw Error('AQUA_M2_SOURCE_ONLY_EXACT_ROW_COUNT_MISMATCH');
  }
  const sourceEvidence = read('evals/AQUA_T1_FOCUS9_EXACT_SOURCE_CLAIM_SHA_DIFF_20261206.json');
  if (sourceEvidence?.schema !== 'AQUA_T1_FOCUS9_EXISTING_SOURCE_CLAIM_AND_SHA_DIFFERENTIAL_V1' ||
      !Array.isArray(sourceEvidence.verifiedOriginalPublisherPages)) {
    throw Error('AQUA_M2_SOURCE_ONLY_PRIOR_VERIFIED_SCOPE_MISSING');
  }
  const seen = new Set<string>();
  const verifiedPages = new Set<string>();
  for (const item of candidates) {
    const source = sourceByTask.get(item.taskId) as any;
    if (!source || seen.has(item.taskId) || item.sourceId !== source.sourceId ||
        item.speciesId !== source.speciesId ||
        item.scientificName !== source.scientificName ||
        item.field !== source.field ||
        !['social_behavior','territoriality'].includes(item.field) ||
        item.stage !== 'source_only_rights_unverified' ||
        item.autoPromote !== false || item.mayDispatch !== false ||
        source.sourceOnly !== true ||
        source.sourceScope !== 'private_household_editorial_reference_only' ||
        source.originalPublisherFormat !== 'html' ||
        source.reuseMode !== 'noncommercial' ||
        source.license !== 'UNVERIFIED' || source.licenseVerified !== false ||
        source.identityVerified !== false ||
        source.fieldPurposeSupported !== false ||
        source.originalSourceTextVerified !== false ||
        source.publisherLicenseDeclarationPresent !== false ||
        source.upstreamRightsVerified !== false ||
        source.finalRightsSignoff !== false ||
        source.finalScienceSignoff !== false ||
        source.mayPublishField !== false ||
        source.mayPublishPositivePair !== false ||
        source.mayDispatch !== false) {
      throw Error('AQUA_M2_SOURCE_ONLY_SCOPE_OR_RIGHTS_NOT_VERIFIED');
    }
    seen.add(item.taskId);
    const prior = sourceEvidence.verifiedOriginalPublisherPages.find((entry:any) =>
      entry.speciesId === item.speciesId &&
      entry.url === source.originalPublisherUrl &&
      Array.isArray(entry.fieldKeys) && entry.fieldKeys.includes(item.field));
    if (!prior || prior.http !== 200 || prior.exactTaxon !== undefined &&
        ![item.scientificName,'Makunaima pittieri; listed synonym Moenkhausia pittieri'].includes(prior.exactTaxon) ||
        source.previousPublisherSha256 !== prior.sha256) {
      throw Error('AQUA_M2_SOURCE_ONLY_PRIOR_SCOPE_OR_TAXON_MISMATCH');
    }
    const expectedPath = '/Users/chuchu/Aqua-Recovery/2026-12-06-focus9-source-review/' +
      item.speciesId + '.html';
    if (source.originalPublisherArtifactPath !== expectedPath ||
        !existsSync(expectedPath) ||
        realpathSync(expectedPath) !== expectedPath) {
      throw Error('AQUA_M2_SOURCE_ONLY_PRIVATE_PUBLISHER_PATH_MISMATCH');
    }
    const meta = statSync(expectedPath);
    if (!meta.isFile() || meta.size < 1500 || meta.size > 1_200_000) {
      throw Error('AQUA_M2_SOURCE_ONLY_PRIVATE_SOURCE_SIZE_INVALID');
    }
    const bytes = readFileSync(expectedPath);
    if (!/^[a-f0-9]{64}$/.test(source.originalPublisherSha256 || '') ||
        hash(bytes) !== source.originalPublisherSha256) {
      throw Error('AQUA_M2_SOURCE_ONLY_ORIGINAL_SHA_MISMATCH');
    }
    if (typeof source.originalPassage !== 'string' ||
        source.originalPassage.length < 40 || source.originalPassage.length > 190 ||
        hash(source.originalPassage) !== source.originalPassageSha256) {
      throw Error('AQUA_M2_SOURCE_ONLY_PASSAGE_SHA_OR_LENGTH_MISMATCH');
    }
    const page = bytes.toString('utf8');
    if (!/<html\b/i.test(page) || !/<\/html>/i.test(page) ||
        !page.includes(item.scientificName) ||
        !page.includes(source.originalPassage)) {
      throw Error('AQUA_M2_SOURCE_ONLY_EXACT_TAXON_OR_PASSAGE_NOT_IN_ORIGINAL');
    }
    const phrase = source.originalPassage.toLowerCase();
    if (item.field === 'social_behavior' && !/(group|school|pair|individual|specimen)/.test(phrase) ||
        item.field === 'territoriality' && !/(territor|spar)/.test(phrase)) {
      throw Error('AQUA_M2_SOURCE_ONLY_FIELD_SEMANTICS_MISMATCH');
    }
    verifiedPages.add(item.speciesId);
  }
  console.log('AQUA_M2_ORIGINAL_REVIEWER_SOURCE_ONLY_INTAKE_PASS',
    JSON.stringify({ sourceOnlyCandidates: seen.size, originalPages:verifiedPages.size,
      exactTaxonAndPublisherPassagesVerified:seen.size, modelCalls:0,
      reviewerDispatchAllowed:false, licensingSigned:false,
      scienceApproved:false, fieldAuthorityWrites:0, pairRules:0, productionWrites:0 }));
  process.exit(0);
}
if(verifyOnly){
 if (tankmatePendingPreflight) {
  const taskIds = ready.map(item => item.taskId);
  assert.ok(taskIds.length === 132 && new Set(taskIds).size === taskIds.length
    && taskIds.every(id => typeof id === 'string' && id.length > 0),
    'AQUA_T1_TANKMATE_PENDING_REQUIRES_ORIGINAL_132_TASKS');

  // The one-way ledger also blocks started or failed requests from replay.
  const attemptedTaskIds = new Set<string>();
  for (const entry of attempts.entries) {
   assert.ok(entry?.taskIds === undefined || Array.isArray(entry.taskIds),
     'AQUA_T1_TANKMATE_PENDING_INVALID_ATTEMPT_TASK_IDS');
   const ids = [entry?.taskId, ...(entry?.taskIds ?? [])].filter(id => id !== undefined);
   assert.ok(ids.length > 0 && ids.every(id => typeof id === 'string' && id.length > 0),
     'AQUA_T1_TANKMATE_PENDING_INVALID_ATTEMPT_TASK_IDS');
   for (const id of ids) attemptedTaskIds.add(id);
  }
  const pending = ready.filter(item => !attemptedTaskIds.has(item.taskId));
  for (const item of pending) await verifyOriginalReviewerInput(item);
  console.log('AQUA_T1_TANKMATE_PENDING_SOURCE_PREFLIGHT_PASS', JSON.stringify({
   sourceFieldClaims: ready.length,
   pendingTaskIds: pending.map(item => item.taskId),
   skippedAttemptedTaskIds: taskIds.filter(id => attemptedTaskIds.has(id)),
   pendingFieldClaimsVerified: pending.length,
   modelCalls: 0, modelDispatchAllowed: false,
   scientificApprovals: 0, fieldAuthorityWrites: 0, productionWrites: 0,
  }));
  process.exit(0);
 }
 for(const item of ready) await verifyOriginalReviewerInput(item);
 if(groupByOriginalSource){
  const grouped = new Map<string, {speciesId:string; scientificName:string;
    originalPageSHA256:string; fields:Set<string>; taskIds:Set<string>}>();
  for(const item of ready){
   const source=sourceByTask.get(item.taskId) as any;
   const key=JSON.stringify([item.speciesId,source.scientificName,
     source.originalPublisherUrl,source.originalPublisherSha256]);
   let unit=grouped.get(key);
   if(!unit){
    unit={speciesId:item.speciesId,scientificName:item.scientificName,
      originalPageSHA256:source.originalPublisherSha256,
      fields:new Set<string>(),taskIds:new Set<string>()};
    grouped.set(key,unit);
   }
   if(unit.fields.has(item.field) || unit.taskIds.has(item.taskId) ||
      source.scientificName!==item.scientificName)
    throw Error('AQUA_T1_GROUPED_SOURCE_DUPLICATE_OR_TAXON_MISMATCH');
   unit.fields.add(item.field);
   unit.taskIds.add(item.taskId);
  }
  const expectedFields=['adult_size','ph','tank_size','temperature'];
  if(ready.length!==132 || sourceRows.length!==132 || grouped.size!==33 ||
    [...grouped.values()].some(unit => unit.fields.size!==4 ||
      JSON.stringify([...unit.fields].sort())!==JSON.stringify(expectedFields)))
    throw Error('AQUA_T1_GROUPED_SOURCE_INCOMPLETE_FIELD_SET');
  const priorTaskIds=new Set(attempts.entries.map((entry:any)=>entry.taskId));
  const groupsContainingPriorAttempts=[...grouped.values()].filter(unit =>
    [...unit.taskIds].some(id=>priorTaskIds.has(id))).length;
  const priorAttemptedFields=ready.filter(item=>priorTaskIds.has(item.taskId)).length;
  console.log('AQUA_T1_GROUPED_ORIGINAL_SOURCE_REVIEW_PRECHECK_PASS',JSON.stringify({
   species:33,originalSourcePageUnits:grouped.size,sourceFieldClaims:ready.length,
   independentFieldProvenanceRetained:true,
   sourceGroupsContainingPreviousAttempts:groupsContainingPriorAttempts,
   previouslyAttemptedFieldClaims:priorAttemptedFields,
   oneWayAttemptLedgerUnchanged:true,modelCalls:0,modelDispatchAllowed:false,
   scientificApprovals:0,fieldAuthorityWrites:0,productionWrites:0,
  }));
  process.exit(0);
 }

 console.log('AQUA_M2_INDEPENDENT_REVIEWER_SOURCE_PRECHECK_PASS',JSON.stringify({
  inputTasks:ready.length,originalPublisherFilesVerified:ready.length,
  parquetRecordContentsVerifiedByRunner:false,
  modelCalls:0,newFieldApprovals:0,PairRules:0,cloudWrites:0,
  scientificFinalSignoff:false,recordRightsFinalSignoff:false,
 }));
 process.exit(0);
}
let model:string;
if(provider==='ollama'){
 const tagsResponse=await fetch(OLLAMA_BASE_URL+'/api/tags',{signal:AbortSignal.timeout(5000)});
 const tags:any=await tagsResponse.json().catch(()=>null);
 if(!tagsResponse.ok||!Array.isArray(tags?.models)||!tags.models.some((row:any)=>row?.name===OLLAMA_MODEL))
  throw Error('AQUA_M2_LOCAL_OLLAMA_MODEL_NOT_AVAILABLE');
 model=OLLAMA_MODEL;
 console.log('AQUA_M2_LOCAL_REVIEWER_PROVIDER_PREFLIGHT_PASS',JSON.stringify({provider:'ollama-local',model,host:'127.0.0.1',automaticRetries:0}));
}else{
 process.loadEnvFile('.env.local');
 process.env.AQUA_G3_ANSWER_PROVIDER = 'modelscope';
 process.env.AQUA_G3_DOCUMENT_FIRST_CANARY = '1';
 process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY = '1';
 const config = getAquaModelScopeConfig();
 assert.ok(config.enabled && config.apiKey, 'AQUA_M2_INDEPENDENT_REVIEWER_MODEL_NOT_CONFIGURED');
 model=config.model;
}
let submitted = 0;
for (const item of ready) {
  if (submitted >= maxRequests) break;
  const source=await verifyOriginalReviewerInput(item);
  const requestId = hash(JSON.stringify({ taskId: item.taskId, sourceId: item.sourceId,
    originalPublisherSha256: source.originalPublisherSha256,
    originalPassageSha256: source.originalPassageSha256, field: item.field }));
  if (attempts.entries.some((entry: any) => entry.requestId === requestId)) {
    console.log('AQUA_M2_DUPLICATE_REVIEWER_REQUEST_BLOCKED', JSON.stringify({ taskId: item.taskId, requestId }));
    continue;
  }
  // Scalar water chemistry is NOT predator/prey evidence. Keep this in the
  // ORIGINAL independent Reviewer, with exactly the same source, licensing,
  // one-shot request ledger and publication-denied response contract.
  const scalarWaterField = ['gh','ph','temperature'].includes(item.field);
  const exactTop60SocialField = item.field === 'social_behavior' && ['sp_0470','sp_0473'].includes(item.speciesId);
  const system = scalarWaterField
    ? `AQUA_M2_INDEPENDENT_FIELD_SOURCE_REVIEW
You are independent from the source extractor. Review the ORIGINAL publisher
passage for a single water chemistry/temperature field only. The target catalog
scientificName and speciesId are lookup claims, NOT proof of exact taxon identity.
Check whether original publisher evidence verifiably links the scientific taxon
to the value, including any external species-to-stock join; unverified metadata
or numeric SpecCode alone must not be treated as independent taxon proof.
Check numeric minimum AND maximum, correct units, source reference, context
(reported environment, breeding, wild or long-term household husbandry),
missing bounds and contradictory sources. A missing lower bound is NEVER
permission to invent one or call the complete interval supported.
Predator/prey direction and prey life stage do not apply to scalar GH/pH.
For the existing response schema, relationSupported means source-verified
species-to-field association, not a prey relationship. lifeStageVerified is true
ONLY when the original passage explicitly supports a life stage; otherwise false.
Return partial/insufficient when a critical range, subject or context is unverified.
Quote an EXACT substring of the original passage as sourceVerbatimSpan.
No source review can grant a Field Authority fact, a positive PairRule or
stocking permission. Return JSON only:
{"taskId":"string","exactSpecies":boolean,"sourceSupport":"supported|partial|insufficient|contradicted","sourceVerbatimSpan":"exact substring","subjectSupported":boolean,"conditionSupported":boolean,"relationSupported":boolean,"outcomeSupported":boolean,"lifeStageVerified":boolean,"caveats":[string],"canPublishField":false,"canPublishPositivePair":false}.`
    : exactTop60SocialField ? `AQUA_M2_INDEPENDENT_HOUSEHOLD_SOCIAL_SOURCE_REVIEW
You are independent from the publisher and field extractor. Evaluate the
exact source passage for social_behavior (schooling, group companionship,
stress if solitary) of the exact scientific-name candidate only.
The publisher suggests 6+ in its editorial table; independent references
recommend roughly 8-10 for black neon tetra, ideally 10+ for Beckford
pencilfish and note intraspecific male sparring. Do not treat an editorial
group number as independently validated. Separate the supported schooling
tendency from an unverified numeric minimum. Report partial/insufficient
when quantitative stocking advice is uncorroborated. If the original passage
has no life-stage evidence, lifeStageVerified must be false.
relationSupported means source supports grouping; outcomeSupported means
source supports solitary stress, not prey harm or fish mortality.
Quote a substring of original passage EXACTLY. Output only the original
source-only response schema. Both canPublishField and
canPublishPositivePair must be false; never approve Catalog Field Authority.
Return JSON with taskId, exactSpecies, sourceSupport, sourceVerbatimSpan,
subjectSupported, conditionSupported, relationSupported, outcomeSupported,
lifeStageVerified, caveats, canPublishField:false,
canPublishPositivePair:false.`
    : `AQUA_M2_INDEPENDENT_FIELD_SOURCE_REVIEW
You are independent from the deterministic source extractor. Check ONLY the
given original publisher passage. Validate exact scientific subject, condition,
life stage, predator/prey direction, magnitude and negative counterexamples.
Do not infer anything from a title, bibliography, dataset label or missing
predator records. A review of a source is NOT a permission to stock fish or
an approval of a positive PairRule. Return JSON only:
{"taskId":"string","exactSpecies":boolean,"sourceSupport":"supported|partial|insufficient|contradicted","sourceVerbatimSpan":"exact substring","subjectSupported":boolean,"conditionSupported":boolean,"relationSupported":boolean,"outcomeSupported":boolean,"lifeStageVerified":boolean,"caveats":[string],"canPublishField":false,"canPublishPositivePair":false}.`;
  const prompt = JSON.stringify({ taskId: item.taskId, speciesId: item.speciesId,
    scientificName: item.scientificName, scientificNameIsCatalogLookupOnly: true,
    field: item.field, publisher: source.publisher, originalSourceSha256: source.originalPublisherSha256,
    originalPassageSha256: source.originalPassageSha256, originalText: source.originalPassage,
    mustPreserve: item.reasons });
  const receiptPath = outputDir + '/' + requestId + '.json';
  const attempt: any = { requestId, taskId:item.taskId, sourceId:item.sourceId,
    provider:provider==='ollama'?'ollama-local':'modelscope', model, status:'REQUEST_DISPATCH_STARTED', retryAllowed:false,
    reviewerIndependentFromSourceExtraction:true, published:false,
    positivePairAllowed:false, attempts:1 };
  attempts.entries.push(attempt);
  persist(ledgerFile, attempts); // durable, fail closed before a possibly paid call
  let raw: string | null = null;
  let result: any = null;
  let errorCode: string | null = null;
  try {
    const messages:ReviewerMessage[]=[{ role:'system', content:system },{ role:'user', content:prompt }];
    raw = provider==='ollama'
      ? await callAquaLocalOllama(messages,AbortSignal.timeout(120_000))
      : await callAquaModelScope(messages,AbortSignal.timeout(57_000),{allowTransportRetry:false});
    persist(receiptPath, { requestId, provider:provider==='ollama'?'ollama-local':'modelscope', model, rawModelResponse:raw, status:'RAW_RECEIPT_PENDING_FIELD_REVIEW',
      sourceSha256:source.originalPublisherSha256, scientificAuthorityGranted:false,
      positivePairAllowed:false, productionWrites:0 });
    const parsed = validateAquaM2ReviewerSourceResponse(
      JSON.parse(raw),item.taskId,source.originalPassage);
    result = { verdict:parsed, originalPassageSha256:source.originalPassageSha256,
      interpretationOnly:true, scienceFinalSignoff:false, fieldAuthorityApproval:false,
      canPublishField:false, canPublishPositivePair:false };
  } catch (error) {
    errorCode = error instanceof Error ? error.message : 'REVIEWER_UNKNOWN_ERROR';
  }
  attempt.status = errorCode ? 'REVIEW_RESULT_UNKNOWN_OR_INVALID_NO_RETRY' : 'SOURCE_SCOPED_REVIEWER_RECEIPT_ONLY';
  attempt.receiptPath = raw ? receiptPath : null;
  attempt.completedAt = new Date().toISOString();
  attempt.errorCode = errorCode;
  if (raw) persist(receiptPath, { requestId, provider:provider==='ollama'?'ollama-local':'modelscope', model, rawModelResponse:raw,
    sourceSha256:source.originalPublisherSha256, result,
    status:attempt.status, scientificAuthorityGranted:false,
    positivePairAllowed:false, productionWrites:0 });
  persist(ledgerFile, attempts);
  submitted++;
  if(errorCode){
    console.log('AQUA_M2_REVIEWER_STOP_AFTER_UNKNOWN_OR_INVALID',JSON.stringify({taskId:item.taskId,nextTaskDispatched:false,retryAllowed:false}));
    break;
  }
}
console.log('AQUA_M2_INDEPENDENT_FIELD_REVIEW_BATCH', JSON.stringify({
  realCalls:submitted, reviewedFieldApprovals:0, positivePairPermits:0,
  automaticRetries:0, ledgerFile }));
