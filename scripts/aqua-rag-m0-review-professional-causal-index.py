#!/usr/bin/env python3
"""Offline source-bound causal review over ALL staged professional issue cases.

Purpose: one original article update -> one batch of evidence decisions.
Quote/source/HTML identity & stated cause->effect are checked independently of
Qwen. Bounded Chinese mappings below are SOURCE/CASE facts, not canned
user-question answers or clinical diagnoses. Unmapped medical mechanisms HOLD.
"""
from __future__ import annotations
import argparse, hashlib, json, os, tempfile
from pathlib import Path
from importlib import import_module
from datetime import datetime, timezone

SOURCE_RELATIONS = {
 ('tetra','Clamped fin',0):{
  'originalRelation':'Can be a reflection of various problems, including bad water quality and/or parasites',
  'boundedZh':'鱼鳍夹紧而不正常展开是可观察的夹鳍表现，并不指向某一种特定疾病；Tetra 将水质问题和寄生虫相关问题列为需要区分的可能方向，但不表示这条鱼已患寄生虫病。',
  'visibleCondition':'fish_clamped_fins',
  'readOnlyCheck':'先记录夹鳍是否持续、其他鱼是否也夹鳍；若已有水质检测结果可核对。单凭夹鳍不能确诊寄生虫相关病因。',
  'reviewScope':'publisher_quote_relation_supported_expert_pending'
 },
 ('aqueon',"Cloudy Water: Sometimes There's No Need to Intervene",0):{
  'originalRelation':"In a new aquarium, cloudy water can occur because beneficial bacteria aren't yet properly established",
  'boundedZh':'Aqueon 指出，刚建立的鱼缸发生水浑浊，可能与有益菌群尚未建立稳定有关；这仅适用于新缸，不能单凭水发白断定原因。',
  'visibleCondition':'new_aquarium_cloudy_water',
  'readOnlyCheck':'先核对是否刚开缸，再观察水体浑浊程度随自然运行的变化；不改变过滤、供氧或照明。',
  'reviewScope':'publisher_quote_relation_supported_expert_pending'
 },
 ('aqueon','Keep Algae Growth in Check',1):{
  'originalRelation':'excessive algae is unsightly and can indicate fish-threatening water problems, like too much nitrate and phosphate',
  'boundedZh':'Aqueon 将藻类过量生长列为可能提示硝酸盐、磷酸盐等水质问题的现象；这不是当前缸已测出异常的证据。',
  'visibleCondition':'algae_growth',
  'readOnlyCheck':'观察藻类是在水中悬浮还是附着在表面；若已有硝酸盐、磷酸盐检测记录，可先核对。',
  'reviewScope':'publisher_quote_correlation_supported_expert_pending'
 },
 ('aqueon','Keep Algae Growth in Check',2):{
  'originalRelation':'overfeeding, overpopulating, and insufficient additions of conditioned water',
  'boundedZh':'Aqueon 将喂食过量、饲养密度较高及光照过强列为藻类增多的可能相关条件；不能认定本缸已经存在这些情况。',
  'visibleCondition':'algae_growth',
  'readOnlyCheck':'对照已有喂食、饲养密度和自然光照记录，先观察不改变设备设定。',
  'reviewScope':'publisher_quote_relation_supported_expert_pending'
 }
}
def sha_bytes(x:bytes)->str:return hashlib.sha256(x).hexdigest()
def note(s:str,n=25):return ' '.join(s.split()[:n])
def build(stage:Path,tetra:Path,aqueon:Path)->dict:
 builder=import_module('aqua-rag-m0-build-professional-problem-index')
 record=json.loads(stage.read_text(encoding='utf8'))
 expected=builder.build(tetra,aqueon)
 assert record['type']=='PROFESSIONAL_PROBLEM_CANDIDATES_NOT_APPROVED'
 assert [(x['url'],x['sha256']) for x in record['sourceSnapshots']]==[(x['url'],x['sha256']) for x in expected['sourceSnapshots']]
 assert len(record['cases'])==len(expected['cases'])>=15
 orig={x['id']:x for x in expected['cases']}
 out=[];summary={'cases':len(record['cases']),'totalCandidates':0,'sourceBoundRelations':0,'hold':0,
                   'actionHold':0,'sourcePublishers':2}
 for c in record['cases']:
  actual=orig[c['id']]
  assert (c['sourceId'],c['title'],c['domain'],c['source']) == (actual['sourceId'],actual['title'],actual['domain'],actual['source'])
  assert c['symptoms']==actual['symptoms'] and c['candidateCauses']==actual['candidateCauses']
  assert c['actionCandidatesHold']==actual['actionCandidatesHold']
  assert not c['authorizedOperations'] and c['reviewStatus']=='STAGED_NOT_SCIENTIFICALLY_APPROVED'
  summary['actionHold']+=len(c['actionCandidatesHold'])
  decisions=[]
  for n,ev in enumerate(c['candidateCauses']):
   summary['totalCandidates']+=1
   assert ev['id']==actual['candidateCauses'][n]['id'] and ev['sectionSha256']==actual['candidateCauses'][n]['sectionSha256']
   key=c['sourceId'],c['title'],n
   rule=SOURCE_RELATIONS.get(key)
   if not rule:
    decisions.append({'evidenceId':ev['id'],'status':'HOLD_UNREVIEWED_OR_NOT_CAUSAL',
                      'causalAuthority':False,'sourceQuoteCheck':'verified_snapshot_only'})
    summary['hold']+=1;continue
   original=ev['shortOriginalExcerpt'].lower().replace('’',"'")
   relation=rule['originalRelation'].lower().replace('’',"'")
   assert relation in original,(key,'relation missing or truncated in short original excerpt',relation,original)
   assert not any(x in rule['boundedZh'] for x in ('已经确诊','必然','百分之百','一定就是','保证安全'))
   assert rule['readOnlyCheck'].startswith(('先','观察','对照'))
   assert all(w not in rule['readOnlyCheck'] for w in ('拆机','断电','停泵','加药','投药','换水20%','调节流量','开启设备'))
   decisions.append({'evidenceId':ev['id'],'status':'SOURCE_RELATION_BOUNDED_EXPERT_PENDING',
     'originalExcerpt':ev['shortOriginalExcerpt'],'originalRelation':rule['originalRelation'],
     'sourceShortQuoteSha256':sha_bytes(ev['shortOriginalExcerpt'].encode()),
     'boundedZh':rule['boundedZh'],'visibleCondition':rule['visibleCondition'],
     'readOnlyCheck':rule['readOnlyCheck'],'reviewScope':rule['reviewScope'],
     'expertSigned':False,'actionPermission':False,'licenseReviewed':False})
   summary['sourceBoundRelations']+=1
  out.append({'caseId':c['id'],'title':c['title'],'sourceId':c['sourceId'],
   'publisher':c['source']['publisher'],'url':c['source']['url'],
   'originalHtmlSha256':c['source']['originalHtmlSha256'],
   'applicableDomain':c['domain'],'originalEvidenceDecisions':decisions,
   'actionCandidatesHold':len(c['actionCandidatesHold']),'expertSigned':False,
   'authorisedPhysicalActions':False})
 assert summary['actionHold']>=12 and summary['sourceBoundRelations']>=3
 assert summary['sourceBoundRelations']+summary['hold']==summary['totalCandidates']
 assert len(SOURCE_RELATIONS)==summary['sourceBoundRelations'], 'Rule not mapped to original source'
 return {'schemaVersion':1,'type':'ORIGINAL_RELATION_BOUNDED_NOT_EXPERT_SIGNED',
  'generatedAt':datetime.now(timezone.utc).isoformat(),
  'sourceSnapshots':record['sourceSnapshots'],'stageSourceSha256':sha_bytes(stage.read_bytes()),
  'summary':summary,'reviewedCases':out,
  'actionPermission':'HOLD_INDEPENDENT_AUTHORIZATION','expertScientificSignoff':False,
  'copyrightPermission':'PENDING_REVIEW'}
def main():
 ap=argparse.ArgumentParser()
 ap.add_argument('--stage',type=Path,required=True)
 ap.add_argument('--tetra-html',type=Path,required=True)
 ap.add_argument('--aqueon-html',type=Path,required=True)
 ap.add_argument('--out',type=Path,required=True)
 a=ap.parse_args();d=build(a.stage,a.tetra_html,a.aqueon_html)
 a.out.parent.mkdir(parents=True,exist_ok=True)
 fd,tmp=tempfile.mkstemp(prefix='.aqua-review-',suffix='.json',dir=a.out.parent)
 try:
  with os.fdopen(fd,'w',encoding='utf8') as f:json.dump(d,f,ensure_ascii=False,indent=2);f.write('\n')
  os.replace(tmp,a.out)
 finally:
  if os.path.exists(tmp):os.unlink(tmp)
 print('AQUA_BATCH_PROFESSIONAL_SOURCE_CAUSAL_AUDIT',
       json.dumps(d['summary'],ensure_ascii=False))
if __name__=='__main__':main()
