/* Retrospective source-text extraction, formula-catalog matching. No diagnosis/prescribing. */
(function(root){
"use strict";
const alias={...{"北柴胡":"柴胡","党参片":"党参","甘草片":"甘草","生甘草":"甘草","甘草(甘草片)":"甘草","甘草（甘草片）":"甘草","炙甘草":"甘草","黄芩片":"黄芩","生地":"地黄","生地黄":"地黄","熟地":"熟地黄","炒白芍":"白芍","麸炒白术":"白术","生白术":"白术","麸炒苍术":"苍术","生苍术":"苍术","麸炒枳壳":"枳壳","麸炒枳实":"枳实","生大黄":"大黄","酒大黄":"大黄","生麻黄":"麻黄","蜜麻黄":"麻黄","黑顺片":"附子","制附子":"附子","法半夏":"半夏","姜半夏":"半夏","清半夏":"半夏","炒苦杏仁":"苦杏仁","杏仁":"苦杏仁","盐知母":"知母","醋五味子":"五味子","炒酸枣仁":"酸枣仁","酒萸肉":"山茱萸","盐小茴香":"小茴香","制吴茱萸":"吴茱萸","炒牛蒡子":"牛蒡子","蜜枇杷叶":"枇杷叶","炙枇杷叶":"枇杷叶","醋鳖甲":"鳖甲","醋龟甲":"龟甲","生牡蛎":"牡蛎","生石膏":"石膏","浙贝":"浙贝母","醋延胡索":"延胡索","醋香附":"香附","醋莪术":"莪术","制远志":"远志","炒火麻仁":"火麻仁","广藿香":"藿香","肉苁蓉片":"肉苁蓉","制胆南星":"胆南星"}, "盐车前子":"车前子","炒川楝子":"川楝子","炮姜":"干姜","川牛膝":"川牛膝","煅牡蛎":"牡蛎","煅龙骨":"龙骨","生龙骨":"龙骨","炒麦芽":"麦芽","焦麦芽":"麦芽","炒山楂":"山楂","焦山楂":"山楂","醋五灵脂":"五灵脂","制何首乌":"制何首乌","制川乌":"制川乌","制草乌":"制草乌","陈皮丝":"陈皮","炙黄芪":"黄芪","炒黄芪":"黄芪","蜜炙甘草":"甘草","炒党参":"党参","炒白术":"白术","炒枳壳":"枳壳","炒枳实":"枳实","炒扁豆":"白扁豆","炒白扁豆":"白扁豆","酒黄精":"黄精","蜜紫菀":"紫菀","盐益智仁":"益智仁","盐补骨脂":"补骨脂","醋乳香":"乳香","醋没药":"没药","生蒲黄":"蒲黄","蒲黄炭":"蒲黄","炒火麻仁":"火麻仁","炒瓜蒌子":"瓜蒌子","炒紫苏子":"紫苏子","制巴戟天":"巴戟天","炒葶苈子":"葶苈子","炒牵牛子":"牵牛子","炒莱菔子":"莱菔子","醋甘遂":"甘遂","醋芫花":"芫花","醋商陆":"商陆","烫水蛭":"水蛭","炒僵蚕":"僵蚕","人参片":"人参","川贝":"川贝母","白芍片":"白芍","盐黄柏":"黄柏","焦栀子":"栀子","熟大黄":"大黄","茯苓块":"茯苓","茯苓片":"茯苓","杭白芍":"白芍"};
const escRE=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const norm=s=>String(s||"").normalize("NFKC").replace(/\r/g,"").replace(/([\u3400-\u9fff])[ \t]+(?=[\u3400-\u9fff])/g,"$1").replace(/：/g,":");
const canon=s=>{s=String(s||"").normalize("NFKC").trim();return alias[s]||s};
function parseDose(f){
 let a=[];
 if(f.source==="文档二")a=[...f.dose.matchAll(/([\p{Script=Han}]+(?:[（(][^）)]*[）)])?)\s*(\d+(?:\.\d+)?)(g|克)?/gu)].map(m=>({raw:m[1].replace(/[（(].*$/,""),dose:Number(m[2])}));
 else a=f.dose.split(/[，、；;。]/).map(s=>{let m=s.trim().match(/^(.+?)\s*(\d+(?:\.\d+)?)(?:\s*(?:g|克|枚|个|条|片|ml|mL))/);return m?{raw:m[1].trim(),dose:Number(m[2])}:null}).filter(Boolean);
 return a.map(x=>({...x,name:canon(x.raw)})).filter(x=>x.name&&x.name.length<18);
}
function createCatalog(data){
 const cleanName=n=>String(n||"").replace(/[（(][^）)]*[）)]$/,"").trim();
 const entries=data.map(f=>({...f,sourceName:f.name,name:cleanName(f.name),drugs:parseDose(f)}));const names=[...new Set(entries.map(f=>f.name))].sort((a,b)=>b.length-a.length||a.localeCompare(b,"zh"));const lex=new Map();
 entries.forEach(f=>f.drugs.forEach(d=>{lex.set(norm(d.raw),d.name);lex.set(norm(d.name),d.name)}));for(const [a,b] of Object.entries(alias)){if([...lex.values()].includes(b)){lex.set(norm(a),b);lex.set(norm(b),b)}}
 const freqs={};entries.forEach(f=>[...new Set(f.drugs.map(d=>d.name))].forEach(n=>freqs[n]=(freqs[n]||0)+1));
 const weight=n=>1+Math.log((entries.length+1)/((freqs[n]||0)+1));
 const drugPattern=new RegExp("("+[...lex.keys()].sort((a,b)=>b.length-a.length).map(escRE).join("|")+")\\s*(?:[（(][^()（）\\n]{0,14}[）)]\\s*)?[:：x×*]?\\s*(\\d+(?:\\.\\d+)?)\\s*(g|G|克|枚|片|条|个|ml|mL)?","gu");
 const nameLex=new Map();for(const f of entries){nameLex.set(norm(f.sourceName),f.name);nameLex.set(norm(f.name),f.name);const aliasName=f.sourceName.match(/[（(]([^）)]+)[）)]$/)?.[1];if(aliasName&&/^[\p{Script=Han}]{2,12}(?:汤|散|丸|饮|丹|煎)$/u.test(aliasName))nameLex.set(norm(aliasName),f.name)}
 const formulaPattern=new RegExp([...nameLex.keys()].sort((a,b)=>b.length-a.length).map(escRE).join("|"),"gu");
 return {entries,names,lex,weight,drugPattern,formulaPattern,nameLex};
}
const datesrc="(?:19|20)\\d{2}(?:年|[-./])\\s*\\d{1,2}(?:(?:月|[-./])\\s*\\d{1,2}日?)?月?";
function normalizeDate(s){const m=String(s||"").match(/((?:19|20)\d{2})(?:年|[-./])\s*(\d{1,2})(?:(?:月|[-./])\s*(\d{1,2}))?/);if(!m)return "";let y=+m[1],mo=+m[2],d=m[3]?+m[3]:null;if(mo<1||mo>12||d!==null&&(d<1||d>new Date(y,mo,0).getDate()))return "";return y+"-"+String(mo).padStart(2,"0")+(d!==null?"-"+String(d).padStart(2,"0"):"")}
const fields=[["name","姓名"],["sex","性别"],["birthYear","出生年份"],["age","年龄"],["cancerDate","发现癌症年月"],["stage","分期"],["pathology","病理"],["ihc","免疫组化"],["gene","基因检测"],["surgery","手术年月"],["firstVisit","初诊时间"],["visit","本次就诊时间"]];
const fieldLabels="患者姓名|病人姓名|姓名|性别|出生日期|出生年月|出生年份|出生年|年龄|确诊日期|确诊时间|发现癌症年月|发现癌症时间|发现肿瘤时间|诊断时间|临床分期|病理分期|肿瘤分期|分期|病理诊断|病理类型|术后病理|病理|免疫组化|IHC|基因检测|分子检测|基因突变|手术日期|手术时间|手术年月|初诊日期|初诊时间|首次就诊|就诊日期|就诊时间|处方日期|处方时间|复诊日期|复诊时间|本次就诊时间|诊断|主诉|现病史|既往史|治疗史|处方|主方|加方|用法|医师";
const endLabel=new RegExp("(?:\\s|[;；]|^)?(?:"+fieldLabels+")\\s*[:：]","i");
function capture(text,labels,multi=false){let re=new RegExp("(?:"+labels+")\\s*[:：]?\\s*","i"),m=re.exec(text);if(!m)return "";let rest=text.slice(m.index+m[0].length);let e=endLabel.exec(rest);if(e)rest=rest.slice(0,e.index);if(!multi)rest=rest.split(/\n|[;；]/)[0];else rest=rest.split(/\n(?=\s*(?:主诉|现病史|既往史|处方|诊断|医师|治疗方案))/)[0];return rest.replace(/^[\s:：;；]+|[\s;；]+$/g,"").slice(0,multi?1500:350)}
function dateNear(text,labels,before=false){let m=text.match(new RegExp("(?:"+labels+")[\\s:：，,]{0,12}("+datesrc+")","i"));if(!m&&before)m=text.match(new RegExp("("+datesrc+")[\\s，,。:：]{0,6}(?:"+labels+")","i"));return m?normalizeDate(m[1]):""}
function monthOnly(s){return s?s.slice(0,7):""}
function extractFields(raw){
 const t=norm(raw),out={};const n=capture(t,"患者姓名|病人姓名|姓名").match(/^[\u3400-\u9fff·]{2,8}/);out.name=n?n[0].replace(/(?:性别|年龄|男|女)$/,""):"";if(out.name.length<2||/^(患者|未知|未填写|无名|病人)/.test(out.name))out.name="";
 out.sex=(t.match(/性别\s*[:：]?\s*([男女])/)||[])[1]||"";
 out.birthYear=(t.match(/(?:出生日期|出生年月|出生年份|出生年|出生)\s*[:：]?\s*((?:19|20)\d{2})/)||[])[1]||"";
 let age=(t.match(/年龄\s*[:：]?\s*(\d{1,3})\s*岁?/)||[])[1]||"";out.age=age&&+age<=120?age:"";
 out.cancerDate=monthOnly(dateNear(t,"发现癌症年月|发现癌症时间|发现癌症|发现肿瘤时间|发现肿瘤|确诊日期|确诊时间|确诊|诊断时间",true));
 out.stage=capture(t,"临床分期|病理分期|肿瘤分期|分期");if(out.stage.length>100)out.stage=out.stage.slice(0,100);
 if(!out.stage){const m=t.match(/(?:^|[\s,，;；(（])((?:[cypra]{0,3})T[0-4xis][a-d]?\s*N[0-3x][a-c]?\s*M[01x][a-c]?)(?=[\s,，;；)）]|$)/i);if(m)out.stage=m[1]}
 out.pathology=capture(t,"病理诊断|病理类型|术后病理|病理结果|病理",true);out.ihc=capture(t,"免疫组化(?:结果)?|IHC",true);out.gene=capture(t,"基因检测(?:结果)?|分子检测(?:结果)?|基因突变",true);
 out.surgery=monthOnly(dateNear(t,"手术日期|手术时间|手术年月|手术",true));
 out.firstVisit=dateNear(t,"初诊日期|初诊时间|首次就诊|初诊",true);
 out.visit=dateNear(t,"本次就诊时间|就诊日期|就诊时间|处方日期|处方时间|复诊日期|复诊时间|门诊日期|门诊时间",false)||out.firstVisit;
 if(!out.visit&&/处方|中药|饮片/.test(t))out.visit=dateNear(t,"日期",false);
 return out;
}
function extractHerbs(raw,catalog){
 const text=norm(raw),map=new Map();catalog.drugPattern.lastIndex=0;
 for(const m of text.matchAll(catalog.drugPattern)){
   const name=catalog.lex.get(m[1]);const dose=Number(m[2]);if(!name||!Number.isFinite(dose)||dose<=0||dose>10000)continue;
   const vicinity=text.slice(Math.max(0,m.index-40),m.index+m[0].length+40);
   if(!m[3]&&!/处方|药味|饮片|剂量|克|\d\s*[gG]/.test(vicinity)&&!/[\u3400-\u9fff]{2,8}\s*\d+(?:\.\d+)?\s*[\u3400-\u9fff]{2,8}\s*\d+/.test(vicinity))continue;
   if(!map.has(name))map.set(name,{name,raw:m[1],doses:[],unit:m[3]||"未注明"});if(!map.get(name).doses.includes(dose))map.get(name).doses.push(dose);
 }
 return map;
}
function namesIn(text,catalog){catalog.formulaPattern.lastIndex=0;return [...new Set([...norm(text).matchAll(catalog.formulaPattern)].map(m=>catalog.nameLex.get(m[0])||m[0]))]}
function decompose(raw,catalog){
 const text=norm(raw);const observed=extractHerbs(text,catalog);
 const namedMain=namesIn(capture(text,"处方主方|主方"),catalog);const namedAdd=[...new Set([...text.matchAll(/(?:加用方剂|加方方剂|加方|合方)\s*[:：]?[^\S\n]*([^\n]+)/g)].flatMap(m=>namesIn(m[1].split(/(?:用法|医师|主方|处方日期)\s*[:：]/)[0],catalog)))];
 let explicit=namesIn(capture(text,"处方(?:名称|方名)?"),catalog);
 const direct=[...new Set([...namedMain,...namedAdd,...explicit])],used=new Set();
 const weight=catalog.weight,totalObserved=[...observed.keys()].reduce((s,n)=>s+weight(n),0);
 const score=f=>{
   const names=[...new Set(f.drugs.map(d=>d.name))],matched=names.filter(n=>observed.has(n));
   const denom=names.reduce((s,n)=>s+weight(n),0)||1,hit=matched.reduce((s,n)=>s+weight(n),0);
   const coverage=hit/denom,precision=hit/(totalObserved||1),doseMatch=matched.length?matched.reduce((sum,n)=>{let drug=f.drugs.find(x=>x.name===n),o=observed.get(n);return sum+(o.unit==="未注明"?0:Math.max(...o.doses.map(d=>Math.max(0,1-Math.abs(Math.log((d||1)/(drug.dose||1)))/2))))},0)/matched.length:0;
   const full=matched.length===names.length;
   const eligible=names.length>0&&(full&&matched.length>=2||matched.length>=Math.min(3,names.length)&&coverage>=.64);
   const value=.58*coverage+.29*precision+.09*doseMatch+.04*Math.min(matched.length/8,1);
   return {f,names,matched,coverage,precision,doseMatch,value,eligible};
 };
 const ranked=catalog.entries.map(score).sort((a,b)=>b.value-a.value||b.matched.length-a.matched.length||a.f.id-b.f.id);
 const bestByName=new Map();for(const x of ranked)if(!bestByName.has(x.f.name))bestByName.set(x.f.name,x);
 const result={main:"",adds:[],observed:[...observed.values()],residual:[],candidates:[],explicit:direct,ambiguous:[],notes:[]};
 const selected=new Set();
 function add(name,asMain=false){if(!name||selected.has(name)||!catalog.names.includes(name))return;selected.add(name);const x=bestByName.get(name);if(x)x.matched.forEach(n=>used.add(n));if(asMain)result.main=name;else result.adds.push(name)}
 if(namedMain.length)add(namedMain[0],true);else if(explicit.length)add(explicit[0],true);else if(ranked[0]?.eligible)add(ranked[0].f.name,true);
 for(const n of [...namedMain.slice(1),...namedAdd,...explicit.slice(1)])if(n!==result.main)add(n);
 // Secondary hypotheses only when a candidate explains additional observed herbs.
 if(result.main){for(let guard=0;guard<catalog.names.length;guard++){
   const options=ranked.filter(x=>!selected.has(x.f.name)&&x.eligible&&x.coverage>=.70).map(x=>{let residual=x.matched.filter(n=>!used.has(n));let w=residual.reduce((s,n)=>s+weight(n),0);return {...x,residual,w,addscore:w*(.6+.4*x.coverage)+.1*x.doseMatch}}).filter(x=>x.residual.length>=Math.min(2,x.names.length)&&x.residual.length>=Math.ceil(x.names.length*.25)).sort((a,b)=>b.addscore-a.addscore||b.coverage-a.coverage||a.f.id-b.f.id);
   if(!options.length)break;const pick=options[0];if(options[1]&&Math.abs(pick.addscore-options[1].addscore)<.25&&pick.f.name!==options[1].f.name)result.ambiguous.push(options[1].f.name);add(pick.f.name);
 }}
 result.residual=[...observed.keys()].filter(n=>!used.has(n));
 result.candidates=[...bestByName.values()].filter(x=>x.eligible||direct.includes(x.f.name)).slice(0,25).map(x=>({name:x.f.name,matched:x.matched.length,total:x.names.length,coverage:Math.round(x.coverage*100),score:Math.round(x.value*100),source:x.f.source}));
 if(!result.main)result.notes.push("未形成可靠主方候选；请核对原始处方药味与剂量。");
 if(result.main&&!direct.includes(result.main))result.notes.push("主方由药味重合度推定，不等于原处方实际方名。");
 if(result.residual.length)result.notes.push("存在未被候选方解释的药味；不能保证加方全部识别。");
 if(result.adds.length)result.notes.push("加方为既有处方的回顾性候选，须人工核对；不是加药建议。");
 if(result.candidates.length>1&&result.candidates[0].score-result.candidates[1].score<5)result.notes.push("前两名得分接近，存在非唯一拆解。");
 result.ambiguous=[...new Set(result.ambiguous)].filter(x=>!selected.has(x));return result;
}
function groupPages(pages,catalog){
 const groups=[];let g=null;
 for(const p of pages){if(!p.text?.trim())continue;const f=extractFields(p.text),prev=g?.fields;const different=prev&&((f.name&&prev.name&&f.name!==prev.name)||(f.name&&prev.name===f.name&&f.birthYear&&prev.birthYear&&f.birthYear!==prev.birthYear)||(f.name&&prev.name===f.name&&f.sex&&prev.sex&&f.sex!==prev.sex)||(f.visit&&prev.visit&&f.visit!==prev.visit));
  if(!g||p.split||different){g={id:"draft-"+groups.length+"-"+p.id,pages:[],fields:{},conflicts:[],reviewed:false,priorHint:""};if(!f.name&&groups.length&&!p.split)g.priorHint=groups.at(-1).fields.name||"";groups.push(g)}
  g.pages.push(p);for(const [key] of fields){if(!f[key])continue;if(!g.fields[key])g.fields[key]=f[key];else if(g.fields[key]!==f[key]){if(!g.conflicts.includes(key))g.conflicts.push(key);if(["ihc","gene","pathology"].includes(key)&&!g.fields[key].includes(f[key]))g.fields[key]+="；"+f[key]}}
 }
 for(const g of groups){const t=g.pages.map(p=>p.text).join("\n");const d=decompose(t,catalog);g.match=d;g.main=d.main;g.adds=d.adds.slice();g.fields.visit=g.fields.visit||g.fields.firstVisit||"";g.patientId="";g.source=g.pages.map(p=>p.label).join("；");}
 return groups;
}
root.TCMCase={createCatalog,parseDose,extractFields,extractHerbs,decompose,groupPages,fields,normalizeDate,canon,norm};
})(typeof window!=="undefined"?window:globalThis);
