#!/usr/bin/env bash
# Prepare v1 or v2 from the installed OpenBSP bridge. No production restart until checks pass.
set -euo pipefail
umask 077
BOT="$HOME/wa-bot"
BACKUPS="$HOME/bot-backups"
cd "$BOT"
test -s .lead-key && test -f lead-assistant.mjs && test -f instagram-bridge.mjs && test -s "$HOME/.config/openbsp/bridge.json"
for marker in VISRIVA_WHATSAPP_STUDIO_V3 VISRIVA_ROLLING_LIMIT_V1 VISRIVA_OPENBSP_BRIDGE_V1 timingSafeEqual; do
  grep -Fq "$marker" index.mjs || { echo "Existing signed bot integration not verified; unchanged."; exit 1; }
done
if grep -q VISRIVA_CONVERSATION_GUARD_V2 lead-assistant.mjs && grep -q VISRIVA_CONVERSATION_GUARD_V2 instagram-bridge.mjs && test -f conversation-guard.mjs; then
  echo "Conversation guard already installed. For live vocabulary, use upgrade-service-recognition.sh. No files changed."; exit 0
fi
mkdir -p "$BACKUPS"; chmod 700 "$BACKUPS"
WORK=$(mktemp -d "$BOT/.sales-guard-install.XXXXXX")
BACKUP=$(mktemp -d "$BACKUPS/sales-guard-$(date +%Y%m%d-%H%M%S).XXXXXX")
changed=0
cleanup(){
  rc=$?
  if [[ "$changed" = 1 ]]; then
    echo "Installation interrupted; restoring prior files."
    for f in lead-assistant.mjs instagram-bridge.mjs sales-client.mjs conversation-guard.mjs; do
      if [[ -f "$BACKUP/$f" ]]; then cp -p "$BACKUP/$f" "$BOT/$f"; else rm -f "$BOT/$f"; fi
    done
  fi
  rm -rf -- "$WORK"
  return "$rc"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
for f in lead-assistant.mjs instagram-bridge.mjs sales-client.mjs conversation-guard.mjs; do
  if [[ -f "$BOT/$f" ]]; then cp -p "$BOT/$f" "$BACKUP/$f"; cp -p "$BOT/$f" "$WORK/$f"; fi
done
cp -p language.mjs whatsapp-defaults.json "$WORK/"
cat > "$WORK/sales-client.mjs" <<'SALESCONNECTION'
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
    const response=await call({channel,text:String(text).slice(0,1500),context:contexts.get(k)?.context||null,record,auto,draft});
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
  return {status:()=>call(),answer,matchesVocabulary,hasContext:(channel,id)=>{const c=contexts.get(channel+':'+id);return !!c&&now()-c.when<3600000&&(!!c.context?.ids?.length||!!c.context?.special||c.context?.engaged===true);},forget:(channel,id)=>contexts.delete(channel+':'+id)};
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

SALESCONNECTION
cat > "$WORK/conversation-guard.mjs" <<'SALESGUARD'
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
export const isGreeting=s=>/^(?:hi+|hello|hey|namaste|namaskara|namaskar|ನಮಸ್ಕಾರ|नमस्ते|good morning|good afternoon|good evening)(?: there| team)?[!. ]*$/iu.test(norm(s));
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
 function hold(channel,id){const f=file(channel,id,'human');if(!fs.existsSync(f))atomic(f,{lockedAt:now()});}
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
 return {authorized,human,hold,allow,recent,wasAutoSent,ownerInput};
}
export const guard=createConversationGuard();

SALESGUARD
cat > "$WORK/patch-v1.py" <<'SALESPATCHONE'
#!/usr/bin/env python3
"""Patch the installed lead and OpenBSP adapters, retaining existing consent, safety and admin commands."""
import sys
from pathlib import Path
base=Path(sys.argv[1])
lead=base/'lead-assistant.mjs'
bridge=base/'instagram-bridge.mjs'
s=lead.read_text()
b=bridge.read_text()
def once(src,anchor,replacement):
    if src.count(anchor)!=1: raise SystemExit('Unexpected bot version; not installed: '+anchor[:90])
    return src.replace(anchor,replacement,1)
