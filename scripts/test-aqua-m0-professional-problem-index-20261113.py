#!/usr/bin/env python3
"""Real publisher snapshot offline G3 candidate-index safety regression."""
import hashlib,json,tempfile,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from importlib import import_module
m=import_module('aqua-rag-m0-build-professional-problem-index')
root=Path(__file__).resolve().parents[1]
target=root/'evals/aquarium-qa/AQUA_PROFESSIONAL_PROBLEM_GUIDES_STAGED.json'
tetra=Path('/tmp/aqua-guide-index-tetra.html')
aqueon=Path('/tmp/aqua-guide-index-aqueon.html')
data=json.loads(target.read_text(encoding='utf8'))
assert data['type']=='PROFESSIONAL_PROBLEM_CANDIDATES_NOT_APPROVED'
assert len(data['cases'])>=15
assert data['summary']['tetra']>=10 and data['summary']['aqueon']>=6
assert data['summary']['actionHoldCount']>=12
assert all(not x['authorizedOperations'] for x in data['cases'])
assert all(x['reviewStatus']=='STAGED_NOT_SCIENTIFICALLY_APPROVED' for x in data['cases'])
assert all(f['permission']=='HOLD' and f['visibleToModel'] is False
  for x in data['cases'] for f in x['actionCandidatesHold'])
assert all(e['reviewStatus']=='PENDING_ATOMIC_CAUSAL_REVIEW'
  for x in data['cases'] for e in x['candidateCauses'])
assert all(e['reviewStatus']=='PENDING_READ_ONLY_REVIEW'
  for x in data['cases'] for e in x['differentialObservations'])
for s in data['sourceSnapshots']:
 file=tetra if 'tetra' in s['url'] else aqueon
 assert s['sha256']==hashlib.sha256(file.read_bytes()).hexdigest()
titles={x['title'] for x in data['cases']}
assert {'Clamped fin','Fish ick','Fix Ammonia Levels Above Zero','Keep Algae Growth in Check'}<=titles
# Bad input must not overwrite a good index.
with tempfile.TemporaryDirectory() as td:
 good=Path(td)/'ok.json';m.write=m.main if False else None
 bad=Path(td)/'bad.html';bad.write_text('<html>HTTP200 challenge</html>')
 before=target.read_bytes()
 try:m.build(bad,aqueon)
 except ValueError:pass
 else:raise AssertionError('Challenge unexpectedly accepted')
 assert target.read_bytes()==before
print('AQUA_PROFESSIONAL_BATCH_REAL_SOURCE_HOLD_AND_TAMPER_PASS',
 json.dumps(data['summary']))
