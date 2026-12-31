#!/usr/bin/env bash
# Install dashboard mode controls on a v2 or v3 bot. No restart or send.
set -euo pipefail
umask 077
BOT="$HOME/wa-bot"
cd "$BOT"
test -s .lead-key && test -f lead-assistant.mjs && test -f instagram-bridge.mjs && test -f sales-client.mjs && test -f conversation-guard.mjs
for marker in VISRIVA_WHATSAPP_STUDIO_V3 VISRIVA_ROLLING_LIMIT_V1 VISRIVA_OPENBSP_BRIDGE_V1 timingSafeEqual; do
  grep -Fq "$marker" index.mjs || { echo "Existing signed bot integration not verified; unchanged."; exit 1; }
done
if grep -q VISRIVA_DASHBOARD_MODES_V4 lead-assistant.mjs && grep -q VISRIVA_DASHBOARD_MODES_V4 instagram-bridge.mjs; then
  echo "Dashboard mode controls already installed."; exit 0
fi
grep -q VISRIVA_CONVERSATION_GUARD_V2 lead-assistant.mjs && grep -q VISRIVA_CONVERSATION_GUARD_V2 instagram-bridge.mjs
test ! -e mode-control.mjs || { echo "Unexpected existing mode-control module; unchanged."; exit 1; }
mkdir -p "$HOME/bot-backups"; chmod 700 "$HOME/bot-backups"
BACKUP=$(mktemp -d "$HOME/bot-backups/dashboard-modes-$(date +%Y%m%d-%H%M%S).XXXXXX")
WORK=$(mktemp -d "$BOT/.dashboard-modes.XXXXXX")
FILES=(lead-assistant.mjs instagram-bridge.mjs sales-client.mjs conversation-guard.mjs)
changed=0
cleanup(){
 rc=$?
 if [[ "$changed" = 1 ]]; then
   for f in "${FILES[@]}"; do cp -p "$BACKUP/$f" "$BOT/$f"; done
   rm -f "$BOT/mode-control.mjs"
   echo "Installation interrupted. Original modules restored."
 fi
 rm -rf -- "$WORK"
 return "$rc"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
for f in "${FILES[@]}"; do cp -p "$f" "$BACKUP/$f"; cp -p "$f" "$WORK/$f"; done
cat > "$WORK/sales-client.mjs" <<'VISRIVA_FILE_0'
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const base=path.dirname(fileURLToPath(import.meta.url));
const url='https://xrscmgmfqzknjktxwqqb.supabase.co/functions/v1/visriva-sales-assistant';
export function createSalesClient({keyFile=path.join(base,'.lead-key'),request=fetch,now=()=>Date.now()}={}){
  const contexts=new Map();
  let terms=[],termsAt=0,pendingTerms=null;
  async function call(body,vocabulary=false){
    const key=fs.readFileSync(keyFile,'utf8').trim();
    if(!/^[a-f0-9]{64}$/.test(key))throw Error('Invalid server key');
    const r=await request(url+(vocabulary?'?vocabulary=1':''),{method:body?'POST':'GET',headers:{'x-visriva-lead-key':key,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(6000)});
    if(!r.ok)throw Error('Assistant service unavailable');
    const data=await r.json();if(!data.ok)throw Error('Invalid response');
    return data;
  }
  async function answer(channel,id,text,{record=true,auto=false,remember=true,draft=false}={}){
    const k=channel+':'+id, old=contexts.get(k);
    if(old&&now()-old.when>3600000)contexts.delete(k);
    const response=await call({channel,...(!draft?{contact_id:id}:{}),text:String(text).slice(0,1500),context:contexts.get(k)?.context||null,record,auto,draft});
    if(response.enabled&&remember&&response.context){
      if(contexts.size>=500&&!contexts.has(k))contexts.delete(contexts.keys().next().value);
      contexts.set(k,{when:now(),context:response.context});
    }
    return response;
  }
  async function matchesVocabulary(text){
    // Fetch the vocabulary, never the unknown customer text. Compare it locally.
    if(typeof text!=='string'||!text.trim()||text.length>500)return false;
    if(now()-termsAt>60000||termsAt===0){
      if(!pendingTerms)pendingTerms=call(null,true).then(data=>{
        terms=Array.isArray(data.terms)?data.terms.filter(x=>typeof x==='string'&&x.length>=3&&x.length<=180).slice(0,800):[];
        termsAt=now();
      }).catch(()=>{termsAt=now();}).finally(()=>{pendingTerms=null;});
      await pendingTerms;
    }
    const words=normalWords(text);
    return terms.some(term=>{const parts=normalWords(term);return parts.length&&words.some((_,i)=>parts.every((v,j)=>words[i+j]&&similarWord(words[i+j],v)));});
  }
  async function conversation(channel,id,label,holdAt=null){
    return call({action:'conversation',channel,id,label,hold_at:holdAt===null?null:new Date(holdAt).toISOString()});
  }
  return {status:()=>call(),answer,conversation,matchesVocabulary,hasContext:(channel,id)=>{const c=contexts.get(channel+':'+id);return !!c&&now()-c.when<3600000&&(!!c.context?.ids?.length||!!c.context?.special||c.context?.engaged===true);},forget:(channel,id)=>contexts.delete(channel+':'+id)};
}
function normalWords(text){return String(text??'').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}\s]/gu,' ').trim().split(/\s+/).filter(Boolean);}
function similarWord(a,b){
 if(a===b)return true;
 if(a.length===b.length&&a.length>=4){const d=[...a].map((v,i)=>v===b[i]?-1:i).filter(i=>i>=0);if(d.length===2&&d[1]===d[0]+1&&a[d[0]]===b[d[1]]&&a[d[1]]===b[d[0]])return true;}
 const max=a.length>=8&&b.length>=8?2:1;
 if(a.length<5||b.length<5||Math.abs(a.length-b.length)>max)return false;
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]!==b[j-1]));row=next;}
 return row[b.length]<=max;
}
export const salesClient=createSalesClient();
export const smartQuestion=text=>/[?？]|\b(?:price|pric|cost|rate|quote|estimate|how much|how many|kitna|kitne|eshtu|estu|payment|pay|gst|tax|transport|refund|advance|availability|available|discount|extras?|photoboo?th|photo booth|dslr|ipad|magnet|keychain|tote|vr)\b|ಎಷ್ಟು|ಬೆಲೆ|कितना|कीमत/i.test(text);
VISRIVA_FILE_0
cat > "$WORK/conversation-guard.mjs" <<'VISRIVA_FILE_1'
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
VISRIVA_FILE_1
cat > "$WORK/mode-control.mjs" <<'VISRIVA_FILE_2'
// Register only a hash and an identifying suffix; never send chat text for mode checks.
export const waLabel=phone=>'WhatsApp • '+String(phone).slice(-4);
export const igLabel=id=>'Instagram • '+String(id).slice(0,8).toLowerCase();
export async function syncMode(client,guard,channel,id,label){
  try{
    const r=await client.conversation(channel,id,label,guard.holdAt(channel,id));
    if(!r||!['human','ai'].includes(r.mode))return {allowed:false,online:false,mode:'human'};
    const allowed=guard.applyMode(channel,id,r.mode,r.mode_at)&&r.enabled===true;
    return {allowed,online:true,mode:r.mode,modeAt:Date.parse(r.mode_at||"")||0,channelModeAt:Date.parse(r.channel_mode_at||"")||0};
  }catch{return {allowed:false,online:false,mode:'human'};}
}
VISRIVA_FILE_2
cat > "$WORK/patch-v3.py" <<'VISRIVA_FILE_3'
#!/usr/bin/env python3
"""Update the v2 adapter gate to use the live approved vocabulary, without changing owner/human safety."""
import sys
from pathlib import Path
base=Path(sys.argv[1])
lead,bridge=base/'lead-assistant.mjs',base/'instagram-bridge.mjs'
s,b=lead.read_text(),bridge.read_text()
def once(src,old,new):
    if src.count(old)!=1:raise SystemExit('Unexpected conversation guard version; no files installed: '+old[:85])
    return src.replace(old,new,1)
