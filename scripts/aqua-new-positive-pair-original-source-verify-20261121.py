#!/usr/bin/env python3
"""Only source-verified *direct* pair-mention atoms for the reviewed-screen shortlist.
No LLM, no generated prose, no stored publisher full articles, no live DB.
Original publisher paragraphs are reloaded in RAM, with SHA-256 and short
locator only, and source-specific language/heading context verified.
"""
import hashlib, html, json, re, datetime
from pathlib import Path
import importlib.util

ROOT=Path(__file__).resolve().parent.parent
spec=importlib.util.spec_from_file_location('extract',ROOT/'scripts/aqua-direct-pair-publisher-source-scan-20261121.py')
mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
screen=json.loads((ROOT/'evaluation/product/aqua-reviewed-harmonious-pair-screening-20261121.json').read_text())
assert screen['positivePairRulesAfter']==0 and screen['promotionAllowed'] is False
screened={r['pairKey']:r for r in screen['chosenPairs']}
def digest(txt):
 return hashlib.sha256(txt.encode('utf-8') if isinstance(txt,str) else txt).hexdigest()
def plaintext(src):
 return mod.norm(html.unescape(re.sub(r'(?is)<[^>]+>',' ',src)))
def short(text,needle):
 return mod.short_quote(text,needle,max_words=18)

sources=[
 {'sourceId':'aquainfo-ember-tetra-direct-named-tankmates',
  'publisher':'AquaInfo',
  'sourceUrl':'https://aquainfo.nl/en/article/hyphessobrycon-amandae-ember-tetra/',
  'rightsUrl':'https://aquainfo.nl/en/terms-and-conditions/',
  'sourceSubjectScientificName':'Hyphessobrycon amandae',
  'sourceSubjectCatalogIds':['sp_0114','sp_0469']},
 {'sourceId':'fishkeepers-handbook-whitecloud-direct-zebra',
  'publisher':'Fishkeepers Handbook',
  'sourceUrl':'https://fishkeepershandbook.com/temperate-fish/white-cloud-mountain-minnow-care/',
  'rightsUrl':None,
  'sourceSubjectScientificName':'Tanichthys albonubes',
  'sourceSubjectCatalogIds':['sp_0434']}
]
result_rows=[]
source_meta=[]
for s in sources:
 raw=mod.fetch_page(s['sourceUrl'])
 text=raw.decode('utf8',errors='replace')
 source_meta.append({**s,'fetchedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),
   'sha256OriginalHtml':digest(raw),'htmlByteLength':len(raw),
   'fullPublisherHtmlPersisted':False,'longOriginalTextPersisted':False,
   'commercialSourceRightsPermissionRecorded':False,'rightsDecision':'LINK_AND_SHORT_LOCATOR_ONLY',
   'sourceTextNotYetScientificallyReviewed':True})
 if s['publisher']=='AquaInfo':
  assert s['sourceSubjectScientificName'].lower() in text.lower(),'subject taxon not present in original HTML'
  pattern=r'(?is)<p\b[^>]*>\s*Ember Tetras are peaceful fish.*?Suitable tank mates include:.*?</p>\s*<ul\b[^>]*>(.*?)</ul>'
  found=re.search(pattern,text)
  if not found: raise RuntimeError('SOURCE_SECTION_NOT_VERIFIED_AQUAINFO_EMBER_TANKMATES')
  li_list=[plaintext(m.group(1)) for m in re.finditer(r'(?is)<li\b[^>]*>(.*?)</li>',found.group(1))]
  assert len(li_list)>=4
  lead='Ember Tetras are peaceful fish. Suitable tank mates include:'
  for term,ids,scientific in [
    ('Pygmy Corydoras',['sp_0053','sp_0469'],'Corydoras pygmaeus'),
    ('Harlequin Rasbora',['sp_0468','sp_0469'],'Trigonostigma heteromorpha')
  ]:
   matches=[line for line in li_list if re.search(r'(?i)\b'+re.escape(term)+r'\b',line)]
   assert len(matches)==1,(term,matches)
   phrase=lead+' '+matches[0]
   key='__'.join(sorted(ids));assert key in screened
   result_rows.append({'pairKey':key,'catalogIds':sorted(ids),
    'scientificNames':screened[key]['exactScientificNames'],
    'sourceId':s['sourceId'],'originalPublisherUrl':s['sourceUrl'],
    'sourceSubjectScientificName':s['sourceSubjectScientificName'],
    'sourceNamedSecondFish':term,'namedTargetLatinFromCatalog':scientific,
    'atomSourceContext':'Under Suitable Tank Mates heading; item inside direct list',
    'sourceAtomSha256':digest(phrase),
    'sourceHtmlSha256':digest(raw),
    'shortLocatorMax18Words':short(phrase,term),
    'sourceNamesBothFish':True,
    'sourceExplicitApprovedForEveryTank':False,
    'identityExactCommonNameToLatinRequiresReviewer':True,
    'originalSourceScopedToPublisherSubject':True,
    'ageAndFryAndBreedingNotDemonstrated':True,
    'fullTextStored':False,'independentReviewerStatus':'NOT_RUN',
    'sourceReusePermissionRecorded':False,'positiveRulePermitted':False})
 else:
  assert 'White Cloud Mountain' in text
  h3s=[plaintext(match.group(1)) for match in re.finditer(r'(?is)<h3\b[^>]*>(.*?)</h3>',text)]
  assert any('Zebra Danios' in title for title in h3s),'specific h3 not found'
  pp=mod.CompactPublisherParser()
  pp.feed(text)
  paragraph_matches=[p for p in pp.paragraphs
     if 'Danios go great with Mountain Minnows' in p]
  assert len(paragraph_matches)==1,'direct paragraph relation unverified'
  para=paragraph_matches[0]
  assert 'similar care requirements' in para
  pair=['sp_0434','sp_0435'];key='__'.join(sorted(pair));assert key in screened
  result_rows.append({'pairKey':key,'catalogIds':sorted(pair),
   'scientificNames':screened[key]['exactScientificNames'],
   'sourceId':s['sourceId'],'originalPublisherUrl':s['sourceUrl'],
   'sourceSubjectScientificName':s['sourceSubjectScientificName'],
   'sourceNamedSecondFish':'Zebra Danios',
   'namedTargetLatinFromCatalog':'Danio rerio',
   'atomSourceContext':'Under Best tankmates for White Cloud Mountain Minnows? > Zebra Danios',
   'sourceAtomSha256':digest(para),
   'sourceHtmlSha256':digest(raw),
   'shortLocatorMax18Words':short(para,'Danios'),
   'sourceNamesBothFish':True,
   'sourceExplicitApprovedForEveryTank':False,
   'identityExactCommonNameToLatinRequiresReviewer':True,
   'originalSourceScopedToPublisherSubject':True,
   'ageAndFryAndBreedingNotDemonstrated':True,
   'fullTextStored':False,'independentReviewerStatus':'NOT_RUN',
   'sourceReusePermissionRecorded':False,'positiveRulePermitted':False})
