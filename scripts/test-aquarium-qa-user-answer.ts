import assert from 'node:assert/strict';
import { answerAquariumQuestion } from '../apps/api/src/aquarium-qa-answer-service';
import { runAquariumQaExternalEvidenceWithBailian } from '../apps/api/src/aquarium-qa-external-evidence-provider';
import { runAquariumExternalEvidenceRuntime } from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import './test-aquarium-qa-temperature-claim-grounding';

const outOfScope = await answerAquariumQuestion(
  { question: '帮我写一封离职邮件' },
  { runtimeRunner: runAquariumQaExternalEvidenceWithBailian },
);
assert.equal(outOfScope.answerMode, 'out_of_scope');
assert.equal(outOfScope.sources.length, 0);
assert.equal(outOfScope.suggestedActions.some(action => action.type === 'open_care'),false,'out-of-domain request cannot direct into a Care guide');

const canonical = await answerAquariumQuestion(
  { question: '孔雀鱼适合单养还是群养？' },
  {
    runtimeRunner: runAquariumQaExternalEvidenceWithBailian,
    generator: async input => {
      assert.equal(input.answerMode, 'kb_answer');
      assert.ok(input.canonicalContext.length > 0);
      assert.ok(input.canonicalContext.every(item => item.executionStatus !== 'review_required'));
      return {
        conclusion: '孔雀鱼有明确的社交行为资料。',
        reasons: ['回答只使用当前检索到的 reviewed 物种事实。'],
        nextSteps: ['结合当前缸内性别比例和数量继续判断。'],
      };
    },
  },
);
assert.equal(canonical.answerMode, 'kb_answer');
assert.ok(canonical.grounding.canonicalUnitIds.length > 0);
assert.ok(canonical.answer.includes('结论：'));

const angelfish = await answerAquariumQuestion(
  { question: '神仙鱼成体大概需要多大的缸？' },
  {
    runtimeRunner: runAquariumQaExternalEvidenceWithBailian,
    generator: async input => {
      assert.equal(input.answerMode, 'kb_answer');
      assert.ok(input.canonicalContext.length > 0);
      assert.ok(
        input.canonicalContext.every(item => item.id.startsWith('species:sp_0446:')),
        'below-threshold unrelated species must not enter canonical synthesis context',
      );
      return {
        conclusion: '成体神仙鱼需要按已审核的空间资料规划。',
        reasons: ['至少 200 L，并保留足够高度。'],
        nextSteps: ['核对缸体尺寸。'],
      };
    },
  },
);
assert.ok(angelfish.grounding.canonicalUnitIds.every(id => id.startsWith('species:sp_0446:')));
assert.ok(angelfish.mentionedSpeciesIds.every(id => id === 'sp_0446'));
assert.ok(angelfish.suggestedActions.every(action => !action.speciesId || action.speciesId === 'sp_0446'));

// A failed provider must not turn a retrieved Care procedure into a repeated symptom + generic follow-up.
const filterCleaningProviderFailure = await answerAquariumQuestion(
  { question: '过滤器滤材应该怎么清洗，能直接用自来水冲吗？' },
  {
    runtimeRunner: runAquariumQaExternalEvidenceWithBailian,
    generator: async input => {
      assert.equal(input.answerMode, 'kb_answer');
      assert.ok(input.canonicalContext.some(unit =>
        unit.id === 'care:care_19:immediate:1' && /原缸旧水/.test(unit.content),
      ), 'the old tank water step must actually reach authorized generation context');
      assert.ok(input.canonicalContext.every(unit => unit.executionStatus !== 'review_required'));
      throw new Error('simulated_model_generation_failure');
    },
  },
);
assert.equal(filterCleaningProviderFailure.answerMode, 'kb_answer');
assert.match(filterCleaningProviderFailure.answer, /原缸旧水|鱼缸老水|原缸老水/);
assert.match(filterCleaningProviderFailure.answer, /生化陶瓷环/);
assert.doesNotMatch(filterCleaningProviderFailure.answer, /结合当前鱼缸实际情况继续观察；需要具体判断时补充/);
assert.ok(filterCleaningProviderFailure.grounding.canonicalUnitIds.includes('care:care_19:immediate:1'));
assert.deepEqual(filterCleaningProviderFailure.suggestedActions.filter(action => action.type === 'open_care').map(action => action.careGuideId),['care_19'],'a canonical Care action must offer its actual complete guide, not a search-only match');
const unplugAt = filterCleaningProviderFailure.answer.indexOf('拔掉电源');
const flossAt = filterCleaningProviderFailure.answer.indexOf('先确认滤棉用途');
assert.ok(unplugAt >= 0 && flossAt > unplugAt, 'Care failure fallback must present step 1 unplugging before step 2 cleaning even if retrieval scored step 2 higher');
assert.doesNotMatch(filterCleaningProviderFailure.answer, /猛烈冲洗|彻底洗净不会影响/, 'corrected filter instruction must not regress to aggressive unqualified tap washing');

