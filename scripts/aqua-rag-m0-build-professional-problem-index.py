#!/usr/bin/env python3
"""Offline bulk professional aquarium problem index; NOT approved advice.
Input original publisher HTML is checked BEFORE query-time. Treatment instructions
are retained only as HOLD metadata, never added to the model's trusted context.
"""
import argparse,hashlib,json,os,re,tempfile
from datetime import datetime,timezone
from html import unescape
from html.parser import HTMLParser
from pathlib import Path

SOURCES={
'tetra':('Tetra','https://www.tetra-fish.com/learning-center/troubleshooting/fish-illnesses-how-to-spot-them'),
'aqueon':('Aqueon','https://www.aqueon.com/articles/diagnosing-and-fixing-aquarium-water-issues')}
ACTION=re.compile(r'\b(?:treat|medicat|antibiotic|dose|tablet|add|remove|replace|change|turn off|disconnect|open|dismantle|clean|adjust|increase|decrease|conditioner|water change|filter carbon|salt|UV steriliz|bath|injection)\b',re.I)
CAUSE=re.compile(r'\b(?:because|due to|caus(?:e|es|ed|ing)|result|contribut|lead to|from|fluctuation|may stem|can occur|can indicate|associated with|indicator)\b',re.I)
OBSERVE=re.compile(r'\b(?:look|check|test|observe|monitor|compare|color|whether|identify|distinguish|signs?|symptoms?)\b',re.I)
def h(s):return hashlib.sha256(s.encode()).hexdigest()
class Strip(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.text=[];self.skip=0
 def handle_starttag(self,t,a):
  if t in ('script','style','nav','footer','noscript'):self.skip+=1
  if not self.skip and t in ('p','li','br','h2','h3'):self.text.append(' ')
 def handle_endtag(self,t):
  if t in ('script','style','nav','footer','noscript') and self.skip:self.skip-=1
 def handle_data(self,s):
  if not self.skip:self.text.append(s)
def plain(html):
 p=Strip();p.feed(html);return re.sub(r'\s+',' ',unescape(' '.join(p.text))).strip()
def evidence(s,section,status):
 s=s.strip()
 return {'id':h(section+'|'+s)[:18],'section':section,
  'shortOriginalExcerpt':' '.join(s.split()[:24]),
  'sectionSha256':h(s),'reviewStatus':status}
def case(src,title,scope,page_sha):
 pub,url=SOURCES[src]
 return {'id':h(src+'|'+title)[:20], 'sourceId':src, 'title':title,'domain':scope,
  'source':{'publisher':pub,'url':url,'originalHtmlSha256':page_sha,
            'reuseLicense':'PENDING_REVIEW'},
  'symptoms':[],'candidateCauses':[],'differentialObservations':[],
  'actionCandidatesHold':[], 'reviewStatus':'STAGED_NOT_SCIENTIFICALLY_APPROVED',
  'authorizedOperations':[]}
def hold(c,s,sec):
 if s.strip():
  c['actionCandidatesHold'].append({**evidence(s,sec,'HOLD_INDEPENDENT_AUTHORIZATION'),
   'permission':'HOLD','visibleToModel':False})
def cause(c,s,sec):
 if s.strip():c['candidateCauses'].append(evidence(s,sec,'PENDING_ATOMIC_CAUSAL_REVIEW'))
def observe(c,s,sec):
 if not s.strip():return
 if ACTION.search(s):hold(c,s,sec)
 else:c['differentialObservations'].append(evidence(s,sec,'PENDING_READ_ONLY_REVIEW'))
def parse_tetra(body,sha):
 headings=list(re.finditer(r'<h2\b[^>]*>(.*?)</h2>',body,re.I|re.S))
 out=[]
 for n,m in enumerate(headings):
  title=plain(m[1]);chunk=body[m.end():headings[n+1].start() if n+1<len(headings) else len(body)]
  ca=re.search(r'<b\b[^>]*>\s*(?:<br\s*/?>\s*)?Cause:\s*</b>',chunk,re.I|re.S)
  tx=re.search(r'<b\b[^>]*>\s*(?:<br\s*/?>\s*)?Treatment:\s*</b>',chunk,re.I|re.S)
  if not ca or not title or len(title)>80:continue
  c=case('tetra',title,'fish_health',sha)
  for li in re.findall(r'<li\b[^>]*>(.*?)</li>',chunk[:ca.start()],re.I|re.S):
   s=plain(li)
   if len(s)>4:c['symptoms'].append(evidence(s,title+':sign','PENDING_SYMPTOM_REVIEW'))
  causes=plain(chunk[ca.end():tx.start()] if tx else chunk[ca.end():])[:1100]
  cause(c,causes,title+':cause')
  if tx:hold(c,plain(chunk[tx.end():].split('</div>',1)[0])[:1600],title+':treatment')
  if c['symptoms'] and c['candidateCauses']:out.append(c)
 return out
def sentences(s):return [x.strip() for x in re.split(r'(?<=[.!?])\s+(?=[A-Z])',s) if len(x.strip())>25]
def parse_aqueon(body,sha):
 heads=list(re.finditer(r'<h2\b[^>]*>(.*?)</h2>',body,re.I|re.S));out=[]
 for n,m in enumerate(heads):
  title=plain(m[1])
  if not title or len(title)>96 or any(x in title.lower() for x in ('popular blogs','suggested products','resource links','contact us')):continue
  content=body[m.end():heads[n+1].start() if n+1<len(heads) else len(body)]
  paragraphs=[plain(p[1]) for p in re.finditer(r'<p\b[^>]*>(.*?)</p>',content,re.I|re.S)]
  paragraphs=[s for s in paragraphs if len(s)>=35][:8]
  if not paragraphs:continue
  c=case('aqueon',title,'water_quality',sha)
  c['symptoms'].append(evidence(title,title+':heading','PENDING_SYMPTOM_REVIEW'))
  for i,paragraph in enumerate(paragraphs):
   for j,s in enumerate(sentences(paragraph)):
    sec=f'{title}:paragraph-{i+1}-sentence-{j+1}'
    if CAUSE.search(s):cause(c,s,sec)
    if OBSERVE.search(s):observe(c,s,sec)
    if ACTION.search(s):hold(c,s,sec)
  if c['candidateCauses'] or c['differentialObservations']:out.append(c)
 return out
def source(path,name,marker):
 raw=path.read_bytes();text=raw.decode('utf8',errors='replace')
 if len(raw)<15000 or marker.lower() not in text.lower() or '<html' not in text.lower() or '</html>' not in text.lower():
  raise ValueError(name+': invalid publisher snapshot; refusing overwrite')
 return text,hashlib.sha256(raw).hexdigest()
def build(tetra,aqueon):
 a,ah=source(tetra,'Tetra','Physical/Behavioral Signs/Symptoms')
 b,bh=source(aqueon,'Aqueon','Diagnosing and Fixing Aquarium Water Issues')
 rows=parse_tetra(a,ah)+parse_aqueon(b,bh)
 if sum(c['sourceId']=='tetra' for c in rows)<5 or sum(c['sourceId']=='aqueon' for c in rows)<4:
  raise ValueError('Incomplete case extraction; refusing overwrite')
 return {'version':1,'type':'PROFESSIONAL_PROBLEM_CANDIDATES_NOT_APPROVED',
  'updatedAt':datetime.now(timezone.utc).isoformat(),
  'sourceSnapshots':[{'url':SOURCES['tetra'][1],'sha256':ah},{'url':SOURCES['aqueon'][1],'sha256':bh}],
  'cases':rows,'summary':{'total':len(rows),'tetra':sum(c['sourceId']=='tetra' for c in rows),
   'aqueon':sum(c['sourceId']=='aqueon' for c in rows),
   'actionHoldCount':sum(len(c['actionCandidatesHold']) for c in rows)},
  'permissions':{'sourceFacts':'PENDING_INDEPENDENT_REVIEW','physicalActions':'HOLD'}}
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--tetra-html',type=Path,required=True)
 ap.add_argument('--aqueon-html',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
 payload=build(a.tetra_html,a.aqueon_html);a.out.parent.mkdir(parents=True,exist_ok=True)
 fd,tmp=tempfile.mkstemp(prefix='.aqua-case-',suffix='.json',dir=a.out.parent)
 try:
  with os.fdopen(fd,'w',encoding='utf8') as f:json.dump(payload,f,ensure_ascii=False,indent=2);f.write('\n')
  os.replace(tmp,a.out)
 finally:
  if os.path.exists(tmp):os.unlink(tmp)
 print('AQUA_G3_STAGED_BATCH_PROBLEM_INDEX',json.dumps(payload['summary']))
if __name__=='__main__':main()
