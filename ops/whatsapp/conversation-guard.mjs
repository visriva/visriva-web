import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const base=path.dirname(fileURLToPath(import.meta.url));
export const digest=value=>crypto.createHash('sha256').update(String(value)).digest('hex');
const phoneOK=v=>/^[1-9]\d{6,14}$/.test(String(v));
const hashOK=v=>/^[a-f0-9]{64}$/.test(String(v));
const norm=v=>String(v??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
export const isHumanRequest=s=>/^(?:human|human please|yes human|agent|person|manual help|human support|wa:menu:human)[.! ]*$/i.test(norm(s))||/\b(?:talk|speak|connect|chat)\s+(?:me\s+)?(?:to|with)\s+(?:(?:a|the|your|real)\s+)?(?:human|person|someone|agent|team(?: member)?|representative)\b|\b(?:need|want)\s+(?:a\s+)?(?:human|real person|human support)\b|\b(?:no bot|not a bot|stop the bot|don't want a bot|dont want a bot)\b/i.test(norm(s))||/ಮಾನವ ಸಹಾಯ|ಮನುಷ್ಯನ ಜೊತೆ|इंसान से बात|किसी इंसान से|human se baat/i.test(norm(s));
export const isGreeting=s=>/^(?:hi+|hello|hey|namaste|namaskara|namaskar|ನಮಸ್ಕಾರ|नमस्ते|good morning|good afternoon|good evening)(?: there| team| visriva(?: live station)?| visriva team)?[!. ]*$/iu.test(norm(s));
export const isAcknowledgment=s=>/^(?:yes|y|no|n|ok(?:ay)?|sure|agree|i agree|thanks|thank you|thankyou|thank u|thx|great|fine|noted|done|hmm|cool|no thanks|not interested|👍|👌|🙏|🙂|😊)[.! ]*$/iu.test(norm(s));
export const isOptOut=s=>/^(?:stop|unsubscribe|opt[ -]?out|stop messages|do not contact me|don't contact me|stop messaging me|block me|block my number)[.! ]*$/i.test(norm(s));
const business=/\b(?:pric\w*|cost\w*|rate\w*|quotation|quote|estimate|budget|charges?|rental|rent|book\w*|reserv\w*|event\w*|corporate|wedding|birthday|visriva|live station|photo\s*booth|photob\w*|foto\w*booth|phto\w*booth|booths?|dslr|dlsr|ipad|ring light|ai photo|ai booth|vr|virtual reality|magnets?|key\s*chains?|totes?|totebags?|dotback|dot bag|t[ -]?shirts?|d[ -]?shirts?|tees|mugs?|cups?|block(?:print|\s+print(?:ing)?|\s+stamp(?:ing)?)|stamp(?:ing)?|engraving|pottery|charm bar|henna|cap customi[sz]ation|tumbler|ppl|printing|prints?|pvc|guests?|pax|attendees?|payment|pay|upi|gst|tax|deposit|advance|transport|travell?ing|travel|refund|cancellation|availability|available|extras?|customi[sz]\w*|props?|themes?|overlays?|frames?|lighting|backdrops?|staff|discount|venue|gallery|review|feedback|service\w*|location|kitna|kitne|kitni|eshtu|estu|bele)\b|ಎಷ್ಟು|ಬೆಲೆ|ಫೋಟೋ|ಕನ್ನಡ|कितना|कीमत|फोटो|बुकिंग/iu;
const followup=/\b(?:\d{1,5}\s*(?:people|persons?|ppl|guests?|pax|attendees?|hours?|hrs?|h|mugs?|cups?|pieces?|pcs|bags?|totes?|keychains?|magnets?|prints?|units?)\b|bangalore|bengaluru|tomorrow|today|next week)\b/i;
export function isCustomerInquiry(text,{context=false}={}){
 const t=norm(text);
 if(!t||isAcknowledgment(t))return false;
 return isGreeting(t)||t==='block'||business.test(t)||(context&&(followup.test(t)||/^(?:more details|tell me more|what is included|what s included|which options)[.!? ]*$/i.test(t)))||/^(?:how much|where are you based|where are you located|what do you offer|can i get a quote)\b/i.test(t);
}
export async function recognizedInquiry(text,{context=false,client}={}){
  if(isCustomerInquiry(text,{context}))return true;
  if(!text||isAcknowledgment(text)||isHumanRequest(text)||String(text).length>500||!client?.matchesVocabulary)return false;
  // No unknown message is sent to the backend while checking whether it is an enquiry.
  return client.matchesVocabulary(String(text)).catch(()=>false);
}
export const shouldUseAnswer=a=>!!a?.enabled&&typeof a.text==='string'&&a.text.trim()!==''&&a.kind!=='thanks'&&a.kind!=='handoff'&&(!a.review||a.kind==='quote');
const textOf=v=>typeof v==='string'?v:v?.interactive?.body?.text||'';
function links(t){return [...String(t).matchAll(/https?:\/\/[^\s<>"']+/gi)].map(m=>m[0].replace(/[.,!?;:)\]]+$/,''));}
function linkHash(u){try{const p=new URL(u);p.hash='';p.search='';return digest(p.hostname.toLowerCase().replace(/^www\./,'')+p.pathname.replace(/\/+$/,''));}catch{return digest(u);}}
function read(file,fallback){try{return JSON.parse(fs.readFileSync(file,'utf8'));}catch(e){if(e.code==='ENOENT')return fallback;throw e;}}
function atomic(file,v){const t=file+'.'+crypto.randomBytes(6).toString('hex')+'.tmp';fs.writeFileSync(t,JSON.stringify(v),{mode:0o600,flag:'wx'});try{fs.renameSync(t,file);}catch(e){fs.unlinkSync(t);throw e;}}
export function createConversationGuard({dir=path.join(base,'.sales-guard'),bridgeFile=path.join(os.homedir(),'.config/openbsp/bridge.json'),contentFile=path.join(base,'.content-studio/config.json'),now=()=>Date.now()}={}){
 const ownerMemory=new Map();
 function ensureDir(){fs.mkdirSync(dir,{recursive:true,mode:0o700});fs.chmodSync(dir,0o700);}
 function file(channel,id,suffix){if(!['whatsapp','instagram'].includes(channel)||!hashOK(id))throw Error('Invalid conversation guard identifier');ensureDir();return path.join(dir,channel+'-'+id+'.'+suffix);}
 function authorized(phone){
   // Read the existing private owner/approver lists; no new public or customer-controlled allowlist.
   const bridge=read(bridgeFile,null);
   if(!bridge||!phoneOK(bridge.owner))throw Error('Owner configuration unavailable');
   const studio=read(contentFile,null);
   if(studio&&(!Array.isArray(studio.approvers)||studio.approvers.length!==2||!studio.approvers.every(phoneOK)))throw Error('Approver configuration unavailable');
   return [String(bridge.owner),...(studio?.approvers||[]).map(String)].includes(String(phone));
 }
 function human(channel,id){return fs.existsSync(file(channel,id,'human'));}
 function holdAt(channel,id){const v=read(file(channel,id,'human'),null);return v?Number(v.lockedAt)||1:null;}
 function hold(channel,id,at=now()){
   if(!Number.isFinite(at)||at<=0)at=now();
   const resumed=read(file(channel,id,'resumed'),null)?.at||0;
   if(at<=resumed)return;
   const old=holdAt(channel,id);
   if(old===null||at>old)atomic(file(channel,id,'human'),{lockedAt:at});
 }
 // Only an explicit, newer dashboard AI selection may release a local hold.
 function applyMode(channel,id,mode,modeAt){
   const at=Date.parse(modeAt||'');
   if(mode==='ai'&&Number.isFinite(at)){
     const old=read(file(channel,id,'resumed'),null)?.at||0;
     if(at>old)atomic(file(channel,id,'resumed'),{at});
     const lock=holdAt(channel,id);
     if(lock!==null&&at>lock)fs.unlinkSync(file(channel,id,'human'));
   }
   return mode==='ai'&&!human(channel,id);
 }
 function last(channel,id){const v=read(file(channel,id,'replies'),{sent:[],links:[]});if(!Array.isArray(v.sent)||!Array.isArray(v.links))throw Error('Invalid reply guard state');const cutoff=now()-86400000;return {sent:v.sent.filter(x=>x.at>cutoff),links:v.links.filter(x=>x.at>cutoff)};}
 function wasAutoSent(channel,id,text){return last(channel,id).sent.some(x=>x.hash===digest(norm(textOf(text))));}
 function recent(channel,id){return last(channel,id).sent.length>0;}
 function allow(channel,id,reply){
   if(reply==null||human(channel,id))return false;
   const text=textOf(reply);
   if(!text.trim())return false;
   const data=last(channel,id), h=digest(norm(text)), urls=links(text).map(linkHash);
   // Same answer or same URL in a rolling 24h: no retry, no replacement spam.
   if(data.sent.some(x=>x.hash===h)||urls.some(h=>data.links.some(x=>x.hash===h)))return false;
   data.sent.push({hash:h,at:now()});for(const hash of urls)data.links.push({hash,at:now()});
   atomic(file(channel,id,'replies'),{sent:data.sent.slice(-500),links:data.links.slice(-500)});
   return true;
 }
 function ownerInput(phone,text){
   const raw=String(text??'').trim(), key=String(phone);
   const m=raw.match(/^(?:what\s+(?:(?:should|can|do)\s+i\s+)?(?:to\s+)?reply(?:\s+(?:to|for))?|how\s+(?:should|can|do)\s+i\s+reply(?:\s+to)?|(?:please\s+)?draft\s+(?:a\s+)?reply(?:\s+(?:to|for))?|suggest\s+(?:a\s+)?reply(?:\s+(?:to|for))?)(?:\s*[:?]\s*|\s+|$)([\s\S]*)$/i);
   if(m){
     const old=ownerMemory.get(key), pasted=m[1]?.trim();
     return {kind:'draft',message:pasted||(old&&now()-old.at<600000?old.text:null)};
   }
   if(raw&&!isAcknowledgment(raw)&&!isGreeting(raw)&&!isHumanRequest(raw)&&!/^(?:ig|content|human\s+wa|stop|start)\b/i.test(raw)){
     if(ownerMemory.size>=20&&!ownerMemory.has(key))ownerMemory.delete(ownerMemory.keys().next().value);
     // Memory only; no API call or persistent storage before an explicit draft request.
     ownerMemory.set(key,{text:raw.slice(0,1500),at:now()});
   }
   return {kind:'ignore'};
 }
 return {authorized,human,hold,holdAt,applyMode,allow,recent,wasAutoSent,ownerInput};
}
export const guard=createConversationGuard();
