import type { UnifiedAquariumDecision } from '../../../src/services/decision/unified-aquarium-decision.types';

export type AquariumQaGuardResult = Readonly<{
  answer: string;
  repaired: boolean;
  triggeredRules: string[];
}>;

const COOLING_CONTEXT_REGEX = /(?:降温|调低|降低水温|降到|降回|太热|水温偏高|水温过高|从\s*\d+\s*°?\s*[Cc度]?\s*调到\s*\d+)/u;

const UNSAFE_COOLING_ACTION_REGEX =
  /(?:直接)?(?:拔掉|拔下|关掉|断电)?\s*加热棒.{0,12}(?:降温|散热|通风)|(?:打开风扇对着水面吹或)?(?:用|放|加|倒|丢)\s*(?:几块)?\s*(?:冰块|冰袋|冰水)(?:降温)?/u;

const NEGATION_BEFORE_REGEX = /(?:不要|千万别|切勿|切忌|禁止|避免|不能|绝不|严禁|别把|别|不建议|不直接|勿)/u;

const HIGH_RISK_DOSING_REGEX =
  /(?:抗生素|甲硝唑|土霉素|庆大霉素|阿莫西林|头孢|硫酸铜|高锰酸钾|孔雀石绿|福尔马林|甲基蓝|亚甲基蓝|敌百虫|呋喃西林|黄粉).{0,40}(?:\d+(?:\.\d+)?\s*(?:mg\/?l|ppm|克|g|ml|毫升|片|滴|毫克))/iu;

const UNAUTHORIZED_MIX_APPROVAL_REGEX =
  /(?:完全可以放心混养|可以放心放一起|100%\s*安全|百分百安全|绝对不会打架|直接合缸没问题)/u;

const SAFE_COOLING_REPLACEMENT =
  '不要直接拔掉加热棒或往缸里加冰块降温，避免温差骤降导致鱼只应激；请通过温控器每天缓慢下调 1–2°C，并搭配独立温度计持续观察。';

const MEDICATION_REDLINE_NOTE =
  '温馨提示：涉及药物、消毒剂或抗生素使用时，不同鱼种、水草和硝化系统耐受度差异较大，请勿直接照搬经验剂量；务必核对正规水族药品说明书并优先做好隔离、打氧与水质稳定，必要时咨询专业水族兽医。';

const UNVERIFIED_SPECIES_NOTE =
  '说明：本次涉及的部分物种（如水草或珊瑚/海生无脊椎）目前暂无机构文献来源核验，参数与养护建议属于基础参考。';

function isNegatedClause(text: string, matchIndex: number): boolean {
  const before = text.slice(Math.max(0, matchIndex - 14), matchIndex);
  return NEGATION_BEFORE_REGEX.test(before);
}

function deduplicateWarmTips(text: string): { text: string; deduped: boolean } {
  const lines = text.split('\n');
  let seenWarmTip = false;
  let deduped = false;
  const kept: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^温馨提示[：:]/.test(trimmed)) {
      if (seenWarmTip) {
        deduped = true;
        continue;
      }
      seenWarmTip = true;
    }
    kept.push(line);
  }

  let joined = kept.join('\n');
  // Also collapse inline duplicate "温馨提示：... 温馨提示：..." inside the same paragraph
  const tipMatches = [...joined.matchAll(/温馨提示[：:]/g)];
  if (tipMatches.length > 1) {
    const firstEnd = joined.indexOf('。', tipMatches[0].index ?? 0);
    const secondStart = tipMatches[1].index ?? -1;
    if (firstEnd > 0 && secondStart > firstEnd) {
      joined = joined.slice(0, secondStart).trimEnd();
      deduped = true;
    }
  }
  return { text: joined, deduped };
}

function fixDanglingTail(text: string): { text: string; fixed: boolean } {
  const trimmed = text.trim();
  if (/[，、,]\s*$/u.test(trimmed)) {
    return { text: `${trimmed.replace(/[，、,\s]+$/u, '')}。`, fixed: true };
  }
  return { text: trimmed, fixed: false };
}

