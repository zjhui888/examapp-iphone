/* Letter anchors follow the same synthetic signal as the rhythm strip. */
function waveLabels(id){
  let start=['pac','pvc','junction'].includes(id)?1.3:0;
  let q=id==='av1'?.38:['svt','vt'].includes(id)?.04:.26;
  let wide=['pvc','vt'].includes(id),width=wide?.16:.08;
  if(id==='svt')width=.07;if(id==='vt')width=.15;
  let qt=['svt','vt','tachy'].includes(id)?.55:1;
  let labels=[],noP=['af','flutter','svt','vt','pvc'].includes(id);
  if(id==='vf')return{start:0,end:1.2,labels:[],segments:[],note:'VF：心室颤动；无可辨认的 P、QRS、T，不能强行标注。'};
  if(!noP)labels.push({text:id==='pac'||id==='junction'?'P′':'P',t:id==='junction'?q+.13:.15});
  let infarct=['mi-acute','mi-evolve','mi-old'].includes(id);
  labels.push({text:'Q',t:q+(infarct?.025:.012)},{text:'R',t:q+(infarct?.055:width*.40)},{text:'S',t:q+(infarct?.075:width*.72)},{text:'T',t:infarct?q+.21:q+width+.19*qt});
  if(id==='af')labels.push({text:'f',t:.16});
  if(id==='flutter')labels.push({text:'F',t:.15});
  let endQ=q+(infarct?.10:width),segments=[];
  if(!noP&&!['junction','av3'].includes(id))segments.push({text:'PR 间期',a:id==='lae'?.09:.10,b:q});
  if(!['af','flutter','vt'].includes(id))segments.push({text:'ST 段',a:endQ,b:infarct?q+.17:endQ+.08*qt});
  let note=id==='af'?'f 为细小颤动波；窦性 P 波消失。':id==='flutter'?'F 为扑动波；不是正常 P 波。':id==='pvc'?'此处放大提前出现的室早：前无相关 P 波，QRS 增宽。':id==='pac'?'P′ 为提前出现的异形房性 P 波。':id==='junction'?'P′ 为 QRS 后的逆行 P 波。':id==='svt'||id==='vt'?'本例无清晰 P 波；不标注可测量的 PR 间期。':id==='av3'?'P 与 QRS 各自独立，不能测量固定 PR 间期。':['av21','av22'].includes(id)?'放大首个下传周期；漏搏及 PR 变化请看上方完整节律条。':'P：心房除极；Q、R、S：心室除极；T：心室复极。';
  labels.sort((a,b)=>a.t-b.t);
  return{start,end:['svt','vt'].includes(id)?60/LESSONS.find(l=>l.id===id).hr:id==='tachy'?.55:id==='av1'?.85:.8,labels,segments,note};
}
function drawLetterGuide(context,id,lane=0){
  const spec=waveLabels(id),w=700,h=330,left=60,right=650,baseline=170,scale=(right-left)/spec.end;
  context.save();context.fillStyle='#fffdf9';context.fillRect(0,0,w,h);
  for(let x=left;x<=right;x+=scale*.04){context.strokeStyle='#efe0d9';context.lineWidth=.65;context.beginPath();context.moveTo(x,30);context.lineTo(x,245);context.stroke();}
  for(let y=30;y<=245;y+=20){context.strokeStyle='#efe0d9';context.beginPath();context.moveTo(left,y);context.lineTo(right,y);context.stroke();}
  let prev=null;for(let n=0;n<=700;n++){let t=n/700*spec.end,p=signal(spec.start+t,id,lane),x=left+t*scale,y=baseline-p.v*40;if(prev){context.strokeStyle=p.red?'#d12e43':'#096d64';context.lineWidth=2.5;context.beginPath();context.moveTo(prev.x,prev.y);context.lineTo(x,y);context.stroke();}prev={x,y};}
  // Use ordered callouts so close Q/R/S extrema remain distinguishable on phones.
  const top=spec.labels.filter(l=>!['Q','S'].includes(l.text)),bottom=spec.labels.filter(l=>['Q','S'].includes(l.text));
  for(const group of [top,bottom])group.forEach((label,i)=>{let x=left+label.t*scale,p=signal(spec.start+label.t,id,lane),y=baseline-p.v*40;let tx=x,ty=group===top?42:230;if(group===top){let minimum=90+i*80;tx=Math.max(minimum,Math.min(610-(group.length-1-i)*80,x));}else tx=x+(label.text==='Q'?-40:40);context.strokeStyle='#889994';context.lineWidth=1;context.beginPath();context.moveTo(x,y+(ty<y?-5:5));context.lineTo(tx,ty+(ty<y?10:-20));context.stroke();context.fillStyle='#fffdf9';context.fillRect(tx-24,ty-24,48,32);context.fillStyle=p.red?'#bc263a':'#096d64';context.font='bold 28px sans-serif';context.textAlign='center';context.fillText(label.text,tx,ty);});
  context.textAlign='left';context.font='18px sans-serif';context.fillStyle='#637a76';context.fillText(`${spec.start.toFixed(2)} s`,left,265);context.textAlign='right';context.fillText(`${(spec.start+spec.end).toFixed(2)} s`,right,265);
  spec.segments.forEach((s,i)=>{let a=left+s.a*scale,b=left+s.b*scale,y=282+i*29;context.strokeStyle='#546f68';context.lineWidth=1.5;context.beginPath();context.moveTo(a,y-5);context.lineTo(a,y);context.lineTo(b,y);context.lineTo(b,y-5);context.stroke();context.fillStyle='#173b38';context.font='bold 21px sans-serif';context.textAlign='center';context.fillText(s.text,(a+b)/2,y+23);});
  if(id==='vf'){context.fillStyle='#bc263a';context.font='bold 28px sans-serif';context.textAlign='center';context.fillText('VF',350,42);}
  context.restore();
}
function drawRhythmLetters(context,id,lane,baseline,time){
  if(mode!=='learn')return;
  const spec=waveLabels(id);context.save();context.font='bold 16px sans-serif';context.textAlign='center';
  if(id==='vf'){context.fillStyle='#bc263a';context.fillText('VF',110,baseline-65);context.restore();return;}
  // Keep the rhythm strip readable; the full Q/R/S labels are in the enlarged guide.
  const tags=spec.labels.filter(l=>!['Q','S'].includes(l.text)).map(l=>({...l,text:l.text==='R'?'QRS':l.text}));
  let last=-Infinity;tags.forEach(l=>{let t=spec.start+l.t;if(t>time)return;let x=70+t*120,y=baseline-signal(t,id,lane).v*48,tx=Math.max(x,last+45),ty=baseline-90;last=tx;context.strokeStyle='#889994';context.lineWidth=1;context.beginPath();context.moveTo(x,y-4);context.lineTo(tx,ty+7);context.stroke();context.fillStyle='#fffdf9';context.fillRect(tx-19,ty-18,38,23);context.fillStyle=signal(t,id,lane).red?'#bc263a':'#096d64';context.fillText(l.text,tx,ty);});context.restore();
}
function updateLetterGuide(){const spec=waveLabels(lesson.id),guide=document.getElementById('letterGuide');guide.hidden=mode==='quiz';document.getElementById('letterNote').textContent=spec.note;const two=['lvh','rvh'].includes(lesson.id);document.getElementById('letterLead').hidden=!two;let lane=two?Number(document.getElementById('letterLead').value):0;const c=document.getElementById('letterCanvas');c.setAttribute('aria-label',`${lesson.name}放大图；标注${spec.labels.map(l=>l.text).join('、')}。${spec.note}`);drawLetterGuide(c.getContext('2d'),lesson.id,lane);}
