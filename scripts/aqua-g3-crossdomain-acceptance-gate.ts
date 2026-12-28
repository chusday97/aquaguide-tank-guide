/** QA fixture acceptance gate for a REAL continuous conversation.
 * An SSE HTTP 200, visible PARTIAL, or unrelated-topic message is not
 * a valid assistant first answer to carry into an acceptance follow-up. */
export const isAquaG3AcceptedFirstTurn=(input:{
 http:number;answer:string;qualityStatus:string;
 sourceURLs:readonly string[];events:readonly string[];
})=>input.http===200&&input.qualityStatus==='pass'
 &&input.sourceURLs.length>0
 &&input.events.includes('result')&&!input.events.includes('error')
 &&input.answer.length>=30
 &&!/(?:PARTIAL|非水族养护的新话题|核验服务连接失败)/u.test(input.answer);

/** Stronger acceptance for novel CAUSAL/COMPARATIVE user tasks: a general
 * source citation plus an HTTP/quality PASS is not enough. This prevents
 * fish-disease evidence from masquerading as a water-turbidity answer.
 * Previously approved structured field-only facts use the ordinary gate.
 * This is a validation gate, not a model reviewer substitute. */
export const isAquaG3AcceptedCausalFirstTurn=(input:
 Parameters<typeof isAquaG3AcceptedFirstTurn>[0] & {
 independentNewClaimReviewPerformed:boolean;
 independentlyReviewedUserTaskComplete:boolean;
})=>isAquaG3AcceptedFirstTurn(input)
 &&input.independentNewClaimReviewPerformed
 &&input.independentlyReviewedUserTaskComplete;
