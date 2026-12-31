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
