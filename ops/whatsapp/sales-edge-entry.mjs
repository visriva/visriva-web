// Deployment template: upload as index.mjs alongside src/lib/sales-assistant/engine.mjs.
import { CATALOG_SELECT, validateConfig, answerMessage, reviewText, recognitionTerms } from './engine.mjs';
// Configure this secret to the SHA-256 fingerprint of the existing server lead key.
// The deployed function may instead use a deployment-only injected fingerprint.
const FINGERPRINT = Deno.env.get('VISRIVA_SALES_KEY_SHA256') || '__DEPLOYMENT_FINGERPRINT__';
const json=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
Deno.serve(async req=>{
  if(!['GET','POST'].includes(req.method))return json(405,{ok:false});
  const url=Deno.env.get('SUPABASE_URL'), token=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if(!url||!token)return json(503,{ok:false});
  const rest=async(path,init={})=>{
    const r=await fetch(url+'/rest/v1/'+path,{...init,headers:{apikey:token,Authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(3500)});
    if(!r.ok)throw Error('Database request failed');
    return r.status===204||init.headers?.Prefer==='return=minimal'?null:r.json();
  };
  const readCatalog=()=>rest('services?active=eq.true&publish_status=eq.published&coming_soon=eq.false&select='+CATALOG_SELECT+'&order=name.asc&limit=200');
  // The authenticated website's server can test unsaved settings against the actual live engine.
  // This separate path never writes settings, records questions, or sends customer messages.
  if(req.headers.get('x-visriva-admin-preview')==='1'){
    const supplied=req.headers.get('authorization')||'';
    if(req.method!=='POST'||supplied.length>8192||!supplied.startsWith('Bearer '))return json(401,{ok:false});
    const hashes=await Promise.all([supplied.slice(7),token].map(async v=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))));
    let mismatch=0;for(let i=0;i<32;i++)mismatch|=hashes[0][i]^hashes[1][i];
    if(mismatch!==0)return json(401,{ok:false});
    let b, cfg;
    try{
      const raw=await req.text();if(new TextEncoder().encode(raw).length>180000)return json(413,{ok:false});
      b=JSON.parse(raw);
      if(b?.action!=='admin_preview'||typeof b.text!=='string'||b.text.length>1500)return json(400,{ok:false});
      cfg=validateConfig(b.settings);
    }catch{return json(400,{ok:false});}
    try{return json(200,{ok:true,...answerMessage(b.text,b.context,cfg,await readCatalog())});}
    catch{return json(503,{ok:false});}
  }
  const key=req.headers.get('x-visriva-lead-key')||'';
  if(!/^[0-9a-f]{64}$/.test(key)||!/^[0-9a-f]{64}$/.test(FINGERPRINT))return json(401,{ok:false});
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)));
  const expected=Uint8Array.from(FINGERPRINT.match(/../g), h=>parseInt(h,16));
  let diff=0;for(let i=0;i<32;i++)diff|=digest[i]^expected[i];
  if(diff!==0)return json(401,{ok:false});
  try{
    const settings=await rest('sales_assistant_settings?id=eq.default&select=settings,updated_at');
    const cfg=validateConfig(settings[0]?.settings);
    if(req.method==='GET'){
      const vocabulary=new URL(req.url).searchParams.get('vocabulary')==='1';
      return json(200,{ok:true,conversation_modes:true,whatsapp:cfg.whatsapp,instagram:cfg.instagram,instagram_mode_at:cfg.instagramModeAt,updated_at:settings[0].updated_at,...(vocabulary?{terms:recognitionTerms(cfg,await readCatalog())}:{})});
    }
    const raw=await req.text();if(raw.length>9000)return json(413,{ok:false});
    const b=JSON.parse(raw);
    if(!b||!['whatsapp','instagram'].includes(b.channel))return json(400,{ok:false});
    const channelEnabled=b.channel==='whatsapp'?cfg.whatsapp:cfg.instagram==='auto';
    if(b.action==='conversation'){
      const labelOk=b.channel==='whatsapp'?/^WhatsApp • [0-9]{4}$/.test(b.label):/^Instagram • [0-9a-f]{8}$/.test(b.label);
      const dateOk=b.hold_at===null||(typeof b.hold_at==='string'&&Number.isFinite(Date.parse(b.hold_at)));
      if(!/^[a-f0-9]{64}$/.test(b.id)||!labelOk||!dateOk)return json(400,{ok:false});
      const rows=await rest('rpc/observe_sales_conversation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({p_channel:b.channel,p_contact_id:b.id,p_label:b.label,p_hold_at:b.hold_at})});
      if(!rows?.[0])throw Error('Conversation state missing');
      return json(200,{ok:true,enabled:channelEnabled,mode:rows[0].mode,mode_at:rows[0].mode_at,channel_mode_at:b.channel==="instagram"?cfg.instagramModeAt:null});
    }
    if(typeof b.text!=='string'||b.text.length>1500)return json(400,{ok:false});
    const draft=b.draft===true&&b.record!==true&&b.auto!==true;
    if(!draft&&((b.channel==='whatsapp'&&!cfg.whatsapp)||(b.channel==='instagram'&&b.auto===true&&cfg.instagram!=='auto')))return json(200,{ok:true,enabled:false});
    if(!draft&&b.contact_id!==undefined){
      if(!/^[a-f0-9]{64}$/.test(b.contact_id))return json(400,{ok:false});
      const mode=await rest('sales_assistant_conversations?channel=eq.'+b.channel+'&contact_id=eq.'+b.contact_id+'&select=mode&limit=1');
      if(mode[0]?.mode==='human')return json(200,{ok:true,enabled:false});
    }
    const catalog=await readCatalog();
    const result=answerMessage(b.text,b.context,cfg,catalog);
    if(result.review&&b.record===true) {
      const question=reviewText(b.text);
      if(question) {
        // Keep only a redacted question, not identity or full history. Avoid repeat identical open questions.
        const params=new URLSearchParams({channel:'eq.'+b.channel,question:'eq.'+question,resolved_at:'is.null',select:'id',limit:'1'});
        const prior=await rest('sales_assistant_questions?'+params);
        if(!prior.length)await rest('sales_assistant_questions',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({channel:b.channel,question})});
      }
    }
    return json(200,{ok:true,enabled:true,instagram:cfg.instagram,...result});
  }catch{return json(503,{ok:false});}
});
