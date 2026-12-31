export const DEFAULT_CONFIG = {
  whatsapp: false, instagram: 'draft',
  quoteNote: 'This is an indicative estimate, not a confirmed booking. Final pricing depends on event duration, guest count, location and requirements.',
  knowledge: [], overrides: {}
};
const str = (v,n) => typeof v === 'string' && v.trim().length > 0 && v.length <= n;
const amount = v => Number.isSafeInteger(v) && v >= 0 && v <= 10000000;
const positive = v => Number.isSafeInteger(v) && v > 0 && v <= 100000;
export function validateConfig(c) {
  if (!c || typeof c.whatsapp !== 'boolean' || !['draft','auto'].includes(c.instagram) || !str(c.quoteNote,600) || !Array.isArray(c.knowledge) || c.knowledge.length > 80 || !c.overrides || typeof c.overrides !== 'object' || Array.isArray(c.overrides)) throw Error('Invalid assistant settings.');
  const knowledge = c.knowledge.map(k => {
    if (!k || !['Services','Payments','Extras','Policies','FAQ'].includes(k.category) || !str(k.question,200) || !str(k.aliases,500) || !str(k.answer,1200)) throw Error('Each knowledge entry needs a question, examples and an approved answer.');
    return {category:k.category,question:k.question.trim(),aliases:k.aliases.trim(),answer:k.answer.trim()};
  });
  const overrides = {};
  for(const [id,o] of Object.entries(c.overrides)) {
    if(!/^[a-z0-9-]{1,80}$/.test(id) || !o || (!amount(o.base)||o.base===0) || (o.includedHours !== null && (!positive(o.includedHours)||o.includedHours>24)) || (o.extraHour !== null && (!amount(o.extraHour)||!o.includedHours)) || (o.includedGuests !== null && !positive(o.includedGuests)) || (o.extraGuest !== null && (!amount(o.extraGuest)||!o.includedGuests)) || typeof o.inclusions !== 'string' || o.inclusions.length > 400) throw Error('Invalid price override. Extra rates require included hours or guests.');
    overrides[id]={base:o.base,includedHours:o.includedHours,extraHour:o.extraHour,includedGuests:o.includedGuests,extraGuest:o.extraGuest,inclusions:o.inclusions.trim()};
  }
  if(Object.keys(overrides).length>80)throw Error('Too many price overrides.');
  return {whatsapp:c.whatsapp,instagram:c.instagram,quoteNote:c.quoteNote.trim(),knowledge,overrides};
}
export const CATALOG_SELECT='id,name,price_label,from_price,unit_price,unit_label,duration_minutes';
export const activeCatalog = rows => Array.isArray(rows) ? rows.filter(r=>r && typeof r.id==='string' && typeof r.name==='string') : [];
const norm = s => String(s??'').toLowerCase().normalize('NFKC').replace(/photo\s*booth/g,'photobooth').replace(/[^\p{L}\p{M}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
function distance(a,b) {
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]!==b[j-1]));row=next;}
  return row[b.length];
}
function wordMatch(a,b){return a===b||(a.length>=5&&b.length>=5&&Math.abs(a.length-b.length)<=1&&distance(a,b)<=1);}
function phrase(t,p) {
  const a=norm(t).split(' '), b=norm(p).split(' ');
  if(!b[0])return false;
  return a.some((_,i)=>b.every((v,j)=>a[i+j]&&wordMatch(a[i+j],v)));
}
const any=(t,ps)=>ps.some(p=>phrase(t,p));
const groups=[
  [['ai photobooth','ai photo','ai booth','ai photoboth','ai photobooth rental'],['ai-photo-booth']],
  [['ai experience station','ai station'],['ai-station']],
  [['dslr','dslr photobooth','camera photobooth'],['unlimited-dslr']],
  [['ipad','ring light','ringlight','tablet photobooth'],['starter-ipad','unlimited-ipad']],
  [['magnet','magnets','fridge magnet','keychain','keychains','key chain'],['fridge-magnets']],
  [['tote','tote bag','canvas bag','tote printing'],['tote-200']],
  [['t shirt','tshirt','tee printing','dtf'],['dtf-tees']],
  [['vr engagement','virtual reality engagement'],['vr-engagement']],
  [['vr','virtual reality','vr games'],['vr-station']],
  [['pvc','id card','id cards'],['pvc-cards']],
  [['mobile capture','mobile phone capture'],['mobile-capture']],
  [['catch the baton','catch baton'],['catch-baton']],
  [['buzz wire','buzz the wire'],['buzz-wire']],
];
const INR = n=>'₹'+Number(n).toLocaleString('en-IN');
const priceWords=['price','prices','pricing','rate','rates','cost','budget','charges','charge','quote','quotation','estimate','estimations','how much','kitna','kitne','kitni','eshtu','estu','bele','dara','ಎಷ್ಟು','ಬೆಲೆ','कितना','कितने','कीमत','ದರ'];
const detailWords=['gst','tax','transport','travel','advance','deposit','pay','payment','upi','refund','cancel','cancellation','extra','extras','discount','availability','available','free on','confirm','confirmed','delivery','setup','printing','prints','included','unlimited','customization','customisation','booking date'];
const greetings=/^(hi|hii+|hello|hey|namaste|namaskara|namaskar|ನಮಸ್ಕಾರ|नमस्ते|good morning|good afternoon|good evening)( there| team)?$/u;
function idsFor(t, catalog) {
  const found=[];
  for(const [names,ids] of groups) if(any(t,names)) {
    for(const id of ids) if(!found.includes(id))found.push(id);
  }
  // A specific VR engagement request must not silently become the different VR station.
  if(found.includes('vr-engagement'))return found.filter(id=>id!=='vr-station');
  if(found.length)return found;
  const named=catalog.filter(r=>phrase(t,r.name)).map(r=>r.id);
  if(named.length)return named;
  if(any(t,['photobooth','photo booth','photoboth','photo buth']))return ['starter-ipad','unlimited-ipad','unlimited-dslr'];
  return [];
}
function numberOf(t,pattern,max){const m=t.match(pattern);if(!m)return null;const n=Number(m[1]);return Number.isSafeInteger(n)&&n>0&&n<=max?n:null;}
function estimate(r,o,ctx){
  if(o) {
    let total=o.base, complete=true, notes=[];
    if(o.includedHours!==null)notes.push(o.includedHours+' hours included');
    if(o.includedGuests!==null)notes.push(o.includedGuests+' guests included');
    if(ctx.hours!==null&&o.includedHours!==null&&ctx.hours>o.includedHours){if(o.extraHour===null)complete=false;else total+=(ctx.hours-o.includedHours)*o.extraHour;}
    else if(ctx.hours!==null&&o.includedHours===null)complete=false;
    if(ctx.guests!==null&&o.includedGuests!==null&&ctx.guests>o.includedGuests){if(o.extraGuest===null)complete=false;else total+=(ctx.guests-o.includedGuests)*o.extraGuest;}
    else if(ctx.guests!==null&&o.includedGuests===null)complete=false;
    if(o.inclusions)notes.push(o.inclusions);
    return r.name+': '+(complete&&ctx.hours!==null&&ctx.guests!==null?'estimated ':'from ')+INR(total)+(notes.length?' ('+notes.join('; ')+')':'')+(!complete?' — requested coverage needs confirmation.':'.');
  }
  if(r.unit_price!==null&&r.unit_price!==undefined&&Number(r.unit_price)>0)return r.name+': '+(r.price_label||INR(r.unit_price)+' per unit')+'.';
  if(r.from_price!==null&&r.from_price!==undefined&&Number(r.from_price)>0)return r.name+': published rate '+(r.price_label||INR(r.from_price))+' (coverage to be confirmed).';
  return r.name+': custom estimate required.';
}
export function answerMessage(input,context,config,rows){
  const c=validateConfig(config), catalog=activeCatalog(rows);
  const t=norm(String(input??'').slice(0,1500));
  const last=Array.isArray(context?.ids)?context.ids.filter(id=>catalog.some(r=>r.id===id)).slice(0,6):[];
  const explicit=idsFor(t,catalog), ids=(explicit.length?explicit:last).filter(id=>catalog.some(r=>r.id===id)).slice(0,6);
  const hours=numberOf(t,/(\d{1,2})\s*(?:hours?|hrs?|h)\b/u,24)??(explicit.length&&explicit.join()!=last.join()?null:context?.hours??null);
  const guests=numberOf(t,/(\d{1,5})\s*(?:guests?|people|persons?|pax|attendees?|members?)\b/u,100000)??(explicit.length&&explicit.join()!=last.join()?null:context?.guests??null);
  const ctx={ids,hours:positive(hours)&&hours<=24?hours:null,guests:positive(guests)?guests:null};
  const result=(kind,text,review=false)=>({kind,text,review,context:ctx});
  if(!t)return result('handoff','Could you tell me a little more about what you need?',false);
  if(greetings.test(t))return result('greeting','Hi! Thanks for reaching out to Visriva. 😊 What are you planning? I can help with photo booths, live stations and an indicative estimate.');
  if(/^(thanks|thank you|thankyou|okay thanks|ok thanks|great thanks|thank u|thx)$/.test(t))return result('thanks','You’re welcome! Happy to help. 😊');
  if(any(t,['human','agent','talk to someone','speak to someone','call me']))return result('handoff','Of course. Our team can help you directly at visriva.work@gmail.com.',true);
  const matches=c.knowledge.filter(k=>[k.question,...k.aliases.split(/[\n,|]/)].some(p=>norm(p).length>=4&&phrase(t,p)));
  if(matches.length===1)return result('knowledge',matches[0].answer);
  if(matches.length>1)return result('handoff','I want to make sure I give you the right information. Could you clarify which part you’d like to know about?',true);
  const wantsPrice=any(t,priceWords), details=any(t,detailWords);
  const newDetails=numberOf(t,/(\d{1,2})\s*(?:hours?|hrs?|h)\b/u,24)!==null||numberOf(t,/(\d{1,5})\s*(?:guests?|people|persons?|pax|attendees?|members?)\b/u,100000)!==null;
  // Don't infer payment, availability, inclusions or discounts from a base rate.
  if(details&&!wantsPrice&&!explicit.length || details&&any(t,['gst','tax','advance','deposit','refund','discount','availability','available','extra','payment','upi','transport','travel','included','how many prints','unlimited prints']))return result('handoff','I don’t have that detail confirmed yet. I’ll leave this question for our team to review, rather than give you the wrong information.',true);
  if(ids.length&&(explicit.length||wantsPrice||newDetails)){
    const selected=ids.map(id=>catalog.find(r=>r.id===id));
    const prices=selected.map(r=>'• '+estimate(r,c.overrides[r.id],ctx));
    const custom=selected.every(r=>!c.overrides[r.id]&&!r.from_price&&!r.unit_price);
    const parts=['Absolutely! Here’s '+(selected.length>1?'the current rate card for those options':'an indicative estimate')+':',...prices,c.quoteNote];
    if(custom&&selected.some(r=>r.id==='ai-photo-booth')){const ai=catalog.find(r=>r.id==='ai-station');if(ai)parts.push('For reference, the separate '+estimate(ai,c.overrides[ai.id],{hours:null,guests:null}));}
    const missing=[ctx.hours===null?'event duration':null,ctx.guests===null?'approximate guest count':null].filter(Boolean);
    if(missing.length)parts.push('Could you share your '+missing.join(' and ')+'?');
    else parts.push('Which city is the event in, and what’s the event date?');
    return result('quote',parts.join('\n\n'),custom);
  }
  if(wantsPrice||any(t,['services','live stations','what do you offer','what services','book','booking'])){
    return result('clarify','Sure! Which experience are you interested in — AI Photo Booth, DSLR or iPad Photo Booth, magnets & keychains, tote printing, VR or another live station? I can share the current rates here.');
  }
  return result('handoff','Thanks for sharing that. I’m not certain I have the right answer yet. I’ll leave it for the Visriva team to review. Is there a service or estimate I can help with in the meantime?',true);
}
export function reviewText(raw) {
  // Redact common identifiers. No sender, conversation ID or full conversation is stored.
  return String(raw??'').slice(0,400).replace(/https?:\/\/\S+/gi,'[link]').replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[email]').replace(/(?:\+?\d[\d ()-]{6,}\d)/g,'[number]').replace(/[\u0000-\u001f\u007f]/g,' ').trim();
}