for content in (s,b):
    if 'VISRIVA_CONVERSATION_GUARD_V2' not in content:raise SystemExit('Conversation guard v2 must be installed first.')
    if 'VISRIVA_LIVE_VOCABULARY_V3' in content:raise SystemExit('Live vocabulary already installed.')
s=once(s,"// VISRIVA_CONVERSATION_GUARD_V2","// VISRIVA_LIVE_VOCABULARY_V3\n// VISRIVA_CONVERSATION_GUARD_V2")
s=once(s,"isAcknowledgment, isCustomerInquiry, shouldUseAnswer","isAcknowledgment, recognizedInquiry, shouldUseAnswer")
s=once(s,"isCustomerInquiry(raw,{context})","(await recognizedInquiry(raw,{context,client:salesClient}))")
s=once(s,"!isCustomerInquiry(raw,{context:salesClient.hasContext('whatsapp',hash)})","!(await recognizedInquiry(raw,{context:salesClient.hasContext('whatsapp',hash),client:salesClient}))")
b=once(b,"// VISRIVA_CONVERSATION_GUARD_V2","// VISRIVA_LIVE_VOCABULARY_V3\n// VISRIVA_CONVERSATION_GUARD_V2")
b=once(b,"isGreeting, isCustomerInquiry, shouldUseAnswer","isGreeting, recognizedInquiry, shouldUseAnswer")
b=once(b,"!isCustomerInquiry(t,{context:salesClient.hasContext('instagram',k)})","!(await recognizedInquiry(t,{context:salesClient.hasContext('instagram',k),client:salesClient}))")
lead.write_text(s);bridge.write_text(b)
VISRIVA_FILE_3
cat > "$WORK/patch-v4.py" <<'VISRIVA_FILE_4'
#!/usr/bin/env python3
"""Patch existing live-vocabulary v3 modules without changing credentials or state."""
import sys
from pathlib import Path
base=Path(sys.argv[1])
lead,bridge=base/'lead-assistant.mjs',base/'instagram-bridge.mjs'
s,b=lead.read_text(),bridge.read_text()
def once(src,old,new):
    if src.count(old)!=1:raise SystemExit('Unexpected adapter version: '+old[:90])
    return src.replace(old,new,1)
