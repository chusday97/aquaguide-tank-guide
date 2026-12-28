import { writeFileSync } from 'node:fs';
import { runAquaG3DocumentFirst, projectAquaG3DocumentResponse } from './aqua-rag-m0-document-first-runtime';

const originalFetch = globalThis.fetch;
globalThis.fetch = (resource, init) => {
  const url = new URL(typeof resource === 'string' || resource instanceof URL ? resource : resource.url);
  if (url.origin !== 'http://127.0.0.1:11434') throw new Error('Local evaluation allows only Ollama loopback');
  return originalFetch(resource, { ...init, redirect: 'error' });
};
const localModel = 'qwen3.5:9b';
const output = process.argv.slice(2).find(argument => argument.startsWith('--output='))?.slice('--output='.length);
if (!output) throw new Error('Provide a new evidence file with --output=PATH');
const cases = [
  { domain: 'disease', question: '鱼在水面侧着身子，想游下去又浮回来，这能说明它的浮力出了问题吗？' },
  { domain: 'water', question: '正常运转已久的鱼缸忽然发白，过滤没停，我看到的不只是漂浮碎屑。专业资料有哪些可能解释？' },
  { domain: 'care', question: '新放进缸里的水草叶片发黄变薄，几天后有的呈透明色。这种变化可能是什么？' },
  { domain: 'mixing', question: '鱼缸里原本互不打扰的鱼密度增大后开始争抢，这与密度可能有关系吗？' },
];
const rows = [];
for (const item of cases) {
  const start = performance.now();
  const calls = [];
  const signal = AbortSignal.timeout(28_000);
  try {
    const result = await runAquaG3DocumentFirst({
      question: item.question, historyUser: [], signal,
      unifiedHybridRetrieval: true, unifiedHybridProvider: 'ollama',
      shouldContinueAfterAuditedAttempt: () => false,
      generate: async (messages, modelSignal) => {
        const from = performance.now();
        try {
          const res = await fetch('http://127.0.0.1:11434/api/chat', {
            method:'POST', headers:{'content-type':'application/json'},
            body:JSON.stringify({model:localModel,messages,stream:false,think:false,format:'json',options:{temperature:0,num_predict:1000},keep_alive:'4m'}),
            signal: modelSignal ?? signal,
          });
          if (!res.ok) throw Error('LOCAL_MODEL_HTTP_'+res.status);
          const body = await res.json();
          if (!body.message?.content?.trim()) throw Error('LOCAL_MODEL_EMPTY');
          return body.message.content;
        } finally { calls.push(Math.round(performance.now()-from)); }
      },
    });
    const answer = projectAquaG3DocumentResponse(result);
    rows.push({ ...item, status:result.status, complete:result.completeForQuestion??false, claims:result.claims.length,
      sourceIds:answer?.sourceIds??[], answer:answer?.text??null, modelCallsMs:calls, elapsedMs:Math.round(performance.now()-start) });
  } catch (error) {
    rows.push({ ...item, status:signal.aborted?'deadline':'error', error:error instanceof Error?error.message:String(error), modelCallsMs:calls, elapsedMs:Math.round(performance.now()-start) });
  }
  console.log(JSON.stringify(rows.at(-1)));

}

writeFileSync(output, JSON.stringify({ localModel, deadlineMs: 28000, firstAnswerSmokeOnly: true, rows }, null, 2) + '\n', { flag: 'wx' });
