import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {test} from 'node:test';
import type {Case} from '../src/dataModel.ts';

test('real CT has true well-formed local imagery plus explicit provenance and reuse terms',()=>{
 const cases:Case[]=['normal','cancers','abnormal'].flatMap(f=>JSON.parse(readFileSync('src/data/'+f+'.json','utf8')));
 const ids=new Set<string>();
 for(const c of cases){
   assert.ok(c.id&&!ids.has(c.id), 'Duplicate: '+c.id);ids.add(c.id);
   if(c.kind==='real'){
     assert.ok(c.source?.url?.startsWith('https://') && c.source.license,'Source/permission: '+c.id);
     assert.ok(c.slides.length>0,'Missing real image: '+c.id);
   }
   for(const s of c.slides){
     if(s.src)assert.ok(!s.src.includes('..')&&existsSync('public/'+s.src),'Missing '+s.src);
     for(const m of s.markers||[])assert.ok(m.x>=0&&m.x<=100&&m.y>=0&&m.y<=100,'Invalid marker: '+c.id);
   }
   if(c.question)assert.ok(c.question.answer>=0&&c.question.answer<c.question.choices.length,'Invalid question: '+c.id);
 }
 assert.equal(cases.filter(c=>c.kind==='real'&&c.id.startsWith('cancer-')).length,5);
 assert.equal(cases.filter(c=>c.kind==='real'&&c.id.startsWith('normal-')).length,5);
});
