/**
 * Narrow, source-bound scientific evidence atoms, NOT canned Q&A.
 * Exact short source excerpts checked against the ORIGINAL linked articles,
 * then separately evaluated by local Qwen3.5:9b Reviewer (accept two true
 * condition-preserving propositions, reject two unjustified absolutes).
 *
 * This is NOT approval of the broader care_18 draft or its six pending
 * intervention bundles. No user-specific diagnosis or species mix license.
 */
export const reviewedProfessionalIssueFacts = [
  {
    id:'merck-home-persistent-aggression-divider-20261119',
    sourceId:'merck-providing-home-aggression-divider-20261119',
    sourceTitle:'Providing a Home for Fish',
    publisher:'Merck Veterinary Manual',
    sourceUrl:'https://www.merckvetmanual.com/all-other-pets/fish/providing-a-home-for-fish',
    locator:'Adding Fish — persistent aggression paragraph',
    originalQuote:'If the aggression persists, the fish can be separated with a clear plastic tank divider.',
    contentZh:'若鱼之间的攻击持续，专业资料支持考虑使用适合鱼缸的透明隔板将双方隔开。这一处理以攻击持续为前提；一次短暂追逐并不足以直接触发该处理。',
    // Recall terms include brief chasing so the source can explain that
    // its persistent-aggression threshold is NOT automatically satisfied.
    // Search relevance alone never grants physical partition permission.
    searchTerms:['鱼打架','鱼追咬','追逐','短暂追逐','追一下','持续追逐','持续攻击','鱼互咬','同缸冲突','鱼缸攻击行为','隔板','鱼 fighting','fish aggression'],
    condition:'persistent_aggression',
    actionScope:'conditional_nonmedicinal_partition_only',
    reviewedAt:'2026-11-19',
    reviewer:'independent_qwen3.5:9b_original_quote_entailment',
    positiveEntailed:true,
    falseAbsoluteRejected:true,
    sourceCopying:'single_short_excerpt_with_url_attribution',
  },
  {
    id:'aqueon-crowding-higher-quarrel-risk-20261119',
    sourceId:'aqueon-fish-compatibility-crowding-20261119',
    sourceTitle:'Fish Compatibility: How to Build a Peaceful Community Fish Tank',
    publisher:'Aqueon',
    sourceUrl:'https://www.aqueon.com/articles/fish-compatibility',
    locator:'Aquarium Size — crowding and quarrelling paragraph',
    // SHA-256 of independently downloaded original Aqueon HTML, 2026-11-19.
    // An excerpt hash alone is never passed off as a publisher page hash.
    originalHtmlSha256:'63bb2273bfac25f4276c2bfe455d7f78e8379384e76e990fb2f41853fb766422',
    relationKind:'causal',
    originalQuote:'When fish are crowded they become more agitated and are more likely to quarrel with tank mates.',
    contentZh:'鱼缸拥挤会增加同缸鱼争斗的可能性，但这只能作为条件性的风险因素，不能直接认定用户的鱼缸必然空间不足或这就是唯一原因。',
    searchTerms:['鱼打架','鱼追咬','拥挤争斗','空间不足','空间与领地','鱼缸冲突','攻击行为','fish aggression','aquarium crowding'],
    condition:'observed_crowding_makes_conflict_more_likely_not_certain',
    actionScope:'information_only_no_stocking_permission',
    reviewedAt:'2026-11-19',
    reviewer:'independent_qwen3.5:9b_original_quote_entailment',
    positiveEntailed:true,
    falseAbsoluteRejected:true,
    sourceCopying:'single_short_excerpt_with_url_attribution',
  },
] as const;
