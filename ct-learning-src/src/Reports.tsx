import {useState} from 'react';
import './basics.css';
type Line = {label:string;example:string;translation:string;check:string};
type Report = {name:string;scope:string;lines:Line[];review:string;question:string;answer:string;source:string;sourceName:string};
const reports:Report[]=[
 {
  name:'肺部｜肺结节合并淋巴结',scope:'从肺窗认病灶，到纵隔窗别把短径直接当转移',
  lines:[
   {label:'检查技术',example:'胸部薄层 CT 平扫；肺窗及纵隔窗重建。',translation:'肺窗和纵隔窗来自同一次扫描的不同显示；本次未注射静脉对比剂。',check:'薄层是否覆盖全肺？是否足以看清肺门软组织或血管？'},
   {label:'对照片',example:'对照 3 个月前同部位薄层 CT。',translation:'判断真正新发或长大前，先确认同一灶及是否能比。',check:'是不是同样的层厚、重建条件和相近吸气程度？对照的是原图还是报告？'},
   {label:'肺内所见',example:'右肺上叶见约 9 mm 部分实性结节，实性成分约 3 mm，较前未见明确增大。',translation:'肺窗上一部分像薄雾，另一部分更致密；9 mm 是总体量级，3 mm 指内部实性成分，不是两个病灶。',check:'下次两部分均需复核；小差值不等于生长，未增大也不等于良性。'},
   {label:'淋巴结与胸膜',example:'纵隔有短径约 11 mm 淋巴结，形态尚规则；未见胸腔积液。',translation:'短径是与长径相垂直的测量，提示这个结值得结合背景看，不是已证实转移；无积液也不排除胸膜病灶。',check:'位置、分布、有无坏死或较前变化？感染背景、肿瘤史如何？'},
   {label:'印象',example:'右上叶部分实性结节，性质待定；结合薄层原图与既往检查，按临床风险确定随访或进一步评估。',translation:'已发现结节，但尚未确定病因。下一步由是否筛查、肿瘤史、危险因素及动态决定。',check:'人群是否符合偶发结节指南？已知肿瘤、免疫受损或筛查场景不能机械套用同一随访规则。'},
  ],
  review:'一句话汇报：右上叶约 9 mm 部分实性结节（实性约 3 mm），与上一次薄层 CT 比未见明确增大，性质待定；纵隔有短径约 11 mm 淋巴结，转移未证实。',
  question:'如果结节三个月没有长大，可以说它是良性吗？',
  answer:'不能。报告只说明观察区间内没有明确变大；部分亚实性病灶变化缓慢，吸气、层厚和实性成分也会影响看法。要结合实际适用的风险分层和专科判断。',
  source:'https://pubs.rsna.org/doi/10.1148/radiol.2017161659',sourceName:'Fleischner Society 偶发肺结节指南'
 },
 {
  name:'消化道｜肠壁增厚与肠腔狭窄',scope:'在检查限制内辨别局部线索，不根据厚度单独分期',
  lines:[
   {label:'检查技术',example:'腹盆部增强 CT 门静脉期；乙状结肠部分肠段充盈欠佳。',translation:'本次是增强检查，但该段肠腔张开不充分。折叠或收缩时肠壁可能显得偏厚，单测厚度不可靠。',check:'是否有连续层面和冠状位重建可证实？是否存在运动伪影？'},
   {label:'原发部位线索',example:'乙状结肠见短段偏心性壁增厚并腔狭窄，周围脂肪间隙略模糊。',translation:'肠壁一侧比对侧厚，肠腔变窄。局部脂肪间隙模糊既可见炎性反应，也可见肿瘤累及，不能光凭这一句定 T 分期。',check:'局部病变有没有持续在相邻层面出现？上游肠管扩张或明确移行点？'},
   {label:'区域和远处',example:'近旁可见数枚小淋巴结；扫描范围内未见明确肝占位或腹膜结节。',translation:'可见小淋巴结不等于转移，也不能因结节小排除。阴性所见限于本次覆盖区和图像条件。',check:'胸部是否另行检查？有无需要专门成像进一步鉴别的肝灶？'},
   {label:'印象',example:'乙状结肠局灶异常，肿瘤性病变需排除；结合临床，必要时行内镜和组织学评估。',translation:'分期与确诊分开；内镜可以看黏膜并取材，CT 侧重整体范围及并发症。',check:'存在持续呕吐、进行性腹胀、停止排气排便或腹膜刺激征时，先紧急评估梗阻、缺血或穿孔，不直接照搬常规内镜计划。'},
  ],
  review:'一句话汇报：乙状结肠局灶偏心增厚并狭窄，肠腔充盈欠佳，肿瘤待排；本次腹盆部未见明确肝或腹膜转移灶，需结合症状、内镜病理及完整分期。',
  question:'可以将「脂肪间隙略模糊」直接判为肿瘤外侵吗？',
  answer:'不能。炎性反应、术后改变和肿瘤均可能出现类似征象。要结合整体、影像原图和临床资料，再决定表述确定度。',
  source:'https://www.radiologyinfo.org/en/info/article-abdo-pelvic-ct-report',sourceName:'ACR/RSNA 腹盆 CT 报告读法'
 },
 {
  name:'肝脏｜低密度灶与增强时相',scope:'先核对危险背景和采集时相，再谈肝占位定性',
  lines:[
   {label:'检查技术',example:'腹部增强 CT 仅门静脉期；无平扫及动脉期序列。',translation:'这是一个采集时相，不是规范肝脏多期检查。前一时相不在，就无从证明动脉期增强或后续洗脱。',check:'是否需要适宜的多期 CT 或 MRI，由肿瘤史、肝癌危险因素、病灶风险决定。'},
   {label:'肝脏所见',example:'肝第 Ⅵ 段见约 12 mm 低密度灶，体积较小，单期定性受限。',translation:'肝段标的是位置，低密度是与旁边肝实质比较。并非指某一个肿瘤类型；囊肿也可低密度。',check:'调全前片，同一病灶位置、边界、可见范围可比吗？前片是否另有动脉期？'},
   {label:'相关所见',example:'本期未见明确门静脉内充盈缺损；肝内未见其他明确局灶异常。',translation:'先报告看到的结果，不扩大为「全身排除转移」；本期报告也不等于此后无需追踪。',check:'基础肝病、乙肝及肝硬化风险是什么？是否有结直肠癌等肝转移风险背景？'},
   {label:'印象',example:'肝第 Ⅵ 段小低密度灶，性质未定；建议结合已有影像和临床风险进一步鉴别。',translation:'如果按肝癌高危人群的规范多期检查评估，需看非环状动脉期高强化、非周边洗脱、包膜及大小等。只有单一期不能套 LI-RADS 诊断。',check:'区别结直肠癌肝转移评估与肝癌高危人群定性，不能把肝癌分类普遍应用到所有患者。'},
  ],
  review:'一句话汇报：肝第 Ⅵ 段约 12 mm 小低密度灶，仅门静脉期不能定性；需要原片、原发肿瘤和肝病背景，决定是否进行肝专门成像。',
  question:'门静脉期看到病灶比肝脏暗，就是「洗脱」吗？',
  answer:'不是。洗脱是病灶相对背景肝从较早到较晚时相的变化，不能仅靠晚一期低密度判断。若没有可比相，报告应写清限制。',
  source:'https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Reporting-and-Data-Systems/LI-RADS',sourceName:'ACR LI-RADS 适用范围与多期诊断框架'
 },
];
export default function Reports(){
 const [selected,setSelected]=useState(0);
 const r=reports[selected];
 return <section className="lesson cb-lesson cb-report">
  <header><p className="cb-kicker">练习｜报告拆解</p><h2>把报告读成可以汇报的判断</h2><p>先读印象，再回到所见找依据；最后检查扫描方案、对照片和用词的确定程度。</p></header>
  <div className="cb-report-list">
   {[
    ['检查资料','什么时候、因为什么做？扫描哪里、是否增强、哪一期、有哪些显示或扫描限制？'],
    ['对照资料','和哪次原始影像比较？不同层厚或时相是否影响病灶显现？没有旧片不能保证「此前不存在」。'],
    ['影像所见','按照位置→尺寸→形态→密度/强化→与邻近关系→较前变化复述。'],
    ['影像印象','区分「不支持」「考虑」「不能排除」与「已证实」。找后续建议和它的适用条件。'],
   ].map(([n,t],i)=><article className="cb-card" style={{display:'block',margin:0}} key={n}><h3>{i+1}｜{n}</h3><p>{t}</p></article>)}
  </div>
  <aside className="notice"><strong>以下为虚构教学例句：</strong>没有真实患者、医院检查编号或个人信息；数值只用于练习阅读，不能用于你自己的诊疗和随访计划。</aside>
  <div className="cb-switch" role="group" aria-label="选择教学报告类型">{reports.map((o,i)=><button type="button" className="btn" key={o.name} aria-pressed={i===selected} onClick={()=>setSelected(i)}>{o.name}</button>)}</div>
  <section key={r.name} aria-label={r.name}>
   <h3>{r.name}</h3><p>{r.scope}</p>
   {r.lines.map(l=><details key={l.label}><summary>{l.label}｜展开逐句解读</summary><p className="cb-example"><q>{l.example}</q></p><p><strong>怎样翻译：</strong>{l.translation}</p><p><strong>核对问题：</strong>{l.check}</p></details>)}
   <blockquote>{r.review}</blockquote>
   <details><summary>自测：{r.question}</summary><p>{r.answer}</p></details>
   <p className="cb-sources">此例阅读参考：<a href={r.source} target="_blank" rel="noreferrer">{r.sourceName}</a></p>
  </section>
  <article><h3>三句常见表达，别读过头</h3><ul><li><strong>「未见明确转移」：</strong>只说明本次检查、覆盖范围和技术条件下未见可明确判定的病灶。</li><li><strong>「较前大」：</strong>只是影像比较句。正式疗效评价要看可比性、靶病灶、非靶病灶和是否有明确新病灶，不能只看某一处变化。</li><li><strong>「建议进一步检查」：</strong>问清为了确认性质、补充分期还是回答并发症，避免把建议误当已确诊。</li></ul></article>
  <p className="cb-sources">结构与术语：<a href="https://www.radiologyinfo.org/en/info/all-about-your-radiology-report" target="_blank" rel="noreferrer">ACR/RSNA 报告阅读指南</a> · <a href="https://recist.eortc.org/recist-1-1/" target="_blank" rel="noreferrer">RECIST 工作组原则</a></p>
 </section>
}
