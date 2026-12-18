'use strict';
// Pure arithmetic teaching helpers. They do not choose a regimen or issue orders.
function boundedNumber(value,label,min,max){
 if(value===null||value===undefined||String(value).trim()==='')throw new Error('请填写'+label+'，并确认单位。');
 const n=Number(value);if(!Number.isFinite(n)||n<min||n>max)throw new Error(label+'超出本工具范围（'+min+'–'+max+'）。请人工核对，不自动截断。');return n;
}
function adultAge(value){return boundedNumber(value,'年龄（周岁）',18,110);}
function mosteller(height,weight){const h=boundedNumber(height,'身高（cm）',100,230),w=boundedNumber(weight,'体重（kg）',20,250);return Math.sqrt(h*w/3600);}
function surfaceDose(height,weight,rate){return mosteller(height,weight)*boundedNumber(rate,'已选方案规定剂量（mg/m²）',0.001,5000);}
function absoluteGfr(indexed,bsa){return boundedNumber(indexed,'eGFR（mL/min/1.73m²）',1,200)*boundedNumber(bsa,'体表面积（m²）',0.5,4)/1.73;}
function calvertDose(auc,gfr){return boundedNumber(auc,'目标AUC',1,7.5)*(boundedNumber(gfr,'已确认绝对GFR（mL/min）',15,125)+25);}
function nutritionEstimate({age,weight,activity,risk,intakeEnergy,intakeProtein}){
 adultAge(age);const w=boundedNumber(weight,'评估后的体重/干体重（kg）',20,200);
 if(risk!=='none')throw new Error('存在或尚未排除特殊风险，停止套用通用目标。请营养专科结合器官功能、液体及再喂养风险评估。');
 if(!['bed','active'].includes(activity))throw new Error('请选择活动状态。');
 const e=boundedNumber(intakeEnergy,'现有每日总能量（kcal）',0,6000),p=boundedNumber(intakeProtein,'现有每日总蛋白（g）',0,350);
 const lo=activity==='bed'?20:25,hi=activity==='bed'?25:30;
 return {energy:[lo*w,hi*w],protein:[w,1.5*w],water:[30*w,40*w],energyGap:[Math.max(0,lo*w-e),Math.max(0,hi*w-e)],proteinGap:[Math.max(0,w-p),Math.max(0,1.5*w-p)],dietFatEnergy:[0.2*lo*w,0.3*hi*w]};
}
function oralProductVolumes(estimate,energyPer100,proteinPer100){const e=boundedNumber(energyPer100,'产品每100mL能量（kcal）',1,400),p=boundedNumber(proteinPer100,'产品每100mL蛋白（g）',0.1,30);return {energyMl:estimate.energyGap.map(x=>x/e*100),proteinMl:estimate.proteinGap.map(x=>x/p*100)};}
function labGrade(type,value,lln){
 const n=boundedNumber(value,type==='hb'?'Hb（g/L）':'计数（×10⁹/L）',0,type==='hb'?250:2000);
 if(type==='anc'){const lower=boundedNumber(lln,'ANC正常下限',1.5,3);return n<0.5?4:n<1?3:n<1.5?2:n<lower?1:0;}
 if(type==='plt'){const lower=boundedNumber(lln,'血小板正常下限',100,200);return n<25?4:n<50?3:n<75?2:n<lower?1:0;}
 if(type==='hb'){const lower=boundedNumber(lln,'Hb正常下限',100,180);return n<80?3:n<100?2:n<lower?1:0;}
 throw new Error('未知检验类型');
}
