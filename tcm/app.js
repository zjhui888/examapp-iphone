/* 方药研习 — dependency-free, local-first learning UI. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const enc = encodeURIComponent;
  const R = window.TCM_REFERENCE, L = window.TCM_LEARNING, X = window.TCM_EXTRA, S = window.TCM_SHENNONG, ST = window.TCM_SHENNONG_THEORY, SC = window.TCM_SHENNONG_CASES, SF = window.TCM_SHENNONG_FULL;
  if (!R || !L || !X || !window.TCM_DATA?.length) {
    $('main').innerHTML = '<div class="empty loading-error">部分学习资料未加载，请刷新页面重试。</div>'; return;
  }
  const read = (key, fallback) => { try { const value=JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
  let storageOK = true;
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { storageOK=false; toast('浏览器未允许保存，请勿清除当前页面'); return false; } }
  const unique = a => [...new Set(a)];
  const cleanName = name => name.replace(/[（(].*$/, '');
  const extraAliases = {'生地黄':'地黄','炒川楝子':'川楝子','炒蒺藜':'蒺藜','蜜紫菀':'紫菀','藕节炭':'藕节','炒瓜蒌子':'瓜蒌子','炒牵牛子':'牵牛子','煅赭石':'赭石','代赭石':'赭石','盐车前子':'车前子','盐补骨脂':'补骨脂','制巴戟天':'巴戟天','醋青皮':'青皮','醋乳香':'乳香','醋没药':'没药','醋三棱':'三棱','醋五灵脂':'五灵脂','生蒲黄':'蒲黄','蒲黄炭':'蒲黄','熟大黄':'大黄','炒莱菔子':'莱菔子','炒紫苏子':'紫苏子','炒葶苈子':'葶苈子','人参片':'人参','盐益智仁':'益智仁','麸炒芡实':'芡实','醋甘遂':'甘遂','醋芫花':'芫花','醋商陆':'商陆','炒蔓荆子':'蔓荆子','滑石粉':'滑石','焦栀子':'栀子','炒僵蚕':'僵蚕','烫水蛭':'水蛭','冬瓜子（炒）':'冬瓜子','冬瓜子(炒)':'冬瓜子','红大戟（炒）':'红大戟','绵萆薢':'萆薢'};
  const base = n => extraAliases[n] || R.aliases[n] || n;
  const parse = f => [...f.dose.matchAll(/([\p{Script=Han}]+(?:[（(][^）)]*[）)])?)\s*(\d+(?:\.\d+)?)\s*(g|克|枚|个|条|片|mL|ml)?(?:\s*([（(][^）)]*[）)]))?/gu)].map(m => {
    const before=m[1].match(/[（(].*[）)]$/)?.[0] || '';
    const name=/甘草/.test(m[1]) && /甘草片/.test(before) ? m[1] : m[1].replace(/[（(].*$/,'');
    return {name, key:base(name), dose:m[2]+(m[3] || '（原录未标单位）') + (/先煎|后下|包煎|烊化|冲服/.test(before)?before:'') + (m[4] || ''), raw:m[0]};
  });
  const U=window.TCM_FORMULA_UPDATES, TT=window.TCM_TANGTOU;
  const F = [...window.TCM_DATA,...U.extra].map(f => ({...f, title:cleanName(f.name), items:parse(f), flagged:[131,135].includes(f.id),effect:U.clinical[f.id][0],indications:U.clinical[f.id][1]}));
  const tm=new Map(TT.entries.map(e=>[e.id,e]));
  const OL=window.TCM_ONCOLOGY_LECTURES||{documents:[],entries:[]};
  const olm=new Map(OL.entries.map(e=>[e.id,e]));
  const fm = new Map(F.map(f => [String(f.id), f]));
  const H = new Map();
  F.forEach(f=>f.items.forEach(i=>{if(!H.has(i.key)) H.set(i.key,{name:i.key,records:[]});H.get(i.key).records.push({f,...i});}));
  const core = new Map(X.herbs.map(a=>[a[0],{name:a[0],cat:a[1],taste:a[2],meridian:a[3],alias:a[4],effect:a[5],indications:a[6],use:a[7],note:a[8],identify:a[9],source:a[10]}]));
  core.forEach((_,n)=>{if(!H.has(n))H.set(n,{name:n,records:[]});});
  const groups = {
    '解表药':'麻黄 桂枝 紫苏叶 生姜 荆芥 防风 羌活 白芷 细辛 藁本 薄荷 牛蒡子 蝉蜕 桑叶 菊花 葛根 柴胡 升麻 淡豆豉 浮萍 蔓荆子',
    '清热药':'青黛 天葵子 山慈菇 石膏 知母 芦根 天花粉 淡竹叶 栀子 夏枯草 黄芩 黄连 黄柏 龙胆 苦参 金银花 连翘 蒲公英 紫花地丁 野菊花 白花蛇舌草 半枝莲 重楼 土茯苓 白蔹 败酱草 鱼腥草 白英 射干 山豆根 马齿苋 绵马贯众 地黄 玄参 牡丹皮 赤芍 水牛角 紫草 新疆紫草 青蒿 地骨皮 银柴胡 白鲜皮',
    '泻下药':'大黄 芒硝 火麻仁 郁李仁 甘遂 京大戟 红大戟 芫花 牵牛子 商陆',
    '祛风湿药':'独活 秦艽 木瓜 威灵仙 防己 桑寄生 海风藤 徐长卿',
    '化湿药':'藿香 佩兰 苍术 厚朴 砂仁 豆蔻 草果 草果仁 草豆蔻',
    '利水渗湿药':'菝葜 茯苓 薏苡仁 猪苓 泽泻 车前子 车前草 通草 木通 川木通 滑石 萹蓄 瞿麦 灯心草 萆薢 茵陈 金钱草 大腹皮 茯苓皮 姜皮 赤小豆 泽漆 地肤子',
    '温里药':'附子 干姜 肉桂 吴茱萸 小茴香 高良姜 丁香 花椒',
    '理气药':'陈皮 青皮 枳实 枳壳 木香 香附 乌药 沉香 檀香 川楝子 橘核',
    '消食药':'山楂 建曲 神曲 六神曲 麦芽 谷芽 炒谷芽 鸡内金 莱菔子',
    '驱虫药':'槟榔 使君子 雷丸 鹤虱',
    '止血药':'小蓟 大蓟 地榆 槐花 藕节 仙鹤草 白及 蒲黄 茜草 艾叶 伏龙肝 荆芥穗炭 姜炭',
    '活血化瘀药':'川芎 延胡索 郁金 姜黄 乳香 没药 五灵脂 丹参 红花 桃仁 牛膝 川牛膝 三棱 莪术 土鳖虫 水蛭 虻虫 益母草 泽兰 凌霄花 鸡血藤 苏木',
    '化痰止咳平喘药':'蛤壳 半夏 天南星 胆南星 浙贝母 川贝母 瓜蒌 瓜蒌子 瓜蒌皮 竹茹 前胡 桔梗 苦杏仁 紫苏子 百部 紫菀 款冬花 桑白皮 葶苈子 白果仁 枇杷叶 白前 浮海石 青礞石 昆布 海藻 胖大海 芥子 炒芥子',
    '安神药':'酸枣仁 柏子仁 远志 茯神 龙骨 首乌藤 合欢皮',
    '平肝息风药':'蒺藜 牡蛎 赭石 石决明 天麻 钩藤 地龙 全蝎 蜈蚣 僵蚕',
    '开窍药':'石菖蒲 冰片 麝香',
    '补虚药':'人参 党参 太子参 西洋参 黄芪 白术 山药 白扁豆 炒白扁豆 甘草 大枣 饴糖 杜仲 菟丝子 补骨脂 巴戟天 仙茅 肉苁蓉 鹿角胶 当归 熟地黄 白芍 阿胶 制何首乌 何首乌 龙眼肉 麦冬 天冬 北沙参 南沙参 沙参 玉竹 石斛 百合 枸杞子 墨旱莲 女贞子 龟甲 鳖甲 黄精 酒黄精 灵芝',
    '收涩药':'肉豆蔻 五味子 乌梅 诃子 山茱萸 莲子 芡实 浮小麦 益智仁 刺猬皮',
    '外用及其他':'夜明砂 皂角刺 蜂房 露蜂房 守宫 冬瓜子'
  };
  const tax = new Map(); Object.entries(groups).forEach(([c,s])=>s.split(' ').forEach(n=>tax.set(n,c)));
  H.forEach(h=>{h.core=core.get(h.name);h.cat=h.core?.cat || tax.get(h.name) || '外用及其他';h.effect=h.core?.effect || R.modern[h.name] || '按原站药名建立的配伍索引；专条功效待核。';});
  let herbList=[...H.values()].sort((a,b)=>b.records.length-a.records.length || a.name.localeCompare(b.name,'zh-CN'));
  let fav = read('tcm-fav-v1',[]); if(!Array.isArray(fav)) fav=[];
  let bookmarks=read('tcm-bookmarks-v2',[]);if(!Array.isArray(bookmarks))bookmarks=[];
  let notes=read('tcm-notes-v2',{});if(!notes || typeof notes!=='object'||Array.isArray(notes)) notes={};
  let theme=read('tcm-theme-v2','dark');
  document.documentElement.dataset.theme=theme==='light'?'light':'dark';
  const state={query:{},category:{},mode:{formula:'all',oncology:'experts'},limit:{},lastDetail:''};
  let current={section:'home',id:''};let toastTimer;
  const iconPaths={
    home:'M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10',
    herb:'M12 21V8M12 14C3 15 2 7 4 3c6 0 10 5 8 11ZM12 19c8 0 10-6 9-10-6 0-10 5-9 10Z',
    shennong:'M4 19c4-1 5-5 8-9 2-3 5-4 8-4-1 5-3 8-7 10-3 1-6 1-9 3ZM4 19c0-5 2-9 6-12',
    formula:'M5 4h13a2 2 0 0 1 2 2v15H6a3 3 0 0 1 0-6h14M6 4a3 3 0 0 0-3 3v11M7 8h9M7 11h6M8 17h8',
    oncology:'M12 21c-1-3-9-7-9-13a4 4 0 0 1 7-3l2 2 2-2a4 4 0 0 1 7 3c0 6-8 10-9 13ZM12 10v7M8.5 13.5h7',
    medicine:'M8 3h8v4H8zM9 7v2M15 7v2M6 11c0-1 1-2 3-2h6c2 0 3 1 3 2v9c0 1-1 2-2 2H8c-1 0-2-1-2-2zM6 13h12M10 16h4M12 14v4',
    search:'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
    back:'m15 4-8 8 8 8',chevron:'m9 5 7 7-7 7',moon:'M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z',sun:'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    star:'m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',clock:'M12 7v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',info:'M12 11v6M12 7h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',camera:'M4 6h4l2-3h4l2 3h4v15H4zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',note:'M5 3h11l3 3v15H5zM8 9h8M8 13h8M8 17h5',menu:'M4 6h16M4 12h16M4 18h16',check:'m4 12 5 5L20 6',copy:'M9 8h12v14H9zM16 8V2H3v14h6'
  };
  const icon=(name,cls='')=>'<svg class="'+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(iconPaths[name]||iconPaths.herb)+'"/></svg>';
  const link=(label,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
  const block=(title,content,cls='')=>'<section class="detail-block '+cls+'"><h3>'+esc(title)+'</h3>'+content+'</section>';
  const p=s=>'<p>'+esc(s)+'</p>';
  function sources(list){return '<ul class="source-links">'+list.map(([title,url])=>'<li>'+link(title,url)+'<small>'+esc(new URL(url).hostname)+' · 本次整理 2026-12-23</small></li>').join('')+'</ul>';}
  const badge=(text,cls='')=>'<span class="tag '+cls+'">'+esc(text)+'</span>';
  const songMarkup=s=>'<div class="song" data-original-song="'+esc(s)+'">'+(String(s).match(/[^，；。\n,;]+[，；。,;]?/g)||[]).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>';
  const route=(s,id='')=>'#'+s+(id?'/'+enc(id):'');
  const isSaved=(s,id)=>s==='formula'?fav.includes(+id):bookmarks.includes(s+':'+id);
  function toast(t){$('toast').textContent=t;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2500);}
  function getSong(f){if(U.word[f.id])return {song:U.word[f.id].song,label:'Word 口试歌诀 · 原文',source:null};if(f.id===184)return {song:f.song,label:'用户截图歌诀',source:null};const custom=L.custom[f.id];return custom?{song:custom,label:'本站记忆歌 · 新编',source:null}: {song:f.song || '',label:'本站记忆歌 · 原站整理',source:null};}
  function classical(f){if(U.word[f.id])return null;if([122,151,169,177,131,135].includes(f.id))return null;return L.songs[f.title] || null;}
  function topbar(title='方药研习',parent='home',detail=false){
    $('topbar').innerHTML='<div class="topbar-inner">'+(current.section==='home'?'<a class="round" href="#about" aria-label="资料与工具">'+icon('menu')+'</a>':'<a class="round" href="'+route(parent)+'" data-back aria-label="返回">'+icon('back')+'</a>')+'<div><h1>'+esc(title)+'</h1>'+(current.section==='home'?'<span class="eyebrow">THE STUDY OF CHINESE MEDICINE</span>':'')+'</div>'+(detail?'<button class="round" data-save="'+esc(current.section+':'+current.id)+'" aria-label="'+(isSaved(current.section,current.id)?'取消收藏':'收藏条目')+'" aria-pressed="'+isSaved(current.section,current.id)+'">'+icon('star')+'</button>':'<button class="round" data-toggle-theme aria-label="切换明暗主题">'+icon(document.documentElement.dataset.theme==='dark'?'sun':'moon')+'</button>')+'</div>';
    const tabs=[['home','首页'],['herb','中药'],['formula','方剂'],['oncology','中医肿瘤'],['medicine','中成药']];
    $('bottomNav').innerHTML=tabs.map(([s,n])=>'<a href="'+route(s)+'" class="'+((current.section===s||(s==='herb'&&current.section==='shennong')||(s==='formula'&&current.section==='tangtou')||(s==='oncology'&&current.section==='lectures'))?'active':'')+'"'+((current.section===s||(s==='herb'&&current.section==='shennong')||(s==='formula'&&current.section==='tangtou')||(s==='oncology'&&current.section==='lectures'))?' aria-current="page"':'')+'>'+icon(s)+'<span>'+n+'</span></a>').join('');
  }
  function footer(){return '<footer class="site-foot">方药研习 · 学而有据，方药有源<br>医学学习资料，须辨证并核对现行说明书。<br><a href="#about">资料与版本</a> · <a href="./case/">处方拆解</a></footer>';}
  function home(){
    topbar();
    const day=Math.floor(Date.now()/86400000),daily=X.herbs[day%X.herbs.length];
    const records=read('tcm-daily-fsrs6-v1',{}).records || {};
    const today=new Date().toDateString();
    const reviewed=Object.entries(records).filter(([id,r])=>fm.has(id)&&!fm.get(id).flagged&&new Date(r.lastAt).toDateString()===today).length;
    const learned=Object.keys(records).filter(id=>fm.has(id)&&!fm.get(id).flagged).length;
    const due=Object.entries(records).filter(([id,r])=>fm.has(id)&&!fm.get(id).flagged&&r.due<=Date.now()).length;
    $('main').innerHTML='<div class="home-intro"><b>一药一方，日有所学</b><span>'+new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric'})+' · 研习手记</span></div>'+
      '<article class="hero"><div class="hero-content"><div class="eyebrow">今日一药 / DAILY HERB</div><h2>'+esc(daily[0])+'<span class="seal">中药</span></h2><p class="hero-meta">'+esc(daily[2])+' · 归'+esc(daily[3])+'</p><p class="hero-effect">'+esc(daily[5])+'</p><a href="'+route('herb',daily[0])+'">查看详情 '+icon('chevron')+'</a></div><span class="hero-foot">本草意象 · 插画非鉴药图</span></article>'+
      '<div class="modules">'+[['herb','中药','385 条本经讲义 · 现代索引'],['formula','方剂','184 条原录及玉液汤 · 汤头专栏'],['oncology','中医肿瘤','24期系列讲义 · 名医经验'],['medicine','中成药',X.medicines.length+' 条制剂资料']].map(([s,n,d])=>'<a class="module-card" href="'+route(s)+'"><span class="icon-disc">'+icon(s)+'</span><b>'+n+'</b><small>'+d+'</small></a>').join('')+'<a class="module-card" href="./skills/"><span class="icon-disc">'+icon('note')+'</span><b>执业医师实操考核</b><small>第一站 · 第二站 · 第三站</small></a></div>'+
      '<div class="home-two"><article class="study-card"><span class="eyebrow">温 故 知 新</span><h3>把方歌，记进心里</h3><p>先回想，再翻看；原歌与本站药味分开核对。</p><div class="daily-stats"><div><b>'+learned+'</b><small>已学方剂</small></div><div><b>'+due+'</b><small>到期复习</small></div><div><b>'+fav.length+'</b><small>收藏方剂</small></div></div><a class="primary" href="study.html">开始每日背诵 '+icon('chevron')+'</a></article><div class="quick-links"><a href="#favorites">'+icon('star')+'我的收藏</a><a href="#notes">'+icon('note')+'研习笔记</a><a href="./case/">'+icon('formula')+'处方拆解</a><a href="study.html#today-review">'+icon('clock')+'今日回顾 · '+reviewed+'方</a></div></div>'+
      '<div class="section-heading"><h2>从经典，到临床思路</h2><a class="text-link" href="#oncology">进入肿瘤研习 ›</a></div>'+rowFormula(fm.get('8'))+
      '<div class="quote">熟读而精思 · 博学而审问</div>'+footer();
  }
  const categoryShort={
    '解表祛邪与疏风宣肺':'解表','和解少阳与疏肝调脾':'和解','清热泻火与解毒凉血':'清热','清虚热与养阴润燥':'滋阴','温里散寒与回阳通脉':'温里','益气健脾与养血扶正':'补气','补肾固摄与滋养阴阳':'补肾','理气宽中与和胃降逆':'理气','消食导滞与攻下逐积':'消导','芳化湿浊与利水通淋':'祛湿','化痰止咳与平喘散结':'化痰','活血逐瘀与通络止痛':'活血','平肝息风与养心安神':'安神','祛风除湿与止痒除痹':'祛风','肿瘤专方与扶正解毒':'肿瘤','外治专方':'外治'
  };
  function shortCat(c){return categoryShort[c] || c.replace(/药$/,'').replace('化痰止咳平喘','化痰').replace('活血化瘀','活血').replace('利水渗湿','利水').replace('外用及其他','其他').slice(0,4);}
  const formulaCats=unique(F.map(f=>f.cat));
  function rowFormula(f){return '<a class="row" href="'+route('formula',String(f.id))+'"><div class="row-body"><div class="row-top"><h3>'+esc(f.title)+'</h3>'+badge(f.source)+(f.flagged?badge('方名待核','warn'):'')+'</div><p>'+esc(f.flagged?'原录组成与方名明显不符，保留原文供核对。':f.effect+'；'+f.indications)+'</p><div class="doctor">'+esc(f.cat)+' · 记录 '+f.id+'</div></div>'+icon('chevron','chevron')+'</a>';}
  function rowHerb(h){const c=h.core;const variants=unique(h.records.map(r=>r.name));return '<a class="row" href="'+route('herb',h.name)+'"><div class="herb-monogram">'+esc(h.name.charAt(0))+'<small>本 草</small></div><div class="row-body"><div class="row-top"><h3>'+esc(h.name)+'</h3>'+badge(c?'来源摘要':'方药索引',c?'':'gold')+'</div><p>'+esc(c?.alias || variants.join('、') || h.effect)+'</p><div class="doctor">'+esc(h.cat)+' · '+h.records.length+' 次原录配伍</div></div>'+icon('chevron','chevron')+'</a>';}
  function rowExpert(e){return '<a class="row" href="'+route('oncology',e.id)+'"><div class="row-body"><div class="row-top"><h3>'+esc(e.name)+'</h3>'+badge(e.category)+'</div><p>'+esc(e.effect)+'</p><div class="doctor">'+esc(e.doctor)+' · '+esc(e.version)+'</div></div>'+icon('chevron','chevron')+'</a>';}
  function rowMedicine(m){return '<a class="row" href="'+route('medicine',m.id)+'"><div class="row-body"><div class="row-top"><h3>'+esc(m.name)+'</h3>'+badge(m.type,m.cat==='院内制剂'?'gold':'')+'</div><p>'+esc(m.effect)+'</p><div class="doctor">'+esc(m.cat)+' · '+esc(m.source[0])+'</div></div>'+icon('chevron','chevron')+'</a>';}
  function getCategories(s){return s==='herb'?unique(herbList.map(h=>h.cat)).sort((a,b)=>Object.keys(groups).indexOf(a)-Object.keys(groups).indexOf(b)):s==='formula'?formulaCats:s==='tangtou'?unique(TT.entries.map(e=>e.cat)):s==='medicine'?unique(X.medicines.map(m=>m.cat)):s==='lectures'?['2025年','2026年']:['肺癌','胰腺癌','放化疗支持'];}
  const oncologyOriginalIds=[110,120,153,154,157];
  function browse(s){
    const titles={herb:'中药',formula:'方剂',tangtou:'汤头歌诀',lectures:'肿瘤系列讲义',oncology:'中医肿瘤',medicine:'中成药'};
    const placeholders={herb:'搜索药名、别名、功效、相关方剂',formula:'搜索全部方剂、药物组成、方歌、功效主治',tangtou:'搜索古方、歌诀、功效主治',lectures:'搜索全部讲义、方药、癌种、理论',oncology:'搜索医家、方名、药物、癌种、讲义',medicine:'搜索药名、成分、功能主治'};
    topbar(titles[s],s==='tangtou'?'formula':s==='lectures'?'oncology':'home');
    const q=state.query[s]||''; const mode=state.mode[s];
    const segments=s==='formula'?'<div class="segments" aria-label="方剂范围">'+[['all','全部原录方'],['classic','有经典原歌'],['saved','我的收藏']].map(([v,n])=>'<button data-mode="'+v+'" class="'+(mode===v?'active':'')+'">'+n+'</button>').join('')+'</div>':s==='oncology'?'<div class="segments" aria-label="肿瘤资料范围">'+[['experts','名医经验'],['original','原站肿瘤方'],['pairs','支持治疗药对']].map(([v,n])=>'<button data-mode="'+v+'" class="'+(mode===v?'active':'')+'">'+n+'</button>').join('')+'</div>':'';
    const intro=s==='herb'?'保留炮制与药名差异。原录用量在各方下逐条核对。':s==='formula'?'184 条学习方；原有183条剂量不变，匹配口试Word优先。':s==='oncology'?'按医家与文献版本学习。经验方、研究配方、成果制剂分别标明。':s==='lectures'?'2025—2026年原讲义共24期65页，按原期次全文导入。按年份筛选或搜索全文。':s==='tangtou'?'汪昂古本二十门，202首主歌及125条附方、异名及版本、4条附录；古代证候仅供学习，非处方。古籍版本异文及未独立命名的加减仍须核对。':'按具体厂家、剂型与公开来源学习；院内制剂单独标记。';
    $('main').innerHTML='<div class="search-box">'+icon('search')+'<input type="search" id="search" autocomplete="off" aria-label="'+esc(placeholders[s])+'" placeholder="'+esc(placeholders[s])+'" value="'+esc(q)+'"></div>'+segments+(s==='herb'?shennongEntry():s==='formula'?tangtouEntry():s==='oncology'?lectureEntry():s==='lectures'?lectureSources():'')+'<p class="list-note">'+intro+'</p><div id="quickFilters" class="filters"></div><div class="result-meta"><span id="resultCount" role="status" aria-live="polite"></span><button data-clear>清除筛选</button></div><div class="list-shell"><div id="results"></div><aside class="category-rail" id="categories" aria-label="分类索引"></aside></div>'+footer();
    $('search').addEventListener('input',ev=>{state.query[s]=ev.target.value;state.limit[s]=60;renderList();});
    renderList();
  }
  function match(obj,q){return !q || Object.values(obj).filter(v=>typeof v==='string').join(' ').toLowerCase().includes(q.toLowerCase());}
  function renderList(){
    const s=current.section,q=(state.query[s]||'').trim(),cat=state.category[s]||'',mode=state.mode[s];
    const cats=getCategories(s);
    $('categories').innerHTML=['',...cats].map(c=>'<button data-category="'+esc(c)+'" class="'+(cat===c?'active':'')+'" title="'+esc(c||'全部分类')+'">'+(c?esc(shortCat(c)):'全部')+'</button>').join('');
    $('quickFilters').innerHTML=s==='oncology'&&mode==='pairs'?'':['',...cats].map(c=>'<button class="filter '+(cat===c?'active':'')+'" data-category="'+esc(c)+'">'+esc(c||'全部分类')+'</button>').join('');
    let data=[],renderer;
    if(s==='formula') {data=F.filter(f=>(!cat||f.cat===cat)&&(mode!=='classic'||classical(f))&&(mode!=='saved'||fav.includes(f.id))&&match({...f,drugNames:f.items.map(i=>i.name+' '+i.key).join(' '),newSong:getSong(f).song,classic:classical(f)?.song||''},q));renderer=rowFormula;}
    else if(s==='lectures'){data=OL.entries.filter(e=>(!cat||e.year+'年'===cat)&&lectureMatch(e,q));renderer=e=>lectureRow(e,q);}
    else if(s==='tangtou'){data=TT.entries.filter(e=>(!cat||e.cat===cat)&&match(e,q));renderer=tangtouRow;}
    else if(s==='herb'){data=herbList.filter(h=>(!cat||h.cat===cat)&&match({...h,aliases:h.core?.alias||'',variants:h.records.map(r=>r.name+' '+r.f.name).join(' ')},q));renderer=rowHerb;}
    else if(s==='medicine'){data=X.medicines.filter(m=>(!cat||m.cat===cat)&&match(m,q));renderer=rowMedicine;}
    else if(mode==='original'){data=F.filter(f=>oncologyOriginalIds.includes(f.id)&&(!cat||(cat==='肺癌'&&[110,120].includes(f.id))||(cat==='放化疗支持'&&[153,154,157].includes(f.id)))&&match(f,q));renderer=rowFormula;}
    else if(mode==='pairs'){
      data=X.pairs.filter(a=>a.join(' ').includes(q));
      $('results').innerHTML='<p class="list-note">孙桂芝药对经验；以下为文献原录剂量，记忆歌为本站新编。</p><div class="pair-grid">'+data.map(a=>'<article class="pair-card"><h3>'+esc(a[0])+'</h3><p class="pair-dose">'+esc(a[1])+'</p><p>'+esc(a[2])+'</p><blockquote>'+esc(a[3])+'</blockquote></article>').join('')+'</div>'+block('原始来源',sources([X.pairSource]));
      $('resultCount').textContent=data.length+' 组支持治疗药对';$('categories').innerHTML='';return;
    } else {data=X.experts.filter(e=>(!cat||e.category===cat)&&match(e,q));renderer=rowExpert;}
    const limit=state.limit[s]||60;
    $('resultCount').textContent=data.length+' 条'+(cat?' · '+cat:'')+(q?' · “'+q+'”':'');
    $('results').innerHTML=data.length?data.slice(0,limit).map(renderer).join('')+(data.length>limit?'<button class="secondary list-more" data-more>继续查看（剩余 '+(data.length-limit)+' 条）</button>':''):'<div class="empty">'+icon('search')+'<h3>暂未找到相应条目</h3><p>试试药名的简写，或清除分类后再搜索。</p><button class="secondary" data-clear>清除筛选</button></div>';
    if(s==='oncology'&&q){const found=OL.entries.filter(e=>lectureMatch(e,q));if(found.length)$('results').insertAdjacentHTML('afterbegin','<div class="section-label">系列讲义全文匹配</div>'+found.map(e=>lectureRow(e,q)).join(''));}
    if(s==='herb'&&q&&SF){const found=SF.entries.filter(e=>shenNameMatch(e,q));if(found.length)$('results').insertAdjacentHTML('afterbegin','<div class="section-label">古籍讲义匹配（与现代药典分列）</div>'+found.slice(0,12).map(shenRow).join('')+(found.length>12?'<a class="secondary" href="#shennong">查看其余讲义条目</a>':''));}
  }
  function detailHeading(name,tags,sub,ic){return '<div class="detail-head"><span class="icon-disc">'+icon(ic)+'</span><h2>'+esc(name)+'</h2><div class="tags">'+tags+'</div>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>';}
  function noteBlock(key){return block('我的研习笔记','<textarea id="personalNote" data-note="'+esc(key)+'" placeholder="记录记忆方法、待核问题与带教要点；仅存当前浏览器。" aria-label="我的研习笔记">'+esc(notes[key]||'')+'</textarea><p class="small muted" id="noteStatus">仅在本机保存，不上传；请勿写入患者身份信息。</p>');}
  function songBlock(title,song,label,source){return block(title,'<div class="tags">'+badge(label)+'</div>'+songMarkup(song)+'<div class="song-controls"><button data-cover>遮住歌诀</button><button data-copy-song>复制歌诀</button></div>'+(source?'<p class="small muted">'+link('查看歌诀原文',source)+'</p>':''),'song-card');}
  function formulaDetail(id){
    const f=fm.get(id);if(!f)return missing();
    topbar('方剂','formula',true);const cs=classical(f),ms=getSong(f);
    $('main').innerHTML=detailHeading(f.title,badge(f.cat)+badge(f.source,'gold')+(f.flagged?badge('方名待核','warn'):''),'原录第 '+f.id+' 条 · '+(F.filter(x=>x.title===f.title).length>1?'存在同名版本，原量独立保留':'组成与剂量依原站记录'),'formula')+
      (L.notes[f.id]?'<div class="notice '+(f.flagged?'danger':'')+'">'+esc(L.notes[f.id])+'</div>':'')+
      (cs?songBlock('经典原歌',cs.song,cs.label,cs.source):'')+
      songBlock(cs?'本站组成记忆歌':'方歌记忆',ms.song,ms.label)+(U.word[f.id]?'<div class="notice neutral">'+esc('《方剂歌诀--口试内容》原文：'+U.word[f.id].heading+'。歌诀中的原方药味、附方或别名可能与本录组成不同，不据歌诀增改药物。')+'</div>':'')+
      block('药物组成 · 原录剂量','<div class="dose-grid">'+f.items.map(i=>'<a class="dose-chip" href="'+route('herb',i.key)+'"><span>'+esc(i.name)+'</span><b>'+esc(i.dose)+'</b></a>').join('')+'</div><p class="raw-dose"><b>原录全文：</b>'+esc(f.dose)+'</p>')+
      block('功效（功用）',p(f.effect))+block('主治',p(f.indications)+'<p class="small muted">传统方剂学学习摘要，按本站记录版本理解；经验方和同名异方注明待核。'+link('方剂学进一步核对（香港浸会大学）','https://library.hkbu.edu.hk/electronic/libdbs/cmfid/index.html')+'</p>')+(f.id===184?block('君药',p(f.chief))+block('趣记',p(f.mnemonic)):'')+
      (!f.flagged&&R.explanations[f.title]?block('方义理解',p(R.explanations[f.title])+'<p class="small muted">原站教学摘要；若叙述药味不在本站本条原录中，以组成表为准。</p>'):'')+
      block('药味速查','<div class="related">'+f.items.map(i=>'<a href="'+route('herb',i.key)+'">'+esc(i.name)+'</a>').join('')+'</div>')+
      '<div class="notice neutral">药量为原站老师文档或用户截图的转录，含同名异量及待核条目；不代表药典用量。背诵不等于处方。</div>'+
      block('出处与版本',p(f.source==='用户截图'?f.origin:f.source==='文档一'?'原站文档一《老师常用方剂合集》157条。':'原站文档二《新建 DOC 文档 (3)》26条。')+(f.id===184?p(f.note)+sources([['玉液汤古方与原剂量核对',f.url]]):'')+'<p class="small muted">保留原方编号、原药名、原剂量；本次未重新取得老师原始文档，不能把网页转录称为原书校勘。'+(U.word[f.id]?'方歌按你提供的口试Word优先；原录功效主治为传统辨证学习摘要，经验方待核。':f.id===184?'以用户截图为剂量和歌诀来源。':cs?'经典歌诀仅引古代原歌，不冒标《汤头歌诀白话解》具体版次。':'未匹配Word者保留原站歌诀。')+'</p>')+
      '<div class="inline-actions">'+(!f.flagged?'<a class="primary" href="study.html#f'+f.id+'">闭卷练习此方</a>':'')+'<button class="secondary" data-save="formula:'+f.id+'">'+(fav.includes(f.id)?'已收藏 · 取消':'收藏此方')+'</button></div>'+noteBlock('formula:'+f.id)+footer();
  }
  function herbDetail(name){
    name=base(name);const h=H.get(name)||{name,cat:tax.get(name)||'药名查考',records:[],effect:R.modern[name]||'专条资料尚待核实。'};
    const c=core.get(name),variants=unique(h.records.map(r=>r.name));
    topbar('中药','herb',true);
    $('main').innerHTML=detailHeading(name,badge(h.cat)+badge(c?'来源摘要':'方药索引','gold'),'原录炮制名、药用部位及剂量分开核对','herb')+
      block('别名与原录药名',p(c?.alias||'未增录未核实的药材别名。')+(variants.length?'<p class="small muted">本站原录：'+esc(variants.join('、'))+'。检索关联不表示不同炮制品可以替代。</p>':''))+
      '<div class="two-col">'+block('性味',p(c?.taste||'待按专条原文核实'))+block('归经',p(c?.meridian||'待按专条原文核实'))+'</div>'+
      block('功效',p(h.effect)+(c?'':'<p class="small muted">继承原站中药学学习摘要；未核字段不补编。</p>'))+
      (c?block('主治要点',p(c.indications))+block('用法与用量',p(c.use))+block('注意',p(c.note))+block('识别要点',p(c.identify)+'<p class="small muted">文字线索不能替代实物鉴定；列表汉字图标及首页插画不是鉴药图片。</p>'):'')+
      (c?block('本条来源',sources([['大学、医院或审核药学资料 · 学习摘要',c.source]])):'')+
      block('相关方剂 · 原录剂量',h.records.length?'<div class="table-wrap"><table><thead><tr><th>方剂 / 记录</th><th>原录药名</th><th>原录剂量</th></tr></thead><tbody>'+h.records.map(r=>'<tr><td><a href="'+route('formula',String(r.f.id))+'">'+esc(r.f.title)+'</a><br><small class="muted">'+esc(r.f.source)+' · '+r.f.id+'</small></td><td>'+esc(r.name)+'</td><td>'+esc(r.dose)+'</td></tr>').join('')+'</tbody></table></div>':p('暂无老师方配伍记录。'))+
      shennongBlock(name,variants)+noteBlock('herb:'+name)+footer();
  }
  function shenNameMatch(e,q){return [e.title,...e.aliases,...e.subentries.map(x=>x.name)].some(n=>n.toLowerCase().includes(q.toLowerCase()));}
  function shennongEntry(){return SF?'<a class="row" href="#shennong"><div class="herb-monogram">经<small>古籍</small></div><div class="row-body"><div class="row-top"><h3>倪注《神农本草经》</h3>'+badge('385 条')+'</div><p>上经、中经、下经、增补 · 药性总义与原书举例</p><div class="doctor">按讲义原编号与原页码查阅</div></div>'+icon('chevron','chevron')+'</a>':'';}
  function shenRow(v){return '<a class="row" href="'+route('shennong',v.id)+'"><div class="herb-monogram">'+esc(v.title[0])+'<small>本经</small></div><div class="row-body"><div class="row-top"><h3>'+esc(v.title)+'</h3>'+badge(v.section+' · '+v.number)+(v.risk?badge('安全慎读','warn'):'')+'</div><p>'+esc(v.summary)+'</p><div class="doctor">书内 '+v.pages.join('、')+' 页 · PDF '+v.pages.map(n=>n+15).join('、')+' 页</div></div>'+icon('chevron','chevron')+'</a>';}
  function shennongBlock(name,variants){
    const names=[name,...variants], entries=(SF?.entries||[]).filter(e=>names.some(n=>e.title===n||e.aliases.some(a=>a.replace(/（.*）$/,'')===n)||e.subentries.some(x=>x.name===n)));
    if(!entries.length)return '';
    return block('古籍延伸 · 倪注《神农本草经》',p('古名、部位、炮制与现代品种未必等同。以下是原书阅读关联，不作替换依据。')+entries.map(shenRow).join(''));
  }
  function expertDetail(id){
    const e=X.experts.find(e=>e.id===id);if(!e)return missing();topbar('中医肿瘤','oncology',true);
    $('main').innerHTML=detailHeading(e.name,badge(e.category)+badge(e.version,'gold'),e.doctor,'oncology')+
      block('医家与出处',p(e.doctor)+p(e.version))+
      block('原方歌情况',p(e.originalSong))+
      songBlock('经验方记忆歌',e.song,'本站新编 · 非医家原作')+
      block('文献所载组成',p(e.ingredients))+
      block('剂量信息',p(e.dose))+
      block('功效',p(e.effect))+block('主治与辨证学习',p(e.syndrome))+
      block('研究类型与适用范围',p(e.evidence))+
      block('版本核对',p(e.note))+
      block('可核对来源',sources(e.sources))+
      (e.medicine?'<a class="secondary" href="'+route('medicine',e.medicine)+'">查看对应制剂资料 ›</a>':'')+
      '<div class="notice neutral">肿瘤经验方是辨证及文献学习资料。经验总结、动物实验与临床疗效证据不能等同，不据本页替代规范抗肿瘤治疗。</div>'+noteBlock('oncology:'+e.id)+footer();
  }
  function medicineDetail(id){const m=X.medicines.find(m=>m.id===id);if(!m)return missing();topbar('中成药','medicine',true);
    $('main').innerHTML=detailHeading(m.name,badge(m.type)+badge(m.cat,m.cat==='院内制剂'?'gold':''),'按所列产品与公开资料核对','medicine')+
      block('成分',p(m.ingredients))+block('功能主治',p(m.effect)+p(m.indications))+
      block('不良反应与资料完整性',p(m.adverse))+block('注意与区别',p(m.note))+
      (m.number?block('所核产品批准文号',p(m.number)):'')+
      block('说明书原始入口',sources([m.source]))+
      '<div class="notice neutral">学习摘要不是完整说明书。不跨厂家、剂型或规格套用用量，具体用量、禁忌与相互作用请在原始入口和现行包装说明书核对。</div>'+noteBlock('medicine:'+m.id)+footer();
  }
  const lectureNorm=s=>String(s||'').replace(/\s+/g,'').toLowerCase();
  const lecturePageText=pg=>pg.paragraphs.join('');
  function lectureMatch(e,q){const k=lectureNorm(q);return !k||lectureNorm(e.year+' '+e.title+' '+e.pages.map(lecturePageText).join('')).includes(k);}
  function lectureEntry(){return OL.entries.length?'<a class="row lecture-entry" href="#lectures"><div class="herb-monogram">讲<small>原文</small></div><div class="row-body"><div class="row-top"><h3>中医肿瘤系列讲义</h3>'+badge('24 期 · 65 页')+'</div><p>2025年病机与治法 · 2026年方药解构</p><div class="doctor">全部正文 · 全文搜索 · 原始 PDF</div></div>'+icon('chevron','chevron')+'</a>':'';}
  function lecturePdfLink(d,page=0){return '<a class="secondary" href="'+esc(d.url)+(page?'#page='+page:'')+'" target="_blank" rel="noopener">查看原 PDF'+(page?' · 第'+page+'页':'')+'</a>';}
  function lectureSources(){return '<div class="lecture-documents">'+OL.documents.map(d=>'<article class="detail-block lecture-document"><h3>'+esc(d.year)+'年中医肿瘤系列分享</h3><p class="small muted">12 期 · '+d.pages+' 页</p>'+lecturePdfLink(d)+'</article>').join('')+'</div><div class="notice neutral">讲义为用户提供的原始学习材料；其中理论、经验、药量及疗效表述均属讲者观点，未作为本站独立验证的临床证据。不可代替规范肿瘤诊疗或直接用于开方。</div>';}
  function lectureRow(e,q=''){const key=lectureNorm(q),hits=key?e.pages.filter(pg=>lectureNorm(lecturePageText(pg)).includes(key)):[];let excerpt=hits.length?lecturePageText(hits[0]):e.pages[0].paragraphs.slice(e.issue===1?2:1).join('');if(hits.length){const pos=lectureNorm(excerpt).indexOf(key);excerpt=excerpt.slice(Math.max(0,pos-22),pos+key.length+64);}else excerpt=excerpt.slice(0,92);return '<a class="row" href="'+route('lectures',e.id)+'"><div class="row-body"><div class="row-top"><h3>'+esc(e.title)+'</h3>'+badge(e.year+'年')+'</div><p>'+esc(excerpt)+'</p><div class="doctor">PDF 第 '+e.start+'—'+e.end+' 页'+(hits.length?' · 命中第 '+hits.map(p=>p.number).join('、')+' 页':'')+'</div></div>'+icon('chevron','chevron')+'</a>';}
  function lectureDetail(id){const e=olm.get(id);if(!e)return missing();const d=OL.documents.find(x=>x.year===e.year),idx=OL.entries.indexOf(e),prev=OL.entries[idx-1],next=OL.entries[idx+1];topbar('肿瘤系列讲义','lectures',true);
    $('main').innerHTML=detailHeading(e.title,badge(e.year+'年')+badge('原讲义全文','gold'),d.filename+' · PDF 第 '+e.start+'—'+e.end+' 页','oncology')+
      '<div class="notice neutral">原讲义文字按 PDF 原页顺序呈现，仅调整排版空白与段落；页面中的医学观点、经验用方及疗效说法未作独立验证，不能代替规范抗肿瘤治疗。精确文字、剂量及原版式以原 PDF 为准。</div>'+
      '<div class="inline-actions">'+lecturePdfLink(d,e.start)+'<a class="secondary" href="'+esc(d.url)+'" download>下载整份 PDF</a></div>'+
      e.pages.map(pg=>'<section class="detail-block lecture-page"><div class="lecture-page-top"><h3>原文 · PDF 第 '+pg.number+' 页</h3>'+lecturePdfLink(d,pg.number)+'</div>'+pg.paragraphs.map(t=>'<p class="lecture-paragraph">'+esc(t)+'</p>').join('')+'</section>').join('')+
      '<div class="inline-actions lecture-pagination">'+(prev?'<a class="secondary" href="'+route('lectures',prev.id)+'">上一期</a>':'')+'<a class="secondary" href="#lectures">全部讲义</a>'+(next?'<a class="secondary" href="'+route('lectures',next.id)+'">下一期</a>':'')+'</div>'+noteBlock('lectures:'+id)+footer();}
  function tangtouEntry(){return '<a class="row" href="#tangtou"><div class="herb-monogram">汤<small>古籍</small></div><div class="row-body"><div class="row-top"><h3>《汤头歌诀》专栏</h3>'+badge(TT.entries.length+' 条')+'</div><p>汪昂 · 二十门古方 · 202首主歌、附方及附录</p><div class="doctor">独立古籍库，不覆盖老师原录剂量</div></div>'+icon('chevron','chevron')+'</a>';}
  function tangtouRow(e){return '<a class="row" href="'+route('tangtou',e.id)+'"><div class="row-body"><div class="row-top"><h3>'+esc(e.name)+'</h3>'+badge(e.parent?'附方 / 异方':e.appendix?'附录':'古籍主歌')+'</div><p>'+esc(e.effect)+' · '+esc(e.indications)+'</p><div class="doctor">'+esc(e.cat)+(e.parentName?' · 附于 '+esc(e.parentName):'')+'</div></div>'+icon('chevron','chevron')+'</a>';}
  function tangtouDetail(id){const e=tm.get(id);if(!e)return missing();topbar('汤头歌诀','tangtou',true);const related=F.filter(f=>f.title===e.name);const annex=TT.entries.filter(a=>a.parent===id);$('main').innerHTML=detailHeading(e.name,badge(e.cat)+badge(e.parent?'附方 / 异方':e.appendix?'附录':'古本主歌','gold'),'清 · 汪昂《汤头歌诀》古籍学习','formula')+(e.parent?'<div class="notice neutral">此条为古籍附方、异名或同名异方，未另编独立歌。下列为所附主歌全文，并非本方独立组成。'+ '<a href="'+route('tangtou',e.parent)+'">查看 '+esc(e.parentName)+'</a></div>':'')+songBlock(e.parent?'所附主歌':e.appendix?'古歌节录':'古籍歌诀',e.song,'古籍电子本 · 异文及录入疑点待影印校勘',e.url)+block('功效（传统方义摘要）',p(e.effect))+block('主治（古代辨证摘要）',p(e.indications))+block('组成与原典',p('古方药味见古歌及原书方后注释。未逐方核定古代剂量，故不转录为现代用量。')+sources([['古籍原文及原注',e.url],['汪昂古籍完整目录及原注','https://www.zybcl.com/book/84']]))+(related.length?block('本站同名老师方 · 原录剂量',related.map(rowFormula).join('')+p('同名不等于同方，注意古本版本差异。')):'')+(annex.length?block('本歌附方索引',annex.map(tangtouRow).join('')):'')+'<div class="notice neutral">古籍歌诀包含历史药名、古法和禁限用成分；不据古歌配药或替代现代治疗。急症须及时就医。古方剂量请核对原著，本站不将其换算为现代处方。</div>'+noteBlock('tangtou:'+id)+footer();}
  function favorites(){topbar('我的收藏');
    const ts=TT.entries.filter(e=>bookmarks.includes('tangtou:'+e.id));const ls=OL.entries.filter(e=>bookmarks.includes('lectures:'+e.id));
    const ss=(SF?.entries||[]).filter(e=>bookmarks.includes('shennong:'+e.id)||bookmarks.includes('shennong:'+e.title));
    const fs=F.filter(f=>fav.includes(f.id)), hs=herbList.filter(h=>bookmarks.includes('herb:'+h.name)),es=X.experts.filter(e=>bookmarks.includes('oncology:'+e.id)),ms=X.medicines.filter(m=>bookmarks.includes('medicine:'+m.id));
    $('main').innerHTML='<h2 class="browse-heading">值得反复温习</h2><p class="list-note">已沿用原站方剂收藏，收藏仅在当前浏览器保存。</p>'+(fs.length+hs.length+es.length+ms.length+ss.length+ts.length+ls.length? (fs.length?'<div class="section-label">方剂</div>'+fs.map(rowFormula).join(''):'')+(hs.length?'<div class="section-label">中药</div>'+hs.map(rowHerb).join(''):'')+(es.length?'<div class="section-label">中医肿瘤</div>'+es.map(rowExpert).join(''):'')+(ms.length?'<div class="section-label">中成药</div>'+ms.map(rowMedicine).join(''):'')+(ss.length?'<div class="section-label">本草经</div>'+ss.map(shenRow).join(''):'')+(ts.length?'<div class="section-label">汤头歌诀</div>'+ts.map(tangtouRow).join(''):'')+(ls.length?'<div class="section-label">肿瘤系列讲义</div>'+ls.map(e=>lectureRow(e)).join(''):''):'<div class="empty">'+icon('star')+'<h3>从第一条收藏开始</h3><p>打开详情，点击右上角星标即可收藏。</p><a class="secondary" href="#formula">去选一首方歌</a></div>')+footer();}
  function notesPage(){topbar('研习笔记');
    const list=Object.entries(notes).filter(([,v])=>typeof v==='string'&&v.trim());
    $('main').innerHTML='<h2 class="browse-heading">我的研习手记</h2><p class="list-note">详情页的笔记会自动保存在本浏览器。清除网站数据会丢失，可先导出备份。</p><div class="inline-actions"><button class="secondary" data-export>导出收藏与笔记</button></div>'+ (list.length?list.map(([k,v])=>{const [s,...rest]=k.split(':'),id=rest.join(':'),title=s==='formula'?fm.get(id)?.title:s==='tangtou'?tm.get(id)?.name:s==='lectures'?olm.get(id)?.title:s==='oncology'?X.experts.find(e=>e.id===id)?.name:s==='medicine'?X.medicines.find(m=>m.id===id)?.name:id;return '<a class="row" href="'+route(s,id)+'"><div class="row-body"><h3>'+esc(title||id)+'</h3><p>'+esc(v)+'</p></div>'+icon('chevron','chevron')+'</a>';}).join(''):'<div class="empty">'+icon('note')+'<h3>还没有研习笔记</h3><p>在任意药物或方剂详情下，写下你的记忆方法。</p></div>')+footer();}
  function about(){topbar('资料与工具');
    $('main').innerHTML='<h2 class="browse-heading">学而有据，方药有源</h2><p class="list-note">四模块学习版 · 2026年12月24日</p>'+block('本次资料范围',p('原站183条方剂记录及玉液汤、'+H.size+'个关联药名索引、6条现代医家或医院方药资料、8组孙桂芝支持治疗药对、13条中成药及院内制剂资料。')+p('本草经讲义完整编号索引385条：上经142、中经112、下经103、增补28；各卡为短节录与来源页码，非全文、非现代药典。')+p('深色卡片式界面参考你提供的页面布局；本页未复制原App的名称、图标或药材照片。'))+
      block('组成和剂量的保留规则',p('formulas.js沿用原站数据，原方名、原编号、原药物与剂量未改写。不同炮制、同名异量、未写单位和明显疑点均保留。')+p('记录131、135的“膈下逐瘀汤”与实际药味不符，保留供核查，暂停纳入新方背诵。')+'<a class="text-link" href="#formula/131">查看方名待核条目 ›</a>')+
      block('方歌版本',p('口试Word优先：82条同名或明确别名记录采用文档歌诀（按去标点及空白比较，78条与此前首选记忆歌有差异，4条相同），其余保持既有显示。独立汤头歌诀专栏收录二十门202首主歌及125条附方、异名及版本索引、4条附录。电子古本存在异文；附方、同名异方、异名和古代治法独立列项，未独立命名的加减需参照原注。')+p('《汤头歌诀白话解》有多种编者和版次。本次没有把网络上未核定版次的内容标作某版书籍原文，也未复制现代白话注释。古歌可能包含古药名、药引或附方，本站组成仍以原录表为准。')+sources([['汪昂《汤头歌诀》古籍目录','https://zh.wikisource.org/zh-hans/湯頭歌訣']]))+
      block('中药资料',p('常见药新增性味、归经、主治、注意与来源摘要；其他药名保留原站功效及配伍索引，未核实字段明示待核。首页植物为装饰插画，不作药材鉴定。')+sources([['香港浸会大学 · 中药材图像数据库','https://library.hkbu.edu.hk/electronic/libdbs/mmd/index.html'],['香港浸会大学 · 中药方剂图像数据库','https://library.hkbu.edu.hk/electronic/libdbs/cmfid/index.html']]))+
      block('中医肿瘤资料',p('新增用户上传的2025年、2026年中医肿瘤系列讲义，24期65页全文，按原页索引并附完整原PDF，讲义观点不等同现代医学证据。')+p('每个条目列医家、文章或机构、版本、药味、研究类型和链接。仅原文给出的剂量才展示，不反推实验剂量；现代方未载原歌时明确说明，新歌均为本站学习用。')+p('名医成果制剂与汤剂经验方分开；医院制剂注明限定机构，不能当作通用上市中成药。'))+
      block('背诵与旧功能','<div class="tools"><a class="secondary" href="study.html">每日背诵 / FSRS复习</a><a class="secondary" href="study.html#tools-dose">原文剂量索引</a><a class="secondary" href="study.html#tools-study">方剂对照</a><a class="secondary" href="./case/">处方拆解</a><a class="secondary" href="study.html#today-review">今日背诵回顾</a></div>')+
      block('本机数据与备份',p('方剂收藏沿用tcm-fav-v1，背诵进度沿用原站FSRS记录。新的收藏、主题和笔记仅存当前浏览器，不上传病例，不自动跨设备同步。')+'<div class="tools"><button class="secondary" data-export>导出备份</button><label class="secondary" for="importBackup" style="cursor:pointer">导入备份</label><input hidden type="file" id="importBackup" accept="application/json,.json"></div><p class="small muted">导入只补入新条目；同一笔记保留当前内容，背诵进度不被导入覆盖。</p>')+footer();
    $('importBackup').onchange=importBackup;
  }
  function missing(){topbar('未找到条目');$('main').innerHTML='<div class="empty"><h3>这个条目暂未收录</h3><a class="secondary" href="#home">返回首页</a></div>';}

  function shennongBrowse(){
    topbar('倪注本草经','herb');
    const entries=SF?.entries||[],meta=SF?.meta||{};
    $('main').innerHTML='<h2 class="browse-heading">神农本草经 · 讲义研习</h2>'+
      '<p class="list-note">V100415.01 校勘版。按原编号整理 '+entries.length+' 个条目；原书短节录、历史医家观点、讲义举例与现代注意分开。非全书逐字复制，不作处方指南。</p>'+
      '<a class="row" href="#shennong/theory"><div class="row-body"><div class="row-top"><h3>药性总义</h3>'+badge('基础理论')+'</div><p>五味五色、升降浮沉、补泻、六淫、五行、配伍、炮制</p><div class="doctor">书内 2—3 页 · PDF 17—18 页</div></div>'+icon('chevron','chevron')+'</a>'+
      '<div class="search-box">'+icon('search')+'<input type="search" id="shenSearch" aria-label="搜索原书药名、古名或讲义内容" placeholder="搜索药名、古名、讲义关键词" value="'+esc(state.query.shennong||'')+'" autocomplete="off"></div>'+
      '<div class="filters" id="shenFilters" aria-label="讲义分类">'+['','上经','中经','下经','增补','有举例','仅本经'].map(c=>'<button class="filter" data-shen-cat="'+esc(c)+'">'+esc(c||'全部')+(meta.sections?.[c]?' '+meta.sections[c]:'')+'</button>').join('')+'</div>'+
      '<div class="result-meta"><span id="shenCount" aria-live="polite"></span><button id="shenClear">清除筛选</button></div>'+
      '<div id="shenResults" class="results-list"></div>'+footer();
    const render=()=>{
      const q=(state.query.shennong||'').trim().toLowerCase(),cat=state.category.shennong||'';
      const found=entries.filter(v=>(!cat||(cat==='有举例'?v.examples.length:cat==='仅本经'?!v.hasAnnotations:v.section===cat))&&(!q||shenNameMatch(v,q)||[v.summary,...v.fields.map(f=>f.label+' '+f.text),...v.examples.map(f=>f.summary)].join(' ').toLowerCase().includes(q)));
      const limit=state.limit.shennong||60;
      $('shenCount').textContent=found.length+' 条（全部 '+entries.length+' 条）';
      $('shenFilters').querySelectorAll('button').forEach(el=>{el.classList.toggle('active',el.dataset.shenCat===cat);el.setAttribute('aria-pressed',String(el.dataset.shenCat===cat));});
      $('shenResults').innerHTML=found.length?found.slice(0,limit).map(shenRow).join('')+(found.length>limit?'<button id="shenMore" class="secondary list-more">继续查看（剩余 '+(found.length-limit)+' 条）</button>':''):'<div class="empty">没有找到匹配药物</div>';
      if($('shenMore'))$('shenMore').onclick=()=>{state.limit.shennong=limit+60;render();};
    };
    $('shenSearch').addEventListener('input',ev=>{state.query.shennong=ev.target.value;state.limit.shennong=60;render();});
    $('shenFilters').addEventListener('click',ev=>{const b=ev.target.closest('[data-shen-cat]');if(b){state.category.shennong=b.dataset.shenCat;state.limit.shennong=60;render();}});
    $('shenClear').onclick=()=>{state.query.shennong='';state.category.shennong='';state.limit.shennong=60;$('shenSearch').value='';render();};
    render();
  }
  function shennongDetail(name){
    if(name==='theory'){shennongTheoryDetail();return;}
    const all=SF?.entries||[];
    const v=all.find(e=>e.id===name)||all.find(e=>e.title===name)||all.find(e=>e.aliases.some(a=>a.replace(/（.*）$/,'')===name));
    if(!v){topbar('未找到本草条目','shennong');$('main').innerHTML='<div class="empty"><p>旧索引名称可能与原书题名不同，请按新索引搜索。</p><a class="secondary" href="#shennong">返回完整索引</a></div>';return;}
    // Keep old bookmarks usable and write new ones using stable source IDs.
    const safeId=v.id;
    current.id=safeId;topbar(v.title,'shennong',true);
    const page=n=>'书内第 '+n+' 页 · PDF 第 '+(n+15)+' 页';
    const names=[v.title,...v.aliases.map(n=>n.replace(/（.*）$/,'')),...v.subentries.map(x=>x.name)];
    const related=unique(names.map(n=>base(n))).filter(n=>H.has(n));
    const classicalFields=v.fields.filter(f=>f.label==='本经原文'), basics=v.fields.filter(f=>['条目导言','产地','性味','归经','主治'].includes(f.label)), others=v.fields.filter(f=>!['本经原文','条目导言','产地','性味','归经','主治','禁忌'].includes(f.label)), cautions=v.fields.filter(f=>f.label==='禁忌');
    const field=f=>'<div class="shen-field"><b>'+esc(f.label)+'</b>'+p(f.text)+'<small class="muted">'+page(f.bookPage)+'</small></div>';
    const nav=(all.indexOf(v)>0?'<a class="secondary" href="'+route('shennong',all[all.indexOf(v)-1].id)+'">上一味</a>':'')+(all.indexOf(v)<all.length-1?'<a class="secondary" href="'+route('shennong',all[all.indexOf(v)+1].id)+'">下一味</a>':'');
    $('main').innerHTML=detailHeading(v.title,badge(v.section+' · '+v.number)+badge('历史讲义','gold')+(v.risk?badge('安全慎读','warn'):''),v.aliases.length?'检索关联：'+v.aliases.join('、'):'按原书名称收录','herb')+
      block('原书定位',p(v.rawHeading)+p(v.pages.map(page).join('；'))+p('用户上传《讲义-倪海厦人纪系列之神农本草经》 V100415.01。目录中的字形、旧名沿用原书；古今基原与炮制规格须另行核对。'))+
      block('重要：历史资料并非现代安全标准',p('下列内容是讲义字段的短节录，省略号表示删节。古籍中的无毒、延年、神异或疗效描述均是历史记载，不代表当代证据。不可依据本页自行用药或配制药品。')+(v.risk?p('此条涉及毒性描述或需特殊辨读的材料；尤其不可把古籍“无毒”当作现代安全结论。'):''),'source-note')+
      (classicalFields.length?block('本经原文 · 节录',classicalFields.map(field).join('')):block('原文情况',p(v.section==='增补'?'该条属于讲义增补，不假称《神农本草经》正文。':'本条未检出独立的【本经原文】标注。')))+
      (basics.length?block('讲义药性与主治 · 节录',basics.map(field).join('')):'')+
      (others.length?block('历代医家及倪注 · 节录',others.map(field).join('')):!v.hasAnnotations?block('注释情况',p('原讲义此条主要保留本经记载，未另编现代功效或倪氏解说。')):'')+
      (v.subentries.length?block('原书附录中的药用部位与相关材料',v.subentries.map(x=>field({label:x.name,text:x.text,bookPage:x.bookPage})).join('')):'')+
      (v.examples.length?block('原书举例 · 精简转述',v.examples.map(x=>'<div class="shen-field"><b>'+esc(x.source)+'</b>'+p(x.summary)+'<small class="muted">'+page(x.bookPage)+'</small></div>').join('')+p('上述均是讲义中存在的例子或历史记载，不代表疗效已经验证。')):'')+
      (cautions.length?block('原书禁忌 · 节录',cautions.map(field).join('')):'')+
      block('原书栏目与留待核对内容',p(v.originalLabels.join('、')||'无独立栏目')+p('为避免误用，未转录古代服用剂量、毒性药炮制步骤及旧方操作方法；原方剂库的183条剂量不受影响。短节录不等于完整讲义。'))+
      (related.length?block('关联现代药名与本站原方',p('这里只提供名称检索关联，不表示药材身份或炮制品完全一致。')+related.map(n=>rowHerb(H.get(n))).join('')):'')+
      block('现代安全资料',sources([['香港卫生署 · 朱砂安全使用','https://www.cmro.gov.hk/html/b5/useful_information/public_health/publication/AdverseEvents30.html'],['香港卫生署 · 含乌头类生物碱中药材','https://www.cmro.gov.hk/html/b5/useful_information/public_health/exhibit_boards/The_Safe_Use_of_Chinese_Medicines_Containing_Aconitum_Alkaloids.html'],['美国 NCCIH · 中医药安全概述','https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know']]))+
      '<div class="inline-actions">'+nav+'<a class="secondary" href="#shennong">返回本草经索引</a></div>'+noteBlock('shennong:'+v.id)+footer();
  }
  function shennongTheoryDetail(){
    const data=ST?.items||[];
    topbar('药性总义','shennong');
    $('main').innerHTML='<div class="detail-hero"><div class="eyebrow">倪注《神农本草经》· 基础理论</div><h2>药性总义</h2><p>从药味、药色、气味厚薄到脏腑补泻与配伍关系，建立阅读单味药和分析方剂的共同框架。</p></div>'+
      block('资料说明',p('本节在讲义中注明参考清·汪讱庵《本草备要》。以下为根据讲义内容重新组织的学习性摘要，不是原文逐字转录。原书定位：PDF第17—18页，书内页码2—3。'))+
      data.map(x=>block(x.title,p(x.core)+'<p><strong>记忆提要：</strong>'+esc(x.memory)+'</p><p><strong>原书举例 / 本站学习例（见下文标注）：</strong>'+esc(x.example)+'</p><p><strong>辨读提醒：</strong>'+esc(x.caution)+'</p><p class="doctor">来源定位：'+esc(x.source)+' · '+esc(ST.meta.source)+'</p>')).join('')+
      block('学习顺序建议',p('先记五味与五脏、五色与经脉，再理解气味厚薄和升降浮沉；随后学习五脏补泻、六淫配味、母子补泻，最后用药物配伍关系回看具体方剂。'))+
      '<div class="quick-links"><a href="'+route('shennong')+'">返回本草经索引</a><a href="'+route('formula')+'">用方剂检验配伍理解</a></div>'+footer();
  }

  function navigate(){
    let hash;try{hash=decodeURIComponent(location.hash.slice(1));}catch{hash='home';}
    if(/^f\d+$/.test(hash)){history.replaceState(null,'',route('formula',hash.slice(1)));hash='formula/'+hash.slice(1);}
    const [section='home',...tail]=(hash||'home').split('/');current={section,id:tail.join('/')};
    if(section==='home')home();else if(section==='about')about();else if(section==='favorites')favorites();else if(section==='notes')notesPage();else if(section==='shennong'){if(current.id)shennongDetail(current.id);else shennongBrowse();}else if(section==='tangtou'){if(current.id)tangtouDetail(current.id);else browse(section);}else if(section==='lectures'){if(current.id)lectureDetail(current.id);else browse(section);}
    else if(['herb','formula','oncology','medicine'].includes(section)){
      if(!current.id)browse(section);else if(section==='herb')herbDetail(current.id);else if(section==='formula')formulaDetail(current.id);else if(section==='oncology')expertDetail(current.id);else medicineDetail(current.id);
    }else missing();
    document.title=(current.id?(section==='formula'?fm.get(current.id)?.title:section==='herb'?current.id:section==='shennong'?(SF?.entries.find(e=>e.id===current.id)?.title||'药性总义'):section==='tangtou'?tm.get(current.id)?.name:section==='lectures'?olm.get(current.id)?.title:section==='oncology'?X.experts.find(x=>x.id===current.id)?.name:X.medicines.find(x=>x.id===current.id)?.name)||'方药研习':'方药研习')+'｜中药 · 方剂 · 中医肿瘤 · 中成药';
    window.scrollTo(0,0);
  }
  function exportBackup(){const data={app:'方药研习',version:2,date:new Date().toISOString(),favorites:fav,bookmarks,notes,fsrs:read('tcm-daily-fsrs6-v1',{})};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='方药研习_本机备份_'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('已导出本机备份');}
  async function importBackup(ev){const file=ev.target.files[0];if(!file)return;try{if(file.size>2000000)throw Error();const d=JSON.parse(await file.text());if(d.app!=='方药研习'||d.version!==2||!Array.isArray(d.favorites)||!Array.isArray(d.bookmarks)||!d.notes||typeof d.notes!=='object'||Array.isArray(d.notes))throw Error();fav=unique([...fav,...d.favorites.filter(x=>Number.isInteger(x)&&fm.has(String(x)))]);bookmarks=unique([...bookmarks,...d.bookmarks.filter(x=>typeof x==='string'&&/^(herb|oncology|medicine|shennong|tangtou|lectures):/.test(x)&&x.length<200)]);for(const [k,v] of Object.entries(d.notes)){if(/^(formula|herb|oncology|medicine|shennong|tangtou|lectures):/.test(k)&&typeof v==='string'&&v.length<20000&&!Object.hasOwn(notes,k))notes[k]=v;}const ok=write('tcm-fav-v1',fav)&write('tcm-bookmarks-v2',bookmarks)&write('tcm-notes-v2',notes);if(ok)toast('备份已合并，现有笔记保留');}catch{toast('未导入：文件格式不符或超过大小限制');}ev.target.value='';}
  document.addEventListener('click',async ev=>{
    const b=ev.target.closest('[data-toggle-theme],[data-save],[data-mode],[data-category],[data-clear],[data-more],[data-cover],[data-copy-song],[data-export]');if(!b)return;
    if(b.hasAttribute('data-toggle-theme')){theme=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;write('tcm-theme-v2',theme);b.innerHTML=icon(theme==='dark'?'sun':'moon');document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#1c1d1c':'#f4f3ee';}
    if(b.dataset.save){const [s,...rest]=b.dataset.save.split(':'),id=rest.join(':');let saved;
      if(s==='formula'){fav.includes(+id)?fav=fav.filter(x=>x!==+id):fav.push(+id);saved=write('tcm-fav-v1',fav);}else{const k=s+':'+id;bookmarks.includes(k)?bookmarks=bookmarks.filter(x=>x!==k):bookmarks.push(k);saved=write('tcm-bookmarks-v2',bookmarks);}
      const on=isSaved(s,id);document.querySelectorAll('[data-save]').forEach(el=>{el.setAttribute('aria-pressed',String(on));if(el.classList.contains('round'))el.style.color=on?'var(--gold)':'';else el.textContent=on?'已收藏 · 取消':'收藏此方';});if(saved)toast(on?'已加入收藏':'已取消收藏');
    }
    if(b.dataset.mode){state.mode[current.section]=b.dataset.mode;state.category[current.section]='';state.limit[current.section]=60;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));renderList();}
    if(b.hasAttribute('data-category')){state.category[current.section]=b.dataset.category;state.limit[current.section]=60;renderList();}
    if(b.hasAttribute('data-clear')){state.query[current.section]='';state.category[current.section]='';state.limit[current.section]=60;if($('search'))$('search').value='';renderList();}
    if(b.hasAttribute('data-more')){state.limit[current.section]=(state.limit[current.section]||60)+60;renderList();}
    if(b.hasAttribute('data-cover')){const song=b.closest('.detail-block').querySelector('.song');const hide=song.classList.toggle('hidden-answer');song.setAttribute('aria-hidden',String(hide));b.textContent=hide?'显示歌诀':'遮住歌诀';}
    if(b.hasAttribute('data-copy-song')){try{await navigator.clipboard.writeText(b.closest('.detail-block').querySelector('.song').dataset.originalSong);toast('方歌已复制');}catch{toast('此浏览器未允许复制，请长按歌诀选择文本');}}
    if(b.hasAttribute('data-export'))exportBackup();
  });
  document.addEventListener('input',ev=>{if(ev.target.dataset.note){notes[ev.target.dataset.note]=ev.target.value;const ok=write('tcm-notes-v2',notes);if($('noteStatus'))$('noteStatus').textContent=ok?'已保存到本浏览器':'保存失败，请先复制笔记内容';}});
  window.addEventListener('hashchange',navigate);
  window.addEventListener('storage',ev=>{if(ev.key==='tcm-fav-v1'){const v=read(ev.key,[]);fav=Array.isArray(v)?v:[];}if(ev.key==='tcm-notes-v2'){const v=read(ev.key,{});notes=v&&typeof v==='object'&&!Array.isArray(v)?v:{};}if(ev.key==='tcm-bookmarks-v2'){const v=read(ev.key,[]);bookmarks=Array.isArray(v)?v:[];}});
  // Expose only immutable diagnostics for functional tests; no private notes.
  window.TCM_DIAGNOSTICS=Object.freeze({formulas:F.length,wordMatches:Object.keys(U.word).length,tangtou:TT.entries.length,tangtouMain:TT.mainCount,lectures:OL.entries.length,lecturePages:OL.entries.reduce((n,e)=>n+e.pages.length,0),herbs:H.size,shennong:SF?.entries.length||0,experts:X.experts.length,medicines:X.medicines.length,flagged:F.filter(f=>f.flagged).map(f=>f.id),parsedItems:F.reduce((n,f)=>n+f.items.length,0)});
  navigate();
})();

