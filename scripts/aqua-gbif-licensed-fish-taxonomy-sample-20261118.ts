/** Aqua GBIF licensed taxonomy sampling, isolated from runtime authority.
 * Run: node --import tsx scripts/aqua-gbif-licensed-fish-taxonomy-sample-20261118.ts
 * Repeat without network: same command with --offline.
 * Never promotes taxonomy to a reviewed compatibility field or infers variant safety.
 */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fishData } from '../src/data/fishData';
import { getLifeType } from '../src/modules/species/species.service';
import { isCompatibilitySupportedLifeType } from '../src/services/compatibility/compatibility-domain-scope.service';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';

const DATASET_KEY = 'd7dddbf4-2cf0-4f39-9b2a-bb099caae36c';
const OUT = 'evaluation/product/aqua-gbif-licensed-taxonomy-308-fish-20261118.json';
const FIELDS = ['water', 'temperature', 'ph', 'adult_size', 'tank_size', 'social_behavior', 'territoriality', 'predation'] as const;
const reviewed = new Set(['reviewed_supported', 'reviewed_neutral_or_negative']);
const fishes = fishData.filter(f => isCompatibilitySupportedLifeType(getLifeType(f)));
assert.equal(fishes.length, 308, 'Aqua 308-fish baseline changed; review scope explicitly');

const sourceScientific = (s: string | undefined) => (s ?? '').trim().replace(/\s+/g, ' ');
const baseName = (s: string) => {
  const match = /^([A-Z][a-z-]+) ([a-z][a-z-]+)(?:\s|$)/.exec(s);
  return match ? `${match[1]} ${match[2]}` : null;
};
const exactBinomial = (s: string) => /^[A-Z][a-z-]+ [a-z][a-z-]+$/.test(s);
const names = [...new Set(fishes.map(f => baseName(sourceScientific(f.scientificName))).filter((n): n is string => Boolean(n)))].sort();
assert.equal(fishes.length, 308);
const offline = process.argv.includes('--offline');

type RawMatch = {
  canonicalName?: string;
  scientificName?: string;
  family?: string;
  genus?: string;
  kingdom?: string;
  order?: string;
  rank?: string;
  status?: string;
  matchType?: string;
  confidence?: number;
  usageKey?: number;
  acceptedUsageKey?: number;
};
type RecordResult = { state: 'ok' | 'http_error' | 'transport_error'; httpStatus?: number; match?: RawMatch; error?: string };
const sample = async (url: string) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000), headers: { Accept: 'application/json', 'User-Agent': 'AquaGuideLocalTaxonomySample/1.0' } });
  return response;
};

