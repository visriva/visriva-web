import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createConversationGuard,digest,isGreeting} from './conversation-guard.mjs';
import {syncMode,waLabel,igLabel} from './mode-control.mjs';
import {answerMessage,DEFAULT_CONFIG} from '../../src/lib/sales-assistant/engine.mjs';
test('branded greetings are normal greetings, not a handoff',()=>{
 for(const t of ['hello visriva','Hi Visriva!','hey Visriva team','good morning visriva live station']){
   assert.equal(isGreeting(t),true,t);assert.equal(answerMessage(t,null,DEFAULT_CONFIG,[]).kind,'greeting',t);
 }
});
test('global Human overrides customer AI; outage is silent; no customer text included',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mode-test-'));
 try{
 const guard=createConversationGuard({dir}),id=digest('mock');
 let mode='ai',enabled=false,at=null;
 const client={conversation:async(...args)=>{assert.deepEqual(args,['whatsapp',id,'WhatsApp • 1234',null]);return {mode,enabled,mode_at:at};}};
 assert.equal((await syncMode(client,guard,'whatsapp',id,waLabel('919876541234'))).allowed,false);
 enabled=true;assert.equal((await syncMode(client,guard,'whatsapp',id,waLabel('919876541234'))).allowed,true);
 mode='human';assert.equal((await syncMode(client,guard,'whatsapp',id,waLabel('919876541234'))).allowed,false);
 assert.equal((await syncMode({conversation:async()=>{throw Error('offline');}},guard,'whatsapp',id,waLabel('919876541234'))).allowed,false);
 assert.equal(igLabel('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'),'Instagram • aaaaaaaa');
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('persisted human hold requires a newer explicit AI switch; historic DM does not re-lock',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hold-test-'));
 try{
 let now=Date.now(),id=digest('test'),g=createConversationGuard({dir,now:()=>now});
 g.hold('instagram',id);const old=now;
 g=createConversationGuard({dir,now:()=>now});
 assert.equal(g.applyMode('instagram',id,'ai',null),false);
 assert.equal(g.applyMode('instagram',id,'ai',new Date(old-1000).toISOString()),false);
 now+=1000;assert.equal(g.applyMode('instagram',id,'ai',new Date(now).toISOString()),true);
 g.hold('instagram',id,old);assert.equal(g.human('instagram',id),false);
 now+=1000;g.hold('instagram',id,now);assert.equal(g.human('instagram',id),true);
 assert.equal(g.allow('instagram',id,'new quote'),false);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
