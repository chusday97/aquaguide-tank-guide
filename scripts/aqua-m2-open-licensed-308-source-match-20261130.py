#!/usr/bin/env python3
"""Aqua M2 original 308-catalog/open-data -> existing private aqua_import only.

Fetches Wikidata CC0 taxon IDs and TankmateChecker site-owned CC BY4 care
sheet traits. Exact one-to-one genus/species names only. Does not grant
scientific review, pair rules or stocking permissions; doesn't touch public.
No credentials or Supabase database writes: emits reviewed SQL for operator.
"""
from __future__ import annotations
import collections,concurrent.futures,datetime,hashlib,html,json,re,subprocess,sys,urllib.parse,xml.etree.ElementTree as ET
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'evaluation/product/aqua-m2-open-licensed-308-20261130'
WD_SPARQL='https://query.wikidata.org/sparql'
TANK_ORIGIN='https://tankmatechecker.com'
UA='AquaGuideSourceEvidenceImport/1.0 (+https://github.com/; noncommercial audit; User-Agent identifying scientific data matcher)'
LICENSE_CC0='https://creativecommons.org/publicdomain/zero/1.0/'
LICENSE_CCBY='https://creativecommons.org/licenses/by/4.0/'
def canonical(v):return json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def digest(b):return hashlib.sha256(b).hexdigest()
def fetch(url,timeout=24,accept=None):
 args=['curl','--location','--compressed','--silent','--show-error','--max-time',str(timeout),'-A',UA]
 if accept: args+=['-H',f'Accept: {accept}']
 try:r=subprocess.run(args+[url],capture_output=True,timeout=timeout+5)
 except Exception as e:return None,str(type(e).__name__)+':'+str(e)[:95]
 if r.returncode!=0 or not r.stdout:return None,(r.stderr.decode('utf8','replace')[:110] or 'empty response')
 return r.stdout,None
def roster():
 proc=subprocess.run(['node','--import','tsx','scripts/aqua-compatibility-reviewed-gh-308-snapshot-20261121.ts','--json'],cwd=ROOT,capture_output=True,text=True,timeout=65,check=True)
 j=json.loads(proc.stdout)
 assert j['fishCount']==308 and len(j['rows'])==308
 records=j['rows']; names=collections.Counter(x['scientificName'] for x in records)
 # Exclude genus-level "sp.", var., uncertain names and 1:N catalog IDs.
 clean=lambda n:bool(re.fullmatch(r'[A-Z][a-z-]+ [a-z-]+',n))
 safe=[r for r in records if names[r['scientificName']]==1 and clean(r['scientificName'])]
 assert len({x['id'] for x in safe})==len(safe)
 return records,safe,{'catalogRows':len(records),'uniqueScientificNames':len(names),'oneToOneUnambiguousBinomial':len(safe),'heldAmbiguousOrInfraspecific':len(records)-len(safe)}
