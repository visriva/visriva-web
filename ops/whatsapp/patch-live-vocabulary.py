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