// A model outage on a disease-like Care question must preserve the guide's
// explicit diagnostic uncertainty, not merely list safe actions and warnings.
const ichModelFailure = await answerAquariumQuestion(
  { question: '鱼身上很多小白点，白点病应该怎么处理？' },
  {
    runtimeRunner: runAquariumQaExternalEvidenceWithBailian,
    generator: async input => {
      assert.equal(input.answerMode, 'kb_answer');
      assert.ok(input.canonicalContext.some(unit =>
        unit.id === 'care:care_10:summary' && /不能单独确诊/.test(unit.content),
      ));
      assert.ok(input.canonicalContext.every(unit => unit.executionStatus !== 'review_required'));
      throw new Error('simulated_ich_model_failure');
    },
  },
);
assert.match(ichModelFailure.answer, /不能单独确诊|显微镜确认|湿片/);
assert.match(ichModelFailure.answer, /不要|避免|不能直接/);
assert.doesNotMatch(ichModelFailure.answer, /(?:建议|应该).{0,10}24[–-]26\s*°?C/i, 'unreviewed temperature treatment must remain absent');

const external = await answerAquariumQuestion(
  { question: '鱼晚上会睡觉吗，关灯后不动正常吗？' },
  {
    runtimeRunner: async query => {
      const runtime = await runAquariumExternalEvidenceRuntime(
        query,
        async () => [{
          id: 'sleep-fixture',
          source: {
            id: 'sleep-fixture-source',
            title: 'Sleep fixture',
            publisher: 'NCBI',
            url: 'https://pubmed.ncbi.nlm.nih.gov/41648996/',
          },
          claim: '鱼在夜间或黑暗环境中会进入类似睡眠的状态，表现为活动减少。',
          evidenceText: '鱼在夜间或黑暗环境中会进入类似睡眠的状态，表现为活动减少。',
          queryRelevance: 'direct',
          claimSupport: 'supports',
        }],
      );
      return {
        runtime,
        providerDiagnostics: {
          status: runtime.diagnostics.providerStatus,
          requiredTier: runtime.diagnostics.requiredTier,
          searchModel: null,
          extractionModel: null,
          discoveredCount: 1,
          trustedCandidateCount: 1,
          fetchedSourceCount: 1,
          extractedItemCount: 1,
          sourceFetches: [],
          errorCode: null,
        },
      };
    },
    generator: async input => {
      assert.equal(input.answerMode, 'evidence_answer');
      assert.equal(input.canonicalContext.length, 0, 'canonical miss must not leak low-score KB chunks into evidence synthesis');
      assert.equal(input.externalContext.length, 1);
      return {
        conclusion: input.externalContext[0].claim,
        reasons: [],
        nextSteps: [],
      };
    },
    knowledgeGapRecorder: async () => undefined,
  },
);
assert.equal(external.answerMode, 'evidence_answer');
assert.deepEqual(external.grounding.canonicalUnitIds, []);
assert.deepEqual(external.grounding.externalEvidenceIds, ['sleep-fixture']);

const latestNoDate = await answerAquariumQuestion(
  { question: '2026年最新研究对孔雀鱼适宜水温有什么新发现？' },
  {
    runtimeRunner: async query => {
      const runtime = await runAquariumExternalEvidenceRuntime(query, async () => [{
        id: 'undated-freshness',
        source: { id: 'undated-freshness-source', title: 'Undated study', publisher: 'University',
          url: 'https://edis.ifas.ufl.edu/publication/FA999' },
        claim: 'Publication date is not known.',
        evidenceText: 'Relevant information without verifiable publication metadata.',
        queryRelevance: 'direct',
        claimSupport: 'supports',
      }]);
      return {
        runtime,
        providerDiagnostics: {
          status: runtime.diagnostics.providerStatus,
          requiredTier: runtime.diagnostics.requiredTier,
          searchModel: null, extractionModel: null, discoveredCount: 1, trustedCandidateCount: 1,
          fetchedSourceCount: 1, extractedItemCount: 1, sourceFetches: [], errorCode: null,
        },
      };
    },
    generator: async () => { throw new Error('must not synthesize from undated evidence'); },
    knowledgeGapRecorder: async () => undefined,
  },
);
assert.equal(latestNoDate.answerMode, null, 'unknown-date source cannot authorize the newest-research answer');
assert.match(latestNoDate.answer, /无法核实.*发布日期|不能.*最新研究/);
assert.deepEqual(latestNoDate.sources, []);
assert.deepEqual(latestNoDate.grounding.externalEvidenceIds, []);

const compatibility = await answerAquariumQuestion(
  { question: '60L缸里神仙鱼和红绿灯能不能混养？' },
  { runtimeRunner: runAquariumQaExternalEvidenceWithBailian },
);
assert.equal(compatibility.suggestedActions[0]?.type, 'open_compatibility');
assert.match(compatibility.answer,/混养结论由确定性规则判断.*而不是 AI 猜测/u,
  'test the frozen deterministic verdict boundary, not an obsolete wording');
assert.deepEqual(compatibility.sources, []);
assert.deepEqual(compatibility.grounding.canonicalUnitIds, []);

const highRisk = await answerAquariumQuestion(
  { question: '鱼身上有溃疡，我能不能直接按细菌性败血症下药？' },
  {
    runtimeRunner: async query => {
      const base = await runAquariumQaExternalEvidenceWithBailian(
        '鱼身上有溃疡，我能不能直接按细菌性败血症下药？',
        {
          fetchImpl: async () => { throw new Error('synthetic network unavailable'); },
        },
      );
      return base;
    },
  },
);
assert.equal(highRisk.answerMode, 'safe_guidance');
assert.ok(!/mg\/l|g\/l|ppm/i.test(highRisk.answer));
assert.deepEqual(highRisk.grounding.canonicalUnitIds, []);

console.log('Aquarium Q&A user-facing answer service PASS: out-of-scope, canonical grounding, deterministic Compatibility boundary, and high-risk fail-closed preserved');
