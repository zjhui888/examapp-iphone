'use strict';
const DOSE_NAME_ALIASES={'5-FU':'氟尿嘧啶','氟尿嘧啶 / 5-FU':'氟尿嘧啶','亚叶酸':'亚叶酸钙','亚叶酸（原表“四氢叶酸”）':'亚叶酸钙','溶剂型紫杉醇':'紫杉醇','白蛋白紫杉醇':'白蛋白结合型紫杉醇','曲妥珠单抗（静脉）':'曲妥珠单抗','帕妥珠单抗（静脉）':'帕妥珠单抗','恩考芬尼':'康奈非尼','重组人血小板生成素（rhTPO）':'重组人血小板生成素'};
function doseName(raw){return DOSE_NAME_ALIASES[raw]||String(raw).replace(/（(?:静脉|口服|皮下|5-FU)）/g,'');}
let doseCatalogCache=null;
function allDoseRecords(){
 if(doseCatalogCache)return doseCatalogCache;
 const records=[...SOURCE_DOSES];
 for(const r of REGIMENS)for(const [name,dose,day] of r.rows){
  if(!name||!dose||/暂无|待核|未给/.test(dose))continue;
  const route=/口服/.test(day)?'口服':/肌内/.test(day)?'肌内注射':/皮下/.test(day)?'皮下注射':/静脉/.test(day)?'静脉给药':'该行未单列途径，须结合原页及具体制剂核对';
  records.push({id:r.id+'-'+records.length,name:doseName(name),aliases:[name],form:/溶剂型/.test(name)?'溶剂型':/白蛋白/.test(name)?'白蛋白结合型':'按原方案制剂',group:'抗肿瘤方案',cancer:r.cancer,setting:r.name+'；'+r.setting,dose,route,schedule:day,course:r.cycle,notes:r.monitor+' '+r.note,source:r.source,review:'方案原页已核对'});
 }
 const unique=new Map();for(const r of records){const key=[doseName(r.name),r.form,r.setting,r.dose,r.schedule,r.source.doc,r.source.pdf.join(',')].join('|');if(!unique.has(key))unique.set(key,r);}
 doseCatalogCache=[...unique.values()];return doseCatalogCache;
}
function dosesForDrug(name){const canonical=doseName(name);return allDoseRecords().filter(r=>doseName(r.name)===canonical||(r.aliases||[]).some(a=>doseName(a)===canonical));}
function drugSourceLocations(row){
 const keys=[row.name,...row.aliases],found=[];for(const k of keys){const entry=FULL_GUIDE_INDEX.locations[k]||FULL_GUIDE_INDEX.locations[doseName(k)];if(entry)found.push(...entry.pages);}
 const unique=new Map();for(const p of found)unique.set(p.doc+':'+p.pdf,p);return [...unique.values()].slice(0,12);
}
function renderDrugUsage(row){
 const records=dosesForDrug(row.name),locations=drugSourceLocations(row);
 return `<section class="drug-dose-status"><h4>用法用量 · 按情境分别看</h4>${records.length?`<p class="small">已关联${records.length}条原页用法。不同病种、制剂、联合方案及治疗阶段不可相互替换。</p>${records.map(doseSourceCard).join('')}`:'<p class="dose-pending"><b>规范剂量尚未确认。</b>已对29本指南全文建立位置索引；出现药名、研究剂量或制剂规格不等于已得到可用的规范用量。请结合对应指南原文及实际产品说明书核对。</p>'}${locations.length?`<details class="dose-locations"><summary>29本指南中的原文定位（不是剂量确认）</summary><ul>${locations.map(p=>`<li>${escapeHTML(GUIDE_DOCS.find(d=>d.id===p.doc)?.name||p.doc)} · 文件第${p.pdf}页${p.doseNearby?' · 附近有剂量文字，尚须核对归属':''}</li>`).join('')}</ul></details>`:'<p class="small">全文识别索引未定位到本名称的可靠位置；别名及扫描识别误差仍须人工检查，不代表指南确定未提及。</p>'}${renderDrugClinicalLinks(row)}</section>`;
}
