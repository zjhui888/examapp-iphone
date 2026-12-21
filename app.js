/*
 * 出科考核模拟练习：教育用途，不与原品牌或医院系统关联。
 * 全部内容在本机运行：无联网接口、无上传、无埋点。
 */
(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const letters = ['A', 'B', 'C', 'D', 'E'];
const STORAGE = 'integrative_clinical_exam_2026_v1';
const PREFS = 'integrative_clinical_exam_prefs_v1';
const TOTAL_TIME = 60 * 60 * 1000;
let exam = null;
let currentIndex = 0;
let ticker = null;
let toastTimer = null;
let confirmAction = null;
let previewTextSize = 18;
let reviewFilter = 'all';
let deferredInstallPrompt = null;

const store = {
  get(key) { try {return JSON.parse(localStorage.getItem(key));} catch (_) {return null;} },
  set(key, value) { try {localStorage.setItem(key,JSON.stringify(value));} catch (_) { /* private mode fallback */ } }
};
const clean = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function randGen(seed) { let x = seed >>> 0; return () => {x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296;}; }
function randomSeed() {
  try {const arr=new Uint32Array(1);crypto.getRandomValues(arr);return arr[0]||1;}
  catch(_){return (Date.now() ^ Math.floor(Math.random()*0xffffffff))>>>0;}
}
function shuffle(a,rng){const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function pickDifferent(topic, peers, prop, n, rng){
 const filtered=shuffle(peers.filter(p=>p.id!==topic.id),rng);const out=[];const used=new Set([topic[prop]]);
 for(const p of filtered){const val=String(p[prop]);if(!used.has(val)){out.push(val);used.add(val);}if(out.length===n)break;}
 if(out.length<n)throw new Error('可用的干扰项不足：'+topic.name+' / '+prop);
 return out;
}
function formatAnswer(t, type, ti, peers, rng){
 const symptom = t.clue, diagnosis=t.test, care=t.care, zheng=t.syndrome, tcm=t.tcm;
 let stem='', options=[];
 function single(correct, wrong){options=[{text:correct,correct:true},...wrong.map(v=>({text:v,correct:false}))];}
 function multi(correct,wrong){options=[...correct.map(v=>({text:v,correct:true})),...wrong.map(v=>({text:v,correct:false}))];}
 const by=(p,n=4)=>pickDifferent(t,peers,p,n,rng);
 if(type==='A1'){
   switch(ti){
    case 0: stem=`关于“${t.name}”，下列哪项临床特征最具有提示意义？`;single(symptom,by('clue'));break;
    case 1: stem=`对临床怀疑“${t.name}”的患者，下列哪项检查或评估更有针对性？`;single(diagnosis,by('test'));break;
    case 2: stem=`“${t.name}”在明确诊断后，其合理处理原则是？`;single(care,by('care'));break;
    case 3: stem=`“${t.name}”患者中医辨证为“${zheng}”时，下列哪项治法较为契合？`;single(tcm,by('tcm'));break;
    default: stem=`下列有关“${t.name}”的疾病与临床表现对应关系，哪项最恰当？`;single(`${t.name}——${symptom}`,by('clue').map(v=>`${t.name}——${v}`));
   }
 } else if(type==='A2'){
  const group = t.group;
  const role = group==='pd'?'患儿，6岁':group==='gy'?'女性，32岁':group==='on'?'患者，58岁':group==='em'?'患者，56岁':group==='pr'?'居民，48岁':'患者，45岁';
  const lead=`${role}，就诊时可见：${symptom}。`;
  switch(ti){
   case 0: stem=`${lead}结合上述关键表现，首先应重点考虑的诊断是？`;single(t.name,by('name'));break;
   case 1: stem=`${lead}临床初步考虑“${t.name}”，为进一步评估，宜重点选择？`;single(diagnosis,by('test'));break;
   case 2: stem=`${lead}经评估考虑“${t.name}”，下列处理较为恰当的是？`;single(care,by('care'));break;
   default: stem=`${lead}完成必要诊治后，中医辨证归为“${zheng}”，配合治疗的治法宜选？`;single(tcm,by('tcm'));
  }
 } else {
  if(ti===0){
   stem=`关于“${t.name}”的中西医结合诊疗认识，下列正确的有（多选）？`;
   const ct=[`临床典型线索可包括：${symptom}`,`针对性检查可考虑：${diagnosis}`,`规范处理可包括：${care}`];
   const others=by('test',1).concat(by('care',1));
   const wrong=[`可不经鉴别，直接以“${others[0]}”作为本病唯一确诊依据`,`所有患者均应不加评估地仅按“${others[1]}”处理`];
   multi(ct,wrong);
  } else {
   stem=`对“${t.name}”开展中西医结合管理时，下列说法合理的有（多选）？`;
   const ct=[`西医评估重视：${diagnosis}`,`辨证属于“${zheng}”时可考虑“${tcm}”`,`诊疗中需识别：${symptom}`];
   const others=by('name',2);
   const wrong=[`明确本病后无需复评，可直接将“${others[0]}”的全部治疗方案照搬`,`仅凭“${others[1]}”诊断即可替代本病相关检查与临床评估`];
   multi(ct,wrong);
  }
 }
 const shuffled=shuffle(options,rng);
 if(shuffled.length!==5)throw new Error('选项生成不完整：'+t.name);
 const answer=shuffled.map((o,i)=>o.correct?i:-1).filter(i=>i>=0);
 const note=`核心知识点：${t.name}。典型表现：${symptom}；针对性评估：${diagnosis}；处理原则：${care}。中医辨证可见“${zheng}”，相应治法为“${tcm}”。中医干预应服从疾病严重程度评估，不替代急症救治或规范诊疗。`;
 return {id:`${t.id}:${type}:${ti}`,type,text:stem,options:shuffled.map(o=>o.text),answer,explanation:note};
}
function createExam(person, phone, department, version) {
 const seed=randomSeed();let rng=randGen(seed);
 const peers=DEPARTMENTS[department].map(id=>QUESTION_TOPICS[id]);
 const buildPool=(type,n)=>{
   const tcount=type==='A1'?5:type==='A2'?4:2;
   const pool=[];
   for(const topic of peers){for(let i=0;i<tcount;i++)pool.push(formatAnswer(topic,type,i,peers,rng));}
   if(pool.length<n)throw new Error(`${department}题库不足：${pool.length}/${n}`);
   return shuffle(pool,rng).slice(0,n);
 };
 const qs=[...buildPool('A1',50),...buildPool('A2',30),...buildPool('X',20)];
 const startedAt=Date.now();
 return {name:person,phone,department,version,seed,startedAt,deadline:startedAt+TOTAL_TIME,questions:qs,answers:Array.from({length:100},()=>[]),marks:[],submitted:false,score:null,finishedAt:null,timedOut:false};
}
function saveExam(){if(exam)store.set(STORAGE,exam);}
function answeredCount(){return exam.answers.reduce((n,a)=>n+(a.length?1:0),0);}
function equal(a,b){if(!a || !b || a.length!==b.length)return false;const s=new Set(a);return b.every(x=>s.has(x));}
function isCorrect(i){return equal(exam.answers[i],exam.questions[i].answer);}
function renderWatermark(visible){
 const layer=$('examWatermark');
 layer.classList.toggle('hidden',!visible || !exam);
 if(!visible || !exam){layer.style.removeProperty('--watermark-image');return;}
 const suffix=String(exam.phone||'').replace(/\D/g,'').slice(-4);
 const label=`${exam.name} ${suffix}`;
 // Escape candidate data before embedding it in SVG; never include the full phone number.
 const fontSize=Math.min(20,146/Math.max(1,Array.from(label).reduce((n,c)=>n+(/[\x00-\x7f]/.test(c)?0.56:1),0)));
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="130" viewBox="0 0 180 130"><text x="90" y="65" text-anchor="middle" dominant-baseline="middle" transform="rotate(-20 90 65)" fill="#777385" fill-opacity="0.13" font-family="sans-serif" font-size="${fontSize}">${clean(label)}</text></svg>`;
 layer.style.setProperty('--watermark-image',`url("data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g,'%27')}")`);
}
function showView(id){['setupView','examView','resultView'].forEach(view=>$(view).classList.toggle('hidden',view!==id));renderWatermark(id!=='setupView');}
function showToast(message){const node=$('toast');node.textContent=message;node.classList.remove('hidden');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.add('hidden'),2100);}
function revealOverlay(id){$(id).classList.remove('hidden');}
function hideOverlay(id){$(id).classList.add('hidden');}
function hideAllOverlays(){document.querySelectorAll('.overlay').forEach(el=>el.classList.add('hidden'));}
function updateTimer(){if(!exam || exam.submitted)return;
 const left=Math.max(0,exam.deadline-Date.now());const sec=Math.ceil(left/1000),mm=String(Math.floor(sec/60)).padStart(2,'0'),ss=String(sec%60).padStart(2,'0');
 $('countdown').textContent=`${mm}:${ss}`;$('countdown').classList.toggle('urgent',sec<=300);
 if(left<=0)submitFinal(true);
}
function startTicker(){if(ticker)clearInterval(ticker);updateTimer();ticker=setInterval(updateTimer,500);}
function stopTicker(){if(ticker)clearInterval(ticker);ticker=null;}
function drawExam(){
 showView('examView');
 $('examTitle').textContent=`${exam.department}出科考核 ${exam.version}`;
 $('candidateLabel').textContent=`${exam.name}  ${exam.phone}`;
 renderQuestion();startTicker();
}
function renderQuestion(){if(!exam || exam.submitted)return;
 const q=exam.questions[currentIndex];
 $('questionHeader').textContent=`${currentIndex+1}/100.【${q.type}型题】 题干：`;
 $('questionText').textContent=q.text;
 $('progressFill').style.width=`${(currentIndex+1)}%`;
 const all=exam.answers[currentIndex]||[];
 $('optionsList').innerHTML=q.options.map((v,i)=>`
    <button type="button" class="option ${q.type==='X'?'multi':''} ${all.includes(i)?'is-selected':''}" data-option="${i}" aria-pressed="${all.includes(i)}">
      <span class="radio" aria-hidden="true"></span><span class="optext">${letters[i]}. ${clean(v)}</span>
    </button>`).join('');
 $('miniNote').textContent=q.type==='X'?'X 型题为多项选择题（须选全且不多选）':'';
 $('prevBtn').disabled=(currentIndex===0);$('nextBtn').textContent=(currentIndex===99?'最后一题':'下一题');
 $('markText').textContent=exam.marks.includes(currentIndex)?'已标记':'标记';
 $('markBtn').classList.toggle('is-marked',exam.marks.includes(currentIndex));
 $('questionScroll').scrollTop=0;
}
function handleOption(i){const q=exam.questions[currentIndex],current=exam.answers[currentIndex]||[];
 if(q.type==='X'){
  const s=new Set(current);if(s.has(i))s.delete(i);else s.add(i);exam.answers[currentIndex]=Array.from(s).sort((a,b)=>a-b);
 }else exam.answers[currentIndex]=[i];
 saveExam();renderSelection();
}
function renderSelection(){const answer=exam.answers[currentIndex]||[];
 document.querySelectorAll('.option').forEach((el,i)=>{el.classList.toggle('is-selected',answer.includes(i));el.setAttribute('aria-pressed',String(answer.includes(i)));});
}
function moveTo(i){if(!exam || exam.submitted)return;currentIndex=Math.max(0,Math.min(99,i));renderQuestion();}
function buildCards(){
 const answered=answeredCount();$('cardInfo').textContent=`已答 ${answered} / 100　　未答 ${100-answered}　　已标记 ${exam.marks.length}`;
 const sections=[['A1型题（单选）',0,50],['A2型题（单选）',50,80],['X型题（多选）',80,100]];
 $('cardSections').innerHTML=sections.map(([title,start,end])=>`
  <section class="card-section"><h4>${title}　${start+1}—${end}</h4><div class="card-grid">
  ${Array.from({length:end-start},(_,j)=>{const idx=start+j;return `<button class="card-num ${exam.answers[idx].length?'answered':''} ${exam.marks.includes(idx)?'flagged':''} ${currentIndex===idx?'current':''}" data-goto="${idx}">${idx+1}</button>`;}).join('')}
  </div></section>`).join('');
}
function openConfirm(){hideOverlay('cardOverlay');$('confirmTitle').textContent='确认交卷？';const count=answeredCount();
 $('confirmDetail').textContent=`本次${exam.department}出科考核 ${exam.version} 共 100 题，已作答 ${count} 题，未作答 ${100-count} 题。交卷后不能修改答案，确认提交吗？`;
 $('cancelSubmit').textContent='继续答题';$('confirmSubmit').textContent='确认交卷';confirmAction=()=>submitFinal(false);
 revealOverlay('confirmOverlay');
}
function submitFinal(timedOut){if(!exam || exam.submitted)return;
 hideAllOverlays();stopTicker();
 exam.submitted=true;exam.timedOut=!!timedOut;exam.finishedAt=Date.now();
 exam.score=exam.questions.reduce((s,q,i)=>s+(isCorrect(i)?1:0),0);
 saveExam();showResult();if(timedOut)showToast('考试时间结束，已自动交卷');
}
function showResult(){stopTicker();showView('resultView');
 $('resultScore').textContent=exam.score;
 $('resultMeta').innerHTML=`<div><b>姓名：</b>${clean(exam.name)}　<b>电话：</b>${clean(exam.phone)}</div><div><b>科目：</b>${clean(exam.department)}出科考核 ${clean(exam.version)}</div><div><b>答题：</b>${answeredCount()} / 100　　<b>考试：</b>${exam.timedOut?'倒计时结束':'主动交卷'}</div><div><b>结束时间：</b>${new Date(exam.finishedAt).toLocaleString('zh-CN')}</div>`;
 $('resultStats').innerHTML=[['A1型题',0,50],['A2型题',50,80],['X型题',80,100]].map(([label,a,b])=>{
 const score=Array.from({length:b-a},(_,j)=>isCorrect(a+j)).filter(Boolean).length;
 return `<div><b>${score}<small style="font-size:13px">/${b-a}</small></b><span>${label}</span></div>`;
 }).join('');
}
function drawReview(){
 $('reviewContent').innerHTML=exam.questions.map((q,i)=>({q,i})).filter(({i})=>reviewFilter==='all'||reviewFilter==='wrong'&&!isCorrect(i)||reviewFilter==='marked'&&exam.marks.includes(i)).map(({q,i})=>{
 const user=exam.answers[i]||[], correct=exam.questions[i].answer;
 const typeStatus=!user.length?'未作答':isCorrect(i)?'正确':'错误';
 return `<section class="review-item"><h4>${i+1}.【${q.type}型题】${clean(q.text)} <span style="color:${typeStatus==='正确'?'#16a16b':'#d3444a'}">（${typeStatus}）</span></h4>
 ${q.options.map((op,j)=>`<div class="review-option ${correct.includes(j)?'correct':''} ${user.includes(j)&&!correct.includes(j)?'user-wrong':''}">${letters[j]}. ${clean(op)} ${correct.includes(j)?'✓ 正确答案':''} ${user.includes(j)?'［我的选择］':''}</div>`).join('')}
 <div class="review-bottom"><div><b>正确答案：</b>${correct.map(j=>letters[j]).join('、')}　<b>我的答案：</b>${user.length?user.map(j=>letters[j]).join('、'):'未作答'}</div><div>${clean(q.explanation)}</div></div></section>`;
 }).join('')||'<p style="text-align:center;color:#9098a4;margin:30px 0">暂无相应试题</p>';
}
function syncDepartmentQuickSelect(){
 const val=$('department').value;
 document.querySelectorAll('input[name=deptQuick]').forEach(el=>{el.checked=(el.value===val);});
}
function initSetup(){
 const select=$('department');
 // 科室选项直接写入 HTML：即使在禁止 JavaScript 的附件预览器中也可以看到全部科室。
 // 同时保留动态兜底，防止某些打包器处理了 select 内容。
 if(select.options.length<2){
   Object.keys(DEPARTMENTS).forEach(name=>select.add(new Option(name,name)));
 }
 const warning=$('jsWarning');if(warning)warning.classList.add('hidden');
 const prefs=store.get(PREFS);if(prefs){$('personName').value=prefs.name||'';$('personPhone').value=prefs.phone||'';if(DEPARTMENTS[prefs.department])select.value=prefs.department;document.querySelectorAll('input[name=version]').forEach(el=>el.checked=el.value===String(prefs.version||'1'));}
 syncDepartmentQuickSelect();
 const prev=store.get(STORAGE);
 if(prev && prev.questions && prev.questions.length===100){exam=prev;
  $('resumeBtn').classList.toggle('hidden',!!exam.submitted);
 }
 showView('setupView');
}
function validateInputs(){
 const person=$('personName').value.trim(),phone=$('personPhone').value.trim(),dept=$('department').value;
 const version=document.querySelector('input[name=version]:checked').value;
 if(!person){showToast('请先填写姓名');$('personName').focus();return null;}
 if(!/^[0-9+()\-\s]{6,20}$/.test(phone)){showToast('请填写有效的电话号码');$('personPhone').focus();return null;}
 if(!DEPARTMENTS[dept]){showToast('请选择考试科室');$('department').focus();return null;}
 return {person,phone,dept,version};
}
function startFromForm(ev){if(ev)ev.preventDefault();const values=validateInputs();if(!values)return;
 if(exam && !exam.submitted){const yes=window.confirm('开始一份新试卷将替换上次未完成的试卷。确定重新开始吗？');if(!yes)return;}
 try{
  exam=createExam(values.person,values.phone,values.dept,values.version);currentIndex=0;
  store.set(PREFS,{name:values.person,phone:values.phone,department:values.dept,version:values.version});
  saveExam();$('resumeBtn').classList.add('hidden');drawExam();
 }catch(err){showToast('组卷失败：'+err.message);console.error(err);}
}
function returnSetup(){stopTicker();hideAllOverlays();
 $('resumeBtn').classList.toggle('hidden',!exam||!!exam.submitted);
 showView('setupView');
}
function saveResultFile(){
 if(!exam||!exam.submitted)return;
 const lines=[
 '中西医结合出科考核',`姓名：${exam.name}`,`电话：${exam.phone}`,`科室：${exam.department}出科考核 ${exam.version}`,`分数：${exam.score}/100`,
 `已答：${answeredCount()}/100`,`考试结束时间：${new Date(exam.finishedAt).toLocaleString('zh-CN')}`,'题目序号 | 题型 | 我的答案 | 正确答案 | 判定'];
 exam.questions.forEach((q,i)=>{const ans=(exam.answers[i]||[]).map(n=>letters[n]).join('')||'未答',correct=q.answer.map(n=>letters[n]).join('');lines.push(`${i+1} | ${q.type} | ${ans} | ${correct} | ${isCorrect(i)?'正确':'错误'}`);});
 lines.push('仅供本人复习；不可作为真实考试成绩证明。');
 const blob=new Blob(['\ufeff'+lines.join('\n')],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${exam.department}出科考核${exam.version}_模拟成绩.txt`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function isStandalone() {
 return Boolean((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true);
}
function initializeInstall() {
 if (isStandalone()) $('installStrip').classList.add('hidden');
 window.addEventListener('beforeinstallprompt', ev => {
  ev.preventDefault();
  deferredInstallPrompt = ev;
  $('installBtn').textContent='安装到桌面';
 });
 window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  $('installStrip').classList.add('hidden');
  showToast('已添加到主屏幕');
 });
 $('installBtn').addEventListener('click', async () => {
  if (isStandalone()) {showToast('已经以桌面应用模式打开');return;}
  if (location.protocol === 'file:') {
   $('installGuide').innerHTML='<p>此文件目前是本地 HTML 预览，不能直接安装为支持离线运行的 PWA。</p><ol><li>先把下载的 PWA 文件夹整体上传到 HTTPS 网站。</li><li>然后在手机 Safari 打开该网站，再使用“分享 → 添加到主屏幕”。</li></ol><p class="instruction-note">本地浏览器预览与网站安装是两种不同模式；必须先使用 HTTPS 部署。</p>';
   revealOverlay('installOverlay');return;
  }
  if (deferredInstallPrompt) {
   deferredInstallPrompt.prompt();
   await deferredInstallPrompt.userChoice;
   deferredInstallPrompt = null;
   return;
  }
  const ua=navigator.userAgent||'';
  const ios=/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const instructions = ios
    ? '<p>在 iPhone 或 iPad 上添加桌面图标：</p><ol><li>使用 <b>Safari</b> 打开当前 HTTPS 网站。</li><li>点击浏览器的<b>分享</b>按钮（方框向上箭头）。</li><li>向下找到并点击<b>添加到主屏幕</b>，确认名称后点<b>添加</b>。</li><li>返回桌面，点击“出科考核”图标，即可全屏打开。</li></ol>'
    : '<p>在手机上添加桌面图标：</p><ol><li>使用 Chrome 等支持 PWA 的浏览器打开 HTTPS 网站。</li><li>点击浏览器菜单，找到<b>安装应用</b>或<b>添加到主屏幕</b>。</li><li>确认安装，之后在桌面点击应用图标即可打开。</li></ol>';
  $('installGuide').innerHTML=instructions+'<p class="instruction-note">首次安装时需联网打开网站，使题库缓存完成。之后已缓存的练习功能可离线使用；本地练习记录保存在当前设备中。</p>';
  revealOverlay('installOverlay');
 });
 $('installCloseBtn').addEventListener('click',()=>hideOverlay('installOverlay'));
}
function bind(){
 $('department').addEventListener('change',syncDepartmentQuickSelect);
 document.querySelectorAll('input[name=deptQuick]').forEach(radio=>radio.addEventListener('change',()=>{
   if(!radio.checked)return;
   $('department').value=radio.value;
   $('deptFallback').open=false;
 }));
 $('setupForm').addEventListener('submit',startFromForm);
 $('resumeBtn').addEventListener('click',()=>{if(!exam)return;currentIndex=0;drawExam();});
 $('backBtn').addEventListener('click',()=>{if(window.confirm('返回填写页面？考试倒计时不会暂停，作答记录会保存。'))returnSetup();});
 $('settingsBtn').addEventListener('click',()=>revealOverlay('settingsOverlay'));
 $('optionsList').addEventListener('click',(e)=>{const el=e.target.closest('[data-option]');if(el)handleOption(Number(el.dataset.option));});
 $('prevBtn').addEventListener('click',()=>moveTo(currentIndex-1));
 $('nextBtn').addEventListener('click',()=>{if(currentIndex===99){showToast('已到最后一题，可以点击“交卷”');return;}moveTo(currentIndex+1);});
 $('refreshBtn').addEventListener('click',()=>{renderQuestion();showToast('本题已刷新，原有答案已保留');});
 $('markBtn').addEventListener('click',()=>{const s=new Set(exam.marks);s.has(currentIndex)?s.delete(currentIndex):s.add(currentIndex);exam.marks=Array.from(s).sort((a,b)=>a-b);saveExam();renderQuestion();});
 $('cardBtn').addEventListener('click',()=>{buildCards();revealOverlay('cardOverlay');});
 $('cardSections').addEventListener('click',(e)=>{const btn=e.target.closest('[data-goto]');if(btn){moveTo(Number(btn.dataset.goto));hideOverlay('cardOverlay');}});
 $('submitBtn').addEventListener('click',openConfirm);$('sheetSubmit').addEventListener('click',openConfirm);
 $('cancelSubmit').addEventListener('click',()=>hideOverlay('confirmOverlay'));
 $('confirmSubmit').addEventListener('click',()=>{hideOverlay('confirmOverlay');if(confirmAction)confirmAction();});
 document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>hideOverlay(b.dataset.close)));
 $('exitExam').addEventListener('click',()=>{hideOverlay('settingsOverlay');returnSetup();});
 document.querySelectorAll('.font-btn').forEach(el=>el.addEventListener('click',()=>{previewTextSize=Math.max(14,Math.min(24,previewTextSize+Number(el.dataset.size)));document.documentElement.style.setProperty('--fontSize',previewTextSize+'px');showToast('字体大小已调整');}));
 document.querySelectorAll('[data-nav]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.nav==='考试')return;if(b.dataset.nav==='首页'){if(window.confirm('离开当前考试？计时不会暂停。'))returnSetup();}else showToast('当前仅开放考试模块');}));
 $('resultHome').addEventListener('click',returnSetup);
 $('reviewBtn').addEventListener('click',()=>{reviewFilter='all';document.querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('filter-selected',b.dataset.filter==='all'));drawReview();revealOverlay('reviewOverlay');});
 document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{reviewFilter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('filter-selected',x===b));drawReview();}));
 $('restartBtn').addEventListener('click',()=>{if(!exam)return;const {name,phone,department,version}=exam;exam=createExam(name,phone,department,version);currentIndex=0;saveExam();drawExam();});
 $('exportBtn').addEventListener('click',saveResultFile);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden && exam && !exam.submitted)updateTimer();});
}
initSetup();bind();initializeInstall();
if('serviceWorker' in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));
})();
