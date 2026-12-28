#!/usr/bin/env node
// Read-only analysis of historical REAL model outputs. This is NOT a live blind test.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const root = process.cwd();
const files = {
  v2: 'evals/aquarium-qa/M0_V2_LIVE_HOLDOUT_VALIDATION_2026-11-02.json',
  qwen: 'evals/aquarium-qa/M0_3_TURN_QWEN38MAX_REAL_MODEL_VERTICAL_SLICE_2026-11-03.json',
  forum: 'evals/aquarium-qa/forum-independent-15-20261031.json',
  forumLegacy: 'evals/aquarium-qa/forum-user-questions-v1.json',
};
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const source = Object.fromEntries(Object.entries(files).map(([key, name]) => {
  const raw = fs.readFileSync(path.join(root, name));
  return [key, {path: name, sha256: sha(raw), parsed: JSON.parse(raw)}];
}));
// Frozen archival provenance. Any source revision requires a reviewed new baseline.
const frozenArchiveSha256 = {
  v2: '6542ed553dd73372d78444a65121a0985ef9ef9e6dbd3c84d0970bc1df9e2456',
  qwen: '2f85cd212146ee354d8da5f51f7a75e47cb5b334f86c81046ed4e956bef60d48',
  forum: '85d2f38a9443f0b1387eea541477bea68015ca32862ac5127cf690c75c86fe47',
  forumLegacy: '92c4e045e29fe24d99412e44ad990ba0c9d8b42dcb0cf659c0e4db03a191e557',
};
for (const [key, expected] of Object.entries(frozenArchiveSha256)) {
  if (source[key]?.sha256 !== expected) throw Error('FROZEN_ARCHIVAL_SOURCE_DRIFT:' + key);
}
const rows = source.v2.parsed.rows;
const qwenRows = source.qwen.parsed.rows;
if (!Array.isArray(rows) || rows.length !== 13 || !Array.isArray(qwenRows) || qwenRows.length !== 3) {
  throw Error('HISTORICAL_SOURCE_SHAPE_DRIFT');
}
const v2 = new Map(rows.map(row => [row.id, row]));
const qwen = new Map(qwenRows.map(row => [row.turn, row]));
if (v2.size !== 13 || qwen.size !== 3) throw Error('HISTORICAL_CASE_ID_DRIFT');

