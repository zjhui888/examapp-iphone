'use strict';
let drugLookupQuery='',drugLookupType='',drugLookupLimit=12,lookupIndexCache=null;
const lookupNormalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\-－_/().,，（）·]/g,'');
function lookupName(name){const base=String(name).split(/\s+\/\s+/)[0];return ({'恩考芬尼':'康奈非尼','白蛋白紫杉醇':'白蛋白结合型紫杉醇','亚叶酸':'亚叶酸钙'})[CANONICAL[base]||base]||CANONICAL[base]||base;}
function buildLookupIndex(){
 if(lookupIndexCache)return lookupIndexCache;
 const map=new Map(),aliases={...CANONICAL,'恩考芬尼':'康奈非尼'};
 for(const d of DRUGS){const name=lookupName(d.name);map.set(name,{name,detail:d,aliases:new Set([d.name,d.id,d.brand,...(LOOKUP_ALIASES[d.id]||[])]),mechanism:MECHANISMS[name]||'',entries:[]});}
 for(const [raw,mechanism] of Object.entries(MECHANISMS)){const name=lookupName(raw);if(!map.has(name))map.set(name,{name,detail:null,aliases:new Set(),mechanism,entries:[]});map.get(name).aliases.add(raw);if(!map.get(name).mechanism)map.get(name).mechanism=mechanism;}
 for(const d of allDoseRecords()){const name=lookupName(d.name);if(!map.has(name))map.set(name,{name,detail:null,aliases:new Set(),mechanism:MECHANISMS[name]||'',entries:[]});const row=map.get(name);for(const a of [d.name,...(d.aliases||[])])row.aliases.add(a);if(d.group!=='抗肿瘤方案')row.doseGroup=d.group;}
 for(const [alias,canonical] of Object.entries(aliases)){const row=map.get(lookupName(canonical));if(row)row.aliases.add(alias);}
 for(const x of GUIDE_ENTRIES){const names=new Set(drugMechanisms(x.options.join('；'),x.cancer).map(([n])=>lookupName(n)));for(const name of names){const row=map.get(name);if(row&&!row.entries.some(e=>e.id===x.id))row.entries.push(x);}}
 const generic=/^(ADT|抗HER2|抗HER-2|PD-1\/PD-L1|多靶点TKI|ATRA\+ATO|抗EGFR|氟嘧啶|铂类|紫杉类|抗血管|PARP|CDK4\/6抑制剂|芳香化酶抑制剂|PD-1抑制剂|抗体偶联药物|ESA|EPO|rhIL-11|rhTPO)$/;
 lookupIndexCache=[...map.values()].map(row=>{const m=row.mechanism;row.kind=generic.test(row.name)?'药类':row.detail?.type||(row.doseGroup&&/癌痛|神经病理|骨髓|贫血|粒细胞|血小板|止吐|腹泻|便秘|免疫毒性|皮肤/.test(row.doseGroup)?'支持治疗':'')||(/抗体偶联|ADC/.test(m)?'ADC':/免疫检查点/.test(m)?'免疫':/内分泌/.test(m)?'内分泌':/细胞毒|化疗/.test(m)?'化疗':/造血|支持|糖皮质/.test(m)?'支持治疗':'靶向 / 其他');row.search=lookupNormalize([row.name,...row.aliases,row.kind,m].join(' '));return row;});
 return lookupIndexCache;
}
function searchDrugIndex(term='',kind=''){
 const n=lookupNormalize(term),tokens=String(term).trim().split(/\s+/).filter(Boolean).map(lookupNormalize);
 return buildLookupIndex().filter(row=>(!kind||[row.kind,row.mechanism].some(s=>s.includes(kind)))&&(!tokens.length||tokens.every(t=>row.search.includes(t)))).map(row=>{const name=lookupNormalize(row.name),aliases=[...row.aliases].map(lookupNormalize);return {row,score:!n?row.detail?10:0:name===n||aliases.includes(n)?100:name.startsWith(n)?80:name.includes(n)?60:20};}).sort((a,b)=>b.score-a.score||a.row.name.localeCompare(b.row.name,'zh-CN')).map(x=>x.row);
}
function lookupCard(row){
 const d=row.detail;
 return `<details class="lookup-card"><summary><span><b>${escapeHTML(row.name)}</b>${d?`<small>${escapeHTML(d.brand)}</small>`:''}</span><span class="pill">${escapeHTML(row.kind)}</span></summary><div class="lookup-body">${d?`<p><b>给药途径：</b>${escapeHTML(d.route)}</p><p>${escapeHTML(d.note)}</p>`:''}${row.mechanism?`<p><b>作用机制：</b>${escapeHTML(row.mechanism)}</p>`:''}${renderDrugUsage(row)}${d?drugMonitorHTML(d):''}<details><summary>涉及的指南方案（${row.entries.length}条）</summary>${row.entries.length?row.entries.map(x=>`<section class="lookup-source"><p><b>${escapeHTML(CANCERS.find(c=>c.id===x.cancer)?.name||x.cancer)} · ${escapeHTML(x.subtype)}</b></p><p>${escapeHTML(x.condition)}</p>${guideSource(x)}</section>`).join(''):'<p class="small">暂未关联到已录入的原页条目。</p>'}</details>${d?`<p class="small">${escapeHTML(d.status)}</p><a href="${escapeHTML(d.source)}" target="_blank" rel="noopener">说明书检索入口（境外产品，需另核中国说明书） ↗</a>`:''}</div></details>`;
}
function lookupResultsHTML(){
 const list=searchDrugIndex(drugLookupQuery,drugLookupType),show=list.slice(0,drugLookupLimit);
 return `<p class="lookup-count" role="status">${drugLookupQuery?'找到':'当前收录'} ${list.length} 条${drugLookupType?' · '+escapeHTML(drugLookupType):''} <span>全药库检索，不限癌种</span></p>${list.length?show.map(lookupCard).join(''):'<div class="quick-empty">暂无匹配药物。可尝试通用名、英文名或缩短关键词；未收录不代表药物不存在。</div>'}${list.length>show.length?`<button type="button" class="lookup-more" data-lookup-more>继续显示（还有${list.length-show.length}条）</button>`:''}`;
}
function renderDrugLookup(){return `<div class="quick-heading"><div><span class="kicker">通用名 / 商品名 / 英文名 / 缩写</span><h3>药物检索</h3></div></div><label class="lookup-input">输入药名<input id="drugLookupInput" type="search" placeholder="如：泰瑞沙、osimertinib、T-DXd、5-FU" value="${escapeHTML(drugLookupQuery)}" autocomplete="off"></label><div class="lookup-types">${['','化疗','靶向','免疫','ADC','内分泌','支持'].map(t=>`<button type="button" data-lookup-type="${t}" aria-pressed="${String(t===drugLookupType)}" class="${t===drugLookupType?'active':''}">${t||'全部'}</button>`).join('')}</div><p class="small">展开药物可看用法、监测和指南出处；每条标明用量核对状态；不同情境的剂量分别展示。</p><section id="drugLookupResults" aria-live="polite">${lookupResultsHTML()}</section>`;}
function updateDrugLookup(value){drugLookupQuery=value;drugLookupLimit=12;const global=document.getElementById('globalDrugSearch');if(global&&global.value!==value)global.value=value;if(view!=='lookup')setView('lookup');else{const field=document.getElementById('drugLookupInput');if(field&&field.value!==value)field.value=value;document.getElementById('drugLookupResults').innerHTML=lookupResultsHTML();}}
document.addEventListener('input',e=>{if(['globalDrugSearch','drugLookupInput'].includes(e.target.id))updateDrugLookup(e.target.value);},true);
document.addEventListener('submit',e=>{if(e.target.id!=='drugSearchForm')return;e.preventDefault();updateDrugLookup(document.getElementById('globalDrugSearch').value);document.getElementById('tabs').scrollIntoView({block:'start',behavior:'smooth'});},true);
document.addEventListener('click',e=>{const type=e.target.closest('[data-lookup-type]'),more=e.target.closest('[data-lookup-more]');if(type){drugLookupType=type.dataset.lookupType;drugLookupLimit=12;document.getElementById('drugLookupResults').innerHTML=lookupResultsHTML();document.querySelectorAll('[data-lookup-type]').forEach(b=>{b.classList.toggle('active',b===type);b.setAttribute('aria-pressed',String(b===type));});}if(more){drugLookupLimit+=24;document.getElementById('drugLookupResults').innerHTML=lookupResultsHTML();}},true);
