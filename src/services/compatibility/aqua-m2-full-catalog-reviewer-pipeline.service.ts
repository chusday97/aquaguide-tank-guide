import { createHash } from 'node:crypto';

export type M2ReviewLane =
  'SOURCE_DISCOVERY' | 'EXISTING_UNKNOWN_REVIEW' | 'DRAFT_SCOPE_REVIEW'
  | 'ORIGINAL_EVIDENCE_HOLD' | 'COMMERCIAL_RIGHTS_HOLD'
  | 'REVIEWER_ALREADY_ATTEMPTED' | 'READY_FOR_EXISTING_REVIEWER';

export type M2OriginalPassage = {
  speciesId: string;
  scientificName: string;
  field: string;
  sourceId: string;
  license: string;
  licenseEvidenceUri: string;
  publisher: string;
  reuseMode: 'commercial';
  identityVerified: boolean;
  licenseVerified: boolean;
  upstreamRightsVerified: boolean;
  fieldPurposeSupported: boolean;
  reviewerFromDifferentProvider: boolean;
  originalPublisherSha256: string;
  originalPublisherArtifactPath: string;
  /** Omitted for legacy verified PDFs; HTML must be explicitly declared. */
  originalPublisherFormat?: 'pdf' | 'html';
  originalRightsArtifactPath?: string;
  originalRightsSha256?: string;
  originalLineageArtifactPath?: string;
  originalLineageSha256?: string;
  originalPublisherUrl?: string;
  originalArtifactSha256Verified: boolean;
  originalPassage: string;
  originalPassageSha256: string;
  originalPassagePage: number;
  originalLicensePage: number;
  originalSourceTextVerified: boolean;
  publisherLicenseDeclarationPresent: boolean;
  /** Publisher CC licence proven, but not final Field Authority/right-of-use signoff. */
  finalRightsSignoff: false;
  finalScienceSignoff: false;
  sourceScope: 'research_observation' | 'household_husbandry' | 'field_reference';
};

type M2Full = {
  kind: string;
  summary: {fish:number;coreFieldSlots:number;directGapSlots:number};
  sourceInputSHA256: Record<string,string>;
  originalReviewerFieldCandidates: Array<{
    speciesId:string;scientificName:string;field:string;
    lane:'no_review'|'reviewed_unknown'|'draft';
    originalCitations:string[];sourceLinks:Array<{
      id:string;url:string;licenseClaim:string|null;mayPublish:boolean
    }>;reasonCode:string;nextStep:string;originalReviewNotes:string[];
  }>;
};
type Attempts = {entries:Array<{requestId?:string;taskId?:string;sourceId?:string}>};
type OriginalReviewer = {items:Array<{id:string;catalogObjects:Array<{speciesId:string}>;
  fieldCandidates:Array<{field:string;sourceIds:string[]}>}>};
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const HEX=/^[a-f0-9]{64}$/;
const OPEN=new Set(['CC0-1.0','CC-BY-4.0','CC-BY-3.0','PUBLIC-DOMAIN']);
const safeHttps=(u:string)=>typeof u==='string'&&/^https:\/\/[^\s]+$/.test(u);
const fullKey=(r:{speciesId:string;field:string})=>r.speciesId+'/'+r.field;
const scopeRisk=(field:string)=>['predation','territoriality','social_behavior','tank_size']
  .includes(field)?'HIGH_INDIVIDUAL_FIELD_REVIEW':'MEDIUM_BATCH_REVIEW';