s=once(s,"import fs from 'node:fs';","import fs from 'node:fs';\nimport { salesClient, smartQuestion } from './sales-client.mjs';")
# Preserve the consent gate for leads, remove the unsolicited website quote redirect.
s=once(s,'Instant estimate: ${BOOKING}\\n\\n','')
s=once(s,"No booking or payment is confirmed yet. Instant estimate: '+BOOKING","No booking or payment is confirmed yet.'")
s=once(s,"      pendingDetails.delete(hash);remove(file);if(stopped)","      salesClient.forget('whatsapp',hash);pendingDetails.delete(hash);remove(file);if(stopped)")
s=once(s,"    await refresh();",'''    // Existing consent and opt-out logic runs first. Informational answers never create a CRM lead.
    const control=/^(?:start|stop|yes|y|agree|okay|ok|sure|i agree|yes please|no|cancel|restart|menu|human|retry|skip|tbd|book now|submit enquiry)[.! ]*$/i.test(t);
    const native=/^wa:/.test(t);
    const quoteMenu=t==='wa:menu:quote';
    const greeting=/^(hi|hello|hey|hii+|namaste|namaskara)[!. ]*$/i.test(t);
    const asking=/[?？]|\\b(?:price|cost|rate|quote|estimate|how much|kitna|kitne|eshtu|payment|gst|tax|transport|refund|advance|availability|available|discount|extras?)\\b|ಎಷ್ಟು|ಬೆಲೆ|कितना|कीमत/i.test(raw);
    const smartEligible=quoteMenu||(!control&&!native&&(!s||(s.step==='consent'&&(smartQuestion(raw)||greeting))||asking));
    if(smartEligible){
      try{
        const a=await salesClient.answer('whatsapp',hash,quoteMenu?'price estimate':raw);
        if(a.enabled&&typeof a.text==='string'){
          if(a.kind==='quote'&&!s){
            const prev=pendingDetails.get(hash);
            if(pendingDetails.size>=200&&!prev)pendingDetails.delete(pendingDetails.keys().next().value);
            const details={...(prev&&Date.now()-prev.when<300000?prev.details:{}),...extract(raw)};
            if(a.context?.guests)details.guests=a.context.guests;
            pendingDetails.set(hash,{when:Date.now(),details});
          }
          return a.text+(a.kind==='quote'?'\\n\\nIf you want our team to create a booking enquiry, reply BOOK NOW.':'');
        }
      }catch{
        console.error('[SALES] Live answer unavailable');
        if(quoteMenu||smartQuestion(raw)||!s)return 'I can help with an estimate, but the live rates are temporarily unavailable. Please try again shortly or contact '+EMAIL+'.';
      }
    }
    if(t==='book now'||t==='submit enquiry'){
      if(pendingDetails.size>=200)pendingDetails.delete(pendingDetails.keys().next().value);
      const prev=pendingDetails.get(hash);
      pendingDetails.set(hash,{when:Date.now(),details:prev&&Date.now()-prev.when<300000?prev.details:{}});
      save(file,{step:'consent'});return CONSENT;
    }
    await refresh();''')
