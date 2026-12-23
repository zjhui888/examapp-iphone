'use strict';
/* Fast, conditional guideline retrieval. Never infer stage or line from drug count. */
const quickSessions=new Map();
const qUnknown=v=>!v||['未检测','待出结果','不详','其他 / 自定义','其他 / 待复核','结果不一致待复核','检测不完整'].includes(v);
function qRule(x){const r=Q_CONTEXTS[x.cancer]?.[x.subtype];return r?{...r,phase:r.phase||['advanced']}:null;}
function quickEmpty(cancer){return {cancer,pathology:'',profile:'',prior:'unknown',past:[],outcomes:{},extra:{},custom:'',ecog:'',immune:'unknown',cis:'',interval:'',pdMethod:'',pdValue:'',context:''};}
function quickGet(cancer){if(!quickSessions.has(cancer))quickSessions.set(cancer,quickEmpty(cancer));return quickSessions.get(cancer);}
function quickProfile(q){
 if(q.profile.startsWith('p:'))return QUICK_PROFILES[q.cancer]?.[Number(q.profile.slice(2))];
 if(q.profile.startsWith('m:')){const [,key,index]=q.profile.split(':');const field=Q_MARKER_FIELDS[key],value=field?.[1][Number(index)];return value?[field[0]+'：'+value,{[key]:value}]:null;}
 return null;
}
function quickFacts(q){
 const markers={},errors=[],profile=quickProfile(q),flags=new Set(),positiveDriver=[];
 const add=(key,value)=>{if(qUnknown(value))return;const values=Array.isArray(value)?value:[value];if(markers[key]){const both=markers[key].filter(v=>values.includes(v));if(!both.length)errors.push(Q_MARKER_FIELDS[key][0]+'的两个选择不一致');else markers[key]=both;}else markers[key]=values;};
 for(const [k,v] of Object.entries(profile?.[1]||{}))add(k,v);
 for(const [k,v] of Object.entries(q.extra))add(k,v);
 for(const id of q.past){const row=QUICK_PAST[id];if(!row)continue;row[1].forEach(f=>flags.add(f));if(q.outcomes[id]==='progressed')row[2].forEach(f=>flags.add(f));}
 if(markers.driver?.includes('经完整评估为驱动阴性'))for(const key of ['egfr','alk','braf','ntrk','met','ret','kras','her2mut'])if(markers[key]?.some(v=>!['未检出','未检出融合','野生型'].includes(v)))positiveDriver.push(key);
 if(positiveDriver.length)errors.push('驱动阴性与已选择的驱动改变矛盾，请核对');
 if(q.prior==='none'&&q.past.length)errors.push('未治疗与已选药物矛盾');
 const immune=q.past.includes('immune')?'yes':q.prior==='none'?'no':q.immune;
 if(q.past.includes('immune')&&q.immune==='no')errors.push('已选免疫用药与未用过免疫矛盾');
 const pd={};if(profile?.[2])pd[profile[2].method]=profile[2];
 if(q.pdValue!==''){
  const n=Number(q.pdValue);if(!q.pdMethod||!Number.isFinite(n)||n<0||n>100)errors.push('PD-L1需注明评分方法，数值为0–100');
  else if(pd[q.pdMethod]&&(n<pd[q.pdMethod].min||n>=pd[q.pdMethod].max))errors.push('PD-L1的两个选择不一致');
  else pd[q.pdMethod]={method:q.pdMethod,min:n,max:n,exact:true};
 }
 return {markers,flags,immune,pd,errors,profile};
}
function quickEvaluate(x,q,facts){
 const rule=qRule(x),missing=[],conflicts=[],reasons=[];let score=0;
 if(!rule)return {entry:x,rule:null,missing:['情境待结构化'],conflicts:[],reasons:[],score:0};
 const paths=Q_PATHOLOGY[q.cancer]||[];
 if(rule.path){if(!q.pathology)missing.push('病理类型');else if(!rule.path.map(i=>paths[i]).includes(q.pathology))conflicts.push('病理类型不符');else{score+=2;reasons.push(q.pathology);}}
 const markerState=([key,allowed])=>{const actual=facts.markers[key];if(!actual)return 'unknown';if(actual.every(v=>allowed.includes(v)))return 'yes';if(actual.some(v=>allowed.includes(v)))return 'partial';return 'no';};
 for(const pair of rule.markers||[]){const [key]=pair,state=markerState(pair);if(state==='no')conflicts.push(Q_MARKER_FIELDS[key][0]+'分层不符');else if(state==='yes'){score+=5;reasons.push(Q_MARKER_FIELDS[key][0]+'：'+facts.markers[key].join(' / '));}else missing.push(Q_MARKER_FIELDS[key][0]+(state==='partial'?'具体分层':'结果'));}
 if(rule.anyMarkers){const states=rule.anyMarkers.map(markerState);if(states.includes('yes')){score+=5;reasons.push('已选分子改变符合本条');}else if(states.every(s=>s==='no'))conflicts.push('分子改变不符');else missing.push('本条所需分子改变');}
 for(const flag of rule.prior||[]){if(facts.flags.has(flag)){score+=3;reasons.push(Q_EXPOSURES.find(([k])=>k===flag)?.[1]||flag);}else if(q.prior==='none')conflicts.push('要求既往经治');else missing.push(Q_EXPOSURES.find(([k])=>k===flag)?.[1]||flag);}
 for(const flag of rule.excludePrior||[])if(facts.flags.has(flag))conflicts.push('既往用药与本条要求不符');
 if((typeof x.line==='number'&&x.line>1||x.line==='后线')&&q.prior==='none')conflicts.push('原文为经治后情境');
 if(rule.immune){if(facts.immune==='unknown')missing.push('既往免疫暴露');else if(facts.immune!==rule.immune)conflicts.push('免疫暴露不符');else{score+=2;reasons.push(facts.immune==='no'?'明确未用免疫':'已用免疫');}}
 if(x.line===1&&q.cancer==='lung'&&(/EGFR/.test(x.subtype)&&facts.flags.has('egfrtki')||/ALK/.test(x.subtype)&&facts.flags.has('alktki')))conflicts.push('对应靶向药已进展，不能套用初始用药组');
 if(q.cancer==='breast'&&/曲妥珠单抗敏感/.test(x.subtype)&&(facts.flags.has('trastfail')||facts.flags.has('tki')))conflicts.push('已明确抗HER2治疗失败');
 if(q.cancer==='breast'&&/紫杉类敏感/.test(x.subtype)&&facts.flags.has('taxfail'))conflicts.push('已明确紫杉类失败');
 for(const [key,label] of [['cis','顺铂耐受性'],['interval','SCLC复发间隔']])if(rule[key]){if(!q[key])missing.push(label);else if(q[key]!==rule[key])conflicts.push(label+'不符');else{score++;reasons.push(label+'符合本条');}}
 const maxPS=q.cancer==='lung'&&/驱动阴性/.test(x.subtype)&&x.line===1?1:rule.maxPS;
 if(maxPS!==undefined){if(q.ecog==='')missing.push('PS≤'+maxPS);else if(Number(q.ecog)>maxPS)conflicts.push('PS超出本条范围');}
 if(rule.pd){const [method,min,max]=rule.pd,range=facts.pd[method];if(!range)missing.push('PD-L1 '+method);else{const below=range.exact?range.min<min:range.max<=min,above=max!==null&&range.min>=max,inside=range.min>=min&&(max===null||(range.exact?range.max<max:range.max<=max));if(below||above)conflicts.push('PD-L1 '+method+'阈值不符');else if(inside){score+=4;reasons.push('PD-L1 '+method+'符合本条');}else missing.push('PD-L1 '+method+'具体分值');}}
 if(rule.review?.length){if(q.context===x.subtype){score++;reasons.push('已选专病情境');}else missing.push(...rule.review);}
 if(q.custom.trim())missing.push('自定义内容需核对');
 return {entry:x,rule,missing:[...new Set(missing)],conflicts,reasons:[...new Set(reasons)],score};
}
function quickMatch(q){
 const facts=quickFacts(q);if(facts.errors.length)return {errors:facts.errors,results:[],excluded:[]};
 if(q.pathology==='other')return {errors:[],results:[],excluded:[],note:'自定义病理尚未建立对应条目，请核对原文。'};
 const all=GUIDE_ENTRIES.filter(x=>x.cancer===q.cancer&&(!q.context||x.subtype===q.context)).map(x=>quickEvaluate(x,q,facts));
 return {errors:[],results:all.filter(r=>!r.conflicts.length).sort((a,b)=>b.score-a.score),excluded:all.filter(r=>r.conflicts.length),note:all.length?'':'当前病种尚未收录原页方案，不能据此补出推荐。'};
}
function quickSelect(name,label,items,value,placeholder='不限 / 暂不清楚'){
 return `<label>${escapeHTML(label)}<select name="${name}"><option value="">${placeholder}</option>${items.map(item=>{const [v,t]=Array.isArray(item)?item:[item,item];return `<option value="${escapeHTML(v)}" ${v===value?'selected':''}>${escapeHTML(t)}</option>`;}).join('')}</select></label>`;
}
function quickProfileOptions(q){
 let html=(QUICK_PROFILES[q.cancer]||[]).map(([label],i)=>`<option value="p:${i}" ${q.profile==='p:'+i?'selected':''}>${escapeHTML(label)}</option>`).join('');
 for(const key of Q_MARKERS[q.cancer]||[]){const [label,values]=Q_MARKER_FIELDS[key];html+=`<optgroup label="${escapeHTML(label)}">${values.map((value,i)=>`<option value="m:${key}:${i}" ${q.profile===`m:${key}:${i}`?'selected':''}>${escapeHTML(label+'：'+value)}</option>`).join('')}</optgroup>`;}
 return html;
}
function quickPastOutcomes(q){return q.past.map(id=>quickSelect('outcome_'+id,QUICK_PAST[id][0],[['used','用过，疗效未说明'],['progressed','已进展 / 耐药'],['intolerant','不耐受']],q.outcomes[id]||'used','用过，疗效未说明')).join('');}
function renderQuestionnaire(){
 const q=quickGet(current.id),care=current.kind==='care',contexts=[...new Set(GUIDE_ENTRIES.filter(x=>x.cancer===current.id).map(x=>x.subtype))],past=QUICK_PAST_BY_CANCER[current.id]||['platinum','immune','adc'];
 return `<div class="quick-heading"><div><span class="kicker">少量选择，直接看方案</span><h3>快速选方案</h3></div><button type="button" data-open-view="lookup">查药物 ↗</button></div><p class="quick-caption">按已知病情筛选候选方案，适用阶段写在结果中。各项均可跳过；不清楚的条件保留待核对。</p>
 <form id="quick-form" data-cancer="${current.id}"><div class="quick-fields">
 ${care?quickSelect('context','处理情境',contexts,q.context):quickSelect('pathology','① 病理类型',[...(Q_PATHOLOGY[current.id]||[]),['other','其他 / 自定义']],q.pathology)}
 <label>② 关键检测<select name="profile"><option value="">暂不清楚 / 跳过</option>${quickProfileOptions(q)}<option value="custom" ${q.profile==='custom'?'selected':''}>其他 / 自定义</option></select></label></div>
 <div class="quick-past"><span class="quick-label">③ 用过哪些药 <small>可多选，也可跳过</small></span><div class="quick-chips"><button type="button" data-quick-none aria-pressed="${q.prior==='none'}" class="${q.prior==='none'?'active':''}">未用过抗肿瘤药</button>${past.map(id=>`<label class="${q.past.includes(id)?'active':''}"><input type="checkbox" name="past" data-quick-past value="${id}" ${q.past.includes(id)?'checked':''}>${escapeHTML(QUICK_PAST[id][0])}</label>`).join('')}</div><div class="quick-fields" id="quick-past-outcomes">${quickPastOutcomes(q)}</div></div>
 <div class="quick-custom" ${q.profile!=='custom'&&q.pathology!=='other'?'hidden':''}><label>自定义病理 / 检测 / 用药<textarea name="custom" rows="2" placeholder="填写没有列出的已知信息">${escapeHTML(q.custom)}</textarea></label></div>
 <details class="quick-extra"><summary>补充其他已知信息（可不填）</summary><div class="quick-fields">${(Q_MARKERS[current.id]||[]).map(key=>quickSelect('extra_'+key,Q_MARKER_FIELDS[key][0],[...Q_MARKER_FIELDS[key][1],'未检测','待出结果','不详'],q.extra[key]||'')).join('')}${quickSelect('immune','免疫治疗暴露',[['no','明确未用过'],['yes','用过'],['unknown','不详']],q.immune)}${quickSelect('ecog','ECOG / PS',['0','1','2','3','4'],q.ecog)}${current.id==='urothelial'?quickSelect('cis','顺铂耐受性',[['yes','可耐受'],['no','不可耐受']],q.cis):''}${current.id==='lung'?quickSelect('interval','SCLC复发间隔',[['short','≤6个月'],['long','>6个月']],q.interval):''}${!care?quickSelect('context','专病 / 风险分层',contexts,q.context):''}${quickSelect('pdMethod','PD-L1评分方法',['CPS','TPS','TAP','TC','IC'],q.pdMethod)}<label>PD-L1数值<input name="pdValue" type="number" min="0" max="100" step="any" value="${escapeHTML(q.pdValue)}"></label></div><label>其他说明<textarea name="extraCustom" rows="2">${escapeHTML(q.profile==='custom'||q.pathology==='other'?'':q.custom)}</textarea></label></details>
 <div class="quick-actions"><button type="submit" class="q-primary">查看候选方案 ↓</button><button type="button" data-quick-reset>重置</button></div></form><section id="quick-results" aria-live="polite" tabindex="-1">${quickResults(q,quickMatch(q))}</section>`;
}
function quickCard(result){
 const x=result.entry,phaseLabel=result.rule?.phase.map(p=>Q_PHASES.find(([k])=>k===p)?.[1]||p).join(' / ')||'见原文条件',firstCondition=x.condition.split(/[；。]/)[0],phase=firstCondition?phaseLabel+'；'+firstCondition:phaseLabel;
 return `<section class="quick-plan"><div class="meta"><span class="pill">推荐等级 ${escapeHTML(x.grade)}</span><span class="small">${escapeHTML(typeof x.line==='number'?['','原文一线 / 初始','原文二线','原文三线及以后'][x.line]:x.line)}</span></div><h3>${escapeHTML(x.subtype)}</h3><p class="quick-scope">适用：${escapeHTML(phase)}</p><ul class="guide-options">${x.options.map(v=>`<li>${escapeHTML(v)}</li>`).join('')}</ul>${result.reasons.length?`<p class="quick-reason">筛选依据：${escapeHTML(result.reasons.join('；'))}</p>`:''}<details><summary>适用条件与指南页码${result.missing.length?' · 有条件待核对':''}</summary><p>${escapeHTML(x.condition)}</p>${result.missing.length?`<p><b>待核对：</b>${escapeHTML(result.missing.join('；'))}</p>`:''}${x.notes?`<p>${escapeHTML(x.notes)}</p>`:''}${guideSource(x)}</details><div class="mini-links"><button type="button" data-practice-open="eligible" data-practice-cancer="${x.cancer}">核对适用与排除条件 →</button><button type="button" data-practice-open="protocols" data-practice-cancer="${x.cancer}">查方案用法与缺项 →</button></div></section>`;
}
function quickResults(q,report){
 if(report.errors.length)return `<p class="q-error" role="alert">${escapeHTML(report.errors.join('；'))}</p>`;
 if(!report.results.length)return `<div class="quick-empty"><b>暂无对应的已录方案</b><p>${escapeHTML(report.note||'已知条件与现有条目不符，请核对检测结果或原指南；不代表没有治疗方案。')}</p><button type="button" data-open-view="sources">查看来源与覆盖范围</button></div>`;
 const best=report.results[0].score,selected=q.profile||q.pathology||q.past.length||q.context;
 const primary=(selected&&best>0?report.results.filter(r=>r.score===best):report.results).slice(0,3);
 const other=report.results.filter(r=>!primary.includes(r));
 return `<div class="quick-result-title"><h3>候选治疗方案 <small>${primary.length}组</small></h3><p class="small">${selected?'按已选条件优先展示；':'先按当前病种展示；'}未填写的病期和治疗资格不作默认判断。方案用于医生核对。</p></div>${primary.map(quickCard).join('')}${other.length?`<details class="quick-other"><summary>其他条件 / 其他治疗情境（${other.length}组）</summary>${other.map(quickCard).join('')}</details>`:''}${report.excluded.length?`<details class="quick-excluded"><summary>已排除${report.excluded.length}组不符条目</summary><ul>${report.excluded.map(r=>`<li>${escapeHTML(r.entry.subtype)}：${escapeHTML(r.conflicts.join('；'))}</li>`).join('')}</ul></details>`:''}`;
}
function quickRead(form){
 const q=quickGet(form.dataset.cancer),data=new FormData(form);
 for(const key of ['pathology','profile','ecog','immune','cis','interval','pdMethod','pdValue','context'])q[key]=String(data.get(key)||'');
 q.past=data.getAll('past');if(q.past.length)q.prior='some';else if(q.prior!=='none')q.prior='unknown';
 q.outcomes=Object.fromEntries(q.past.map(id=>[id,String(data.get('outcome_'+id)||'used')]));
 for(const key of Q_MARKERS[q.cancer]||[])q.extra[key]=String(data.get('extra_'+key)||'');
 q.custom=String(data.get(q.profile==='custom'||q.pathology==='other'?'custom':'extraCustom')||'');return q;
}
function quickUpdate(form){const q=quickRead(form),result=document.getElementById('quick-results');if(result)result.innerHTML=quickResults(q,quickMatch(q));form.querySelector('.quick-custom').hidden=q.profile!=='custom'&&q.pathology!=='other';return q;}
document.addEventListener('change',e=>{const form=e.target.closest('#quick-form');if(!form)return;const q=quickUpdate(form);if(e.target.hasAttribute('data-quick-past')){document.getElementById('quick-past-outcomes').innerHTML=quickPastOutcomes(q);const none=form.querySelector('[data-quick-none]');none.classList.toggle('active',q.prior==='none');none.setAttribute('aria-pressed',String(q.prior==='none'));e.target.closest('label').classList.toggle('active',e.target.checked);}},true);
document.addEventListener('input',e=>{const form=e.target.closest('#quick-form');if(form&&e.target.matches('input[type=number],textarea'))quickUpdate(form);},true);
document.addEventListener('submit',e=>{if(e.target.id!=='quick-form')return;e.preventDefault();quickUpdate(e.target);document.getElementById('quick-results').scrollIntoView({block:'start',behavior:'smooth'});},true);
document.addEventListener('click',e=>{const none=e.target.closest('[data-quick-none]'),reset=e.target.closest('[data-quick-reset]');if(!none&&!reset)return;const form=document.getElementById('quick-form');if(!form)return;const q=quickRead(form);if(reset)quickSessions.set(q.cancer,quickEmpty(q.cancer));else{q.prior=q.prior==='none'?'unknown':'none';q.past=[];q.outcomes={};}render();},true);
