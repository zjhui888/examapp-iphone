/* Run with NODE_PATH pointing to a jsdom installation; localhost static server required. */
const assert=require('node:assert/strict');
const {JSDOM,VirtualConsole}=require('jsdom');
const BASE=process.env.TCM_TEST_URL||'http://127.0.0.1:8765/tcm/';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const server=process.env.TCM_TEST_URL?null:require('node:http').createServer((req,res)=>{let p=path.join(root,decodeURIComponent(new URL(req.url,BASE).pathname));if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}try{const data=fs.readFileSync(p);res.setHeader('Content-Type',p.endsWith('.js')?'application/javascript':p.endsWith('.css')?'text/css':p.endsWith('.svg')?'image/svg+xml':'text/html');res.end(data);}catch{res.writeHead(404);res.end();}});
const errors=[];
const vc=new VirtualConsole();vc.on('jsdomError',e=>{if(!/Not implemented: (window.scrollTo|navigation)/.test(e.message))errors.push(e.message);console.error(e.message,e.detail?.stack||'');});
async function load(url=BASE,seed){const dom=await JSDOM.fromURL(url,{resources:'usable',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){if(seed)w.localStorage.setItem('tcm-daily-fsrs6-v1',JSON.stringify(seed));w.scrollTo=()=>{};w.alert=()=>{};w.matchMedia=()=>({matches:false,addListener(){},removeListener(){}});}});await new Promise((resolve,reject)=>{if(dom.window.document.readyState==='complete')return resolve();dom.window.addEventListener('load',resolve);setTimeout(()=>reject(Error('load timeout')),10000).unref();});return dom;}
async function go(w,path){w.location.hash=path;await new Promise(r=>setTimeout(r,25));}
function input(w,text){const s=w.document.getElementById('search');s.value=text;s.dispatchEvent(new w.Event('input',{bubbles:true}));}
(async()=>{
 if(server)await new Promise(r=>server.listen(8765,'127.0.0.1',r));
 const d=await load(),w=d.window,doc=w.document;
 assert.equal(w.TCM_DIAGNOSTICS.formulas,184);assert.ok(w.TCM_DIAGNOSTICS.herbs>150);
 const original=JSON.stringify(w.TCM_DATA.map(f=>({id:f.id,name:f.name,dose:f.dose,source:f.source})));
 assert.equal(doc.querySelectorAll('.module-card').length,5);assert.ok(doc.querySelector('a[href="./skills/"]'));assert.ok(doc.querySelector('a[href="study.html#today-review"]'));assert.equal(doc.querySelector('a[href="./ocr/"]'),null);
 assert.equal(doc.querySelectorAll('.bottom-nav a').length,5);
 await go(w,'formula');assert.match(doc.getElementById('resultCount').textContent,/184/);
 input(w,'桂枝汤');assert.ok(doc.querySelector('#results a[href="#formula/8"]'));
 input(w,'不存在的方剂');assert.match(doc.getElementById('results').textContent,/暂未找到/);
 doc.querySelector('[data-clear]').click();assert.match(doc.getElementById('resultCount').textContent,/184/);
 await go(w,'formula/8');assert.match(doc.querySelector('main').textContent,/Word 口试歌诀/);assert.match(doc.querySelector('main').textContent,/桂枝 10g/);
 assert.equal(doc.querySelectorAll('.dose-chip').length,5);
 doc.querySelector('[data-save]').click();assert.ok(JSON.parse(w.localStorage.getItem('tcm-fav-v1')).includes(8));
 const n=doc.getElementById('personalNote');n.value='<img src=x onerror=alert(1)> 方歌笔记';n.dispatchEvent(new w.Event('input',{bubbles:true}));
 await go(w,'notes');assert.equal(doc.querySelector('main img'),null);assert.match(doc.querySelector('main').textContent,/方歌笔记/);
 await go(w,'favorites');assert.match(doc.querySelector('main').textContent,/桂枝汤/);
 await go(w,'herb/薄荷');assert.match(doc.querySelector('main').textContent,/3～6g/);assert.match(doc.querySelector('main').textContent,/肺、肝经/);
 await go(w,'herb');input(w,'麦门冬');assert.match(doc.querySelector('#results').textContent,/麦冬/);
 await go(w,'formula/184');assert.match(doc.querySelector('main').textContent,/玉液汤/);assert.match(doc.querySelector('.raw-dose').textContent,/葛根 5g/);assert.match(doc.querySelector('main').textContent,/益气生津/);
 await go(w,'tangtou');assert.match(doc.getElementById('resultCount').textContent,/331/);input(w,'四君子汤');assert.ok(doc.querySelector('#results a[href="#tangtou/1-1"]'));await go(w,'tangtou/1-1');assert.match(doc.querySelector('main').textContent,/六君子汤/);assert.match(doc.querySelector('main').textContent,/主治/);
 for(const e of w.TCM_TANGTOU.entries){assert.ok(e.song&&e.effect&&e.indications,e.id);if(e.parent)assert.ok(w.TCM_TANGTOU.entries.some(x=>x.id===e.parent));}
 await go(w,'formula/158');assert.match(doc.querySelector('main').textContent,/10（原录未标单位）/);
 await go(w,'formula/131');assert.match(doc.querySelector('main').textContent,/方名与组成不符|方名与组成明显不符/);assert.equal(doc.querySelector('a[href="study.html#f131"]'),null);
 await go(w,'lectures');assert.equal(w.TCM_DIAGNOSTICS.lectures,24);assert.equal(w.TCM_DIAGNOSTICS.lecturePages,65);assert.match(doc.getElementById('resultCount').textContent,/24 条/);
 assert.equal(doc.querySelectorAll('#results .row').length,24);
 doc.querySelector('[data-category="2026年"]').click();assert.match(doc.getElementById('resultCount').textContent,/12 条/);input(w,'泽漆牡蛎散');assert.ok(doc.querySelector('#results a[href="#lectures/2026-01"]'));
 for(const e of w.TCM_ONCOLOGY_LECTURES.entries){await go(w,'lectures/'+e.id);assert.equal(doc.querySelectorAll('.lecture-page').length,e.pages.length);assert.deepEqual(Array.from(doc.querySelectorAll('.lecture-paragraph'),el=>el.textContent),Array.from(e.pages.flatMap(pg=>pg.paragraphs)));assert.ok(doc.querySelector('a[download]'));}
 doc.querySelector('[data-save]').click();await go(w,'favorites');assert.ok(doc.querySelector('a[href="#lectures/2026-12"]'));
 await go(w,'oncology');assert.ok(doc.querySelector('a[href="#lectures"]'));input(w,'泽漆牡蛎散');assert.ok(doc.querySelector('#results a[href="#lectures/2026-01"]'));doc.querySelector('[data-clear]').click();
 await go(w,'oncology');assert.match(doc.getElementById('resultCount').textContent,/6 条/);
 input(w,'刘鲁明');assert.match(doc.querySelector('#results').textContent,/清胰化积/);
 await go(w,'oncology/qyhj2020');assert.match(doc.querySelector('main').textContent,/七味版本/);assert.match(doc.querySelector('main').textContent,/不能|临床适用性/);
 await go(w,'oncology');doc.querySelector('[data-clear]').click();doc.querySelector('[data-mode="pairs"]').click();assert.equal(doc.querySelectorAll('.pair-card').length,8);
 doc.querySelector('[data-mode="original"]').click();assert.match(doc.getElementById('resultCount').textContent,/5 条/);
 await go(w,'medicine');assert.match(doc.getElementById('resultCount').textContent,/13 条/);input(w,'白土苓');assert.match(doc.querySelector('#results').textContent,/复方苦参注射液/);
 await go(w,'medicine/m-feiliuping');assert.match(doc.querySelector('main').textContent,/院内制剂/);assert.match(doc.querySelector('main').textContent,/仅限广安门/);
 // Full original-book index, each stable ID and its page anchors.
 await go(w,'shennong');assert.match(doc.getElementById('shenCount').textContent,/385/);
 const all=w.TCM_SHENNONG_FULL.entries;
 assert.equal(all.length,385);assert.equal(new Set(all.map(x=>x.id)).size,385);
 for(const [cat,n] of [['上经',142],['中经',112],['下经',103],['增补',28]]){
   doc.querySelector('[data-shen-cat="'+cat+'"]').click();
   assert.match(doc.getElementById('shenCount').textContent,new RegExp('^'+n+' 条'));
 }
 doc.getElementById('shenClear').click();
 const sh=doc.getElementById('shenSearch');sh.value='黄芪';sh.dispatchEvent(new w.Event('input',{bubbles:true}));
 assert.ok(doc.querySelector('#shenResults a[href="#shennong/main-58"]'));
 await go(w,'shennong/main-58');assert.match(doc.querySelector('main').textContent,/黄耆/);
 doc.querySelector('[data-save]').click();assert.ok(JSON.parse(w.localStorage.getItem('tcm-bookmarks-v2')).includes('shennong:main-58'));
 await go(w,'favorites');assert.match(doc.querySelector('main').textContent,/黄耆/);
 await go(w,'shennong/theory');assert.match(doc.querySelector('main').textContent,/PDF第17—18页/);assert.match(doc.querySelector('main').textContent,/炮制/);
 for(const e of all){
   assert.ok(e.pages.length&&e.pages.every(p=>p>=4&&p<=129));
   assert.ok(e.fields.every(f=>e.pages.includes(f.bookPage)));
   assert.ok(e.examples.every(f=>e.pages.includes(f.bookPage)));
   await go(w,'shennong/'+e.id);
   assert.ok(doc.querySelector('main').textContent.includes(e.rawHeading),e.id);
   assert.ok(doc.querySelector('main').textContent.includes('PDF 第 '+(e.pages[0]+15)+' 页'),e.id);
 }
 await go(w,'shennong/supp-28');assert.match(doc.querySelector('main').textContent,/黄土汤/);assert.match(doc.querySelector('main').textContent,/PDF 第 144 页/);
 await go(w,'herb');input(w,'朱砂');assert.ok(doc.querySelector('#results a[href="#shennong/main-1"]'));
 console.log('PASS: all 385 source entries, four source sections, duplicate names, original page anchors, linked search, favorites and theory.');
 // Every formula must render its complete, unchanged source string.
 for(const f of w.TCM_DATA){await go(w,'formula/'+f.id);assert.equal(doc.querySelector('.raw-dose').textContent,'原录全文：'+f.dose,'dose mismatch: '+f.id);assert.ok(doc.querySelectorAll('.dose-chip').length>0,'no parsed items: '+f.id);assert.ok(doc.querySelector('main').textContent.includes(w.TCM_FORMULA_UPDATES.clinical[f.id][0]));assert.ok(doc.querySelector('main').textContent.includes(w.TCM_FORMULA_UPDATES.clinical[f.id][1]));if(w.TCM_FORMULA_UPDATES.word[f.id])assert.equal(doc.querySelector('.song').dataset.originalSong,w.TCM_FORMULA_UPDATES.word[f.id].song);}
 assert.equal(JSON.stringify(w.TCM_DATA.map(f=>({id:f.id,name:f.name,dose:f.dose,source:f.source}))),original);
 await go(w,'about');doc.querySelector('[data-toggle-theme]').click();assert.equal(doc.documentElement.dataset.theme,'light');
 assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS: five modules, search, empty state, source details, favorites, notes escaping, missing units, all 183 locked dose strings.');
 console.log('Diagnostics:',JSON.stringify(w.TCM_DIAGNOSTICS));
 d.window.close();
 const old=await load(BASE+'study.html');const ow=old.window;
 ow.document.getElementById('fcRecapMode').click();assert.match(ow.document.getElementById('fcRecapPanel').textContent,/今天还没有/);ow.document.getElementById('fcRecapStart').click();assert.ok(ow.document.querySelector('[data-fc-action="reveal"]'));
 ow.document.querySelector('[data-fc-action="reveal"]').click();
 assert.ok(ow.document.querySelector('[data-fc-action="rate"]'));
 ow.document.querySelector('[data-grade="3"]').click();
 const fsrs=JSON.parse(ow.localStorage.getItem('tcm-daily-fsrs6-v1'));assert.ok(Object.keys(fsrs.records).length>0);
 assert.ok(!Object.keys(fsrs.records).some(id=>['131','135'].includes(id)));
 const studiedID=Object.keys(fsrs.records)[0];const snapshot=ow.localStorage.getItem('tcm-daily-fsrs6-v1');
 ow.document.getElementById('fcRecapMode').click();assert.equal(ow.document.querySelectorAll('.fc-recap-item').length,1);assert.equal(ow.document.querySelector('.fc-recap-item').dataset.recapId,studiedID);assert.match(ow.document.querySelector('.fc-recap-grade').textContent,/掌握/);
 ow.document.getElementById('fcRecapExpand').click();assert.equal(ow.document.querySelector('.fc-recap-item').open,true);assert.ok(ow.document.querySelector('.fc-recap-body .fc-original'));ow.document.getElementById('fcRecapCollapse').click();assert.equal(ow.document.querySelector('.fc-recap-item').open,false);assert.equal(ow.localStorage.getItem('tcm-daily-fsrs6-v1'),snapshot);
 const past=new Date();past.setDate(past.getDate()-1);const copy={...fsrs,records:{...fsrs.records, 184:{...fsrs.records[studiedID],lastAt:past.getTime(),firstAt:past.getTime()}}};const recall=await load(BASE+'study.html#today-review',copy);assert.equal(recall.window.document.querySelectorAll('.fc-recap-item').length,1);assert.equal(recall.window.document.querySelector('.fc-recap-item').dataset.recapId,studiedID);recall.window.close();

 assert.equal(errors.length,0,errors.join('\n'));
 ow.close();console.log('PASS: existing daily review reveals, grades, schedules, and saves using the original FSRS storage key.');
 if(server)server.close();
})().catch(e=>{if(server)server.close();console.error(e);process.exit(1)});
