'use strict';
const qSessions=new Map();
const qUnknown=v=>!v||['未检测','待出结果','不详','其他 / 自定义','其他 / 待复核','结果不一致待复核','检测不完整'].includes(v);
function qEmpty(id){return {cancer:id,pathology:'',pathologyOther:'',phase:'',phaseOther:'',stage:'',line:'',status:'',ecog:'',immune:'',cis:'',interval:'',context:'',historyStatus:'',risks:[],exposures:[],markers:{},markerDate:'',markerOther:'',pdMethod:'',pdValue:'',history:[],notes:''};}
function qGet(id){if(!qSessions.has(id))qSessions.set(id,qEmpty(id));return qSessions.get(id);}
function qRule(x){const r=Q_CONTEXTS[x.cancer]?.[x.subtype];if(!r)return null;return {...r,phase:r.phase||['advanced'],lines:r.lines||(typeof x.line==='number'?[String(x.line)]:x.line==='后线'?['2','3']:x.line==='按暴露'?['1','2','3']:[])};}
function qHistoryFacts(q){
 const all=q.history.map(h=>h.regimen+' '+h.custom).join('；'),flags=new Set(q.exposures);
 if(/奥沙利铂|FOLFOX|CAPEOX/i.test(all))flags.add('oxali');
 if(/伊立替康|FOLFIRI|FOLFOXIRI/i.test(all))flags.add('irino');
 if(/曲妥珠单抗/.test(all)&&!/仅德曲妥珠/.test(all)){
  if(q.history.some(h=>/^(曲妥珠单抗|帕妥珠单抗＋曲妥珠单抗)/.test(h.regimen)))flags.add('trast');
 }
 if(q.history.some(h=>h.type==='内分泌治疗'||/他莫昔芬|芳香化酶|CDK4\/6/.test(h.regimen)))flags.add('endocrine');
 return flags;
}
function qValidate(q){
 const errors=[];const c=CANCERS.find(c=>c.id===q.cancer),care=c?.kind==='care';
 for(const [k,label] of [['pathology','病理 / 专题诊断'],['phase','当前治疗阶段'],['line','当前阶段的治疗线次'],['status','目前病情'],['ecog','ECOG体能评分'],['historyStatus','既往治疗记录状态'],['immune','既往免疫暴露']])if(!q[k])errors.push('请填写'+label);
 if(q.pathology==='其他 / 自定义'&&!q.pathologyOther.trim())errors.push('请填写自定义病理 / 诊断');
 if(q.phase==='other'&&!q.phaseOther.trim())errors.push('请填写自定义治疗阶段');
 if(q.pdValue!==''&&(!q.pdMethod||!Number.isFinite(Number(q.pdValue))||Number(q.pdValue)<0||Number(q.pdValue)>100))errors.push('PD-L1需选择评分方法，数值须为0–100');
 if(q.pdMethod&&!['未检测','待出结果','不详'].includes(q.pdMethod)&&q.pdValue==='')errors.push('请填写PD-L1具体数值；结果未知时请选择未检测 / 待出结果 / 不详');
 if(['未检测','待出结果','不详'].includes(q.pdMethod)&&q.pdValue!=='')errors.push('PD-L1状态与数值矛盾，请核对');
 if(q.historyStatus==='yes'&&!q.history.length)errors.push('请选择至少一条既往治疗记录');
 if(q.historyStatus==='no'&&(q.history.length||q.exposures.length||q.immune==='yes'))errors.push('“从未接受治疗”与治疗记录 / 已确认暴露矛盾');
 if(!care&&['2','3'].includes(q.line)&&q.historyStatus!=='yes')errors.push('后线匹配需要明确既往治疗，不能从未治疗或不详自动推断');
 if(q.immune==='no'&&(q.exposures.includes('immunefail')||q.history.some(h=>h.type==='免疫治疗'||Q_COMMON_REGIMENS.includes(h.regimen))))errors.push('“未用过免疫”与免疫治疗记录矛盾');
 if(care&&!q.context)errors.push('支持 / 毒性专题需指定原文情境，不能自动混合不同分级的处理');
 if(q.exposures.length&&q.historyStatus!=='yes')errors.push('既往暴露核对项需要有治疗记录');
 const driverKeys=['egfr','alk','braf','ntrk','met','ret','kras','her2mut'];
 if(q.markers.driver==='经完整评估为驱动阴性'&&driverKeys.some(k=>{const v=q.markers[k];return v&&!qUnknown(v)&&!['未检出','未检出融合','野生型'].includes(v);}))errors.push('驱动阴性与已填驱动改变矛盾，请核对检测报告');
 for(const [i,h] of q.history.entries()){
  if(!h.type||!h.setting||!h.response||!h.stop||(!h.regimen&&!h.custom.trim()))errors.push('请补全第'+(i+1)+'条治疗的类别、方案、治疗情境、疗效与结束原因');
  if(h.regimen==='其他 / 自定义'&&!h.custom.trim())errors.push('请填写第'+(i+1)+'条自定义方案');
  if(h.from&&h.to&&h.to<h.from)errors.push('第'+(i+1)+'条治疗的结束日期早于开始日期');
 }
 return [...new Set(errors)];
}
function qEvaluate(x,q){
 const r=qRule(x),missing=[],conflicts=[];if(!r)return {entry:x,state:'uncovered',missing:['此条尚无结构化匹配规则'],conflicts:[]};
 const paths=Q_PATHOLOGY[q.cancer]||['本专题诊断'];
 if(q.pathology==='其他 / 自定义')return {entry:x,state:'uncovered',missing:['自定义病理须先由专科映射'],conflicts:[]};
 if(!r.phase.includes(q.phase))conflicts.push('治疗阶段不符');
 if(!r.lines.includes(q.line))conflicts.push('治疗线次 / 处理阶段不符');
 if(r.review?.length&&q.context!==x.subtype)missing.push('请在“进一步指定原文情境”中明确本条专病分层，并核对以下专科条件');
 if(r.path&&!r.path.map(i=>paths[i]).includes(q.pathology))conflicts.push('病理类型不符');
 if(q.cancer==='ovary'&&q.pathology==='其他 / 自定义')conflicts.push('组织型尚未覆盖');
 if(q.cancer==='gastric'&&q.pathology!==paths[0])conflicts.push('限胃 / 结合部腺癌');
 if(q.cancer==='endometrium'&&!paths.includes(q.pathology))conflicts.push('病理未覆盖');
 const markerCheck=([key,allowed])=>{const value=q.markers[key],label=Q_MARKER_FIELDS[key][0];if(qUnknown(value))missing.push(label+'结果待明确');else if(!allowed.includes(value))conflicts.push(label+'不满足本条分层');};
 (r.markers||[]).forEach(markerCheck);
 if(r.anyMarkers&&!r.anyMarkers.some(([k,allowed])=>allowed.includes(q.markers[k]))){if(r.anyMarkers.some(([k])=>qUnknown(q.markers[k])))missing.push('需明确'+r.anyMarkers.map(([k])=>Q_MARKER_FIELDS[k][0]).join(' / ')+'对应改变');else conflicts.push('未满足本条分子改变条件');}
 const facts=qHistoryFacts(q);
 for(const flag of r.prior||[])if(!facts.has(flag))missing.push('需核实：'+Q_EXPOSURES.find(([k])=>k===flag)?.[1]);
 for(const flag of r.excludePrior||[])if(facts.has(flag))conflicts.push('本条要求未用对应治疗，与既往暴露不符');
 if(r.immune&&q.immune!==r.immune){if(q.immune==='unknown')missing.push('既往免疫暴露待明确');else conflicts.push('既往免疫暴露不符');}
 if(r.cis&&q.cis!==r.cis){if(!q.cis||q.cis==='unknown')missing.push('需完成顺铂耐受评估');else conflicts.push('顺铂耐受分层不符');}
 if(r.interval&&q.interval!==r.interval){if(!q.interval||q.interval==='unknown')missing.push('需明确SCLC复发间隔');else conflicts.push('SCLC复发间隔分层不符');}
 let maxPS=r.maxPS;
 if(q.cancer==='lung'&&/驱动阴性/.test(x.subtype)&&x.line===1)maxPS=1;
 if(q.ecog==='unknown')missing.push('ECOG待评估');else if(maxPS!==undefined&&Number(q.ecog)>maxPS)conflicts.push('ECOG超出本条已录适用范围');
 if(['3','4'].includes(q.ecog))missing.push('ECOG 3–4分需先明确病因和治疗耐受，暂停自动展示选项');
 if(r.pd){const [method,min,max]=r.pd;if(q.pdMethod!==method||q.pdValue==='')missing.push('需'+method+'评分，不能用其他评分替代');else if(Number(q.pdValue)<min||(max!==null&&Number(q.pdValue)>=max))conflicts.push('PD-L1 '+method+'未达本条分层');}
 if(q.historyStatus==='unknown')missing.push('既往治疗待补充');
 if(q.immune==='unknown')missing.push('既往免疫暴露待明确');
 if(q.status==='不详')missing.push('当前病情待明确');
 if(q.status==='治疗毒性 / 不耐受')missing.push('当前毒性 / 不耐受需先完成评估，不由本问卷直接决定换药');
 if(q.status==='缓解 / 稳定'&&q.phase==='advanced')missing.push('目前缓解 / 稳定，须先核对是否应继续原方案或进入维持，而非自动换线');
 if(q.risks.length)missing.push('已标记风险：'+q.risks.join('、')+'，需专科评估后再决定治疗');
 if(q.markerOther.trim())missing.push('自定义检测结果需专科核对');
 if(q.history.some(h=>h.regimen==='其他 / 自定义'||h.custom.trim()))missing.push('自定义既往方案需核对具体药物及暴露');
 return {entry:x,state:conflicts.length?'excluded':missing.length?'pending':'candidate',missing:[...new Set(missing)],conflicts,review:r.review||[]};
}
function qMatch(q){
 const errors=qValidate(q);if(errors.length)return {errors,results:[],excluded:[]};
 if(q.phase==='other'||q.pathology==='其他 / 自定义')return {errors:[],results:[],excluded:[],uncovered:'自定义病理或治疗阶段尚未建立规则，请由专科医生对照原指南。'};
 const pool=GUIDE_ENTRIES.filter(x=>x.cancer===q.cancer&&(!q.context||x.subtype===q.context));
 const evaluated=pool.map(x=>qEvaluate(x,q));
 return {errors:[],results:evaluated.filter(x=>['candidate','pending'].includes(x.state)),excluded:evaluated.filter(x=>x.state==='excluded'),uncovered:!pool.length?'此病种尚无2026指南原页条目，不能将旧版分流草稿当作匹配结果。':''};
}
function qSelect(name,label,items,value,extra=''){
 return `<label>${escapeHTML(label)}<select name="${escapeHTML(name)}" ${extra}><option value="">请选择</option>${items.map(item=>{const [v,t]=Array.isArray(item)?item:[item,item];return `<option value="${escapeHTML(v)}" ${v===value?'selected':''}>${escapeHTML(t)}</option>`;}).join('')}</select></label>`;
}
function qInput(name,label,value,type='text',extra=''){return `<label>${escapeHTML(label)}<input name="${name}" type="${type}" value="${escapeHTML(value)}" ${extra}></label>`;}
function qChecks(name,items,values){return `<div class="q-checks">${items.map(([v,t])=>`<label><input type="checkbox" name="${name}" value="${v}" ${values.includes(v)?'checked':''}>${escapeHTML(t)}</label>`).join('')}</div>`;}
function qHistoryHTML(q){return q.history.map((h,i)=>`<section class="q-history"><div class="card-heading"><h4>治疗记录 ${i+1}</h4><button type="button" data-q-remove="${i}">删除此条</button></div><div class="q-grid">${qSelect(`h${i}_type`,'治疗类别',Q_PRIOR_TYPES,h.type)}${qSelect(`h${i}_regimen`,'常见药物 / 方案',[...new Set([...Q_PROCEDURES,...(Q_REGIMENS[q.cancer]||[]),...Q_COMMON_REGIMENS]),'其他 / 自定义'],h.regimen)}${qInput(`h${i}_custom`,'自定义方案 / 手术 / 放疗部位',h.custom)}${qSelect(`h${i}_setting`,'当时治疗情境',['术前','术后辅助','局部根治','晚期一线','晚期二线','晚期三线及以后','维持','支持治疗','其他 / 不详'],h.setting)}${qInput(`h${i}_from`,'开始日期（可选）',h.from,'date')}${qInput(`h${i}_to`,'结束日期（可选）',h.to,'date')}${qSelect(`h${i}_response`,'最佳疗效',['CR / 完全缓解','PR / 部分缓解','SD / 稳定','PD / 进展','未评估 / 不详','不适用'],h.response)}${qSelect(`h${i}_stop`,'结束 / 停药原因',['仍在治疗','完成计划治疗','疾病进展 / 复发','不耐受 / 毒性','其他 / 不详'],h.stop)}</div></section>`).join('');}
function renderQuestionnaire(){
 const q=qGet(current.id),care=current.kind==='care',paths=Q_PATHOLOGY[current.id]||['本专题诊断'];
 const contexts=[...new Set(GUIDE_ENTRIES.filter(x=>x.cancer===current.id).map(x=>x.subtype))];
 return `<div class="q-intro"><span class="kicker">病情问卷 → 指南条目 → 逐项核对</span><h3>按病情查找治疗参考</h3><p>常见选项可直接选择；没有的可自定义。来源为29本2026 CSCO指南中已收录的117条摘要，尚未覆盖全书。匹配结果供医生核对，不生成个体处方。</p><p class="small">不填写姓名、身份证或联系方式。回答仅在本页内存中暂存，刷新即清除；不会随资料导出、收藏或离线缓存保存。</p></div><form id="q-form" data-cancer="${current.id}" novalidate>
 <fieldset><legend><span>01</span>病种、病理与治疗阶段</legend><p class="small">当前病种：${escapeHTML(current.name)}；切换病种请使用左侧 / 上方目录。分期按病种填写，不自动推断TNM或线次。</p><div class="q-grid">${qSelect('pathology',care?'专题诊断':'病理类型',[...paths,'其他 / 自定义'],q.pathology)}${qInput('pathologyOther','自定义病理 / 专题补充',q.pathologyOther)}${qSelect('phase','目前所处治疗阶段',Q_PHASES,q.phase)}${qInput('phaseOther','自定义治疗阶段',q.phaseOther)}${qInput('stage','已确认分期 / 风险评分（可选）',q.stage,'text','placeholder="如 cTNM、FIGO、Lugano、IMDC；保留体系版本"')}${qSelect('line','当前阶段的治疗线次',[['1','一线 / 初始治疗'],['2','二线'],['3','三线及以后'],['assessment','治疗前评估'],['support','支持 / 专题处理']],q.line)}${qSelect('status','目前病情',['尚未开始本阶段治疗','缓解 / 稳定','进展 / 复发','治疗毒性 / 不耐受','不详'],q.status)}${qSelect('context','进一步指定原文情境（可选）',contexts,q.context)}</div><p class="small">留空“原文情境”时自动筛选已收录条目；指定情境也必须通过病理、检测、阶段和暴露核对。</p></fieldset>
 <fieldset><legend><span>02</span>基因、分子与免疫检测</legend><div class="q-grid">${(Q_MARKERS[current.id]||[]).map(k=>qSelect('m_'+k,Q_MARKER_FIELDS[k][0],[...Q_MARKER_FIELDS[k][1],'未检测','待出结果','不详','其他 / 自定义'],q.markers[k]||'')).join('')}${qInput('markerDate','检测报告日期（可选）',q.markerDate,'date')}${qSelect('pdMethod','PD-L1评分方法',['CPS','TPS','TAP','TC','IC','未检测','待出结果','不详'],q.pdMethod)}${qInput('pdValue','PD-L1具体数值（百分比填数字）',q.pdValue,'number','min="0" max="100" step="any" placeholder="CPS、TPS等不能相互代替"')}</div><label class="q-wide">其他检测 / 自定义具体变异<textarea name="markerOther" rows="2" placeholder="写明基因、位点、变异类型、检测方法与阈值；自由文本不自动判断适用性">${escapeHTML(q.markerOther)}</textarea></label><p class="small">未检测 / 待出结果 / 不详均不等于阴性。HER2蛋白表达、扩增和基因突变分别记录；VUS不当作致病变异。</p></fieldset>
 <fieldset><legend><span>03</span>既往治疗与疗效</legend><div class="q-grid">${qSelect('historyStatus','既往是否接受过治疗',[['no','从未接受任何抗肿瘤治疗'],['yes','接受过，逐条记录'],['unknown','记录暂不完整 / 不详']],q.historyStatus)}${qSelect('immune','既往PD-1 / PD-L1等免疫治疗',[['no','确认未用过'],['yes','用过（含辅助 / 维持阶段）'],['unknown','不详']],q.immune)}</div><div id="q-history-list">${qHistoryHTML(q)}</div><button type="button" data-q-add>＋ 增加一条治疗</button><details class="q-exposure"><summary>核对治疗暴露 / 失败状态（需要有治疗记录）</summary><p class="small">“用过”不等于“耐药 / 失败”。请依据病历勾选；自定义药名未经映射不会自动推断暴露。线次按临床情境确认，不根据记录条数计数。</p>${qChecks('exposures',Q_EXPOSURES,q.exposures)}</details></fieldset>
 <fieldset><legend><span>04</span>体能与影响治疗的条件</legend><div class="q-grid">${qSelect('ecog','ECOG体能评分',[['0','0分'],['1','1分'],['2','2分'],['3','3分'],['4','4分'],['unknown','尚未评估']],q.ecog)}${qSelect('cis','顺铂耐受性（尿路上皮癌等适用）',[['yes','专科评估可耐受'],['no','专科评估不可耐受'],['unknown','待评估 / 不适用']],q.cis)}${qSelect('interval','SCLC复发间隔（仅SCLC适用）',[['short','≤6个月'],['long','>6个月'],['unknown','不详 / 不适用']],q.interval)}</div><p class="q-label">已知风险（可多选；选择后保留候选入口，暂停展示方案选项）</p>${qChecks('risks',['重要脏器功能异常','自身免疫病 / 器官移植','既往严重免疫毒性','活动性感染','活动性出血 / 瘘 / 穿孔风险','妊娠 / 哺乳','其他尚未明确的治疗禁忌'].map(x=>[x,x]),q.risks)}<label class="q-wide">其他病情、转移部位、合并病及补充说明<textarea name="notes" rows="2">${escapeHTML(q.notes)}</textarea></label><p class="small">风险清单仅作提醒；未勾选不代表不存在禁忌，仍需完整临床评估。</p></fieldset>
 <div class="q-actions"><button class="q-primary" type="submit">查找匹配的指南条目 →</button><button type="button" data-q-reset>清空本病种问卷</button></div></form><section id="q-results" aria-live="polite" tabindex="-1"><p class="small">填写后点击查找。任何回答变化都会使上一次结果失效。</p></section>`;
}
function qCapture(form){
 const q=qGet(form.dataset.cancer),data=new FormData(form);
 for(const key of ['pathology','pathologyOther','phase','phaseOther','stage','line','status','ecog','immune','cis','interval','context','historyStatus','markerDate','markerOther','pdMethod','pdValue','notes'])q[key]=String(data.get(key)||'');
 q.risks=data.getAll('risks');q.exposures=data.getAll('exposures');
 for(const k of Q_MARKERS[q.cancer]||[])q.markers[k]=String(data.get('m_'+k)||'');
 for(const [i,h] of q.history.entries())for(const key of ['type','regimen','custom','setting','response','stop','from','to'])h[key]=String(data.get(`h${i}_${key}`)||'');
 return q;
}
function qSummary(q){const vals=[['病理',q.pathology==='其他 / 自定义'?q.pathologyOther:q.pathology],['治疗阶段',Q_PHASES.find(([k])=>k===q.phase)?.[1]||q.phaseOther],['线次 / 处理阶段',({'1':'一线 / 初始','2':'二线','3':'三线及以后',assessment:'治疗前评估',support:'支持 / 专题处理'})[q.line]],['当前病情',q.status],['分期 / 风险评分（未用于自动分期）',q.stage||'未填写'],['ECOG',q.ecog==='unknown'?'待评估':q.ecog],...Object.entries(q.markers).filter(([,v])=>v).map(([k,v])=>[Q_MARKER_FIELDS[k][0],v]),['PD-L1',q.pdMethod?`${q.pdMethod} ${q.pdValue}`:'未填写'],['既往治疗记录',q.history.length+'条；免疫暴露：'+({yes:'用过',no:'未用过',unknown:'不详'})[q.immune]]];return `<details class="clinical-details"><summary>复核本次问卷摘要</summary><dl class="q-summary">${vals.map(([k,v])=>`<dt>${escapeHTML(k)}</dt><dd>${escapeHTML(v)}</dd>`).join('')}</dl>${q.markerOther?`<p><b>自定义检测：</b>${escapeHTML(q.markerOther)}</p>`:''}${q.notes?`<p><b>补充：</b>${escapeHTML(q.notes)}</p>`:''}</details>`;}
function qRenderResults(q,report){
 if(report.errors.length)return `<div class="q-error" role="alert"><h3>请先核对这些信息</h3><ul>${report.errors.map(s=>`<li>${escapeHTML(s)}</li>`).join('')}</ul></div>`;
 const ready=report.results.filter(r=>r.state==='candidate'),pending=report.results.filter(r=>r.state==='pending');
 let html=`<div class="q-result-heading"><span class="kicker">本次筛选结果 · ${escapeHTML(CANCERS.find(c=>c.id===q.cancer).name)}</span><h3>${ready.length}条初步匹配 · ${pending.length}条待补充</h3><p>这是按已结构化条件检索的指南条目，尚未完成个体适用性评估。推荐等级沿用原文，不按疗效数字排序。候选药物分别核对，不能合并使用。</p></div>${qSummary(q)}`;
 if(!report.results.length)html+=`<div class="q-empty"><h3>当前没有可匹配的已收录条目</h3><p>${escapeHTML(report.uncovered||'本次病理、治疗阶段、线次或检测条件与已录条目不符；这不代表没有治疗方案。请查看完整原指南或由专科补充核对。')}</p><button data-open-view="sources">查看29本指南与覆盖范围</button></div>`;
 html+=report.results.map(r=>{const x=r.entry;return `<section class="line-card q-result-card ${r.state==='pending'?'q-pending':''}"><span class="pill ${r.state==='pending'?'amber':'blue'}">${r.state==='pending'?'待补充条件':'初步匹配 · 待医生确认'}</span><h3>${escapeHTML(x.subtype)}</h3><p><b>原文推荐等级：</b>${escapeHTML(x.grade)}；<b>线次 / 处理：</b>${escapeHTML(x.line)}</p><p><b>完整保留的适用条件：</b>${escapeHTML(x.condition)}</p>${x.notes?`<p>${escapeHTML(x.notes)}</p>`:''}${r.review.length?`<p><b>仍需专科核对：</b>${escapeHTML(r.review.join('；'))}</p>`:''}${r.missing.length?`<div class="q-error"><b>补充后重新匹配</b><ul>${r.missing.map(v=>`<li>${escapeHTML(v)}</li>`).join('')}</ul></div>`:`<label class="q-confirm"><input type="checkbox" data-q-confirm="${escapeHTML(x.id)}">已阅读本条条件；查看原文候选选项供进一步核对</label><div data-q-options="${escapeHTML(x.id)}" hidden><p class="small">原摘要按来源保留；每个选项内的阈值、既往暴露、国内适应证、禁忌及完整脚注仍须逐项复核，显示不代表自动判断所有选项均适用。</p><ul class="guide-options">${x.options.map(v=>`<li>${escapeHTML(v)}</li>`).join('')}</ul><p class="stage-warning">尚需核对原书完整脚注、当前中国说明书及院内路径；此处不生成剂量或处方。</p></div>`}${guideSource(x)}</section>`;}).join('');
 if(report.excluded.length)html+=`<details class="clinical-details"><summary>查看未匹配条目及原因（${report.excluded.length}条）</summary><ul>${report.excluded.map(r=>`<li>${escapeHTML(r.entry.subtype)}：${escapeHTML(r.conflicts.join('；'))}</li>`).join('')}</ul></details>`;
 return html;
}
/* Capturing listeners do not replace existing handbook tab/calculator handlers. */
document.addEventListener('input',e=>{const form=e.target.closest('#q-form');if(!form)return;qCapture(form);const out=document.getElementById('q-results');if(out)out.innerHTML='<p class="q-stale" role="status">回答已变更，上次结果已失效，请重新查找。</p>';},true);
document.addEventListener('change',e=>{const form=e.target.closest('#q-form');if(form){qCapture(form);const out=document.getElementById('q-results');if(out)out.innerHTML='<p class="q-stale" role="status">回答已变更，上次结果已失效，请重新查找。</p>';}const id=e.target.dataset.qConfirm;if(id){const target=[...document.querySelectorAll('[data-q-options]')].find(el=>el.dataset.qOptions===id);if(target)target.hidden=!e.target.checked;}},true);
document.addEventListener('submit',e=>{if(e.target.id!=='q-form')return;e.preventDefault();const q=qCapture(e.target),out=document.getElementById('q-results');out.innerHTML=qRenderResults(q,qMatch(q));out.focus();},true);
document.addEventListener('click',e=>{
 const add=e.target.closest('[data-q-add]'),remove=e.target.closest('[data-q-remove]'),reset=e.target.closest('[data-q-reset]');if(!add&&!remove&&!reset)return;
 const form=document.getElementById('q-form');if(!form)return;const q=qCapture(form);e.preventDefault();
 if(reset)qSessions.set(q.cancer,qEmpty(q.cancer));
 if(add){q.historyStatus='yes';q.history.push({type:'',regimen:'',custom:'',setting:'',from:'',to:'',response:'',stop:''});}
 if(remove)q.history.splice(Number(remove.dataset.qRemove),1);
 render();if(add)document.querySelector('.q-history:last-child select')?.focus();
},true);