for x in (s,b):
    if 'VISRIVA_LIVE_VOCABULARY_V3' not in x or 'VISRIVA_DASHBOARD_MODES_V4' in x:raise SystemExit('Expected unmodified v3 adapter.')
s=once(s,"// VISRIVA_LIVE_VOCABULARY_V3","// VISRIVA_DASHBOARD_MODES_V4\nimport { syncMode, waLabel } from './mode-control.mjs';\n// VISRIVA_LIVE_VOCABULARY_V3")
s=once(s,"return conversationGuard.human('whatsapp',hash)?null:(isOwner?reply:(conversationGuard.allow('whatsapp',hash,reply)?reply:null));","if(isOwner)return reply;\n      const mode=await syncMode(salesClient,conversationGuard,'whatsapp',hash,waLabel(phone));\n      return mode.allowed&&conversationGuard.allow('whatsapp',hash,reply)?reply:null;")
s=once(s,"return 'Human takeover saved. Automated WhatsApp replies to that contact are permanently paused.';","await syncMode(salesClient,conversationGuard,'whatsapp',target,waLabel(human[1]));\n        return 'Human mode saved. Only the admin dashboard can switch this customer back to AI.';")
s=once(s,"    if(conversationGuard.human('whatsapp',hash))return null;\n    if(isHumanRequest(raw)){","    if(isHumanRequest(raw)){")
s=once(s,"      return null; // No automated acknowledgment or future follow-up.","      await syncMode(salesClient,conversationGuard,'whatsapp',hash,waLabel(phone));\n      return null; // No automated acknowledgment or future follow-up.")
s=once(s,"    if(isAcknowledgment(raw)&&!fs.existsSync(session))return null;","    const mode=await syncMode(salesClient,conversationGuard,'whatsapp',hash,waLabel(phone));\n    if(!mode.allowed){pendingDetails.delete(hash);remove(session);salesClient.forget('whatsapp',hash);return null;}\n    if(isAcknowledgment(raw)&&!fs.existsSync(session))return null;")
s=once(s,"    return conversationGuard.allow('whatsapp',hash,reply)?reply:null;","    const finalMode=await syncMode(salesClient,conversationGuard,'whatsapp',hash,waLabel(phone));\n    return finalMode.allowed&&conversationGuard.allow('whatsapp',hash,reply)?reply:null;")
b=once(b,"// VISRIVA_LIVE_VOCABULARY_V3","// VISRIVA_DASHBOARD_MODES_V4\nimport { syncMode, igLabel } from './mode-control.mjs';\n// VISRIVA_LIVE_VOCABULARY_V3")
b=once(b,"async function pending(c,observe=false)","async function pending(c,observe=false,st=null)")
b=once(b,"      for(const m of rows){","      for(const m of [...rows].reverse()){")
b=once(b,"        if(incoming(m)&&isHumanRequest(m.content.text))conversationGuard.hold('instagram',k);","""        const at=Date.parse(m.timestamp||m.created_at);
        if(incoming(m)&&isHumanRequest(m.content.text))conversationGuard.hold('instagram',k,at);
        if(st&&incoming(m)&&(isOptOut(m.content.text)||/^cancel[.! ]*$/i.test(m.content.text.trim())||/^start[.! ]*$/i.test(m.content.text.trim()))){
          st.controlAt??={};
          if(at>(st.controlAt[k]||0)){
            st.controlAt[k]=at;
            if(/^start[.! ]*$/i.test(m.content.text.trim()))delete st.stopped[k];else st.stopped[k]=true;
          }
        }""")
