/**
 * Candidate-only topic lookup into the offline Tetra/Aqueon issue-guide snapshot.
 *
 * This is NOT a source/cause approval or medical action gateway. No candidate
 * causes, treatment strings, or original article content is forwarded to Qwen.
 * Publisher documents are fetched offline and never inside this retrieval.
 */
import {readFileSync} from 'node:fs';
import {isPositivelyReportedConcept} from './aqua-rag-m0-public-clinical-symptom-retrieval';

type CandidateEvidence={shortOriginalExcerpt:string;reviewStatus:string};
type StagedIssue={id:string;sourceId:'tetra'|'aqueon';title:string;
 domain:'fish_health'|'water_quality';reviewStatus:string;
 symptoms:CandidateEvidence[];candidateCauses:CandidateEvidence[];
 differentialObservations:CandidateEvidence[];
 actionCandidatesHold:Array<{permission:string;visibleToModel:boolean}>;
 authorizedOperations:unknown[]};
type Index={version:number;type:string;cases:StagedIssue[];
 permissions:{sourceFacts:string;physicalActions:string}};

const crossLanguageConcepts=[
 {name:'ammonia',zh:/氨氮|氨中毒|氨过高/u,en:['ammonia']},
 {name:'nitrite',zh:/亚硝酸盐|亚硝/u,en:['nitrite','nitrate']},
 {name:'cloudy',zh:/浑浊|混浊|发白|浑水|雾蒙|水不清/u,en:['cloudy','murky']},
 {name:'algae',zh:/藻/u,en:['algae','algal']},
 {name:'ph',zh:/酸碱度|酸性|碱性|pH值|ph值/u,en:['ph']},
 {name:'white_spots',zh:/白点|白色斑点|盐粒状|鱼体小白粒/u,en:['ick','white spot','spots']},
 {name:'clamped_fin',zh:/夹鳍|缩鳍|鱼鳍夹紧|鳍不展开/u,en:['clamped']},
 {name:'fin_damage',zh:/鳍破损|烂鳍|烂尾|尾鳍裂|鳍腐|尾部腐/u,en:['ragged','fin rot','tail rot','frayed']},
 {name:'fungus',zh:/棉絮状|真菌|白色绒毛/u,en:['fungus','cottony']},
 {name:'gill',zh:/鳃部|鱼鳃|鳃盖/u,en:['gill']},
 {name:'bloating',zh:/腹胀|鼓肚|肚子大|竖鳞|立鳞/u,en:['dropsy','bloating','protruding scales']},
 {name:'bleeding',zh:/出血|充血|血丝|红斑/u,en:['hemorrhagic','blood','septicemia']},
 {name:'water_test',zh:/水质检测|试纸|测试水质/u,en:['water quality','test']},
] as const;

/** Query-time uses one local JSON read. Cannot mutate source/action permissions. */
export const loadAquaProfessionalProblemStaging=():Index|null=>{
 try{
  const raw=readFileSync(new URL('../evals/aquarium-qa/AQUA_PROFESSIONAL_PROBLEM_GUIDES_STAGED.json',import.meta.url),'utf8');
  const d=JSON.parse(raw) as Index;
  if(d.version!==1||d.type!=='PROFESSIONAL_PROBLEM_CANDIDATES_NOT_APPROVED'
   ||d.permissions.physicalActions!=='HOLD'
   ||d.permissions.sourceFacts!=='PENDING_INDEPENDENT_REVIEW'
   ||!Array.isArray(d.cases)||d.cases.length<10)return null;
  // Reject snapshot whose authorizations/authority flags changed unexpectedly.
  if(d.cases.some(c=>!['tetra','aqueon'].includes(c.sourceId)
    ||c.reviewStatus!=='STAGED_NOT_SCIENTIFICALLY_APPROVED'
    ||!Array.isArray(c.authorizedOperations)||c.authorizedOperations.length!==0
    ||!Array.isArray(c.candidateCauses)
    ||c.candidateCauses.some(x=>x.reviewStatus!=='PENDING_ATOMIC_CAUSAL_REVIEW')
    ||!Array.isArray(c.actionCandidatesHold)
    ||c.actionCandidatesHold.some(a=>a.permission!=='HOLD'||a.visibleToModel!==false)))return null;
  return d;
 }catch{return null;}
};

