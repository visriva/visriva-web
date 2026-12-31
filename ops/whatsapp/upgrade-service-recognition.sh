#!/usr/bin/env bash
# Install only the live-vocabulary adapter update on an existing v2 guard.
set -euo pipefail
umask 077
BOT="$HOME/wa-bot"
cd "$BOT"
test -s .lead-key && test -f lead-assistant.mjs && test -f instagram-bridge.mjs && test -f sales-client.mjs && test -f conversation-guard.mjs
for marker in VISRIVA_WHATSAPP_STUDIO_V3 VISRIVA_ROLLING_LIMIT_V1 VISRIVA_OPENBSP_BRIDGE_V1 timingSafeEqual; do
  grep -Fq "$marker" index.mjs || { echo "Existing signed bot integration not verified; unchanged."; exit 1; }
done
if grep -q VISRIVA_LIVE_VOCABULARY_V3 lead-assistant.mjs && grep -q VISRIVA_LIVE_VOCABULARY_V3 instagram-bridge.mjs; then
  echo "Live service vocabulary already installed.";exit 0
fi
grep -q VISRIVA_CONVERSATION_GUARD_V2 lead-assistant.mjs && grep -q VISRIVA_CONVERSATION_GUARD_V2 instagram-bridge.mjs
mkdir -p "$HOME/bot-backups"; chmod 700 "$HOME/bot-backups"
BACKUP=$(mktemp -d "$HOME/bot-backups/service-recognition-$(date +%Y%m%d-%H%M%S).XXXXXX")
WORK=$(mktemp -d "$BOT/.service-recognition.XXXXXX")
FILES=(lead-assistant.mjs instagram-bridge.mjs sales-client.mjs conversation-guard.mjs)
changed=0
cleanup(){
 rc=$?
 if [[ "$changed" = 1 ]]; then
   for f in "${FILES[@]}"; do cp -p "$BACKUP/$f" "$BOT/$f"; done
   echo "Installation interrupted. Original modules restored."
 fi
 rm -rf -- "$WORK"
 return "$rc"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
for f in "${FILES[@]}"; do cp -p "$f" "$BACKUP/$f"; cp -p "$f" "$WORK/$f"; done
cat > "$WORK/sales-client.mjs" <<'LIVECLIENT'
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

LIVECLIENT
cat > "$WORK/conversation-guard.mjs" <<'LIVEGUARD'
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

LIVEGUARD
cat > "$WORK/patch.py" <<'LIVEPATCH'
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

LIVEPATCH

python3 "$WORK/patch.py" "$WORK"
for f in "${FILES[@]}"; do node --check "$WORK/$f"; done
node --input-type=module - "$WORK" "$BOT" <<'CHECK'
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [work,bot]=process.argv.slice(2);
const {createSalesClient}=await import(pathToFileURL(path.join(work,'sales-client.mjs')));
const client=createSalesClient({keyFile:path.join(bot,'.lead-key')});
const status=await client.status();
if(!await client.matchesVocabulary('keychain station'))throw Error('Live vocabulary check failed');
const a=await client.answer('whatsapp','installer-test','dotback printing',{record:false,remember:false,draft:true});
if(!a.enabled||a.kind!=='quote'||!a.text)throw Error('Service recognition check failed');
console.log('Live catalogue vocabulary and service draft verified. No customer message sent.');
console.log('WhatsApp: '+(status.whatsapp?'enabled':'paused')+'; Instagram: '+status.instagram);
CHECK
for f in "${FILES[@]}"; do cmp -s "$BOT/$f" "$BACKUP/$f" || { echo "Bot modules changed during preparation; unchanged."; exit 1; }; done
changed=1
for f in "${FILES[@]}"; do install -m 600 "$WORK/$f" "$BOT/$f"; done
changed=0
echo "Live service recognition prepared. Existing human holds, duplicate protection and owner permissions preserved."
echo "Backup: $BACKUP"
echo "Activate: pm2 restart wa-bot && pm2 list"
