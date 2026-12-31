// Register only a hash and an identifying suffix; never send chat text for mode checks.
export const waLabel=phone=>'WhatsApp • '+String(phone).slice(-4);
export const igLabel=id=>'Instagram • '+String(id).slice(0,8).toLowerCase();
export async function syncMode(client,guard,channel,id,label){
  try{
    const r=await client.conversation(channel,id,label,guard.holdAt(channel,id));
    if(!r||!['human','ai'].includes(r.mode))return {allowed:false,online:false,mode:'human'};
    const allowed=guard.applyMode(channel,id,r.mode,r.mode_at)&&r.enabled===true;
    return {allowed,online:true,mode:r.mode,modeAt:Date.parse(r.mode_at||"")||0,channelModeAt:Date.parse(r.channel_mode_at||"")||0};
  }catch{return {allowed:false,online:false,mode:'human'};}
}
