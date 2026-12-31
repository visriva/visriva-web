import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { createAdminClient } from "@/lib/supabase-admin";
import { CATALOG_SELECT, validateConfig, type Catalog } from "@/lib/sales-assistant/engine.mjs";

const json = (body: unknown, status = 200) => NextResponse.json(body, {status, headers:{"Cache-Control":"private, no-store, max-age=0"}});
async function data() {
  const db = createAdminClient();
  if (!db) throw Error("Database not configured.");
  const [settings,catalog,questions,conversations] = await Promise.all([
    db.from("sales_assistant_settings").select("settings,updated_at").eq("id","default").single(),
    db.from("services").select(CATALOG_SELECT).eq("active",true).eq("publish_status","published").eq("coming_soon",false).order("name").limit(200),
    db.from("sales_assistant_questions").select("id,channel,question,created_at,resolved_at").is("resolved_at",null).order("created_at",{ascending:false}).limit(100),
    db.from("sales_assistant_conversations").select("channel,contact_id,label,mode,mode_at,last_seen").order("last_seen",{ascending:false}).limit(500)
  ]);
  if (settings.error || catalog.error || questions.error || conversations.error) throw Error("Unable to load assistant data.");
  return {settings:validateConfig(settings.data.settings),updated_at:settings.data.updated_at,catalog:catalog.data as unknown as Catalog[],questions:questions.data,conversations:conversations.data};
}
export async function GET(request:Request) {
  const gate=await requireAdmin(); if(gate.response)return gate.response;
  try{
    if(new URL(request.url).searchParams.get("view")==="customers"){
      const db=createAdminClient();if(!db)return json({error:"Database not configured."},503);
      const {data:conversations,error}=await db.from("sales_assistant_conversations").select("channel,contact_id,label,mode,mode_at,last_seen").order("last_seen",{ascending:false}).limit(500);
      if(error)return json({error:"Unable to load customers."},503);
      return json({conversations});
    }
    return json(await data());
  }catch{return json({error:"Unable to load assistant data."},503);}
}
export async function POST(request:Request) {
  const gate=await requireAdmin();if(gate.response)return gate.response;
  const origin=request.headers.get("origin"), site=request.headers.get("sec-fetch-site");
  if(site==="cross-site"||(origin&&new URL(request.url).origin!==origin))return json({error:"Invalid origin."},403);
  if(!request.headers.get("content-type")?.startsWith("application/json"))return json({error:"JSON required."},415);
  try{
    const raw=await request.text();if(new TextEncoder().encode(raw).length>180000)return json({error:"Request too large."},413);
    const b=JSON.parse(raw);
    if(b.action==="preview"){
      if(typeof b.text!=="string"||b.text.length>1500)return json({error:"Enter a message of up to 1500 characters."},400);
      const settings=validateConfig(b.settings);
      const db=createAdminClient();if(!db)return json({error:"Live assistant not configured."},503);
      const {data:preview,error}=await db.functions.invoke("visriva-sales-assistant",{
        headers:{"x-visriva-admin-preview":"1"},
        body:{action:"admin_preview",settings,text:b.text,context:b.context}
      });
      if(error||!preview?.ok||typeof preview.text!=="string")return json({error:"Live assistant preview is unavailable. Please retry."},503);
      return json({kind:preview.kind,text:preview.text,review:preview.review,context:preview.context});
    }
    const db=createAdminClient(); if(!db)return json({error:"Database not configured."},503);
    if(b.action==="channel_mode"){
      if(!["whatsapp","instagram"].includes(b.channel)||!["ai","human"].includes(b.mode))return json({error:"Invalid mode."},400);
      const {data:current,error:readError}=await db.from("sales_assistant_settings").select("settings,updated_at").eq("id","default").single();
      if(readError||!current)return json({error:"Unable to read mode."},503);
      if(b.updated_at!==current.updated_at)return json({error:"Settings changed elsewhere. Refresh first."},409);
      const settings=validateConfig(current.settings);
      if(b.channel==="whatsapp")settings.whatsapp=b.mode==="ai";else {settings.instagram=b.mode==="ai"?"auto":"draft";settings.instagramModeAt=new Date().toISOString();}
      const updated_at=new Date().toISOString();
      const {data:updated,error}=await db.from("sales_assistant_settings").update({settings,updated_at}).eq("id","default").eq("updated_at",current.updated_at).select("updated_at").maybeSingle();
      if(error)return json({error:"Unable to change mode."},503);
      if(!updated)return json({error:"Settings changed elsewhere. Try again."},409);
      return json({settings,updated_at:updated.updated_at});
    }
    if(b.action==="customer_mode"){
      if(!["whatsapp","instagram"].includes(b.channel)||!["ai","human"].includes(b.mode))return json({error:"Invalid customer mode."},400);
      let contact_id=b.contact_id;
      if(typeof b.phone==="string"&&b.channel==="whatsapp"){
        const phone=b.phone.replace(/[+\s()-]/g,"");
        if(!/^[1-9]\d{6,14}$/.test(phone))return json({error:"Enter the complete WhatsApp number including country code."},400);
        const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(phone));
        contact_id=Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,"0")).join("");
        const {error}=await db.from("sales_assistant_conversations").upsert({channel:"whatsapp",contact_id,label:"WhatsApp • "+phone.slice(-4),mode:b.mode,mode_at:new Date().toISOString()},{onConflict:"channel,contact_id"});
        if(error)return json({error:"Unable to change customer mode."},503);
      }else{
        if(typeof contact_id!=="string"||!/^[a-f0-9]{64}$/.test(contact_id))return json({error:"Invalid customer."},400);
        const {data:updated,error}=await db.from("sales_assistant_conversations").update({mode:b.mode,mode_at:new Date().toISOString()}).eq("channel",b.channel).eq("contact_id",contact_id).select("contact_id").maybeSingle();
        if(error)return json({error:"Unable to change customer mode."},503);
        if(!updated)return json({error:"Customer not found. Refresh the list."},404);
      }
      const {data:conversations,error}=await db.from("sales_assistant_conversations").select("channel,contact_id,label,mode,mode_at,last_seen").order("last_seen",{ascending:false}).limit(500);
      if(error)return json({error:"Mode saved, but refresh failed. Reload before making another change."},503);
      return json({conversations});
    }
    if(b.action==="save"){
      const settings=validateConfig(b.settings);
      const updated_at=new Date().toISOString();
      // Optimistic concurrency: do not silently overwrite somebody else's dashboard edit.
      if(typeof b.updated_at!=="string")return json({error:"Reload the dashboard first."},409);
      const {data:updated,error}=await db.from("sales_assistant_settings").update({settings,updated_at}).eq("id","default").eq("updated_at",b.updated_at).select("updated_at").maybeSingle();
      if(error)return json({error:"Unable to save settings."},503);
      if(!updated)return json({error:"Settings changed elsewhere. Reload first."},409);
      return json({settings,updated_at:updated.updated_at});
    }
    if(b.action==="resolve"&&typeof b.id==="string"&&/^[0-9a-f-]{36}$/i.test(b.id)){
      const {error}=await db.from("sales_assistant_questions").update({resolved_at:new Date().toISOString()}).eq("id",b.id).is("resolved_at",null);
      return error?json({error:"Unable to resolve question."},503):json({ok:true});
    }
    return json({error:"Invalid action."},400);
  }catch(e){return json({error:e instanceof Error?e.message:"Invalid request."},400);}
}
