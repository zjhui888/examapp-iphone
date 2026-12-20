"use strict";
const $=id=>document.getElementById(id),E=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const C=window.TCMCase,cat=C.createCatalog(window.TCM_DATA||[]),F=C.fields,uuid=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2);
let queue=[],pages=[],drafts=[],activePage="",running=false,pauseRequested=false,worker=null,pdfLib=null,ocrPromise=null;
let records=[],vaultKey=null,vaultSalt=null;const VAULT="tcm-case-vault-v1";
$("sforms").textContent=cat.entries.length;
function showTab(id){document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("hide",x.id!==id));document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x.dataset.tab===id));if(id==="review")renderDrafts();if(id==="records")renderRecords();window.scrollTo(0,0)}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
function stats(){$("sfiles").textContent=queue.length;$("spages").textContent=pages.length;$("sdrafts").textContent=drafts.length;$("reviewCount").textContent=drafts.length;$("recordCount").textContent=vaultKey?records.length:"🔒";$("fileCount").textContent=queue.length+" / 200"}
function status(t){$("processStatus").textContent=t}
function renderQueue(){
 $("fileList").innerHTML=queue.length?queue.map((q,i)=>'<div class="fileline"><span class="num">'+(i+1)+'</span><div class="filename">'+E(q.name)+'</div><span class="status">'+E(q.status)+(q.done?' · '+q.done+'页':'')+'</span><div class="fileops"><button data-move="'+i+'" data-dir="-1" '+(running||i===0?'disabled':'')+'>↑</button><button data-move="'+i+'" data-dir="1" '+(running||i===queue.length-1?'disabled':'')+'>↓</button><button data-remove-file="'+i+'" '+(running?'disabled':'')+'>移除</button></div></div>').join(""):'<div class="empty">尚无文件</div>';stats();
}
function addFiles(files){
 if(running){status("请先暂停识别，再添加文件。");return}let arr=[...files];if(queue.length+arr.length>200){status("已达200个文件上限，仅添加剩余容量内文件。");arr=arr.slice(0,200-queue.length)}
 for(const f of arr){if(!(/image\//.test(f.type)||/\.(png|jpe?g|webp|bmp|tiff?|heic|heif|pdf|txt)$/i.test(f.name))){status("不支持文件："+f.name);continue}queue.push({id:uuid(),name:f.name,file:f,status:"待识别",done:0,total:0})}renderQueue();
}
$("fileInput").onchange=e=>{addFiles(e.target.files);e.target.value=""};
for(const event of ["dragenter","dragover"])$("dropZone").addEventListener(event,e=>{e.preventDefault();$("dropZone").classList.add("over")});
for(const event of ["dragleave","drop"])$("dropZone").addEventListener(event,e=>{e.preventDefault();$("dropZone").classList.remove("over");if(event==="drop")addFiles(e.dataTransfer.files)});
$("fileList").onclick=e=>{const b=e.target.closest("button");if(!b||running)return;let i=Number(b.dataset.move);if(b.dataset.move!==undefined){let j=i+Number(b.dataset.dir);if(queue[j]){[queue[i],queue[j]]=[queue[j],queue[i]];orderPages();renderQueue();renderPageSelect()}}else if(b.dataset.removeFile!==undefined){i=Number(b.dataset.removeFile);const q=queue[i];if(q&&confirm("移除该文件及本次识别文字？")){queue.splice(i,1);pages=pages.filter(p=>p.fileId!==q.id);orderPages();renderQueue();renderPageSelect()}}};
$("sortFiles").onclick=()=>{if(running)return;queue.sort((a,b)=>a.name.localeCompare(b.name,"zh",{numeric:true}));orderPages();renderQueue();renderPageSelect()};
function orderPages(){const order=new Map(queue.map((q,i)=>[q.id,i]));pages.sort((a,b)=>(order.get(a.fileId)??999)-(order.get(b.fileId)??999)||a.page-b.page)}
function addPage(q,page,text,conf,mode){let p=pages.find(x=>x.fileId===q.id&&x.page===page);if(!p){p={id:uuid(),fileId:q.id,page,label:q.name+(q.total>1?" · 第"+page+"页":""),text,conf,mode,split:false};pages.push(p)}else Object.assign(p,{text,conf,mode});q.done=Math.max(q.done,page);orderPages();if(!activePage)activePage=p.id;renderPageSelect();stats()}
function renderPageSelect(){const current=pages.find(p=>p.id===activePage)||pages[0];activePage=current?.id||"";$("pagePick").innerHTML=pages.map((p,i)=>'<option value="'+E(p.id)+'">'+(i+1)+". "+E(p.label)+'</option>').join("");$("pagePick").value=activePage;loadPage()}
function loadPage(){const p=pages.find(x=>x.id===activePage);$("pageText").value=p?.text||"";$("pageSplit").checked=!!p?.split;$("pageMeta").textContent=p?(p.mode+" · "+(Number.isFinite(p.conf)?"OCR参考置信度 "+Math.round(p.conf)+"%（非准确率保证）":"文本层或手动文字")+" · "+p.label):"尚无页面"}
function commitPage(){const p=pages.find(x=>x.id===activePage);if(p){p.text=$("pageText").value;p.split=$("pageSplit").checked}}
$("pagePick").onchange=()=>{commitPage();activePage=$("pagePick").value;loadPage()};$("pageText").oninput=commitPage;$("pageSplit").onchange=commitPage;
$("savePage").onclick=()=>{commitPage();status("此页文字已在本次会话保存。")};$("removePage").onclick=()=>{if(running)return;if(activePage&&confirm("删除此页OCR文字？")){pages=pages.filter(p=>p.id!==activePage);activePage="";renderPageSelect();stats()}};
function loadScript(src){return new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.referrerPolicy="no-referrer";s.onload=resolve;s.onerror=()=>reject(new Error("识别引擎下载失败，请检查网络；可粘贴OCR文字"));document.head.append(s)})}
async function getWorker(){
 if(worker)return worker;
 if(!ocrPromise)ocrPromise=(async()=>{if(!window.Tesseract)await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js");status("正在下载中文及英文识别模型…");const w=await window.Tesseract.createWorker(["chi_sim","eng"],1,{logger:m=>{if(running){status("OCR："+(m.status||"处理中")+(Number.isFinite(m.progress)?" "+Math.round(m.progress*100)+"%":""));}}});await w.setParameters({tessedit_pageseg_mode:"3",preserve_interword_spaces:"1"});return w})();
 try{worker=await ocrPromise;return worker}catch(e){ocrPromise=null;throw e}
}
async function imageCanvas(file){let img,url;try{if(window.createImageBitmap){try{img=await createImageBitmap(file)}catch(e){}}if(!img){url=URL.createObjectURL(file);img=await new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error("无法打开图片，请转为JPG/PNG"));i.src=url})}
 const w=img.width,h=img.height,scale=Math.min(1,3000/Math.max(w,h));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return c
 }finally{if(url)URL.revokeObjectURL(url);if(img?.close)img.close()}}