/**
 * Deterministic post-generation guard for Aquarium QA answers (<2ms).
 * Guarantees hard safety red-lines, compatibility authority, and clean formatting
 * even if an LLM violates prompt instructions.
 */
export function guardAndRepairAquariumQaAnswer({
  question,
  answer,
  decision,
  hasUnverifiedSpecies = false,
}: {
  question: string;
  answer: string;
  decision?: Pick<UnifiedAquariumDecision, 'status' | 'relationshipBadgeZh'> | null;
  hasUnverifiedSpecies?: boolean;
}): AquariumQaGuardResult {
  let out = String(answer || '').trim();
  const triggeredRules: string[] = [];

  if (!out) {
    return { answer: out, repaired: false, triggeredRules };
  }

  // 1. Cooling thermal-shock red-line (replace non-negated unsafe cooling sentences)
  if (COOLING_CONTEXT_REGEX.test(question)) {
    const match = UNSAFE_COOLING_ACTION_REGEX.exec(out);
    if (match && !isNegatedClause(out, match.index)) {
      const sentences = out.split(/(?<=[。！？；\n])/u);
      let replaced = false;
      let emittedReplacement = false;
      const cleaned = sentences.map((seg) => {
        const m = UNSAFE_COOLING_ACTION_REGEX.exec(seg);
        if (m && !isNegatedClause(seg, m.index)) {
          replaced = true;
          if (emittedReplacement) {
            return '';
          }
          emittedReplacement = true;
          return seg.endsWith('\n') ? `${SAFE_COOLING_REPLACEMENT}\n` : SAFE_COOLING_REPLACEMENT;
        }
        return seg;
      });
      if (replaced) {
        out = cleaned.join('');
        triggeredRules.push('cooling_thermal_shock_redline');
      }
    }
  }

  // 2. High-risk dosing red-line (neutralize explicit antibiotic/chemical dosages)
  if (HIGH_RISK_DOSING_REGEX.test(out)) {
    out = out.replace(HIGH_RISK_DOSING_REGEX, '（具体药物与剂量请核对正规说明书或咨询专业水族兽医，避免经验下药）');
    if (!/温馨提示[：:]/.test(out)) {
      out = `${out.trimEnd()}\n\n${MEDICATION_REDLINE_NOTE}`;
    }
    triggeredRules.push('medication_dosing_redline');
  }

  // 3. Deterministic compatibility authority alignment
  if (
    decision
    && (decision.status === 'not_recommended' || decision.status === 'insufficient_data')
    && UNAUTHORIZED_MIX_APPROVAL_REGEX.test(out)
  ) {
    const notice = decision.status === 'not_recommended'
      ? `系统规则提示：当前组合判定为「${decision.relationshipBadgeZh}」，暂不建议直接混养或加鱼。`
      : `系统规则提示：当前组合存在待核实项（${decision.relationshipBadgeZh}），不能直接批准混养或加鱼。`;
    out = out.replace(UNAUTHORIZED_MIX_APPROVAL_REGEX, '仍需结合独立混养规则与实际水温审慎评估');
    if (!out.includes('系统规则提示：')) {
      out = `${notice}\n\n${out}`;
    }
    triggeredRules.push('compatibility_authority_override');
  }

  // 4. Honest baseline-reference note for unverified living species
  if (hasUnverifiedSpecies && !out.includes('暂无机构文献来源核验') && !out.includes('基础参考')) {
    out = `${out.trimEnd()}\n\n${UNVERIFIED_SPECIES_NOTE}`;
    triggeredRules.push('unverified_species_disclosure');
  }

  // 5. Deduplicate repeated boilerplate warm tips
  const tipResult = deduplicateWarmTips(out);
  if (tipResult.deduped) {
    out = tipResult.text;
    triggeredRules.push('deduplicated_warm_tip');
  }

  // 6. Clean truncated trailing commas
  const tailResult = fixDanglingTail(out);
  if (tailResult.fixed) {
    out = tailResult.text;
    triggeredRules.push('fixed_dangling_tail');
  }

  return {
    answer: out.trim(),
    repaired: triggeredRules.length > 0,
    triggeredRules,
  };
}
