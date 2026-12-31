import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/require-admin";
import { createAdminClient } from "@/lib/supabase-admin";
import { CATALOG_SELECT, validateConfig, answerMessage, type Catalog } from "../../../../../supabase/functions/visriva-sales-assistant/engine.mjs";

const json = (body: unknown, status = 200) => NextResponse.json(body, {status, headers:{"Cache-Control":"private, no-store, max-age=0"}});
async function data() {
  const db = createAdminClient();
  if (!db) throw Error("Database not configured.");
  const [settings,catalog,questions] = await Promise.all([
    db.from("sales_assistant_settings").select("settings,updated_at").eq("id","default").single(),
    db.from("services").select(CATALOG_SELECT).eq("active",true).eq("publish_status","published").eq("coming_soon",false).order("name").limit(200),
    db.from("sales_assistant_questions").select("id,channel,question,created_at,resolved_at").is("resolved_at",null).order("created_at",{ascending:false}).limit(100)
  ]);
  if (settings.error || catalog.error || questions.error) throw Error("Unable to load assistant data.");
  return {settings:validateConfig(settings.data.settings),updated_at:settings.data.updated_at,catalog:catalog.data as unknown as Catalog[],questions:questions.data};
}
export async function GET() {
  const gate=await requireAdmin(); if(gate.response)return gate.response;
  try{return json(await data());}catch{return json({error:"Unable to load assistant data."},503);}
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
      const d=await data();
      return json(answerMessage(b.text,b.context,validateConfig(b.settings),d.catalog));
    }
    const db=createAdminClient(); if(!db)return json({error:"Database not configured."},503);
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
