#!/usr/bin/env python3
"""Publisher-first direct pair evidence discovery for Aqua.
Uses a SMALL allowlist of already-targeted gaps, reuses Aqua's species identities.
Original third-party HTML remains in memory only; save SHA + <=22-word locator.
Never turns source prose or computed compatibility into an approved PairRule.
No LLM, embeddings, prompt guesses, credentials, source-bulk harvesting or DB writes.
"""
from __future__ import annotations

from datetime import datetime, timezone
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / 'evaluation/product/aqua-direct-pair-publisher-candidates-20261121.json'

# Directly sourced, explicitly named pair gaps. Priority is a product/use-case
# proxy from existing preset species and follow-up cases, NOT measured traffic.
# FishBase/GBIF taxon profiles do not themselves prove two-fish cohabitation.
# List each published document once, with all its relevant pair mentions.
SOURCES = [
    {
        'id': 'aquariumcoop-guppy-care-pair',
        'publisher': 'Aquarium Co-Op',
        'url': 'https://www.aquariumcoop.com/blogs/aquarium/guppy-care-guide',
        'knownSubjectTaxon': 'Poecilia reticulata',
        'targets': [
            dict(pair=['sp_0431', 'sp_0436'],
                 subject='Poecilia reticulata', target='Paracheirodon innesi',
                 terms=['neon tetras', 'keep them with'], priority=1,
                 cohort='existing-ui-quick-pair', context='peaceful community tank'),
        ]
    },
    {
        'id': 'aquariumcoop-cardinal-care-pair',
        'publisher': 'Aquarium Co-Op',
        'url': 'https://www.aquariumcoop.com/blogs/aquarium/cardinal-tetra',
        'knownSubjectTaxon': 'Paracheirodon axelrodi',
        'targets': [
            dict(pair=['sp_0432', 'sp_0448'],
                 subject='Paracheirodon axelrodi', target='Mikrogeophagus ramirezi',
                 terms=['german blue rams', 'pair them with'], priority=2,
                 cohort='popular-warm-water-case', context='warm water, adulthood; territorial spawning requires separate review'),
        ],
    },
    {
        'id': 'aquariumcoop-colorful-ram-pair',
        'publisher': 'Aquarium Co-Op',
        'url': 'https://www.aquariumcoop.com/blogs/aquarium/top-10-colorful-fish',
        'knownSubjectTaxon': 'Mikrogeophagus ramirezi',
        'targets': [
            dict(pair=['sp_0432', 'sp_0448'],
                 subject='Mikrogeophagus ramirezi', target='Paracheirodon axelrodi',
                 terms=['cardinal tetras', 'possible tank mates'], priority=2,
                 cohort='popular-warm-water-case', context='warm-water group tank; no breeding-stage blanket permission'),
        ],
    },
    {
        'id': 'aquariumcoop-cherry-shrimp-tankmates',
        'publisher': 'Aquarium Co-Op',
        'url': 'https://www.aquariumcoop.com/blogs/aquarium/cherry-shrimp-tankmates',
        'knownSubjectTaxon': 'Neocaridina davidi',
        'targets': [
            dict(pair=['sp_0027', 'sp_0053'],
                 subject='Neocaridina davidi', target='Corydoras pygmaeus',
                 terms=['pygmy catfish', 'adult shrimp alone'], priority=3,
                 cohort='fish-invertebrate-future-lane', context='adult shrimp; vulnerable fry; variant identity review required'),
            dict(pair=['sp_0027', 'sp_0436'],
                 subject='Neocaridina davidi', target='Poecilia reticulata',
                 terms=['guppies', 'cherry shrimp together'], priority=4,
                 cohort='fish-invertebrate-future-lane', context='20-gallon tank, giant Java moss; adult/fry risk and identity review'),
        ],
    },
]

# Broad popular comparisons without exact direct positive support remain gaps.
WATCHLIST = [
    dict(pair=['sp_0017', 'sp_0431'], name='阿卡西短鲷 + 红绿灯', reason='No verified exact positive A. agassizii x P. innesi relation; generic dwarf-cichlid advice is insufficient.'),
    dict(pair=['sp_0431', 'sp_0443'], name='红绿灯 + 熊猫鼠', reason='Generic Corydoras tankmate advice is not exact C. panda evidence.'),
    dict(pair=['sp_0431', 'sp_0432'], name='红绿灯 + 宝莲灯', reason='Existing caution rule is field overlap, not verified positive direct pair; do not upgrade.'),
    dict(pair=['sp_0436', 'sp_0439'], name='孔雀鱼 + 虎皮鱼', reason='Existing reviewed direct negative fin-nipping pair; never override.'),
]

def norm(value: str) -> str:
    return re.sub(r'\s+', ' ', value.replace('\xa0', ' ')).strip()

class CompactPublisherParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.collect_p = False
        self.depth = 0
        self.fragments: list[str] = []
        self.paragraphs: list[str] = []

    def handle_starttag(self, tag, attrs):
        if tag == 'p':
            self.collect_p = True
            self.depth = 1
            self.fragments = []
        elif self.collect_p:
            self.depth += 1

    def handle_endtag(self, tag):
        if not self.collect_p:
            return
        self.depth -= 1
        if tag == 'p' or self.depth <= 0:
            value = norm(''.join(self.fragments))
            if len(value) >= 45:
                self.paragraphs.append(value)
            self.collect_p = False
            self.depth = 0

    def handle_data(self, data):
        if self.collect_p:
            self.fragments.append(data)

def short_quote(text: str, anchor: str, max_words: int = 22) -> str:
    # Only a locator; Reviewer must read the original paragraph and risk context.
    words = text.split()
    needle = anchor.casefold().split()
    at = 0
    for i in range(len(words)):
        if needle[0] in words[i].casefold():
            at = i
            break
    start = max(0, at - 7)
    return ' '.join(words[start: start + max_words])

def fetch_page(url: str) -> bytes:
    result = subprocess.run(
        ['curl', '-fLsS', '--max-time', '18', '-A', 'AquaGuideSourceReview/1.0', url],
        check=False, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=22)
    if result.returncode or len(result.stdout) < 3000:
        raise RuntimeError('publisher_fetch_failed: %s; curl code=%s' % (url, result.returncode))
    return result.stdout

def make_queue():
    seen = set()
    docs = []
    candidates = []
    for doc in SOURCES:
        if doc['url'] in seen:
            raise ValueError('duplicate publisher URL')
        seen.add(doc['url'])
        raw = fetch_page(doc['url'])
        parsed = CompactPublisherParser()
        parsed.feed(raw.decode('utf-8', errors='replace'))
        sha = sha256(raw).hexdigest()
        docs.append(dict(sourceId=doc['id'],publisher=doc['publisher'],url=doc['url'],
                         originalHtmlSha256=sha, originalBytesCount=len(raw),
                         rawOriginalPersisted=False, reuse='link_and_minimal_excerpt_only',
                         license='third_party_no_bulk_copy_permission_claimed',
                         reviewedPublisherMetadata=False))
        for target in doc['targets']:
            matched = [p for p in parsed.paragraphs if all(token in p.casefold() for token in target['terms'])]
            if not matched:
                candidates.append(dict(pair=target['pair'],priority=target['priority'],
                    cohort=target['cohort'],sourceId=doc['id'],status='SOURCE_GAP',
                    reasonCode='direct_relation_anchor_not_verified_in_current_publisher_bytes',
                    promotionAllowed=False, reviewedPairRule=False))
                continue
            paragraph = min(matched, key=len)
            candidates.append(dict(
                pair=sorted(target['pair']), priority=target['priority'],
                cohort=target['cohort'], sourceId=doc['id'],sourceUrl=doc['url'],
                subjectScientificName=target['subject'], targetScientificName=target['target'],
                relationLocator=short_quote(paragraph, target['terms'][0]),
                originalParagraphSha256=sha256(paragraph.encode('utf-8')).hexdigest(),
                originalHtmlSha256=sha, relationAnchorCount=len(matched),
                claimedScopeFromSource=target['context'],
                status='SOURCE_LOCATED_REVIEW_REQUIRED', reasonCode='independent_relation_review_not_run',
                reviewerChecklist=['identity', 'exact_pair_relation', 'scope',
                                   'lifecycles', 'environment', 'counter_evidence',
                                   'source_license', 'verdict_direction'],
                independentReviewer=dict(status='NOT_RUN',reviewerId=None,reviewedOriginalSha256=None),
                reviewedPairRule=False,promotionAllowed=False,writesAuthority=False))
    return dict(schemaVersion=1,kind='aqua_direct_pair_publisher_candidate_queue',
        generatedAt=datetime.now(timezone.utc).isoformat(), notUserTrafficRanking=True,
        sourceModel='trusted_publisher_original_pages_small_allowlist',
        extractionModel='deterministic_exact_relation_anchors_no_llm',
        sourceRecheckedFromLivePublisher=True, sourceCount=len(docs),sources=docs,
        directRelationLocations=candidates,
        watchlist=[dict(**p,verdict='HOLD_OR_EXISTING_NEGATIVE',writesAuthority=False)
                   for p in WATCHLIST],
        independentReviewerStatus='NOT_RUN',positivePairPromotions=0,
        promotionAllowed=False,writesAuthority=False,productionWrites=0)

def main():
    result = make_queue()
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n', encoding='utf-8')
    print(json.dumps({
        'kind':result['kind'],'sourceCount':result['sourceCount'],
        'located':sum(r['status']=='SOURCE_LOCATED_REVIEW_REQUIRED' for r in result['directRelationLocations']),
        'sourceGaps':sum(r['status']=='SOURCE_GAP' for r in result['directRelationLocations']),
        'pairs':sorted(set(tuple(row['pair']) for row in result['directRelationLocations'])),
        'independentReviewer':result['independentReviewerStatus'],
        'positivePromotions':result['positivePairPromotions'],
        'output':str(OUTPUT.relative_to(ROOT))
    },ensure_ascii=False))

if __name__ == '__main__':
    main()
