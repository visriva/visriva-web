import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {createSalesClient} from './sales-client.mjs';import {recognizedInquiry,isCustomerInquiry} from './conversation-guard.mjs';
const keyFile=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'vocab-test-')),'key');fs.writeFileSync(keyFile,'a'.repeat(64),{mode:0o600});
test('approved live vocabulary is downloaded; unknown customer message never goes across the wire',async()=>{
 let calls=[];const client=createSalesClient({keyFile,request:async(url,opts)=>{calls.push({url,method:opts.method,body:opts.body});return {ok:true,json:async()=>({ok:true,terms:['wooden tokens','crystal portraits']})};}});
 assert.equal(await recognizedInquiry('crystal portratis',{client}),true);
 assert.equal(await recognizedInquiry('tell me a joke',{client}),false);
 assert.equal(calls.length,1);assert.match(calls[0].url,/vocabulary=1/);assert.equal(calls[0].method,'GET');assert.equal(calls[0].body,undefined);
});
test('all requested bare and misspelled service examples pass local safety gate',()=>{
 for(const text of ['mugs','mug printing','block printing','dotback','tote bag','keychain station','d shirt','DSLR','photo booth','200 ppl'])assert.equal(isCustomerInquiry(text),true,text);
});
