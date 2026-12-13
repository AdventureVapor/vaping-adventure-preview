// Admin endpoint: disabled until explicitly configured and tested.
const env=(k:string)=>Deno.env.get(k)||"";
const origin="https://adventurevapor.github.io";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
Deno.serve(async(req:Request)=>{
 const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"authorization, apikey, content-type","Cache-Control":"no-store","Content-Type":"application/json","Vary":"Origin"};
 const out=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers});
 if(req.headers.get("origin")!==origin)return out(403,{code:"forbidden"});
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return out(405,{code:"method"});
 const url=env("SUPABASE_URL"),role=env("SUPABASE_SERVICE_ROLE_KEY"),operator=env("MVA_CONTACT_ADMIN_UID");
 if(env("MVA_CONTACT_ADMIN_ENABLED")!=="true"||!url||!role||!uuid.test(operator))return out(503,{code:"unavailable"});
 const bearer=req.headers.get("authorization")||"";
 if(!/^Bearer [A-Za-z0-9._-]+$/.test(bearer))return out(401,{code:"unauthenticated"});
 try{
  const verified=await fetch(url+"/auth/v1/user",{headers:{apikey:role,Authorization:bearer},signal:AbortSignal.timeout(5000)});
  if(!verified.ok)return out(401,{code:"unauthenticated"});
  const user=await verified.json();
  if(user.id!==operator||user.is_anonymous===true)return out(403,{code:"forbidden"});
  if(!req.body||!req.headers.get("content-type")?.startsWith("application/json"))return out(400,{code:"invalid"});
  const reader=req.body.getReader();const decoder=new TextDecoder("utf-8",{fatal:true});let raw="",size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>2048){await reader.cancel();return out(413,{code:"too_large"});}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();
  let body;try{body=JSON.parse(raw);}catch{return out(400,{code:"invalid"});}
  const action=body?.action,id=body?.id;
  const dbHeaders={apikey:role,Authorization:"Bearer "+role,"Content-Type":"application/json",Prefer:"return=representation"};
  const base=url+"/rest/v1/mva_contact_messages";
  if(action==="list"){
   const response=await fetch(base+"?select=id,created_at,name,email,subject,message,read_at&order=created_at.desc,id.desc&limit=100",{headers:dbHeaders,signal:AbortSignal.timeout(8000)});
   if(!response.ok)return out(502,{code:"database"});
   return out(200,{messages:await response.json()});
  }
  if(!["read","unread","delete"].includes(action)||typeof id!=="string"||!uuid.test(id))return out(400,{code:"invalid"});
  const response=await fetch(base+"?id=eq."+encodeURIComponent(id)+"&select=id",{method:action==="delete"?"DELETE":"PATCH",headers:dbHeaders,body:action==="delete"?undefined:JSON.stringify({read_at:action==="read"?new Date().toISOString():null}),signal:AbortSignal.timeout(8000)});
  if(!response.ok)return out(502,{code:"database"});
  const rows=await response.json();
  if(!Array.isArray(rows)||rows.length!==1)return out(404,{code:"not_found"});
  return out(200,{code:"ok"});
 }catch{return out(503,{code:"unavailable"});}
});