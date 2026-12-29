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
