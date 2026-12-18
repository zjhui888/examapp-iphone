'use strict';
const METASTASIS={
  "lung": {
    "rows": [
      [
        "肺腺癌",
        "常见周围型，但也可为中央型；可侵胸膜或经肺门、纵隔结播散。",
        "与鳞癌相比，转移队列中脑、骨受累较多；也可累及肝、肾上腺、对侧肺和胸膜。",
        "周围型不是低风险。明确恶性胸腔积液、胸膜结节属胸内转移（M1a），不等同原发灶直接侵胸壁。"
      ],
      [
        "肺鳞癌",
        "经典多在中央大支气管，易伴腔内肿块、阻塞性肺炎或肺不张；也可以起于肺外周。",
        "同样能转移到骨、肝、脑、肾上腺等；人群研究中脑转移相对少于腺癌，不是不会发生。",
        "中央/周围是影像定位，不是病理诊断，也不能据此决定免不免做脑部评估。"
      ],
      [
        "小细胞肺癌（SCLC）",
        "常见肺门/中央肿块伴纵隔淋巴结受累，也有周围型。",
        "早期血行播散倾向明显；注意肝、脑、骨，部分累及骨髓。",
        "脑部评估及局限/广泛期判断不能照搬非小细胞肺癌。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/27987285/"
      ],
      [
        "原始研究 2",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7248315/"
      ],
      [
        "NCI临床综述 3",
        "https://www.cancer.gov/types/lung/hp/non-small-cell-lung-treatment-pdq"
      ],
      [
        "NCI临床综述 4",
        "https://www.cancer.gov/types/lung/hp/small-cell-lung-treatment-pdq"
      ]
    ]
  },
  "breast": {
    "rows": [
      [
        "激素受体阳性/HER2阴性",
        "同侧腋窝、内乳及锁骨周围等区域结仍须评估。",
        "骨为典型部位，也会累及肺/胸膜、肝、脑。",
        "受体分组不能完全等同转录组Luminal A/B。"
      ],
      [
        "HER2阳性",
        "可同时激素受体阳性或阴性。",
        "部分队列相比Luminal A肝、肺、脑受累较多。",
        "既往抗HER2治疗与随访长短会影响观察结果。"
      ],
      [
        "三阴性乳腺癌（TNBC）",
        "雌激素受体、孕激素受体及HER2均阴性。",
        "基底样队列较偏肺、脑和远处淋巴结，骨相对少。",
        "三阴性与基底样并非同义，无症状者不能按分型自动推定脑转移。"
      ],
      [
        "浸润性小叶癌 vs 非特殊型浸润癌",
        "这是组织学比较，不是受体分组。",
        "小叶癌相对更倾向胃肠、卵巢和部分队列中的腹膜；非特殊型肺/胸膜受累相对多。",
        "乳腺小叶癌患者胃肠或附件有新灶，病理鉴别转移和第二原发。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://ascopubs.org/doi/10.1200/jco.2009.25.9820"
      ],
      [
        "原始研究 2",
        "https://pubmed.ncbi.nlm.nih.gov/28757653/"
      ]
    ]
  },
  "gastric": {
    "rows": [
      [
        "Lauren肠型腺癌",
        "先看胃周及相应血管旁淋巴引流。",
        "全国登记队列比弥漫型更偏肝转移，也可腹膜播散。",
        "不能因肠型而排除腹膜病灶。"
      ],
      [
        "Lauren弥漫型腺癌",
        "可弥漫浸润胃壁；低黏附/印戒细胞形态须按实际病理写。",
        "较肠型更偏腹膜，关注网膜、盆腔及卵巢。",
        "微小种植可不显影，疑似病灶不能写成已证实。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://www.sciencedirect.com/science/article/abs/pii/S1877782120301806"
      ]
    ]
  },
  "crc": {
    "rows": [
      [
        "普通腺癌",
        "结肠沿肠系膜引流；低位直肠还要看侧方盆腔。",
        "肝、肺、腹膜；直肠相比结肠更需留意肺等腹外病灶。",
        "原发肠段影响引流和分期，不从转移灶反推。"
      ],
      [
        "黏液腺癌",
        "细胞外黏液丰富，需区别局灶黏液成分。",
        "相比普通腺癌更常见腹膜播散，也可到肝、肺。",
        "关注腹水、网膜增厚、小腹膜结节。"
      ],
      [
        "印戒细胞癌",
        "少见组织学诊断，不是看到少量印戒成分就同类。",
        "比较研究提示偏腹膜，亦可有广泛淋巴受累。",
        "组织学和左/右原发部位不是同一变量。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/24504447/"
      ]
    ]
  },
  "esophagus": {
    "rows": [
      [
        "食管鳞癌",
        "胸段常见；黏膜下纵向淋巴网络可致颈、胸、腹多站及跳跃性受累。",
        "肝、肺和远处结均可受累。",
        "结站是否区域结须按原发位置及采用的分期体系。"
      ],
      [
        "食管腺癌",
        "多见于远端/胃食管结合部；关注下纵隔、胃左和腹腔相关结。",
        "也有肝肺转移；尸检队列较鳞癌更多见腹膜和骨受累。",
        "尸检反映疾病终程，而非初诊概率。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/33132653/"
      ],
      [
        "NCI临床综述 2",
        "https://www.cancer.gov/types/esophageal/hp/esophageal-treatment-pdq"
      ]
    ]
  },
  "liver": {
    "rows": [
      [
        "肝细胞癌（HCC）",
        "肝内播散可伴门静脉或肝静脉癌栓。",
        "肝外转移队列中肺较常见，亦有淋巴结、骨和肾上腺。",
        "将癌栓、普通血栓及肝外转移分开。"
      ],
      [
        "肝内胆管癌（iCCA）",
        "源于肝内胆管，区域结及切缘分别评估。",
        "可肝内复发及肺等肝外播散；术后胆道队列肝肺并见较突出。",
        "不是肝细胞癌亚型，治疗归胆道路径。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC4065897/"
      ],
      [
        "原始研究 2",
        "https://pubmed.ncbi.nlm.nih.gov/35837169/"
      ]
    ]
  },
  "bile": {
    "rows": [
      [
        "肝内胆管癌",
        "注意切缘、肝内复发与新发灶。",
        "术后比较队列中肝、肺复发均需关注。",
        "这是按原发部位比较。"
      ],
      [
        "肝门及远端胆管癌",
        "肝门与远端的邻近器官、区域结、切除方式各不相同。",
        "同队列腹膜复发突出。",
        "不把小队列比例直接用到个体。"
      ],
      [
        "胆囊癌",
        "胆囊床、直接肝侵犯和肝门结分开评估。",
        "肝门区域复发较突出，也可见肝及腹膜受累。",
        "肝门局部复发不等于肝实质远处转移。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/35837169/"
      ]
    ]
  },
  "pancreas": {
    "rows": [
      [
        "胰腺导管腺癌",
        "胰头病变可致胆道梗阻，血管受侵影响切除可行性。",
        "肝、肺、腹膜；ESPAC-4术后肝限局复发较肺限局复发更多且更早。",
        "胰床局部复发不等于远处播散。"
      ],
      [
        "胰腺神经内分泌肿瘤",
        "结合分化、级别、受体和功能性。",
        "肝较常见，也可累及骨、肺或非区域结。",
        "不能仅凭肝转移判病理，不沿用导管癌用药。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://jamanetwork.com/journals/jamasurgery/fullarticle/2749409"
      ],
      [
        "NCI临床综述 2",
        "https://www.cancer.gov/types/pancreatic/hp/pnet-treatment-pdq"
      ]
    ]
  },
  "renal": {
    "rows": [
      [
        "透明细胞肾细胞癌",
        "可沿肾静脉延伸至下腔静脉形成癌栓。",
        "已转移并行系统治疗队列中肺、肾上腺、脑及胰腺受累相对突出。",
        "静脉癌栓不等同远处转移。"
      ],
      [
        "乳头状肾细胞癌",
        "淋巴结受累相对突出。",
        "同队列结和腹膜相对更多，也有骨、肺。",
        "区分区域和非区域结。"
      ],
      [
        "嫌色细胞肾细胞癌",
        "属独立病理实体。",
        "同队列肝相对多、肺相对少；三型均可到骨。",
        "不能据已转移人群推算整个组织型的肝转移概率。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2775361"
      ]
    ]
  },
  "prostate": {
    "rows": [
      [
        "腺泡型前列腺腺癌",
        "可突破包膜或侵犯精囊，区域首先看盆腔结。",
        "脊柱、骨盆等轴骨典型成骨性，也可见非区域结及内脏灶。",
        "成骨性不是证明病灶来源的充分证据。"
      ],
      [
        "小细胞/神经内分泌前列腺癌",
        "可初发，亦可在雄激素通路治疗后出现，可与腺癌混合。",
        "可累及内脏、骨、结，内脏病灶特别值得关注。",
        "疾病负荷与前列腺特异抗原（PSA）不相称是线索，不是病理诊断。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/31525487/"
      ],
      [
        "NCI临床综述 2",
        "https://www.cancer.gov/types/prostate/hp/prostate-treatment-pdq"
      ]
    ]
  },
  "ovary": {
    "rows": [
      [
        "浆液性癌（尤其高级别）",
        "高级别常与输卵管伞端相关；腹膜、网膜、膈面及腹主动脉旁结可受累。",
        "还可累及胸膜、肺或肝实质；腹膜表面病灶本身不写Ⅳ期。",
        "肝/脾包膜与实质转移分开；胸水细胞学阳性为FIGO IVA。"
      ],
      [
        "透明细胞癌",
        "与内膜样、浆液性癌区分。",
        "完整切除后复发也可见腹膜播散。",
        "术后资料不代表初诊概率。"
      ],
      [
        "原发卵巢黏液癌",
        "双侧或伴腹膜黏液样病变，注意胃肠/阑尾来源。",
        "术后队列远处器官复发相对突出，仍可有腹膜灶。",
        "确认原发后再匹配治疗。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/39585874/"
      ],
      [
        "NCI临床综述 2",
        "https://www.cancer.gov/types/ovarian/hp/ovarian-epithelial-treatment-pdq"
      ]
    ]
  },
  "cervix": {
    "rows": [
      [
        "鳞癌与常见宫颈腺癌",
        "均可侵阴道、宫旁和盆壁，累及盆腔和腹主动脉旁结。",
        "均可转移至肺、肝或骨。",
        "腹主动脉旁结在FIGO 2018归IIIC2，不能仅凭此写IVB。"
      ],
      [
        "胃型腺癌",
        "属于人乳头瘤病毒（HPV）非依赖型，不是胃癌转移。",
        "病理系列记录卵巢、网膜和腹膜病灶。",
        "附件有灶需结合形态和免疫组化辨原发。"
      ],
      [
        "高级别神经内分泌癌",
        "包括小细胞和大细胞等。",
        "远处首次复发可见肺、肝，亦有腹膜、脑和骨。",
        "不能照搬普通鳞癌及小细胞肺癌的筛查概率。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC6053682/"
      ],
      [
        "原始研究 2",
        "https://pubmed.ncbi.nlm.nih.gov/26457350/"
      ],
      [
        "NCI临床综述 3",
        "https://www.cancer.gov/types/cervical/hp/cervical-treatment-pdq"
      ]
    ]
  },
  "urothelial": {
    "rows": [
      [
        "普通尿路上皮癌",
        "肌层侵犯与盆腔结受累分开；上尿路依原发部位判断区域结。",
        "远处结、肺、骨、肝均常见。",
        "原发部位与组织学变异分别记录。"
      ],
      [
        "浆细胞样变异",
        "常呈弥漫性软组织、筋膜浸润。",
        "单中心资料提示腹膜播散突出。",
        "术后腹水、腹膜异常应排查，但不凭组织型定分期。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/23159581/"
      ],
      [
        "NCI临床综述 2",
        "https://www.cancer.gov/types/bladder/hp/bladder-treatment-pdq"
      ]
    ]
  },
  "npc": {
    "rows": [
      [
        "未分化非角化型",
        "常累及咽后及颈结，可侵犯咽旁、颅底。",
        "美国登记队列中骨最常见，骨、肝受累突出。",
        "高发区病理构成不同，不能照搬登记比例。"
      ],
      [
        "角化型等其他类型",
        "也能累及颈结、颅底和鼻旁结构。",
        "同队列角化型肺受累相对突出，骨仍常见。",
        "用原病理报告确定组织学，不由器官反推。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC7476823/"
      ]
    ]
  },
  "headneck": {
    "rows": [
      [
        "HPV相关口咽鳞癌",
        "扁桃体/舌根小病灶可先以颈部结显现。",
        "肺常见，亦见骨、肝；部分队列见远期播散。",
        "肺内鳞癌也可能为第二原发，单靠肺p16阳性不能确认同源。"
      ],
      [
        "HPV非相关口咽鳞癌或其他头颈鳞癌",
        "口腔、下咽、喉区域淋巴引流不同。",
        "肺也常见，没有可靠的器官模式区分HPV状态。",
        "原发亚区和HPV状态均需单独标注。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/25742025/"
      ],
      [
        "原始研究 2",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC5752439/"
      ]
    ]
  },
  "endometrium": {
    "rows": [
      [
        "子宫内膜样癌",
        "低级别早期多局限；看肌层、宫颈间质、淋巴血管间隙。",
        "阴道残端可局部复发；远处包括肺。",
        "残端、盆腔结和肺灶分开记录。"
      ],
      [
        "浆液性癌与透明细胞癌",
        "高危组织学不等同分子分型。",
        "比较资料比低分化内膜样癌更常腹膜受累；浅肌层侵犯仍可有网膜灶。",
        "不能用肌层侵犯浅排除宫外病变。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/21412164/"
      ],
      [
        "原始研究 2",
        "https://pubmed.ncbi.nlm.nih.gov/27668395/"
      ]
    ]
  },
  "net": {
    "rows": [
      [
        "消化道或胰腺神经内分泌肿瘤",
        "小肠可先出现肠系膜结；胰腺按原发部位判断区域。",
        "全国队列胃肠/胰腺来源以肝为主，其次远处结。",
        "分化、级别、原发部位分别报告。"
      ],
      [
        "肺神经内分泌肿瘤及低分化癌",
        "区分典型/不典型类癌、大细胞神经内分泌癌、小细胞肺癌。",
        "不含小细胞肺癌的登记分组中肝、骨、脑、肺分布较分散。",
        "组平均不用于某个类癌；不能仅凭Ki-67将高增殖高分化肿瘤归为低分化癌。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pubmed.ncbi.nlm.nih.gov/33227805/"
      ],
      [
        "原始研究 2",
        "https://pubmed.ncbi.nlm.nih.gov/29733523/"
      ]
    ]
  },
  "melanoma": {
    "rows": [
      [
        "皮肤型与肢端型",
        "卫星灶、在途病灶及区域结分别记录。",
        "可到皮肤软组织、肺、肝、脑；中国队列未显示肢端与非肢端皮肤型复发器官分布有明确差异。",
        "不要拿原发皮肤位置推定远处器官。"
      ],
      [
        "黏膜型",
        "鼻腔鼻窦、肛直肠、外阴阴道等局部扩展不同。",
        "队列较皮肤型更偏内脏；可包括肺、肝。",
        "不能外推到每一个黏膜亚区。"
      ],
      [
        "葡萄膜型",
        "源于脉络膜、睫状体或虹膜。",
        "有明显肝趋向，也可到肺、骨或皮下。",
        "无皮肤或结病变也不能排除。"
      ]
    ],
    "refs": [
      [
        "原始研究 1",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC6942369/"
      ],
      [
        "NCI临床综述 2",
        "https://www.cancer.gov/types/eye/hp/intraocular-melanoma-treatment-pdq"
      ]
    ]
  },
  "sarcoma": {
    "rows": [
      [
        "骨肉瘤",
        "原发骨及同一骨内分离的跳跃灶需分别记录。",
        "先看肺，也见其他骨。",
        "肺小结节不能只凭病史认定为转移。"
      ],
      [
        "黏液样脂肪肉瘤",
        "是软组织肉瘤的一种，而非所有脂肪肉瘤。",
        "除肺外，留意骨、软组织和腹腔。",
        "不能照搬所有肉瘤只优先看肺的思路。"
      ],
      [
        "胃肠间质瘤（GIST）",
        "多源于胃肠壁，肿瘤破裂与切缘是不同信息。",
        "常见肝或腹腔种植。",
        "按各自危险度和分子分型，不照搬骨肉瘤。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/bone/hp/osteosarcoma-treatment-pdq"
      ],
      [
        "原始研究 2",
        "https://pubmed.ncbi.nlm.nih.gov/18097662/"
      ],
      [
        "NCI临床综述 3",
        "https://www.cancer.gov/types/soft-tissue-sarcoma/hp/gist-treatment-pdq"
      ]
    ]
  },
  "gynrare": {
    "rows": [
      [
        "妊娠绒毛膜癌",
        "子宫病灶可出血，亦可在非葡萄胎妊娠后出现。",
        "血行到肺、脑、肝，亦可见阴道受累。",
        "用滋养细胞肿瘤体系，肺与脑/肝病灶分期意义不同。"
      ],
      [
        "胎盘部位/上皮样滋养细胞肿瘤（PSTT/ETT）",
        "可表现为子宫/宫颈肿物，人绒毛膜促性腺激素（hCG）不成比例地低。",
        "可有盆腔、淋巴结或肺受累。",
        "不能用低hCG排除子宫外病灶，也不机械套用绒癌风险评分。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/gestational-trophoblastic/hp/gtd-treatment-pdq"
      ]
    ]
  },
  "lymphoma": {
    "rows": [
      [
        "弥漫大B细胞淋巴瘤",
        "可在淋巴结内或结外起病。",
        "可累及胃肠、骨髓或其他器官。",
        "原发中枢神经系统淋巴瘤与全身淋巴瘤继发脑受累应区分。"
      ],
      [
        "胃黏膜相关淋巴组织淋巴瘤与滤泡性淋巴瘤",
        "胃型可局限胃；滤泡性常累及多个结区。",
        "滤泡性可累及骨髓。",
        "不要用实体瘤TNM描述。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/lymphoma/hp/aggressive-b-cell-lymphoma-treatment-pdq"
      ],
      [
        "NCI临床综述 2",
        "https://www.cancer.gov/types/lymphoma/hp/indolent-b-cell-lymphoma-treatment-pdq"
      ]
    ]
  },
  "hematology": {
    "rows": [
      [
        "急性淋巴细胞白血病（ALL）",
        "以骨髓、血液为主。",
        "可累及中枢神经系统、睾丸。",
        "按白血病风险及治疗状态判断，不用TNM。"
      ],
      [
        "急性髓系白血病（AML）",
        "以骨髓、血液为主。",
        "可有皮肤、骨膜或硬膜外等髓外病灶。",
        "髓系肉瘤可先于明确骨髓诊断，不当成实体瘤转移。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/leukemia/hp/adult-all-treatment-pdq"
      ],
      [
        "NCI临床综述 2",
        "https://www.cancer.gov/types/leukemia/hp/adult-aml-treatment-pdq"
      ]
    ]
  },
  "myeloma": {
    "rows": [
      [
        "多发性骨髓瘤",
        "常出现多处骨髓受累与溶骨性骨损害。",
        "可有骨外软组织病灶。",
        "区分骨病灶直接向外扩展与独立髓外病灶。"
      ],
      [
        "孤立性浆细胞瘤",
        "可起于单个骨病灶或髓外部位。",
        "若发现多灶或系统性表现应重新评估。",
        "不能把一处病灶直接等同于多发性骨髓瘤。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/myeloma/hp/myeloma-treatment-pdq"
      ]
    ]
  }
};
const PRECISION={
  "lung": {
    "rows": [
      [
        "EGFR 19号外显子缺失或L858R",
        "奥希替尼等第三代表皮生长因子受体酪氨酸激酶抑制剂（EGFR-TKI）抑制持续活化受体。",
        "晚期一线、切除后辅助、不可切除Ⅲ期根治放化疗后各有独立证据与用药条件。"
      ],
      [
        "EGFR 20号外显子插入",
        "埃万妥单抗为EGFR/MET双抗，可与卡铂＋培美曲塞用于美国获批的晚期一线；舒沃替尼为抑制异常EGFR激酶的小分子。",
        "舒沃替尼中国公告涵盖既往含铂进展或不耐受病例；不能照搬常见敏感突变方案。"
      ],
      [
        "EGFR-TKI治疗后进展",
        "复检耐药，例如一/二代后T790M可走第三代靶向；依沃西单抗同时结合PD-1与VEGF-A，配卡铂/培美曲塞有中国相应适应证。",
        "先区分局部进展、组织转化及驱动变化；并非任意PD-1抗体都可替代。"
      ],
      [
        "ALK融合",
        "阿来替尼、洛拉替尼、布格替尼等抑制融合ALK信号。",
        "用药需结合中枢病灶、既往抑制剂与耐药变异；融合不等于任意点突变。"
      ],
      [
        "ROS1融合",
        "恩曲替尼、克唑替尼或瑞普替尼阻断融合激酶。",
        "脑转移和既往ROS1抑制剂会改变选药；不按ROS1高表达替代融合报告。"
      ],
      [
        "RET融合",
        "塞普替尼或普拉替尼抑制RET融合信号。",
        "肺癌RET融合与甲状腺髓样癌RET突变是不同条件。"
      ],
      [
        "MET 14号外显子跳跃",
        "谷美替尼、卡马替尼、特泊替尼等抑制MET激酶；该跳跃减少MET蛋白降解。",
        "不是任意MET扩增或蛋白高表达，境内外药物适应证各查。"
      ],
      [
        "BRAF V600E",
        "达拉非尼（BRAF抑制剂）＋曲美替尼（MEK抑制剂）双重阻断丝裂原活化蛋白激酶（MAPK）通路。",
        "非V600E不照搬；结直肠癌也不套这个组合。"
      ],
      [
        "NTRK融合",
        "拉罗替尼或恩曲替尼抑制TRK融合激酶。",
        "是特定跨瘤种条件，不等于基因过表达或任意点突变。"
      ],
      [
        "KRAS G12C",
        "索托拉西布/阿达格拉西布共价锁定突变KRAS的非活化状态。",
        "晚期既往系统治疗后例；不外推其他KRAS突变或任意一线。"
      ],
      [
        "HER2激活突变",
        "德曲妥珠单抗（T-DXd）靶向HER2递送拓扑异构酶Ⅰ抑制载荷；zongertinib选择性抑制HER2激酶。",
        "前者为特定既往治疗场景；按美国标签后者核对非鳞及激酶区激活突变。不是乳腺癌的HER2低表达。"
      ],
      [
        "NRG1融合",
        "zenocutuzumab为HER2/HER3双抗，阻断融合所驱动的HER3信号。",
        "美国指定不可切除或转移且先前系统治疗后进展。"
      ],
      [
        "无优先可靶向驱动的晚期非小细胞肺癌（NSCLC）",
        "帕博利珠单抗解除PD-1抑制；可与非鳞的培美曲塞/铂、鳞癌的紫杉类/卡铂组合。",
        "肿瘤细胞阳性比例（TPS）≥50%是经典单药场景；不等于联合方案要求同一门槛，不能用PD-L1取代驱动检测。"
      ],
      [
        "广泛期小细胞肺癌（SCLC）",
        "阿替利珠单抗或度伐利尤单抗为抗PD-L1，可合各自已验证的铂＋依托泊苷；塔拉妥单抗桥接DLL3和CD3，由T细胞杀伤。",
        "一线不要求常规PD-L1筛选；塔拉妥单抗按含铂后进展等适应证，关注细胞因子释放综合征（CRS）与神经毒性。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/lung/hp/non-small-cell-lung-treatment-pdq"
      ],
      [
        "国家药监局 2",
        "https://english.nmpa.gov.cn/2023-08/23/c_964025.htm"
      ],
      [
        "国家药监局 3",
        "https://english.nmpa.gov.cn/2025-02/19/c_1073516.htm"
      ],
      [
        "国家药监局 4",
        "https://www.nmpa.gov.cn/zhuanti/ypqxgg/gggzjzh/20230308152513168.html"
      ],
      [
        "美国FDA 5",
        "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/219042s006lbl.pdf"
      ],
      [
        "美国FDA 6",
        "https://www.fda.gov/drugs/cancer-approvals/fda-grants-accelerated-approval-zenocutuzumab-zbco-non-small-cell-lung-cancer-and-pancreatic"
      ],
      [
        "美国FDA 7",
        "https://www.fda.gov/drugs/cancer-approvals/fda-grants-traditional-approval-tarlatamab-dlle-extensive-stage-small-cell-lung-cancer"
      ]
    ]
  },
  "breast": {
    "rows": [
      [
        "HER2阳性：免疫组化（IHC）3+或符合原位杂交（ISH）扩增",
        "曲妥珠单抗结合HER2胞外结构域Ⅳ；帕妥珠单抗靶向不同部位，抑制二聚。恩美曲妥珠单抗（T-DM1）递送微管抑制剂；德曲妥珠单抗（T-DXd）递送拓扑异构酶Ⅰ抑制剂。",
        "曲妥＋帕妥＋紫杉是经典转移一线。美国另有T-DXd＋帕妥一线，以及特定新辅助及术后残留T-DXd适应证；中国适应证、以及KATHERINE残留病灶T-DM1证据分别核对。"
      ],
      [
        "HER2阳性，已接受抗HER2治疗",
        "图卡替尼选择性抑制HER2，合曲妥珠单抗＋卡培他滨；吡咯替尼不可逆抑制HER家族激酶，也有与卡培他滨联用的独立路径。",
        "不能两种激酶抑制剂叠加；既往用药与脑转移影响分流。"
      ],
      [
        "HER2低表达或超低表达",
        "德曲妥珠单抗（T-DXd）利用HER2递送拓扑异构酶Ⅰ载荷。",
        "低表达通常IHC 1+或2+/ISH阴性；超低是IHC 0伴一定膜染色。按适应证核对激素受体状态和既往治疗，不等于HER2扩增。"
      ],
      [
        "激素受体（HR）阳性/HER2阴性",
        "来曲唑抑制雌激素合成，氟维司群降解雌激素受体；可与哌柏西利、瑞波西利或阿贝西利等细胞周期蛋白依赖性激酶4/6抑制剂联用。",
        "晚期需看既往内分泌治疗；绝经前按情境联合卵巢抑制。"
      ],
      [
        "PIK3CA突变，HR阳性/HER2阴性",
        "阿培利司抑制PI3Kα，联合氟维司群。",
        "特定既往内分泌治疗后；高血糖是重要风险。"
      ],
      [
        "PIK3CA/AKT1/PTEN特定异常，HR阳性/HER2阴性",
        "卡匹色替抑制AKT，联合氟维司群。",
        "核对认可检测和前治；不是所有同通路变异都符合。"
      ],
      [
        "ESR1突变，雌激素受体（ER）阳性/HER2阴性",
        "艾拉司群为口服选择性雌激素受体降解剂。",
        "用于符合条件的晚期内分泌治疗进展后。"
      ],
      [
        "胚系BRCA1/2致病变异，HER2阴性",
        "奥拉帕利或他拉唑帕利抑制并捕获PARP，使同源重组缺陷肿瘤难以修复DNA。",
        "转移和高风险早期辅助是不同适应证；意义未明变异不是阳性。"
      ],
      [
        "三阴性乳腺癌（TNBC），PD-L1联合阳性评分（CPS）≥10",
        "晚期帕博利珠单抗（抗PD-1）＋指定化疗；戈沙妥珠单抗通过TROP2递送SN-38。",
        "晚期FDA标签中的化疗/指定抗体偶联方案与高危早期围手术免疫路径不同，早期不要求同一评分。"
      ],
      [
        "国产抗HER2抗体偶联药物（ADC）",
        "博度曲妥珠单抗借HER2内吞递送微管抑制载荷Duo-5；瑞康曲妥珠单抗亦通过HER2内吞递送细胞毒载荷。",
        "核对既往抗HER2药物与国内适应证，不同载荷的药不互换。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/breast/hp/breast-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/drug-approvals-and-databases/fda-approves-fam-trastuzumab-deruxtecan-nxki-pertuzumab-unresectable-or-metastatic-her2-positive"
      ],
      [
        "美国FDA 3",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-two-separate-indications-fam-trastuzumab-deruxtecan-nxki-her2-positive-early-stage"
      ],
      [
        "美国FDA 4",
        "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125514s187lbl.pdf"
      ],
      [
        "生产企业 · 博度曲妥珠单抗",
        "https://www.kelun-biotech.com/productIndex.aspx?id=1053"
      ],
      [
        "生产企业 · 瑞康曲妥珠单抗",
        "https://www.hengrui.com/media/detail-913.html"
      ]
    ]
  },
  "crc": {
    "rows": [
      [
        "MSI-H/dMMR转移性结直肠癌",
        "帕博利珠单抗阻断PD-1；纳武利尤单抗＋伊匹木单抗分别阻断PD-1和CTLA-4。",
        "均有一线证据，不用于一般微卫星稳定/错配修复完整人群。"
      ],
      [
        "左侧原发、RAS及BRAF野生型",
        "西妥昔单抗或帕尼单抗阻断表皮生长因子受体（EGFR），可配合适双药化疗。",
        "扩展检测KRAS/NRAS；右侧原发不机械套左侧一线优选。"
      ],
      [
        "BRAF V600E",
        "康奈非尼抑制BRAF＋西妥昔单抗阻断EGFR反馈。",
        "既往治疗后双药与美国一线加氟尿嘧啶为基础的化疗是不同方案。"
      ],
      [
        "KRAS G12C",
        "索托拉西布＋帕尼单抗，或阿达格拉西布＋西妥昔单抗；抑制突变KRAS同时阻断EGFR反馈。",
        "美国含氟嘧啶、奥沙利铂、伊立替康后例；不可套其他KRAS变异。"
      ],
      [
        "HER2阳性且RAS野生型",
        "图卡替尼抑制HER2激酶＋曲妥珠单抗阻断HER2胞外受体。",
        "美国多药化疗后；HER2需按结直肠癌判读。"
      ],
      [
        "胃肠道无上述可用靶点或后线",
        "贝伐珠单抗中和血管内皮生长因子VEGF-A；呋喹替尼抑制VEGFR；瑞戈非尼为多激酶抑制剂。",
        "不要求VEGF基因阳性；各药适用线次和既往治疗不等同。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/colorectal/hp/colon-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-nivolumab-ipilimumab-unresectable-or-metastatic-msi-h-or-dmmr-colorectal-cancer"
      ],
      [
        "美国FDA 3",
        "https://www.fda.gov/drugs/cancer-approvals/fda-grants-traditional-approval-encorafenib-metastatic-colorectal-cancer-braf-v600e-mutation"
      ]
    ]
  },
  "gastric": {
    "rows": [
      [
        "晚期胃/结合部腺癌HER2阳性",
        "曲妥珠单抗阻断HER2，配氟嘧啶＋铂；美国CPS≥1的指定病例可加帕博利珠单抗。既往曲妥治疗后特定情境用德曲妥珠单抗。",
        "胃癌专用免疫组化/原位杂交判读；进展后可重新评估HER2。"
      ],
      [
        "HER2阴性且CLDN18.2阳性",
        "佐妥昔单抗识别紧密连接蛋白CLDN18.2，引导抗体和补体介导杀伤，与氟嘧啶/铂联合。",
        "不可切除或转移一线；关键试验伴随检测要求≥75%肿瘤细胞为中强度或强膜染色，不是基因表达。"
      ],
      [
        "HER2阴性：PD-L1评分与MSI/MMR",
        "纳武利尤单抗＋氟嘧啶/奥沙利铂，或帕博利珠单抗＋氟嘧啶/铂，分别有CheckMate 649及KEYNOTE-859证据。",
        "前者主要分析CPS≥5，不能外推为各药通用；错配修复缺陷提供另一评估维度。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/stomach/hp/stomach-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-pembrolizumab-her2-positive-gastric-or-gastroesophageal-junction-adenocarcinoma"
      ],
      [
        "美国FDA 3",
        "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/761365s000lbl.pdf"
      ]
    ]
  },
  "esophagus": {
    "rows": [
      [
        "晚期食管鳞癌",
        "卡瑞利珠单抗（抗PD-1）＋紫杉醇/顺铂有中国证据；纳武利尤联合氟嘧啶/铂或联合伊匹木单抗分别有证据。",
        "PD-L1报告口径并不通用；新辅助放化疗后R0切除仍有残余病理病灶的术后免疫是另一情境。"
      ],
      [
        "食管腺癌 vs 胃食管结合部腺癌",
        "符合研究定义的晚期腺癌有纳武利尤单抗＋氟嘧啶/奥沙利铂证据；特定HER2药和CLDN18.2药按原发布位核对。",
        "胃/结合部获批不自动含食管腺癌，鳞癌更不照搬。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/esophageal/hp/esophageal-treatment-pdq"
      ],
      [
        "原始研究 2",
        "https://doi.org/10.1001/jama.2021.12836"
      ]
    ]
  },
  "liver": {
    "rows": [
      [
        "不可切除肝细胞癌，不以PD-L1阳性筛选",
        "阿替利珠单抗（抗PD-L1）＋贝伐珠单抗（抗VEGF-A）；度伐利尤单抗＋替西木单抗分别抗PD-L1及CTLA-4；纳武利尤单抗＋伊匹木单抗为另一免疫双药。",
        "合并静脉曲张/出血风险时先评估；肝功能与免疫禁忌决定可选方案。"
      ],
      [
        "血清甲胎蛋白（AFP）≥400 ng/mL",
        "雷莫西尤单抗阻断VEGFR2血管信号。",
        "既往索拉非尼后有证据，不是基因阳性。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/liver/hp/adult-liver-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-nivolumab-ipilimumab-unresectable-or-metastatic-hepatocellular-carcinoma"
      ]
    ]
  },
  "bile": {
    "rows": [
      [
        "晚期胆道癌，不按PD-L1常规筛选",
        "度伐利尤单抗（抗PD-L1）＋吉西他滨/顺铂，或帕博利珠单抗（抗PD-1）＋吉西他滨/顺铂。",
        "两组是分别选择的一线组合，不把两种抗体加到同一方案。"
      ],
      [
        "FGFR2融合/重排",
        "佩米替尼等抑制成纤维细胞生长因子受体；福巴替尼可不可逆结合。",
        "先前治疗后胆管癌，尤其肝内型；不是任意扩增。"
      ],
      [
        "IDH1致病突变",
        "艾伏尼布抑制突变IDH1，减少异常代谢产物2-羟基戊二酸。",
        "既往治疗后，不能把IDH2当IDH1。"
      ],
      [
        "HER2免疫组化（IHC）3+",
        "泽尼达妥单抗是结合两个HER2胞外位点的双表位抗体。",
        "美国指定既往系统治疗后不可切除/转移病例；突变和IHC 2+不作等同。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/liver/hp/bile-duct-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.accessdata.fda.gov/scripts/opdlisting/oopd/detailedIndex.cfm?cfgridkey=624117"
      ],
      [
        "美国FDA 3",
        "https://www.fda.gov/drugs/cancer-approvals/fda-grants-accelerated-approval-zanidatamab-hrii-previously-treated-unresectable-or-metastatic-her2"
      ]
    ]
  },
  "pancreas": {
    "rows": [
      [
        "转移性胰腺导管腺癌，胚系BRCA1/2致病变异",
        "奥拉帕利抑制PARP，使同源重组缺陷细胞难以修复DNA。",
        "POLO是一线含铂至少16周且未进展时维持；不自动外推PALB2。"
      ],
      [
        "NRG1融合",
        "zenocutuzumab为HER2/HER3双靶向抗体，抑制异常HER3信号。",
        "美国指定先前系统治疗后进展的不可切除/转移腺癌。"
      ],
      [
        "转移性胰腺腺癌的RAS通路",
        "daraxonrasib抑制活化RAS家族GTP酶。",
        "美国2026年标签针对既往一线或不适合联合系统治疗者，非只限KRAS G12C；不代表国内获批。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/pancreatic/hp/pancreatic-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-grants-accelerated-approval-zenocutuzumab-zbco-non-small-cell-lung-cancer-and-pancreatic"
      ],
      [
        "美国FDA 3",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-daraxonrasib-metastatic-pancreatic-adenocarcinoma"
      ]
    ]
  },
  "renal": {
    "rows": [
      [
        "晚期透明细胞肾癌",
        "帕博利珠单抗抑制PD-1＋阿昔替尼抑制VEGFR；纳武利尤单抗＋伊匹木单抗通过PD-1/CTLA-4双重阻断用于特定人群。",
        "不要求PD-L1阳性，后者中高危人群证据重要；非透明细胞勿照搬。"
      ],
      [
        "既往免疫与VEGF靶向后，或特定遗传VHL肿瘤",
        "贝组替凡抑制低氧诱导因子2α（HIF-2α）的转录活性。",
        "美国既往治疗后晚期肾癌不要求证实VHL突变；VHL遗传综合征另有条件。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/kidney/hp/kidney-treatment-pdq"
      ]
    ]
  },
  "prostate": {
    "rows": [
      [
        "转移性去势抵抗前列腺癌（mCRPC）且合格HRR/BRCA变异",
        "奥拉帕利/他拉唑帕利抑制PARP；恩扎卢胺抑制雄激素受体；阿比特龙抑制CYP17减少雄激素生成。",
        "奥拉帕利单药、奥拉帕利＋阿比特龙、他拉唑帕利＋恩扎卢胺的基因范围及既往治疗不同；仍维持去势。"
      ],
      [
        "转移性去势敏感，特定BRCA2/HRR",
        "美国有尼拉帕利＋阿比特龙＋泼尼松（BRCA2）及他拉唑帕利＋恩扎卢胺（合格HRR）路径。",
        "不可混同去势抵抗标签，也不将BRCA2外推所有变异。"
      ],
      [
        "前列腺特异性膜抗原（PSMA）影像阳性",
        "镥-177标记PSMA配体由靶向配体带入局部β辐射。",
        "不是基因阳性；核医学确认选药和既往治疗条件。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/prostate/hp/prostate-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-talazoparib-enzalutamide-metastatic-androgen-pathway-modulation-naive-or-sensitive"
      ],
      [
        "美国FDA 3",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-lutetium-lu-177-vipivotide-tetraxetan-androgen-receptor-pathway-inhibitor-therapy"
      ]
    ]
  },
  "ovary": {
    "rows": [
      [
        "BRCA1/2致病变异或同源重组缺陷（HRD）",
        "奥拉帕利或尼拉帕利抑制PARP；特定HRD阳性并经含铂及贝伐珠单抗初治且缓解者可用奥拉帕利＋贝伐维持。",
        "一线与复发、含铂反应及中国说明书各自核对；不是任何HRR变异皆等同。"
      ],
      [
        "叶酸受体α（FRα）阳性、铂耐药",
        "索米妥昔单抗经FRα递送微管抑制载荷DM4。",
        "美国既往1–3线；配套免疫组化判读并预防、监测眼毒性。"
      ],
      [
        "PD-L1 CPS≥1、铂耐药",
        "帕博利珠单抗（抗PD-1）＋紫杉醇，可按条件加贝伐珠单抗。",
        "美国2026标签既往1–2线；不是铂敏感维持或FRα靶向情境。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/ovarian/hp/ovarian-epithelial-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-mirvetuximab-soravtansine-gynx-fra-positive-platinum-resistant-epithelial-ovarian"
      ],
      [
        "美国FDA 3",
        "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125514s187lbl.pdf"
      ]
    ]
  },
  "cervix": {
    "rows": [
      [
        "持续、复发或转移且PD-L1 CPS≥1",
        "帕博利珠单抗（抗PD-1）＋紫杉醇/铂，可按条件加贝伐珠单抗（抗VEGF-A）。",
        "与局部晚期根治放化疗联合免疫是不同情境；HPV阳性不替代PD-L1评分。"
      ],
      [
        "既往化疗后进展",
        "tisotumab vedotin是组织因子抗体偶联药物，递送微管抑制载荷MMAE。",
        "美国标签不以组织因子染色作伴随门槛；严格落实眼部预防和监测。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/cervical/hp/cervical-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/125514s187lbl.pdf"
      ]
    ]
  },
  "endometrium": {
    "rows": [
      [
        "初诊晚期/复发子宫内膜癌",
        "帕博利珠单抗或dostarlimab（均抗PD-1）＋卡铂/紫杉醇后对应维持；度伐利尤单抗为抗PD-L1。",
        "按美国各自适应证，前两种联合不要求dMMR，度伐联合为dMMR限定例。"
      ],
      [
        "系统治疗后进展、不能根治手术/放疗",
        "MSI-H/dMMR可核对帕博利珠单药；pMMR/非MSI-H可评估帕博利珠单抗＋仑伐替尼抑制多种血管生成激酶。",
        "既往免疫暴露后的路径不能照搬原始试验。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/uterine/hp/endometrial-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-expands-endometrial-cancer-indication-dostarlimab-gxly-chemotherapy"
      ],
      [
        "美国FDA 3",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-durvalumab-chemotherapy-mismatch-repair-deficient-primary-advanced-or-recurrent"
      ]
    ]
  },
  "urothelial": {
    "rows": [
      [
        "晚期一线，不需Nectin-4或PD-L1筛选",
        "维恩妥尤单抗递送微管抑制载荷MMAE至Nectin-4表达细胞，配帕博利珠单抗抗PD-1。",
        "含铂一线且未进展后阿维鲁单抗（抗PD-L1）维持为另一路径。"
      ],
      [
        "可敏感的FGFR3基因异常",
        "厄达替尼抑制FGFR激酶并阻断增殖。",
        "美国既往至少一线；可用而未用检查点抗体时不建议提前用；旧FGFR2标签不能照搬。"
      ]
    ],
    "refs": [
      [
        "美国FDA 1",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-enfortumab-vedotin-ejfv-pembrolizumab-locally-advanced-or-metastatic-urothelial-cancer"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-erdafitinib-locally-advanced-or-metastatic-urothelial-carcinoma"
      ]
    ]
  },
  "npc": {
    "rows": [
      [
        "复发/转移鼻咽癌",
        "特瑞普利单抗（抗PD-1）＋吉西他滨、顺铂后继续维持，用免疫解除＋细胞毒化疗的组合。",
        "EB病毒（EBV）DNA为风险/动态指标，不是该方案伴随用药门槛；根治放化疗是另一阶段。"
      ],
      [
        "既往至少两线系统化疗及免疫均失败的复发/转移病例",
        "维贝柯妥塔单抗结合EGFR，内吞后释放细胞毒载荷。",
        "中国附条件批准；不是EGFR基因突变阳性即用。"
      ]
    ],
    "refs": [
      [
        "美国FDA 1",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-toripalimab-tpzi-nasopharyngeal-carcinoma"
      ],
      [
        "中国监管信息 · 维贝柯妥塔单抗",
        "https://www.sipac.gov.cn/szgyyqscjgj/gzdt/202510/46630a19dc354ef287ae06ed556cc83a.shtml"
      ]
    ]
  },
  "headneck": {
    "rows": [
      [
        "复发/转移头颈部鳞癌，PD-L1 CPS",
        "帕博利珠单抗阻断PD-1，CPS≥1有单药适用场景；也可配指定铂类＋氟尿嘧啶。西妥昔单抗阻断EGFR，为不同机制。",
        "单药与联合门槛不同，p16/HPV不替代PD-L1；围手术期免疫按独立条件。"
      ],
      [
        "复发/转移头颈鳞癌的中国药物例",
        "菲诺利单抗为抗PD-1单抗，可合含铂化疗。",
        "中国已批准一线适应证，不能拿另一药的评分门槛替代。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/head-and-neck/hp/adult/oropharyngeal-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-neoadjuvant-and-adjuvant-pembrolizumab-resectable-locally-advanced-head-and-neck"
      ],
      [
        "国家药监局 · 菲诺利单抗",
        "https://english.nmpa.gov.cn/2025-06/11/c_1102165.htm"
      ]
    ]
  },
  "melanoma": {
    "rows": [
      [
        "BRAF V600，不可切除或转移",
        "达拉非尼＋曲美替尼或康奈非尼＋贝美替尼同时阻断BRAF及MEK。",
        "非V600不能照搬，亦不代表药物可成分互换。"
      ],
      [
        "免疫不以BRAF或PD-L1为用药前提",
        "帕博利珠单抗/纳武利尤单抗抑制PD-1；纳武利尤也有联合伊匹木单抗（抗CTLA-4）或relatlimab（抗LAG-3）路径。",
        "3种检查点不同，联合的疗效/毒性及适应证不能混用。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/skin/hp/melanoma-treatment-pdq"
      ]
    ]
  },
  "net": {
    "rows": [
      [
        "生长抑素受体（SSTR）阳性胃肠胰神经内分泌瘤",
        "奥曲肽/兰瑞肽是生长抑素类似物，抑制激素释放并延缓部分肿瘤生长；镥-177 DOTATATE行受体靶向内照射。",
        "受体影像、分化及既往进展用于选例；不是低分化神经内分泌癌常规路径。"
      ],
      [
        "进展性高分化胰腺或特定胰外NET",
        "依维莫司抑制mTOR；舒尼替尼抑制VEGFR/PDGFR（胰腺NET）；卡博替尼抑制MET/VEGFR2/AXL。",
        "原发和线次分开看，通常不要求对应基因阳性。"
      ]
    ],
    "refs": [
      [
        "美国FDA 1",
        "https://www.accessdata.fda.gov/scripts/opdlisting/oopd/detailedIndex.cfm?cfgridkey=271008"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/cancer-approvals/fda-approves-cabozantinib-adults-and-pediatric-patients-12-years-age-and-older-pnet-and-epnet"
      ]
    ]
  },
  "sarcoma": {
    "rows": [
      [
        "胃肠间质瘤：KIT敏感变异、PDGFRA D842V",
        "伊马替尼抑制KIT/PDGFRA；D842V原发耐伊马替尼，阿伐替尼可抑制这一活化激酶。",
        "不是所有软组织肉瘤都可用；SDH缺陷和继发耐药有不同分流。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/soft-tissue-sarcoma/hp/gist-treatment-pdq"
      ]
    ]
  },
  "lymphoma": {
    "rows": [
      [
        "CD20阳性侵袭性B细胞淋巴瘤",
        "利妥昔单抗靶向CD20募集免疫效应；维泊妥珠单抗识别CD79b并递送微管抑制剂。",
        "Pola-R-CHP不含长春新碱，不在已有R-CHOP上直接加。"
      ],
      [
        "复发难治大B细胞淋巴瘤",
        "可评估阿基仑赛等CD19嵌合抗原受体T细胞（CAR-T）；格菲妥单抗衔接CD20和T细胞CD3。",
        "按产品、病理、既往来选；细胞治疗不是静脉单抗的替代剂型。"
      ],
      [
        "CD30阳性的部分外周T细胞淋巴瘤",
        "维布妥昔单抗递送MMAE微管抑制剂，可与环磷酰胺、多柔比星、泼尼松联合。",
        "一线证据主要为含系统性间变性大细胞淋巴瘤的特定人群。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/lymphoma/hp/aggressive-b-cell-lymphoma-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.fda.gov/drugs/fda-approves-brentuximab-vedotin-previously-untreated-salcl-and-cd30-expressing-ptcl"
      ]
    ]
  },
  "myeloma": {
    "rows": [
      [
        "骨髓瘤的CD38与B细胞成熟抗原（BCMA）靶点",
        "达雷妥尤单抗结合CD38促进免疫清除；特立妥单抗连接BCMA与CD3，募集T细胞。",
        "按既往暴露和适应证评估，不是普通免疫组化一项阳性就能用，关注感染。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/myeloma/hp/myeloma-treatment-pdq"
      ],
      [
        "美国FDA 2",
        "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/761036s051lbl.pdf"
      ]
    ]
  },
  "hematology": {
    "rows": [
      [
        "急性髓系白血病（AML），FLT3突变",
        "米哚妥林抑制FLT3等激酶，可合初诊强化化疗；吉瑞替尼可用于符合条件的复发难治。",
        "具体ITD/激酶区变异及前治核对；早幼粒细胞病另分流。"
      ],
      [
        "急性早幼粒细胞白血病（APL），PML::RARA",
        "全反式维甲酸解除分化阻滞；三氧化二砷促进融合蛋白降解。",
        "按白细胞风险与凝血急症处理，疑合并凝血障碍不等待普通AML流程。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/leukemia/hp/adult-aml-treatment-pdq"
      ]
    ]
  },
  "gynrare": {
    "rows": [
      [
        "妊娠滋养细胞肿瘤，按病理及hCG风险分层",
        "低危可用甲氨蝶呤（抗叶酸）或放线菌素D（抑制转录）；高危依托泊苷/甲氨蝶呤/放线菌素D与环磷酰胺/长春新碱交替（EMA/CO）。",
        "人绒毛膜促性腺激素（hCG）为监测/分层指标而非基因配药；PSTT/ETT不能套用同一药物敏感性。"
      ]
    ],
    "refs": [
      [
        "NCI临床综述 1",
        "https://www.cancer.gov/types/gestational-trophoblastic/hp/gtd-treatment-pdq"
      ]
    ]
  }
};
const SUPPORT_TOPICS=[
  {
    "title": "骨髓抑制：升白、纠正贫血、升板不是一回事",
    "refs": [
      [
        "ASCO 2026 · 粒细胞集落刺激因子",
        "https://ascopubs.org/doi/full/10.1200/JCO-25-02938"
      ],
      [
        "ASCO/IDSA · 发热性中性粒细胞减少",
        "https://www.idsociety.org/practice-guideline/fever-and-neutropenia-in-adults-with-cancer/"
      ],
      [
        "ASCO/ASH · 促红细胞生成剂",
        "https://ascopubs.org/doi/full/10.1200/JCO.18.02142"
      ],
      [
        "中国癌症治疗相关血小板减少共识",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC10509622/"
      ],
      [
        "2025 AABB/ICTMG 输板指南",
        "https://pubmed.ncbi.nlm.nih.gov/40440268/"
      ],
      [
        "RECITE 原始研究",
        "https://www.nejm.org/doi/full/10.1056/NEJMoa2511882"
      ]
    ],
    "rows": [
      [
        "粒细胞集落刺激因子（G-CSF）：非格司亭、聚乙二醇化非格司亭",
        "促进中性粒细胞生成。方案发热性中性粒细胞减少（FN）风险约≥20%且无疗效与安全性相当的替代时，可从第一周期一级预防；较低风险结合高龄、合并症和病史。既往已发生相关并发症且减量/延期可能影响结局时考虑二级预防。不因无热粒细胞减少一律使用，不能替代抗菌药。"
      ],
      [
        "发热性中性粒细胞减少（FN）：抗感染急症",
        "中性粒细胞绝对计数（ANC）<0.5×10⁹/L或预计48小时内降至此值，合并单次口温≥38.3℃或≥38.0℃持续1小时，按急症处理。高危成人经验性静脉抗假单胞菌β-内酰胺类例：头孢吡肟、哌拉西林/他唑巴坦、美罗培南；分诊后1小时内启动，依本院耐药、过敏和肾功能选药，采培养不延误，不默认加万古霉素。"
      ],
      [
        "化疗相关贫血：铁剂、促红细胞生成剂（ESA）与红细胞输注",
        "先查失血/溶血、铁状态、肾功能、维生素B12和叶酸。缺铁按情境补铁；非根治意图的骨髓抑制性化疗、血红蛋白（Hb）<100 g/L时可评估依泊汀类等，权衡血栓，不追求恢复至正常高值；明显症状、缺氧或循环异常时评估输注，而非等待药物起效。"
      ],
      [
        "化疗所致血小板减少（CIT）：重组人血小板生成素（rhTPO）和输板",
        "先排消耗、假性减少及其他病因。重组人血小板生成素促进巨核细胞分化与生成血小板，依中国产品适应证，不是急救止血。无出血的低增生性化疗患者，血小板计数（PLT）<10×10⁹/L是常用预防输注阈值；出血、术前另判。罗普司亭属血小板生成素受体激动剂（TPO-RA），RECITE只证实特定含奥沙利铂消化道肿瘤持续血小板减少场景，不等于中国已批准或所有化疗皆适用。"
      ]
    ]
  },
  {
    "title": "化疗相关恶心呕吐（CINV）：预防、救援和下周期调整",
    "refs": [
      [
        "MASCC/ESMO · 止吐指南",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC10937211/"
      ],
      [
        "ASCO · 止吐指南",
        "https://ascopubs.org/doi/10.1200/JCO.20.01296"
      ],
      [
        "MASCC/ESMO · 突破性止吐",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC10725845/"
      ],
      [
        "中国抗癌协会 · 2026共识",
        "https://pubmed.ncbi.nlm.nih.gov/42633985/"
      ]
    ],
    "rows": [
      [
        "按方案致吐风险预防",
        "高致吐（如顺铂、蒽环类＋环磷酰胺）：化疗前用5-羟色胺3受体拮抗剂（5-HT₃-RA）＋神经激肽1受体拮抗剂（NK₁-RA）＋地塞米松＋奥氮平，延迟期续药依方案。卡铂达到目标曲线下面积（AUC）阈值时用前三类：ASCO为≥4，MASCC/ESMO为≥5。其他中致吐通常用5-HT₃-RA＋地塞米松；奥沙利铂优先帕洛诺司琼，MASCC/ESMO对≤50岁女性建议加用NK₁-RA。低致吐可选单药，极低致吐不常规预防。"
      ],
      [
        "常用药各拦哪条信号",
        "帕洛诺司琼、昂丹司琼阻断5-HT₃受体，关注便秘及具体药物QT间期延长；阿瑞匹坦、福沙匹坦阻断P物质介导的NK₁信号，核对地塞米松及其他相互作用；地塞米松关注血糖/失眠，奥氮平关注嗜睡、跌倒与血糖。甲氧氯普胺是多巴胺D₂拮抗剂，可作为不同机制救援；关注锥体外系反应，疑机械性梗阻不施促动力。"
      ],
      [
        "急性、延迟、突破、难治、预期性怎么分",
        "急性为给药后首24小时，延迟常观察至120小时。突破性是同一周期虽预防仍出现：排便秘/梗阻、脑转移、电解质异常等，评估脱水，换机制救援；此前未用奥氮平可考虑。难治性是既往预防/救援失败且后续周期再发，需调整下周期预防。预期性在给药前被环境线索触发，重视及早控制既往周期症状，并结合放松/行为干预。"
      ]
    ]
  },
  {
    "title": "化疗所致周围神经病变（CIPN）：奥沙利铂与紫杉类",
    "refs": [
      [
        "ASCO · 周围神经毒性指南",
        "https://ascopubs.org/doi/full/10.1200/JCO.20.01399"
      ],
      [
        "奥沙利铂美国标签",
        "https://www.accessdata.fda.gov/drugsatfda_docs/label/2024/022160s016lbl.pdf"
      ],
      [
        "度洛西汀随机试验",
        "https://jamanetwork.com/journals/jama/fullarticle/1674238"
      ]
    ],
    "rows": [
      [
        "奥沙利铂：遇冷急性发作与累积损伤",
        "给药时或随后约1–2天可有冷饮/冷空气诱发口周和手足刺麻或喉咽感觉异常。咽紧气促须现场鉴别输注过敏与感觉异常，不能默认良性。避冷只减少诱发，不预防所有慢性毒性。持续麻木、扣扣子或步态困难提示累积损伤。"
      ],
      [
        "紫杉类：紫杉醇、多西他赛",
        "常见双侧手套袜套样刺麻、烧灼或痛，可逐周期加重，不以遇冷为必要条件。问能否拿筷子、扣扣子、走路；影响功能时由肿瘤科考虑延迟、减量、更换或停药。"
      ],
      [
        "有疼痛时：度洛西汀；无标准常规预防药",
        "度洛西汀是5-羟色胺与去甲肾上腺素再摄取抑制剂（SNRI），适用于已确立的疼痛型；试验5周平均疼痛净改善约0.73/10分，不能恢复麻木。甲钴胺、加巴喷丁、普瑞巴林或乙酰左卡尼汀不写成标准预防。同步评估跌倒、糖尿病及维生素B12缺乏等。"
      ]
    ]
  }
];
const MECHANISMS={
  "顺铂": "铂类细胞毒化疗｜形成DNA铂加合物与交联，阻碍复制和转录。",
  "卡铂": "铂类细胞毒化疗｜形成DNA铂加合物与交联，阻碍复制和转录。",
  "奥沙利铂": "铂类细胞毒化疗｜形成DNA铂加合物与交联，阻碍复制和转录。",
  "奈达铂": "铂类细胞毒化疗｜形成DNA铂加合物与交联，阻碍复制和转录。",
  "洛铂": "铂类细胞毒化疗｜形成DNA铂加合物与交联，阻碍复制和转录。",
  "白蛋白结合型紫杉醇": "紫杉类细胞毒化疗｜稳定微管、抑制其解聚，使有丝分裂受阻。",
  "白蛋白紫杉醇": "紫杉类细胞毒化疗｜稳定微管、抑制其解聚，使有丝分裂受阻。",
  "紫杉醇": "紫杉类细胞毒化疗｜稳定微管、抑制其解聚，使有丝分裂受阻。",
  "多西他赛": "紫杉类细胞毒化疗｜稳定微管、抑制其解聚，使有丝分裂受阻。",
  "卡巴他赛": "紫杉类细胞毒化疗｜稳定微管、抑制其解聚，使有丝分裂受阻。",
  "长春新碱": "长春碱类细胞毒化疗｜抑制微管聚合，阻止有丝分裂。",
  "长春瑞滨": "长春碱类细胞毒化疗｜抑制微管聚合，阻止有丝分裂。",
  "长春碱": "长春碱类细胞毒化疗｜抑制微管聚合，阻止有丝分裂。",
  "脂质体伊立替康": "拓扑异构酶Ⅰ抑制剂 · 细胞毒化疗｜稳定DNA切割复合物，使复制中的DNA断裂。",
  "伊立替康": "拓扑异构酶Ⅰ抑制剂 · 细胞毒化疗｜稳定DNA切割复合物，使复制中的DNA断裂。",
  "拓扑替康": "拓扑异构酶Ⅰ抑制剂 · 细胞毒化疗｜稳定DNA切割复合物，使复制中的DNA断裂。",
  "托泊替康": "拓扑异构酶Ⅰ抑制剂 · 细胞毒化疗｜稳定DNA切割复合物，使复制中的DNA断裂。",
  "依托泊苷": "拓扑异构酶Ⅱ抑制剂 · 细胞毒化疗｜阻断DNA切割后重接，引起DNA双链损伤。",
  "聚乙二醇脂质体多柔比星": "蒽环类细胞毒化疗｜嵌入DNA并抑制拓扑异构酶Ⅱ；脂质体改变药代和分布，不改变载荷靶点。",
  "脂质体多柔比星": "蒽环类细胞毒化疗｜嵌入DNA并抑制拓扑异构酶Ⅱ；脂质体改变药代和分布，不改变载荷靶点。",
  "多柔比星": "蒽环类细胞毒化疗｜嵌入DNA并抑制拓扑异构酶Ⅱ；脂质体改变药代和分布，不改变载荷靶点。",
  "表柔比星": "蒽环类细胞毒化疗｜嵌入DNA并抑制拓扑异构酶Ⅱ；脂质体改变药代和分布，不改变载荷靶点。",
  "吉西他滨": "嘧啶类似物 · 细胞毒化疗｜活性代谢物抑制核苷酸合成并掺入DNA。",
  "阿糖胞苷": "嘧啶类似物 · 细胞毒化疗｜活性代谢物抑制核苷酸合成并掺入DNA。",
  "氟尿嘧啶": "氟嘧啶类细胞毒化疗｜主要经活性代谢物抑制胸苷酸合酶，并干扰RNA/DNA；卡培他滨是口服前药。",
  "5-FU": "氟嘧啶类细胞毒化疗｜主要经活性代谢物抑制胸苷酸合酶，并干扰RNA/DNA；卡培他滨是口服前药。",
  "卡培他滨": "氟嘧啶类细胞毒化疗｜主要经活性代谢物抑制胸苷酸合酶，并干扰RNA/DNA；卡培他滨是口服前药。",
  "替吉奥": "氟嘧啶类细胞毒化疗｜主要经活性代谢物抑制胸苷酸合酶，并干扰RNA/DNA；卡培他滨是口服前药。",
  "亚叶酸钙": "化疗增效剂｜增强氟尿嘧啶代谢物对胸苷酸合酶的抑制；用于甲氨蝶呤解救时是不同情境。",
  "曲氟尿苷替匹嘧啶": "核苷类似物复方 · 化疗｜曲氟尿苷掺入DNA，替匹嘧啶抑制其降解。",
  "TAS-102": "核苷类似物复方 · 化疗｜曲氟尿苷掺入DNA，替匹嘧啶抑制其降解。",
  "环磷酰胺": "烷化类细胞毒化疗｜经活性代谢物使DNA烷基化、交联。",
  "异环磷酰胺": "烷化类细胞毒化疗｜经活性代谢物使DNA烷基化、交联。",
  "苯达莫司汀": "烷化类细胞毒化疗｜经活性代谢物使DNA烷基化、交联。",
  "替莫唑胺": "DNA甲基化细胞毒化疗｜引入甲基化损伤（包括O⁶-甲基鸟嘌呤）。",
  "培美曲塞": "抗叶酸类化疗｜抑制叶酸依赖核苷酸合成，限制DNA复制。",
  "甲氨蝶呤": "抗叶酸类化疗｜抑制叶酸依赖核苷酸合成，限制DNA复制。",
  "帕博利珠单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "帕博利珠": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "纳武利尤单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "纳武利尤": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "特瑞普利单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "特瑞普利": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "卡瑞利珠单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "卡瑞利珠": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "替雷利珠单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "替雷利珠": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "信迪利单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "斯鲁利单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "斯鲁利": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "派安普利单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "派安普利": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "塔戈利单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "塔戈利": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号；不同药物、适应证和检测门槛不能互换。",
  "阿替利珠单抗": "免疫检查点抑制剂 · PD-L1单抗｜阻断PD-L1相关免疫抑制，恢复抗肿瘤T细胞反应。",
  "阿替利珠": "免疫检查点抑制剂 · PD-L1单抗｜阻断PD-L1相关免疫抑制，恢复抗肿瘤T细胞反应。",
  "度伐利尤单抗": "免疫检查点抑制剂 · PD-L1单抗｜阻断PD-L1相关免疫抑制，恢复抗肿瘤T细胞反应。",
  "阿维鲁单抗": "免疫检查点抑制剂 · PD-L1单抗｜阻断PD-L1相关免疫抑制，恢复抗肿瘤T细胞反应。",
  "舒格利单抗": "免疫检查点抑制剂 · PD-L1单抗｜阻断PD-L1相关免疫抑制，恢复抗肿瘤T细胞反应。",
  "恩沃利单抗": "免疫检查点抑制剂 · PD-L1单抗｜阻断PD-L1相关免疫抑制，恢复抗肿瘤T细胞反应。",
  "贝莫苏拜单抗": "免疫检查点抑制剂 · PD-L1单抗｜阻断PD-L1相关免疫抑制，恢复抗肿瘤T细胞反应。",
  "伊匹木单抗": "免疫检查点抑制剂 · CTLA-4单抗｜解除T细胞早期活化的抑制。",
  "曲美木单抗": "免疫检查点抑制剂 · CTLA-4单抗｜解除T细胞早期活化的抑制。",
  "卡度尼利单抗": "双特异性免疫检查点抗体｜同时阻断PD-1与CTLA-4。",
  "依沃西单抗": "免疫＋抗血管双抗｜同时靶向PD-1与VEGF-A。",
  "贝伐珠单抗": "抗血管抗体｜中和VEGF-A配体，抑制肿瘤血管生成。",
  "雷莫西尤单抗": "抗血管抗体｜阻断VEGFR2受体，抑制血管生成信号。",
  "阿昔替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "呋喹替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "阿帕替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "仑伐替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "索拉非尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "瑞戈非尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "卡博替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "安罗替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "舒尼替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "索凡替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "苹果酸法米替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "法米替尼": "抗血管小分子｜主要抑制VEGFR；不同药物对其它激酶谱不同。",
  "西妥昔单抗": "EGFR抗体靶向｜结合受体胞外区，抑制配体驱动的信号；结直肠癌需结合RAS等。",
  "帕尼单抗": "EGFR抗体靶向｜结合受体胞外区，抑制配体驱动的信号；结直肠癌需结合RAS等。",
  "曲妥珠单抗": "HER2抗体靶向｜结合HER2胞外结构域Ⅳ，可抑制生长信号并诱导抗体依赖的细胞毒作用。",
  "帕妥珠单抗": "HER2抗体靶向｜结合HER2结构域Ⅱ，抑制HER2与其他HER家族成员形成二聚体。",
  "泽尼达妥单抗": "HER2双表位抗体｜同时结合HER2的两个胞外表位。",
  "德曲妥珠单抗": "HER2抗体偶联药物（ADC）｜识别HER2后递送拓扑异构酶Ⅰ抑制载荷DXd。",
  "T-DXd": "HER2抗体偶联药物（ADC）｜识别HER2后递送拓扑异构酶Ⅰ抑制载荷DXd。",
  "恩美曲妥珠单抗": "HER2抗体偶联药物（ADC）｜递送微管抑制载荷DM1。",
  "T-DM1": "HER2抗体偶联药物（ADC）｜递送微管抑制载荷DM1。",
  "维迪西妥单抗": "HER2抗体偶联药物（ADC）｜递送微管抑制载荷MMAE。",
  "戈沙妥珠单抗": "TROP2抗体偶联药物（ADC）｜递送拓扑异构酶Ⅰ抑制载荷SN-38。",
  "芦康沙妥珠单抗": "TROP2抗体偶联药物（ADC）｜递送拓扑异构酶Ⅰ抑制载荷（不是戈沙妥珠单抗的载荷）。",
  "维恩妥尤单抗": "Nectin-4抗体偶联药物（ADC）｜递送微管抑制载荷MMAE。",
  "索米妥昔单抗": "叶酸受体α抗体偶联药物（ADC）｜递送微管抑制载荷DM4。",
  "吡咯替尼": "HER家族小分子靶向｜不可逆抑制HER家族激酶（各受体抑制谱不相同）。",
  "奈拉替尼": "HER家族小分子靶向｜不可逆抑制HER家族激酶（各受体抑制谱不相同）。",
  "阿法替尼": "HER家族小分子靶向｜不可逆抑制HER家族激酶（各受体抑制谱不相同）。",
  "达可替尼": "HER家族小分子靶向｜不可逆抑制HER家族激酶（各受体抑制谱不相同）。",
  "奥希替尼": "EGFR小分子靶向｜选择性抑制特定突变EGFR激酶；适用突变和耐药情境需对照。",
  "阿美替尼": "EGFR小分子靶向｜选择性抑制特定突变EGFR激酶；适用突变和耐药情境需对照。",
  "伏美替尼": "EGFR小分子靶向｜选择性抑制特定突变EGFR激酶；适用突变和耐药情境需对照。",
  "贝福替尼": "EGFR小分子靶向｜选择性抑制特定突变EGFR激酶；适用突变和耐药情境需对照。",
  "瑞厄替尼": "EGFR小分子靶向｜选择性抑制特定突变EGFR激酶；适用突变和耐药情境需对照。",
  "瑞齐替尼": "EGFR小分子靶向｜选择性抑制特定突变EGFR激酶；适用突变和耐药情境需对照。",
  "利厄替尼": "EGFR小分子靶向｜选择性抑制特定突变EGFR激酶；适用突变和耐药情境需对照。",
  "兰泽替尼": "EGFR小分子靶向｜选择性抑制特定突变EGFR激酶；适用突变和耐药情境需对照。",
  "吉非替尼": "EGFR小分子靶向｜可逆抑制EGFR激酶。",
  "厄洛替尼": "EGFR小分子靶向｜可逆抑制EGFR激酶。",
  "埃克替尼": "EGFR小分子靶向｜可逆抑制EGFR激酶。",
  "阿来替尼": "ALK小分子靶向｜抑制ALK融合驱动的激酶信号；不同代际的耐药谱和中枢活性不同。",
  "洛拉替尼": "ALK小分子靶向｜抑制ALK融合驱动的激酶信号；不同代际的耐药谱和中枢活性不同。",
  "恩沙替尼": "ALK小分子靶向｜抑制ALK融合驱动的激酶信号；不同代际的耐药谱和中枢活性不同。",
  "布格替尼": "ALK小分子靶向｜抑制ALK融合驱动的激酶信号；不同代际的耐药谱和中枢活性不同。",
  "塞瑞替尼": "ALK小分子靶向｜抑制ALK融合驱动的激酶信号；不同代际的耐药谱和中枢活性不同。",
  "克唑替尼": "ALK/ROS1/MET小分子靶向｜抑制这些激酶，不等于三个异常都可按同一适应证用。",
  "恩曲替尼": "ROS1/TRK小分子靶向｜抑制融合驱动的激酶信号；不同代表药的额外靶点不同。",
  "瑞普替尼": "ROS1/TRK小分子靶向｜抑制融合驱动的激酶信号；不同代表药的额外靶点不同。",
  "拉罗替尼": "TRK小分子靶向｜抑制NTRK融合驱动的TRK信号。",
  "谷美替尼": "MET小分子靶向｜抑制MET激酶信号；第14外显子跳跃和获得性扩增不是同一适应证。",
  "伯瑞替尼": "MET小分子靶向｜抑制MET激酶信号；第14外显子跳跃和获得性扩增不是同一适应证。",
  "卡马替尼": "MET小分子靶向｜抑制MET激酶信号；第14外显子跳跃和获得性扩增不是同一适应证。",
  "特泊替尼": "MET小分子靶向｜抑制MET激酶信号；第14外显子跳跃和获得性扩增不是同一适应证。",
  "赛沃替尼": "MET小分子靶向｜抑制MET激酶信号；第14外显子跳跃和获得性扩增不是同一适应证。",
  "塞普替尼": "RET小分子靶向｜选择性抑制RET激酶。",
  "普拉替尼": "RET小分子靶向｜选择性抑制RET激酶。",
  "埃万妥单抗": "双特异性靶向抗体｜结合EGFR和MET受体并抑制其信号。",
  "康奈非尼": "RAF通路靶向｜抑制突变BRAF激酶。",
  "达拉非尼": "RAF通路靶向｜抑制突变BRAF激酶。",
  "维莫非尼": "RAF通路靶向｜抑制突变BRAF激酶。",
  "曲美替尼": "MEK通路靶向｜抑制MEK1/2，降低下游ERK信号。",
  "贝美替尼": "MEK通路靶向｜抑制MEK1/2，降低下游ERK信号。",
  "司美替尼": "MEK通路靶向｜抑制MEK1/2，降低下游ERK信号。",
  "妥拉美替尼": "MEK通路靶向｜抑制MEK1/2，降低下游ERK信号。",
  "佩米替尼": "FGFR激酶靶向｜抑制FGFR通路，具体亚型及适用变异依产品而异。",
  "培米替尼": "FGFR激酶靶向｜抑制FGFR通路，具体亚型及适用变异依产品而异。",
  "凡瑞格拉替尼": "FGFR激酶靶向｜抑制FGFR通路，具体亚型及适用变异依产品而异。",
  "厄达替尼": "FGFR激酶靶向｜抑制FGFR通路，具体亚型及适用变异依产品而异。",
  "艾伏尼布": "IDH1小分子靶向｜抑制突变IDH1产生异常代谢物2-羟基戊二酸。",
  "奥拉帕利": "PARP抑制剂 · 靶向｜抑制DNA单链损伤修复并使PARP滞留于DNA；部分同源重组缺陷肿瘤更易受损。",
  "尼拉帕利": "PARP抑制剂 · 靶向｜抑制DNA单链损伤修复并使PARP滞留于DNA；部分同源重组缺陷肿瘤更易受损。",
  "氟唑帕利": "PARP抑制剂 · 靶向｜抑制DNA单链损伤修复并使PARP滞留于DNA；部分同源重组缺陷肿瘤更易受损。",
  "他拉唑帕利": "PARP抑制剂 · 靶向｜抑制DNA单链损伤修复并使PARP滞留于DNA；部分同源重组缺陷肿瘤更易受损。",
  "阿贝西利": "CDK4/6抑制剂 · 靶向｜减少RB磷酸化，阻断细胞由G1期进入S期。",
  "哌柏西利": "CDK4/6抑制剂 · 靶向｜减少RB磷酸化，阻断细胞由G1期进入S期。",
  "达尔西利": "CDK4/6抑制剂 · 靶向｜减少RB磷酸化，阻断细胞由G1期进入S期。",
  "瑞波西利": "CDK4/6抑制剂 · 靶向｜减少RB磷酸化，阻断细胞由G1期进入S期。",
  "来曲唑": "芳香化酶抑制剂 · 内分泌｜降低外周雌激素合成；绝经前使用需按情境联合卵巢功能抑制。",
  "阿那曲唑": "芳香化酶抑制剂 · 内分泌｜降低外周雌激素合成；绝经前使用需按情境联合卵巢功能抑制。",
  "依西美坦": "芳香化酶抑制剂 · 内分泌｜降低外周雌激素合成；绝经前使用需按情境联合卵巢功能抑制。",
  "氟维司群": "选择性雌激素受体降解剂 · 内分泌｜拮抗并促进雌激素受体降解。",
  "艾拉司群": "选择性雌激素受体降解剂 · 内分泌｜拮抗并促进雌激素受体降解。",
  "他莫昔芬": "选择性雌激素受体调节剂 · 内分泌｜在乳腺组织拮抗雌激素受体。",
  "阿比特龙": "雄激素合成抑制剂 · 内分泌｜抑制CYP17A1；原方案伴用激素不可当作同类抗癌药。",
  "恩扎卢胺": "雄激素受体抑制剂 · 内分泌｜阻断雄激素受体依赖转录。",
  "阿帕他胺": "雄激素受体抑制剂 · 内分泌｜阻断雄激素受体依赖转录。",
  "达罗他胺": "雄激素受体抑制剂 · 内分泌｜阻断雄激素受体依赖转录。",
  "依维莫司": "mTORC1通路靶向｜抑制蛋白翻译和细胞生长信号。",
  "利妥昔单抗": "抗CD20单抗 · 靶向免疫｜结合B细胞CD20，募集效应细胞及补体。",
  "达雷妥尤单抗": "抗CD38单抗 · 靶向免疫｜结合浆细胞CD38，促进免疫效应清除。",
  "艾沙妥昔单抗": "抗CD38单抗 · 靶向免疫｜结合浆细胞CD38，促进免疫效应清除。",
  "他法西他单抗": "抗CD19单抗 · 靶向免疫｜结合B细胞CD19并促进免疫介导杀伤。",
  "维泊妥珠单抗": "CD79b抗体偶联药物（ADC）｜递送微管抑制载荷MMAE。",
  "替朗妥昔单抗": "CD19抗体偶联药物（ADC）｜递送导致DNA交联的PBD二聚体载荷。",
  "格菲妥单抗": "双特异性T细胞衔接器 · 免疫｜桥接肿瘤B细胞CD20和T细胞CD3。",
  "塔拉妥单抗": "双特异性T细胞衔接器 · 免疫｜桥接癌细胞DLL3和T细胞CD3。",
  "伊布替尼": "BTK抑制剂 · 小分子靶向｜抑制B细胞受体下游的BTK信号。",
  "泽布替尼": "BTK抑制剂 · 小分子靶向｜抑制B细胞受体下游的BTK信号。",
  "佐妥昔单抗": "CLDN18.2抗体靶向｜结合癌细胞表面CLDN18.2，介导抗体依赖及补体依赖杀伤。",
  "泼尼松": "糖皮质激素｜作用取决于方案：前列腺癌与阿比特龙连用以抑制反应性ACTH升高；部分淋巴瘤/骨髓瘤方案中亦利用其淋巴细胞毒效应。",
  "地塞米松": "糖皮质激素｜作用取决于方案：前列腺癌与阿比特龙连用以抑制反应性ACTH升高；部分淋巴瘤/骨髓瘤方案中亦利用其淋巴细胞毒效应。",
  "维布妥昔单抗": "抗CD30抗体偶联药物（ADC）｜将微管抑制载荷MMAE送至CD30表达细胞。",
  "博度曲妥珠单抗": "HER2抗体偶联药物（ADC）｜经HER2结合和内吞，释放微管抑制载荷Duo-5。",
  "瑞康曲妥珠单抗": "HER2抗体偶联药物（ADC）｜结合HER2并内吞后释放细胞毒载荷。",
  "维贝柯妥塔单抗": "EGFR抗体偶联药物（ADC）｜与表皮生长因子受体结合、内吞并释放细胞毒载荷。",
  "菲诺利单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号，适应证按产品分开。",
  "赛帕利单抗": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号，适应证按产品分开。",
  "dostarlimab": "免疫检查点抑制剂 · PD-1单抗｜阻断T细胞PD-1的抑制信号，适应证按产品分开。",
  "阿得贝利单抗": "免疫检查点抑制剂 · PD-L1单抗｜阻断PD-L1信号。",
  "苏维西塔单抗": "抗VEGF-A抗体｜结合VEGF-A，抑制其激活血管生成受体。",
  "替西木单抗": "抗CTLA-4单抗｜阻断CTLA-4对T细胞活化的抑制。",
  "舒沃替尼": "EGFR抑制剂 · 小分子靶向｜针对异常EGFR激酶信号；不能仅凭同靶点换用。",
  "伊鲁阿克": "ALK抑制剂 · 小分子靶向｜抑制ALK融合驱动信号。",
  "依奉阿克": "ALK抑制剂 · 小分子靶向｜抑制ALK融合驱动信号。",
  "索托拉西布": "KRAS G12C抑制剂 · 小分子靶向｜共价捕获非活化态突变KRAS。",
  "阿达格拉西布": "KRAS G12C抑制剂 · 小分子靶向｜共价捕获非活化态突变KRAS。",
  "图卡替尼": "选择性HER2激酶抑制剂｜抑制HER2激酶介导的生长信号。",
  "zongertinib": "选择性HER2激酶抑制剂｜抑制HER2激酶介导的生长信号。",
  "zenocutuzumab": "HER2/HER3双特异抗体｜阻断NRG1融合介导的HER3激活。",
  "伊马替尼": "小分子靶向｜抑制KIT/PDGFRA激酶，具体变异的敏感性不同。",
  "阿伐替尼": "小分子靶向｜抑制KIT/PDGFRA激酶，具体变异的敏感性不同。",
  "贝组替凡": "抑制HIF-2α转录活性 · 靶向｜阻止HIF-2α与HIF-1β二聚。",
  "阿培利司": "PI3Kα抑制剂 · 靶向｜阻断PI3Kα信号；按适应证核对PIK3CA变异。",
  "卡匹色替": "AKT抑制剂 · 靶向｜阻断AKT磷酸化下游底物。",
  "艾立布林": "微管动力学抑制剂 · 细胞毒化疗｜抑制微管延长。",
  "长春地辛": "抗微管药 · 细胞毒化疗｜抑制微管组装，干扰有丝分裂。",
  "维甲酸": "全反式维甲酸 · 分化治疗｜解除PML::RARA介导的分化阻滞。",
  "维A酸": "全反式维甲酸 · 分化治疗｜解除PML::RARA介导的分化阻滞。",
  "三氧化二砷": "分化/促凋亡治疗｜促使PML::RARA蛋白降解。",
  "放线菌素D": "细胞毒化疗｜与DNA结合并抑制转录。",
  "达卡巴嗪": "烷化细胞毒化疗｜形成DNA损伤，抑制细胞复制。",
  "链脲霉素": "烷化细胞毒化疗｜形成DNA损伤，抑制细胞复制。",
  "奥曲肽": "生长抑素类似物｜结合生长抑素受体，抑制激素释放及部分肿瘤生长。",
  "兰瑞肽": "生长抑素类似物｜结合生长抑素受体，抑制激素释放及部分肿瘤生长。",
  "米哚妥林": "FLT3激酶抑制剂｜抑制FLT3变异介导的异常信号；药物与线次分别核对。",
  "吉瑞替尼": "FLT3激酶抑制剂｜抑制FLT3变异介导的异常信号；药物与线次分别核对。",
  "阿基仑赛": "细胞免疫治疗｜经工程改造的T细胞识别CD19并杀伤肿瘤细胞。",
  "特立妥单抗": "双特异性T细胞衔接器｜桥接骨髓瘤细胞BCMA和T细胞CD3。",
  "ADT": "雄激素剥夺治疗（ADT）｜抑制性腺轴，使睾酮维持去势水平；手术去势也是路径。",
  "抗HER2": "抗HER2治疗｜常见不同药类：胞外抗体（曲妥珠单抗/帕妥珠单抗）、小分子激酶抑制剂（如吡咯替尼）、抗体偶联药（如德曲妥珠单抗）。本条只在原方案未指明具体药物时解释类别。",
  "抗HER-2": "抗HER2治疗｜常见不同药类：胞外抗体（曲妥珠单抗/帕妥珠单抗）、小分子激酶抑制剂（如吡咯替尼）、抗体偶联药（如德曲妥珠单抗）。本条只在原方案未指明具体药物时解释类别。",
  "PD-1/PD-L1": "免疫检查点抑制剂｜PD-1单抗作用在受体侧（如帕博利珠单抗），PD-L1单抗作用在配体侧（如度伐利尤单抗）；二者均解除免疫抑制，不代表可替换。",
  "多靶点TKI": "抗血管生成小分子｜同时抑制血管生成及肿瘤相关多种激酶（具体靶点按药物）。",
  "ATRA+ATO": "维甲酸与砷联合分化治疗不等于常规细胞毒化疗。",
  "亚叶酸": "化疗增效剂｜增强氟尿嘧啶代谢物对胸苷酸合酶的抑制；用于甲氨蝶呤解救时是不同情境。",
  "维泊妥": "CD79b抗体偶联药物（ADC）｜递送微管抑制载荷MMAE。"
};
const COMBINATIONS={
  "mFOLFOX6": [
    "亚叶酸钙",
    "氟尿嘧啶",
    "奥沙利铂"
  ],
  "mFOLFOX": [
    "亚叶酸钙",
    "氟尿嘧啶",
    "奥沙利铂"
  ],
  "FOLFOX": [
    "亚叶酸钙",
    "氟尿嘧啶",
    "奥沙利铂"
  ],
  "FOLFIRI": [
    "亚叶酸钙",
    "氟尿嘧啶",
    "伊立替康"
  ],
  "FOLFOXIRI": [
    "亚叶酸钙",
    "氟尿嘧啶",
    "奥沙利铂",
    "伊立替康"
  ],
  "FOLFIRINOX": [
    "亚叶酸钙",
    "氟尿嘧啶",
    "伊立替康",
    "奥沙利铂"
  ],
  "mFOLFIRINOX": [
    "亚叶酸钙",
    "氟尿嘧啶",
    "伊立替康",
    "奥沙利铂"
  ],
  "CAPEOX": [
    "卡培他滨",
    "奥沙利铂"
  ],
  "CAPOX": [
    "卡培他滨",
    "奥沙利铂"
  ],
  "XELOX": [
    "卡培他滨",
    "奥沙利铂"
  ],
  "FLOT": [
    "氟尿嘧啶",
    "亚叶酸钙",
    "奥沙利铂",
    "多西他赛"
  ],
  "GEMOX": [
    "吉西他滨",
    "奥沙利铂"
  ],
  "GemCarbo": [
    "吉西他滨",
    "卡铂"
  ],
  "EP": [
    "依托泊苷",
    "顺铂"
  ],
  "EC": [
    "依托泊苷",
    "卡铂"
  ],
  "THP": [
    "多西他赛",
    "曲妥珠单抗",
    "帕妥珠单抗"
  ],
  "TAC": [
    "多西他赛",
    "多柔比星",
    "环磷酰胺"
  ],
  "R-CHOP": [
    "利妥昔单抗",
    "环磷酰胺",
    "多柔比星",
    "长春新碱",
    "泼尼松"
  ],
  "Pola-R-CHP": [
    "维泊妥珠单抗",
    "利妥昔单抗",
    "环磷酰胺",
    "多柔比星",
    "泼尼松"
  ],
  "R-CHP": [
    "利妥昔单抗",
    "环磷酰胺",
    "多柔比星",
    "泼尼松"
  ],
  "EMA/CO": [
    "依托泊苷",
    "甲氨蝶呤",
    "放线菌素D",
    "环磷酰胺",
    "长春新碱"
  ],
  "nal-IRI": [
    "脂质体伊立替康"
  ]
};
Object.assign(MECHANISMS,{"恩考芬尼": "RAF通路靶向｜抑制突变BRAF激酶；结直肠癌需注意EGFR反馈。", "抗EGFR": "受体靶向｜如西妥昔单抗/帕尼单抗阻断EGFR胞外配体信号；原条仅写药类时不推定单一产品。", "芦比替定": "细胞毒化疗｜结合DNA小沟并扰乱转录，引起转录相关DNA损伤。", "地罗阿克": "ALK激酶抑制剂｜抑制ALK重排驱动的融合激酶信号。", "瑞拉芙普α": "双功能免疫融合蛋白｜阻断PD-L1，并通过受体结构域捕获转化生长因子β（TGF-β）。", "索卡佐利": "免疫检查点抑制剂｜索卡佐利单抗阻断PD-L1。", "恩朗苏拜": "免疫检查点抑制剂｜恩朗苏拜单抗阻断PD-1。", "赛帕利": "免疫检查点抑制剂｜赛帕利单抗阻断PD-1。", "卡度尼利": "免疫检查点双抗｜同时阻断PD-1与CTLA-4。", "艾帕洛利托沃瑞利": "双功能组合抗体｜两种组分分别阻断PD-1与CTLA-4。", "罗普司亭": "造血支持 · 血小板生成素受体激动剂（TPO-RA）｜促进巨核细胞增殖和血小板生成。", "海曲泊帕": "造血支持 · 血小板生成素受体激动剂（TPO-RA）｜刺激巨核细胞生成血小板。", "rhIL-11": "造血支持 · 重组人白细胞介素11（rhIL-11）｜促进巨核细胞成熟、血小板生成。", "rhTPO": "造血支持 · 重组人血小板生成素（rhTPO）｜促进巨核细胞及血小板生成。", "ESA": "造血支持 · 促红细胞生成剂（ESA）｜刺激红系祖细胞成熟，不用于应急纠正贫血。", "EPO": "造血支持 · 促红细胞生成素（EPO）｜为红系生成提供受体刺激。", "甲泼尼龙": "糖皮质激素 · 支持与毒性处理｜抑制炎症及免疫反应，不替代对感染等病因的排查。", "镭-223": "放射性药物｜靶向高骨转换部位释放短程α粒子；适应证按癌种和地区确认。", "氟嘧啶": "细胞毒化疗药类｜氟尿嘧啶、卡培他滨等干扰胸苷酸合成；具体制剂以方案为准。", "铂类": "DNA交联型细胞毒化疗药类｜顺铂、卡铂、奥沙利铂等，剂量与毒性不可互换。", "紫杉类": "微管稳定型细胞毒化疗药类｜紫杉醇、多西他赛等，制剂及用法不可互换。", "抗血管": "抑制血管生成药类｜可为配体/受体抗体或多激酶抑制剂，以原组合成分为准。", "PARP": "聚腺苷二磷酸核糖聚合酶抑制剂｜如奥拉帕利，抑制修复并捕获PARP-DNA复合体。", "CDK4/6抑制剂": "靶向｜如哌柏西利、瑞波西利、达尔西利、阿贝西利，抑制RB磷酸化并阻断细胞周期。", "芳香化酶抑制剂": "内分泌｜来曲唑、阿那曲唑等抑制雌激素合成，绝经前按情境合卵巢抑制。", "PD-1抑制剂": "免疫检查点药类｜作用于PD-1受体侧，药物选择依各自试验及适应证。", "抗体偶联药物": "抗体偶联药物（ADC）｜抗体识别指定靶点并递送细胞毒载荷；识别抗原及载荷随药物而变。"});
const MECH_KEYS=Object.keys(MECHANISMS).sort((a,b)=>b.length-a.length);
const CANONICAL={
 '白蛋白紫杉醇':'白蛋白结合型紫杉醇','5-FU':'氟尿嘧啶','亚叶酸':'亚叶酸钙','培米替尼':'佩米替尼','托泊替康':'拓扑替康','替雷利珠':'替雷利珠单抗','卡瑞利珠':'卡瑞利珠单抗','帕博利珠':'帕博利珠单抗','纳武利尤':'纳武利尤单抗','特瑞普利':'特瑞普利单抗','阿替利珠':'阿替利珠单抗','斯鲁利':'斯鲁利单抗','派安普利':'派安普利单抗','塔戈利':'塔戈利单抗','T-DXd':'德曲妥珠单抗','T-DM1':'恩美曲妥珠单抗','维泊妥':'维泊妥珠单抗','TAS-102':'曲氟尿苷替匹嘧啶'
};
function latinMention(s,k){
 const q=[...k].map(x=>'.*+?^$()[]{}|\\'.includes(x)?'\\'+x:x).join('');
 return new RegExp('(?:^|[^A-Za-z0-9-])'+q+'(?=$|[^A-Za-z0-9-])','i').test(s);
}
function drugMechanisms(s='',cancer=''){
 const raw=String(s??'');let remaining=raw;const found=new Map();
 const add=k=>{k=CANONICAL[k]||k;if(MECHANISMS[k])found.set(k,MECHANISMS[k]);};
 for (const k of MECH_KEYS) {
   if(k==='抗HER2'&&/不含|既往|核对/.test(raw))continue;
   if(/^[A-Za-z0-9]/.test(k)?latinMention(remaining,k):remaining.includes(k)){
     add(k);if(!/^[A-Za-z0-9]/.test(k))remaining=remaining.replaceAll(k,' ');
   }
 }
 for(const [k,ns] of Object.entries(COMBINATIONS)){
   if(['EC','EP'].includes(k)&&cancer!=='lung')continue;
   if(latinMention(raw,k))ns.forEach(add);
 }
 const chop=['环磷酰胺','多柔比星','长春新碱','泼尼松'];
 const local={
 breast:{EC:['表柔比星','环磷酰胺'],AC:['多柔比星','环磷酰胺'],TC:['多西他赛','环磷酰胺'],GP:['吉西他滨','顺铂'],SG:['戈沙妥珠单抗']},
 lymphoma:{CHOP:chop,'R-CHOP':['利妥昔单抗',...chop],'CR-CHOP':['利妥昔单抗',...chop],'Hi-CHOP':chop,'R-CHOEP':['利妥昔单抗',...chop,'依托泊苷'],'Pola-R-CHP':['维泊妥珠单抗','利妥昔单抗','环磷酰胺','多柔比星','泼尼松'],'DA-EPOCH-R':['依托泊苷','泼尼松','长春新碱','环磷酰胺','多柔比星','利妥昔单抗'],DHAP:['地塞米松','阿糖胞苷','顺铂'],ICE:['异环磷酰胺','卡铂','依托泊苷'],GDP:['吉西他滨','地塞米松','顺铂'],'Glofit-GemOx':['格菲妥单抗','吉西他滨','奥沙利铂']},
 sarcoma:{VAC:['长春新碱','放线菌素D','环磷酰胺'],VI:['长春新碱','伊立替康'],VCD:['长春新碱','环磷酰胺','多柔比星'],IE:['异环磷酰胺','依托泊苷']}
 }[cancer]||{};
 const contextual=raw.replace(/([0-9]+)(?=(?:Pola-|R-CHOP|Hi-CHOP|CR-CHOP|R-CHOEP|DA-EPOCH-R))/g,'$1 ').replace(/R-CHOP21/g,'R-CHOP');
 if(cancer==='lymphoma'&&/±R|＋2R/.test(raw))add('利妥昔单抗');
 for(const [k,ns] of Object.entries(local))if(latinMention(contextual,k)&&!(/原书本页标AC/.test(raw)&&k==='AC'))ns.forEach(add);
 return [...found];
}
function mechanismDetails(raw,cancer,title='展开药物类别与作用原理',open=false){
 const rows=drugMechanisms(raw,cancer);
 if(!rows.length)return '';
 return '<details class="clinical-details"'+(open?' open':'')+'><summary>'+escapeHTML(title)+'</summary><ul class="drug-mechanism-list">'+rows.map(([n,m])=>'<li><b>'+escapeHTML(n)+'：</b>'+escapeHTML(m)+'</li>').join('')+'</ul></details>';
}
function metricHTML(label,val){
 return val&&!/^(?:[—–-]|未报告|未录入|未给|未列|摘要未|原文未|无数据|不适用)(?:.*)?$/.test(String(val).trim())?'<div class="metric"><small>'+escapeHTML(label)+'</small><strong>'+escapeHTML(val)+'</strong></div>':'';
}
function outcomeMetrics(s){
 const html=metricHTML('中位总生存期（OS）',s.os)+metricHTML('中位无进展生存期（PFS）',s.pfs);
 return html?'<div class="metrics">'+html+'</div>':'';
}

