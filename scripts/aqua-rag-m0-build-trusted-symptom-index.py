#!/usr/bin/env python3
"""Snapshot short ORIGINAL fish-health symptom passages from allowlisted pages.
Run manually for local evidence refresh; runtime reads the audited snapshot.
Does not translate, adjudicate scientific truth, approve actions, or use an LLM.
"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from hashlib import sha256
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import requests

SOURCES = [
 ("ufifas-health","University of Florida IFAS Extension",
  "Introduction to Fish Health Management","https://ask.ifas.ufl.edu/publication/FA004"),
 ("aqueon-recognition","Aqueon",
  "Freshwater Aquarium Disease Prevention, Recognition and Treatment",
  "https://www.aqueon.com/articles/aquarium-disease-prevention"),
 ("pfk-sick-fish","Practical Fishkeeping",
  "Frequently asked questions on treating sick fish",
  "https://www.practicalfishkeeping.co.uk/features/frequently-asked-questions-on-treating-sick-fish/"),
 ("ufifas-health-edis","University of Florida IFAS Extension",
  "Introduction to Fish Health Management (EDIS)","https://edis.ifas.ufl.edu/publication/FA004"),
 ("umn-vet-disorders","University of Minnesota Veterinary Preventive Medicine",
  "Overview and common disorders of non-traditional pet species",
  "https://pressbooks.umn.edu/vetprevmed/back-matter/appendix/"),
]
SYMP = re.compile(r'\b(fish|fins?|tail|gills?|eyes?|mouth|abdomen|scales?|breath|gasp|rubb|scrat|lesion|red|blood|hemorrhag|fray|ragged|tatter|rot|ulcer|sore|swollen|bloat|spot|patch|white|fuzz|cotton|letharg|discolor|wasting|clamp)\w*\b',re.I)
ACT = re.compile(r'\b(treat(?:ment|ed|ing)?|medicat(?:ion|e|ed|ing)|dos(?:e|age)|antibiotic|salt bath|add salt|quarantine|remove .*fish|change .*water|copper sulfate|formalin|injection|inject|administer|siphon|clean the filter)\b',re.I)
UNSAFE = re.compile(r'https?://|\b(?:mg/l|ppm|ml/gallon|dosage|drops per gallon)\b',re.I)
TARGET = Path('evals/aquarium-qa/AQUA_TRUSTED_SYMPTOM_ORIGINAL_QUOTE_INDEX.json')

class Paragraphs(HTMLParser):
 def __init__(self):
  super().__init__(convert_charrefs=True)
  self.skip=0;self.current=[];self.parts=[]
 def handle_starttag(self,tag,attrs):
  if tag in ('script','style','noscript','nav','footer'):self.skip+=1
  if tag in ('p','li') and not self.skip:self.current.append([])
 def handle_data(self,data):
  if self.current and not self.skip:self.current[-1].append(data)
 def handle_endtag(self,tag):
  if tag in ('p','li') and self.current:
   s=re.sub(r'\s+',' ',' '.join(self.current.pop())).strip()
   if len(s)>=55:self.parts.append(s)
  if tag in ('script','style','noscript','nav','footer') and self.skip:self.skip-=1

def scrape(item):
 ident,publisher,title,url=item
 r=requests.get(url,headers={'User-Agent':'Mozilla/5.0 (AquaGuide source verification)'},timeout=24)
 r.raise_for_status()
 if not r.url.startswith(url.split('/publication/')[0] if '/publication/' in url else url.split('/articles/')[0] if '/articles/' in url else url.split('/features/')[0]):
  raise ValueError('unexpected_redirect')
 ctype=r.headers.get('content-type','').lower()
 if 'html' not in ctype:raise ValueError('non_html_source')
 body=r.content;parser=Paragraphs();parser.feed(r.text)
 chunks=[];seen=set()
 for paragraph in parser.parts:
  parts=re.split(r'(?<=[.!?])\s+(?=[A-Z"“\(])',paragraph)
  for clause in parts:
   clause=re.sub(r'\s+',' ',clause).strip()
   if not 58<=len(clause)<=365 or ACT.search(clause) or UNSAFE.search(clause):continue
   hits=SYMP.findall(clause)
   if len(hits)<2 or 'fish' not in paragraph.lower() and not re.search(r'\b(fins?|gills?|ich|aquarium)\b',paragraph,re.I):continue
   if clause in seen:continue
   seen.add(clause)
   chunks.append({'id':'cl:'+sha256((ident+'|'+clause).encode()).hexdigest()[:16],
    'quote':clause})
   if len(chunks)>=75:break
  if len(chunks)>=75:break
 if len(chunks)<2:raise ValueError('too_few_symptom_quotes')
 return {'sourceId':ident,'publisher':publisher,'title':title,'url':url,
  'originalHtmlSha256':sha256(body).hexdigest(),
  'originalQuoteVerified':True,'checkedAt':datetime.now(timezone.utc).isoformat(),
  'passages':chunks}

def main():
 successes=[];failures=[]
 with ThreadPoolExecutor(max_workers=5) as pool:
  futures=[pool.submit(scrape,source) for source in SOURCES]
  for source,future in zip(SOURCES,futures):
   try:
    x=future.result()
    successes.append(x)
    print('VERIFIED',x['sourceId'],len(x['passages']),x['originalHtmlSha256'])
   except Exception as e:
    failures.append({'sourceId':source[0],'reason':type(e).__name__})
    print('SKIPPED',source[0],type(e).__name__)
 if len(successes)<2:
  print('FAIL_CLOSED: retaining existing index, never overwrite with weak source capture')
  raise SystemExit(2)
 TARGET.parent.mkdir(parents=True,exist_ok=True)
 TARGET.write_text(json.dumps({'version':1,'trustScope':'original_quote_checked_not_scientifically_signed',
   'sources':successes,'failedSources':failures},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
 print('WRITTEN',str(TARGET),'sources',len(successes),'passages',sum(len(x['passages']) for x in successes))
if __name__=='__main__':main()
