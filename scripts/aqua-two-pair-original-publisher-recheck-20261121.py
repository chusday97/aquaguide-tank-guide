#!/usr/bin/env python3
"""Recheck ONLY exact pair-source paragraphs and a relevant breeding/heat source.
Original publisher HTML stays in RAM. A changed pair paragraph fails closed.
Do not treat dynamic page shell SHA changes as a scientific revision.
"""
import importlib.util, json, hashlib, datetime
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent
spec=importlib.util.spec_from_file_location('a',ROOT/'scripts/aqua-direct-pair-publisher-source-scan-20261121.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
old=json.loads((ROOT/'evaluation/product/aqua-direct-pair-publisher-candidates-20261121.json').read_text())
source_by_id={s['sourceId']:s for s in old['sources']}
targets=[
 ('aquariumcoop-guppy-care-pair',['neon tetras','keep them with'],'pair'),
 ('aquariumcoop-cardinal-care-pair',['german blue rams','pair them with'],'pair'),
]
rows=[]
for source_id,terms,kind in targets:
 source=source_by_id[source_id]
 expected=[r for r in old['directRelationLocations'] if r['sourceId']==source_id]
 assert len(expected)==1
 raw=m.fetch_page(source['url'])
 parsed=m.CompactPublisherParser()
 parsed.feed(raw.decode('utf8',errors='replace'))
 matches=[p for p in parsed.paragraphs if all(t in p.casefold() for t in terms)]
 assert matches,'publisher_relation_missing:'+source_id
 para=min(matches,key=len)
 actual_digest=hashlib.sha256(para.encode()).hexdigest()
 assert actual_digest==expected[0]['originalParagraphSha256'],'PUBLISHER_RELATION_CHANGED_HOLD:'+source_id
 rows.append({
  'sourceId':source_id,'role':kind,'publisherUrl':source['url'],
  'catalogPair':sorted(expected[0]['pair']),
  'originHtmlSha256AtDiscovery':source['originalHtmlSha256'],
  'originHtmlSha256Now':hashlib.sha256(raw).hexdigest(),
  'htmlShellChanged':hashlib.sha256(raw).hexdigest()!=source['originalHtmlSha256'],
  'originalRelationParagraphSha256':actual_digest,
  'originalRelationParagraphUnchanged':True,
  'locatorMax22Words':m.short_quote(para,terms[0]),
  'fullArticlePersisted':False,'paragraphPersisted':False,
  'reviewerScientificallyApproved':False,
 })
url='https://www.aquariumcoop.com/blogs/aquarium/ram-cichlid-care-guide'
raw=m.fetch_page(url)
parsed=m.CompactPublisherParser()
parsed.feed(raw.decode('utf8',errors='replace'))
for source_id,needles,label in [
 ('aquariumcoop-ram-routine-heat',['84-86°F','29-30°C'],'ideal_warm_water'),
 ('aquariumcoop-ram-breeding-territory',['feisty','eggs'],'egg_defense'),
 ('aquariumcoop-ram-fry-predation',['eggs may get eaten','community tank'],'fry_or_egg_risk'),
]:
 matches=[p for p in parsed.paragraphs if all(t.casefold() in p.casefold() for t in needles)]
 assert matches,'RELEVANT_RAM_PUBLISHER_PARAGRAPH_MISSING:'+source_id
 para=min(matches,key=len)
 rows.append({
  'sourceId':source_id,'role':label,'publisherUrl':url,
  'catalogPair':['sp_0432','sp_0448'],
  'originHtmlSha256Now':hashlib.sha256(raw).hexdigest(),
  'originalRelationParagraphSha256':hashlib.sha256(para.encode()).hexdigest(),
  'originalRelationParagraphUnchanged':True,
  'locatorMax22Words':m.short_quote(para,needles[0]),
  'fullArticlePersisted':False,'paragraphPersisted':False,
  'reviewerScientificallyApproved':False,
 })
assert all(len(r['locatorMax22Words'].split())<=22 for r in rows)
out={
 'schemaVersion':1,'kind':'aqua_two_pair_original_publisher_paragraph_recheck',
 'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),
 'publisherPagesFetched':3,'exactParagraphsChecked':len(rows),
 'fullOriginalHTMLPersisted':False,'publisherOriginalParagraphsPersisted':False,
 'licenseToRepublishLongExcerptsGranted':False,
 'copyrightLimitedToUrlHashAndShortLocator':True,
 'scientificPositiveAuthorityGranted':False,
 'rows':rows}
dst=ROOT/'evaluation/product/aqua-two-pair-publisher-paragraph-recheck-20261121.json'
dst.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print('AQUA_TWO_PAIR_PUBLISHER_ORIGINAL_RECHECK_PASS',json.dumps({
 'pages':3,'paragraphs':len(rows),
 'scopes':[r['role'] for r in rows],
 'fullOriginalPersisted':False,'positivePairAuthority':False,
 'output':str(dst.relative_to(ROOT))
},ensure_ascii=False))
