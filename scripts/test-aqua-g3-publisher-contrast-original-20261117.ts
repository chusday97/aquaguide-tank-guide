/** New professional original contrast sources: only factual provenance,
 * never direct answer authority or action permission. */ 
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildAquaPublisherCaptureCorpus} from './aqua-rag-m0-publisher-html-capture';
import {buildAquaG3DocumentCorpus} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
const path=new URL('../evals/aquarium-qa/AQUA_G3_PUBLISHER_HTML_CONTRAST_CAPTURE_20261117.json',import.meta.url);
const raw=readFileSync(path,'utf8');
const parsed=JSON.parse(raw);
const group=buildAquaPublisherCaptureCorpus(raw);
assert.equal(group.documents.length,2,'two independent original pages');
const all=buildAquaG3DocumentCorpus();
assert.equal(all.documents.length,28,'25 earlier publisher originals plus 3 new separately SHA-checked contrasting passages');
const passages=indexAquaOriginalDocuments(all.documents,all.verifiedSnapshots);
for(const entry of group.documents){
 assert.ok(passages.some(p=>p.documentId===entry.id));
 assert.ok(entry.rawText.split(/\s+/u).length<=25);
 assert.ok(entry.url.startsWith('https://'));
 assert.ok(!('physicalActionPermission' in entry));
}
const particle=group.documents.find(d=>d.id==='publisher-capture:coop-cloudy-particles');
const dust=group.documents.find(d=>d.id==='publisher-capture:seachem-dust-settle');
const old=passages.find(p=>p.documentId==='publisher-capture:aqueon-old');
assert.ok(particle&&dust&&old);
assert.match(particle.rawText,/specks or particles/u);
assert.match(dust.rawText,/will usually settle out/u);
assert.match(old.text,/milky white or gray/u);
const tampered=structuredClone(parsed);
tampered.entries[0].excerpt+=' definitely poison every fish';
assert.equal(buildAquaPublisherCaptureCorpus(JSON.stringify(tampered)).documents.length,0,'forged quote fails all');
const phishing=structuredClone(parsed);
phishing.entries[1].url='https://seachem.zendesk.com.attacker.example/anything';
assert.equal(buildAquaPublisherCaptureCorpus(JSON.stringify(phishing)).documents.length,0,'lookalike host never trusted');
const duplicate=structuredClone(parsed);
duplicate.entries[1].url=duplicate.entries[0].url;
assert.equal(buildAquaPublisherCaptureCorpus(JSON.stringify(duplicate)).documents.length,0,'one bounded excerpt per page');
const promoted=structuredClone(parsed);
promoted.physicalActionPermission=true;
assert.equal(buildAquaPublisherCaptureCorpus(JSON.stringify(promoted)).documents.length,0,'publisher quote cannot authorize action');
console.log('AQUA_G3_ORIGINAL_CONTRAST_2_NEW_28_TOTAL_AND_FAIL_CLOSED_PASS');