const ONCOLOGY_MECH_SOURCES=[['国家卫健委·新型抗肿瘤药物临床应用指导原则（2025年版）','https://www.nhc.gov.cn/yzygj/c100067/202601/460c2377aa294b55baacd339b8b19eb8.shtml'],['美国国立癌症研究所（NCI）药物词典','https://www.cancer.gov/publications/dictionaries/cancer-drug'],['美国国立癌症研究所（NCI）· 免疫检查点抑制剂','https://www.cancer.gov/about-cancer/treatment/types/immunotherapy/checkpoint-inhibitors']];
Object.assign(MECHANISMS,{
  '佐利替尼':'EGFR激酶抑制剂｜阻断突变EGFR驱动信号；中国标签有特定敏感突变合并中枢转移场景。',
  '美凡厄替尼':'不可逆EGFR/HER2激酶抑制剂｜阻断两类受体激酶磷酸化；中国获批局晚/转移性非小细胞肺癌的EGFR L858R一线。',
});
MECH_KEYS.push('佐利替尼','美凡厄替尼');
PRECISION.lung.refs.push(['国家药监局 · 佐利替尼','https://english.nmpa.gov.cn/2025-02/19/c_1073661.htm'],['深交所药品注册公告 · 美凡厄替尼','https://disc.static.szse.cn/disc/disk03/finalpage/2025-10-25/57cae36e-13fa-4d15-8551-59348ad42a13.PDF']);
PRECISION.lung.rows.splice(1,0,['EGFR 19号外显子缺失/L858R伴中枢转移，或单独L858R','佐利替尼阻断EGFR激酶，中国标签为前一情境；美凡厄替尼不可逆抑制EGFR/HER2激酶，中国标签为后一情境。','均核对局晚/转移一线条件；美凡厄替尼的中国获批人群不是所有EGFR敏感突变。']);
