export type Kind='real'|'schematic'|'pending';
export type Difficulty='beginner'|'intermediate'|'advanced';
export type Marker={x:number;y:number;label:string;detail:string;rx?:number;ry?:number};
export type Slide={src:string;alt:string;label:string;markers?:Marker[];source?:Source};
export type Source={title:string;url:string;license:string;licenseUrl?:string;author?:string;annotation?:string};
export type Question={prompt:string;choices:string[];answer:number;why:string};
export type Case={id:string;title:string;region:string;group?:'abnormal'|'complication';keywords?:string[];difficulty?:Difficulty;kind:Kind;summary:string;slides:Slide[];features?:string[];spread?:string[];differential?:string[];report?:{line:string;explain:string}[];question?:Question;source?:Source;normalId?:string};
export type Attempt={id:string;question:string;difficulty:Difficulty;correct:boolean;at:string};
export type Work={name:string;at:string;text:string};
export type Records={favorites:string[];attempts:Attempt[];notes:string;visited:string[]};
export const empty=():Records=>({favorites:[],attempts:[],notes:'',visited:[]});
export function loadRecords(store:Pick<Storage,'getItem'>):Records {
  try {
    const o=JSON.parse(store.getItem('ct-learning-v1')||'null');
    return o&&Array.isArray(o.favorites)&&Array.isArray(o.attempts)&&Array.isArray(o.visited)&&typeof o.notes==='string'?o:empty();
  }catch{return empty();}
}
export function asset(path:string){return (import.meta.env?.BASE_URL||'./')+path.replace(/^\//,'');}
export function pointInMarker(x:number,y:number,m:Marker){
 return ((x-m.x)/(m.rx??9))**2+((y-m.y)/(m.ry??9))**2<=1;
}
export const compact=(s:string)=>s.toLocaleLowerCase().normalize('NFKC').replace(/[\s·｜、/（）()_.,，—-]+/g,'');
export function includesTerms(hay:string,q:string){
 const terms=q.trim().split(/\s+/).map(compact).filter(Boolean);const a=compact(hay);
 return terms.length>0&&terms.every(x=>a.includes(x));
}
