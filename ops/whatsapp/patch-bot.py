from pathlib import Path
import re
p=Path('index.mjs')
s=p.read_text()
if 'VISRIVA_WHATSAPP_STUDIO_V3' in s:
    raise SystemExit('Studio already installed. Aborting without changes.')
for marker in ('VISRIVA_SALES_ASSISTANT_V2','VISRIVA_ROLLING_LIMIT_V1','timingSafeEqual','function flushAnalytics'):
    if marker not in s: raise SystemExit(f'Safety check failed: {marker}; no changes made')
old="if (typeof reply !== 'string' || !reply.trim()) return false;"
new="if (!(typeof reply === 'string' && reply.trim()) && !(reply?.type === 'interactive' && reply.interactive?.type === 'list')) return false;"
if s.count(old)!=1: raise SystemExit('Unexpected reply function; no changes made')
s=s.replace(old,new)
pat=r"type:\s*['\"]text['\"]\s*,\s*text:\s*\{\s*body:\s*bodyText\s*\}"
s,n=re.subn(pat,"...(typeof bodyText === 'string' ? { type: 'text', text: { body: bodyText } } : bodyText)",s)
if n!=1: raise SystemExit('Unexpected Meta send function; no changes made')
# The original bot only accepts text. Normalize a signed native list reply
# immediately before its existing text gate and retain all other checks.
pat=r"(?m)^([ \t]*)if\s*\([^\n]*\bmessage(?:\?\.|\.)type\s*!==\s*['\"]text['\"][^\n]*"
matches=list(re.finditer(pat,s))
if len(matches)!=1: raise SystemExit('Unexpected inbound text gate; no changes made. Send the relevant processMessage source for a tailored patch.')
m=matches[0]
indent=m.group(1)
normalize="""if (message?.type === 'interactive') {
  const selected = message.interactive?.list_reply?.id || message.interactive?.button_reply?.id;
  if (typeof selected === 'string' && /^wa:(?:menu:(?:quote|stations|availability|photos|review|human)|service:[0-8]|eventType:[0-4])$/.test(selected)) {
    message.type = 'text';
    message.text = { body: selected };
  }
}
"""
s=s[:m.start()]+''.join(indent+line+'\n' for line in normalize.splitlines())+s[m.start():]
Path('index.studio.next.mjs').write_text('// VISRIVA_WHATSAPP_STUDIO_V3\n'+s)
print('Bot patch prepared; existing sender, limiter, webhook signature, and analytics preserved.')
