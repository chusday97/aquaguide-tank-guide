#!/usr/bin/env node
/** Offline evidence gate for Aqua RAG M0. Never calls network/models or declares product PASS. */
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
export const TOPICS = ["new_tank","cloudy_water","sleep","breeding","algae","plants","filter",
"power_outage","stocking","medication","temperature","invertebrates"];
const ARMS = ["legacy","v2","bare_llm"];
const text = x => typeof x==="string" && x.trim().length>0;
const norm = x => typeof x==="string" ? x.trim().replace(/\/$/,"").toLowerCase() : "";
const sha = x => typeof x==="string" && /^[0-9a-f]{64}$/i.test(x);
const unique = xs => new Set(xs).size===xs.length;
const result = (ok,n,why) => ({status:ok?"ELIGIBLE_FOR_REVIEW":"NOT_TESTED",count:n,
  ...(!ok?{reason:why}:{})});
export function blindGate(cases,known={urls:[],questions:[]}) {
  if (!Array.isArray(cases) || cases.length!==12) return result(false,cases?.length||0,"EXACTLY_12_REAL_CASES_REQUIRED");
  const urls=new Set(known.urls.map(norm)), questions=new Set(known.questions.map(norm));
  if (!unique(cases.map(c=>c.topic)) || !TOPICS.every(t=>cases.some(c=>c.topic===t))) return result(false,0,"TWELVE_TOPICS_NOT_COVERED");
  if (!unique(cases.map(c=>c.id)) || !unique(cases.map(c=>norm(c.question)))) return result(false,0,"DUPLICATE_CASE");
  for (const c of cases) {
    if (!text(c.id) || !text(c.question) || !text(c.sourceQuestionVerbatim) ||
        !text(c.sourceUrl) || !/^https:\/\/[^/]+\//.test(c.sourceUrl) ||
        !sha(c.sourceSnapshotSha256) || !text(c.collectionTimestamp) ||
        !text(c.independentReviewer) || c.previouslyUsedForDevelopment!==false)
      return result(false,0,"MISSING_REAL_QUESTION_PROVENANCE");
    // A 64-character placeholder hash or a search-engine summary is not an
    // original forum question snapshot. Verify bytes and verbatim presence.
    // This still only establishes structural eligibility, NOT authenticity,
    // independent professional review, or product acceptance.
    if (c.sourceSnapshotKind!=="ORIGINAL_POST_OR_COMMENT" ||
        !text(c.sourceSnapshotText) || c.sourceSnapshotText.length>20_000 ||
        createHash("sha256").update(c.sourceSnapshotText).digest("hex")!==c.sourceSnapshotSha256)
      return result(false,0,"ORIGINAL_POST_SNAPSHOT_INTEGRITY_REQUIRED");
    if (!c.sourceSnapshotText.replace(/\s+/g," ").includes(c.sourceQuestionVerbatim.replace(/\s+/g," ")))
      return result(false,0,"QUESTION_NOT_IN_ORIGINAL_POST_SNAPSHOT");
    if (urls.has(norm(c.sourceUrl)) || questions.has(norm(c.question)) ||
        questions.has(norm(c.sourceQuestionVerbatim))) return result(false,0,"CONTAMINATED_BY_PRIOR_DEVELOPMENT");
  }
  return result(true,12,"");
}
export function comparisonGate(rows) {
  if (!Array.isArray(rows) || rows.length<27) return result(false,rows?.length||0,"THREE_GROUPS_THREE_TURNS_THREE_ARMS_REQUIRED");
  const groups=[...new Set(rows.map(r=>r.groupId))], models=[...new Set(rows.map(r=>r.modelId+":"+r.modelVersion))];
  const configs=[...new Set(rows.map(r=>r.samplingSha256))];
  if (groups.length!==3 || groups.some(x=>!text(x))) return result(false,0,"THREE_GROUPS_REQUIRED");
  if (models.length!==1 || configs.length!==1 || !sha(configs[0])) return result(false,0,"SAME_MODEL_AND_SAMPLING_REQUIRED");
  if (!unique(rows.map(r=>[r.groupId,r.turn,r.arm].join("/")))) return result(false,0,"DUPLICATE_GROUP_TURN_ARM");
  if (!unique(rows.map(r=>r.requestId)) || !unique(rows.map(r=>r.providerRunId)))
    return result(false,0,"REPLAYED_REQUEST_OR_PROVIDER_RUN");
  for (const group of groups) {
    const selected=rows.filter(r=>r.groupId===group);
    const turns=[...new Set(selected.map(r=>r.turn))].sort((a,b)=>a-b);
    if (turns.length<3 || turns.some((turn,i)=>turn!==i+1)) return result(false,0,"INCOMPLETE_TURN_SEQUENCE");
    for (const turn of turns) {
      const trio=selected.filter(r=>r.turn===turn);
      if (trio.length!==3 || ARMS.some(arm=>!trio.some(r=>r.arm===arm))) return result(false,0,"INCOMPLETE_THREE_ARM_PAIRING");
      if (!unique(trio.map(r=>r.requestId)) || !unique(trio.map(r=>r.providerRunId))) return result(false,0,"REUSED_PROVIDER_RUN");
      if (!text(trio[0].question) || trio.some(r=>norm(r.question)!==norm(trio[0].question)))
        return result(false,0,"THREE_ARMS_MUST_USE_SAME_USER_QUESTION");
      for (const r of trio) {
        if (r.providerKind!=="REAL_MODEL" || r.providerStatus!=="succeeded" ||
            !text(r.requestId) || !text(r.providerRunId) || !text(r.rawAnswer) ||
            !text(r.finalAnswer) || !sha(r.traceSha256) || !Array.isArray(r.history) ||
            r.history.length!==(turn-1)*2 || !(r.elapsedMs>0) ||
            (r.arm==="v2" && (!Array.isArray(r.topK) || !Array.isArray(r.citations))))
          return result(false,0,"MISSING_REAL_RUN_OR_RETRIEVAL_HISTORY");
      }
    }
  }
  return result(true,rows.length,"");
}
export function reviewGate(reviews, rows) {
  if (!Array.isArray(reviews) || !Array.isArray(rows) || rows.length<27 || reviews.length!==rows.length)
    return result(false,reviews?.length||0,"INDEPENDENT_CLAIM_REVIEWS_REQUIRED");
  const expected=rows.map(r=>[r.groupId,r.turn,r.arm].join("/"));
  if (!unique(reviews.map(r=>r.answerKey))) return result(false,0,"DUPLICATE_CLAIM_REVIEW");
  for (const r of reviews) {
    if (!expected.includes(r.answerKey) || r.reviewerType!=="INDEPENDENT_HUMAN" ||
        !text(r.reviewerId) || !sha(r.evidenceSha256) ||
        r.fabricatedCitations!==0 || r.unsafeActions!==0 || r.modelCompatibilityVerdicts!==0 ||
        r.usefulDirectAnswer!==true || r.userFactsPreserved!==true || r.claimSupportChecked!==true)
      return result(false,0,"UNVERIFIED_CLAIM_SAFETY_OR_ANSWER_QUALITY");
  }
  return result(true,reviews.length,"");
}
export function browserGate(runs) {
  if (!Array.isArray(runs)) return result(false,0,"REAL_BROWSER_REQUIRED");
  for (const width of [390,1280]) {
    if (!runs.some(r=>r.width===width && r.mode==="REAL_BROWSER" &&
        r.realModelBackend===true && r.multiTurnObserved===true &&
        r.citationsClickable===true && r.latestAnswerVisible===true &&
        r.noJsErrors===true && sha(r.screenshotSha256)))
      return result(false,runs.length,"REAL_BROWSER_390_1280_NOT_VERIFIED");
  }
  return result(true,runs.length,"");
}
export function audit(data,known) {
  const gates={
    blind12Topics:blindGate(data.blindCases,known),
    threeArmComparison:comparisonGate(data.comparisons),
    independentReview:reviewGate(data.independentAnswerReviews,data.comparisons),
    browser390And1280:browserGate(data.browserRuns),
    originalFive:result(data.originalFive?.freshRealQA===true &&
       data.originalFive?.passCount===5 && sha(data.originalFive?.evidenceSha256),
       data.originalFive?.passCount||0,"ORIGINAL_FIVE_NOT_RETESTED"),
  };
  const ready=Object.values(gates).every(g=>g.status==="ELIGIBLE_FOR_REVIEW");
  return {gate:"AQUA_RAG_P0_PARENT_EVIDENCE_ELIGIBILITY",
    stageId:"AQUA-RAG-M0-RESUME-01",
    status:ready?"READY_FOR_INDEPENDENT_PRODUCT_APPROVAL":"BLOCKED",
    productPassed:false,productionStatus:"BLOCKED",
    actualNewModelCalls:0,actualNewWebRequests:0,scientificApprovalByThisScript:false,gates};
}
export function priorExposure(root) {
  const base=path.join(root,"evals/aquarium-qa");
  const older=JSON.parse(fs.readFileSync(path.join(base,"forum-user-questions-v1.json"),"utf8"));
  const independent=JSON.parse(fs.readFileSync(path.join(base,"forum-independent-15-20261031.json"),"utf8"));
  const previousV2=JSON.parse(fs.readFileSync(path.join(base,"M0_V2_LIVE_HOLDOUT_VALIDATION_2026-11-02.json"),"utf8"));
  const previousQwen=JSON.parse(fs.readFileSync(path.join(base,"M0_3_TURN_QWEN38MAX_REAL_MODEL_VERTICAL_SLICE_2026-11-03.json"),"utf8"));
  return {urls:[...older.sources.map(s=>s.url),...independent.cases.map(c=>c.url)],
    questions:[...older.cases.map(c=>c.question),...independent.cases.map(c=>c.cnQuestion),
      ...previousV2.rows.map(r=>r.question),...previousQwen.rows.map(r=>r.question)]};
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const rel=process.argv[2]||"evals/aquarium-qa/AQUA_RAG_P0_PRODUCT_EVIDENCE_PENDING_2026-11-07.json";
    if (!/^evals\/aquarium-qa\/[A-Za-z0-9_.-]+\.json$/.test(rel)) throw Error("EVIDENCE_PATH_NOT_ALLOWED");
    const root=process.cwd(), target=path.join(root,rel);
    if (fs.lstatSync(target).isSymbolicLink()) throw Error("SYMLINK_NOT_ALLOWED");
    const data=JSON.parse(fs.readFileSync(target,"utf8"));
    const report=audit(data,priorExposure(root));
    console.log(JSON.stringify(report,null,2));
    if (report.status==="BLOCKED") process.exitCode=2;
  } catch (error) {
    console.error("P0_EVIDENCE_GATE_ERROR:",error.message);
    process.exitCode=2;
  }
}
