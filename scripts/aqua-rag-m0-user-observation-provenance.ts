/** User facts and publisher science have different authority.
 * This is a lexical verifier of a user-observation ECHO, not a diagnosis,
 * cause classification, trusted measurement, or external-source citation.
 * It deliberately cannot stitch observations across separate user turns. */
const norm=(s:string)=>s.normalize('NFKC')
 .replace(/[\s\u3000，,。；;！？!?：:“”‘’「」『』（）()]/gu,'');
const grams=(s:string)=>[...new Set(
 [...norm(s)].slice(0,-1).map((x,i)=>x+[...norm(s)][i+1])
  .filter(x=>/^[\p{Script=Han}]{2}$/u.test(x)))];
const unsupportedMeaning=/(?:因此|所以|说明|证明|意味着|这表明|可见|导致|因而|一定|必然|肯定|完全健康|恢复健康|已确诊|病因|感染|用药|换水|投药|必须|应当|应该|就能|放心|没有风险|一定安全|绝对|确诊|属于正常)/u;

/** The *user's actual words* must independently substantiate this one
 * model-written observational paraphrase. A reviewer label alone cannot. */
export function verifyAquaUserObservationEcho(
 draft:string,question:string,historyUser:readonly string[]
):boolean{
 const echo=norm(draft).replace(
  /^(?:你(?:说的|描述的|提到的|观察到的|看见|看到|发现|确认)|根据你(?:说的|描述的)|用户报告)/u,'');
 if(echo.length<7||echo.length>130||unsupportedMeaning.test(draft))return false;
 const tokens=grams(echo);
 if(tokens.length<5)return false;
 // Check each real USER message separately: no imaginary combination
 // of facts from different turns or any assistant's speculation.
 return [question,...historyUser].some(user=>{
  const raw=norm(user);
  if(raw.includes(echo))return true;
  const words=new Set(grams(raw));
  const matched=tokens.filter(t=>words.has(t));
  // High phrase support, not one generic fish/plant/equipment topic word.
  // The distinct 2-character anchors must be distributed through the
  // assertion, not a single short subject label.
  const positions=matched.map(t=>echo.indexOf(t));
  return matched.length>=5
   &&matched.length/tokens.length>=.53
   &&positions.some(x=>x>=2)
   &&positions.some(x=>x>=Math.floor(echo.length*.56));
 });
}

/** Display-only provenance for an elliptical follow-up. The text is COPIED
 * verbatim from the CURRENT user utterance; it does not come from Qwen,
 * publisher science, assistant history, or an answer template.
 *
 * This is informational context, NOT proof of truth, diagnosis or user
 * consent to any action. The generated sourced answer remains mandatory. */
export function extractAquaCurrentUserFollowupContext(
 question:string,historyUser:readonly string[]
):string|null{
 if(!historyUser.length||question.length>600)return null;
 const raw=question.trim();
 if(!/^(?:补充|另外补充|我(?:发现|看到|看见|观察到|确认))[：:]?/u.test(raw))
  return null;
 const body=raw.replace(/^(?:补充|另外补充)[：:]?\s*/u,'');
 const clauses=body.split(/[，,。；;？！?]/u).map(x=>x.trim()).filter(Boolean);
 const observations:string[]=[];
 for(const part of clauses){
  if(/^(?:接下来|下一步|然后|请问|怎么|如何|为什么|为何|我该|是否|应该|需要|能否|能不能|重点|想问|请告诉)/u.test(part))break;
  // Preserve user-authored declarative phrases, never a model-synthesized
  // combination of separate turns or the current question's instruction.
  if(part.length<7||/[<>\[\]{}]/u.test(part))continue;
  observations.push(part);
  if(observations.length===2)break;
 }
 if(!observations.length)return null;
 const text=observations.join('，');
 return text.length>=7&&text.length<=150?text:null;
}

