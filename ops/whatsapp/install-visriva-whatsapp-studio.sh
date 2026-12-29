#!/usr/bin/env bash
set -euo pipefail
cd "$HOME/wa-bot"
umask 077
for marker in VISRIVA_SALES_ASSISTANT_V2 VISRIVA_ROLLING_LIMIT_V1 timingSafeEqual; do
  grep -q "$marker" index.mjs || { echo "Existing safety controls not found; no changes made."; exit 1; }
done
if grep -q VISRIVA_WHATSAPP_STUDIO_V3 index.mjs; then echo 'Studio already installed.'; exit 0; fi
test -f lead-assistant.mjs
node --input-type=module <<'CHECK'
import fs from 'node:fs';
const key=fs.readFileSync('.lead-key','utf8').trim();
if(!/^[a-f0-9]{64}$/.test(key))throw Error('Lead key missing');
const r=await fetch('https://xrscmgmfqzknjktxwqqb.supabase.co/functions/v1/visriva-whatsapp-settings',{headers:{'x-visriva-lead-key':key},signal:AbortSignal.timeout(12000)});
const data=await r.json();
if(!r.ok||!data.ok||!data.settings?.menu?.length)throw Error('Private settings endpoint HTTP '+r.status);
console.log('Private settings endpoint: VERIFIED');
CHECK
B="$(mktemp -d "$HOME/wa-bot/.studio-backup.XXXXXXXX")"
S="$(mktemp -d "$HOME/wa-bot/.studio-stage.XXXXXXXX")"
cp -p index.mjs lead-assistant.mjs "$B/"
for f in language.mjs whatsapp-defaults.json; do
  if [ -e "$f" ]; then cp -p "$f" "$B/"; fi
