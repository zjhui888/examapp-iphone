import {useState,type ReactNode} from 'react';
import './basics.css';

const blue='#1a6aaf', aqua='#8bd5ed', ink='#102c46', mute='#486582';
function Plate({label,children}:{label:string;children:ReactNode}){
 return <figure className="cb-plate"><svg viewBox="0 0 360 190" role="img" aria-label={label}><title>{label}</title><rect x="1" y="1" width="358" height="188" rx="13" fill="#eef6fa" stroke="#d3e3ed"/>{children}</svg><figcaption>原理示意 · 非真实 CT、非测量数据</figcaption></figure>;
}
function Txt({x,y,children,small=false,fill=ink}:{x:number;y:number;children:ReactNode;small?:boolean;fill?:string}){
 return <text x={x} y={y} fontSize={small?12:14} fontWeight={small?500:650} fill={fill} textAnchor="middle">{children}</text>;
}
function Panel({title,summary,body,draw}:{title:string;summary:string;body:ReactNode;draw:ReactNode}){
 return <article className="cb-card"><div><h3>{title}</h3><p className="cb-summary">{summary}</p>{body}</div>{draw}</article>
}
function SectionImage({x=98,y=72,variant=0}:{x?:number;y?:number;variant?:number}){
 const body=['#9caaba','#808b97','#5e6670'][variant],lung=['#34495c','#152633','#242b33'][variant],bone=['#eaf1f8','#f1f6ff','#feffff'][variant];
 return <g transform={'translate('+x+','+y+')'}>
 <ellipse rx="61" ry="42" fill={body} stroke="#53687a" strokeWidth="2"/>
 <path d="M-7 -21C-31 -36 -54 -12 -49 11S-22 31 -12 22C-10 14 -8 -8 -7 -21Z" fill={lung}/>
 <path d="M10 -21C31 -36 55 -12 48 11S23 31 13 22C10 14 9 -8 10 -21Z" fill={lung}/>
 <path d="M-24 -4l-15 11l18 3m39 -8l12 12m-10 -5l19 -6" stroke={variant===0?'#8aa7b9':'#435561'} strokeWidth="2" fill="none"/>
 <ellipse cy="29" rx="12" ry="6" fill={bone} stroke="#697b8b"/>
 <circle cx="-33" cy="-13" r="5" fill={variant===0?aqua:'#7897a8'} stroke="#244e72"/>
 {variant===2&&<path d="M-58 4Q-55 24 -46 29M52 25Q58 17 59 5M-28 34Q0 45 28 34" fill="none" stroke={bone} strokeWidth="3"/>}
 </g>;
}
const windowInfo=[
 ['肺窗','范围宽，重点看含气的肺、支气管和肺结节。磨玻璃影中的血管或支气管仍可见；先不要从灰白色就推断恶性。'],
 ['纵隔窗','是胸部常用的软组织显示窗，重点看纵隔血管、淋巴结、胸壁及积液。不能只用它排除肺内浅淡病灶。'],
 ['软组织窗','是按软组织观察需求选择显示范围的一类设置，用于腹部、盆腔、胸壁等。不同设备和协议的具体数字不尽相同。'],
 ['骨窗','重点看皮质连续性、骨结构及硬化或破坏。早期骨髓病变可不明显，不能靠正常骨窗一票否决。'],
];
const phases=[
 ['平扫',false,'基础密度；帮助识别钙化、脂肪、部分出血，并在需评估强化时提供参照。'],
 ['动脉期',true,'动脉先亮；高血供病灶可能此期最显眼。'],
 ['门静脉期',false,'门静脉和肝实质增强较充分；不少肝转移灶此期对比更清楚，但并非全部。'],
 ['延迟期',false,'依协议选用，观察延迟强化、相对减退、包膜样强化等表现。'],
] as const;
export default function Basics(){
 const [window,setWindow]=useState(0);
 const [phase,setPhase]=useState(0);
 return <section className="lesson cb-lesson">
 <header><p className="cb-kicker">第一步｜CT 基础</p><h2>先学会在 CT 上找方向</h2><p>从认清切面和灰度，到打开正确的窗、找到可对比的序列。每幅图都是手绘抽象示意，不是病人图像。</p></header>
 <Panel title="01｜CT 怎样得到一张「切片」" summary="X 线从不同角度经过身体，计算机根据衰减差异重建横截面。" body={<p>先把一张 CT 当作身体某个高度的一片，再想像上、下相邻切片怎样连接。在一层看到的圆点可能是结节，也可能是斜切的血管；滚动看连续性。</p>} draw={<Plate label="X线源和探测器环绕身体，再从多个投影重建连续切片"><circle cx="86" cy="90" r="49" stroke={blue} strokeWidth="4" fill="none" strokeDasharray="7 4"/><ellipse cx="86" cy="90" rx="26" ry="34" fill="#b5ccda"/><path d="M86 41L51 125H121Z" fill={aqua} opacity=".6"/><circle cx="86" cy="41" r="7" fill={blue}/><path d="M53 122Q86 151 120 122" stroke={blue} strokeWidth="4" fill="none"/><Txt x={86} y={155} small>X 线源与探测器</Txt><path d="M151 92h51l-10 -7m10 7l-10 7" fill="none" stroke={blue} strokeWidth="2"/>{[0,1,2].map(i=><ellipse key={i} cx={274} cy={62+23*i} rx={50} ry={17} fill={i===1?aqua:'#b9c9d6'} stroke={ink} strokeWidth="1.4"/>)}<Txt x={274} y={138} small>重建为连续切片</Txt></Plate>}/>
 <Panel title="02｜轴位、冠状位、矢状位" summary="轴位是横切，冠状位像正面对着人，矢状位像从侧面看人。" body={<ul><li><strong>轴位：</strong>常规放射显示如从足端往头看，屏幕左侧通常是患者右侧；仰卧时前方在上。必须看 R/L、A/P 标记确认，不能只凭习惯。</li><li><strong>冠状位：</strong>有利于看上下范围和左右对称；<strong>矢状位：</strong>有利于看脊柱和前后关系。</li><li>病灶描述用患者的侧别；若不确定，看方向标和相邻解剖，不靠截图猜。</li></ul>} draw={<Plate label="轴位横切、冠状位正面、矢状位侧面的切面示意"><SectionImage x={65} y={86}/><Txt x={17} y={83} small>R</Txt><Txt x={112} y={83} small>L</Txt><Txt x={65} y={38} small>A</Txt><Txt x={65} y={139} small>P</Txt><path d="M164 63q16 -16 32 0l4 62h-40z" fill="#adc4d5"/><circle cx="180" cy="43" r="12" fill="#adc4d5"/><path d="M150 93h60" stroke={blue} strokeDasharray="4 3" strokeWidth="3"/><path d="M290 57q-15 -7 -23 2q-10 13 -7 21l8 12l-5 33h46l-4 -40z" fill="#adc4d5"/><circle cx="285" cy="43" r="12" fill="#adc4d5"/><path d="M278 55v70" stroke={blue} strokeDasharray="4 3" strokeWidth="3"/><Txt x={65} y={165}>轴位</Txt><Txt x={180} y={165}>冠状位</Txt><Txt x={285} y={165}>矢状位</Txt></Plate>}/>
 <Panel title="03｜密度与 HU：灰度是相对的" summary="HU 反映对 X 线的衰减，不是细胞良恶性的数值，也不是拍片曝光的明暗。" body={<ul><li><strong>定标参照：</strong>空气约 −1000 HU，水约 0 HU；脂肪一般比水低，软组织变化较大，致密骨和大块钙化常较高。</li><li>读「低密度」先问<strong>比什么低</strong>。肝低密度指比周围肝实质低，并不能单凭它诊断囊肿、转移或肝癌。</li><li>层厚、部分容积、金属伪影与增强时相都会改变测值或观感，不能从普通截图准确测 HU。</li></ul>} draw={<Plate label="灰度阶梯从空气、脂肪、水、软组织到致密骨，标注空气约负一千、水约零 HU"><Txt x={180} y={36}>相同显示窗下的相对灰度</Txt>{['空气','脂肪','水','软组织','致密骨'].map((t,i)=><g key={t}><rect x={26+i*65} y="53" width="48" height="67" rx="5" stroke="#6a8298" fill={['#182b3d','#526473','#808c96','#a2aeb8','#f5f9ff'][i]}/><Txt x={50+i*65} y={143} small>{t}</Txt>{(i===0||i===2)&&<Txt x={50+i*65} y={161} small fill={mute}>{i===0?'≈ −1000':'≈ 0 HU'}</Txt>}</g>)}</Plate>}/>
 <Panel title="04｜窗宽、窗位：同一张片可以换重点" summary="窗位决定显示的中心；窗宽决定铺开的 HU 范围。调窗不改变原 CT 数据。" body={<><div className="cb-switch" role="group" aria-label="窗栏切换">{windowInfo.map(([w],i)=><button key={w} type="button" className="btn" aria-pressed={i===window} onClick={()=>setWindow(i)}>{w}</button>)}</div><p aria-live="polite"><strong>{windowInfo[window][0]}：</strong>{windowInfo[window][1]}</p><p>范围较宽可容纳更大的密度差；较窄的范围会强调相近密度的差异，窗外仍可能看成黑或白。</p></>} draw={<Plate label={`同一横断切片用${windowInfo[window][0]}显示`}><SectionImage x={180} y={85} variant={window===3?2:Math.min(window,1)}/><Txt x={180} y={150}>{windowInfo[window][0]}</Txt></Plate>}/>
 <Panel title="05｜平扫与增强：不要把「亮」当成「强化」" summary="真正的强化是用对比剂后相对于参考的变化；某区域单独看起来白并不能证明强化。" body={<><div className="cb-switch" role="group" aria-label="CT 对比时相">{phases.map(([n],i)=><button key={n} className="btn" type="button" aria-pressed={phase===i} onClick={()=>setPhase(i)}>{n}</button>)}</div><p aria-live="polite"><strong>{phases[phase][0]}：</strong>{phases[phase][2]}</p><p>时相是相对于静脉注射对比剂的采集阶段，不是固定参数表。比较同一病灶时，先确认序列、部位、层厚及是否用了同类协议。</p></>} draw={<Plate label={`肝脏增强时相：正在示意${phases[phase][0]}`}><path d="M66 74Q153 30 289 63Q309 94 273 130Q235 153 200 141Q152 148 123 121L79 114Z" fill={['#657f92','#7a8ca0','#a7b1bc','#90a2b2'][phase]} stroke={ink} strokeWidth="2"/><path d="M192 132l8 -41l51 -15m-51 15l-31 -24" stroke={phase===2?'#e4f6ff':'#466278'} strokeLinecap="round" strokeWidth="9" fill="none"/><path d="M181 140l7 -50l-53 -3" stroke={phases[phase][1]?'#f0ffff':'#456378'} strokeLinecap="round" strokeWidth="5" fill="none"/><circle cx="105" cy="92" r="12" fill={phase===1?'#e6f3f8':'#577082'} stroke={ink} strokeWidth="1.2"/><Txt x={180} y={168}>{phases[phase][0]} · 示意不同血供</Txt></Plate>}/>
 <Panel title="06｜层厚、伪影与测量误差" summary="看见变化前，先比较是不是同一层、同一个结构、可比的序列。" body={<ul><li>粗层面可能把小病灶与周围组织混在一个体素里（部分容积），让边界和密度变得不清楚。</li><li>呼吸、搏动、金属或没有充分充盈的肠腔也可能制造误判。仅差 1–2 mm 不宜脱离层厚、形态和总体变化判断进展。</li><li>连续影像中按能清楚复现的同一方向和规则测量；不要用网页 PNG 或手绘图当诊断尺寸。</li></ul>} draw={<Plate label="同一小结节在粗层与细层中可见程度不同"><Txt x={91} y={37}>粗层：混合在一起</Txt><Txt x={265} y={37}>细层：更易看清边界</Txt><rect x={27} y={57} width={128} height={89} rx="6" fill="#526c81"/><circle cx={92} cy={100} r={12} fill="#91a9b8" opacity=".6"/><rect x={27} y={77} width={128} height={47} fill="#a0cfe9" opacity=".22"/><path d="M27 77h128m-128 47h128" stroke={aqua} strokeDasharray="4 3"/><rect x={201} y={57} width={128} height={89} rx="6" fill="#526c81"/><circle cx={266} cy={100} r={12} fill="#deeff9"/><path d="M201 68h128m-128 16h128m-128 16h128m-128 16h128m-128 16h128" stroke={aqua} strokeDasharray="4 3"/></Plate>}/>
 <Panel title="07｜肿瘤查房的固定扫片顺序" summary="有据地描述和比较，最后才说倾向；临床分期不能只从单张截图得出。" body={<ol><li><strong>看人和检查：</strong>日期、部位、症状、是否增强及治疗节点。</li><li><strong>按固定路径扫：</strong>先原发部位，再沿近邻淋巴结附近，随后核对常见远处部位；对每一处看连续切片和合适窗。</li><li><strong>把不确定写出来：</strong>注明轻重缓急、哪些病因还要鉴别、检查覆盖范围及与旧片可比性。</li></ol>} draw={<Plate label="对照前片，按原发灶、淋巴结、远处病灶顺序扫片"><Txt x={180} y={35}>先核对检查、时相与旧片</Txt>{['原发灶','区域淋巴结','远处病灶'].map((t,i)=><g key={t}><rect x={15+i*117} y="73" width="100" height="51" rx="8" fill={i===0?'#b9dfef':'#d0e5f0'} stroke={blue}/><Txt x={65+i*117} y={103} small>{t}</Txt>{i<2&&<path d={`M${117+i*117} 98h11l-5 -4m5 4l-5 4`} fill="none" stroke={blue} strokeWidth="1.5"/>}</g>)}<Txt x={180} y={155} small>最后核对未扫描部位与需要追踪的异常</Txt></Plate>}/>
 <aside className="notice"><strong>认识 CT 边界：</strong>阴性结果不排除微小病变或未覆盖部位；看起来像肿瘤也可能是感染、炎症、治疗后变化或其他良性情况。由专科结合病史、原始影像、病理及其他检查决定。</aside>
 <p className="cb-sources">参考：<a href="https://www.fda.gov/radiation-emitting-products/medical-x-ray-imaging/what-computed-tomography" target="_blank" rel="noreferrer">FDA CT 成像原理</a> · <a href="https://dicom.nema.org/medical/dicom/current/output/chtml/part03/sect_C.11.2.html" target="_blank" rel="noreferrer">DICOM 窗宽窗位标准</a> · <a href="https://www.acr.org/Clinical-Resources/Clinical-Tools-and-Reference/Reporting-and-Data-Systems/LI-RADS" target="_blank" rel="noreferrer">ACR 肝脏影像规范</a></p>
 </section>
}
