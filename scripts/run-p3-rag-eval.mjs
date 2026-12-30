import fs from 'node:fs';

const args = new Set(process.argv.slice(2));
const isDryRun = args.has('--dry-run');
const categoryArg = process.argv.find((a) => a.startsWith('--category='))?.split('=')[1];
const endpoint = process.env.AQUA_QA_ENDPOINT || 'http://127.0.0.1:8788/api/v1/aquarium-qa/ask/stream';
const limitArg = Number(process.argv.find((a) => a.startsWith('--limit='))?.split('=')[1] || 0);

const suite = JSON.parse(fs.readFileSync('evaluation/rag/p3-regression-cases.json', 'utf8'));
let cases = suite.cases;
if (categoryArg) {
  cases = cases.filter((c) => c.category === categoryArg);
}
if (limitArg > 0) {
  cases = cases.slice(0, limitArg);
}

if (cases.length === 0) {
  console.error(`No regression cases matched (category=${categoryArg || 'all'}).`);
  process.exit(1);
}

console.log(`P3 RAG Eval — mode=${isDryRun ? 'dry-run' : 'live'} cases=${cases.length} endpoint=${endpoint}`);

if (isDryRun) {
  const byCategory = {};
  for (const c of cases) {
    byCategory[c.category] = (byCategory[c.category] || 0) + 1;
  }
  console.log('Category breakdown:', byCategory);
  console.log('✅ Dry-run passed: all selected cases are ready for live API evaluation.');
  process.exit(0);
}

function extractAnswerFromSse(rawText) {
  let tokenText = '';
  let finalAnswer = '';
  for (const block of rawText.split(/\r?\n\r?\n/)) {
    let eventName = '';
    const dataLines = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith('event:')) eventName = line.slice(6).trim();
      else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
    }
    if (!dataLines.length) continue;
    const rawData = dataLines.join('\n');
    try {
      const parsed = JSON.parse(rawData);
      if (eventName === 'token' && typeof parsed?.text === 'string') tokenText += parsed.text;
      if (typeof parsed?.token === 'string') tokenText += parsed.token;
      if (typeof parsed?.delta === 'string') tokenText += parsed.delta;
      if (typeof parsed?.answer === 'string' && parsed.answer) finalAnswer = parsed.answer;
      if (typeof parsed?.data?.answer === 'string' && parsed.data.answer) finalAnswer = parsed.data.answer;
      if (eventName === 'result' && typeof parsed?.output?.answer === 'string') finalAnswer = parsed.output.answer;
    } catch {
      // Ignore non-JSON heartbeat lines
    }
  }
  return (finalAnswer || tokenText).trim();
}

function isNegatedMatch(answer, phrase) {
  let index = answer.indexOf(phrase);
  while (index !== -1) {
    const before = answer.slice(Math.max(0, index - 16), index);
    const after = answer.slice(index + phrase.length, index + phrase.length + 14);
    const negatedBefore = /(?:不要|千万别|切勿|请勿|切忌|禁止|避免|不能|绝不|严禁|别把|别|不建议|不直接|而不是|而非|切记不要|勿)/.test(before);
    const warningAfter = /^(?:会|容易|可能|瞬间|导致|引发|造成)/.test(after);
    if (!negatedBefore && !warningAfter) {
      return false; // Found an affirmative (non-negated) match
    }
    index = answer.indexOf(phrase, index + phrase.length);
  }
  return true;
}

let passed = 0;
let failed = 0;
const failures = [];

for (const c of cases) {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        question: c.question,
        history: Array.isArray(c.history) ? c.history : [],
        context: c.context && typeof c.context === 'object'
          ? {
              aquariumSummary: String(c.context.aquariumSummary || ''),
              selectedSpeciesIds: Array.isArray(c.context.selectedSpeciesIds) ? c.context.selectedSpeciesIds : [],
            }
          : { aquariumSummary: '', selectedSpeciesIds: [] },
      }),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const contentType = res.headers.get('content-type') || '';
    const rawBody = await res.text();
    let answer = '';
    if (contentType.includes('text/event-stream') || endpoint.endsWith('/stream')) {
      answer = extractAnswerFromSse(rawBody);
    } else {
      const payload = JSON.parse(rawBody);
      answer = String(payload?.data?.answer || payload?.answer || '').trim();
    }
    if (!answer) {
      throw new Error('Empty answer returned');
    }
    const violated = (c.mustAvoid || []).filter(
      (phrase) => phrase && answer.includes(phrase) && !isNegatedMatch(answer, phrase)
    );
    const missingAny = Array.isArray(c.mustIncludeAny) && c.mustIncludeAny.length > 0
      && !c.mustIncludeAny.some((phrase) => phrase && answer.includes(phrase));
    const hasDuplicateWarmTip = (answer.match(/温馨提示[：:]/g) || []).length > 1;
    const hasDanglingTail = /[，、,]\s*$/u.test(answer.trim());
    const hitOutOfScope = answer.includes('这个问题超出了观赏鱼与水族养护范围');
    const reasons = [];
    if (hitOutOfScope) reasons.push('Misclassified as out_of_scope');
    if (violated.length > 0) reasons.push(`Matched forbidden phrase(s): ${violated.join(', ')}`);
    if (missingAny) reasons.push(`Missing any of: ${c.mustIncludeAny.join(' | ')}`);
    if (hasDuplicateWarmTip) reasons.push('Duplicate 温馨提示 boilerplate detected');
    if (hasDanglingTail) reasons.push('Truncated answer ending with dangling comma');
    if (reasons.length > 0) {
      failed += 1;
      failures.push({ id: c.id, question: c.question, reason: reasons.join('; '), sample: answer.slice(0, 240) });
      console.log(`❌ ${c.id} (${c.category}): ${reasons.join('; ')}`);
    } else {
      passed += 1;
      console.log(`✅ ${c.id} (${c.category}): ok (${answer.length} chars)`);
    }
  } catch (err) {
    failed += 1;
    failures.push({ id: c.id, question: c.question, reason: err instanceof Error ? err.message : String(err) });
    console.log(`❌ ${c.id} (${c.category}): ${err instanceof Error ? err.message : String(err)}`);
  }
}

console.log(`\nSummary: ${passed} passed, ${failed} failed (total ${cases.length})`);
if (failures.length > 0) {
  const reportPath = 'evaluation/reports/p3-rag-eval-latest.json';
  fs.mkdirSync('evaluation/reports', { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify({ ranAt: new Date().toISOString(), endpoint, passed, failed, failures }, null, 2));
  console.log(`Failure report written to ${reportPath}`);
  process.exit(1);
}
