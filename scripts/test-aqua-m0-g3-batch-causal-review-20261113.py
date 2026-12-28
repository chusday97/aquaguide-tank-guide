#!/usr/bin/env python3
"""Negative provenance/permissions regression on OFFLINE batch review."""
from pathlib import Path
import sys, tempfile, json, copy, importlib
sys.path.insert(0,str(Path(__file__).resolve().parent))
review=importlib.import_module('aqua-rag-m0-review-professional-causal-index')
root=Path(__file__).resolve().parents[1]
stage=root/'evals/aquarium-qa/AQUA_PROFESSIONAL_PROBLEM_GUIDES_STAGED.json'
report=root/'evals/aquarium-qa/AQUA_PROFESSIONAL_CAUSAL_SOURCE_AUDIT.json'
tetra=Path('/tmp/aqua-guide-index-tetra.html')
aqueon=Path('/tmp/aqua-guide-index-aqueon.html')
data=review.build(stage,tetra,aqueon)
assert data['summary']['cases']==17
assert data['summary']['totalCandidates']==23
assert data['summary']['sourceBoundRelations']==4
assert data['summary']['hold']==19
assert data['summary']['actionHold']==16
assert data['expertScientificSignoff'] is False
assert data['actionPermission']=='HOLD_INDEPENDENT_AUTHORIZATION'
assert report.exists()
original=report.read_bytes()
with tempfile.TemporaryDirectory() as root_tmp:
 tmp=Path(root_tmp)
 originalStage=json.loads(stage.read_text(encoding='utf8'))
 for label,edit in [
  ('source_url_tamper',lambda x:x['cases'][0]['source'].update(url='https://example.com/fake')),
  ('forged_clause',lambda x:x['cases'][0]['candidateCauses'][0].update(shortOriginalExcerpt='Fake confirmed bacterial disease diagnosis')),
  ('action_promotion',lambda x:x['cases'][0]['authorizedOperations'].append({'kind':'medication'})),
  ('wrong_html_sha',lambda x:x['sourceSnapshots'][0].update(sha256='f'*64))
 ]:
  obj=copy.deepcopy(originalStage);edit(obj)
  candidate=tmp/'staged.json';candidate.write_text(json.dumps(obj))
  try:review.build(candidate,tetra,aqueon)
  except (AssertionError,ValueError):pass
  else:raise AssertionError('TAMPER_WRONGLY_ACCEPTED '+label)
 assert report.read_bytes()==original
 print('AQUA_G3_OFFLINE_CAUSAL_BATCH_PROVENANCE_TAMPER_PASS',json.dumps({
  'reviewedCases':17,'supportedLimited':4,'held':19,'negativeTamperTests':4,
  'actionPermissions':0
 }))