b=once(b,"if(!incoming(m)&&!m.sender_address&&since!==null&&Date.parse(m.timestamp||m.created_at)>=since&&!conversationGuard.wasAutoSent('instagram',k,m.content.text))conversationGuard.hold('instagram',k);","if(!incoming(m)&&!m.sender_address&&!conversationGuard.wasAutoSent('instagram',k,m.content.text))conversationGuard.hold('instagram',k,at);")
b=once(b,"      if(status.instagram!=='auto'){since=null;return;}\n      if(since===null){since=now();console.log('[SALES] Instagram automation armed for new messages');return;}","      if(status.instagram!=='auto')since=null;\n      else if(since===null){since=now();console.log('[SALES] Instagram automation armed for new messages');}")
b=once(b,"      const rows=(await pending(c,true)).filter(m=>uuid.test(m.id)&&Date.parse(m.timestamp||m.created_at)>=since&&age(m,now())<300000);","      const rows=(await pending(c,true,st)).filter(m=>uuid.test(m.id));\n      saveState(st);")
b=once(b,"        if(st.seen[m.id]||held.has(m.id))continue;\n        const k=contactHash(m.conversation_id);\n        const t=m.content.text.trim();\n        if(isHumanRequest(t)){conversationGuard.hold('instagram',k);salesClient.forget('instagram',k);}\n        if(conversationGuard.human('instagram',k)){st.seen[m.id]=now();saveState(st);continue;}","""        const k=contactHash(m.conversation_id);
        const t=m.content.text.trim();
        if(isHumanRequest(t)){conversationGuard.hold('instagram',k,Date.parse(m.timestamp||m.created_at));salesClient.forget('instagram',k);}
        if(st.seen[m.id]||held.has(m.id))continue;
        const mode=await syncMode(salesClient,conversationGuard,'instagram',k,igLabel(m.conversation_id));
        if(!mode.allowed||since===null||Date.parse(m.timestamp||m.created_at)<Math.max(since,mode.modeAt,mode.channelModeAt)||age(m,now())>=300000){salesClient.forget('instagram',k);if(mode.online){st.seen[m.id]=now();saveState(st);}continue;}""")
