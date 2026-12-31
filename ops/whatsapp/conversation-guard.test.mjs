import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createConversationGuard,digest,isHumanRequest,isAcknowledgment,isCustomerInquiry,shouldUseAnswer} from './conversation-guard.mjs';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'visriva-conversation-test-'));
const owner='919000000001',approver='919000000002',customer='919000000003';
const bridgeFile=path.join(dir,'bridge.json'),contentFile=path.join(dir,'content.json');
fs.writeFileSync(bridgeFile,JSON.stringify({owner}));
fs.writeFileSync(contentFile,JSON.stringify({approvers:[owner,approver]}));
let now=Date.now();
const options={dir:path.join(dir,'guard'),bridgeFile,contentFile,now:()=>now};
test('private owner and reviewer list; plain text ignored; explicit drafts use short-lived memory',()=>{
 const guard=createConversationGuard(options);
 assert.equal(guard.authorized(owner),true);assert.equal(guard.authorized(approver),true);assert.equal(guard.authorized(customer),false);
 assert.equal(guard.ownerInput(owner,'DSLR booth cost?').kind,'ignore');
 assert.equal(guard.ownerInput(owner,'yes').kind,'ignore');
 assert.deepEqual(guard.ownerInput(owner,'What to reply?'),{kind:'draft',message:'DSLR booth cost?'});
 assert.deepEqual(guard.ownerInput(approver,'Draft a reply: price for 200 guests'),{kind:'draft',message:'price for 200 guests'});
 now+=600001;assert.deepEqual(guard.ownerInput(owner,'What to reply?'),{kind:'draft',message:null});
});
test('unrelated texts and acknowledgements are not customer enquiries; relevant typos are',()=>{
 assert.equal(isCustomerInquiry('can you tell me a joke?'),false);
 assert.equal(isCustomerInquiry('yes'),false);assert.equal(isAcknowledgment('Thanks!'),true);
 assert.equal(isCustomerInquiry('dslr photoboth cost'),true);
 assert.equal(isCustomerInquiry('5 hours',{context:true}),true);
 assert.equal(shouldUseAnswer({enabled:true,kind:'handoff',review:true,text:'Fallback'}),false);
 assert.equal(shouldUseAnswer({enabled:true,kind:'quote',review:false,text:'₹30,000'}),true);
});
test('human intent and a persistent permanent hold',()=>{
 for(const t of ['human','yes human','Can I speak to a person?','talk to your team','connect me to a human'])assert.equal(isHumanRequest(t),true,t);
 const k=digest(customer),g=createConversationGuard(options);g.hold('whatsapp',k);
 now+=365*86400000;const restarted=createConversationGuard(options);
 assert.equal(restarted.human('whatsapp',k),true);assert.equal(restarted.allow('whatsapp',k,'₹30,000'),false);
});
test('identical replies and same URL suppressed, useful new answer allowed',()=>{
 const k=digest('other'),g=createConversationGuard(options);
 assert.equal(g.allow('instagram',k,'Visit https://www.visriva.com/reserve'),true);
 const restarted=createConversationGuard(options);
 assert.equal(restarted.allow('instagram',k,'Go to https://visriva.com/reserve?utm_source=x'),false);
 assert.equal(restarted.allow('instagram',k,'DSLR starts at ₹30,000'),true);
 assert.equal(restarted.allow('instagram',k,'DSLR starts at ₹30,000'),false);
 now+=86400001;
 assert.equal(restarted.allow('instagram',k,'DSLR starts at ₹30,000'),true);
});