assert len(result_rows)==3
assert len({r['pairKey'] for r in result_rows})==3
assert all(len(r['shortLocatorMax18Words'].split())<=18 for r in result_rows)
result={'schemaVersion':1,'kind':'aqua_new_positive_candidate_direct_publisher_mention_queue',
 'discoveryArtifact':'evaluation/product/aqua-reviewed-harmonious-pair-screening-20261121.json',
 'publisherPageCount':len(sources),'exactPairMentionCount':len(result_rows),
 'sourceDocs':source_meta,'mentions':result_rows,
 'reuseLicensesCleared':False,'independentSciencePositiveApprovals':0,
 'allAreRelationReviewCandidatesNotAcceptedPairs':True,
 'sourceExcerptMaxWords':18,'fullArticlesCopied':False,'positiveRuleWrites':0,
 'stockingAuthorized':False,'productionWrites':0}
out=ROOT/'evaluation/product/aqua-new-three-pair-direct-source-mentions-20261121.json'
# Normal production rediscovery is NOT allowed to silently replace old
# verified scientific paragraph fingerprints. Site shell hashes can change,
# but an actual changed relation atom requires a separately reviewed version.
if out.exists():
 old=json.loads(out.read_text())
 previous={row['pairKey']:row['sourceAtomSha256'] for row in old['mentions']}
 current={row['pairKey']:row['sourceAtomSha256'] for row in result_rows}
 if previous!=current:
  raise RuntimeError('PUBLISHER_DIRECT_PAIR_RELATION_CHANGED_HOLD_VERSION_REVIEW_REQUIRED')
out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('AQUA_NEW_DIRECT_PAIR_SOURCE_VERIFY_PASS',json.dumps({
 'publisherPages':len(sources),'exactPairAtoms':len(result_rows),
 'pairIds':[r['pairKey'] for r in result_rows],
 'shortLocators':[r['shortLocatorMax18Words'] for r in result_rows],
 'permissions':0,'out':str(out.relative_to(ROOT))
},ensure_ascii=False))