# A known STOP must not send, and an explicit START should only clear the customer's independent opt-out.
b=once(b,"        if(answer.kind==='handoff'&&answer.review){conversationGuard.hold('instagram',k);salesClient.forget('instagram',k);}","        if(answer.kind==='handoff'&&answer.review){conversationGuard.hold('instagram',k);salesClient.forget('instagram',k);await syncMode(salesClient,conversationGuard,'instagram',k,igLabel(m.conversation_id));}")
b=once(b,"        if(!await fresh(c,m)||(await salesClient.status()).instagram!=='auto'||held.has(m.id))continue;","        if(!await fresh(c,m)||held.has(m.id))continue;\n        const finalMode=await syncMode(salesClient,conversationGuard,'instagram',k,igLabel(m.conversation_id));\n        if(!finalMode.allowed||Date.parse(m.timestamp||m.created_at)<Math.max(finalMode.modeAt,finalMode.channelModeAt)){if(finalMode.online){st.seen[m.id]=now();saveState(st);}continue;}")
# Owner/manual actions continue even with global automation off, register their hold.
b=once(b,"        return {handled:true,reply:'Human takeover saved. This Instagram conversation will no longer receive automatic replies.'};","        await syncMode(salesClient,conversationGuard,'instagram',contactHash(m.conversation_id),igLabel(m.conversation_id));\n        return {handled:true,reply:'Human mode saved. Only the admin dashboard can switch this conversation to AI.'};")
b=once(b,"      held.set(m.id,now());\n      try {","      await syncMode(salesClient,conversationGuard,'instagram',contactHash(m.conversation_id),igLabel(m.conversation_id));\n      held.set(m.id,now());\n      try {")
b=once(b,'for(const m of rows.slice(0,6)){','for(const m of rows.filter(x=>!st.seen[x.id]&&!held.has(x.id)).slice(0,12)){')
lead.write_text(s);bridge.write_text(b)
VISRIVA_FILE_4
if ! grep -q VISRIVA_LIVE_VOCABULARY_V3 "$WORK/lead-assistant.mjs"; then
  python3 "$WORK/patch-v3.py" "$WORK"
fi
python3 "$WORK/patch-v4.py" "$WORK"
for f in "${FILES[@]}" mode-control.mjs; do node --check "$WORK/$f"; done
node --input-type=module - "$WORK" "$BOT" <<'CHECK'
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [work,bot]=process.argv.slice(2);
const {createSalesClient}=await import(pathToFileURL(path.join(work,'sales-client.mjs')));
const client=createSalesClient({keyFile:path.join(bot,'.lead-key')});
const status=await client.status();
if(status.conversation_modes!==true)throw Error('Dashboard mode service not ready.');
const a=await client.answer('whatsapp','installer-test','hello visriva',{record:false,remember:false,draft:true});
if(!a.enabled||a.kind!=='greeting'||!a.text)throw Error('Greeting check failed.');
console.log('Dashboard mode service and greeting verified. No customer message sent.');
CHECK
for f in "${FILES[@]}"; do cmp -s "$BOT/$f" "$BACKUP/$f" || { echo "Bot modules changed during preparation; unchanged."; exit 1; }; done
changed=1
for f in "${FILES[@]}" mode-control.mjs; do install -m 600 "$WORK/$f" "$BOT/$f"; done
changed=0
echo "Dashboard modes prepared. Existing holds and opt-outs preserved."
echo "Backup: $BACKUP"
echo "Activate: pm2 restart wa-bot && pm2 list"
echo "Rollback: copy the four backed-up modules into $BOT, remove $BOT/mode-control.mjs, and restart wa-bot."
