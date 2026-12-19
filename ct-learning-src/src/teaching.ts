import type {Case,Difficulty} from './dataModel';
import {anomalyLoc} from './schematic';
import normal from './data/normal.json';
import cancers from './data/cancers.json';
import abnormal from './data/abnormal.json';
export const normalCases=normal as Case[];
const priority=[['lung','肺癌','胸部'],['esophagus','食管癌','胸部'],['gastric','胃癌','腹部'],['crc','结直肠癌','腹部'],['liver','肝癌','腹部']];
const future=[['pancreas','胰腺癌','腹部'],['bile','胆管癌','腹部'],['breast','乳腺癌','胸部'],['ovary','卵巢癌','盆腔'],['lymphoma','淋巴瘤','腹部'],['kidney','肾癌','腹部'],['prostate','前列腺癌','盆腔']];
function vacant(id:string,title:string,region:string):Case{return {id,title,region,kind:'pending',summary:'真实病例待补：没有可核实的开放影像和标注依据前，不以示意、合成图或未经核实的病例填充。',slides:[]};}
const supplied=cancers as Case[];
export const cancerCases=[...supplied,...[...priority,...future].filter(([,name])=>!supplied.some(c=>c.title.includes(name)||(name==='肝癌'&&c.title.includes('肝细胞癌')))).map(x=>vacant(x[0],x[1],x[2]))];
const patterns=[
 ['nodule','肺结节','胸部','先辨实性、部分实性和纯磨玻璃，连续追踪以排除血管横断面。'],
 ['ggo','磨玻璃影','胸部','仅有密度增加并不能决定良恶性；注意仍可辨认血管和支气管。'],
 ['mass','肺部肿块','胸部','先描述位置、最大径、边缘和阻塞征象，单凭影像不能替代病理。'],
 ['collapse','肺不张','胸部','重点不是“白不白”，而是容积是否变小、叶间裂或纵隔是否移位。'],
 ['node','淋巴结肿大','胸部','短轴是记录方法而非病理结论；分布、形态和随访同样重要。'],
 ['pleural','胸腔积液','胸部','沿重力依赖区分布；仅凭积液不能诊断恶性或确定分期。'],
 ['ascites','腹腔积液','腹部','在肝周、脾周及盆腔低位找液体；结合病因与其他腹膜征象。'],
 ['obstruction','消化道梗阻','腹部','追踪扩张段到移行点，结合远端状态、肠壁与血供征象。'],
 ['liver-meta','肝转移','腹部','对比相位、原发肿瘤与既往，囊肿和血管瘤都可进入鉴别。'],
 ['bone-meta','骨转移','骨骼','骨窗观察骨质与皮质，恶性疼痛伴无力或括约肌异常须警惕脊髓压迫。'],
 ['peritoneal','腹膜转移','腹部','在网膜、腹膜反折与盆腔寻找结节和浸润，并记住腹水不特异。'],
 ['pneumothorax','气胸','胸部','胸膜线外的无纹理气体是观察重点；呼吸或循环不稳须急评。']
] as const;
export const allAbnormal=(abnormal as Case[]);
const patternCases=patterns.filter(([,title])=>!allAbnormal.some(c=>c.kind==='real'&&c.title.includes(title))).map(([id,title,region,summary]):Case=>({
 id:'diagram-'+id,title,region,kind:'schematic',summary,
 slides:[{src:'',alt:title+'示意',label:title+'示意',markers:anomalyLoc[id]?[anomalyLoc[id]]:[]}],
 group:id==='pneumothorax'?'complication':'abnormal',
 question:{prompt:'这张示意图最适合用来练习什么？',choices:['仅凭示意图做临床诊断','描述征象，再结合真实连续切片、临床和必要检查','只看箭头，不看其他结构'],answer:1,why:summary},
}));
export const abnormalCases=[...allAbnormal.filter(c=>c.group!=='complication'),...patternCases.filter(c=>c.group!=='complication')];
export const complicationCases=[...allAbnormal.filter(c=>c.group==='complication'),...patternCases.filter(c=>c.group==='complication'),...abnormalCases.filter(c=>/梗阻|积液|不张|骨转移/.test(c.title))];
export const allCases=[...new Map([...normalCases,...cancerCases,...abnormalCases,...complicationCases].map(c=>[c.id,c])).values()];
const chest=normalCases.find(c=>c.region==='胸部'&&c.kind==='real');
export const featured=chest||normalCases.find(c=>c.kind==='real')||cancerCases.find(c=>c.kind==='real')||abnormalCases.find(c=>c.kind==='real')||abnormalCases[0];
export const levelNames:Record<Difficulty,string>={beginner:'初级 · 正常解剖',intermediate:'中级 · 征象定位',advanced:'高级 · 综合阅读'};
export const advancedScenario:Case={
 id:'advanced-protocol',title:'治疗后影像复核：不要只看一帧',region:'胸部',kind:'schematic',difficulty:'advanced',
 summary:'虚构教学情境：胸部系统治疗后复查，旧资料只提供一张截图；本次肺窗见不典型阴影。以下三幅均为独立示意，不代表患者连续序列、真实像素或治疗前后。',
 slides:['上肺检查思路','病灶层面检查思路','相邻层面检查思路'].map((label,i)=>({src:'',label,alt:label})),
 question:{prompt:'看完三张示意后，要做可靠的疗效对比，首先应补齐什么？',choices:['把不同窗位的两张截图直接量最大径','原始可比序列、基线与最低值，以及其他靶/非靶和新病灶资料','只按本次最大阴影为进展'],answer:1,why:'疗效是患者层面的纵向评估，需要可比较的扫描参数、靶病灶径和、非靶病灶与新病灶。术后改变、感染、治疗毒性均可能干扰。'}
};
export function questionsFor(level:Difficulty){
 if(level==='beginner')return normalCases.filter(c=>c.question&&c.slides.length>0);
 if(level==='intermediate')return [...cancerCases,...abnormalCases].filter(c=>c.question&&c.slides.length>0);
 return [advancedScenario,...cancerCases.filter(c=>c.question&&c.slides.length>1&&c.kind==='real')];
}