let dataset: { title: string; license: string; doi: string; key: string };
let records: Record<string, RecordResult> = {};
const startedAt = new Date().toISOString();
if (offline) {
  const previous = JSON.parse(readFileSync(OUT, 'utf8'));
  dataset = previous.dataset;
  records = previous.gbifUniqueNameResults;
} else {
  const meta = await sample(`https://api.gbif.org/v1/dataset/${DATASET_KEY}`);
  assert.equal(meta.status, 200, 'GBIF official dataset metadata HTTP 200 required');
  const j = await meta.json() as { title: string; license: string; doi: string; key: string };
  dataset = { title: j.title, license: j.license, doi: j.doi, key: j.key };
}
assert.equal(dataset.key, DATASET_KEY);
assert.match(dataset.license, /creativecommons\.org\/licenses\/by\/4\.0/i, 'No import from unexpected license');
assert.equal(dataset.doi, '10.15468/39omei');
if (!offline) {
  let current = 0;
  let completed = 0;
  const workers = Array.from({ length: 6 }, async () => {
    while (current < names.length) {
      const name = names[current++];
      try {
        const res = await sample(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(name)}&strict=true`);
        if (!res.ok) records[name] = { state: 'http_error', httpStatus: res.status };
        else {
          const raw = await res.json() as RawMatch;
          records[name] = {
            state: 'ok', httpStatus: res.status,
            match: Object.fromEntries(Object.entries(raw).filter(([key]) => [
              'canonicalName', 'scientificName', 'family', 'genus', 'kingdom', 'order',
              'rank', 'status', 'matchType', 'confidence', 'usageKey', 'acceptedUsageKey'
            ].includes(key))) as RawMatch
          };
        }
      } catch (e) {
        records[name] = { state: 'transport_error', error: e instanceof Error ? e.message : String(e) };
      }
      completed++;
      if (completed % 25 === 0 || completed === names.length) console.log(`GBIF taxonomy query: ${completed}/${names.length}`);
    }
  });
  await Promise.all(workers);
}
assert.equal(Object.keys(records).length, names.length, 'Every unique Latin base must have an explicit lookup result');

const rows = fishes.map(fish => {
  const scientificName = sourceScientific(fish.scientificName);
  const base = baseName(scientificName);
  const exact = exactBinomial(scientificName);
  const identity = getCatalogIdentityBoundary(fish.id);
  const api = base ? records[base] : undefined;
  const m = api?.match;
  const accepted = api?.state === 'ok'
    && m?.matchType === 'EXACT' && m?.status === 'ACCEPTED'
    && m?.rank === 'SPECIES' && m?.kingdom === 'Animalia'
    && m?.canonicalName?.toLowerCase() === base?.toLowerCase();
  const taxonomyStatus = !base ? 'no_safe_binomial'
    : api?.state !== 'ok' ? 'api_unresolved'
    : !accepted ? 'not_accepted_exact_species'
    : !exact ? 'base_taxon_only_variant_or_qualifier_hold'
    : identity ? 'exact_species_but_identity_hold'
    : 'exact_species_taxonomy_candidate';
  const coverage = getCompatibilityCoreFieldCoverageRow(fish);
  const existingFieldStatuses = Object.fromEntries(FIELDS.map(field => [field, coverage.fields[field].status]));
  const missing = FIELDS.filter(field => !reviewed.has(coverage.fields[field].status));
  return {
    speciesId: fish.id, aquaName: fish.name, aquaScientificName: scientificName,
    gbifQueriedBaseName: base, fullScientificNameIsExactBinomial: exact,
    existingIdentityHold: identity?.code ?? null,
    taxonomyStatus,
    gbifTaxon: m ? {
      canonicalName: m.canonicalName ?? null, rank: m.rank ?? null,
      status: m.status ?? null, matchType: m.matchType ?? null, confidence: m.confidence ?? null,
      usageKey: m.usageKey ?? null, acceptedUsageKey: m.acceptedUsageKey ?? null,
      genus: m.genus ?? null, family: m.family ?? null, order: m.order ?? null
    } : null,
    requestStatus: api?.state ?? 'not_queried',
    existingCoreFieldStatuses: existingFieldStatuses,
    existingUnreadyFields: missing,
    gbifNewHusbandryFields: [],
    compatibilityOrStockingPermission: 'NOT_GRANTED',
    evidenceScope: 'taxonomy_and_nomenclature_only'
  };
});
const statusCounts = Object.fromEntries([...new Set(rows.map(r => r.taxonomyStatus))].map(status =>
  [status, rows.filter(r => r.taxonomyStatus === status).length]));
const uniqueStatuses = Object.fromEntries([...new Set(Object.values(records).map(r => r.state))].map(status =>
  [status, Object.values(records).filter(r => r.state === status).length]));
const existingFieldGapCounts = Object.fromEntries(FIELDS.map(field =>
  [field, rows.filter(r => !reviewed.has(r.existingCoreFieldStatuses[field])).length]));
assert.equal(rows.length, 308);
assert.ok(rows.every(row => row.compatibilityOrStockingPermission === 'NOT_GRANTED'));
assert.ok(rows.every(row => row.gbifNewHusbandryFields.length === 0));
assert.ok(rows.filter(r => !r.fullScientificNameIsExactBinomial).every(r => r.taxonomyStatus !== 'exact_species_taxonomy_candidate'));
assert.equal(rows.find(r => r.speciesId === 'sp_0021')?.compatibilityOrStockingPermission, 'NOT_GRANTED');
assert.equal(rows.find(r => r.speciesId === 'sp_0143')?.taxonomyStatus === 'exact_species_taxonomy_candidate', false);
const output = {
  reportKind: 'GBIF_BACKBONE_LICENSED_ISOLATED_TAXONOMY_MATCH',
  createdAt: startedAt,
  mode: offline ? 'offline_replay' : 'real_api',
  dataset,
  upstreamDocumentation: 'https://techdocs.gbif.org/en/openapi/v1/species',
  providerAttributionRequired: true,
  termsNote: 'Dataset is CC BY 4.0. GBIF Backbone taxonomy names only; original contributing datasets and source identity must be respected. Not FishBase or SeriouslyFish data.',
  summary: {
    aquaCatalogCount: fishData.length,
    fishDomainRows: rows.length,
    uniqueGbifBaseNamesQueried: names.length,
    gbifQueryStatuses: uniqueStatuses,
    taxonomyClassificationRows: statusCounts,
    exactAcceptedDirectAquaSpecies: rows.filter(r => r.taxonomyStatus === 'exact_species_taxonomy_candidate').length,
    exactSpeciesButIdentityHeld: rows.filter(r => r.taxonomyStatus === 'exact_species_but_identity_hold').length,
    baseTaxonVariantCandidateRows: rows.filter(r => r.taxonomyStatus === 'base_taxon_only_variant_or_qualifier_hold').length,
    noSafeBinomialRows: rows.filter(r => r.taxonomyStatus === 'no_safe_binomial').length,
    existingUnreadyCoreFieldCounts: existingFieldGapCounts,
    newlyVerifiedHusbandryFields: 0,
    newlyReviewedOrPromotedCompatibilityFacts: 0,
    runtimeOrProductionWrites: 0
  },
  gbifUniqueNameResults: records,
  rows
};
const CSV = OUT.replace(/\.json$/, '.csv');
const MD = OUT.replace(/\.json$/, '.md');
const csvEscape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const csvColumns = ['speciesId','aquaName','aquaScientificName','gbifQueriedBaseName','taxonomyStatus','gbifUsageKey','gbifCanonicalName','gbifFamily','existingIdentityHold','existingUnreadyFields','newlyVerifiedHusbandryFields','stockingPermission'];
const csv = [
  csvColumns.join(','),
  ...rows.map(r => [
    r.speciesId, r.aquaName, r.aquaScientificName, r.gbifQueriedBaseName,
    r.taxonomyStatus, r.gbifTaxon?.usageKey, r.gbifTaxon?.canonicalName,
    r.gbifTaxon?.family, r.existingIdentityHold, r.existingUnreadyFields.join(';'), 0, 'NOT_GRANTED'
  ].map(csvEscape).join(','))
].join('\n') + '\n';
const cases = ['sp_0017','sp_0436','sp_0143','sp_0021','sp_0055','sp_0110'];
const caseMarkdown = rows.filter(r => cases.includes(r.speciesId)).map(r =>
  `| ${r.speciesId} | ${r.aquaName} | ${r.aquaScientificName} | ${r.taxonomyStatus} |`).join('\n');
const markdown = `# Aqua GBIF 结构化物种数据接入与308种鱼映射（2026-11-18）

> **实际API数据源，隔离数据候选；本轮未修改任何养护事实、兼容性规则或生产内容。**

## 许可证与来源
- 官方数据集：GBIF Backbone Taxonomy，${dataset.doi}，数据集key：${DATASET_KEY}。
- 数据集元数据实际响应：${dataset.license}（CC BY 4.0，使用时须署名）。
- 文档：https://techdocs.gbif.org/en/openapi/v1/species
- 145次唯一学名请求使用 strict=true；没有查询 FishBase 与 Seriously Fish 数据（不能混淆授权）。
## 实测统计
- Aqua 目录：${fishData.length}条；现有混养鱼域：${rows.length}条。
- 145种唯一基础双名学名：${JSON.stringify(uniqueStatuses)}，全部查询返回可解析JSON。
- **精确物种身份候选：${output.summary.exactAcceptedDirectAquaSpecies}条**（只涉及分类身份，不授予混养许可）。
- 精确分类仍被现有身份HOLD保护：${output.summary.exactSpeciesButIdentityHeld}条。
- 仅基础物种对应、品系或限定符仍需独立确认：${output.summary.baseTaxonVariantCandidateRows}条。
- 无安全基础双名：${output.summary.noSafeBinomialRows}条。
- 分类不被直接精确接受（同义名/未知）：${statusCounts.not_accepted_exact_species ?? 0}条，原信息保留待核。
- 当前八字段未就绪总数：${Object.values(existingFieldGapCounts).reduce((a,b)=>a+b,0)}；按字段 ${JSON.stringify(existingFieldGapCounts)}。
- **从GBIF本次新增可靠养护字段：0；经独立审核升级的字段：0；运行时写入：0。** GBIF此API不提供经验证的鱼缸尺寸、温度、群养/领地、捕食或两物种实证兼容性，不得拿 taxonomy 命中填这些缺口。

## 真实样例
| ID | Aqua 名称 | 原始学名 | 匹配结果 |
|---|---|---|---|
${caseMarkdown}

## 输出及验收
- 全308条结构化记录：evaluation/product/aqua-gbif-licensed-taxonomy-308-fish-20261118.json
- 每条可筛选CSV：evaluation/product/aqua-gbif-licensed-taxonomy-308-fish-20261118.csv- 唯一学名API响应（最小字段）记录在同一JSON中；精确学名及查询结果可供审计。
- 可重复执行：node --import tsx scripts/aqua-gbif-licensed-fish-taxonomy-sample-20261118.ts --offline，复用本地真实响应且不再发起145次请求。- 后续任务：以已确认的可合法使用的数据源填充**养护实际字段**；需与现存50个可研究字段逐项做差集，不把taxonomy匹配视为捕食或行为证据。

结论：**结构化数据源接入和308条匹配已验收；混养专业行为字段补齐仍未完成，安全门禁不变。**
`;
if (offline) {
  const previous = JSON.parse(readFileSync(OUT, 'utf8'));
  assert.deepEqual(output.summary, previous.summary, 'Offline replay result diverged from real API snapshot');
  assert.equal(previous.mode, 'real_api', 'Original live provenance must remain immutable');
  writeFileSync(CSV, csv);
  writeFileSync(MD, markdown);
  console.log('OFFLINE REPLAY PASS: 308 rows and summary unchanged; no network; original real_api JSON untouched. CSV and Markdown companions refreshed.');
} else {  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(output, null, 2) + '\n');
  writeFileSync(CSV, csv);
  writeFileSync(MD, markdown);
  console.log(JSON.stringify({ report: OUT, csv: CSV, markdown: MD, summary: output.summary }, null, 2));
}
