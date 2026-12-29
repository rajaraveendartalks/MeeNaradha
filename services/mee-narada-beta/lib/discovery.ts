/** Public discovery helpers. No dates, classifications or collections are fabricated. */
export type ReleaseKind='theatre'|'ott';
export type Release={id:string;title:string;titleEn:string;date:string;kind:ReleaseKind;language:string|null;poster:string|null;href:string|null;platforms:string[]};
export const dateKey=(d:Date)=>d.toISOString().slice(0,10);
export function indiaDate(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return ['year','month','day'].map(k=>parts.find(p=>p.type===k)?.value||'').join('-');
}
export function addDays(value:string,n:number){const date=new Date(value+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+n);return dateKey(date)}
export function weekRange(offset=0,now=new Date()){
 const today=indiaDate(now),d=new Date(today+'T00:00:00Z'),monday=addDays(today,-((d.getUTCDay()+6)%7)+offset*7);
 return {start:monday,end:addDays(monday,6),today};
}
export function parseWeek(value?:string){const n=Number(value||0);return Number.isInteger(n)?Math.max(-4,Math.min(12,n)):0}
export function displayDate(date:string){return new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'))}
export const languageNames:Record<string,string>={te:'Telugu',ta:'Tamil',hi:'Hindi',ml:'Malayalam',kn:'Kannada',en:'English',bn:'Bengali',mr:'Marathi'};
export const cleanFilter=(s?:string)=>(s||'').replace(/[(),.%\\]/g,' ').trim().slice(0,100);
export const safeHttps=(s?:string|null)=>{try{const u=new URL(s||'');return u.protocol==='https:'?u.href:null}catch{return null}};
/** Only explicit numbers/phrases in a headline indicate box-office reporting, not every movie article. */
export function isBoxOfficeStory(a:{category:string|null;headline_en?:string|null;headline_te?:string|null}){
 if(/box[ _-]?office|బాక్సాఫీస్/i.test(a.category||''))return true;
 const text=(a.headline_en||'')+' '+(a.headline_te||'');
 return /box[ -]?office|\bgross(?:es|ed|ing)\b|\bcollections?\b|\bnet collections?\b|వసూళ్లు|కలెక్షన్లు|కలెక్షన్స్|గ్రాస్|బాక్సాఫీస్/i.test(text);
}
export function formatMoney(value:number|string|null,currency:string){
 if(value===null||value===''||!Number.isFinite(Number(value)))return '—';
 const amount=Number(value);
 if(currency==='INR'&&Math.abs(amount)>=10000000)return '₹'+(amount/10000000).toLocaleString('en-IN',{maximumFractionDigits:2})+' Cr';
 if(currency==='INR'&&Math.abs(amount)>=100000)return '₹'+(amount/100000).toLocaleString('en-IN',{maximumFractionDigits:2})+' L';
 try{return new Intl.NumberFormat('en-IN',{style:'currency',currency,maximumFractionDigits:2}).format(amount)}catch{return currency+' '+amount.toLocaleString('en-IN')}
}