# For draft and auto IG, use the same live answer source. No direct changes to webhook.
b=once(b,"import fs from 'node:fs';","import fs from 'node:fs';\nimport { salesClient } from './sales-client.mjs';\nimport crypto from 'node:crypto';")
b=once(b,"  return async function handle(sender,input){",'''  // Only new direct messages after activation, with persistent deduplication and an independent cap.
  const statePath=path.join(configDir,'sales-automation.json');
  let polling=false, since=null;
  const state=()=>{
    try{const v=JSON.parse(fs.readFileSync(statePath,'utf8'));if(!v||typeof v.seen!=='object'||!Array.isArray(v.sent)||typeof v.stopped!=='object')throw Error('Invalid state');return v;}
    catch(e){if(e.code==='ENOENT')return {seen:{},sent:[],stopped:{}};throw e;}
  };
  const saveState=v=>{const tmp=statePath+'.tmp';fs.writeFileSync(tmp,JSON.stringify(v),{mode:0o600});fs.renameSync(tmp,statePath);};
  const contactHash=id=>crypto.createHash('sha256').update(id).digest('hex');
  async function poll(){
    if(polling)return;polling=true;
    try{
      const status=await salesClient.status();
      if(status.instagram!=='auto'){since=null;return;}
      if(since===null){since=now();console.log('[SALES] Instagram automation armed for new messages');return;}
      const c=config(), st=state();
      for(const [id,t] of held)if(now()-t>120000)held.delete(id);
      st.sent=st.sent.filter(x=>x>now()-86400000);
      for(const [id,t] of Object.entries(st.seen))if(t<now()-86400000)delete st.seen[id];
      const rows=(await pending(c)).filter(m=>uuid.test(m.id)&&Date.parse(m.timestamp||m.created_at)>=since&&age(m,now())<300000);
      for(const m of rows.slice(0,6)){
        if(st.seen[m.id]||held.has(m.id))continue;
        const k=contactHash(m.conversation_id);
        const t=m.content.text.trim();
        if(/^(stop|unsubscribe|cancel|opt[ -]?out|do not contact me|stop messages|stop messaging me)[.! ]*$/i.test(t)){
          st.stopped[k]=true;st.seen[m.id]=now();salesClient.forget('instagram',k);saveState(st);continue;
        }
        if(st.stopped[k]){
          if(!/^start[.! ]*$/i.test(t)){st.seen[m.id]=now();saveState(st);continue;}
          delete st.stopped[k];st.seen[m.id]=now();saveState(st);continue;
        }
        if(st.sent.length>=100||st.sent.filter(x=>x>now()-60000).length>=10)break;
        if(!await fresh(c,m))continue;
        const answer=await salesClient.answer('instagram',k,t,{auto:true,record:true});
        if(!answer.enabled){since=null;break;}
        if(answer.review||!answer.text||answer.text.length>1000){st.seen[m.id]=now();saveState(st);continue;}
        // Recheck the latest row and live enable flag immediately before sending.
        if(!await fresh(c,m)||(await salesClient.status()).instagram!=='auto'||held.has(m.id))continue;
        held.set(m.id,now());st.seen[m.id]=now();st.sent.push(now());saveState(st);
        try{await run(['reply',m.conversation_id,answer.text]);console.log('[SALES] Instagram reply queued');}
        catch{console.error('[SALES] Instagram delivery uncertain; not retrying automatically');}
      }
    }catch{console.error('[SALES] Instagram poll unavailable; no reply sent for failed request');}
    finally{polling=false;}
  }
  // Tests inject a fake CLI; don't start background work in that case.
  if(execute===exec){const timer=setInterval(()=>void poll(),20000);timer.unref();void poll();}
  return async function handle(sender,input){''')
b=once(b,"if(match[1].toLowerCase()==='draft')return {handled:true,reply:'DRAFT ONLY — nothing sent.\\n\\n'+draft(m)+'\\n\\nTo send your own reviewed text: IG REPLY '+match[2]+' <message>'};",'''if(match[1].toLowerCase()==='draft'){
        const a=await salesClient.answer('instagram',contactHash(m.conversation_id),m.content.text,{record:false,remember:false});
        const reply=a.enabled?a.text:draft(m);
        return {handled:true,reply:'DRAFT ONLY — nothing sent.\\n\\n'+reply+'\\n\\nTo send your own reviewed text: IG REPLY '+match[2]+' <message>'};
      }''')
b=once(b,"No automatic replies are enabled.","Auto replies depend on your Sales Assistant dashboard settings.")
b=once(b,"if(held.has(m.id)||!await fresh(c,m))","if(held.has(m.id)||!await fresh(c,m)||held.has(m.id))")
lead.write_text(s)
bridge.write_text(b)

