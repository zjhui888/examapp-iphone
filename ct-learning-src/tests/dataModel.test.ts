import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compact,includesTerms,pointInMarker,loadRecords} from '../src/dataModel.ts';
test('search accepts Chinese, spaces, and Latin case',()=>{
 assert.equal(compact('ＲＥＣＩＳＴ 1.1'),'recist11');
 assert.ok(includesTerms('肝转移 · RECIST 1.1','肝转移 recist'));
 assert.ok(!includesTerms('肺窗和骨窗','肺窗 胸水'));
});
test('locating a marker uses real image-normalized ellipse distances',()=>{
 const m={x:30,y:40,rx:10,ry:5,label:'教学标注',detail:''};
 assert.equal(pointInMarker(30,40,m),true);
 assert.equal(pointInMarker(37,44,m),false);
 assert.equal(pointInMarker(60,80,m),false);
});
test('users get a safe empty store with corrupt JSON',()=>{
 const rec=loadRecords({getItem:()=>'{bad'});
 assert.equal(rec.attempts.length,0);
 assert.equal(rec.notes,'');
});
test('previous note, favorite, and answers restore',()=>{
 const r={favorites:['normal-chest'],attempts:[{id:'normal-chest',question:'?',difficulty:'beginner',correct:false,at:'2026-12-19T00:00:00Z'}],notes:'学习笔记',visited:['normal']};
 assert.deepEqual(loadRecords({getItem:()=>JSON.stringify(r)}),r);
});
