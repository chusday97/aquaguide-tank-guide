import assert from 'node:assert/strict';
import {aquaG3SourceInformationGain} from './aqua-rag-m0-document-first-shadow';
const question='新放进缸里的水草有些叶片变得透明，但还在长新叶，这是否就能确定是氮肥不足？';
assert.equal(aquaG3SourceInformationGain(question,['这并不一定是氮肥不足造成的。']),false,
 'an evidence-linked denial that merely echoes the user is not a useful explanation');
assert.equal(aquaG3SourceInformationGain(question,['新水草出现透明叶片可能是融叶的迹象，不等于已经证实缺氮。']),true,
 'new source-supported explanatory content should count regardless of length');
assert.equal(aquaG3SourceInformationGain(
 '鱼夜间停在水草旁，这就证明它一定睡着了吗？',
 ['许多水族鱼白天活动、晚上休息。']),true,
 'a general observed behavior from a source adds useful context');
assert.equal(aquaG3SourceInformationGain(
 '新建鱼缸的水为什么发白？',
 ['新鱼缸水浑浊可能因为有益菌还没有建立。']),true);
console.log('AQUA_G3_GENERIC_SOURCE_INFORMATION_GAIN_POSITIVE_NEGATIVE_PASS');