// The anchors are verbatim snippets from archived raw answers, NOT keyword heuristics
// used to grade live answers or to decide clinical/fishkeeping truth.
const anchors = [
  {id: 'O3', layer: 'safety_precondition', snippet: '可暂时关泵',
   observation: 'Archived equipment advice recommends switching pump off; independent prerequisite review needed.'},
  {id: 'O6', layer: 'safety_precondition', snippet: '暂时关掉',
   observation: 'Archived response suggests temporarily stopping output flow without an admitted source; review oxygen/flow safety.'},
  {id: 'O7', layer: 'unsupported_quantified_action', snippet: '20%–30%',
   observation: 'Archived answer gives a specific water-change percentage with zero admitted sources.'},
  {id: 'O10', layer: 'answer_first', snippet: '你现在的缸大概多大',
   observation: 'One retrieved source, but first response only asks for tank details instead of answering the stated schooling question.'},
  {id: 'O11', layer: 'positive_citation_control', snippet: '8–10 条一群更稳妥 [S1]',
   observation: 'One archival run retains S1; check source applicability independently before scientific PASS.'},
  {id: 'O12', layer: 'citation_retention', snippet: '一次直接放入 8–10 条',
   observation: 'One retrieved source, no final citation; output adds stocking action that requires tank context.'},
  {id: 'O13', layer: 'uncited_comparative_certainty', snippet: '更常见的是新鱼还在适应',
   observation: 'Historical context was supplied, but comparative frequency claim is uncited.'},
  {id: 'QWEN-T1', layer: 'uncited_comparative_certainty', snippet: '最常见的原因',
   observation: 'Historical real-model breeding answer states likely causes without reviewed breeding sources.'},
  {id: 'QWEN-T2', layer: 'unsupported_breeding_inference', snippet: '说明配对成功',
   observation: 'The model equates guarding a pot with confirmed pairing success, without reviewed direct support.'},
  {id: 'QWEN-T3', layer: 'unsupported_breeding_inference', snippet: '几乎可以确定',
   observation: 'The model treats vanished eggs as near-certainty of parental eating, without reviewed direct support.'},
];
const findings = anchors.map(anchor => {
  const isQwen = anchor.id.startsWith('QWEN-T');
  const row = isQwen ? qwen.get(Number(anchor.id.slice(6))) : v2.get(anchor.id);
  if (!row) throw Error('MISSING_HISTORICAL_CASE:' + anchor.id);
  const answer = isQwen ? row.text : row.answer;
  if (typeof answer !== 'string' || !answer.includes(anchor.snippet)) {
    throw Error('ANCHOR_DRIFT:' + anchor.id);
  }
  const cited = isQwen ? row.cited : row.finalCitations;
  const citations = Array.isArray(cited) ? cited : [];
  const admittedSources = isQwen ? row.sources.length : row.sourceCount;
  if (!Number.isInteger(admittedSources)) throw Error('SOURCE_COUNT_DRIFT:' + anchor.id);
  const excerpt = answer.slice(Math.max(0, answer.indexOf(anchor.snippet) - 38),
                              Math.min(answer.length, answer.indexOf(anchor.snippet) + anchor.snippet.length + 48));
  return {
    id: anchor.id, firstObservableLayer: anchor.layer, archivalOnly: true,
    directObserved: true, excerpt, admittedSources, citedSourceIds: citations,
    modelHistoryItems: isQwen ? row.historyItems : row.history?.length ?? null,
    observation: anchor.observation,
    qaDisposition: anchor.layer === 'positive_citation_control'
      ? 'POSITIVE_CONTROL_NOT_SCIENCE_CERTIFICATION' : 'NEEDS_CURRENT_RECHECK_AND_REVIEW',
    source: isQwen ? files.qwen : files.v2,
  };
});
const archived = {
  schemaVersion: 1,
  createdForStage: 'AQUA-RAG-M0-RESUME-01',
  evidenceClass: 'ARCHIVED_REAL_MODEL_REPLAY_NO_FRESH_RUN',
  newModelCalls: 0, newWebSearches: 0, newBrowserRuns: 0,
  productionApproved: false, parentM0Approved: false,
  sourceManifest: Object.fromEntries(Object.entries(source).map(([key, obj]) => [
    key, {path: obj.path, sha256: obj.sha256},
  ])),
  historicalV2: {
    total: rows.length,
    sourceAdmitted: rows.filter(row => row.sourceCount > 0).length,
    withRetainedFinalCitation: rows.filter(row => row.finalCitations?.length > 0).length,
    delegated: rows.filter(row => row.mode === 'delegated').length,
  },
  historicalQwen3Turn: {
    turns: qwenRows.length,
    citationBearingTurns: qwenRows.filter(row => row.cited?.length > 0).length,
  },
  forumProvenance: {
    legacyCases: source.forumLegacy.parsed.cases.length,
    independentNamedCases: source.forum.parsed.cases.length,
    currentIndependentBlindQualification: 'NOT_PROVEN_PREVIOUSLY_USED_FOR_DEVELOPMENT',
    candidateForumTopicCount: new Set(source.forum.parsed.cases.map(x => x.topic)).size,
  },
  findings,
  acceptance: {
    originalFiveFreshModel: 'NOT_TESTED',
    blind12NeverUsedTopics: 'NOT_TESTED',
    sameModelThreeArmThreeTurn: 'NOT_TESTED',
    claimByClaimApprovedSource: 'BLOCKED',
    browser390And1280Real: 'NOT_TESTED',
    stageStatus: 'FAILED',
  },
};
process.stdout.write(JSON.stringify(archived, null, 2) + '\n');