export const buildAquaM2FullExistingReviewerPipeline=(
  full:M2Full, originals:M2OriginalPassage[], attempts:Attempts, originalQueue:OriginalReviewer,
)=> {
  if(full.kind!=='AQUA_M2_FULL_308_CATALOG_95_FIELD_BATCH_PREVIEW'||
    full.summary.fish!==308||full.summary.coreFieldSlots!==2464||
    full.summary.directGapSlots!==95||full.originalReviewerFieldCandidates.length!==95)
    throw Error('FULL_CATALOG_SOURCE_DIFF_NOT_CURRENT_OR_INVALID');
  if(!Array.isArray(originals)||!Array.isArray(attempts.entries)||
    !Array.isArray(originalQueue.items))throw Error('REVIEW_INPUT_CONTRACT_INVALID');
  const sources=new Map<string,M2OriginalPassage>();
  for(const source of originals){
    const key=source.speciesId+'/'+source.field+'/'+source.sourceId;
    if(sources.has(key))throw Error('DUPLICATE_ORIGINAL_SOURCE_PASSAGE:'+key);
    sources.set(key,source);
  }
  const originalTaskByKey=new Map<string,string>();
  for(const item of originalQueue.items){
    for(const sp of item.catalogObjects)for(const field of item.fieldCandidates){
      const key=sp.speciesId+'/'+field.field;
      if(originalTaskByKey.has(key))throw Error('ORIGINAL_REVIEWER_DUPLICATE_TASK:'+key);
      originalTaskByKey.set(key,item.id);
    }
  }
  const keys=new Set<string>();
  const entries:Array<{
    fieldKey:string; speciesId:string;scientificName:string;field:string;lane:M2ReviewLane;
    fieldReviewLane:'no_review'|'reviewed_unknown'|'draft';
    parentReviewerTaskId:string|null; sourceCount:number;eligibleSourceCount:number;
    sources:Array<{sourceId:string;licenseClaim:string|null;status:M2ReviewLane;
      reasons:string[];reusedReviewerRequestId:string|null;taskId:string|null}>;
    reasons:string[];nextStep:string;risk:string;mayApprove:false;mayCreatePairRule:false;
  }>=[];
  const ready:Array<{
    taskId:string;speciesId:string;scientificName:string;field:string;sourceId:string;
    stage:'ready_for_independent_review';parentReviewerTaskId:string|null;
    reasons:string[];autoPromote:false;positivePairAllowed:false;
  }>=[];
  const verifiedForExistingRunner:any[]=[];
  for(const field of full.originalReviewerFieldCandidates){
    const key=fullKey(field);
    if(keys.has(key))throw Error('DUPLICATE_CATALOG_FIELD:'+key);
    keys.add(key);
    const originalCitations=new Set(field.originalCitations);
    if(field.sourceLinks.some(s=>!originalCitations.has(s.id)||s.mayPublish))
      throw Error('CATALOG_CITATION_OR_APPROVAL_SPOOF:'+key);
    const parentTask=originalTaskByKey.get(key)||null;
    const statuses:Array<{sourceId:string;licenseClaim:string|null;status:M2ReviewLane;reasons:string[];
      reusedReviewerRequestId:string|null;taskId:string|null}>=[];
    if(field.sourceLinks.length===0){
      entries.push({
        fieldKey:key,speciesId:field.speciesId,scientificName:field.scientificName,field:field.field,
        fieldReviewLane:field.lane,
        lane:field.lane==='no_review'?'SOURCE_DISCOVERY':
          field.lane==='reviewed_unknown'?'EXISTING_UNKNOWN_REVIEW':'DRAFT_SCOPE_REVIEW',
        parentReviewerTaskId:parentTask,sourceCount:0,eligibleSourceCount:0,
        sources:[],reasons:[field.lane==='no_review'?'NO_EXACT_REVIEW_SOURCE':
          'NO_STRUCTURED_SOURCE_LINK_FOR_ORIGINAL_REVIEW'],
        nextStep:field.nextStep,risk:scopeRisk(field.field),mayApprove:false,mayCreatePairRule:false,
      });
      continue;
    }
    for(const link of field.sourceLinks){
      const input=sources.get(key+'/'+link.id);
      const reasons:string[]=[];
      const id=link.id;
      if(!input)reasons.push('ORIGINAL_VERIFIED_FIELD_PASSAGE_MISSING');
      else{
        if(input.speciesId!==field.speciesId||input.scientificName!==field.scientificName||
          input.field!==field.field||input.sourceId!==id)
          reasons.push('EXACT_SPECIES_FIELD_CITATION_MISMATCH');
        if(input.reuseMode!=='commercial'||!OPEN.has(input.license)||
          input.licenseVerified!==true||input.upstreamRightsVerified!==true||
          !safeHttps(input.licenseEvidenceUri)||!link.licenseClaim)
          reasons.push('COMMERCIAL_SOURCE_RECORD_RIGHTS_UNVERIFIED');
        if(input.identityVerified!==true||input.fieldPurposeSupported!==true||
          input.reviewerFromDifferentProvider!==true||
          !['research_observation','household_husbandry','field_reference'].includes(input.sourceScope))
          reasons.push('EXACT_SCIENTIFIC_FIELD_PURPOSE_UNVERIFIED');
        if(input.originalArtifactSha256Verified!==true||input.originalSourceTextVerified!==true||
          input.publisherLicenseDeclarationPresent!==true||input.finalRightsSignoff!==false||
          input.finalScienceSignoff!==false||
          (input.originalPublisherFormat==='html'
            ? (input.originalPassagePage!==0||input.originalLicensePage!==0||
               !input.originalPublisherUrl?.startsWith('https://tankmatechecker.com/fish/')||
               !input.originalRightsArtifactPath||!HEX.test(input.originalRightsSha256||'')||
               !input.originalLineageArtifactPath||!HEX.test(input.originalLineageSha256||'')||
               input.sourceScope!=='household_husbandry')
            : (input.originalPublisherFormat!==undefined&&input.originalPublisherFormat!=='pdf'||
               !Number.isInteger(input.originalPassagePage)||input.originalPassagePage<1||
               (input.sourceId==='m2-naturalis-beaufortia-1957-beckfordi-aripirangensis-territoriality'
                 ? (input.sourceScope!=='research_observation'||
                    input.originalLicensePage!==0||
                    input.licenseEvidenceUri!=='https://repository.naturalis.nl/pub/504704'||
                    input.originalPublisherUrl!=='https://repository.naturalis.nl/pub/504704/BEAU1957006075001.pdf'||
                    !input.originalRightsArtifactPath||
                    !HEX.test(input.originalRightsSha256||''))
                 : (!Number.isInteger(input.originalLicensePage)||input.originalLicensePage<1))))||
          !HEX.test(input.originalPublisherSha256)||
          typeof input.originalPassage!=='string'||input.originalPassage.length<40||
          hash(input.originalPassage)!==input.originalPassageSha256)
          reasons.push('ORIGINAL_PUBLISHER_BYTES_AND_PASSAGE_UNVERIFIED');
        if(!input.publisher||input.publisher.length<3) reasons.push('MISSING_PUBLISHER');
        if(field.field==='social_behavior'&&input.sourceScope==='research_observation'&&
          /minimumGroupSize\s*[:=]\s*[1-9]/.test(input.originalPassage))
          reasons.push('EXPERIMENT_GROUP_NUMBER_CANNOT_DEFINE_HUSBANDRY_MINIMUM');
      }
      // Do not let review of a wild-study observation become a stocking authorization.
      const scienceScopeClaim=field.field==='social_behavior' && input?.sourceScope==='research_observation'
        ? 'RESEARCH_OBSERVATION_ONLY_NO_HUSBANDRY_MINIMUM' : 'NO_AUTOMATIC_HUSBANDRY_RULE';
      const originalSha=input?.originalPublisherSha256||'SOURCE_MISSING';
      const passageSha=input?.originalPassageSha256||'SOURCE_MISSING';
      const taskId='aqua-m2-existing-review:'+hash(key+'|'+id+'|'+originalSha).slice(0,20);
      const requestId=hash(JSON.stringify({
        taskId,sourceId:id,originalPublisherSha256:originalSha,
        originalPassageSha256:passageSha,field:field.field,
      }));
      const already=attempts.entries.some(a=>a.requestId===requestId);
      if(already)reasons.push('EXISTING_REVIEWER_LEDGER_ALREADY_ATTEMPTED_NO_RETRY');
      const status:M2ReviewLane=already?'REVIEWER_ALREADY_ATTEMPTED':
        reasons.some(x=>x.includes('RIGHTS'))?'COMMERCIAL_RIGHTS_HOLD':
        reasons.length?'ORIGINAL_EVIDENCE_HOLD':'READY_FOR_EXISTING_REVIEWER';
      statuses.push({sourceId:id,licenseClaim:link.licenseClaim,status,reasons,
        taskId:status==='READY_FOR_EXISTING_REVIEWER'?taskId:null,
        reusedReviewerRequestId:already?requestId:null});
      if(status==='READY_FOR_EXISTING_REVIEWER'&&input){
        ready.push({taskId,sourceId:id,speciesId:field.speciesId,
          scientificName:field.scientificName,field:field.field,
          stage:'ready_for_independent_review',
          parentReviewerTaskId:parentTask,
          reasons:[field.reasonCode,scienceScopeClaim],
          autoPromote:false,positivePairAllowed:false});
        verifiedForExistingRunner.push({
          taskId,sourceId:id,speciesId:field.speciesId,field:field.field,
          publisher:input.publisher,
          scientificName:input.scientificName,
          sourceScope:input.sourceScope,
          originalPublisherArtifactPath:input.originalPublisherArtifactPath,
          originalPublisherFormat:input.originalPublisherFormat||'pdf',
          originalRightsArtifactPath:input.originalRightsArtifactPath,
          originalRightsSha256:input.originalRightsSha256,
          originalLineageArtifactPath:input.originalLineageArtifactPath,
          originalLineageSha256:input.originalLineageSha256,
          originalPublisherUrl:input.originalPublisherUrl,
          originalPassagePage:input.originalPassagePage,
          originalLicensePage:input.originalLicensePage,
          originalSourceTextVerified:true,
          publisherLicenseDeclarationPresent:true,
          finalRightsSignoff:false,finalScienceSignoff:false,
          originalPublisherSha256:input.originalPublisherSha256,
          originalPassage:input.originalPassage,originalPassageSha256:input.originalPassageSha256,
          reuseMode:'commercial',license:input.license,
          licenseEvidenceUri:input.licenseEvidenceUri,
          licenseVerified:true,upstreamRightsVerified:true,identityVerified:true,
          fieldPurposeSupported:true,reviewerFromDifferentProvider:true,
        });
      }
    }
    const lane:M2ReviewLane=statusFrom(statuses);
    entries.push({fieldKey:key,speciesId:field.speciesId,
      scientificName:field.scientificName,field:field.field,lane,fieldReviewLane:field.lane,
      parentReviewerTaskId:parentTask,
      sourceCount:statuses.length,eligibleSourceCount:statuses.filter(x=>x.status==='READY_FOR_EXISTING_REVIEWER').length,
      sources:statuses,reasons:[field.reasonCode],nextStep:field.nextStep,
      risk:scopeRisk(field.field),mayApprove:false,mayCreatePairRule:false});
  }
  if(entries.length!==95||keys.size!==95)throw Error('FULL_CATALOG_DIRECT_SLOT_ROUTING_COUNT_DRIFT');
  if(ready.length!==verifiedForExistingRunner.length)throw Error('REVIEWER_SOURCE_PASSSAGE_PARITY_FAILED');
  const stageCounts=Object.fromEntries(
    ['SOURCE_DISCOVERY','EXISTING_UNKNOWN_REVIEW','DRAFT_SCOPE_REVIEW','ORIGINAL_EVIDENCE_HOLD',
      'COMMERCIAL_RIGHTS_HOLD','REVIEWER_ALREADY_ATTEMPTED','READY_FOR_EXISTING_REVIEWER']
    .map(lane=>[lane,entries.filter(e=>e.lane===lane).length])
  );
  return {
    schemaVersion:1,kind:'AQUA_M2_FULL_308_TO_EXISTING_REVIEWER_ROUTER',
    totalFish:308,coreFieldSlots:2464,uniqueDirectFields:95,
    entries,stageCounts,
    parentReviewerTasksPreserved:[...new Set(entries.map(e=>e.parentReviewerTaskId).filter(Boolean))],
    independentReviewerWork:ready,
    originalVerifiedPassagesForExistingRunner:verifiedForExistingRunner,
    reviewerBatch:{
      useMode:'commercial',writesRuntime:false,writesCatalogAuthority:false,newlyApprovedFields:0,
      independentReviewerWork:ready,
      sourceSnapshotHash:hash(JSON.stringify(full.sourceInputSHA256)),
      reviewerPreflightOnly:true,positivePairAllowed:false,
    },
    scienceSignoffs:0,recordRightsFinalApprovals:0,newApprovedFacts:0,
    pairRulesWritten:0,productionWrites:0,modelCalls:0,
  };
};
const statusFrom=(statuses:Array<{status:M2ReviewLane}>):M2ReviewLane=>{
  if(statuses.some(x=>x.status==='READY_FOR_EXISTING_REVIEWER'))return 'READY_FOR_EXISTING_REVIEWER';
  if(statuses.every(x=>x.status==='REVIEWER_ALREADY_ATTEMPTED'))return 'REVIEWER_ALREADY_ATTEMPTED';
  if(statuses.some(x=>x.status==='COMMERCIAL_RIGHTS_HOLD'))return 'COMMERCIAL_RIGHTS_HOLD';
  return 'ORIGINAL_EVIDENCE_HOLD';
};
