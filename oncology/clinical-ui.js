'use strict';
const clinicalEscape=x=>escapeHTML(x);
function refLink(id){const r=CLINICAL_REFERENCES[id];return `<a href="${clinicalEscape(r[1])}" target="_blank" rel="noopener">${clinicalEscape(r[0])} ↗</a>`;}
function clinicalBox(title,text,klass=''){return `<section class="clinical-box ${klass}"><h3>${clinicalEscape(title)}</h3><p>${clinicalEscape(text)}</p></section>`;}
function simpleTable(head,rows){return `<div class="table-scroll"><table class="clinical-table"><thead><tr>${head.map(x=>`<th scope="col">${clinicalEscape(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map((x,i)=>`<${i?'td':'th'}${i?'':' scope="row"'}>${clinicalEscape(x)}</${i?'td':'th'}>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
function abbreviationDetails(text){const found=ABBREVIATIONS.filter(([s])=>new RegExp('(?:^|[^A-Za-z0-9])'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^A-Za-z0-9])','i').test(text));return found.length?`<details class="abbr-details" open><summary>看懂本条缩写（${found.length}项）</summary>${simpleTable(['缩写','字母/词根对应什么'],found)}</details>`:'';}
function guidePhaseOf(x){
 const c=CANCERS.find(c=>c.id===x.cancer),t=x.subtype+' '+x.condition;
 if(c?.kind==='care'||['支持治疗','放疗'].includes(String(x.line)))return '查房支持/放疗专题';
 if(c?.kind==='blood'||['lymphoma','net','gynrare'].includes(x.cancer))return '专病分层（非通用TNM）';
 if(/新辅助|术前/.test(t))return '术前治疗';
 if(/术后|辅助一线/.test(t))return '术后辅助';
 if(/IV期|Ⅳ|转移|复发|mHSPC|mCRPC|广泛期|晚期|姑息|耐药|失败/.test(t))return '晚期/复发情境（详见条件）';
 return '病期待结构化（不能自动套用）';
}
function teachingReferences(refs=[]){return refs.length?'<div class="mini-links"><b>核查来源：</b>'+refs.map(([label,url])=>'<a href="'+escapeHTML(url)+'" target="_blank" rel="noopener">'+escapeHTML(label)+' ↗</a>').join('')+'</div>':'';}
function renderLearn(){
 const id=current.id,a=ANATOMY[id],paths=STAGE_PATHS[id],met=METASTASIS[id],mol=PRECISION[id];
 let html='';
 if(met?.rows.length)html+='<h3 class="section-title">'+(['lymphoma','hematology','myeloma'].includes(id)?'按病理比较受累范围':'按病理或分子类型比较转移')+'</h3><p class="small">按研究人群看分布，不用群体倾向推断个体。</p>'+simpleTable(['类型','原发或局部/区域受累','其他部位','查房区分'],met.rows)+teachingReferences(met.refs);
 if(a)html+='<details class="clinical-details"'+(met?.rows.length?'':' open')+'><summary>本癌种的原发、局部侵犯与分期提示</summary>'+simpleTable(['项目','要点'],[['原发部位',a[0]],['邻近侵犯',a[1]],['区域引流',a[2]],['远处播散',a[3]],['治疗前先分清',a[4]]].filter(r=>r[1]))+'</details>';
 if(mol?.rows.length)html+='<h3 class="section-title">检测结果 → 对应药物 → 作用原理</h3>'+simpleTable(['检测结果或治疗情境','药物类别与机制','病期、线次和不能替代的条件'],mol.rows)+teachingReferences(mol.refs)+'<p class="small">表中标注的美国批准及境外研究不能替代中国说明书、院内路径和当前患者适应证核对。</p>';
 if(paths?.length)html+='<h3 class="section-title">按治疗情境找路</h3>'+simpleTable(['情境','先做的判断'],paths);
 if(id==='breast')html+='<h3 class="section-title">乳腺癌内分泌治疗：绝经前后分开看</h3>'+simpleTable(['问题','意义','来源'],ENDOCRINE)+simpleTable(['药物/缩写','原页剂量例','适用/限制'],ENDO_DOSES);
 const gs=GUIDE_ENTRIES.filter(x=>x.cancer===id),rs=REGIMENS.filter(x=>x.cancer===id);
 if(gs.length||rs.length) html+='<div class="mini-links">'+(gs.length?'<button data-open-view="guide">查看本癌种原页条目 →</button>':'')+(rs.length?'<button data-open-view="protocol">查看本癌种方案 →</button>':'')+'</div>';
 if(!html&&current.kind==='care'){const main=GUIDE_ENTRIES.filter(x=>x.cancer===id).slice(0,2);return clinicalBox(current.name,current.tests)+(main.length?'<h3 class="section-title">查房先判断什么</h3>'+simpleTable(['情境','先查什么'],main.map(x=>[x.subtype,x.condition]))+'<div class="mini-links"><button data-open-view="guide">查看原页处理条目 →</button></div>':'');}
 return html || clinicalBox(current.name,current.tests);
}
function protocolCard(r){return `<section class="protocol-card" id="protocol-${clinicalEscape(r.id)}"><span class="pill blue">原页剂量已核对 · 非完整医嘱</span><h3>${clinicalEscape(r.name)}</h3><p><b>本卡情境：</b>${clinicalEscape(r.setting)}</p><p class="letters"><b>逐项展开：</b>${clinicalEscape(r.letters)}</p>${simpleTable(['实际药物','类别与作用原理','剂量（注意单位）','给药日/途径'],r.rows.map(([n,d,t])=>[n,drugMechanisms(n).map(x=>x[1]).join('；'),d,t]))}<p><b>周期：</b>${clinicalEscape(r.cycle)}</p><p><b>重点监测：</b>${clinicalEscape(r.monitor)}</p><p class="stage-warning">${clinicalEscape(r.note)}</p>${guideSource(r.source)}</section>`;}
function renderProtocols(){
 let list=REGIMENS.filter(r=>r.cancer===current.id&&(!query||JSON.stringify(r).toLowerCase().includes(query.toLowerCase())));
 return '<p class="panel-intro">每张卡先写适用情境，再展开缩写、实际药物、剂量、给药日和周期。mg/m²表示要乘体表面积；mg/kg表示要乘体重；固定mg不要再乘。d1/d8=本周期第1/8天；q21d=每21天重复。缩写词根往往代表一整个药名，不能硬拆成每个单字母。</p>'+clinicalBox('先核对制剂，再核对配制','剂量表不自动包含复溶、稀释、输注顺序、预处理、药物相容性、停减药及通路要求。以下卡片是学习用法，不是可直接复制执行的医嘱。')+(list.length?list.map(protocolCard).join(''):'')+(current.id==='breast'?'<h3 class="section-title">已核对的内分泌口服剂量</h3>'+simpleTable(['药物','用法','说明'],ENDO_DOSES):'')+'<details class="clinical-details"><summary>全站方案缩写字典</summary>'+simpleTable(['缩写','字母/词根与实际药物'],ABBREVIATIONS)+'</details><h3 class="section-title">具体产品的配制示例</h3>'+MIXING_EXAMPLES.map(x=>`<section class="clinical-box"><h3>${clinicalEscape(x.name)}</h3><p>${clinicalEscape(x.text)}</p><p class="stage-warning">${clinicalEscape(x.limit)}</p><p class="small">${refLink(x.ref)}</p></section>`).join('');
}
function drugMonitorHTML(d){
 const base='用药前核对血常规（含中性粒细胞绝对值ANC、血小板、Hb）、肝肾功能、现用药/过敏史；治疗中按该产品规定频次和症状复查。';
 let text=MONITOR_SPECIFIC[d.id];if(!text){
  if(/免疫/.test(d.type))text='基线/每疗程评估血常规、肝肾、电解质、血糖和甲状腺；结合方案查皮质醇/ACTH、心电/心肌标志物等。新发气促、胸痛、肌无力、持续腹泻或黄疸应及时评估免疫毒性。不是每次查所有免疫指标。';
  else if(/内分泌/.test(d.type))text='按药物查骨密度/骨折风险、血脂/血糖及肝功能；TAM关注血栓/异常阴道流血；OFS结合月经/雌二醇评估抑制，ADT关注骨骼与代谢。';
  else if(/靶向/.test(d.type))text='除血常规/肝肾外，按具体靶点核对心电、心功能、血压/尿蛋白、皮肤、腹泻、肺症状或代谢指标；本药逐项监测频次与停药阈值尚待对应说明书核对，不能用一份靶向通用清单替代。';
  else text='血常规/ANC、肝肾功能和电解质；结合本药看神经、心脏、肺、黏膜、腹泻及过敏。具体最低给药血象、减量和复查日待说明书/方案核对。';
 }
 return `<div class="monitor-block"><b>检查与观察</b><p>${clinicalEscape(base)}</p><p>${clinicalEscape(text)}</p><small>未标明来源的内容为药理类别核查提示，非完整产品监测表。出现异常时查该药停药/减量规则，不由网页自动决定。</small></div>`;
}
function drugDosesHTML(d){
 const aliases={fluorouracil:['5-FU','氟尿嘧啶（5-FU）'],leucovorin:['亚叶酸','亚叶酸（LV）','亚叶酸（原表“四氢叶酸”）'],paclitaxel:['紫杉醇（溶剂型）','溶剂型紫杉醇'],trastuzumab:['曲妥珠单抗（静脉）'],pertuzumab:['帕妥珠单抗（静脉）']};
 const names=[d.name,...(aliases[d.id]||[])],hits=REGIMENS.map(r=>({r,rows:r.rows.filter(row=>names.includes(row[0]))})).filter(x=>x.rows.length);
 return hits.length?`<details class="clinical-details"><summary>本次已核对剂量：按方案分别看（${hits.length}个情境）</summary>${hits.map(({r,rows})=>`<h4>${clinicalEscape(r.name)}</h4><p>${clinicalEscape(r.setting)}</p>${simpleTable(['药物','剂量','给药日/途径'],rows)}<p>${clinicalEscape(r.cycle)}</p><p class="small">这是该组合中的剂量，不是本药所有癌种通用剂量。${clinicalEscape(r.note)}</p>${guideSource(r.source)}`).join('')}</details>`:'';
}
function renderSupport(){
 let html='<p class="panel-intro">支持治疗先看病因与严重程度。分级帮助描述毒性，不会单独决定升白针、输血、激素或抗菌药；发热、出血、器官损害会改变处理优先级。</p>';
 html+='<h3 class="section-title">骨髓抑制：三条血细胞线分开看</h3>'+simpleTable(['常见不良事件评价标准（CTCAE v5.0）','1级','2级','3级','4级'],[
 ['中性粒细胞绝对计数（ANC，×10⁹/L）','低于正常下限且≥1.5','≥1.0且<1.5','≥0.5且<1.0','<0.5'],
 ['血小板计数（PLT，×10⁹/L）','低于正常下限且≥75','≥50且<75','≥25且<50','<25'],
 ['血红蛋白（Hb，g/L）','低于正常下限且≥100','≥80且<100','<80；或需输血干预','危及生命，需紧急干预（不是单一Hb数字）']
 ])+`<p class="small">正常下限依本院实验室；5级表示死亡。血象分级不能替代贫血病因/症状及输血指征，白细胞总数不等于中性粒细胞绝对计数（ANC）。${refLink('ctcae')}</p>`;
 html+=simpleTable(['发现什么','先怎么做'],[
 ['轻/中度计数下降且无急症','复查趋势、感染/出血、预期谷值及用药；下一周期能否给药需查具体方案的ANC/血小板阈值，不因“才2级”就默认继续。'],
 ['中性粒细胞绝对计数（ANC）<0.5或预计下降至该范围，合并发热','单次体温≥38.3℃或≥38.0℃持续约1小时，需按发热性中性粒细胞减少（FN）急症及时就医。低血压/寒战/气促即使未达此温度也需立即评估。血培养等不能延误经验性抗感染；抗菌药和给药剂量须按院内FN路径/肾功能选择。'],
 ['没有发热但中性粒细胞严重减少','评估持续天数、感染风险、既往发热性中性粒细胞减少（FN）及治疗目标；是否使用粒细胞集落刺激因子（G-CSF）治疗/下周期二级预防由方案决定，不能只凭中性粒细胞绝对计数（ANC）自动开。'],
 ['血小板低、出血或要侵入操作','评估凝血、弥散性血管内凝血（DIC）/血栓性微血管病（TMA）、感染、药物/骨髓原因；重度出血需紧急止血/输注评估。多数预防性输注阈值<10×10⁹/L，但发热/手术/活动出血阈值可能更高。'],
 ['贫血','查失血/溶血、网织红细胞、铁蛋白/转铁蛋白饱和度（TSAT）、B12/叶酸及肾功能。输血看症状/缺氧/循环及血红蛋白（Hb）；促红细胞生成剂（ESA）不是急救补血，也不是根治意图化疗所有贫血者的默认用药。']
 ])+'<p class="small">分层处理概念；来源含乳腺指南PDF166–169、血小板指南PDF33/36/39、贫血指南PDF50–51。具体抗菌药、输血和化疗调整需院内路径。</p>';
 html+='<details class="clinical-details"><summary>已核对的支持用药示例（按原页核对用法和监测）</summary>'+SUPPORT_MEDICINES.map(x=>`<section class="clinical-box"><h3>${clinicalEscape(x.name)}</h3><p><b>用在什么情况：</b>${clinicalEscape(x.use)}</p><p><b>原页用法：</b>${clinicalEscape(x.dose)}</p><p><b>监测/停药：</b>${clinicalEscape(x.monitor)}</p>${x.mix&&!x.mix.includes('待本院')?`<p><b>使用提示：</b>${clinicalEscape(x.mix)}</p>`:''}${guideSource(x.source)}</section>`).join('')+'</details>';
 for(const topic of SUPPORT_TOPICS) html+='<h3 class="section-title">'+escapeHTML(topic.title)+'</h3>'+simpleTable(['怎么区分','常用药、作用与处理要点'],topic.rows)+teachingReferences(topic.refs);
 html+='<h3 class="section-title">疼痛如何评判</h3>'+clinicalBox('疼痛数字评分（NRS）','患者用0–10分描述此刻或约定时间内疼痛：0无痛，1–3轻度，4–6中度，7–10重度。还要记录最重痛、平均痛、睡眠/活动影响、持续痛与爆发痛、烧灼/电击样神经痛，以及患者可接受目标。不能仅看表情或影像大小代替患者报告。')+simpleTable(['疼痛/情境','治疗框架与观察'],[
 ['1–3分','评估病因；适合时非阿片±辅助药。使用非甾体抗炎药（NSAID）前看肾功能、血小板、消化道出血、心血管风险；对乙酰氨基酚需核对肝功能和所有复方药的总量。'],
 ['4–6分','可考虑弱阿片或低剂量强阿片±辅助药；不是必须先失败两种弱阿片。选择取决于既往阿片和器官功能。'],
 ['7–10分或快速加重','及时临床评估，适合时强阿片滴定；先排骨折、脊髓压迫、感染/梗阻等需处理病因，不能只加止痛药。'],
 ['阿片未耐受与已耐受','同一疼痛数字评分（NRS）不能使用同一起始剂量。需知道药名、剂型、途径、过去24小时总量及已用天数；肾功能不全、虚弱和合并镇静药另评。'],
 ['持续痛与爆发痛','稳定持续痛可用基础方案；爆发痛通常需相应速释救援并重评诱因。缓释片不得掰碎/研磨，也不用于快速救援。芬太尼贴不是阿片未耐受患者的常规起始或急救用药。'],
 ['每次调整后观察','疼痛/功能改善、清醒程度、呼吸频率与氧合、血压、恶心、排便/尿潴留；过度嗜睡、叫不醒或呼吸变慢应紧急处理。使用阿片时同步考虑便秘预防，先排肠梗阻。']
 ])+'<details class="clinical-details"><summary>原书口服吗啡用法例与适用限制</summary><p>21号癌痛指南PDF107 / 印刷95：即释口服吗啡用于专业滴定，表列起始5–15 mg，每4小时或按需，老年及肝肾功能不全酌情减量。此范围是指南参考，不能仅按疼痛分数选择上限或自动反复给药。必须由临床人员先评估阿片耐受、呼吸/镇静、器官功能、相互作用及随访条件。</p><p>口服片/口服液不应转成静脉注射量；表内注射、缓释与栓剂有不同路径，本工具不做自动等效换算或生成阿片医嘱。无预先评估时不提供配液/泵速。</p></details>';
 html+='<h3 class="section-title">其他常见副反应：先识别，再分级</h3>'+simpleTable(['药物/治疗','要留意什么','何时及时评估'],[
 ['铂类/多数化疗','恶心呕吐、脱水、骨髓抑制；顺铂肾/电解质/听力，奥沙利铂神经毒性。','不能进食饮水、尿量下降、发热、听力突变。止吐预防见上方分风险用药。'],
 ['紫杉类/蒽环','神经麻木、过敏；蒽环累积心脏毒性/外渗。','输注气促、低血压、胸痛或局部疼痛肿胀时马上报告并按输注/外渗流程。'],
 ['氟尿嘧啶（5-FU）/卡培他滨/伊立替康','腹泻、黏膜炎；卡培手足综合征；伊立替康急性胆碱能与迟发腹泻不同。','严重腹泻、血便、发热或腹痛不能仅自行止泻。早期重度毒性需评估药物代谢风险。'],
 ['免疫检查点药','可累及皮肤、肠、肝、肺、甲状腺/垂体/肾上腺、心肌/神经。','胸痛/气促、肌无力/吞咽困难、晕厥、严重腹泻需及时评估。心肌炎等不能按一般“1级继续”套用。一般/器官激素处理见免疫毒性原页条目。'],
 ['抗人表皮生长因子受体2（HER2）/抗体偶联药物（ADC）','心功能，特定ADC间质性肺病、眼损害或骨髓抑制。','新咳嗽气促、视力变化、心衰症状须按具体药快速评估；不同ADC不能互换剂量。'],
 ['头颈/食管放疗','口咽炎、吞咽痛、体重下降、误吸和脱水。','不能吞咽或气道症状，及早营养/吞咽/疼痛评估。'],
 ['盆腔放疗/手术','腹泻、泌尿刺激、性/生殖及淋巴水肿问题。','持续血便/血尿、梗阻/瘘症状需专科复查。']
 ])+'<p class="small">副反应由实际治疗和患者因素决定，不是每个癌种固定一种副反应。止吐、止泻、便秘药的完整中国产品剂量/配液仍待逐项核对，缺项不自动补成处方。</p>';
 return html;
}
function renderEvidence(){
 const response='<h3 class="section-title">进展、缓解、治愈不是同一个判断</h3>'+simpleTable(['常用词','标准概念（实体瘤RECIST 1.1）'],[
 ['CR · 完全缓解','所有靶病灶消失，病理性淋巴结短径须降至<10 mm；总体CR还要满足非靶病灶等要求，不能只看某个肿块。'],
 ['PR · 部分缓解','靶病灶径线和较治疗前基线至少减少30%；还要看非靶病灶/新病灶。不是肿瘤标志物下降30%。'],
 ['PD · 疾病进展','靶病灶径线和较治疗以来最小值（不是总与基线）增加至少20%，且绝对增加至少5 mm；或明确新病灶、非靶病灶明确进展等。'],
 ['SD · 疾病稳定','不满足PR也不满足PD，并结合非靶/新病灶及时间要求；不缩小不自动等于治疗失败。'],
 ['pCR / cCR','pCR是手术病理定义的完全缓解，依癌种规定范围；cCR是临床完全缓解，依器官/方案定义。两者不能互换，也不等于保证永不复发。'],
 ['临床治愈/长期无病','没有适用于所有癌种的单次数值或“5年一到必然治愈”规则。结合完成根治治疗、复发风险、持续无病随访和该癌种标准讨论。'],
 ['免疫治疗/血液病等例外','免疫可能用iRECIST并需临床稳定性和复查确认；淋巴瘤常用Lugano/Deauville，骨/肝癌及血液病可能有专用标准，不能套通用尺子。']
 ])+`<p class="small">需先选择合格可测量靶病灶、统一检查方法；免疫假性进展不能当成忽视症状或持续恶化的理由。${refLink('recist')}</p>`;
 return response+renderEvidenceLegacy();
}
function renderTools(){return `<p class="panel-intro">成人学习计算辅助。所有输入只在当前页面用于计算，不保存、不上传。结果显示公式和单位，不选择抗癌药、目标AUC、营养输注或阿片方案。</p>
 <section class="clinical-box"><h3>1 · 体表面积与已选剂量换算</h3><p>Mosteller：BSA（m²）=√[身高（cm）×体重（kg）÷3600]。顺铂没有脱离方案的“万能剂量公式”：只有已选方案的mg/m² × BSA。公式不自动处理肾损害、肥胖、腹水、截肢、恶病质或毒性减量。</p><div class="calc-grid"><label>年龄（周岁）<input id="calcAge" type="number" min="18" max="110" inputmode="decimal"></label><label>身高（cm）<input id="calcHeight" type="number" min="100" max="230" inputmode="decimal"></label><label>评估后体重（kg）<input id="calcWeight" type="number" min="20" max="250" step="0.1" inputmode="decimal"></label><label>选定方案剂量（mg/m²；可留空只算BSA）<input id="calcRate" type="number" min="0.001" step="any" inputmode="decimal"></label></div><button data-calculate="bsa">显示公式结果</button><div id="resultBsa" class="calc-result" role="status" aria-live="polite"></div><p class="small">${refLink('bsa')}</p></section>
 <section class="clinical-box"><h3>2 · 卡铂Calvert公式</h3><p>总剂量（mg）=目标AUC × [绝对GFR（mL/min）＋25]。输出是mg，不是mg/m²。不能把化验单的mL/min/1.73m²直接代入；Cockcroft–Gault的CrCl也不等于实测GFR。</p><div class="calc-grid"><label>年龄（周岁）<input id="carboAge" type="number" min="18" max="110" inputmode="numeric"></label><label>医生已选定目标AUC<input id="calcAuc" type="number" min="1" max="7.5" step="0.1" inputmode="decimal"></label><label>肾功能来源<select id="calcGfrMethod"><option value="">请选择</option><option value="measured">实测绝对GFR（mL/min）</option><option value="indexed">医生确认可采用的eGFR（mL/min/1.73m²）</option></select></label><label>GFR/eGFR数值（按上方单位）<input id="calcGfr" type="number" min="1" step="0.1" inputmode="decimal"></label><label>仅去指数化需填BSA（m²）<input id="calcGfrBsa" type="number" min="0.5" max="4" step="0.01" inputmode="decimal"></label></div><label class="check-line"><input id="calcRenalStable" type="checkbox">已由临床人员确认肾功能稳定、方法/体型适用、非透析；数值和单位正确</label><button data-calculate="carbo">计算算术示例</button><div id="resultCarbo" class="calc-result" role="status" aria-live="polite"></div><p class="small">原始公式研究使用实测GFR。去指数化只是单位处理，不保证估算值适合给药。GFR低于15或高于125本工具停止输出，不自动封顶；急性肾损伤、极端体型、低肌肉量/肌酐、透析需人工/药师核对。${refLink('calvert')}</p></section>
 <section class="clinical-box"><h3>3 · 营养需求与经口补充量估算</h3><p>2026营养指南PDF42–43 / 印刷28–29：卧床20–25、活动25–30 kcal/kg/日；蛋白1.0–1.5 g/kg/日；全天总水30–40 mL/kg/日（包含饮水、食物、肠内/静脉及其他输液）。这是一般参考，不能直接当静脉补液医嘱。</p><div class="calc-grid"><label>年龄（周岁）<input id="nutAge" type="number" min="18" max="110" inputmode="numeric"></label><label>评估后的体重/干体重（kg）<input id="nutWeight" type="number" min="20" max="200" step="0.1" inputmode="decimal"></label><label>活动状态<select id="nutActivity"><option value="">请选择</option><option value="bed">卧床</option><option value="active">有日常活动</option></select></label><label>特殊风险<select id="nutRisk"><option value="unknown">尚未评估</option><option value="none">已评估：无下述特殊风险</option><option value="risk">肝/肾/心衰、糖尿病控制不佳、重症、肥胖/消瘦、液体异常、妊娠或再喂养风险等</option></select></label><label>现有每日全部能量（kcal；确为无摄入才填0）<input id="nutIntakeE" type="number" min="0" step="any" inputmode="decimal"></label><label>现有每日全部蛋白（g）<input id="nutIntakeP" type="number" min="0" step="any" inputmode="decimal"></label></div><details><summary>可选：已核对的口服/肠内产品标签（不能用于静脉产品）</summary><p>输入你手中确切配方的每100mL数据。不同品牌/高蛋白/疾病专用制剂可能同体积不同营养；没有产品数据时不猜厂家、不猜“几袋”。</p><div class="calc-grid"><label>产品能量（kcal/100 mL）<input id="nutProductE" type="number" min="1" max="400" step="any" inputmode="decimal"></label><label>产品蛋白（g/100 mL）<input id="nutProductP" type="number" min="0.1" max="30" step="any" inputmode="decimal"></label></div></details><button data-calculate="nutrition">显示需求与差额</button><div id="resultNutrition" class="calc-result" role="status" aria-live="polite"></div><p>本书肾功能不全的蛋白参考有专门限制；透析/重症等另有条件，本工具遇风险停止套用。再喂养高危者先看磷/钾/镁及摄入史，不能第一天直接喂到目标。</p></section>
 <section class="clinical-box"><h3>离子、脂肪和静脉营养：为什么不自动开一袋</h3><p>指南参考饮食脂肪供能20%–30%、碳水50%–65%，但不能把健康饮食比例直接变成肠外营养比例。蛋白/氨基酸约4 kcal/g、静脉葡萄糖常按3.4 kcal/g，脂肪乳能量需用产品标签（20%脂肪乳不能仅按20 g×9计算整瓶总能量）；氮量约=蛋白/6.25，非蛋白热量=总热量−氨基酸热量。</p><p>Na/K/Mg/Ca/磷需求受当前化验、尿量、肾功能、酸碱、丢失和其他液体影响。mEq=mmol×离子价数；K/Na为1，Mg/Ca为2，磷制剂不能用一个通用价数替代其产品标注。补钾不能静推；低磷/低镁要识别再喂养风险。</p><p>全合一/三腔袋还需核对：成分及已有电解质、总容积/渗透压、中心或外周通路、钙磷沉淀、乳剂稳定性、维生素/微量元素、其他输液和配伍。未有本院确切产品及检验/药师审核时，不生成静脉营养混合医嘱。</p></section>
 <section class="clinical-box"><h3>4 · 血象数值分级辅助（CTCAE v5.0）</h3><div class="calc-grid"><label>项目<select id="gradeType"><option value="anc">ANC ×10⁹/L</option><option value="plt">血小板 ×10⁹/L</option><option value="hb">Hb g/L</option></select></label><label>检验结果（以上方单位）<input id="gradeValue" type="number" min="0" step="any" inputmode="decimal"></label><label>本院该项正常下限（同单位）<input id="gradeLln" type="number" min="0" step="any" inputmode="decimal"></label></div><button data-calculate="grade">查看数值分级</button><div id="resultGrade" class="calc-result" role="status" aria-live="polite"></div><p class="small">数值只覆盖计数标准；Hb的4级、输血及临床干预必须人工判断。不自动决定下一次化疗是否可以进行。</p></section>`;}
function calculateTeaching(type){
 const val=id=>$(id).value,fmt=n=>Number(n.toFixed(2)).toLocaleString('zh-CN'),range=a=>a.map(fmt).join('–');let out='',target={bsa:'resultBsa',carbo:'resultCarbo',nutrition:'resultNutrition',grade:'resultGrade'}[type];
 try{
  if(type==='bsa'){adultAge(val('calcAge'));const b=mosteller(val('calcHeight'),val('calcWeight'));out=`BSA = √(${val('calcHeight')} × ${val('calcWeight')} ÷ 3600) = ${b.toFixed(4)} m²。`;if(val('calcRate').trim())out+=`\n按输入的 ${val('calcRate')} mg/m²：${val('calcRate')} × ${b.toFixed(4)} = ${fmt(surfaceDose(val('calcHeight'),val('calcWeight'),val('calcRate')))} mg（按未舍入BSA计算）。没有决定是否给药、减量、取整、分日或配液。`;}
  if(type==='carbo'){adultAge(val('carboAge'));if(!$('calcRenalStable').checked)throw new Error('尚未确认肾功能/方法适用性，停止输出。');let m=val('calcGfrMethod'),g;if(m==='measured')g=boundedNumber(val('calcGfr'),'绝对GFR',15,125);else if(m==='indexed'){g=absoluteGfr(val('calcGfr'),val('calcGfrBsa'));out=`先去指数化：${val('calcGfr')} × ${val('calcGfrBsa')} ÷ 1.73 = ${fmt(g)} mL/min。\n`;}else throw new Error('请选择肾功能来源。');out+=`Calvert算术：${val('calcAuc')} × (${fmt(g)} ＋ 25) = ${fmt(calvertDose(val('calcAuc'),g))} mg。\n这是未临床审核的公式结果，不是卡铂医嘱；未自动封顶GFR或选择AUC，也未处理毒性调整。`;}
  if(type==='nutrition'){const e=nutritionEstimate({age:val('nutAge'),weight:val('nutWeight'),activity:val('nutActivity'),risk:val('nutRisk'),intakeEnergy:val('nutIntakeE'),intakeProtein:val('nutIntakeP')});out=`一般总能量参考：${range(e.energy)} kcal/日；总蛋白：${range(e.protein)} g/日。\n扣除输入的全部现有摄入后：能量差额 ${range(e.energyGap)} kcal/日，蛋白差额 ${range(e.proteinGap)} g/日。\n总水参考：${range(e.water)} mL/日（所有来源合计；不是需要另补这么多静脉液体）。`;if(val('nutProductE').trim()||val('nutProductP').trim()){const v=oralProductVolumes(e,val('nutProductE'),val('nutProductP'));out+=`\n按你填写的经口/肠内产品：只按能量差额换算为 ${range(v.energyMl)} mL/日；只按蛋白差额换算为 ${range(v.proteinMl)} mL/日。两者是独立核查量，不能相加；若不一致需调整膳食/产品并核查过量。未选择给药速度、途径或完整日配方。`;}out+='\n本结果是目标估算，不是第一天起始喂养量，也不生成静脉营养或电解质医嘱。';}
  if(type==='grade'){const t=val('gradeType'),g=labGrade(t,val('gradeValue'),val('gradeLln'));out=g?`按计数部分为${g}级。`:'数值未达到该项降低分级。';if(t==='hb')out+=' Hb有症状/需输血时分级可能更高；危及生命为4级，不能凭数字排除。';out+='\n发热、活动性出血、气促/胸痛或循环异常需及时临床评估，不能仅按数字分级等待。';}
  $(target).classList.remove('calc-error');
 }catch(e){out=e.message;$(target).classList.add('calc-error');}
 $(target).textContent=out;
}
function invalidateTeaching(event){
 if(view!=='tools')return;
 const box=event.target.closest('.clinical-box');
 if(box)for(const result of box.querySelectorAll('.calc-result')){
  if(result.textContent){result.textContent='输入已更改，旧结果已清除。请重新计算。';result.classList.remove('calc-error');}
 }
}
