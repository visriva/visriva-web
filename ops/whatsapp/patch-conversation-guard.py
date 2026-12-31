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
