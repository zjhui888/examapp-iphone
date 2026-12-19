import {Component,lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react';
import type {ReactNode,MouseEvent} from 'react';
import {asset,includesTerms,loadRecords,pointInMarker} from './dataModel';
import type {Case,Difficulty,Marker,Records,Source} from './dataModel';
import {allCases,normalCases,cancerCases,abnormalCases,complicationCases,featured,levelNames,questionsFor} from './teaching';
import {Schematic} from './schematic';
import Basics from './Basics';
import Reports from './Reports';
import ResponseLab from './ResponseLab';

const LocalViewer=lazy(()=>import('./LocalViewer'));
const routes=[
 ['home','首页','总览 · 学习路径','⌂'],
 ['basics','CT零基础入门','断面 · HU · 窗位 · 增强','▤'],
 ['normal','正常CT解剖图谱','胸部 · 腹部 · 盆腔 · 颅脑 · 骨骼','⊞'],
 ['cancers','分癌种CT图谱','五个优先癌种 · 七个预留栏目','◉'],
 ['abnormal','常见异常影像识别','肺结节 · 磨玻璃 · 积液 · 肝骨转移','⌕'],
 ['complications','肿瘤并发症图谱','梗阻 · 不张 · 积液 · 急症识别','△'],
 ['reports','CT报告解读','结构化描述 · 逐句翻译','▱'],
 ['response','肿瘤疗效评价','RECIST 1.1 · iRECIST · 径和计算','⊕'],
 ['practice','模拟阅片训练','初级 · 中级 · 高级','◎'],
 ['local','本地CT阅片器','DICOM · 窗宽窗位 · 双屏对照','▣'],
 ['notes','我的笔记与错题','收藏 · 错题 · 学习进度','◇'],
 ['sources','参考资料与免责声明','图像来源 · 许可 · 安全限制','ⓘ'],
] as const;
type Route=typeof routes[number][0];
type Point={x:number,y:number;slice:number};
const STORAGE='ct-learning-v1';
const kindText={real:'真实 CT',schematic:'教学示意',pending:'真实病例待补'};
function hashState():{route:Route;item:string}{
 try{const [a,b]=location.hash.slice(1).split('/');return {route:(routes.some(x=>x[0]===a)?a:'home') as Route,item:b?decodeURIComponent(b):''};}
 catch{return {route:'home',item:''};}
}
function modeFor(c:Case):Route{
 if(normalCases.some(x=>x.id===c.id))return 'normal';
 if(cancerCases.some(x=>x.id===c.id))return 'cancers';
 return c.group==='complication'?'complications':'abnormal';
}
function SourceLine({source,compact=false}:{source?:Source;compact?:boolean}){
 if(!source)return null;
 return <div className={compact?'source-small':'source-card'}>
   <span>图像来源</span> <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
   {source.author&&<span> · {source.author}</span>}<span> · </span>{source.licenseUrl?<a href={source.licenseUrl} target="_blank" rel="noreferrer">{source.license}</a>:<span>{source.license}</span>}
   {!compact&&source.annotation&&<p>标注或处理：{source.annotation}</p>}
 </div>
}
function badge(k:Case['kind']){return <span className={'badge '+k}>{kindText[k]}</span>;}
function variantFor(c:Case,index:number){
 if(c.id==='advanced-protocol')return ['normal','ggo','collapse'][index%3];
 const s=c.id.replace(/^diagram-/,'');
 return c.kind==='schematic'?s:'normal';
}
function MedicalViewer({c,hidden=false,onPoint,point,enableMarkers=true}:{c:Case;hidden?:boolean;onPoint?:(p:Point)=>void;point?:Point|null;enableMarkers?:boolean}){
 const [slice,setSlice]=useState(0), [annotations,setAnnotations]=useState(true), [selected,setSelected]=useState<Marker|null>(null);
 const [enlarge,setEnlarge]=useState(false), [failed,setFailed]=useState(false);
 const slide=c.slides[slice]||c.slides[0];
 const markers=slide?.markers||[];
 const show=annotations&&!hidden&&enableMarkers;
 useEffect(()=>{setSlice(0);setSelected(null);setFailed(false);setEnlarge(false);},[c.id]);
 useEffect(()=>{setSelected(null);setFailed(false);},[slice]);
 function move(i:number){setSlice(v=>Math.max(0,Math.min(c.slides.length-1,v+i)));}
 function chooseLocation(e:MouseEvent<HTMLDivElement>){
  if(!onPoint||!slide)return;
  const {left,top,width,height}=e.currentTarget.getBoundingClientRect();
  if(width&&height)onPoint({x:(e.clientX-left)/width*100,y:(e.clientY-top)/height*100,slice});
 }
 return <div className={'viewer-card'+(enlarge?' enlarged':'')} data-testid="teaching-viewer">
  <div className="viewer-top"><div className="viewer-top-title"><span className="status-dot"/>{hidden?'模拟阅片 · 先观察再作答':c.title}</div>
   <div className="viewer-tools">{!hidden&&badge(c.kind)}<button className="viewer-btn" type="button" onClick={()=>setEnlarge(x=>!x)} aria-pressed={enlarge}>{enlarge?'还原':'放大'}</button>
   {!hidden&&enableMarkers&&<button className="viewer-btn" type="button" onClick={()=>{setAnnotations(x=>!x);setSelected(null);}} aria-pressed={annotations}>{annotations?'隐藏标注':'显示标注'}</button>}</div></div>
  <div className="image-stage" onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();move(1)}if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();move(-1)}}} tabIndex={0} aria-label="阅片区，方向键切换图像">
    {!slide?<div className="viewer-empty"><div aria-hidden="true">▣</div><strong>缺少可展示的已核验真实 CT</strong><span>停留此处不会显示合成病例。</span></div>:<>
    <div className={'image-wrap'+(onPoint?' pick-position':'')} onClick={chooseLocation} aria-label={onPoint?'点击图像标记答案位置':undefined}>
      {slide.src&&!failed?<img src={asset(slide.src)} alt={hidden?'阅片练习图像':slide.alt} onError={()=>setFailed(true)}/>:slide.src&&failed?<div className="viewer-empty"><strong>图像未加载</strong><span>请刷新或查看来源，不用示意图自动替代。</span></div>:<Schematic region={c.region} variant={variantFor(c,slice)}/>}
      {show&&!failed&&markers.map((m,i)=><div key={i}>
        {m.rx&&m.ry&&<span className={'roi '+(selected===m?'active':'')} style={{left:m.x+'%',top:m.y+'%',width:m.rx*2+'%',height:m.ry*2+'%'}} aria-hidden="true"/>}
        <button type="button" style={{left:m.x+'%',top:m.y+'%'}} className={'im-marker '+(selected===m?'active':'')} aria-label={'标注 '+m.label}
          onClick={e=>{e.stopPropagation();setSelected(selected===m?null:m)}}>{i+1}<span className="marker-arrow" aria-hidden="true">↙</span></button>
      </div>)}
      {point&&point.slice===slice&&<span className="user-point" style={{left:point.x+'%',top:point.y+'%'}} aria-label="你选择的位置">＋</span>}
    </div>
    <div className="view-watermark">
      <span>{c.kind==='schematic'?'示意 · 非真实CT':c.kind==='real'?'来源已标注 · 教学静态图':'待补'}</span>
      <span>{c.slides.length>1?'图像 '+(slice+1)+' / '+c.slides.length:'单帧 · 不等同于整套序列'}</span>
    </div></>}
  </div>
  {selected&&show&&<aside className="marker-detail" aria-live="polite"><strong>{selected.label}</strong><span>{selected.detail}</span></aside>}
  {slide&&<div className="slice-bar"><button className="viewer-btn" onClick={()=>move(-1)} disabled={slice===0} aria-label="上一张图像">‹</button><label className="slice-label"><span>{hidden?'浏览图像':slide.label}</span>
   <input aria-label="切片浏览" type="range" min={0} max={Math.max(0,c.slides.length-1)} step={1} value={slice} onChange={e=>setSlice(Number(e.target.value))} disabled={c.slides.length<2}/></label>
   <button className="viewer-btn" onClick={()=>move(1)} disabled={slice+1>=c.slides.length} aria-label="下一张图像">›</button></div>}
  {c.slides.length>1&&<div className="thumbs" aria-label="病例图像缩略图">{c.slides.map((sl,i)=><button key={i} className={slice===i?'selected':''} type="button" onClick={()=>setSlice(i)} aria-label={'第 '+(i+1)+' 张图像'} aria-pressed={slice===i}>
    {sl.src&&<img src={asset(sl.src)} alt="" loading="lazy"/>}<span>{i+1}</span></button>)}</div>}
  {slide?.source&&slide.source!==c.source&&<SourceLine source={slide.source} compact/>}
 </div>;
}
function Compare({c}:{c:Case}){
 const [open,setOpen]=useState(true);
 const fromRegion=c.region==='腹盆部'?'腹部':c.region==='头颈部'?'颅脑':c.region;
 const ref=normalCases.find(n=>n.id===c.normalId&&n.kind==='real')||normalCases.find(n=>fromRegion===n.region&&n.kind==='real');
 const sl=ref?.slides[0];
 if(!sl&&!c.id.startsWith('diagram-'))return null;
 if(c.kind==='pending')return null;
 return <section className="lesson compare"><div className="section-line"><div><p className="eyebrow">NORMAL REFERENCE</p><h2>正常结构对照</h2></div><button className="btn ghost" onClick={()=>setOpen(!open)} aria-expanded={open}>{open?'收起对照':'展开对照'}</button></div>
 {open&&<><div className="module-grid two">
  <figure><div className="compare-img">{sl?.src?<img src={asset(sl.src)} alt={'正常结构参考：'+sl.alt} loading="lazy"/>:<Schematic region={c.region}/>}</div><figcaption>{sl?'独立正常结构参考，并非同一受试者或同一相位':'正常结构教学示意，不是真实 CT'}</figcaption></figure>
  <figure><div className="compare-img">{c.slides[0]?.src?<img src={asset(c.slides[0].src)} alt={c.slides[0].alt} loading="lazy"/>:<Schematic region={c.region} variant={variantFor(c,0)}/>}</div><figcaption>{kindText[c.kind]} · {c.title}</figcaption></figure>
 </div>{sl&&<SourceLine source={sl.source||ref?.source} compact/>}</>}
 </section>
}
function Analysis({c,launch,onFavorite,favorited}:{c:Case;launch:()=>void;onFavorite:()=>void;favorited:boolean}){
 const [selected,setSelected]=useState(false);
 return <aside className="analysis lesson"><div className="section-line"><p className="eyebrow">ANATOMY & FINDINGS</p>{badge(c.kind)}</div>
 <h2>{c.title}</h2><p>{c.summary}</p>
 <div className="button-row"><button className="btn ghost" onClick={onFavorite} aria-pressed={favorited}>{favorited?'★ 已收藏':'☆ 收藏'}</button>
 {c.question&&c.slides.length>0&&<button className="btn" onClick={launch}>开始本例练习</button>}</div>
 {c.slides.some(s=>s.markers?.length)&&<section className="atlas-index"><h3>图像标注</h3>{c.slides.map((sl,i)=>!!sl.markers?.length&&<details key={i}><summary>{c.slides.length>1?'图 '+(i+1)+' · ':''}{sl.label}</summary><ol>{sl.markers!.map((m,j)=><li key={j}><strong>{m.label}</strong>：{m.detail}</li>)}</ol></details>)}</section>}
 {c.features?.length?<section><h3>观察要点</h3><ul>{c.features.map((x,i)=><li key={i}>{x}</li>)}</ul></section>:null}
 {c.spread?.length?<section><h3>侵犯和转移线索</h3><ul>{c.spread.map((x,i)=><li key={i}>{x}</li>)}</ul></section>:null}
 {c.differential?.length?<section><h3>不能只凭这张图排除</h3><ul>{c.differential.map((x,i)=><li key={i}>{x}</li>)}</ul></section>:null}
 {c.report?.length?<section><button onClick={()=>setSelected(!selected)} className="btn ghost" aria-expanded={selected}>逐句读报告</button>
 {selected&&<><p className="notice">通用教学写法，不是图像来源患者的报告或诊断。</p><dl>{c.report.map((x,i)=><div key={i}><dt>{x.line}</dt><dd>{x.explain}</dd></div>)}</dl></>}</section>:null}
 <SourceLine source={c.source}/>
 </aside>
}
function CaseModule({items,requested,onLaunch,onFavorite,favorites,compare}:{items:Case[];requested:string;onLaunch:(c:Case)=>void;onFavorite:(id:string)=>void;favorites:string[];compare:boolean}){
 const [current,setCurrent]=useState(requested||items[0]?.id||'');
 useEffect(()=>{if(requested)setCurrent(requested);},[requested]);
 const c=items.find(x=>x.id===current)||items[0];
 if(!c)return <div className="notice">目前没有通过来源核验的病例。</div>;
 return <>
  <div className="case-selector" aria-label="病例分类">{items.map(x=><button key={x.id} className={x.id===c.id?'active':''} onClick={()=>setCurrent(x.id)} aria-pressed={x.id===c.id}>
  {x.title}<span aria-label={kindText[x.kind]} className={'case-dot '+x.kind}/></button>)}</div>
  <div className="reading-grid"><MedicalViewer key={c.id} c={c}/><Analysis key={'analysis'+c.id} c={c} launch={()=>onLaunch(c)} onFavorite={()=>onFavorite(c.id)} favorited={favorites.includes(c.id)}/></div>
  <div className="case-film" aria-label="病例缩略图">
   <span className="eyebrow">病例缩略图</span>
   <div className="case-film-strip">{items.map(x=><button key={x.id} type="button" aria-pressed={x.id===c.id} className={x.id===c.id?'active':''} onClick={()=>setCurrent(x.id)}>
    <span className="tile-picture">{x.slides[0]?.src?<img src={asset(x.slides[0].src)} alt="" loading="lazy"/>:x.kind==='schematic'?<Schematic region={x.region} variant={variantFor(x,0)}/>:<span>待补</span>}</span>
    <span className="tile-label">{x.title}</span>
    </button>)}</div>
  </div>
  {compare&&<Compare key={'compare'+c.id} c={c}/>}
 </>
}
function Quiz({level,initial,onLevel,onAttempt}:{level:Difficulty;initial:Case|null;onLevel:(l:Difficulty)=>void;onAttempt:(c:Case,l:Difficulty,ok:boolean)=>void}){
 const list=questionsFor(level);
 const [seq,setSeq]=useState(0);
 const c=(initial?.question?initial:null)||list[seq%Math.max(list.length,1)];
 const [choice,setChoice]=useState<number|null>(null),[point,setPoint]=useState<Point|null>(null),[submitted,setSubmitted]=useState(false);
 useEffect(()=>{setChoice(null);setPoint(null);setSubmitted(false);},[level,seq,c?.id,initial]);
 function submit(){
  if(!c?.question||submitted||choice===null)return;
  setSubmitted(true);onAttempt(c,level,choice===c.question.answer);
 }
 const q=c?.question;
 const markers=c?.slides[point?.slice??0]?.markers||[]; const hasMarkers=!!c?.slides.some(s=>s.markers?.length);
 const correct=choice===q?.answer;
 return <div>
  <div className="case-selector">{(Object.keys(levelNames) as Difficulty[]).map(l=><button key={l} className={l===level?'active':''} aria-pressed={l===level} onClick={()=>{onLevel(l);setSeq(0)}}>{levelNames[l]}</button>)}</div>
  {!c||!q?<div className="notice">此难度目前尚无可用题目。</div>:<>
   <div className="reading-grid">
    <MedicalViewer key={c.id+'-'+seq} c={c} hidden={!submitted} point={point} onPoint={!submitted&&hasMarkers?setPoint:undefined}/>
    <aside className="lesson analysis" aria-label="答题区"><p className="eyebrow">READ & DECIDE</p><h2>{submitted?c.title:'阅片题 '+(seq+1)}</h2>
      <p>{q.prompt}</p>
      {c.id==='advanced-protocol'&&<p className="notice">{c.summary}</p>}
      {!submitted&&hasMarkers&&<p className="micro">可先点击图像定位。位置提示不计入选择题分数。</p>}
      <fieldset className="choices"><legend className="sr-only">选一个答案</legend>{q.choices.map((x,i)=><label key={i} className={(submitted&&i===q.answer?'is-answer ':'')+(choice===i?'chosen':'')}><input type="radio" name="quiz-choice" checked={choice===i} disabled={submitted} onChange={()=>setChoice(i)}/><span>{x}</span></label>)}</fieldset>
      <div className="button-row"><button className="btn" disabled={choice===null||submitted} onClick={submit}>提交答案</button><button className="btn ghost" onClick={()=>{if(initial)onLevel(level);setSeq(x=>x+1);setChoice(null);setPoint(null);setSubmitted(false)}}>下一题</button></div>
      {submitted&&<div className={'answer '+(correct?'correct':'wrong')} role="status"><strong>{correct?'回答正确':'再看一下依据'}</strong>
       <p>{q.why}</p>{point&&markers.length>0&&<p>位置练习：{markers.some(m=>pointInMarker(point.x,point.y,m))?'接近一处教学标注。':'与教学标注有距离。'}位置只是学习提示，不代表临床结论。</p>}
       {markers.length>0&&<p>位置参考：{markers.map(m=>m.label).join('、')}。图上已恢复可交互标注。</p>}
       <ul>{c.features?.slice(0,3).map((f,i)=><li key={i}>{f}</li>)}</ul>
       <a href={c.id=== 'advanced-protocol'?'#response':'#'+modeFor(c)+'/'+encodeURIComponent(c.id)}>打开相关知识</a>
       <SourceLine source={c.source} compact/>
      </div>}
    </aside>
   </div>
  </>}
 </div>
}
function Notebook({records,onNotes,onOpen,onFavorite,persistence}:{records:Records;onNotes:(s:string)=>void;onOpen:(c:Case)=>void;onFavorite:(id:string)=>void;persistence:boolean}){
 const wrong=[...new Map(records.attempts.filter(x=>!x.correct).reverse().map(a=>[a.id,a])).values()];
 const latest=[...new Map(records.attempts.slice().reverse().map(a=>[a.id,a])).values()];
 const correct=records.attempts.filter(a=>a.correct).length;
 return <>
  {!persistence&&<p className="notice caution">此浏览器拒绝本地存储。本次数据只在页面内存，刷新前请自行复制。</p>}
  <div className="stats-grid"><div><strong>{records.visited.length}</strong><span>到访模块</span></div><div><strong>{latest.length}</strong><span>完成不同问题</span></div><div><strong>{records.attempts.length?Math.round(correct/records.attempts.length*100)+'%':'—'}</strong><span>历史答对率</span></div><div><strong>{records.favorites.length}</strong><span>收藏病例</span></div></div>
  <div className="module-grid two">
   <section className="lesson"><h2>我的笔记</h2><p className="micro">在当前设备的浏览器保存。请勿录入患者姓名、住院号、联系方式或其他可识别信息。</p><label className="sr-only" htmlFor="study-note">我的笔记</label><textarea id="study-note" value={records.notes} placeholder="记下一条影像征象、依据和待核对的问题…" onChange={e=>onNotes(e.target.value)} maxLength={25000}/><p className="micro">{persistence?'输入后自动保存在这个浏览器。清除站点数据会丢失。':'本次暂未保存到磁盘。'}</p></section>
   <section className="lesson"><h2>错题本</h2>{wrong.length?<ul className="record-list">{wrong.map(a=>{
    const c=allCases.find(x=>x.id===a.id);
    return <li key={a.id}><strong>{c?.title||'综合阅片题'}</strong><span>{a.question}</span>{c&&<button className="btn ghost" onClick={()=>onOpen(c)}>重看病例</button>}</li>
    })}</ul>:<p>提交练习后，答错的题会显示在这里。</p>}
    <h2>收藏</h2>{records.favorites.length?<ul className="record-list">{records.favorites.map(id=>{
      const c=allCases.find(x=>x.id===id);return c&&<li key={id}><button className="btn ghost" onClick={()=>onOpen(c)}>{c.title}</button><button className="btn ghost" onClick={()=>onFavorite(id)}>取消收藏</button></li>;
     })}</ul>:<p>在图谱中点击「收藏」即可快速回看。</p>}
   </section>
  </div>
 </>
}
function Resources(){
 const published=allCases.filter(x=>x.kind==='real'&&x.source);
 return <>
  <section className="lesson"><h2>教学边界与本地隐私</h2><p className="notice caution">本软件只用于个人医学学习，不可作为诊断、处方、手术、放疗靶区勾画或临床疗效判定工具。</p>
   <ul><li>真实病例仅展示有可核对来源且允许重用的去标识化教学图。单帧、图中标注及截图不等同原始 DICOM，不计算 HU 或毫米。</li><li>本地文件经设备内存处理，从不自动上传，也不保存在学习记录中。请只导入已有授权且脱敏的文件；仅删文件名并不等于脱敏，像素中也可能嵌有身份文字。</li><li>本站没有 AI 诊断、云端个人记录、登录或后端。浏览器内笔记和答题记录不自动跨设备同步。</li><li>公开源图被缩放或裁切时，逐例注明；本平台的箭头是教学定位，不代表由原文作者复核。</li></ul>
  </section>
  <section className="lesson"><h2>入口与原始标准</h2><ul><li><a href="https://www.cancerimagingarchive.net/access-data/" target="_blank" rel="noreferrer">TCIA 公共数据入口</a> · <a href="https://www.cancerimagingarchive.net/data-usage-policies-and-restrictions/" target="_blank" rel="noreferrer">授权与归属政策</a></li><li><a href="https://www.cornerstonejs.org/docs/getting-started/overview/" target="_blank" rel="noreferrer">Cornerstone3D 文档</a> · <a href="https://www.dicomstandard.org/current" target="_blank" rel="noreferrer">DICOM 标准</a></li><li><a href="https://doi.org/10.1016/j.ejca.2008.10.026" target="_blank" rel="noreferrer">RECIST 1.1 原始标准</a> · <a href="https://doi.org/10.1016/S1470-2045(17)30074-8" target="_blank" rel="noreferrer">iRECIST 共识</a></li></ul></section>
  <section className="lesson"><h2>真实图像来源清单</h2><div className="license-list">{published.map(c=><div key={c.id}><h3>{c.title}</h3><SourceLine source={c.source}/>{c.slides.filter(s=>s.source).map((s,i)=><SourceLine key={i} source={s.source}/>)}</div>)}</div></section>
 </>
}
class ModuleBoundary extends Component<{children:ReactNode},{error:boolean}>{
 state={error:false};
 static getDerivedStateFromError(){return {error:true};}
 render(){return this.state.error?<div className="notice caution">模块未能启动。请刷新后尝试，或换用支持 WebGL 和 WebAssembly 的新版浏览器；没有图像被上传。</div>:this.props.children;}
}
const searchSnippets=[
 {label:'HU 值与窗宽窗位',route:'basics',text:'CT值 密度 肺窗 纵隔窗 软组织窗 骨窗 平扫 增强 动脉期 门静脉期 延迟期 三平面 左右方向'},
 {label:'CT报告逐句解读',route:'reports',text:'结构化报告 肺结节 肺癌 胃癌 肝癌 原发灶 转移 脉管'},
 {label:'疗效评价模拟计算',route:'response',text:'RECIST iRECIST CR PR SD PD iUPD iCPD 靶病灶 非靶病灶 新病灶 径和 最低值 计算'},
 {label:'本地DICOM工具',route:'local',text:'阅片器 DICOM 导入 图像序列 窗位 测距 圈注 平移 双屏 脱敏'},
] as const;