def wikidata():
 original,safe,stats=roster()
 names=sorted(r['scientificName'] for r in safe)
 ids={r['scientificName']:r['id'] for r in safe}
 results=collections.defaultdict(dict);rawshas=[];errors=[]
 chunks=[names[i:i+32] for i in range(0,len(names),32)]
 def request(batch):
  vals=' '.join(json.dumps(x,ensure_ascii=False) for x in batch)
  # Require species rank (P105=species Q7432), exact scientific name (P225).
  query=f'''SELECT ?item ?taxonName ?rank ?gbif ?fishbase WHERE {{
VALUES ?taxonName {{ {vals} }}
?item <http://www.wikidata.org/prop/direct/P225> ?taxonName .
?item <http://www.wikidata.org/prop/direct/P105> <http://www.wikidata.org/entity/Q7432> .
OPTIONAL {{ ?item <http://www.wikidata.org/prop/direct/P846> ?gbif. }}
OPTIONAL {{ ?item <http://www.wikidata.org/prop/direct/P938> ?fishbase. }}
}}'''
  url=WD_SPARQL+'?'+urllib.parse.urlencode({'query':query,'format':'json'})
  data,err=fetch(url,35,'application/sparql-results+json')
  if err:return {'batch':batch,'error':err}
  try:p=json.loads(data);rows=p['results']['bindings']
  except Exception as e:return {'batch':batch,'error':'Malformed WDQS response: '+str(e)[:85]}
  return {'batch':batch,'rows':rows,'sha256':digest(data)}
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
  for count,data in enumerate(pool.map(request,chunks),1):
   if data.get('error'):errors.append({'names':data['batch'],'reason':data['error']})
   else:
    rawshas.append(data['sha256'])
    for item in data['rows']:
     try:
      name=item['taxonName']['value'];qid=item['item']['value'].rsplit('/',1)[-1]
      assert name in ids and re.fullmatch('Q[1-9][0-9]*',qid)
      rec={'scientificName':name,'qid':qid,'pageUrl':'https://www.wikidata.org/wiki/'+qid,
           'taxonRank':'species','rankEvidence':'P105=Q7432','taxonNameEvidence':'P225',
           'gbifId':item.get('gbif',{}).get('value'),'fishbaseId':item.get('fishbase',{}).get('value')}
      results[name][qid]=rec
     except Exception:continue
   print('WIKIDATA_CHUNK',count,'of',len(chunks),'records',len(data.get('rows',[])),'error',bool(data.get('error')),flush=True)
 rows=[]
 for name in names:
  options=results.get(name,{})
  if len(options)!=1:continue
  entry=next(iter(options.values()))
  catalog_key=ids[name]
  raw={'provider':'Wikidata','taxon':entry,'license':'CC0-1.0','sourceUri':entry['pageUrl']}
  rows.append({'catalog_key':catalog_key,'scientific_name':name,'row_key':'wikidata:'+entry['qid'],'raw_row':raw})
 manifest={'kind':'WIKIDATA_308_EXACT_SPECIES_CC0_IMPORT','datasetKey':'wikidata_taxon_identity_exact_308',
  'sourceVersion':'2026-11-30 WDQS P225+P105=species exact 308 filter',
  'sourceUri':WD_SPARQL,'licenseCode':'OTHER','licenseSpdx':'CC0-1.0','licenseUri':LICENSE_CC0,
  'authorizedUse':'commercial','rightsVerified':True,
  'context':stats,'queriedNameCount':len(names),'queryBatchSha256':rawshas,
  'queryErrors':errors,'uniqueQidsOnly':True,'keptRowCount':len(rows),
  'heldUnmatched':len(names)-len(rows),'rows':rows}
 print('WIKIDATA_REPORT',json.dumps({k:v for k,v in manifest.items() if k not in ('rows','queryBatchSha256')},ensure_ascii=False),flush=True)
 write_manifest('wikidata',manifest)
def parse_page(url):
 raw,err=fetch(url,20,'text/html')
 if err:return {'url':url,'error':err}
 text=raw.decode('utf8','replace')
 meta=re.search(r'<script\s+type="application/ld\+json"\s*>(.*?)</script>',text,re.S)
 if not meta:return {'url':url,'error':'No JSON-LD Taxon'}
 try:graph=json.loads(meta.group(1)).get('@graph',[])
 except Exception as e:return {'url':url,'error':'Invalid JSON-LD: '+str(e)[:50]}
 tax=[x for x in graph if x.get('@type')=='Taxon']
 if len(tax)!=1:return {'url':url,'error':'Taxon count '+str(len(tax))}
 scientific=tax[0].get('name')
 def clean_tag(value):return html.unescape(re.sub(r'<[^>]*>','',value)).strip()
 vals={clean_tag(k).casefold():clean_tag(v) for k,v in re.findall(r'<dt>(.*?)</dt>\s*<dd>(.*?)</dd>',text,re.S)}
 temp=re.search(r'<div class="big">\s*([^<]*[°]F)\s*</div>',text,re.S)
 care={'tempF':clean_tag(temp.group(1)) if temp else None,
       'ph':vals.get('ph'), 'minTank':vals.get('minimum tank'),
       'adultSize':vals.get('adult size'), 'temperament':vals.get('temperament'),
       'group':vals.get('group')}
 return {'url':url,'scientificName':scientific,'rawHtmlSha256':digest(raw),
         'sourceSizeBytes':len(raw),'care':care,'sourceLabel':tax[0].get('alternateName')}
def nrange(text,suffix):
 if not isinstance(text,str):return None
 m=re.fullmatch(r'(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)\s*'+suffix,text)
 if not m:return None
 a,b=float(m.group(1)),float(m.group(2))
 if a>b:return None
 return a,b
