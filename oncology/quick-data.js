'use strict';
/* Shortcuts encode only the findings explicitly chosen by the reader. */
const QUICK_PROFILES={
 breast:[['HR阳性 / HER2阴性',{hr:'HR阳性',her2:['IHC0','低表达（IHC1+或IHC2+/ISH−）']}],['HER2阳性',{her2:'高表达（IHC3+或IHC2+/ISH+）'}],['三阴性（HR阴性 / HER2阴性）',{hr:'HR阴性',her2:['IHC0','低表达（IHC1+或IHC2+/ISH−）']}],['HR阴性 / HER2低表达',{hr:'HR阴性',her2:'低表达（IHC1+或IHC2+/ISH−）'}]],
 crc:[['MSI-H / dMMR',{msi:'MSI-H / dMMR'}],['MSS / pMMR，RAS / BRAF双野生',{msi:'MSS / pMMR',ras:'野生型',braf:'野生型'}],['MSS / pMMR，RAS突变、BRAF野生',{msi:'MSS / pMMR',ras:'突变阳性',braf:'野生型'}],['MSS / pMMR，RAS野生、BRAF V600E',{msi:'MSS / pMMR',ras:'野生型',braf:'V600E'}]],
 headneck:[['PD-L1 CPS≥1',{}, {method:'CPS',min:1,max:101}],['PD-L1 CPS<1',{}, {method:'CPS',min:0,max:1}]]
};
const QUICK_PAST={
 egfr:['EGFR靶向药',['egfrused'],['egfrtki']],alk:['ALK靶向药',['alkused'],['alktki']],platinum:['含铂化疗',['platinumused'],['platinum']],immune:['免疫治疗',['immuneused'],['immunefail']],trast:['曲妥珠单抗',['trast'],['trastfail']],hertki:['HER2-TKI',['tkiused'],['tki']],tax:['紫杉类',['taxused'],['taxfail']],endo:['TAM / AI等内分泌',['endocrine'],['aifail']],cdk:['CDK4/6抑制剂',['endocrine','cdkused'],['cdkfail']],oxali:['奥沙利铂 / FOLFOX',['oxali'],[]],irino:['伊立替康 / FOLFIRI',['irino'],[]],arpi:['ARPI',['arpiused'],['arpifail']],doc:['多西他赛',['docused'],['docfail']],adc:['ADC药物',['adcused'],['adcfail']],ritux:['足量利妥昔＋蒽环初治',['rituxused'],['ritux']]
};
const QUICK_PAST_BY_CANCER={lung:['egfr','alk','platinum','immune','adc'],breast:['trast','hertki','tax','endo','cdk','immune','adc'],crc:['oxali','irino','immune'],gastric:['trast','platinum','immune','adc'],esophagus:['platinum','immune','adc'],bile:['platinum','immune'],prostate:['arpi','doc'],lymphoma:['ritux','adc'],urothelial:['platinum','immune','adc']};
const LOOKUP_ALIASES={encorafenib:['恩考芬尼','encorafenib'],osimertinib:['osimertinib'],alectinib:['alectinib'],lorlatinib:['lorlatinib'],fluorouracil:['5FU','5-FU','fluorouracil'],leucovorin:['LV','leucovorin'],pembrolizumab:['K药','pembrolizumab'],nivolumab:['O药','nivolumab'],tdxd:['T-DXd','T-DX-d','DS-8201','trastuzumab deruxtecan'],tdm1:['T-DM1','ado-trastuzumab emtansine'],sacituzumab:['SG','sacituzumab govitecan'],naliri:['nal-IRI','irinotecan liposome'],nabpaclitaxel:['nab-paclitaxel','paclitaxel albumin'],tas102:['TAS-102','trifluridine tipiracil']};
