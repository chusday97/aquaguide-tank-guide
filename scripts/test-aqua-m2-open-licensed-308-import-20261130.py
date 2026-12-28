#!/usr/bin/env python3
"""Aqua M2 exact-308 private open-source import manifest guard (offline).
Source data cannot change approved fields, stocking rules, or public species.
"""
import json,re,subprocess,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
folder=root/'evaluation/product/aqua-m2-open-licensed-308-20261130'
w=json.loads((folder/'wikidata-manifest.json').read_text('utf8'))
t=json.loads((folder/'tankmate-manifest.json').read_text('utf8'))
raw=subprocess.check_output(['node','--import','tsx','scripts/aqua-compatibility-reviewed-gh-308-snapshot-20261121.ts','--json'],cwd=root,text=True,stderr=subprocess.DEVNULL)
j=json.loads(raw)
roster={x['id']:x['scientificName'] for x in j['rows']}
assert j['fishCount']==308 and len(roster)==308
assert w['licenseSpdx']=='CC0-1.0' and w['rightsVerified'] is True
assert t['licenseSpdx']=='CC-BY-4.0' and t['rightsVerified'] is False
assert w['keptRowCount']==105 and t['keptRowCount']==34
assert t['fieldCandidateCount']==170
assert len(t['httpFailures'])==2 and t['sitemapSpeciesPages']==99
allrows=w['rows']+t['rows']
assert all(roster.get(x['catalog_key'])==x['scientific_name'] for x in allrows)
assert all(re.fullmatch(r'[A-Z][a-z-]+ [a-z-]+',x['scientific_name']) for x in allrows)
assert len({x['catalog_key'] for x in w['rows']})==105
assert len({x['catalog_key'] for x in t['rows']})==34
assert len({x['catalog_key'] for x in allrows})==105,'all Tankmate matched items must already be exact Wikidata roster'
assert all(re.fullmatch('Q[1-9][0-9]*',x['raw_row']['taxon']['qid']) for x in w['rows'])
assert all(x['raw_row']['taxon']['taxonNameEvidence']=='P225' and x['raw_row']['taxon']['rankEvidence']=='P105=Q7432' for x in w['rows'])
fields=('temperature','ph','adult_size','tank_size','social_behavior')
assert all(set(x['raw_row']['fieldCandidates'])==set(fields) for x in t['rows'])
assert all(x['raw_row']['scienceReviewed'] is False and x['raw_row']['claimsConstituteTankmatePermission'] is False for x in t['rows'])
assert all(re.fullmatch('[a-f0-9]{64}',x['raw_row']['sourcePageSha256']) for x in t['rows'])
assert all(x['raw_row']['sourceUri'].startswith('https://tankmatechecker.com/fish/') for x in t['rows'])
assert len(w['queryErrors'])==0 and t['duplicateExactSiteNamesHeld']==[]
assert not any('PairRule' in k or 'publishStatus' in k for row in allrows for k in row)
print('AQUA_M2_EXACT_308_PRIVATE_OPEN_IMPORT_MANIFEST_PASS',json.dumps({
 'wikidataExact':105,'tankmateExact':34,'tankmateFieldCandidates':170,
 'uniqueExactSpecies':105,'expectedPublicTableMutations':0,'scientificApprovals':0,
 'sourceLicenses':['CC0-1.0','CC-BY-4.0'],
 'sourceManifestsSha256':{k:hashlib.sha256((folder/f'{k}-manifest.json').read_bytes()).hexdigest() for k in ('wikidata','tankmate')}
},ensure_ascii=False))