def tankmate():
 original,safe,stats=roster();ids={r['scientificName']:r['id'] for r in safe}
 robots,er=fetch(TANK_ORIGIN+'/robots.txt',18)
 assert not er and b'Allow: /' in robots,'Cannot verify robots access'
 lic,err=fetch(TANK_ORIGIN+'/terms/',22);assert not err and b'CC BY 4.0' in lic,'Site-owned table rights not verified'
 policy,err=fetch(TANK_ORIGIN+'/how-we-check/',22);assert not err and b'CC BY 4.0' in policy
 sitemap,err=fetch(TANK_ORIGIN+'/sitemap.xml',22);assert not err
 urls=[]
 root=ET.fromstring(sitemap)
 for e in root.iter():
  if e.tag.endswith('loc') and e.text and re.fullmatch(r'https://tankmatechecker\.com/fish/[a-z0-9-]+/',e.text):
   urls.append(e.text)
 urls=sorted(set(urls))
 results=[];errors=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
  for i,result in enumerate(pool.map(parse_page,urls),1):
   if 'error' in result:errors.append(result)
   elif result['scientificName'] in ids:results.append(result)
   if i%20==0 or i==len(urls):print('TANKMATE_PROGRESS',i,'of',len(urls),'exact',len(results),'failed',len(errors),flush=True)
 unique=collections.Counter(x['scientificName'] for x in results)
 rows=[]
 for x in results:
  name=x['scientificName']
  if unique[name]!=1:continue
  c=x['care'];fields={}
  t=nrange(c['tempF'],r'°F')
  if t and 32<=t[0]<=t[1]<=115:
   fields['temperature']={'sourceValue':c['tempF'],'minC':round((t[0]-32)*5/9,2),'maxC':round((t[1]-32)*5/9,2),'context':'publisher_home_aquarium_care_range_not_independently_reviewed'}
  ph=nrange(c['ph'],'')
  if ph and 0<=ph[0]<=ph[1]<=14:fields['ph']={'sourceValue':c['ph'],'min':ph[0],'max':ph[1],'context':'publisher_care_range_unreviewed'}
  gal=re.fullmatch(r'(\d+(?:\.\d+)?)\s*gal',c['minTank'] or '')
  if gal:fields['tank_size']={'sourceValue':c['minTank'],'minLiters':round(float(gal.group(1))*3.785411784,2),'scope':'editorial_minimum_not_reviewed'}
  inc=re.fullmatch(r'(\d+(?:\.\d+)?)\s*in',c['adultSize'] or '')
  if inc:fields['adult_size']={'sourceValue':c['adultSize'],'cm':round(float(inc.group(1))*2.54,2),'context':'publisher_estimated_adult_length_not_reviewed'}
  if c['temperament'] or c['group']:fields['social_behavior']={'temperament':c['temperament'],'groupRecommendation':c['group'],'scope':'publisher_description_not_hard_group_minimum'}
  # Do not import predator, territory, compatibility or stocking verdicts
  raw={'provider':'TankmateChecker','sourceUri':x['url'],'sourcePageSha256':x['rawHtmlSha256'],
       'siteOwnedTableLicense':'CC-BY-4.0','scientificName':name,'sourceLabels':x['sourceLabel'],
       'publisherCare':c,'fieldCandidates':fields,
       'scienceReviewed':False,'claimsConstituteTankmatePermission':False}
  rows.append({'catalog_key':ids[name],'scientific_name':name,'row_key':'tankmate:'+x['url'].rstrip('/').rsplit('/',1)[-1],
               'raw_row':raw})
 manifest={'kind':'TANKMATE_CHECKER_308_EXACT_SPECIES_CCBY4_PRIVATE_IMPORT','datasetKey':'tankmatechecker_species_308_exact',
  'sourceVersion':'2026-11-30 TankmateChecker public sitemap care-sheet snapshot',
  'sourceUri':TANK_ORIGIN+'/sitemap.xml','licenseCode':'CC-BY-4.0','licenseSpdx':'CC-BY-4.0','licenseUri':LICENSE_CCBY,
  'authorizedUse':'unverified','rightsVerified':False,
  'originalTermsSha256':digest(lic),'originalMethodSha256':digest(policy),'originalSitemapSha256':digest(sitemap),
  'siteRightsClaim':'Own 99-species table and pair verdicts declared CC BY4; upstream source-specific reuse and science NOT signed off',
  'context':stats,'sitemapSpeciesPages':len(urls),'httpFailures':errors,'duplicateExactSiteNamesHeld':[n for n,v in unique.items() if v>1],
  'keptRowCount':len(rows),'fieldCandidateCount':sum(len(r['raw_row']['fieldCandidates']) for r in rows),'rows':rows}
 print('TANKMATE_REPORT',json.dumps({k:v for k,v in manifest.items() if k not in ('rows','httpFailures')},ensure_ascii=False),flush=True)
 write_manifest('tankmate',manifest)
def write_manifest(key,manifest):
 OUT.mkdir(parents=True,exist_ok=True)
 blob=(json.dumps(manifest,ensure_ascii=False,indent=2,sort_keys=True)+'\n').encode()
 (OUT/(key+'-manifest.json')).write_bytes(blob)
 print('PRIVATE_MANIFEST',str(OUT/(key+'-manifest.json')),'bytes',len(blob),'sha256',digest(blob),flush=True)
if __name__=='__main__':
 if len(sys.argv)<2 or sys.argv[1] not in ('wikidata','tankmate'):raise SystemExit('usage: file wikidata|tankmate')
 {'wikidata':wikidata,'tankmate':tankmate}[sys.argv[1]]()
