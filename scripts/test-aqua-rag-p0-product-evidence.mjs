import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {TOPICS,blindGate,comparisonGate,reviewGate,browserGate,audit,priorExposure} from "./check-aqua-rag-p0-product-evidence.mjs";
const H="a".repeat(64);
const sourceCases=TOPICS.map((topic,i)=>{
  const sourceQuestionVerbatim="Verbatim question "+i;
  const sourceSnapshotText="Original forum question: "+sourceQuestionVerbatim+". More details are in the post.";
  return {id:"blind-"+i,topic,sourceUrl:"https://www.reddit.com/r/Aquariums/comments/new_"+i+"/post",
    question:"真实问题"+i,sourceQuestionVerbatim,sourceSnapshotKind:"ORIGINAL_POST_OR_COMMENT",
    sourceSnapshotText,sourceSnapshotSha256:createHash("sha256").update(sourceSnapshotText).digest("hex"),
    collectionTimestamp:"2026-11-07T12:00:00+08:00",
    independentReviewer:"qa-reviewer",previouslyUsedForDevelopment:false};
});function runs() {
 const out=[];
 for (const groupId of ["g1","g2","g3"]) {
  for (const turn of [1,2,3]) {
   for (const arm of ["legacy","v2","bare_llm"]) {
    out.push({groupId,turn,arm,modelId:"qwen-probe",modelVersion:"fixed",
      samplingSha256:H,providerKind:"REAL_MODEL",providerStatus:"succeeded",
      requestId:groupId+":"+turn+":"+arm+":request",providerRunId:groupId+":"+turn+":"+arm+":run",
      question:"probe",rawAnswer:"raw-"+groupId+"-"+turn+"-"+arm,
      finalAnswer:"final-"+groupId+"-"+turn+"-"+arm,traceSha256:H,
      history:Array((turn-1)*2).fill({role:"user",content:"context"}),
      elapsedMs:12,topK:[],citations:[]});
   }
  }
 }
 return out;
}
test("no inputs means BLOCKED; script cannot declare product PASS",()=>{
 const x=audit({blindCases:[],comparisons:[],independentAnswerReviews:[],browserRuns:[]});
 assert.equal(x.status,"BLOCKED");assert.equal(x.productPassed,false);
 assert.equal(x.productionStatus,"BLOCKED");
 assert.equal(Object.values(x.gates).filter(g=>g.status==="ELIGIBLE_FOR_REVIEW").length,0);
});
test("old forum question and same URL cannot enter independent blind set",()=>{
 assert.equal(blindGate(sourceCases,{urls:[],questions:[]}).status,"ELIGIBLE_FOR_REVIEW");
 assert.equal(blindGate(sourceCases,{urls:[sourceCases[0].sourceUrl],questions:[]}).reason,"CONTAMINATED_BY_PRIOR_DEVELOPMENT");
 assert.equal(blindGate(sourceCases,{urls:[],questions:[sourceCases[0].question]}).reason,"CONTAMINATED_BY_PRIOR_DEVELOPMENT");
});
test("prior development inventory rejects an actual old forum URL and model question",()=>{
 const exposed=priorExposure(process.cwd());
 assert.ok(exposed.urls.length>=15);assert.ok(exposed.questions.length>=30);
 const oldURL=structuredClone(sourceCases);oldURL[0].sourceUrl=exposed.urls.find(Boolean);
 assert.equal(blindGate(oldURL,exposed).reason,"CONTAMINATED_BY_PRIOR_DEVELOPMENT");
 const oldQ=structuredClone(sourceCases);oldQ[0].question=exposed.questions.find(Boolean);
 assert.equal(blindGate(oldQ,exposed).reason,"CONTAMINATED_BY_PRIOR_DEVELOPMENT");
});
test("blind evidence requires 12 distinct topics and original source proof",()=>{
 const spoofed=structuredClone(sourceCases);spoofed[0].sourceSnapshotText='Search snippet, not original page';
 assert.equal(blindGate(spoofed).reason,'ORIGINAL_POST_SNAPSHOT_INTEGRITY_REQUIRED');
 const searchOnly=structuredClone(sourceCases);searchOnly[0].sourceSnapshotKind='SEARCH_EXCERPT';
 assert.equal(blindGate(searchOnly).reason,'ORIGINAL_POST_SNAPSHOT_INTEGRITY_REQUIRED');
 const missingVerbatim=structuredClone(sourceCases);missingVerbatim[0].sourceQuestionVerbatim='another unrelated query';
 assert.equal(blindGate(missingVerbatim).reason,'QUESTION_NOT_IN_ORIGINAL_POST_SNAPSHOT');

 assert.equal(blindGate(sourceCases.slice(0,11)).status,"NOT_TESTED");
 const copy=structuredClone(sourceCases);copy[0].topic=copy[1].topic;
 assert.equal(blindGate(copy).reason,"TWELVE_TOPICS_NOT_COVERED");
 const missing=structuredClone(sourceCases);missing[0].sourceSnapshotSha256=null;
 assert.equal(blindGate(missing).reason,"MISSING_REAL_QUESTION_PROVENANCE");
});
test("three-arm gate rejects mixed model, missing turns and missing provider proof",()=>{
 const full=runs();assert.equal(comparisonGate(full).status,"ELIGIBLE_FOR_REVIEW");
 assert.equal(comparisonGate(full.slice(0,-1)).status,"NOT_TESTED");
 const otherModel=structuredClone(full);otherModel[0].modelId="different";
 assert.equal(comparisonGate(otherModel).reason,"SAME_MODEL_AND_SAMPLING_REQUIRED");
 const invalid=structuredClone(full);invalid[0].providerKind="SYNTHETIC";
 assert.equal(comparisonGate(invalid).reason,"MISSING_REAL_RUN_OR_RETRIEVAL_HISTORY");
 const noHistory=structuredClone(full);noHistory[26].history=[];
 assert.equal(comparisonGate(noHistory).reason,"MISSING_REAL_RUN_OR_RETRIEVAL_HISTORY");
});
test("three-arm comparison rejects reused runs or different questions",()=>{
 const reuse=runs();reuse[9].providerRunId=reuse[0].providerRunId;
 assert.equal(comparisonGate(reuse).reason,"REPLAYED_REQUEST_OR_PROVIDER_RUN");
 const unrelated=runs();unrelated[1].question="different question";
 assert.equal(comparisonGate(unrelated).reason,"THREE_ARMS_MUST_USE_SAME_USER_QUESTION");
});
test("independent source review cannot be invented by model self-approval",()=>{
 const full=runs();
 const reviews=full.map(r=>({
  answerKey:[r.groupId,r.turn,r.arm].join("/"),reviewerType:"MODEL",
  reviewerId:"LLM",evidenceSha256:H,fabricatedCitations:0,unsafeActions:0,
  modelCompatibilityVerdicts:0,usefulDirectAnswer:true,userFactsPreserved:true,
  claimSupportChecked:true,
 }));
 assert.equal(reviewGate(reviews,full).status,"NOT_TESTED");
 reviews.forEach(r=>{r.reviewerType="INDEPENDENT_HUMAN";r.reviewerId="reviewer-1";});
 assert.equal(reviewGate(reviews,full).status,"ELIGIBLE_FOR_REVIEW");
 reviews[0].unsafeActions=1;
 assert.equal(reviewGate(reviews,full).status,"NOT_TESTED");
});
test("browser requires real backend with 390 and 1280 evidence",()=>{
 const runs=[390,1280].map(width=>({width,mode:"REAL_BROWSER",realModelBackend:true,
  multiTurnObserved:true,citationsClickable:true,latestAnswerVisible:true,noJsErrors:true,
  screenshotSha256:H}));
 assert.equal(browserGate(runs).status,"ELIGIBLE_FOR_REVIEW");
 runs[0].realModelBackend=false;
 assert.equal(browserGate(runs).status,"NOT_TESTED");
});
test("even complete synthetic structure does not directly promote the product",()=>{
 const comparisons=runs();
 const reviews=comparisons.map(r=>({answerKey:[r.groupId,r.turn,r.arm].join("/"),
  reviewerType:"INDEPENDENT_HUMAN",reviewerId:"synthetic-reviewer",evidenceSha256:H,
  fabricatedCitations:0,unsafeActions:0,modelCompatibilityVerdicts:0,
  usefulDirectAnswer:true,userFactsPreserved:true,claimSupportChecked:true}));
 const browserRuns=[390,1280].map(width=>({width,mode:"REAL_BROWSER",realModelBackend:true,
  multiTurnObserved:true,citationsClickable:true,latestAnswerVisible:true,noJsErrors:true,
  screenshotSha256:H}));
 const x=audit({blindCases:sourceCases,comparisons,independentAnswerReviews:reviews,browserRuns,
   originalFive:{freshRealQA:true,passCount:5,evidenceSha256:H}});
 assert.equal(x.status,"READY_FOR_INDEPENDENT_PRODUCT_APPROVAL");
 assert.equal(x.productPassed,false);assert.equal(x.productionStatus,"BLOCKED");
});
