"use client";
import {useEffect,useState} from "react";
import {effectiveCatalog,type Catalog,type Category,type Config,type Context,type Override,type CustomService} from "@/lib/sales-assistant/engine.mjs";

type Question={id:string;channel:string;question:string;created_at:string};
type Mode="ai"|"human";
type Channel="whatsapp"|"instagram";
type Conversation={channel:Channel;contact_id:string;label:string;mode:Mode;mode_at:string|null;last_seen:string};
type Payload={settings:Config;updated_at:string;catalog:Catalog[];questions:Question[];conversations:Conversation[]};
const tabs=["Customers","Services & keywords","Answers","Prices & extras","Needs your help","Test reply"] as const;
const categories:Category[]=["Services","Payments","Extras","Policies","FAQ"];
const field="mt-1 w-full rounded-lg border border-[#203F30]/25 bg-white px-3 py-2 text-sm text-[#203F30] outline-none focus:ring-2 focus:ring-[#0B5A3D]/40";
const btn="rounded-lg border border-[#203F30]/30 px-3 py-2 text-sm font-semibold text-[#203F30] hover:bg-[#DCE8DF] disabled:opacity-40";
const primary="rounded-lg bg-[#0B5A3D] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40";
const label="block text-xs font-semibold text-[#4d6358]";
const blank=()=>({category:"FAQ" as Category,question:"",aliases:"",answer:""});
async function api(body?:unknown){
  const r=await fetch("/api/admin/sales-assistant",body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{cache:"no-store"});
  const data=await r.json();
  if(!r.ok)throw Error(data.error||"Request failed.");
  return data;
}
const money=(n:number)=>"₹"+n.toLocaleString("en-IN");
function ModeButtons({mode,disabled,onChange,description}:{mode:Mode;disabled:boolean;onChange:(mode:Mode)=>void;description:string}){
  return <div aria-label={description} className="inline-flex shrink-0 rounded-xl border border-[#203F30]/15 bg-[#f0f3ef] p-1">
    <button type="button" aria-pressed={mode==="human"} disabled={disabled||mode==="human"} onClick={()=>onChange("human")} className={"rounded-lg px-4 py-2.5 text-sm font-semibold "+(mode==="human"?"bg-white text-[#263d32] shadow-sm":"text-[#426451] hover:bg-white/60")}>Human</button>
    <button type="button" aria-pressed={mode==="ai"} disabled={disabled||mode==="ai"} onClick={()=>onChange("ai")} className={"rounded-lg px-5 py-2.5 text-sm font-semibold "+(mode==="ai"?"bg-[#0B5A3D] text-white shadow-sm":"text-[#426451] hover:bg-white/60")}>AI</button>
  </div>;
}
export function SalesAssistant(){
  const [source,setSource]=useState<Payload|null>(null),[settings,setSettings]=useState<Config|null>(null);
  const [tab,setTab]=useState<typeof tabs[number]>("Customers");
  const [error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
  const [search,setSearch]=useState(""),[phone,setPhone]=useState("");
  const [test,setTest]=useState(""),[history,setHistory]=useState<{user:string;bot:string}[]>([]),[context,setContext]=useState<Context|null>(null);
  const dirty=!!source&&!!settings&&JSON.stringify(source.settings)!==JSON.stringify(settings);
  async function load(){setBusy(true);setError("");try{const d:Payload=await api();setSource(d);setSettings(d.settings);}catch(e){setError(e instanceof Error?e.message:"Unable to load.");}finally{setBusy(false);}}
  useEffect(()=>{void load();},[]);
  useEffect(()=>{
    if(tab!=="Customers"||busy)return;
    let active=true;
    let controller:AbortController|null=null;
    const refresh=async()=>{
      if(controller)return;
      controller=new AbortController();
      try{const r=await fetch("/api/admin/sales-assistant?view=customers",{cache:"no-store",signal:controller.signal});const d=await r.json();if(active&&r.ok&&Array.isArray(d.conversations))setSource(s=>s?{...s,conversations:d.conversations}:s);}catch{/* Existing customer list remains visible. */}
      finally{controller=null;}
    };
    const timer=setInterval(()=>void refresh(),20000);
    return ()=>{active=false;clearInterval(timer);controller?.abort();};
  },[tab,busy]);
  async function save(){
    if(!source||!settings)return;
    setBusy(true);setError("");setNotice("");
    try{const d=await api({action:"save",settings,updated_at:source.updated_at});setSource(s=>s?{...s,settings:d.settings,updated_at:d.updated_at}:s);setSettings(d.settings);setNotice("Saved. Answers use the latest settings on the next request. New keywords refresh within about one minute on the upgraded server.");}
    catch(e){setError(e instanceof Error?e.message:"Save failed.");}finally{setBusy(false);}
  }
  async function changeChannel(channel:Channel,mode:Mode){
    if(!source)return;
    setBusy(true);setError("");setNotice("");
    try{
      const d=await api({action:"channel_mode",channel,mode,updated_at:source.updated_at});
      const change=channel==="whatsapp"?{whatsapp:mode==="ai"}:{instagram:(mode==="ai"?"auto":"draft") as Config["instagram"],instagramModeAt:d.settings.instagramModeAt as string|null};
      setSource(s=>s?{...s,settings:d.settings,updated_at:d.updated_at}:s);setSettings(s=>s?{...s,...change}:s);
      setNotice((channel==="whatsapp"?"WhatsApp":"Instagram")+" switched to "+(mode==="ai"?"AI":"Human")+" mode.");
    }catch(e){setError(e instanceof Error?e.message:"Mode change failed.");}finally{setBusy(false);}
  }
  async function changeCustomer(channel:Channel,mode:Mode,contact_id?:string,number?:string){
    setBusy(true);setError("");setNotice("");
    try{const d=await api({action:"customer_mode",channel,mode,contact_id,phone:number});setSource(s=>s?{...s,conversations:d.conversations}:s);setPhone("");setNotice("Customer mode saved. No message was sent.");}
    catch(e){setError(e instanceof Error?e.message:"Mode change failed.");}finally{setBusy(false);}
  }
  async function resolve(q:Question){
    setBusy(true);setError("");try{await api({action:"resolve",id:q.id});setSource(s=>s?{...s,questions:s.questions.filter(x=>x.id!==q.id)}:s);setNotice("Question marked reviewed. No customer message was sent.");}catch(e){setError(e instanceof Error?e.message:"Update failed.");}finally{setBusy(false);}
  }
  async function preview(){
    if(!settings||!test.trim())return;
    setBusy(true);setError("");try{const d=await api({action:"preview",settings,text:test,context});setHistory(h=>[...h,{user:test,bot:d.kind==="handoff"||d.kind==="thanks"||(d.review&&d.kind!=="quote")?"Needs your help — no approved automatic answer.":h.some(x=>x.bot===d.text)?"Duplicate prevented — the same answer was already shown.":d.text}]);setContext(d.context);setTest("");}catch(e){setError(e instanceof Error?e.message:"Preview failed.");}finally{setBusy(false);}
  }
  function patch(p:Partial<Config>){setSettings(s=>s?{...s,...p}:s);setNotice("");}
  function override(id:string,o:Override|null){if(!settings)return;const next={...settings.overrides};if(o)next[id]=o;else delete next[id];patch({overrides:next});}
  function editService(id:string,change:Partial<CustomService>){if(!settings)return;patch({services:settings.services.map(r=>r.id===id?{...r,...change}:r)});}
  function removeService(id:string){if(!settings)return;const overrides={...settings.overrides},serviceAliases={...settings.serviceAliases};delete overrides[id];delete serviceAliases[id];patch({services:settings.services.filter(r=>r.id!==id),overrides,serviceAliases});}
  if(!settings||!source)return <section className="rounded-2xl border border-[#203F30]/15 bg-[#f8faf7] p-5 text-[#203F30]"><h2 className="font-display text-2xl">Customer assistant</h2><p className="mt-2 text-sm">{error||"Loading live assistant settings…"}</p>{error&&<button className={btn+" mt-3"} onClick={load}>Retry</button>}</section>;
  const fullCatalog=effectiveCatalog(settings,source.catalog);
  return <section className="mx-auto mb-8 max-w-[1500px] space-y-5 rounded-2xl border border-[#203F30]/15 bg-[#f8faf7] p-5 text-[#203F30] shadow-sm">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-display text-3xl">Customer assistant</h2><p className="mt-1 text-sm text-[#4d6358]">Choose who answers your customers.</p></div><div className="flex flex-wrap gap-2"><button className={btn} disabled={busy||dirty} onClick={load}>Refresh</button>{dirty&&<><button className={btn} disabled={busy} onClick={()=>setSettings(source.settings)}>Undo</button><button className={primary} disabled={busy} onClick={save}>{busy?"Working…":"Save changes"}</button></>}</div></header>
    <div className="grid gap-3 md:grid-cols-2">
      {(["whatsapp","instagram"] as const).map(channel=>{const mode:Mode=(channel==="whatsapp"?source.settings.whatsapp:source.settings.instagram==="auto")?"ai":"human";const title=channel==="whatsapp"?"WhatsApp":"Instagram";return <article key={channel} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#203F30]/15 bg-white p-4"><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm text-[#4d6358]">{mode==="ai"?"Assistant may reply to eligible new messages.":"You reply manually. Automatic replies are off."}</p></div><ModeButtons mode={mode} disabled={busy} description={title+" automatic reply mode"} onChange={next=>void changeChannel(channel,next)}/></article>;})}
    </div>
    {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}{notice&&<p role="status" className="rounded-lg bg-[#DCE8DF] p-3 text-sm">{notice}</p>}
    <nav className="flex flex-wrap gap-2" aria-label="Customer assistant settings">{tabs.map(t=><button key={t} aria-pressed={t===tab} className={t===tab?primary:btn} onClick={()=>setTab(t)}>{t}{t==="Needs your help"&&" ("+source.questions.length+")"}</button>)}</nav>
    {tab==="Customers"&&<div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="text-lg font-semibold">Customer conversations</h3><p className="mt-1 text-sm text-[#4d6358]">Choose Human to take over a customer. Choose AI to allow the assistant again. A platform in Human mode overrides all its customer settings.</p></div><label className={label+" min-w-52"}>Find customer<input className={field} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Last 4 phone digits or Instagram ID"/></label></div>
      <div className="divide-y divide-[#203F30]/10 rounded-xl border border-[#203F30]/15 bg-white">
        {source.conversations.filter(c=>!search.trim()||c.label.toLowerCase().includes(search.trim().toLowerCase())).map(c=>{const platformAI=c.channel==="whatsapp"?source.settings.whatsapp:source.settings.instagram==="auto";return <article key={c.channel+c.contact_id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><h4 className="font-semibold">{c.label}</h4><p className="text-xs text-[#4d6358]">Last seen {new Date(c.last_seen).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})}{!platformAI&&" · Platform paused"}</p></div><ModeButtons mode={c.mode} disabled={busy} description={c.label+" customer mode"} onChange={next=>void changeCustomer(c.channel,next,c.contact_id)}/></article>;})}
        {source.conversations.filter(c=>!search.trim()||c.label.toLowerCase().includes(search.trim().toLowerCase())).length===0&&<p className="p-4 text-sm text-[#4d6358]">{search?"No matching customers.":"New customer conversations will appear here after the server update. You can also set a WhatsApp customer's mode using their phone number below."}</p>}
      </div>
      <div className="rounded-xl border border-[#203F30]/15 bg-white p-4"><h4 className="font-semibold">Set a WhatsApp customer directly</h4><div className="mt-3 flex flex-wrap items-end gap-2"><label className={label+" flex-1 min-w-48"}>WhatsApp number (with country code)<input className={field} type="tel" value={phone} placeholder="+91…" onChange={e=>setPhone(e.target.value)}/></label><button className={btn} disabled={busy||!phone.trim()} onClick={()=>void changeCustomer("whatsapp","human",undefined,phone)}>Switch to Human</button><button className={primary} disabled={busy||!phone.trim()} onClick={()=>void changeCustomer("whatsapp","ai",undefined,phone)}>Switch to AI</button></div></div>
      <p className="text-xs text-[#4d6358]">Customer identifiers are masked. Opt-outs still apply, even in AI mode. A customer's Human setting stays in place until you explicitly change it. Messages already sent cannot be recalled.</p>
    </div>}
    {tab==="Services & keywords"&&<div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 className="text-lg font-semibold">Add a service</h3><p className="mt-1 max-w-2xl text-sm text-[#4d6358]">Add a new offering to WhatsApp and Instagram without publishing it on the website. Use Prices & extras to set package limits and additional charges. Leave the estimate blank if a human quote is required.</p></div>
        <button className={primary} disabled={busy||settings.services.length>=40} onClick={()=>patch({services:[{id:"bot-"+crypto.randomUUID(),name:"",aliases:"",summary:"",rate:null},...settings.services]})}>+ Add service</button>
      </div>
      {settings.services.length===0&&<p className="rounded-xl border border-dashed border-[#203F30]/25 bg-white p-4 text-sm text-[#4d6358]">No extra services added yet. Your published website offerings are already available below.</p>}
      {settings.services.map(r=><article key={r.id} className="grid gap-3 rounded-xl border border-[#203F30]/15 bg-white p-4 md:grid-cols-2">
        <label className={label}>Service name<input className={field} maxLength={100} value={r.name} placeholder="e.g. Block Printing" onChange={e=>editService(r.id,{name:e.target.value})}/></label>
        <label className={label}>Starting estimate (₹)<input className={field} type="number" min={1} max={10000000} step={1} value={r.rate??""} placeholder="Custom quote" onChange={e=>editService(r.id,{rate:e.target.value===""?null:Number(e.target.value)})}/></label>
        <label className={label+" md:col-span-2"}>Keywords and customer phrases<textarea className={field} rows={2} maxLength={500} value={r.aliases} placeholder="block print, wooden stamp, hand block printing" onChange={e=>editService(r.id,{aliases:e.target.value})}/></label>
        <label className={label+" md:col-span-2"}>Approved description and inclusions<textarea className={field} rows={3} maxLength={600} value={r.summary} placeholder="Describe the experience, what is included and any limitations." onChange={e=>editService(r.id,{summary:e.target.value})}/></label>
        <button className={btn+" justify-self-start"} onClick={()=>removeService(r.id)}>Remove service</button>
      </article>)}
      <div className="border-t border-[#203F30]/15 pt-5"><h3 className="text-lg font-semibold">Published website services</h3><p className="mt-1 text-sm text-[#4d6358]">The assistant reads the current website catalogue automatically. Add words, common misspellings, Kannada or Hindi phrases to connect enquiries to the correct service. Separate phrases with commas or new lines. Save to update both channels.</p></div>
      <div className="grid gap-3 lg:grid-cols-2">{source.catalog.map(r=><article key={r.id} className="rounded-xl border border-[#203F30]/15 bg-white p-4"><h4 className="font-semibold">{r.name}</h4><p className="text-xs text-[#4d6358]">{r.price_label||"Price on request"}</p><label className={label+" mt-3"}>Additional keywords<textarea className={field} rows={2} maxLength={500} value={settings.serviceAliases[r.id]??""} placeholder="Add similar customer terms here" onChange={e=>patch({serviceAliases:{...settings.serviceAliases,[r.id]:e.target.value}})}/></label></article>)}</div>
      <p className="text-xs text-[#4d6358]">Up to 40 added services and 400 distinct custom phrases across services and knowledge. Avoid using the same phrase for unrelated services. Customer Human settings remain unchanged.</p>
    </div>}
    {tab==="Answers"&&<div className="space-y-3"><p className="text-sm text-[#4d6358]">Add the questions customers actually ask, example phrases (including Kannada or Hindi), and the exact factual answer you approve. Do not paste passwords, banking credentials or private customer details.</p>
      {settings.knowledge.map((k,i)=><article key={i} className="grid gap-3 rounded-xl border border-[#203F30]/15 bg-white p-4 md:grid-cols-2"><label className={label}>Category<select className={field} value={k.category} onChange={e=>patch({knowledge:settings.knowledge.map((x,j)=>j===i?{...x,category:e.target.value as Category}:x)})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label className={label}>Customer question<input className={field} value={k.question} maxLength={200} onChange={e=>patch({knowledge:settings.knowledge.map((x,j)=>j===i?{...x,question:e.target.value}:x)})}/></label><label className={label+" md:col-span-2"}>Similar phrases (comma separated)<input className={field} value={k.aliases} maxLength={500} onChange={e=>patch({knowledge:settings.knowledge.map((x,j)=>j===i?{...x,aliases:e.target.value}:x)})}/></label><label className={label+" md:col-span-2"}>Approved answer<textarea className={field} rows={3} maxLength={1200} value={k.answer} onChange={e=>patch({knowledge:settings.knowledge.map((x,j)=>j===i?{...x,answer:e.target.value}:x)})}/></label><button className={btn+" justify-self-start"} onClick={()=>patch({knowledge:settings.knowledge.filter((_,j)=>j!==i)})}>Remove</button></article>)}
      <button className={btn} disabled={settings.knowledge.length>=80} onClick={()=>patch({knowledge:[...settings.knowledge,blank()]})}>+ Add approved answer</button></div>}
    {tab==="Prices & extras"&&<div className="space-y-3"><p className="text-sm text-[#4d6358]">Live catalogue rates are read directly from the website database. Overrides are bot-only, in rupees; leave a field unconfigured when the team must confirm it. An override cannot publish an inactive website service. Added bot-only services use their saved starting estimate unless overridden.</p><label className={label}>Estimate note<textarea className={field} rows={2} maxLength={600} value={settings.quoteNote} onChange={e=>patch({quoteNote:e.target.value})}/></label>
      {fullCatalog.map(r=>{const o=settings.overrides[r.id];return <article key={r.id} className="rounded-xl border border-[#203F30]/15 bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold">{r.name}</h3><p className="text-sm text-[#4d6358]">{r.source==="bot"?"Added service":"Website"}: {r.price_label||"Price on request"}{o&&" · Bot: "+money(o.base)}</p></div><button className={btn} onClick={()=>override(r.id,o?null:{base:r.from_price??0,includedHours:null,extraHour:null,includedGuests:null,extraGuest:null,inclusions:""})}>{o?"Use saved base rate":"Add override"}</button></div>{o&&<div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{([["Base amount (₹)","base"],["Included hours","includedHours"],["Extra hour (₹)","extraHour"],["Included guests","includedGuests"],["Extra guest (₹)","extraGuest"]] as const).map(([title,key])=><label className={label} key={key}>{title}<input className={field} type="number" min={key==="includedHours"||key==="includedGuests"?1:0} step={1} value={o[key]??""} onChange={e=>override(r.id,{...o,[key]:e.target.value===""?(key==="base"?0:null):Number(e.target.value)})}/></label>)}<label className={label+" sm:col-span-2 lg:col-span-3"}>Included services / limitations<textarea className={field} rows={2} maxLength={400} value={o.inclusions} onChange={e=>override(r.id,{...o,inclusions:e.target.value})}/></label></div>}</article>})}</div>}
    {tab==="Needs your help"&&<div className="space-y-3"><p className="text-sm text-[#4d6358]">Review questions the assistant could not answer. Common identifiers are redacted; do not copy private details into the public-facing answers. Saving an answer helps future questions; it does not send a reply to the original customer.</p>{source.questions.length===0&&<p className="rounded-lg bg-white p-4 text-sm">No open questions.</p>}{source.questions.map(q=><article key={q.id} className="rounded-xl border border-[#203F30]/15 bg-white p-4"><p className="text-xs text-[#4d6358]">{q.channel} · {new Date(q.created_at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})}</p><p className="mt-2 whitespace-pre-wrap">{q.question}</p><div className="mt-3 flex flex-wrap gap-2"><button className={btn} disabled={settings.knowledge.length>=80} onClick={()=>{patch({knowledge:[...settings.knowledge,{...blank(),question:q.question.slice(0,200),aliases:q.question.slice(0,500)}]});setTab("Answers");}}>Add answer to knowledge</button><button className={btn} disabled={busy||dirty} onClick={()=>resolve(q)}>Mark reviewed</button></div></article>)}</div>}
    {tab==="Test reply"&&<div className="space-y-3"><p className="text-sm text-[#4d6358]">Test the same live reply engine used by WhatsApp and Instagram, including your unsaved edits. Nothing is sent to a customer.</p><div className="max-h-96 space-y-3 overflow-auto rounded-xl bg-white p-4">{history.length===0&&<p className="text-sm text-[#4d6358]">Try “ai photoboth cost for 200 guests” or “how much for DSLR for 5 hours?”</p>}{history.map((h,i)=><div key={i} className="space-y-2"><p className="ml-auto max-w-[85%] rounded-xl bg-[#DCE8DF] p-3 text-sm">{h.user}</p><p className="mr-auto max-w-[90%] whitespace-pre-wrap rounded-xl bg-[#f8faf7] p-3 text-sm">{h.bot}</p></div>)}</div><form className="flex flex-wrap items-end gap-2" onSubmit={e=>{e.preventDefault();void preview();}}><label className={label+" flex-1"}>Customer message<input className={field} value={test} maxLength={1500} onChange={e=>setTest(e.target.value)}/></label><button type="submit" className={primary} disabled={!test.trim()||busy}>Test reply</button><button type="button" className={btn} onClick={()=>{setHistory([]);setContext(null);}}>Reset</button></form></div>}
  </section>;
}
