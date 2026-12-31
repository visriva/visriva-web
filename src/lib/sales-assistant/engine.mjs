export const DEFAULT_CONFIG = {
  whatsapp: false, instagram: 'draft', instagramModeAt:null,
  quoteNote: 'This is an indicative estimate, not a confirmed booking. Final pricing depends on event duration, guest count, location and requirements.',
  knowledge: [], overrides: {}, services: [], serviceAliases: {}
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
  const services=[], serviceAliases={};
  const rawServices=c.services??[], rawAliases=c.serviceAliases??{};
  if(!Array.isArray(rawServices)||rawServices.length>40||typeof rawAliases!=='object'||Array.isArray(rawAliases)||Object.keys(rawAliases).length>200)throw Error('Invalid service catalogue settings.');
  const ids=new Set(), names=new Set();
  const aliasList=v=>String(v).split(/[\n,|]/).map(x=>x.trim()).filter(Boolean);
  const validateAliases=v=>{
    if(typeof v!=='string'||v.length>500||aliasList(v).some(x=>norm(x).length<3||norm(x).length>180))throw Error('Keywords must be 3–180 characters each, separated by commas or new lines.');
    return v.trim();
  };
  for(const r of rawServices){
    if(!r||typeof r.id!=='string'||!/^bot-[a-z0-9-]{1,70}$/.test(r.id)||ids.has(r.id)||!str(r.name,100)||norm(r.name).length<3||names.has(norm(r.name))||typeof r.summary!=='string'||r.summary.length>600||(r.rate!==null&&(!amount(r.rate)||r.rate===0)))throw Error('Each added service needs a unique name and a positive starting estimate (or leave the price blank).');
    ids.add(r.id);names.add(norm(r.name));
    services.push({id:r.id,name:r.name.trim(),aliases:validateAliases(r.aliases),summary:r.summary.trim(),rate:r.rate});
  }
  for(const [id,v] of Object.entries(rawAliases)){
    if(!/^[a-z0-9-]{1,80}$/.test(id))throw Error('Invalid service identifier.');
    const aliases=validateAliases(v);if(aliases)serviceAliases[id]=aliases;
  }
  const ownerTerms=new Set([...services.flatMap(r=>[r.name,...aliasList(r.aliases)]),...Object.values(serviceAliases).flatMap(aliasList),...knowledge.flatMap(k=>[k.question,...aliasList(k.aliases)])].map(norm).filter(Boolean));
  if(ownerTerms.size>400)throw Error('Please keep the total number of distinct custom service and knowledge phrases at 400 or fewer.');
  return {whatsapp:c.whatsapp,instagram:c.instagram,instagramModeAt:typeof c.instagramModeAt==='string'&&Number.isFinite(Date.parse(c.instagramModeAt))?c.instagramModeAt:null,quoteNote:c.quoteNote.trim(),knowledge,overrides,services,serviceAliases};
}
export const CATALOG_SELECT='id,name,category,summary,price_label,from_price,unit_price,unit_label,duration_minutes';
export const activeCatalog = rows => Array.isArray(rows) ? rows.filter(r=>r && typeof r.id==='string' && typeof r.name==='string') : [];
// The customer assistant can carry owner-approved services without publishing them to the website.
export function effectiveCatalog(config,rows){
  const live=activeCatalog(rows).map(r=>({...r,source:'website'})),ids=new Set(live.map(r=>r.id));
  return [...live,...(config.services??[]).filter(r=>!ids.has(r.id)).map(r=>({id:r.id,name:r.name,summary:r.summary,category:'Custom services',source:'bot',price_label:r.rate===null?null:'From ₹'+r.rate.toLocaleString('en-IN'),from_price:r.rate,unit_price:null,unit_label:null,duration_minutes:null}))];
}
const norm = s => String(s??'').toLowerCase().normalize('NFKC').replace(/(?<=\d),(?=\d)/g,'').replace(/\b(?:photo|foto)\s*(?:booth|both|boot|buth|boths|booths)\b/g,'photobooth').replace(/\b(?:t|d)[ -]?(?:shirt|shirts|shrt)\b/g,'tshirt').replace(/\b(?:tote|tot|toat|dot)[ -]?(?:bag|bags|back|backs)\b/g,'totebag').replace(/[^\p{L}\p{M}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
function distance(a,b) {
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]!==b[j-1]));row=next;}
  return row[b.length];
}
function wordMatch(a,b){
  if(a===b)return true;
  // Allow adjacent swapped letters (dlsr, for example) and small spelling errors.
  if(a.length===b.length&&a.length>=4){const d=[...a].map((v,i)=>v===b[i]?-1:i).filter(i=>i>=0);if(d.length===2&&d[1]===d[0]+1&&a[d[0]]===b[d[1]]&&a[d[1]]===b[d[0]])return true;}
  const max=a.length>=8&&b.length>=8?2:1;
  return a.length>=5&&b.length>=5&&Math.abs(a.length-b.length)<=max&&distance(a,b)<=max;
}
function phrase(t,p) {
  const a=norm(t).split(' '), b=norm(p).split(' ');
  if(!b[0])return false;
  return a.some((_,i)=>b.every((v,j)=>a[i+j]&&wordMatch(a[i+j],v)));
}
const any=(t,ps)=>ps.some(p=>phrase(t,p));
const groups=[
  [['ai photobooth','ai photo','ai booth','ai photoboth','ai photobooth rental','ai photo booth'],['ai-photo-booth']],
  [['ai experience station','ai station','ai experience'],['ai-station']],
  [['dslr','dlsr','dslr photobooth','camera photobooth','professional photo booth'],['unlimited-dslr']],
  [['ipad','i pad','ring light','ringlight','tablet photobooth','ipad booth'],['starter-ipad','unlimited-ipad']],
  [['magnet','magnets','fridge magnet','fridge magnets','magnet station','keychain','keychains','key chain','key chains','keychain station','key ring','keyring'],['fridge-magnets']],
  [['tote','totebag','tote bag','canvas bag','canvas tote','tote printing','totebag printing','dotback','dot bag','tot back','bag printing','bag stamping'],['tote-200']],
  [['tshirt','t shirt','d shirt','tee printing','tees','dtf','tshirt printing','t shirt printing'],['dtf-tees']],
  [['vr engagement','virtual reality engagement'],['vr-engagement']],
  [['vr','virtual reality','vr games','vr station','vr gaming'],['vr-station']],
  [['pvc','id card','id cards','pvc card','badge printing'],['pvc-cards']],
  [['mobile capture','mobile phone capture','mobile photography'],['mobile-capture']],
  [['catch the baton','catch baton','baton game'],['catch-baton']],
  [['buzz wire','buzz the wire','wire game'],['buzz-wire']],
];
const mugTerms=['mug','mugs','mug printing','mug station','cup printing','photo mug','coffee mug','vip mug','mug print','cup print'];
const blockTerms=['block printing','block print','block prints','block stamp','block stamping','hand block printing','woodblock printing','blockprint','block printing station'];
const unconfirmedTerms=['pottery','pottery station','charm bar','cap customisation','cap customization','cap printing','acrylic magnets','tumbler stickers','tumbler printing','phone leashes','phone wallets','henna','kundan henna','wooden stamping','live engraving','engraving station'];
const genericBooths=['photobooth','photo booth','photoboth','photo buth','booth','photo stand','photo counter'];
// Derived names are deliberately conservative: don't turn generic "printing" into a specific service.
const genericWords=new Set(['live','instant','unlimited','starter','station','experience','printing','print','prints','custom','customisation','corporate','event','services','service','package','pieces','bags','photo','booth','photobooth','station','dtf']);
function serviceTerms(r){
  const clean=norm(r.name).replace(/\b\d+\b/g,'').trim();
  const slug=norm(String(r.id||'').replace(/-/g,' ')).replace(/\b\d+\b/g,'').trim();
  const distinctive=clean.split(' ').filter(w=>!genericWords.has(w)&&w.length>=3);
  const out=[clean,slug,distinctive.join(' ')];
  if(distinctive.length===1&&distinctive[0].length>=4)out.push(distinctive[0]);
  return [...new Set(out.filter(x=>x.length>=4&&!genericWords.has(x)))];
}
const aliasParts=v=>String(v??'').split(/[\n,|]/).map(x=>x.trim()).filter(Boolean);
function serviceAliasesFor(c,r){
  return [...aliasParts(c.serviceAliases[r.id]),...aliasParts(c.services.find(s=>s.id===r.id&&r.source==='bot')?.aliases)];
}
// Business location is a verified company fact, not a guess about the customer's event location.
const locationTerms=['where are you based','where you based','where are u based','where u based','where are you from','where you from','where r you based','where is visriva','where are you located','where you located','where is your office','where is your company','which city are you based','which city you based','which city are you in','your location','your address','office address','business location','company location','based in which city','where is your base','where you guys based','where are you guys based','location of visriva','where your office','where is ur office','where are you based from','where you based from','location please','where do you operate from','bengaluru based','bangalore based','ನೀವು ಎಲ್ಲಿದ್ದೀರಿ','आप कहाँ से हैं','aap kahan se ho'];
export function recognitionTerms(config,rows){
  const c=validateConfig(config),catalog=effectiveCatalog(c,rows);
  // Explicit owner phrases come first; the bounded VPS vocabulary can never truncate them.
  const terms=[...catalog.flatMap(r=>[r.name,...serviceAliasesFor(c,r)]),...c.knowledge.flatMap(k=>[k.question,...aliasParts(k.aliases)]),...locationTerms,...groups.flatMap(([names])=>names),...mugTerms,...blockTerms,...unconfirmedTerms,...genericBooths,...catalog.flatMap(serviceTerms)];
  return [...new Set(terms.map(norm).filter(t=>t.length>=3&&t.length<=180))].slice(0,800);
}
const INR = n=>'₹'+Number(n).toLocaleString('en-IN');
const priceWords=['price','prices','pricing','rate','rates','cost','budget','charges','charge','quote','quotation','estimate','estimations','how much','kitna','kitne','kitni','eshtu','estu','bele','dara','ಎಷ್ಟು','ಬೆಲೆ','कितना','कितने','कीमत','ದರ'];
const detailWords=['gst','tax','transport','travel','advance','deposit','pay','payment','upi','refund','cancel','cancellation','extra','extras','discount','availability','available','free on','confirm','confirmed','delivery','setup','printing','prints','included','unlimited','customization','customisation','booking date'];
const greetings=/^(hi|hii+|hello|hey|namaste|namaskara|namaskar|ನಮಸ್ಕಾರ|नमस्ते|good morning|good afternoon|good evening)( there| team| visriva(?: live station)?| visriva team)?$/u;
function idsFor(t,catalog,c){
  // Explicit mappings are authoritative. Multiple matches are presented as options, not silently guessed.
  const mapped=catalog.filter(r=>serviceAliasesFor(c,r).some(x=>phrase(t,x))||(r.source==='bot'&&phrase(t,r.name))).map(r=>r.id);
  if(mapped.length)return mapped;
  const active=new Set(catalog.map(r=>r.id)),found=[];
  for(const [names,ids] of groups)if(any(t,names))for(const id of ids)if(active.has(id)&&!found.includes(id))found.push(id);
  // A currently published catalogue service can be discovered without updating the bot.
  for(const r of catalog)if((serviceTerms(r).some(v=>phrase(t,v))||(any(t,mugTerms)&&any(r.name,mugTerms))||(any(t,blockTerms)&&any(r.name,blockTerms)))&&!found.includes(r.id))found.push(r.id);
  // Distinct experiences must never silently borrow a differently named package.
  if(found.includes('vr-engagement'))return found.filter(id=>id!=='vr-station');
  if(found.includes('ai-photo-booth')&&!any(t,['ai experience station','ai station','ai experience']))return found.filter(id=>id!=='ai-station');
  if(found.length)return found;
  if(any(t,genericBooths))return ['starter-ipad','unlimited-ipad','unlimited-dslr'].filter(id=>active.has(id));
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
  if(r.from_price!==null&&r.from_price!==undefined&&Number(r.from_price)>0)return r.name+': '+(r.source==='bot'?'approved starting estimate ':'published rate ')+(r.price_label||INR(r.from_price))+' (coverage to be confirmed).';
  return r.name+': custom estimate required.';
}
export function answerMessage(input,context,config,rows){
  const c=validateConfig(config), catalog=effectiveCatalog(c,rows);
  const t=norm(String(input??'').slice(0,1500));
  const last=Array.isArray(context?.ids)?context.ids.filter(id=>catalog.some(r=>r.id===id)).slice(0,6):[];
  const businessLocation=any(t,locationTerms)||/^(?:where|which city)\s+(?:do |are |r )?(?:you|u|your team|visriva)\s+(?:guys )?(?:based|located|from|operate from)\b/u.test(t);
  const explicit=idsFor(t,catalog,c), ids=(explicit.length?explicit:last).filter(id=>catalog.some(r=>r.id===id)).slice(0,6);
  const hours=numberOf(t,/(\d{1,2})\s*(?:hours?|hrs?|h)\b/u,24)??(explicit.length&&explicit.join()!=last.join()?null:context?.hours??null);
  const guests=numberOf(t,/(\d{1,5})\s*(?:guests?|people|ppl|persons?|pax|attendees?|members?)\b/u,100000)??(explicit.length&&explicit.join()!=last.join()?null:context?.guests??null);
  const selectedSpecial=ids.some(id=>{const r=catalog.find(x=>x.id===id);return r&&(any(r.name,mugTerms)||any(r.name,blockTerms));});
  const special=selectedSpecial?null:any(t,mugTerms)?'mug':(t==='block'||any(t,blockTerms))?'block':context?.special==='block'&&explicit.some(id=>['tote-200','dtf-tees'].includes(id))?'block':explicit.length?null:['mug','block'].includes(context?.special)?context.special:null;
  const units=numberOf(t,/(\d{1,5})\s*(?:mugs?|cups?|pieces?|pcs|bags?|totes?|keychains?|magnets?|tshirts?|prints?|units?)\b/u,100000)??((explicit.length&&explicit.join()!=last.join()||special!==context?.special)?null:context?.units??null);
  const eventTypes=[['corporate',['corporate','company event','conference','office event','team event']],['wedding',['wedding','reception','marriage','sangeet']],['birthday',['birthday','birthday party']],['brand activation',['brand activation','product launch','exhibition','expo']],['private event',['private event','family event','celebration']]];
  const cities=[['Bengaluru',['bengaluru','bangalore']],['Mysuru',['mysuru','mysore']],['Chennai',['chennai']],['Hyderabad',['hyderabad']],['Mumbai',['mumbai']],['Pune',['pune']],['Delhi',['delhi','new delhi']]];
  const event=eventTypes.find(([,v])=>any(t,v))?.[0]||((eventTypes.some(([v])=>v===context?.event))?context.event:null);
  const previousCity=cities.some(([v])=>v===context?.city)?context.city:null;
  const city=businessLocation?previousCity:cities.find(([,v])=>any(t,v))?.[0]||previousCity;
  const newEvent=event!==null&&event!==context?.event||city!==null&&city!==context?.city;
  const quotedIds=Array.isArray(context?.quotedIds)?context.quotedIds.filter(id=>catalog.some(r=>r.id===id)).slice(0,6):[];
  const ctx={quotedIds,ids:special&&!explicit.length?[]:ids,event,city,hours:positive(hours)&&hours<=24?hours:null,guests:positive(guests)?guests:null,units:positive(units)?units:null,special,engaged:true};
  const result=(kind,text,review=false)=>({kind,text,review,context:{...ctx,quotedIds:kind==='quote'&&ctx.ids.length?ctx.ids:ctx.quotedIds}});
  if(!t)return result('handoff','Could you tell me a little more about what you need?',false);
  if(greetings.test(t))return result('greeting','Hi! 😊 Welcome to Visriva. What live station or photo booth are you looking for?');
  if(/^(thanks|thank you|thankyou|okay thanks|ok thanks|great thanks|thank u|thx)$/.test(t))return result('thanks','You’re welcome! Happy to help. 😊');
  if(any(t,['human','agent','talk to someone','speak to someone','call me']))return result('handoff','Of course. Our team can help you directly at visriva.work@gmail.com.',true);
  const matches=c.knowledge.filter(k=>[k.question,...k.aliases.split(/[\n,|]/)].some(p=>norm(p).length>=4&&phrase(t,p)));
  if(matches.length===1)return result('knowledge',matches[0].answer);
  if(matches.length>1)return result('handoff','I want to make sure I give you the right information. Could you clarify which part you’d like to know about?',true);
  const wantsPrice=any(t,priceWords)||/\b(?:ho\s*w\s*much|howmuch|wmuch|how\s+muchh|what(?:s| is)\s+the\s+amount)\b/u.test(t), details=any(t,detailWords);
  if(businessLocation&&!wantsPrice&&!any(t,['transport','travel','gst','tax','advance','payment','availability','available'])){
    const exactAddress=any(t,['address','office address','exact location','map','directions']);
    const answer='We’re based in Bengaluru (Bangalore), Karnataka.'+(exactAddress?' Our team can confirm the exact office address if you need to visit.': '');
    return result('knowledge',answer+(city?'':' Which city is your event in?'));
  }
  const newDetails=numberOf(t,/(\d{1,5})\s*(?:mugs?|cups?|pieces?|pcs|bags?|totes?|keychains?|magnets?|tshirts?|prints?|units?)\b/u,100000)!==null||numberOf(t,/(\d{1,2})\s*(?:hours?|hrs?|h)\b/u,24)!==null||numberOf(t,/(\d{1,5})\s*(?:guests?|people|ppl|persons?|pax|attendees?|members?)\b/u,100000)!==null;
  // Let a customer supply ordinary event details without being mistaken for an unsupported question.
  if(!explicit.length&&!wantsPrice&&!newDetails&&newEvent&&!any(t,['availability','available','free on','gst','payment','advance','refund','discount'])){
    const intro='Got it'+(event?' — '+event:'')+(city?' in '+city:'')+'.';
    if(!ids.length&&!special)return result('clarify',intro+' Which live station or photo booth would you like?');
    const missing=[ctx.hours===null?'event duration':null,ctx.guests===null?'approximate guest count':null].filter(Boolean);
    if(missing.length)return result('clarify',intro+' Could you share your '+missing.join(' and ')+'?');
    return result('clarify',intro+' Please share the event date so our team can confirm the final quote and availability.');
  }
  if(!wantsPrice&&ids.length&&any(t,['what is included','what s included','whats included','inclusions','tell me more','more details'])){
    const details=ids.map(id=>catalog.find(r=>r.id===id)).map(r=>{const o=c.overrides[r.id];const description=o?.inclusions||r.summary;return description?r.name+': '+String(description).slice(0,r.source==='bot'?600:220):null;}).filter(Boolean);
    if(details.length)return result('knowledge',details.join('\n')+' Final coverage depends on your event requirements.');
  }
  // These are owner-confirmed service enquiries, but no approved standalone rate exists.
  // Preserve the intent across the next turn, without borrowing an unrelated catalogue price.
  const mugPublished=explicit.some(id=>{const r=catalog.find(x=>x.id===id);return r&&any(r.name,mugTerms);});
  const blockPublished=explicit.some(id=>{const r=catalog.find(x=>x.id===id);return r&&any(r.name,blockTerms);});
  const toteRequested=explicit.includes('tote-200');
  if(special==='mug'&&!mugPublished&&(any(t,mugTerms)||(!explicit.length&&(newDetails||wantsPrice)))){
    const p=['Sure! We offer live mug printing. A custom estimate is needed for this experience.'];
    if(ctx.units!==null)p.push('For '+ctx.units+' mugs, we’ll need to confirm the custom estimate.');
    else if(ctx.guests!==null)p.push('For '+ctx.guests+' guests, do you need one mug per guest or a different quantity?');
    else p.push('Approximately how many mugs would you like?');
    if(ctx.hours===null)p.push('Please also share the event duration and location so our team can confirm the quote.');
    else p.push('Please share your event location so our team can confirm the quote.');
    return result('quote',p.join(' '),true);
  }
  if(special==='block'&&!blockPublished&&(t==='block'||any(t,blockTerms)||toteRequested||explicit.includes('dtf-tees')||(!explicit.length&&(newDetails||wantsPrice)))){
    if(toteRequested){
      const tote=catalog.find(r=>r.id==='tote-200');
      return result('quote','Sure! For tote bag stamping, our published package is '+estimate(tote,c.overrides[tote.id],ctx)+' Please confirm whether you want traditional hand block printing specifically or another stamping method. '+c.quoteNote,true);
    }
    if(explicit.includes('dtf-tees'))return result('clarify','Are you looking for traditional hand block printing on T-shirts, or our live DTF T-shirt printing? The methods and prices are different. Which would you prefer?');
    return result('clarify','Sure! I can help with block printing. Would you like it on tote bags, T-shirts, or another item? That will help us share the right estimate.');
  }
  if(!explicit.length&&any(t,unconfirmedTerms))return result('quote','I can check that live-station request with our team. I don’t have a confirmed rate or availability for it yet. Could you share your event date, location and approximate guest count?',true);
  // Don't infer payment, availability, inclusions or discounts from a base rate.
  if(details&&!wantsPrice&&!explicit.length || details&&any(t,['gst','tax','advance','deposit','refund','discount','availability','available','extra','payment','upi','transport','travel','included','how many prints','unlimited prints']))return result('handoff','I don’t have that detail confirmed yet. I’ll leave this question for our team to review, rather than give you the wrong information.',true);
  if(ids.length&&(explicit.length||wantsPrice||newDetails)){
    const selected=ids.map(id=>catalog.find(r=>r.id===id));
    const prices=selected.map(r=>{const summary=typeof r.summary==='string'?r.summary.trim().slice(0,r.source==='bot'?600:220):'';return '• '+estimate(r,c.overrides[r.id],ctx)+(summary?(r.source==='bot'?' Service details: ':' Published package details: ')+summary:'');});
    const custom=selected.some(r=>!c.overrides[r.id]&&!r.from_price&&!r.unit_price);
    // A follow-up price request should be answered directly, not repeat the full earlier sales pitch.
    // Recompute from the latest approved catalogue; never use a stale number or a URL.
    const repeatedPrice=wantsPrice&&!newDetails&&!explicit.length&&quotedIds.length===ids.length&&ids.every(id=>quotedIds.includes(id));
    if(repeatedPrice){
      const lines=selected.map(r=>estimate(r,c.overrides[r.id],ctx));
      const answer=(selected.length===1?'For the option we discussed: ':'For the options we discussed: ')+lines.join('\n')+' This is an indicative estimate, with final pricing and coverage subject to confirmation.';
      return result('quote',answer,custom);
    }
    const parts=['Absolutely! Here’s '+(selected.length>1?'the current rate card for those options':'an indicative estimate')+':',...prices,c.quoteNote];
    if(custom&&selected.some(r=>r.id==='ai-photo-booth')){const ai=catalog.find(r=>r.id==='ai-station');if(ai)parts.push('For reference, the separate '+estimate(ai,c.overrides[ai.id],{hours:null,guests:null}));}
    const missing=[ctx.hours===null?'event duration':null,ctx.guests===null?'approximate guest count':null].filter(Boolean);
    if(missing.length)parts.push('Could you share your '+missing.join(' and ')+'?');
    else parts.push('Which city is the event in, and what’s the event date?');
    return result('quote',parts.join('\n\n'),custom);
  }
  if(wantsPrice||newDetails||any(t,['services','live stations','live station','what do you offer','what services','book','booking'])){
    return result('clarify','Sure! Which experience are you interested in — AI Photo Booth, DSLR or iPad Photo Booth, magnets & keychains, tote printing, VR or another live station?'+(c.services.length?' Other available options: '+c.services.slice(0,8).map(r=>r.name).join(', ')+'.':'')+' I can share the current rates here.');
  }
  return result('handoff','Thanks for sharing that. I’m not certain I have the right answer yet. I’ll leave it for the Visriva team to review. Is there a service or estimate I can help with in the meantime?',true);
}
export function reviewText(raw) {
  // Redact common identifiers. No sender, conversation ID or full conversation is stored.
  return String(raw??'').slice(0,400).replace(/https?:\/\/\S+/gi,'[link]').replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[email]').replace(/(?:\+?\d[\d ()-]{6,}\d)/g,'[number]').replace(/[\u0000-\u001f\u007f]/g,' ').trim();
}