SALESPATCHONE
cat > "$WORK/patch-v2.py" <<'SALESPATCHTWO'
#!/usr/bin/env python3
"""Upgrade the installed sales bridge (v1) with owner-only drafts and durable human handoff."""
import sys
from pathlib import Path
base=Path(sys.argv[1])
lead=base/'lead-assistant.mjs'
bridge=base/'instagram-bridge.mjs'
s=lead.read_text()
b=bridge.read_text()
def once(src,anchor,replacement):
    if src.count(anchor)!=1: raise SystemExit('Unexpected bot version; no changes installed: '+anchor[:90])
    return src.replace(anchor,replacement,1)
if 'VISRIVA_CONVERSATION_GUARD_V2' in s or 'VISRIVA_CONVERSATION_GUARD_V2' in b:
    raise SystemExit('Conversation guard already installed.')
s=once(s,"import { salesClient, smartQuestion } from './sales-client.mjs';",'''// VISRIVA_CONVERSATION_GUARD_V2
import { salesClient } from './sales-client.mjs';
import { guard as defaultGuard, digest, isHumanRequest, isOptOut, isGreeting, isAcknowledgment, isCustomerInquiry, shouldUseAnswer } from './conversation-guard.mjs';''')
s=once(s,"submit,optout,settingsLoader}={})","submit,optout,settingsLoader,conversationGuard=defaultGuard}={})")
s=once(s,"  return async function getLeadReply(sender,input,fallback){","  async function customerReply(sender,input){")
s=once(s,"if(!/^[1-9]\\d{6,14}$/.test(phone))return fallback(input);","if(!/^[1-9]\\d{6,14}$/.test(phone))return null;")
a=s.index('    // Existing consent and opt-out logic runs first.')
z=s.index("    if(t==='book now'||t==='submit enquiry'){",a)
s=s[:a]+'''    // Only real enquiries are eligible; no fallbacks to legacy reservation links.
    const menuPrompts={'wa:menu:quote':'price estimate','wa:menu:stations':'What services do you offer?','wa:menu:availability':'Is my event date available?','wa:menu:photos':'How can I get my event photos?','wa:menu:review':'Where can I leave a review?'};
    const prompt=menuPrompts[t]||raw;
    const control=/^(?:start|stop|yes|y|agree|okay|ok|sure|i agree|yes please|no|cancel|restart|menu|human|retry|skip|tbd|book now|submit enquiry)[.! ]*$/i.test(t);
    const native=/^wa:/.test(t);
    const asking=/[?？]|\\b(?:price|cost|rate|quote|estimate|how much|kitna|kitne|eshtu|payment|gst|tax|transport|refund|advance|availability|available|discount|extras?)\\b|ಎಷ್ಟು|ಬೆಲೆ|कितना|कीमत/i.test(raw);
    const context=salesClient.hasContext('whatsapp',hash);
    const smartEligible=!!menuPrompts[t]||(!control&&!native&&isCustomerInquiry(raw,{context})&&(!s||s.step==='consent'||asking));
    if(smartEligible){
      if(isGreeting(raw)&&conversationGuard.recent('whatsapp',hash))return null;
      try{
        const a=await salesClient.answer('whatsapp',hash,prompt);
        if(a.enabled&&a.kind==='handoff'&&a.review){conversationGuard.hold('whatsapp',hash);pendingDetails.delete(hash);remove(file);salesClient.forget('whatsapp',hash);return null;}
        if(!shouldUseAnswer(a))return null;
        if(a.kind==='quote'&&!s){
          const prev=pendingDetails.get(hash);
          if(pendingDetails.size>=200&&!prev)pendingDetails.delete(pendingDetails.keys().next().value);
          const details={...(prev&&Date.now()-prev.when<300000?prev.details:{}),...extract(raw)};
          if(a.context?.guests)details.guests=a.context.guests;
          pendingDetails.set(hash,{when:Date.now(),details});
        }
        return a.text+(a.kind==='quote'?'\\n\\nIf you would like us to prepare a booking enquiry, reply BOOK NOW.':'');
      }catch{
        console.error('[SALES] Live answer unavailable; no message sent');
        return null;
      }
    }
''' + s[z:]
s=once(s,"    if(t==='human'||t==='wa:menu:human'){pendingDetails.delete(hash);remove(file);return cfg.menu.find(m=>m.id==='human')?.reply||('Please contact '+EMAIL);}","    if(isHumanRequest(t))return null;")
a=s.index("    if(!s){\n      const action=menuAction")
z=s.index("    function next(){",a)
s=s[:a]+"    if(!s)return null;\n"+s[z:]
s=once(s,"return 'Please reply YES to agree to share your event details, or CANCEL. Privacy: '+PRIVACY;","return null;")
s=once(s,"if(!['yes','retry'].includes(t))return summary(s);","if(!['yes','retry'].includes(t))return null;")
# An authorized team message is not a customer lead. Use short-lived owner message memory, only draft on request.
s=s.rstrip()+"\n"
end="  };\n}\n"
if not s.endswith(end): raise SystemExit('Unexpected lead handler end')
s=s[:-len(end)]+'''  }
  return async function getLeadReply(sender,input){
    const phone=String(sender), raw=String(input||'').trim();
    if(!/^[1-9]\\d{6,14}$/.test(phone)||!raw)return null;
    const hash=digest(phone), session=path.join(dir,hash+'.json'), stop=path.join(safety,hash+'.stop');
    const isOwner=conversationGuard.authorized(phone);
    // Preserve STOP/CRM opt-out even on a human-held conversation, without sending to a held customer.
    if(isOptOut(raw)){
      const reply=await customerReply(sender,raw);
      return conversationGuard.human('whatsapp',hash)?null:(isOwner?reply:(conversationGuard.allow('whatsapp',hash,reply)?reply:null));
    }
    if(isOwner){
      // Discard obsolete, mistakenly opened customer booking sessions for the reviewers.
      pendingDetails.delete(hash);remove(session);salesClient.forget('whatsapp',hash);
      if(fs.existsSync(stop))return null;
      const human=raw.match(/^human\\s+wa(?:tsapp)?\\s+\\+?([1-9]\\d{6,14})$/i);
      if(human){
        const target=digest(human[1]);conversationGuard.hold('whatsapp',target);
        pendingDetails.delete(target);remove(path.join(dir,target+'.json'));salesClient.forget('whatsapp',target);
        return 'Human takeover saved. Automated WhatsApp replies to that contact are permanently paused.';
      }
      const action=conversationGuard.ownerInput(phone,raw);
      if(action.kind!=='draft')return null;
      if(!reserve(path.join(safety,hash+'.rate')))return null;
      if(!action.message)return 'Paste the customer’s message after “What to reply:” and I can prepare a draft.';
      try{
        const a=await salesClient.answer('whatsapp',hash,action.message,{record:false,remember:false,draft:true});
        if(!a.enabled||!a.text)return 'I couldn’t prepare a reliable draft. Nothing was sent to the customer.';
        if(a.kind==='handoff')return 'Needs human review — I do not have an approved answer for this question. Nothing was sent to the customer.';
        return 'DRAFT ONLY — nothing sent to the customer.\\n\\n'+a.text;
      }catch{return 'The live knowledge source is unavailable. Nothing was sent to the customer.';}
    }
    if(conversationGuard.human('whatsapp',hash))return null;
    if(isHumanRequest(raw)){
      conversationGuard.hold('whatsapp',hash);pendingDetails.delete(hash);remove(session);salesClient.forget('whatsapp',hash);
      return null; // No automated acknowledgment or future follow-up.
    }
    if(isAcknowledgment(raw)&&!fs.existsSync(session))return null;
    // Completely unrelated texts are not analysed or forwarded to the knowledge API.
    const active=load(session);
    const explicitControl=/^(?:start|stop|cancel|restart|menu|book now|submit enquiry|retry)[.! ]*$/i.test(raw)||/^wa:/.test(raw);
    if(!active&&!explicitControl&&!isCustomerInquiry(raw,{context:salesClient.hasContext('whatsapp',hash)}))return null;
    const reply=await customerReply(sender,raw);
    // A concurrent human request also wins over an earlier in-flight quote.
    return conversationGuard.allow('whatsapp',hash,reply)?reply:null;
  };
}
'''
# Instagram: use the same guard for all automatic sends; explicit human/manual replies stay owner controlled.
b=once(b,"import { salesClient } from './sales-client.mjs';",'''// VISRIVA_CONVERSATION_GUARD_V2
import { salesClient } from './sales-client.mjs';
import { guard, isHumanRequest, isOptOut, isGreeting, isCustomerInquiry, shouldUseAnswer } from './conversation-guard.mjs';''')
b=once(b,"execute=exec, now=()=>Date.now()}={}) {","execute=exec, now=()=>Date.now(), conversationGuard=guard}={}) {")
b=once(b,"  async function pending(c) {","  async function pending(c,observe=false) {")
b=once(b,"    return pending.filter(m=>allowed.has(m.conversation_id));",'''    if(observe){
      // Check all recent rows for these verified direct conversations, not just the newest
      // message: a human request followed immediately by another text must not be missed.
      for(const m of rows){
        if(m.service!=='instagram'||String(m.organization_address)!==c.account||!allowed.has(m.conversation_id)||!isText(m)||age(m,now())<0||age(m,now())>=86100000)continue;
        const k=contactHash(m.conversation_id);
        if(incoming(m)&&isHumanRequest(m.content.text))conversationGuard.hold('instagram',k);
        // Outbound messages after arming that we did not record as an automatic send
        // are treated conservatively as human takeover.
        if(!incoming(m)&&!m.sender_address&&since!==null&&Date.parse(m.timestamp||m.created_at)>=since&&!conversationGuard.wasAutoSent('instagram',k,m.content.text))conversationGuard.hold('instagram',k);
      }
    }
    return pending.filter(m=>allowed.has(m.conversation_id));''')
