#!/usr/bin/env bash
# Prepare upgrade without touching production PM2 until verified.
set -euo pipefail
umask 077
BOT="$HOME/wa-bot"
BACKUPS="$HOME/bot-backups"
cd "$BOT"
test -s .lead-key && test -f lead-assistant.mjs && test -f instagram-bridge.mjs && test -s "$HOME/.config/openbsp/bridge.json"
if test -e sales-client.mjs || grep -q 'sales-client.mjs' lead-assistant.mjs || grep -q 'sales-client.mjs' instagram-bridge.mjs; then
  echo "Sales assistant already installed or partially installed. No files changed."; exit 1
fi
mkdir -p "$BACKUPS"; chmod 700 "$BACKUPS"
WORK=$(mktemp -d "$BOT/.sales-install.XXXXXX")
trap 'rm -rf -- "$WORK"' EXIT
cp -p lead-assistant.mjs instagram-bridge.mjs language.mjs whatsapp-defaults.json "$WORK/"
cat > "$WORK/sales-client.mjs" <<'SALESJS'
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const base=path.dirname(fileURLToPath(import.meta.url));
const url='https://xrscmgmfqzknjktxwqqb.supabase.co/functions/v1/visriva-sales-assistant';
export function createSalesClient({keyFile=path.join(base,'.lead-key'),request=fetch,now=()=>Date.now()}={}){
  const contexts=new Map();
  async function call(body){
    const key=fs.readFileSync(keyFile,'utf8').trim();
    if(!/^[a-f0-9]{64}$/.test(key))throw Error('Invalid server key');
    const r=await request(url,{method:body?'POST':'GET',headers:{'x-visriva-lead-key':key,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(6000)});
    if(!r.ok)throw Error('Assistant service unavailable');
    const data=await r.json();if(!data.ok)throw Error('Invalid response');
    return data;
  }
  async function answer(channel,id,text,{record=true,auto=false,remember=true}={}){
    const k=channel+':'+id, old=contexts.get(k);
    if(old&&now()-old.when>3600000)contexts.delete(k);
    const response=await call({channel,text:String(text).slice(0,1500),context:contexts.get(k)?.context||null,record,auto});
    if(response.enabled&&remember&&response.context){
      if(contexts.size>=500&&!contexts.has(k))contexts.delete(contexts.keys().next().value);
      contexts.set(k,{when:now(),context:response.context});
    }
    return response;
  }
  return {status:()=>call(),answer,forget:(channel,id)=>contexts.delete(channel+':'+id)};
}
export const salesClient=createSalesClient();
export const smartQuestion=text=>/[?？]|\b(?:price|pric|cost|rate|quote|estimate|how much|how many|kitna|kitne|eshtu|estu|payment|pay|gst|tax|transport|refund|advance|availability|available|discount|extras?|photoboo?th|photo booth|dslr|ipad|magnet|keychain|tote|vr)\b|ಎಷ್ಟು|ಬೆಲೆ|कितना|कीमत/i.test(text);
SALESJS
cat > "$WORK/patch.py" <<'SALESPY'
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
SALESPY
python3 "$WORK/patch.py" "$WORK"
node --check "$WORK/sales-client.mjs"
node --check "$WORK/lead-assistant.mjs"
node --check "$WORK/instagram-bridge.mjs"
# Authenticated health check. The key stays on the server; do not echo it.
node --input-type=module - "$WORK/sales-client.mjs" "$BOT/.lead-key" <<'CHECK'
import {pathToFileURL} from 'node:url';
const {createSalesClient}=await import(pathToFileURL(process.argv[2]));
const client=createSalesClient({keyFile:process.argv[3]});
const status=await client.status();
console.log('Live assistant API verified. WhatsApp: '+(status.whatsapp?'enabled':'disabled')+'; Instagram: '+status.instagram);
CHECK
BACKUP=$(mktemp -d "$BACKUPS/sales-assistant-$(date +%Y%m%d-%H%M%S).XXXXXX")
cp -p lead-assistant.mjs instagram-bridge.mjs "$BACKUP/"
# Guard against a concurrent edit before changing installed sources.
cmp -s lead-assistant.mjs "$BACKUP/lead-assistant.mjs"
cmp -s instagram-bridge.mjs "$BACKUP/instagram-bridge.mjs"
install -m 600 "$WORK/sales-client.mjs" "$BOT/sales-client.mjs"
install -m 600 "$WORK/lead-assistant.mjs" "$BOT/lead-assistant.mjs"
install -m 600 "$WORK/instagram-bridge.mjs" "$BOT/instagram-bridge.mjs"
echo "Installer prepared. No service was restarted."
echo "Backup: $BACKUP"
echo "Activate: pm2 restart wa-bot && pm2 list"
echo "Rollback: cp '$BACKUP/lead-assistant.mjs' '$BACKUP/instagram-bridge.mjs' '$BOT/' && rm '$BOT/sales-client.mjs' && pm2 restart wa-bot"
