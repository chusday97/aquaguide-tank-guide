/**
 * General observed-attribute compatibility between current USER words and
 * quote-backed source observation. A topic match is insufficient when an
 * explicit water COLOR contradicts the source's required visible color.
 * Pure recall gating only; not a diagnosis, causal proof or action approval.
 */
type Color='white'|'green'|'yellow'|'brown'|'black';
const colors:readonly {name:Color;positive:RegExp;negated:RegExp}[]=[
 {name:'white',positive:/(?:发白|变白|乳白|白色|白浊|白蒙)/u,
  negated:/(?:没有|并非|不是|不呈|非).{0,4}(?:白色|发白|乳白)/u},
 {name:'green',positive:/(?:发绿|变绿|绿色|绿水|绿浊|水绿)/u,
  negated:/(?:没有|并非|不是|不呈|非).{0,4}(?:绿色|发绿|绿水)/u},
 {name:'yellow',positive:/(?:发黄|变黄|黄色|黄水|黄浊)/u,
  negated:/(?:没有|并非|不是|不呈|非).{0,4}(?:黄色|发黄)/u},
 {name:'brown',positive:/(?:发褐|褐色|棕色|茶色|发棕)/u,
  negated:/(?:没有|并非|不是|不呈|非).{0,4}(?:褐色|棕色|发褐)/u},
 {name:'black',positive:/(?:发黑|黑色|乌黑|墨色)/u,
  negated:/(?:没有|并非|不是|不呈|非).{0,4}(?:黑色|发黑)/u},
];
const WATER_SUBJECT=/(?:整缸水|缸水|水体|水色|水(?!草|族|泵|温|流|质|面|晶|平)|整缸)/u;
/** Colors only count when in a clause describing water itself,
 * not the color of leaves, glass, individual fish or attached algae. */
const waterColorReport=(text:string):Set<Color>=>{
 const reported=new Set<Color>();
 for(const clause of text.split(/[，,。；;！!?]/u)){
  if(!WATER_SUBJECT.test(clause))continue;
  for(const c of colors){
   if(c.positive.test(clause)&&!c.negated.test(clause))reported.add(c.name);
  }
 }
 return reported;
};
export const aquaObservedSourceAttributesCompatible=(
 userQuestion:string,sourceObservation:string,
):boolean=>{
 const userColors=waterColorReport(userQuestion);
 const sourceColors=waterColorReport(sourceObservation);
 if(!userColors.size||!sourceColors.size)return true; // unknown != contradiction
 // A user comparing multiple appearances is requesting differentiation.
 if(userColors.size>1&&/(?:还是|或|对比|区分|区别|还是|vs\.?)/iu.test(userQuestion))
  return true;
 return [...userColors].some(c=>sourceColors.has(c));
};