done
changed=0
cleanup() {
  local result=$?
  if [ "$changed" = 1 ]; then
    echo "Upgrade did not complete; restoring original bot."
    cp -p "$B/index.mjs" "$B/lead-assistant.mjs" .
    for f in language.mjs whatsapp-defaults.json; do
      if [ -e "$B/$f" ]; then cp -p "$B/$f" .; else rm -f "$f"; fi
    done
    pm2 restart wa-bot || true
  fi
  rm -rf -- "$S"
  rm -f index.studio.next.mjs
  return "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
cat > "$S/lead-assistant.mjs" <<'VISRIVA_STUDIO_FILE_0'
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVICE, TYPE, choice, extract, dateOf, guestCount, list } from './language.mjs';
const base=path.dirname(fileURLToPath(import.meta.url));
const endpoint='https://xrscmgmfqzknjktxwqqb.supabase.co/functions/v1/visriva-whatsapp-lead';
const BOOKING='https://www.visriva.com/reserve';
const PRIVACY='https://www.visriva.com/privacy-policy/';
const EMAIL='visriva.work@gmail.com';
const TTL=86400000;
const CONSENT=`✨ Visriva Live Station — booking enquiry\nInstant estimate: ${BOOKING}\n\nWould you like our team to prepare a quote? Reply YES to agree that we may store your event and contact details and contact you about this enquiry only. No booking or payment commitment.\nPrivacy: ${PRIVACY}\nReply CANCEL to decline, STOP to pause automated replies, or HUMAN for help.`;
function clean(s,max){return typeof s==='string'&&s.trim().length>0&&s.trim().length<=max&&!/[\u0000-\u001f\u007f]/.test(s)?s.trim():null;}
const summary=s=>`Please confirm your enquiry:\nName: ${s.name}\nService: ${s.service}\nEvent: ${s.eventType}\nDate: ${s.eventDate||'To be decided'}\nLocation: ${[s.venue,s.city].filter(Boolean).join(', ')}\nGuests: ${s.guests}\nBudget: ${s.budget||'Not specified'}\n\nReply YES to submit, RESTART to start over, or CANCEL. No booking or payment commitment.`;
const defaults=JSON.parse(fs.readFileSync(path.join(base,'whatsapp-defaults.json'),'utf8'));
const configEndpoint='https://xrscmgmfqzknjktxwqqb.supabase.co/functions/v1/visriva-whatsapp-settings';
function isConfig(c){
  const str=(v,n)=>typeof v==='string'&&v.trim()&&Array.from(v).length<=n;
  return c&&str(c.welcome,900)&&str(c.menuButton,20)&&str(c.unknown,900)&&Array.isArray(c.menu)&&c.menu.length===6&&c.menu.some(m=>m.enabled)&&new Set(c.menu.map(m=>m.id)).size===6&&c.menu.every(m=>defaults.menu.some(d=>d.id===m.id)&&typeof m.enabled==='boolean'&&str(m.label,24)&&str(m.reply,1000))&&Array.isArray(c.faq)&&c.faq.length<=20&&c.faq.every(f=>str(f.keywords,160)&&str(f.reply,1000))&&Object.keys(defaults.questions).every(k=>str(c.questions?.[k],250));
}
export function createLeadAssistant({dir=path.join(base,'.lead-sessions'),keyFile=path.join(base,'.lead-key'),submit,optout,settingsLoader}={}){
  let cfg=defaults, fetchedAt=0;
  const pendingDetails=new Map();
  async function refresh(){
    if(Date.now()-fetchedAt<60000)return;
    fetchedAt=Date.now();
    try{
      let value;
      if(settingsLoader)value=await settingsLoader();
      else {
        const key=fs.readFileSync(keyFile,'utf8').trim();
        if(!/^[a-f0-9]{64}$/.test(key))throw Error('Invalid key');
        const r=await fetch(configEndpoint,{headers:{'x-visriva-lead-key':key},signal:AbortSignal.timeout(3000)});
        if(!r.ok)throw Error('Settings unavailable');
        value=(await r.json()).settings;
      }
      if(isConfig(value))cfg=value;else throw Error('Invalid settings');
    }catch{console.error('[LEAD] Settings sync unavailable; using last valid configuration');}
  }
  function welcome(text=cfg.welcome){return list(text,cfg.menuButton,cfg.menu.filter(m=>m.enabled).map(m=>({id:'wa:menu:'+m.id,title:m.label})));}
  function menuAction(t){
    const direct=cfg.menu.find(m=>m.enabled&&(t==='wa:menu:'+m.id||t===m.label.toLowerCase()));
    if(direct)return direct;
    if(/^\d+$/.test(t))return cfg.menu.filter(m=>m.enabled)[Number(t)-1];
    const id=/\b(availability|available|free on)\b/.test(t)?'availability':/\b(quote|quotation|book|booking|price|pricing|estimate|enquiry)\b/.test(t)?'quote':/\b(photo|qr|gallery|soft copy)\b/.test(t)&&!/\b(booth|ai|dslr|ipad)\b/.test(t)?'photos':/\b(review|feedback)\b/.test(t)?'review':/\b(human|team|talk to|agent)\b/.test(t)?'human':/\b(stations|services|explore)\b/.test(t)?'stations':null;
    return cfg.menu.find(m=>m.enabled&&m.id===id);
  }
  const fields=[['service','service'],['eventType','eventType'],['eventDate','date'],['name','name'],['city','city'],['venue','venue'],['guests','guests'],['budget','budget']];
  const q=(step)=>step==='service'?list(cfg.questions.service,'Live stations',SERVICE.map((title,i)=>({id:'wa:service:'+i,title}))):step==='eventType'?list(cfg.questions.eventType,'Event type',TYPE.map((title,i)=>({id:'wa:eventType:'+i,title}))):cfg.questions[step];

  fs.mkdirSync(dir,{recursive:true,mode:0o700}); fs.chmodSync(dir,0o700);
  const safety=path.join(dir,'.safety');fs.mkdirSync(safety,{recursive:true,mode:0o700});fs.chmodSync(safety,0o700);
  const WINDOW=600000, MAX_PER_CUSTOMER=20;
  function read(file){try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}}
  function atomic(file,value){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(value),{mode:0o600});fs.renameSync(tmp,file);}
  function remove(file){try{fs.unlinkSync(file);}catch(e){if(e.code!=='ENOENT')throw e;}}
  async function post(payload){const key=fs.readFileSync(keyFile,'utf8').trim();if(!/^[a-f0-9]{64}$/.test(key))throw Error('Invalid lead key');const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','x-visriva-lead-key':key},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});const b=await r.json();return r.ok&&b.ok===true?b:null;}
  const sendLead=submit|| (async lead=>(await post(lead))?.id===lead.id);
  const syncOptout=optout|| (async phone=>!!await post({action:'opt_out',phone}));
  const syncing=new Set();
  async function syncStop(file){const record=read(file);if(!record||record.synced)return true;if(syncing.has(file))return false;syncing.add(file);try{if(!await syncOptout(record.phone))return false;atomic(file,{synced:true,stoppedAt:record.stoppedAt});return true;}catch{console.error('[LEAD] CRM opt-out sync pending');return false;}finally{syncing.delete(file);}}
  const cleanup=()=>{try{for(const file of fs.readdirSync(dir)){if(!/^[a-f0-9]{64}\.json(?:\.tmp)?$/.test(file))continue;const p=path.join(dir,file);if(Date.now()-fs.statSync(p).mtimeMs>TTL)fs.unlinkSync(p);}for(const file of fs.readdirSync(safety)){const p=path.join(safety,file);if(/^[a-f0-9]{64}\.rate(?:\.tmp)?$/.test(file)&&Date.now()-fs.statSync(p).mtimeMs>WINDOW)fs.unlinkSync(p);if(/^[a-f0-9]{64}\.stop$/.test(file))void syncStop(p).catch(()=>console.error('[LEAD] CRM opt-out sync pending'));}}catch{console.error('[LEAD] Session cleanup failed');}};
  cleanup();const timer=setInterval(cleanup,60000);timer.unref();
  function load(file){const state=read(file);if(state&&Date.now()-state.updatedAt>TTL){remove(file);return null;}return state;}
  function save(file,s){s.updatedAt=Date.now();atomic(file,s);}
  function reserve(file){const now=Date.now(),stored=read(file)||[];if(!Array.isArray(stored)||stored.some(n=>!Number.isSafeInteger(n)))throw Error('Invalid anti-spam counter');const recent=stored.filter(n=>n>now-WINDOW);if(recent.length>=MAX_PER_CUSTOMER)return false;recent.push(now);atomic(file,recent);return true;}
  return async function getLeadReply(sender,input,fallback){
    const phone=String(sender);if(!/^[1-9]\d{6,14}$/.test(phone))return fallback(input);
    const raw=String(input||'').trim(), t=raw.toLowerCase();
    const hash=crypto.createHash('sha256').update(phone).digest('hex');
    const file=path.join(dir,hash+'.json'), stop=path.join(safety,hash+'.stop'), rate=path.join(safety,hash+'.rate');
    let s=load(file);const stopped=read(stop);
    if(/^(stop|unsubscribe|opt[ -]?out|stop messages|do not contact me|don't contact me|stop messaging me)[.!]?$/.test(t)){
      pendingDetails.delete(hash);remove(file);if(stopped){void syncStop(stop).catch(()=>{});return null;}
      atomic(stop,{phone,synced:false,stoppedAt:Date.now()});void syncStop(stop).catch(()=>{});
      return 'Automated WhatsApp replies are paused. Reply START if you want to begin a new enquiry. For human help: '+EMAIL;
    }
    if(stopped){
      if(t==='start'){if(!reserve(rate))return null;if(!await syncStop(stop))return 'Your opt-out remains active. Please try START later or contact '+EMAIL+'.';save(file,{step:'consent',reopt:true});return CONSENT;}
      if(!(s?.step==='consent'&&s.reopt&&t==='yes'))return null;
      if(!await syncStop(stop))return null;
      if(!reserve(rate))return null;remove(stop);
    }else if(!reserve(rate))return null;
    if((t==='cancel'||(t==='no'&&['consent','confirm'].includes(s?.step)))&&s){pendingDetails.delete(hash);remove(file);return 'Enquiry cancelled. No unfinished enquiry will be submitted. For help: '+EMAIL;}
    await refresh();
    if(t==='human'||t==='wa:menu:human'){pendingDetails.delete(hash);remove(file);return cfg.menu.find(m=>m.id==='human')?.reply||('Please contact '+EMAIL);}
    if(t==='restart'||t==='menu'){pendingDetails.delete(hash);remove(file);s=null;if(t==='menu')return welcome();}
    if(!s){
      const action=menuAction(t), details=extract(raw);
      if(action&&['quote','availability'].includes(action.id)||(!action&&(Object.keys(details).length>0||['start','restart'].includes(t)))){
        // Keep only non-identifying event details in memory until explicit consent.
        if(pendingDetails.size>=200)pendingDetails.delete(pendingDetails.keys().next().value);
        pendingDetails.set(hash,{when:Date.now(),details});
        save(file,{step:'consent'});return (action?.reply?action.reply+'\n\n':'')+CONSENT;
      }
      if(action)return action.reply;
      const faq=cfg.faq.find(f=>f.keywords.split(',').some(k=>k.trim()&&t.includes(k.trim().toLowerCase())));
      if(faq)return faq.reply;
      return /^(hi|hello|hey|namaste|namaskara|good (morning|evening|afternoon)|menu)[!. ]*$/i.test(t)?welcome():welcome(cfg.unknown);
    }
    function next(){
      const field=fields.find(([key])=>!Object.hasOwn(s,key));
      if(!field){s.step='confirm';save(file,s);return summary(s);}
      s.step=field[1];save(file,s);return q(s.step);
    }
    if(s.step==='consent'){
      if(!/^(yes|y|agree|okay|ok|sure|i agree|yes please)[.! ]*$/i.test(t))return 'Please reply YES to agree to share your event details, or CANCEL. Privacy: '+PRIVACY;
      const initial=pendingDetails.get(hash);pendingDetails.delete(hash);
      s={id:crypto.randomUUID(),consent:true,...(initial&&Date.now()-initial.when<300000?initial.details:{})};return next();
    }
    if(s.step!=='confirm'){
      const key=fields.find(([,step])=>step===s.step)?.[0];if(!key){remove(file);return welcome();}
      const details=extract(raw);
      // Explicit answers to the currently requested field take precedence.
      let value;
      switch(s.step){
        case 'service': value=choice(raw,'service',true);break;
        case 'eventType': value=choice(raw,'eventType',true);break;
        case 'date': value=dateOf(raw);break;
        case 'name': {
          const candidate=raw.replace(/^(?:my name is|i am|name[: ])\s*/i,'').trim();
          if(Object.keys(details).length===0&&/[^\W\d_]|[^\x00-\x7f]/u.test(candidate)&&!/\d/.test(candidate)&&candidate.split(/\s+/).length<=8)value=clean(candidate,100)||undefined;
          break;
        }
        case 'city': {
          const candidate=raw.replace(/^(?:city|in|at)[: ]+\s*/i,'').trim();
          if(details.city)value=details.city;
          else if(Object.keys(details).length===0&&/[^\W\d_]|[^\x00-\x7f]/u.test(candidate)&&!/\d/.test(candidate)&&candidate.split(/\s+/).length<=7)value=clean(candidate,100)||undefined;
          break;
        }
        case 'venue': value=/^(skip|tbd|not decided|not sure|no)$/i.test(t)?null:Object.keys(details).length===0?clean(raw.replace(/^venue[: ]+/i,''),180)||undefined:undefined;break;
        case 'guests': value=guestCount(raw,true);break;
        case 'budget': value=/^(skip|tbd|not sure|undecided|no)$/i.test(t)?null:details.budget??(/^(?:₹|rs\.?|inr)?\s*[\d,.]+\s*(?:k|lakh|lakhs|lac|thousand)?$/i.test(raw)?clean(raw,80):undefined);break;
      }
      // Never overwrite confirmed values based on incidental keywords.
      for(const [k,v] of Object.entries(details))if(!Object.hasOwn(s,k)&&k!==key)s[k]=v;
      if(value!==undefined)s[key]=value;
      if(value===undefined&&!Object.hasOwn(s,key)){
        save(file,s);
        if(s.step==='date')return 'That date is not a valid upcoming date. Try 5 Jan, 5/1/2027 or TBD.';
        if(s.step==='guests')return 'Please share one guest estimate, for example 250 guests.';
        if(s.step==='budget')return 'Approximate budget in ₹, for example 25k, or SKIP.';
        return q(s.step);
      }
      return next();
    }
    switch(s.step){
      case 'confirm': {
        if(!['yes','retry'].includes(t))return summary(s);
        const {step,updatedAt,...lead}=s;
        try{if(!await sendLead({...lead,phone}))throw Error('Lead not confirmed');}catch{console.error('[LEAD] Submission unavailable');save(file,s);return 'We could not confirm your enquiry yet. Reply RETRY, or contact '+EMAIL+'.';}
        remove(file);return 'Thank you! Your Visriva enquiry has been received. Reference: '+s.id.slice(0,8).toUpperCase()+'. Our team can follow up about this enquiry. No booking or payment is confirmed yet. Instant estimate: '+BOOKING;
      }
      default: remove(file);return welcome();
    }
  };
}
VISRIVA_STUDIO_FILE_0
cat > "$S/language.mjs" <<'VISRIVA_STUDIO_FILE_1'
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
VISRIVA_STUDIO_FILE_1
cat > "$S/whatsapp-defaults.json" <<'VISRIVA_STUDIO_FILE_2'
{
  "welcome": "Hi! Welcome to Visriva Live Station ✨\nMyself Drupitha, your virtual assistant. How can we help you?",
  "menuButton": "Choose an option",
  "menu": [
    {"id":"quote","label":"Get a quotation","enabled":true,"reply":"Let's get your event details for a quote."},
    {"id":"stations","label":"Explore live stations","enabled":true,"reply":"We offer DSLR, iPad and AI Photo Booths, fridge magnets, keychains, tote and T-shirt printing, mugs and VR. Explore https://www.visriva.com or reply QUOTE for a personalised estimate."},
    {"id":"availability","label":"Check availability","enabled":true,"reply":"Let's share your event details with our team. Availability is confirmed by our team, not automatically."},
    {"id":"photos","label":"Get event photos","enabled":true,"reply":"📸 Find your gallery or giveaway at https://www.visriva.com/qr. For a soft copy, send a clear photo of your print for our team."},
    {"id":"review","label":"Leave a review","enabled":true,"reply":"Thank you for choosing Visriva! Share your experience: https://g.page/r/CS9tV1ZCiyjLEAI/review"},
    {"id":"human","label":"Talk to our team","enabled":true,"reply":"Our team can help. Email visriva.work@gmail.com or share your enquiry at https://www.visriva.com/reserve."}
  ],
  "questions": {
    "service":"Which live station are you interested in?",
    "eventType":"What kind of event is it?",
    "date":"When is your event? You can say 5 Jan, 05/01/2027, tomorrow or TBD.",
    "name":"What name should we use for your enquiry?",
    "city":"Which city is your event in?",
    "venue":"Which venue or area? Reply SKIP if undecided.",
    "guests":"Approximately how many guests are expected?",
    "budget":"What's your approximate budget in ₹? Reply SKIP if unsure."
  },
  "faq":[
    {"keywords":"price, cost, pricing","reply":"Get an instant estimate at https://www.visriva.com/reserve, or choose Get a quotation for a personalised enquiry."},
    {"keywords":"location, where are you based","reply":"Visriva is based in Bengaluru. Share your event location so our team can confirm travel and availability."}
  ],
  "unknown":"I can help with quotes, availability, live stations, photos or reviews. Choose an option or tell me what you need."
}
VISRIVA_STUDIO_FILE_2
cat > "$S/test.mjs" <<'VISRIVA_STUDIO_FILE_3'
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createLeadAssistant} from './lead-assistant.mjs';
import {dateOf,guestCount} from './language.mjs';
const now=new Date('2026-12-30T00:00:00Z');
for(const x of ['5/1/2027','05/01/2027','5 Jan','January 5, 2027','5th January 2027','2027-1-5','5.1.27'])assert.equal(dateOf(x,now),'2027-01-05',x);
assert.equal(dateOf('31/2/2027',now),undefined);
assert.equal(dateOf('1/1/2026',now),undefined);
assert.equal(dateOf('tomorrow',now),'2026-12-31');
assert.equal(dateOf('TBD',now),null);
assert.equal(guestCount('around 250 guests'),250);
assert.equal(guestCount('1,200',true),1200);
assert.equal(guestCount('100-200',true),undefined);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wa-studio-'));
const config=JSON.parse(fs.readFileSync(new URL('./whatsapp-defaults.json',import.meta.url),'utf8'));
config.welcome='Editable greeting';
const leads=[],stops=[];
const bot=createLeadAssistant({dir,settingsLoader:async()=>config,submit:async l=>{leads.push(l);return true;},optout:async p=>{stops.push(p);return true;}});
const msg=(x,p='919876543210')=>bot(p,x,()=>'legacy');
assert.equal((await msg('hello')).interactive.body.text,'Editable greeting');
assert.equal((await msg('hello')).interactive.action.sections[0].rows.length,6);
assert.match(await msg('Need AI photo booth for corporate event tomorrow, 250 guests in Bangalore'),/YES/);
assert.match(await msg('yes'),/name/i);
assert.match(await msg('Ananya'),/venue/i);
assert.match(await msg('skip'),/budget/i);
assert.match(await msg('25k'),/confirm/i);
assert.equal(leads.length,0);
assert.match(await msg('yes'),/received/);
assert.equal(leads[0].service,'AI Photo Booth');
assert.equal(leads[0].guests,250);
assert.equal(leads[0].city,'Bengaluru');
assert.equal(leads[0].budget,'25k');
assert.equal(leads[0].consent,true);
assert.match(await msg('STOP'),/paused/);
assert.equal(await msg('hello'),null);
assert.equal(stops.length,1);
const second='919876543211';
assert.match(await msg('wa:menu:quote',second),/YES/);
assert.equal((await msg('yes',second)).interactive.type,'list');
assert.equal((await msg('wa:service:0',second)).interactive.type,'list');
assert.match(await msg('wa:eventType:0',second),/event/i);
assert.match(await msg('31/2/2027',second),/valid/i);
assert.match(await msg('tomorrow',second),/name/i);
const third='919876543212';
for(let i=0;i<20;i++)assert.equal((await msg('hi',third)).type,'interactive');
assert.equal(await msg('hi',third),null);
fs.rmSync(dir,{recursive:true,force:true});
console.log('PASS: flexible dates, invalid dates, guest validation, multi-field intake, native lists, config reload, explicit lead confirmation, STOP, 20-reply limit');
VISRIVA_STUDIO_FILE_3
cat > "$S/patch-bot.py" <<'VISRIVA_STUDIO_FILE_4'
from pathlib import Path
import re
p=Path('index.mjs')
s=p.read_text()
if 'VISRIVA_WHATSAPP_STUDIO_V3' in s:
    raise SystemExit('Studio already installed. Aborting without changes.')