b=once(b,"const rows=(await pending(c)).filter","const rows=(await pending(c,true)).filter")
b=once(b,"        if(/^(stop|unsubscribe|cancel|opt[ -]?out|do not contact me|stop messages|stop messaging me)[.! ]*$/i.test(t)){",'''        if(isHumanRequest(t)){conversationGuard.hold('instagram',k);salesClient.forget('instagram',k);}
        if(conversationGuard.human('instagram',k)){st.seen[m.id]=now();saveState(st);continue;}
        if(isOptOut(t)||/^cancel[.! ]*$/i.test(t)){''')
b=once(b,"        if(!await fresh(c,m))continue;",'''        if(!isCustomerInquiry(t,{context:salesClient.hasContext('instagram',k)})||(isGreeting(t)&&conversationGuard.recent('instagram',k))){st.seen[m.id]=now();saveState(st);continue;}
        if(!await fresh(c,m))continue;''')
b=once(b,"        if(answer.review||!answer.text||answer.text.length>1000)", """        if(answer.kind==='handoff'&&answer.review){conversationGuard.hold('instagram',k);salesClient.forget('instagram',k);}
        if(!shouldUseAnswer(answer)||answer.text.length>1000)""")
b=once(b,"        held.set(m.id,now());st.seen[m.id]=now();st.sent.push(now());saveState(st);",'''        if(!conversationGuard.allow('instagram',k,answer.text)){st.seen[m.id]=now();saveState(st);continue;}
        held.set(m.id,now());st.seen[m.id]=now();st.sent.push(now());saveState(st);''')
