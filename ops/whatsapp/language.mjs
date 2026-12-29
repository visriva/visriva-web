const MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];
export const SERVICE=['DSLR Photo Booth','iPad Photo Booth','AI Photo Booth','Magnet Station','Keychain Station','Tote / T-shirt Printing','VIP Mug Printing','VR Engagement','Multiple stations / not sure'];
export const TYPE=['Corporate','Wedding','Birthday / private celebration','Brand activation','Other'];
const servicePatterns=[/\b(?:dslr|camera photo booth)\b/i,/\b(?:ipad|tablet booth)\b/i,/\b(?:ai photo\s*booth|ai booth|ai portraits?)\b/i,/\b(?:magnets?|fridge magnet)\b/i,/\bkey\s*chains?\b/i,/\b(?:totes?|t[ -]?shirts?|heat press)\b/i,/\b(?:mugs?|cup printing)\b/i,/\b(?:vr|virtual reality)\b/i,/\b(?:multiple stations|not sure|photo\s*booth)\b/i];
const typePatterns=[/\b(?:corporate|office|company|conference|employee)\b/i,/\b(?:wedding|marriage|reception|sangeet|mehendi)\b/i,/\b(?:birthday|private celebration|anniversary|family function)\b/i,/\b(?:brand activation|product launch|promotion)\b/i,/^other$/i];
const iso = d=>d.toISOString().slice(0,10);
export function today(now=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
function makeDate(day,month,year,now){
  const current=today(now), explicit=year!=null;
  let y=explicit?Number(year):Number(current.slice(0,4)); if(y<100)y+=2000;
  if(y<2000||y>2100||month<1||month>12||day<1||day>31)return undefined;
  const build=()=>new Date(Date.UTC(y,month-1,day));
  let d=build();if(d.getUTCMonth()!==month-1||d.getUTCDate()!==day)return undefined;
  if(!explicit&&iso(d)<current){y++;d=build();if(d.getUTCMonth()!==month-1||d.getUTCDate()!==day)return undefined;}
  return iso(d)>=current?iso(d):undefined;
}
export function dateOf(value,now=new Date(),embedded=false){
  const s=String(value).toLowerCase().trim().replace(/(\d)(st|nd|rd|th)\b/g,'$1');
  if(/^(?:tbd|not decided|not sure|yet to decide|flexible|undecided)$/i.test(s))return null;
  if(/\b(?:day after tomorrow|tomorrow|today)\b/.test(s)){
    const n=s.includes('day after tomorrow')?2:s.includes('tomorrow')?1:0;const d=new Date(today(now)+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return iso(d);
  }
  let m=s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);if(m)return makeDate(+m[3],+m[2],+m[1],now);
  m=s.match(/\b(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{4}|\d{2}))?\b/);if(m)return makeDate(+m[1],+m[2],m[3],now);
  const mon='(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  m=s.match(new RegExp('\\b(\\d{1,2})[ ,/-]+'+mon+'(?:[ ,/-]+(\\d{4}|\\d{2})\\b)?','i'));
  if(m)return makeDate(+m[1],MONTHS.findIndex(x=>x.startsWith(m[2].slice(0,3)))+1,m[3],now);
  m=s.match(new RegExp('\\b'+mon+'[ ,/-]+(\\d{1,2})(?:[ ,/-]+(\\d{4}|\\d{2})\\b)?','i'));
  if(m)return makeDate(+m[2],MONTHS.findIndex(x=>x.startsWith(m[1].slice(0,3)))+1,m[3],now);
  if(!embedded){m=s.match(/^(\d{1,2})\s+(\d{1,2})\s+(\d{4})$/);if(m)return makeDate(+m[1],+m[2],+m[3],now);}
  return undefined;
}
export function choice(value,kind,allowIndex=false){
  const s=String(value).trim(), items=kind==='service'?SERVICE:TYPE, patterns=kind==='service'?servicePatterns:typePatterns;
  const tagged=s.match(new RegExp('^wa:'+kind+':(\\d+)$'));
  if(tagged)return items[Number(tagged[1])];
  if(allowIndex&&/^\d+$/.test(s))return items[Number(s)-1];
  const exact=items.find(x=>x.toLowerCase()===s.toLowerCase());
  if(exact)return exact;
  const matches=patterns.map((p,i)=>p.test(s)?i:-1).filter(i=>i>=0);
  if(kind==='service'&&matches.length>1){
    const specific=matches.filter(i=>i!==8);
    return specific.length===1?items[specific[0]]:items[8];
  }
  return matches.length===1?items[matches[0]]:undefined;
}
export function guestCount(value,strict=false){
  const s=String(value).toLowerCase().trim();
  if(/\d\s*(?:-|–|to)\s*\d/.test(s))return undefined;
  const m=s.match(/\b([\d,]+)\s*(?:guests?|people|persons?|pax|attendees?)\b/)|| (strict?s.match(/^(?:about |around |approx\.?\s*)?([\d,]+)\+?$/):null);
  if(!m||!/^\d+(?:,\d{2,3})*$/.test(m[1]))return undefined;
  const n=Number(m[1].replace(/,/g,''));return Number.isInteger(n)&&n>0&&n<=99999?n:undefined;
}
export function extract(value){
  const s=String(value);const result={};
  const service=choice(s,'service'),type=choice(s,'eventType'),date=dateOf(s,new Date(),true),guests=guestCount(s);
  if(service)result.service=service;if(type)result.eventType=type;if(date!==undefined)result.eventDate=date;if(guests!==undefined)result.guests=guests;
  if(/\b(?:bangalore|bengaluru)\b/i.test(s))result.city='Bengaluru';
  const budget=s.match(/(?:budget(?:\s+is)?\s*[:=]?\s*|₹\s*|rs\.?\s*|inr\s*)([\d,.]+\s*(?:k|lakh|lakhs|lac|thousand)?)/i);
  if(budget)result.budget=budget[1].trim();
  return result;
}
export function list(body,button,rows){
  return {type:'interactive',interactive:{type:'list',body:{text:body},action:{button,sections:[{title:'Options',rows:rows.map(r=>({id:r.id,title:Array.from(r.title).slice(0,24).join('')}))}]}}};
}
