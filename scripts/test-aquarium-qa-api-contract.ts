import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const routeSource = readFileSync(resolve(import.meta.dirname, '../apps/api/src/routes/aquarium-qa.ts'), 'utf8');
const indexSource = readFileSync(resolve(import.meta.dirname, '../apps/api/src/routes/index.ts'), 'utf8');
const assistantSource = readFileSync(resolve(import.meta.dirname, '../src/modules/assistant/assistant.service.ts'), 'utf8');
const searchPageSource = readFileSync(resolve(import.meta.dirname, '../src/pages/Search.tsx'), 'utf8');
const devRunnerSource = readFileSync(resolve(import.meta.dirname, 'dev-with-api.mjs'), 'utf8');

assert.match(routeSource, /aquariumQaRouter\.post\('\/aquarium-qa\/ask'/);
assert.match(indexSource, /import \{ aquariumQaRouter \} from '\.\/aquarium-qa'/);
assert.match(indexSource, /v1Router\.use\(aquariumQaRouter\)/);
assert.match(routeSource, /FeedbackRateLimiter/);
assert.match(routeSource, /MAX_QA_REQUESTS_PER_HOUR = 20/);
assert.match(routeSource, /request\.ip \|\| 'anonymous'/);
assert.match(routeSource, /RATE_LIMITED/);
assert.match(assistantSource, /apiRequest<AssistantAskOutput>\('\/aquarium-qa\/ask'/);
assert.doesNotMatch(assistantSource, /aiService\.ask/);
assert.doesNotMatch(assistantSource, /fishData\.map/);
assert.match(searchPageSource, /问 Aqua/);
assert.match(searchPageSource, /assistantService\.ask/);
assert.match(searchPageSource, /qaResult\.sources/);
// A static route import is insufficient when the local API process stays alive after edits.
// The local dev launcher must restart the API on imported route/service changes.
assert.match(devRunnerSource, /spawn\(tsxBin, \['watch', 'apps\/api\/src\/index\.ts'\]/);

console.log('Aquarium Q&A API contract PASS: user route mounted, public cost rate-limited, frontend uses grounded API, and Search exposes explicit Ask Aqua action');