async function ocrCanvas(canvas){try{const w=await getWorker();const r=await w.recognize(canvas);return {text:r.data.text||"",conf:r.data.confidence}}finally{canvas.width=0;canvas.height=0}}
async function getPDF(){if(!pdfLib){pdfLib=await import("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs");pdfLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs"}return pdfLib}
function pdfText(items){let rows=[];for(const item of items){if(!item.str?.trim())continue;let y=item.transform?.[5]||0,x=item.transform?.[4]||0;let row=rows.find(r=>Math.abs(r.y-y)<3);if(!row){row={y,items:[]};rows.push(row)}row.items.push({x,s:item.str})}return rows.sort((a,b)=>b.y-a.y).map(r=>r.items.sort((a,b)=>a.x-b.x).map(i=>i.s).join(" ")).join("\n")}
async function runFile(q){
 if(/\.txt$/i.test(q.name)||q.file.type==="text/plain"){q.total=1;if(!q.done)addPage(q,1,await q.file.text(),null,"文本文件");return}
 if(/\.pdf$/i.test(q.name)||q.file.type==="application/pdf"){
   const lib=await getPDF(),doc=await lib.getDocument({data:new Uint8Array(await q.file.arrayBuffer()),isEvalSupported:false,disableFontFace:true}).promise;
   q.total=doc.numPages;
   try{for(let n=q.done+1;n<=doc.numPages;n++){if(pauseRequested)return;status(q.name+" · 第"+n+"/"+doc.numPages+"页");const p=await doc.getPage(n);let tx="";try{tx=pdfText((await p.getTextContent()).items)}catch(e){}
    if(!$("forceOcr").checked&&tx.replace(/\s/g,"").length>=45&&/[\u3400-\u9fff]/.test(tx)){addPage(q,n,tx,null,"PDF文字层")}else{const v0=p.getViewport({scale:1});const scale=Math.min(2.8,3000/Math.max(v0.width,v0.height));const v=p.getViewport({scale}),c=document.createElement("canvas");c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await p.render({canvasContext:c.getContext("2d"),viewport:v}).promise;const r=await ocrCanvas(c);addPage(q,n,r.text,r.conf,"PDF图片OCR")}p.cleanup();updateProgress();await new Promise(r=>setTimeout(r,0));
   }}finally{await doc.destroy()}return
 }
 q.total=1;if(!q.done){const c=await imageCanvas(q.file),r=await ocrCanvas(c);addPage(q,1,r.text,r.conf,"图片OCR")}
}
function updateProgress(){const done=queue.filter(q=>q.status==="完成"||q.status.startsWith("失败")).length;const q=queue.find(q=>q.status==="识别中");const frac=q&&q.total?q.done/q.total:0;$("progress").style.width=Math.round((done+frac)/Math.max(1,queue.length)*100)+"%";renderQueue()}
async function start(){
 if(running||!queue.length){if(!queue.length)status("请先添加图片、PDF或文本。");return}commitPage();running=true;pauseRequested=false;$("start").disabled=true;$("pause").disabled=false;$("clear").disabled=true;$("sortFiles").disabled=true;$("demo").disabled=true;$("ocrDemo").disabled=true;$("manual").disabled=true;
 try{for(let i=0;i<queue.length;i++){const q=queue[i];if(pauseRequested)break;if(q.status==="完成")continue;if(!q.file)continue;q.status="识别中";status("文件 "+(i+1)+"/"+queue.length+"："+q.name);renderQueue();try{await runFile(q);q.status=q.done>=q.total&&q.total>0?"完成":"已暂停"}catch(e){q.status="失败："+String(e.message||e).slice(0,120)}updateProgress();if(pauseRequested)break}
 }finally{running=false;$("start").disabled=false;$("pause").disabled=true;$("clear").disabled=false;$("sortFiles").disabled=false;$("demo").disabled=false;$("ocrDemo").disabled=false;$("manual").disabled=false;renderQueue();status(pauseRequested?"已暂停。可继续识别，已经完成的页面不会重做。":"批次处理结束；失败项可检查后重试。已识别 "+pages.length+" 页。");if(worker){try{await worker.terminate()}catch(e){}worker=null;ocrPromise=null}if(pages.length){buildDrafts(false);}}
}
$("start").onclick=start;$("pause").onclick=()=>{pauseRequested=true;status("将在当前页处理完成后暂停…")};
$("clear").onclick=()=>{if(running)return;if(confirm("清空当前上传队列、OCR文字及未保存草稿？已加密保存的病例不受影响。")){queue=[];pages=[];drafts=[];activePage="";renderQueue();renderPageSelect();renderDrafts();$("progress").style.width="0";status("已清空")}};
function manualPage(text="",name="手工文字"){if(running||queue.length>=200)return;const q={id:uuid(),name,file:null,status:"完成",done:0,total:1};queue.push(q);addPage(q,1,text,null,"手工文字");activePage=pages.at(-1).id;renderQueue();renderPageSelect();$("pageText").focus()}
$("manual").onclick=()=>manualPage();
$("ocrDemo").onclick=()=>{if(running||queue.length>=200)return;const c=document.createElement("canvas");c.width=1200;c.height=760;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.fillStyle="#111";g.font='40px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';const lines=["虚构识图测试（非真实病历）","姓名：示例乙   性别：女","出生年份：1970   年龄：56岁","就诊日期：2026年12月20日","处方主方：桂枝汤","加方：五苓散","桂枝 10g   白芍 10g   生姜 10g","猪苓 10g   泽泻 10g   茯苓 10g"];lines.forEach((line,i)=>g.fillText(line,55,65+i*80));c.toBlob(b=>{if(b){addFiles([new File([b],"虚构OCR测试.png",{type:"image/png"})]);status("测试图片已添加，请点击开始识别。")}},"image/png")};

$("demo").onclick=()=>{manualPage("姓名：示例甲\n性别：男\n出生年份：1960\n年龄：66岁\n确诊日期：2023年4月\n临床分期：III期\n病理诊断：肺腺癌\n免疫组化：TTF-1(+)，Napsin A(+)\n基因检测：EGFR L858R\n手术日期：2023年6月\n初诊时间：2026年12月20日\n处方主方：桂枝汤\n加方：五苓散\n处方：桂枝10g 大枣10g 白芍10g 炙甘草6g 生姜10g 茯苓10g 泽泻10g 猪苓10g 白术10g","虚构示例 · 非真实病历");buildDrafts(true)};
function buildDrafts(open=true){commitPage();orderPages();drafts=C.groupPages(pages,cat);stats();renderDrafts();if(open)showTab("review")}
$("build").onclick=()=>{if(running){status("请先暂停或等待当前批次完成，再整理。");return}if(drafts.some(d=>d.reviewed)&&!confirm("重新整理会覆盖本次草稿中的手工核对结果，已保存病例不受影响。继续？"))return;buildDrafts(true)};
function options(selected){return '<option value="">未识别 / 请选择</option>'+cat.names.map(n=>'<option '+(n===selected?'selected':'')+' value="'+E(n)+'">'+E(n)+'</option>').join("")}
function patients(){const m=new Map();for(const r of records.slice().sort((a,b)=>String(a.fields.visit).localeCompare(String(b.fields.visit))))m.set(r.patientId,r);return [...m.values()]}
function patientOptions(d){return '<option value="">自动匹配同姓名+性别+出生年 / 新建档案</option>'+patients().map(r=>'<option '+(d.patientId===r.patientId?'selected':'')+' value="'+E(r.patientId)+'">'+E((r.fields.name||"未命名")+" · "+(r.fields.sex||"性别不明")+" · "+(r.fields.birthYear||"出生年不明")+" · "+r.patientId.slice(0,6))+'</option>').join("")}
function renderDrafts(){
 $("draftList").innerHTML=drafts.length?drafts.map((d,i)=>{
 const fieldHTML=F.map(([k,label])=>{const v=E(d.fields[k]||"");let wide=["pathology","ihc","gene"].includes(k);return '<label class="'+(wide?"wide":"")+'">'+E(label)+(wide?'<textarea data-field="'+k+'" rows="3">'+v+'</textarea>':'<input data-field="'+k+'" value="'+v+'" placeholder="未识别">')+'</label>'}).join("");
 const match=d.match||{notes:[],candidates:[],observed:[],residual:[],ambiguous:[]};
 return '<article class="draft" data-draft="'+i+'"><div class="draft-head"><div><h3>就诊记录 '+(i+1)+' · '+E(d.fields.name||"姓名待核")+'</h3><small class="muted">'+E(d.source||"历史记录")+'</small></div><span class="pill '+(d.reviewed?'':'warn')+'">'+(d.reviewed?"已核对":"待核对")+'</span></div>'+(d.priorHint?'<div class="notice">相邻记录可能属于 '+E(d.priorHint)+'；未自动归并姓名，请核实。</div>':'')+(d.conflicts?.length?'<div class="notice">存在多页字段不一致：'+E(d.conflicts.map(k=>F.find(x=>x[0]===k)?.[1]||k).join("、"))+'；以原文核对。</div>':'')+'<div class="fieldgrid">'+fieldHTML+'</div><div class="formula-box"><div><label>处方主方（方名）<select data-main>'+options(d.main)+'</select></label></div><div><label>加方（方名，可多选）<select data-add><option value="">选择文档内方剂加入</option>'+cat.names.filter(n=>n!==d.main&&!d.adds.includes(n)).map(n=>'<option value="'+E(n)+'">'+E(n)+'</option>').join("")+'</select></label><div class="chips">'+(d.adds.length?d.adds.map(n=>'<span class="chip">'+E(n)+'<button data-del-add="'+E(n)+'" aria-label="移除 '+E(n)+'">×</button></span>').join(""):'<span class="muted">无明确加方候选</span>')+'</div></div></div><details class="match"><summary>核对依据（药味匹配与OCR原文）</summary><div class="audit">'+(match.notes||[]).map(n=>'<p class="warn">'+E(n)+'</p>').join("")+(match.observed?.length?'<p>识别药味：'+E(match.observed.map(x=>x.raw+" "+x.doses.join("/")+(x.unit==="未注明"?"（单位不明）":x.unit)).join("、"))+'</p>':'')+(match.residual?.length?'<p>未覆盖药味：'+E(match.residual.join("、"))+'</p>':'')+(match.ambiguous?.length?'<p>其他可能加方：'+E(match.ambiguous.join("、"))+'</p>':'')+'<p>候选方（覆盖率，仅供核对）：'+E((match.candidates||[]).map(x=>x.name+" "+x.coverage+"%").join("；"))+'</p><details><summary>本组OCR文字</summary><pre>'+E(d.pages?.map(p=>p.label+"\n"+p.text).join("\n\n")||"历史记录，无原始照片")+'</pre></details></div></details><div class="row"><label>关联既往患者</label><select data-patient '+(!vaultKey?"disabled":"")+'>'+patientOptions(d)+'</select></div><div class="draft-foot"><label class="check"><input data-verified type="checkbox" '+(d.reviewed?"checked":"")+'> 我已逐项核对病历、药味及主方/全部加方</label><button class="primary" data-save="'+i+'">保存就诊记录</button></div></article>'
 }).join(""):'<p class="empty">请先批量识别或粘贴病历文字，再按顺序整理。</p>';stats();
}
function getDraft(el){let a=el.closest("[data-draft]");return a?drafts[Number(a.dataset.draft)]:null}
$("draftList").addEventListener("input",e=>{const d=getDraft(e.target);if(d&&e.target.dataset.field){d.fields[e.target.dataset.field]=e.target.value;d.reviewed=false;const box=e.target.closest("[data-draft]");box.querySelector("[data-verified]").checked=false;box.querySelector(".draft-head .pill").textContent="待核对"}});
$("draftList").addEventListener("change",e=>{const d=getDraft(e.target);if(!d)return;let t=e.target;if(t.hasAttribute("data-main")){d.main=t.value;d.adds=d.adds.filter(n=>n!==d.main);d.reviewed=false;renderDrafts()}else if(t.hasAttribute("data-add")&&t.value){if(t.value!==d.main&&!d.adds.includes(t.value))d.adds.push(t.value);d.reviewed=false;renderDrafts()}else if(t.hasAttribute("data-patient")){d.patientId=t.value;d.reviewed=false;renderDrafts()}else if(t.hasAttribute("data-verified")){d.reviewed=t.checked;t.closest("[data-draft]").querySelector(".draft-head .pill").textContent=d.reviewed?"已核对":"待核对"}});
$("draftList").onclick=async e=>{let b=e.target.closest("button");if(!b)return;const d=getDraft(b);if(b.dataset.delAdd!==undefined&&d){d.adds=d.adds.filter(n=>n!==b.dataset.delAdd);d.reviewed=false;renderDrafts()}if(b.dataset.save!==undefined&&d)await saveDraft(d)};
const b64=a=>{let s="";for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function deriveKey(pass,salt){
 if(!crypto.subtle)throw Error("当前浏览器不支持加密，请使用 HTTPS 下的新版浏览器。");
 const raw=await crypto.subtle.importKey("raw",new TextEncoder().encode(pass),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:250000,hash:"SHA-256"},raw,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function writeVault(list){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const data=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},vaultKey,new TextEncoder().encode(JSON.stringify({version:1,records:list}))));
 localStorage.setItem(VAULT,JSON.stringify({version:1,salt:b64(vaultSalt),iv:b64(iv),data:b64(data)}));
}
$("unlock").onclick=async()=>{
 const pass=$("pass").value;if(pass.length<8){$("vaultMsg").textContent="口令至少8位。";return}
 $("unlock").disabled=true;$("vaultMsg").textContent="正在解锁…";
 try{
  const saved=localStorage.getItem(VAULT);
  if(saved){const v=JSON.parse(saved);const salt=unb64(v.salt),key=await deriveKey(pass,salt),plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(v.iv)},key,unb64(v.data)),payload=JSON.parse(new TextDecoder().decode(plain));if(!Array.isArray(payload.records))throw Error("档案格式不正确");vaultKey=key;vaultSalt=salt;records=payload.records}
  else{vaultSalt=crypto.getRandomValues(new Uint8Array(16));vaultKey=await deriveKey(pass,vaultSalt);records=[];await writeVault(records)}
  $("pass").value="";$("vaultMsg").textContent="已解锁";renderRecords();renderDrafts();
 }catch(e){vaultKey=null;vaultSalt=null;records=[];$("vaultMsg").textContent="无法解锁或创建档案：口令可能不正确，或浏览器禁止本地存储。旧档案不会被覆盖。";renderRecords()}finally{$("unlock").disabled=false}
};
$("pass").addEventListener("keydown",e=>{if(e.key==="Enter")$("unlock").click()});
$("lock").onclick=()=>{vaultKey=null;vaultSalt=null;records=[];drafts=drafts.filter(d=>!d.recordId);$("pass").value="";$("vaultMsg").textContent="档案已锁定。";renderRecords();renderDrafts()};
const identity=f=>[C.norm(f.name),C.norm(f.sex),C.norm(f.birthYear)].join("|");
function strongIdentity(f){return !!(f.name&&["男","女"].includes(f.sex)&&/^(19|20)\d{2}$/.test(f.birthYear))}
function cleanFields(f){return Object.fromEntries(F.map(([k])=>[k,String(f[k]||"").trim()]))}
function validFormula(n){return cat.names.includes(n)}
let saving=false;
async function saveDraft(d,quiet=false){
 if(saving)return false;
 if(!d.reviewed){if(!quiet)alert("请先逐项核对并勾选确认。");return false}
 if(!vaultKey){showTab("records");$("vaultMsg").textContent="先解锁或创建档案，再回到核对与拆方保存。";return false}
 const f=cleanFields(d.fields);f.visit=C.normalizeDate(f.visit);
 if(!f.name||!f.visit||f.visit.length!==10){if(!quiet)alert("保存需填写姓名及本次明确就诊日期（YYYY-MM-DD），避免误合并。");return false}
 for(const k of ["firstVisit","cancerDate","surgery"]){if(f[k])f[k]=C.normalizeDate(f[k])||f[k];if(["cancerDate","surgery"].includes(k)&&/^\d{4}-\d{2}-\d{2}$/.test(f[k]))f[k]=f[k].slice(0,7)}
 if(d.main&&!validFormula(d.main)||d.adds.some(n=>!validFormula(n))){alert("只能保存方剂库中的方名。");return false}
 let id=d.patientId||"",old=d.recordId?records.find(r=>r.id===d.recordId):null;
 if(old)id=old.patientId;
 if(!id){const same=patients().filter(r=>C.norm(r.fields.name)===C.norm(f.name));const strong=strongIdentity(f)?same.filter(r=>strongIdentity(r.fields)&&identity(r.fields)===identity(f)):[];if(strong.length===1)id=strong[0].patientId;else if(same.length){if(!quiet)alert("存在同名档案但身份不唯一。请选择关联既往患者，或明确核对身份后再保存。");return false}else id=uuid()}
 if(d.patientId){const p=patients().find(r=>r.patientId===id);if(p&&C.norm(p.fields.name)!==C.norm(f.name)&&!confirm("关联档案姓名与当前姓名不一致，确定为同一患者？"))return false}
 const existing=records.find(r=>r.patientId===id&&r.fields.visit===f.visit&&r.id!==old?.id);
 if(existing&&!confirm("该患者当天已有记录。是否更新该日记录？取消可避免覆盖。"))return false;
 if(existing&&old&&existing.id!==old.id){alert("编辑日期与另一条历史记录冲突，请保留记录或更正日期。");return false}
 const previous=existing||old;let nextFields=previous?{...previous.fields,...f}:f;
 if(previous&&!d.recordId){for(const [k] of F){if(!f[k]&&previous.fields[k])nextFields[k]=previous.fields[k]}}
 const r={id:previous?.id||uuid(),patientId:id,fields:nextFields,main:d.main||"",adds:[...new Set(d.adds.filter(n=>n!==d.main))],source:d.source||previous?.source||"",reviewed:true,savedAt:new Date().toISOString()};
 const next=records.filter(x=>x.id!==r.id).concat(r);saving=true;
 try{await writeVault(next);records=next;d.patientId=id;d.recordId=r.id;d.fields=nextFields;d.reviewed=true;renderDrafts();renderRecords();if(!quiet)alert("已保存至本机加密档案。");return true}
 catch(e){alert("保存失败：浏览器存储空间不足或不可用，原有档案未更改。请先导出备份。");return false}finally{saving=false}
}
$("saveAll").onclick=async()=>{if(!vaultKey){showTab("records");$("vaultMsg").textContent="请先解锁档案，再返回保存。";return}let n=0;for(const d of drafts.filter(d=>d.reviewed)){if(await saveDraft(d,true))n++}alert("成功保存 "+n+" 条。无法自动匹配同名身份、缺少日期或未核对的记录仍保留在草稿中。")};
function summaryRows(list){
 const groups=new Map();for(const [i,r] of list.entries()){const id=r.patientId||(strongIdentity(r.fields)?"草稿-"+identity(r.fields):"草稿-"+i);if(!groups.has(id))groups.set(id,[]);groups.get(id).push(r)}
 return [...groups.entries()].map(([id,items])=>{items.sort((a,b)=>(a.fields.visit||"").localeCompare(b.fields.visit||""));const f={};for(const r of items)for(const [k] of F){if(r.fields[k])f[k]=r.fields[k]}const last=items.at(-1);const dates=items.map(r=>r.fields.visit).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x||""));return {patientId:id,fields:f,main:last.main,adds:last.adds,reviewed:items.every(r=>r.reviewed),source:last.source,count:items.length,earliest:dates[0]||"",lastVisit:last.fields.visit||""}});
}
function exportWorkbook(list,label){
 if(!list.length){alert("暂无可导出的记录。");return}
 const headers=[...F.map(x=>x[1]),"处方主方","加方","患者档案ID","核对状态","资料来源"];
 const toRow=r=>[...F.map(([k])=>r.fields[k]||""),validFormula(r.main)?r.main:"",r.adds.filter(validFormula).join("；"),r.patientId||"",r.reviewed?"已核对":"待核对",r.source||""];
 const workbook=window.TCMXLSX.makeWorkbook([{name:"就诊记录",rows:[headers,...list.map(toRow)]},{name:"患者汇总",rows:[[...headers,"就诊次数","最早记录日期（不等于初诊）","末次就诊日期"],...summaryRows(list).map(r=>[...toRow(r),r.count,r.earliest,r.lastVisit])]}]);
 if(!confirm("Excel 将包含未加密的病例信息。仅在获得授权并妥善保管时导出。继续？"))return;
 const url=URL.createObjectURL(new Blob([workbook],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})),a=document.createElement("a");a.href=url;a.download="处方拆解_"+label+"_"+new Date().toISOString().slice(0,10)+".xlsx";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
