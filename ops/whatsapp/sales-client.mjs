import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const base=path.dirname(fileURLToPath(import.meta.url));
const url='https://xrscmgmfqzknjktxwqqb.supabase.co/functions/v1/visriva-sales-assistant';
export function createSalesClient({keyFile=path.join(base,'.lead-key'),request=fetch,now=()=>Date.now()}={}){
  const contexts=new Map();
  let terms=[],termsAt=0,pendingTerms=null;
  async function call(body,vocabulary=false){
    const key=fs.readFileSync(keyFile,'utf8').trim();
    if(!/^[a-f0-9]{64}$/.test(key))throw Error('Invalid server key');
    const r=await request(url+(vocabulary?'?vocabulary=1':''),{method:body?'POST':'GET',headers:{'x-visriva-lead-key':key,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(6000)});
    if(!r.ok)throw Error('Assistant service unavailable');
    const data=await r.json();if(!data.ok)throw Error('Invalid response');
    return data;
  }
  async function answer(channel,id,text,{record=true,auto=false,remember=true,draft=false}={}){
    const k=channel+':'+id, old=contexts.get(k);
    if(old&&now()-old.when>3600000)contexts.delete(k);
    const response=await call({channel,...(!draft?{contact_id:id}:{}),text:String(text).slice(0,1500),context:contexts.get(k)?.context||null,record,auto,draft});
    if(response.enabled&&remember&&response.context){
      if(contexts.size>=500&&!contexts.has(k))contexts.delete(contexts.keys().next().value);
      contexts.set(k,{when:now(),context:response.context});
    }
    return response;
  }
  async function matchesVocabulary(text){
    // Fetch the vocabulary, never the unknown customer text. Compare it locally.
    if(typeof text!=='string'||!text.trim()||text.length>500)return false;
    if(now()-termsAt>60000||termsAt===0){
      if(!pendingTerms)pendingTerms=call(null,true).then(data=>{
        terms=Array.isArray(data.terms)?data.terms.filter(x=>typeof x==='string'&&x.length>=3&&x.length<=180).slice(0,800):[];
        termsAt=now();
      }).catch(()=>{termsAt=now();}).finally(()=>{pendingTerms=null;});
      await pendingTerms;
    }
    const words=normalWords(text);
    return terms.some(term=>{const parts=normalWords(term);return parts.length&&words.some((_,i)=>parts.every((v,j)=>words[i+j]&&similarWord(words[i+j],v)));});
  }
  async function conversation(channel,id,label,holdAt=null){
    return call({action:'conversation',channel,id,label,hold_at:holdAt===null?null:new Date(holdAt).toISOString()});
  }
  return {status:()=>call(),answer,conversation,matchesVocabulary,hasContext:(channel,id)=>{const c=contexts.get(channel+':'+id);return !!c&&now()-c.when<3600000&&(!!c.context?.ids?.length||!!c.context?.special||c.context?.engaged===true);},forget:(channel,id)=>contexts.delete(channel+':'+id)};
}
function normalWords(text){return String(text??'').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}\s]/gu,' ').trim().split(/\s+/).filter(Boolean);}
function similarWord(a,b){
 if(a===b)return true;
 if(a.length===b.length&&a.length>=4){const d=[...a].map((v,i)=>v===b[i]?-1:i).filter(i=>i>=0);if(d.length===2&&d[1]===d[0]+1&&a[d[0]]===b[d[1]]&&a[d[1]]===b[d[0]])return true;}
 const max=a.length>=8&&b.length>=8?2:1;
 if(a.length<5||b.length<5||Math.abs(a.length-b.length)>max)return false;
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]!==b[j-1]));row=next;}
 return row[b.length]<=max;
}
export const salesClient=createSalesClient();
export const smartQuestion=text=>/[?？]|\b(?:price|pric|cost|rate|quote|estimate|how much|how many|kitna|kitne|eshtu|estu|payment|pay|gst|tax|transport|refund|advance|availability|available|discount|extras?|photoboo?th|photo booth|dslr|ipad|magnet|keychain|tote|vr)\b|ಎಷ್ಟು|ಬೆಲೆ|कितना|कीमत/i.test(text);