for marker in ('VISRIVA_SALES_ASSISTANT_V2','VISRIVA_ROLLING_LIMIT_V1','timingSafeEqual','function flushAnalytics'):
    if marker not in s: raise SystemExit(f'Safety check failed: {marker}; no changes made')
old="if (typeof reply !== 'string' || !reply.trim()) return false;"
new="if (!(typeof reply === 'string' && reply.trim()) && !(reply?.type === 'interactive' && reply.interactive?.type === 'list')) return false;"
if s.count(old)!=1: raise SystemExit('Unexpected reply function; no changes made')
s=s.replace(old,new)
pat=r"type:\s*['\"]text['\"]\s*,\s*text:\s*\{\s*body:\s*bodyText\s*\}"
s,n=re.subn(pat,"...(typeof bodyText === 'string' ? { type: 'text', text: { body: bodyText } } : bodyText)",s)
if n!=1: raise SystemExit('Unexpected Meta send function; no changes made')
# The original bot only accepts text. Normalize a signed native list reply
# immediately before its existing text gate and retain all other checks.
pat=r"(?m)^([ \t]*)if\s*\([^\n]*\bmessage(?:\?\.|\.)type\s*!==\s*['\"]text['\"][^\n]*"
matches=list(re.finditer(pat,s))
if len(matches)!=1: raise SystemExit('Unexpected inbound text gate; no changes made. Send the relevant processMessage source for a tailored patch.')
m=matches[0]
indent=m.group(1)
normalize="""if (message?.type === 'interactive') {
  const selected = message.interactive?.list_reply?.id || message.interactive?.button_reply?.id;
  if (typeof selected === 'string' && /^wa:(?:menu:(?:quote|stations|availability|photos|review|human)|service:[0-8]|eventType:[0-4])$/.test(selected)) {
    message.type = 'text';
    message.text = { body: selected };
  }
}
"""
s=s[:m.start()]+''.join(indent+line+'\n' for line in normalize.splitlines())+s[m.start():]
Path('index.studio.next.mjs').write_text('// VISRIVA_WHATSAPP_STUDIO_V3\n'+s)
print('Bot patch prepared; existing sender, limiter, webhook signature, and analytics preserved.')
VISRIVA_STUDIO_FILE_4
node --check "$S/lead-assistant.mjs"
node --check "$S/language.mjs"
node "$S/test.mjs"
python3 "$S/patch-bot.py"
node --check index.studio.next.mjs
# The old bot remains available until the new files have passed checks.
changed=1
for f in lead-assistant.mjs language.mjs whatsapp-defaults.json; do
  cp "$S/$f" "$f.studio-next"
  mv -f "$f.studio-next" "$f"
done
mv -f index.studio.next.mjs index.mjs
pm2 restart wa-bot
healthy=0
for i in $(seq 1 10); do
  code=$(curl -sS --max-time 3 -o /dev/null -w '%{http_code}' -X POST -d '{}' http://127.0.0.1:3002/whatsapp-webhook 2>/dev/null || true)
  if [ "$code" = '403' ]; then healthy=1; break; fi
  sleep 2
done
[ "$healthy" = 1 ] || { echo 'Webhook health check failed'; exit 1; }
changed=0
echo 'WhatsApp Studio: INSTALLED'
echo 'Native lists, flexible date and guest validation, remote settings and CRM lead confirmation: ENABLED'
echo 'Existing 1800 rolling limit, signed webhook and STOP protections: PRESERVED'
echo "Backup: $B"