export default function App(){
 const [where,setWhere]=useState(hashState),[mobile,setMobile]=useState(false),[q,setQ]=useState(''),[search,setSearch]=useState(false),
  [level,setLevel]=useState<Difficulty>('beginner'),[selectedQuiz,setSelectedQuiz]=useState<Case|null>(null),
  [records,setRecords]=useState(()=>{try{return loadRecords(window.localStorage)}catch{return {favorites:[],attempts:[],notes:'',visited:[]}}}),[persistence,setPersistence]=useState(true);
 const searchRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{ const handle=()=>{setWhere(hashState());setSearch(false);setMobile(false);window.scrollTo({top:0})};window.addEventListener('hashchange',handle);return ()=>window.removeEventListener('hashchange',handle);},[]);
 useEffect(()=>{const handle=(e:KeyboardEvent)=>{
  if(e.key==='Escape'){setSearch(false);setMobile(false);}
  if((e.key==='/'&&!((e.target as HTMLElement)?.matches('input,textarea,[contenteditable]')))||((e.ctrlKey||e.metaKey)&&e.key==='k')){e.preventDefault();searchRef.current?.focus();setSearch(true);}
 };window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle);},[]);
 useEffect(()=>{setRecords(r=>r.visited.includes(where.route)?r:{...r,visited:[...r.visited,where.route]});},[where.route]);
 useEffect(()=>{try{localStorage.setItem(STORAGE,JSON.stringify(records));}catch{setPersistence(false);}},[records]);
 const hits=useMemo(()=>{
  if(!q.trim())return [];
  return [
    ...routes.filter(x=>includesTerms(x[1]+' '+x[2],q)).map(x=>({label:x[1],detail:x[2],link:'#'+x[0]})),
    ...searchSnippets.filter(x=>includesTerms(x.label+' '+x.text,q)).map(x=>({label:x.label,detail:'学习模块',link:'#'+x.route})),
    ...allCases.filter(x=>includesTerms([x.title,x.region,x.summary,x.keywords?.join(' '),x.features?.join(' '),x.differential?.join(' '),x.spread?.join(' '),x.slides.flatMap(s=>s.markers?.map(m=>m.label)||[]).join(' ')].join(' '),q)).map(x=>({label:x.title,detail:kindText[x.kind]+' · '+x.region,link:'#'+modeFor(x)+'/'+encodeURIComponent(x.id)}))
  ].slice(0,22)
 },[q]);
 const current=routes.find(r=>r[0]===where.route)!;
 function toggle(id:string){setRecords(r=>({...r,favorites:r.favorites.includes(id)?r.favorites.filter(x=>x!==id):[...r.favorites,id]}));}
 function jump(c:Case){location.hash=modeFor(c)+'/'+encodeURIComponent(c.id);}
 function launch(c:Case){setSelectedQuiz(c);setLevel(modeFor(c)==='normal'?'beginner':'intermediate');location.hash='practice';}
 const shared={requested:where.item,onLaunch:launch,onFavorite:toggle,favorites:records.favorites};
 const realCount=allCases.filter(c=>c.kind==='real').length;
 return <div className="app">
  <a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById("main")?.focus();}}>跳到正文</a>
  <header className="topbar"><div className="brand">
   <button className="nav-toggle" aria-label="打开导航" aria-expanded={mobile} onClick={()=>setMobile(!mobile)}>☰</button>
   <a href="#home" className="brand-link"><img src={asset('mark.svg')} alt=""/><span><strong>CT阅片学习平台</strong><small>中医肿瘤专硕</small></span></a>
  </div><div className="search-box"><label htmlFor="site-search">⌕</label><input id="site-search" ref={searchRef} value={q} placeholder="搜索 HU、肝转移、RECIST…" type="search" aria-label="全站搜索" onFocus={()=>setSearch(true)} onChange={e=>{setQ(e.target.value);setSearch(true)}} onKeyDown={e=>{if(e.key==='Enter'&&hits[0]){location.hash=hits[0].link;setSearch(false);}}}/><kbd>/</kbd>
  {search&&q.trim()&&<div className="search-results" aria-live="polite">{hits.length?hits.map((h,i)=><a key={i} href={h.link} onClick={()=>setSearch(false)}><strong>{h.label}</strong><small>{h.detail}</small></a>):<p>没有结果。可试「肺窗」「CT报告」或「RECIST」。</p>}</div>}
  </div><div className="top-note"><span className="status-dot"/> 仅供教学</div></header>
  <div className="app-body">
   {mobile&&<button className="backdrop" onClick={()=>setMobile(false)} aria-label="关闭导航"/>}
   <nav className={'sidebar '+(mobile?'open':'')} aria-label="一级导航"><p className="sidebar-label">学习导航</p>{routes.map(([k,t,d,icon],i)=><a key={k} href={'#'+k} onClick={()=>{if(k==='practice')setSelectedQuiz(null);setSearch(false);setMobile(false);}} aria-current={where.route===k?'page':undefined}><span className="nav-icon" aria-hidden="true">{icon}</span><span>{t}</span><small>{String(i+1).padStart(2,'0')}</small></a>)}<div className="sidebar-foot"><span>本地记录，不自动上传</span><small>影像只处理在当前浏览器内。公开教学图标注来源。</small></div></nav>
   <main id="main" tabIndex={-1} className="main" onClick={()=>{if(search)setSearch(false);}}>
    {where.route==='home'?<>
     <section className="hero"><div><p className="eyebrow">教学图谱 · 本地阅片 · 模拟训练</p>
     <h1>中医肿瘤专硕<br/><span>CT阅片学习平台</span></h1><p>从辨认方向和组织密度开始，进阶到描述病灶、读报告、比较治疗前后。真实图注明出处，示意图不冒充临床病例。</p>
     <div className="button-row"><a className="btn hero-btn" href="#basics">开始 CT 入门</a><a className="btn hero-secondary" href="#local">打开本地阅片器</a></div></div>
     <div className="hero-gauge"><span>当前图库</span><strong>{realCount}</strong><small>条有来源的真实 CT 教学条目</small><hr/><span>本地精选 <b>{records.favorites.length}</b> · 已答 <b>{records.attempts.length}</b></span></div></section>
     {featured&&<section className="home-view"><div className="section-line"><div><p className="eyebrow">TEACHING VIEWPORT</p><h2>先在一张图上找结构</h2></div><a href="#normal" className="btn ghost">打开正常解剖</a></div>
     <div className="reading-grid"><MedicalViewer c={featured}/><Analysis c={featured} launch={()=>launch(featured)} onFavorite={()=>toggle(featured.id)} favorited={records.favorites.includes(featured.id)}/></div></section>}
     <div className="module-grid three home-cards">
       {([['normal','正常解剖','胸、腹、盆腔、颅脑和骨骼；点标注看相邻关系。'],['cancers','分癌种图谱','同一区域的正常结构作对照，再看病灶、浸润和鉴别。'],['practice','模拟训练','先定位与描述，提交后才显示教学标注及判断依据。']] as const).map(([id,t,d])=><a key={id} href={'#'+id} className="lesson"><span className="eyebrow">学习入口</span><h2>{t}</h2><p>{d}</p></a>)}
     </div>
    </>:<>
     <div className="page-header"><p className="eyebrow">CT LEARNING WORKSPACE</p><h1>{current[1]}</h1><p>{current[2]}</p></div>
     {where.route==='basics'&&<Basics/>}
     {where.route==='normal'&&<CaseModule key="normal" items={normalCases} {...shared} compare={false}/>}
     {where.route==='cancers'&&<CaseModule key="cancers" items={cancerCases} {...shared} compare/>}
     {where.route==='abnormal'&&<CaseModule key="abnormal" items={abnormalCases} {...shared} compare/>}
     {where.route==='complications'&&<><p className="notice caution">新发低氧、血流动力学不稳、急性神经功能下降或疑似肠缺血，立即按所在医院急症流程联系团队。图谱不是分诊系统。</p><CaseModule key="complications" items={complicationCases} {...shared} compare/></>}
     {where.route==='reports'&&<Reports/>}
     {where.route==='response'&&<ResponseLab/>}
     {where.route==='practice'&&<Quiz level={level} initial={selectedQuiz} onLevel={l=>{setLevel(l);setSelectedQuiz(null);}} onAttempt={(c,l,correct)=>setRecords(r=>({...r,attempts:[...r.attempts,{id:c.id,question:c.question?.prompt||'',difficulty:l,correct,at:new Date().toISOString()}].slice(-1000)}))}/>}
     {where.route==='local'&&<ModuleBoundary><Suspense fallback={<p className="notice">正在加载本地阅片组件；没有选择或上传影像。</p>}><LocalViewer/></Suspense></ModuleBoundary>}
     {where.route==='notes'&&<Notebook records={records} onNotes={text=>setRecords(r=>({...r,notes:text}))} onOpen={jump} onFavorite={toggle} persistence={persistence}/>}
     {where.route==='sources'&&<Resources/>}
    </>}
    <footer className="footer"><span>中医肿瘤专硕｜CT阅片学习平台</span><a href="#sources">仅供学习 · 来源与免责声明</a></footer>
   </main>
  </div>
 </div>
}