export type AquaProfessionalTopicHint={
 id:string;title:string;reviewStatus:'pending_topic_only';
 sourceName:'Tetra'|'Aqueon';matchingSymptoms:string[];
 /** Never call these facts verified or authorized without a separate audit. */
 authorization:'NO_CAUSAL_OR_ACTION_APPROVAL';
};
const meaningfulWords=(text:string)=>(text.toLowerCase().match(/[a-z]{4,}/g)??[])
 .filter(word=>!['fish','with','this','that','from','have','water','where','what','some','they'].includes(word));

export const retrieveAquaProfessionalGuideTopicHints=(
 question:string,priorUserQuestions:readonly string[]=[],
 maxResults=3,
):AquaProfessionalTopicHint[]=>{
 const d=loadAquaProfessionalProblemStaging();
 if(!d||!question.trim())return[];
 const actualQuestion=question.trim();
 const hasDomain=/(?:鱼|虾|鳃|缸|水草|水族|水质|过滤|氨氮|亚硝|藻|水体|水浑浊|PH|pH)/u.test(actualQuestion)
   ||/\b(?:aquarium|fish|tank|ammonia|ich|algae|gills?)\b/i.test(actualQuestion);
 const contextual= /^(?:补充[：:]?|我(?:看到|发现|观察到|确认)[：:]?)/u.test(actualQuestion)
   &&priorUserQuestions.slice(-1).some(q=>/(?:鱼|虾|鳃|缸|水草|水族|水质|过滤|藻)/u.test(q));
 if(!hasDomain&&!contextual)return[];
 const userText=actualQuestion+(contextual?' '+(priorUserQuestions.at(-1)??''):'');
 const concepts=crossLanguageConcepts.filter(x=>
   isPositivelyReportedConcept(x.zh,actualQuestion)
   ||x.en.some(en=>actualQuestion.toLowerCase().includes(en))
   ||(contextual&&isPositivelyReportedConcept(x.zh,priorUserQuestions.at(-1)??'')
    &&!/(?:没有|未见|未发现|没看到|没有看到|并无|无).{0,8}(?:白点|白斑|白色斑点|夹鳍|缩鳍)/u.test(actualQuestion)));
 const english=meaningfulWords(userText);
 const found=d.cases.flatMap(issue=>{
  const title=issue.title.toLowerCase();
  const symptoms=issue.symptoms.map(x=>x.shortOriginalExcerpt.toLowerCase());
  let score=0;const hits:string[]=[];
  for(const concept of concepts){
   if(concept.en.some(t=>title.includes(t))){score+=7;hits.push(concept.name)}
   else if(concept.en.some(t=>symptoms.some(s=>s.includes(t)))){score+=3;hits.push(concept.name)}
  }
  // English input: direct title/visible-symptom matches, never generic words.
  for(const token of english){
   if(title.includes(token))score+=4;
   else if(symptoms.some(s=>s.includes(token)))score+=1;
  }
  if(score<3||hits.length===0&&score<6)return[];
  const unique=[...new Set(hits)];
  return [{case:issue,score,unique}];
 }).sort((a,b)=>b.score-a.score||a.case.id.localeCompare(b.case.id))
 .slice(0,Math.max(0,Math.min(maxResults,3)));
 return found.map(({case:c})=>({
  id:c.id,title:c.title,reviewStatus:'pending_topic_only' as const,
  sourceName:c.sourceId==='tetra'?'Tetra' as const:'Aqueon' as const,
  matchingSymptoms:c.symptoms.slice(0,2).map(x=>x.shortOriginalExcerpt),
  authorization:'NO_CAUSAL_OR_ACTION_APPROVAL' as const
 }));
};