b=once(b,"Use IG DRAFT <ID> or IG REPLY <ID> <your message>.","Use IG DRAFT <ID>, IG REPLY <ID> <your message> or IG HUMAN <ID>.")
b=once(b,"(draft|reply)\\s+([0-9a-f]{8})","(draft|reply|human)\\s+([0-9a-f]{8})")
b=once(b,"IG REPLY <ID> <your message>\\nAuto replies","IG REPLY <ID> <your message>\\nIG HUMAN <ID>\\nAuto replies")
b=once(b,"      const m=ids[0];","""      const m=ids[0];
      if(match[1].toLowerCase()==='human'){
        conversationGuard.hold('instagram',contactHash(m.conversation_id));salesClient.forget('instagram',contactHash(m.conversation_id));
        return {handled:true,reply:'Human takeover saved. This Instagram conversation will no longer receive automatic replies.'};
      }""")
b=once(b,"{record:false,remember:false});","{record:false,remember:false,draft:true});")
b=once(b,"      held.set(m.id,now());\n      try {","""      // Explicit manual reply is a human takeover; future automatic sends are blocked.
      conversationGuard.hold('instagram',contactHash(m.conversation_id));salesClient.forget('instagram',contactHash(m.conversation_id));
      held.set(m.id,now());
      try {""")
