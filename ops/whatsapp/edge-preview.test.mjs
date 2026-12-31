import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {DEFAULT_CONFIG} from '../../src/lib/sales-assistant/engine.mjs';

test('website live preview is service-authenticated, evaluates unsaved settings, and cannot write or send',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sales-edge-preview-'));
 const oldFetch=globalThis.fetch,oldDeno=globalThis.Deno;
 try{
  fs.copyFileSync(new URL('./sales-edge-entry.mjs',import.meta.url),path.join(dir,'index.mjs'));
  fs.copyFileSync(new URL('../../src/lib/sales-assistant/engine.mjs',import.meta.url),path.join(dir,'engine.mjs'));
  const fakeService='test-only-service-key',lead='1'.repeat(64);
  const env={SUPABASE_URL:'https://example.test',SUPABASE_SERVICE_ROLE_KEY:fakeService,VISRIVA_SALES_KEY_SHA256:crypto.createHash('sha256').update(lead).digest('hex')};
  let handle;globalThis.Deno={env:{get:k=>env[k]},serve:fn=>{handle=fn;}};
  let fetched=[];globalThis.fetch=async(url,options)=>{
   fetched.push({url,method:options.method||'GET'});
   return Response.json([{id:'unlimited-dslr',name:'DSLR Photo Booth',from_price:30000,price_label:'₹30,000'}]);
  };
  await import(pathToFileURL(path.join(dir,'index.mjs')).href);
  const cfg={...DEFAULT_CONFIG,knowledge:[{category:'FAQ',question:'Where are you based?',aliases:'where you based from',answer:'Bengaluru.'}]};
  const body={action:'admin_preview',settings:cfg,text:'where you based from?',context:null,record:true,auto:true};
  const req=(token,bodyOverride=body)=>new Request('https://example.test/functions/v1/sales',{method:'POST',headers:{'x-visriva-admin-preview':'1',Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(bodyOverride)});
  assert.equal((await handle(req('public-key'))).status,401);
  assert.equal((await handle(req(lead))).status,401);
  assert.equal(fetched.length,0);
  const r=await handle(req(fakeService));assert.equal(r.status,200);const data=await r.json();
  assert.equal(data.kind,'knowledge');assert.equal(data.text,'Bengaluru.');
  assert.equal(fetched.length,1);assert.ok(fetched[0].url.includes('/services?'));assert.equal(fetched[0].method,'GET');
  assert.equal((await handle(req(fakeService,{...body,action:'conversation'}))).status,400);
  assert.equal((await handle(new Request('https://example.test',{headers:{Authorization:'Bearer '+fakeService}}))).status,401);
 }finally{globalThis.fetch=oldFetch;globalThis.Deno=oldDeno;fs.rmSync(dir,{recursive:true,force:true});}
});
