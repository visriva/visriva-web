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