b=once(b,"  return async function handle(sender,input){","  const handle=async function handle(sender,input){")
b=once(b,"  };\n}\nexport const handleInstagramCommand=createInstagramBridge();","  };\n  handle.pollOnce=poll;\n  return handle;\n}\nexport const handleInstagramCommand=createInstagramBridge();")
lead.write_text(s)
bridge.write_text(b)

SALESPATCHTWO

cat > "$WORK/patch-v3.py" <<'SALESPATCHTHREE'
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

SALESPATCHTHREE
if grep -q "sales-client.mjs" "$WORK/lead-assistant.mjs" && grep -q "sales-client.mjs" "$WORK/instagram-bridge.mjs"; then
  echo "Existing shared assistant detected; upgrading its conversation controls."
elif ! grep -q "sales-client.mjs" "$WORK/lead-assistant.mjs" && ! grep -q "sales-client.mjs" "$WORK/instagram-bridge.mjs"; then
  python3 "$WORK/patch-v1.py" "$WORK"
else
  echo "Mixed bot versions detected; unchanged."; exit 1
fi
python3 "$WORK/patch-v2.py" "$WORK"
python3 "$WORK/patch-v3.py" "$WORK"
for f in sales-client.mjs conversation-guard.mjs lead-assistant.mjs instagram-bridge.mjs; do node --check "$WORK/$f"; done
node --input-type=module - "$WORK" "$BOT" <<'CHECK'
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
const [work,bot]=process.argv.slice(2);
const {createSalesClient}=await import(pathToFileURL(path.join(work,'sales-client.mjs')));
const {createConversationGuard}=await import(pathToFileURL(path.join(work,'conversation-guard.mjs')));
const bridgeFile=path.join(os.homedir(),'.config/openbsp/bridge.json');
const bridge=JSON.parse(fs.readFileSync(bridgeFile,'utf8'));
const guard=createConversationGuard({dir:path.join(work,'guard-check'),bridgeFile,contentFile:path.join(bot,'.content-studio/config.json')});
if(!guard.authorized(bridge.owner))throw Error('Private owner allowlist could not be verified');
const client=createSalesClient({keyFile:path.join(bot,'.lead-key')});
const status=await client.status();
const draft=await client.answer('whatsapp','installer-test','DSLR photo booth price',{record:false,remember:false,draft:true});
if(!draft.enabled||!draft.text)throw Error('Private draft endpoint unavailable');
console.log('Private owner list and draft API verified. No customer message sent.');
console.log('Customer automation: WhatsApp '+(status.whatsapp?'enabled':'paused')+'; Instagram '+status.instagram);
CHECK
# Ensure no other installer changed the originals while the checks ran.
for f in lead-assistant.mjs instagram-bridge.mjs sales-client.mjs conversation-guard.mjs; do
  if [[ -f "$BACKUP/$f" ]]; then cmp -s "$BOT/$f" "$BACKUP/$f" || { echo "Bot changed during preparation; unchanged."; exit 1; }
  else [[ ! -e "$BOT/$f" ]] || { echo "Bot changed during preparation; unchanged."; exit 1; }; fi
done
changed=1
for f in sales-client.mjs conversation-guard.mjs lead-assistant.mjs instagram-bridge.mjs; do install -m 600 "$WORK/$f" "$BOT/$f"; done
changed=0
echo "Conversation guard prepared: no repeated links, owner-only drafts, permanent human takeover."
echo "Backup: $BACKUP"
echo "Activate: pm2 restart wa-bot && pm2 list"
echo "Existing human holds and private state are preserved."
