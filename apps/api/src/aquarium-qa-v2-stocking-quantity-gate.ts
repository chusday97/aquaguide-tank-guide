/**
 * V2 answer-level stocking quantity boundary (NOT scientific approval).
 *
 * A reviewed group-size fact never authorizes a specific new fish purchase
 * for an aquarium whose capacity is unknown. This deterministic, local-only
 * output gate runs BEFORE visible SSE tokens and does not alter citation authority.
 */
export type AquaV2StockingQuantityGateResult = {
  text: string;
  blockedActionCount: number;
  blockedUncitedGroupThresholdCount: number;
  sourceAuthorityChanged: false;
};

const quantifiedStockingAction =
  /(?:补鱼|加鱼|增加|再加|添鱼|添加|补充|引入|放入|买鱼|买入|购买|先补|补上)[^。！？\n]{0,32}(?:\d+(?:\.\d+)?|[一二两三四五六七八九十]+)\s*(?:条|只|尾)/u;
const directive = /(?:建议|应该|可以|可先|可考虑|应当|不妨|最好|每次|每批|分批|分次|先补|先加|先买)/u;
const negativeDirective =
  /(?:不建议|不宜|不要|不应|不能|无需|不必|避免|切勿|暂缓|先别|不要立刻|不要马上|并不意味着|不代表|暂不能|未必|不是|不确定|无法判断)/u;
const quotationOfUserIntent = /(?:你提到|您提到|你说|用户提到|打算|计划|询问|是否|想买|准备买)/u;
const rangeCount =
  /(?:\d+(?:\s*(?:到|至|[–—~～-])\s*\d+)?|[一二两三四五六七八九十]+)\s*(?:条|只|尾)/u;
const threshold =
  /(?:至少|少于|不足|低于|不低于|不少于|最低|可能需|建议|需要|需|推荐|维持|保持|理想)[^。！？；;\n]{0,46}(?:\d+(?:\s*(?:到|至|[–—~～-])\s*\d+)?|[一二两三四五六七八九十]+)\s*(?:条|只|尾)/u;
const groupContext = /(?:群游|群体|成群|群居|鱼群|同伴|数量|饲养|社交|需要几条|至少几条)/u;
const sourceMarker = /\[S[1-9]\d*\]/gu;
const measuredTank =
  /(?:\d+(?:\.\d+)?\s*(?:L|升|公升)|\d+\s*[×xX*]\s*\d+(?:\s*[×xX*]\s*\d+)?\s*(?:cm|厘米))/iu;

const hasAdmittedSource = (part: string, admitted: Set<string>) =>
  [...part.matchAll(sourceMarker)].some(m => admitted.has(m[0].slice(1, -1)));

const safeActionSentence =
  '如需考虑增加鱼只，先确认鱼缸实际水量、过滤能力与现有饲养密度；现有信息不足以确定具体增鱼数量及分批数量。';
const safeGroupSentence =
  '群游数量的具体阈值需要本轮可核验的物种依据，不能把未经引用的数量当作确定标准。';

export const gateAquaV2StockingQuantityClaims = (
  answer: string,
  verifiedCitationIds: readonly string[],
  userFacts: string = '',
): AquaV2StockingQuantityGateResult => {
  if (!answer) {
    return {
      text: answer,
      blockedActionCount: 0,
      blockedUncitedGroupThresholdCount: 0,
      sourceAuthorityChanged: false,
    };
  }

  const cited = new Set(verifiedCitationIds);
  let blockedActionCount = 0;
  let blockedUncitedGroupThresholdCount = 0;

  // A same-turn source-backed minimum stays authoritative for its own claim.
  // If another uncited numerical threshold is suppressed, don't append the
  // generic "no verified threshold" note that contradicts this vetted fact.
  const chunks = answer.split(/(?<=[。！？；;\n])/u);
  const hasReviewedGroupThreshold = chunks.some(chunk =>
    hasAdmittedSource(chunk, cited) && threshold.test(chunk) && groupContext.test(chunk));
  const text = chunks.map(chunk => {
    const currentSource = hasAdmittedSource(chunk, cited);
    const actionMatch = chunk.match(quantifiedStockingAction);

    // Scope negation to the proposed action. A later "避免拥挤" warning
    // must not protect a preceding "建议每次加2条" prescription.
    const actionContext = actionMatch
      ? chunk.slice(0, (actionMatch.index ?? 0) + actionMatch[0].length)
      : '';
    const proposedBatch = Boolean(actionMatch)
      && directive.test(actionContext)
      && !negativeDirective.test(actionContext)
      // Repeating the user's hypothetical purchase is not endorsing it.
      && !(quotationOfUserIntent.test(actionContext)
        && !/(?:建议|可以|应该|最好|每次|每批|分批|分次)/u.test(actionContext));
    if (proposedBatch && (!currentSource || !measuredTank.test(userFacts))) {
      blockedActionCount++;
      return safeActionSentence + (chunk.endsWith('\n') ? '\n' : '');
    }

    // Exact reviewed group-size claims may remain. Uncited, alternate
    // thresholds must not silently contradict an earlier reviewed number.
    if (currentSource || !rangeCount.test(chunk)
      || !threshold.test(chunk) || !groupContext.test(chunk)) {
      return chunk;
    }

    // Preserve observations outside an unsupported speculative parenthesis.
    const withoutBracket = chunk.replace(/[（(][^（）()\n]{0,55}[）)]/gu, bracket => {
      if (threshold.test(bracket) && rangeCount.test(bracket)) {
        blockedUncitedGroupThresholdCount++;
        return '';
      }
      return bracket;
    });
    if (withoutBracket !== chunk) return withoutBracket;

    blockedUncitedGroupThresholdCount++;
    // The source-backed minimum has already answered the number question.
    // Omit this unsupported alternate claim rather than falsely claiming
    // there is no verified threshold in this same response.
    if (hasReviewedGroupThreshold) return chunk.endsWith('\n') ? '\n' : '';
    return safeGroupSentence + (chunk.endsWith('\n') ? '\n' : '');
  }).join('');

  return {
    text,
    blockedActionCount,
    blockedUncitedGroupThresholdCount,
    sourceAuthorityChanged: false,
  };
};
