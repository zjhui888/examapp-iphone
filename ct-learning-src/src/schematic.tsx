import {useId} from 'react';
import type {Marker} from './dataModel';
export function Schematic({region,variant='normal'}:{region:string;variant?:string}){
 const id=useId();const lung=/胸|肺|食管/.test(region), brain=/脑/.test(region), bone=/骨/.test(region),pelvis=/盆/.test(region);
 return <svg viewBox="0 0 560 420" role="img" aria-label={region+'教学示意：非真实CT'} xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id={id+'b'}><stop stopColor="#9a9a9a"/><stop offset="1" stopColor="#555"/></radialGradient><radialGradient id={id+'o'}><stop stopColor="#9d9d9d"/><stop offset="1" stopColor="#6e6e6e"/></radialGradient></defs>
  <rect width="560" height="420" fill="#080e16"/>
  {brain?<g><ellipse cx="280" cy="210" rx="157" ry="163" fill="#eeece9"/><ellipse cx="280" cy="210" rx="145" ry="150" fill="#3a3a3a"/><ellipse cx="280" cy="211" rx="132" ry="138" fill={'url(#'+id+'b)'}/><path d="M240 193q23 17 40 9q18 8 40-9q-5 29-21 33l-19-9-19 9q-16-4-21-33" fill="#34383d"/><path d="M280 76v73m0 115v81" stroke="#cacaca" strokeOpacity=".52"/></g>:<>
  <ellipse cx="280" cy="211" rx="204" ry={bone?139:158} fill="#444"/>
  <ellipse cx="280" cy="211" rx="192" ry={bone?129:148} fill={'url(#'+id+'b)'}/>
  {lung?<g>
  <path d="M103 172q19-64 82-79q51-9 70 48l-8 128q-32 52-89 24q-44-14-52-56z" fill="#171a20" stroke="#57585a" strokeWidth="3"/>
  <path d="M457 172q-19-64-82-79q-51-9-70 48l11 136q33 43 88 15q44-14 52-56z" fill="#171a20" stroke="#57585a" strokeWidth="3"/>
  <path d="M271 164q29-40 60 2q44-17 58 24q16 55-41 79q-46 14-75-24q-19-26-2-81z" fill={'url(#'+id+'o)'}/>
  <circle cx="279" cy="132" r="17" fill="#101317" stroke="#9a9a9a" strokeWidth="4"/>
  {Array.from({length:7},(_,n)=><g key={n}><ellipse cx={110+n*24} cy={132-n*5+(n>4?(n-4)*11:0)} rx="7" ry="4" transform={'rotate(-20 '+(110+n*24)+' 132)'} fill="#d6d2cb"/><ellipse cx={450-n*24} cy={132-n*5+(n>4?(n-4)*11:0)} rx="7" ry="4" fill="#d6d2cb"/></g>)}
  <path d="M194 145l27 37-34 13m175-42-29 36 35 15" fill="none" stroke="#788084" strokeWidth="4" strokeLinecap="round"/>
  {variant==='nodule'&&<circle cx="185" cy="176" r="13" fill="#aeb2b6"/>}
  {variant==='mass'&&<path d="M157 167q25-27 43-2q15 20-5 43q-27 13-47-9z" fill="#8e939b"/>}
  {variant==='ggo'&&<ellipse cx="166" cy="190" rx="42" ry="27" fill="#b5bac3" opacity=".36"/>}
  {variant==='collapse'&&<path d="M341 243l98 24q-45 50-112 23z" fill="#818991"/>}
  {variant==='pleural'&&<path d="M108 249q56 47 126 26q-27 47-85 15q-36-15-41-41z" fill="#898e93"/>}
  {variant==='pneumothorax'&&<path d="M124 145q-8 53 26 109l-29 29q-34-61-16-129z" fill="#0a0d10" stroke="#929292" strokeWidth="2"/>}
  {variant==='node'&&<ellipse cx="314" cy="142" rx="23" ry="17" fill="#a9a6a5"/>}
  </g>:pelvis||bone?<g><path d="M122 168q47-49 102-11l-16 36-69 21zM438 168q-47-49-102-11l16 36 69 21z" stroke="#eee" strokeWidth="13" fill="#7f8285"/>
  <circle cx="172" cy="252" r="36" stroke="#ddd" strokeWidth="15" fill="#939598"/><circle cx="388" cy="252" r="36" stroke="#ddd" strokeWidth="15" fill="#939598"/>
  <ellipse cx="280" cy="190" rx="54" ry="43" fill="#62676d" stroke="#a4a6a7" strokeWidth="4"/>
  {variant==='bone-meta'&&<circle cx="387" cy="249" r="14" fill="#141820"/>}</g>:<g>
  <path d="M101 145q58-59 158-30q24 42 7 105q-40 38-133 19q-41-18-32-94z" fill="#92928f" stroke="#aaa8a7" strokeWidth="3"/>
  <ellipse cx="404" cy="164" rx="51" ry="32" fill="#9e9c98"/><ellipse cx="181" cy="272" rx="32" ry="37" fill="#aeada6"/><ellipse cx="370" cy="271" rx="34" ry="37" fill="#aba8a2"/>
  <ellipse cx="313" cy="171" rx="41" ry="25" fill="#24262b" stroke="#8b8b8c" strokeWidth="9"/>
  <circle cx="264" cy="270" r="13" fill="#b4b7bd"/><circle cx="296" cy="273" r="12" fill="#a0a4a9"/>
  {variant==='liver-meta'&&<><circle cx="173" cy="166" r="19" fill="#4b4d52"/><circle cx="221" cy="201" r="12" fill="#505259"/></>}
  {variant==='ascites'&&<path d="M100 225q40 30 51 74q-52-22-51-74m359 4q-41 31-50 74q51-21 50-74" fill="#b3b5b7" opacity=".65"/>}
  {variant==='obstruction'&&<g fill="#2b3035" stroke="#b7b9bb" strokeWidth="6"><circle cx="234" cy="207" r="31"/><circle cx="302" cy="215" r="35"/><circle cx="260" cy="262" r="24"/></g>}
  {variant==='peritoneal'&&<g fill="#c0c0bc"><ellipse cx="187" cy="112" rx="15" ry="8"/><ellipse cx="219" cy="103" rx="11" ry="6"/><ellipse cx="249" cy="107" rx="13" ry="8"/></g>}
  </g>}
  <path d="M249 312q31-21 62 0l-3 32q-28 16-56 0z" fill="#aeb0ad" stroke="#e2e0da" strokeWidth="7"/>
  <path d="M265 354l15 14 15-14" stroke="#d1ceca" strokeWidth="7" fill="none"/></>}
  <text x="22" y="33" fill="#8dc7e5" fontSize="15">R</text><text x="527" y="33" fill="#8dc7e5" fontSize="15">L</text>
  <text x="280" y="392" textAnchor="middle" fill="#9cd4ed" fontSize="14" style={{letterSpacing:'2px'}}>教学示意 · 不是实际 CT</text>
 </svg>
}
export const anomalyLoc:Record<string,Marker>={
 nodule:{x:33,y:42,label:'结节示意区域',detail:'相对局限的肺实质影。真实 CT 需确认不是血管端面。',rx:4,ry:5},
 mass:{x:33,y:45,label:'肿块示意区域',detail:'需结合薄层和纵隔窗判断边缘及与邻近结构关系。',rx:7,ry:9},
 ggo:{x:30,y:45,label:'磨玻璃影示意区域',detail:'密度升高但区域内的支气管与血管边界仍可见。',rx:10,ry:8},
 collapse:{x:68,y:65,label:'不张示意区域',detail:'需要找容积减小和叶间裂移位，不能仅因阴影视为不张。',rx:11,ry:8},
 pleural:{x:29,y:67,label:'胸腔积液示意区域',detail:'卧位积液可在后部依赖区沿胸壁分布。',rx:11,ry:5},
 pneumothorax:{x:20,y:49,label:'胸膜腔气体示意区域',detail:'肺边缘以外的透亮带通常缺乏肺纹理。',rx:8,ry:13},
 node:{x:56,y:34,label:'淋巴结示意区域',detail:'真实 CT 先确认并非血管，再在短轴寻找最短径。',rx:7,ry:7},
 'bone-meta':{x:69,y:59,label:'骨灶示意区域',detail:'骨窗需结合溶骨、成骨或混合表现及骨折风险。',rx:6,ry:8},
 'liver-meta':{x:31,y:39,label:'肝内低密度灶示意区域',detail:'肝转移可呈低密度或其他表现，需对比多期和既往。',rx:7,ry:9},
 ascites:{x:21,y:62,label:'腹腔游离液体示意区域',detail:'沿腹腔间隙分布，影像见液体不等于恶性。',rx:8,ry:11},
 obstruction:{x:50,y:51,label:'肠腔扩张示意区域',detail:'真实 CT 追踪近端扩张、移行点、远端塌陷并评估缺血。',rx:13,ry:12},
 peritoneal:{x:39,y:25,label:'腹膜结节示意区域',detail:'真实 CT 结合腹膜增厚、网膜浸润或腹水综合判断。',rx:10,ry:7},
};
