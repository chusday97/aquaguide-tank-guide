/** Natural language biological field intent, not a question-answer template.
 * Reviewed social territory facts cannot answer 'how to recognize spawning'. */
export const asksSpeciesReproductiveSigns=(question:string):boolean=>
 /(?:产卵|繁殖|配对|护卵|筑巢|孵卵|生娃|生崽)/u.test(question)
 &&/(?:迹象|征兆|判断|识别|怎么看|怎么知道|是否|有没有)/u.test(question)
 &&!/(?:领地和攻击|领地行为|攻击行为|混养|追咬问题)/u.test(question);