$("exportDrafts").onclick=()=>exportWorkbook(drafts,"本次");
$("exportSaved").onclick=()=>{if(!vaultKey){alert("请先解锁档案。");return}exportWorkbook(records,"历史记录")};
function renderRecords(){
 $("recordArea").classList.toggle("hide",!vaultKey);$("vault").classList.toggle("hide",!!vaultKey);$("lock").disabled=!vaultKey;$("exportSaved").disabled=!vaultKey;stats();
 if(!vaultKey){$("recordTable").innerHTML="";return}
 let list=$("recordView").value==="patients"?summaryRows(records):records.slice().sort((a,b)=>b.fields.visit.localeCompare(a.fields.visit));const isSummary=$("recordView").value==="patients",query=C.norm($("recordSearch").value);
 list=list.filter(r=>!query||C.norm(Object.values(r.fields).join(" ")+r.main+r.adds.join(" ")).includes(query));
 $("recordTable").innerHTML=list.length?'<table><thead><tr>'+["姓名","性别","出生年份","年龄","发现癌症年月","分期","病理","免疫组化","基因检测","手术年月","初诊时间","本次/末次就诊","处方主方","加方",isSummary?"就诊次数":"操作"].map(x=>"<th>"+x+"</th>").join("")+'</tr></thead><tbody>'+list.map(r=>"<tr>"+F.map(([k])=>"<td>"+E(r.fields[k]||"—")+"</td>").join("")+"<td>"+E(r.main||"—")+"</td><td>"+E(r.adds.join("；")||"—")+"</td><td>"+(isSummary?E(r.count):'<button data-edit="'+E(r.id)+'">编辑</button>')+"</td></tr>").join("")+"</tbody></table>":'<p class="empty">暂无匹配记录。</p>';
}
$("recordSearch").oninput=renderRecords;$("recordView").onchange=renderRecords;
$("recordTable").onclick=e=>{let b=e.target.closest("[data-edit]");if(!b||!vaultKey)return;let r=records.find(x=>x.id===b.dataset.edit);if(!r)return;let d=drafts.find(x=>x.recordId===r.id);if(!d){drafts.push({recordId:r.id,patientId:r.patientId,fields:{...r.fields},main:r.main,adds:[...r.adds],source:r.source,reviewed:false});}showTab("review")};
renderQueue();renderPageSelect();renderDrafts();renderRecords();
