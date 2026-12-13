// Draft: deploy only after rate limiting, privacy review and integration tests.
const env = (key: string) => Deno.env.get(key) || "";
const origin = "https://adventurevapor.github.io";
Deno.serve(async (req: Request) => {
  const headers = {"Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods":"POST, OPTIONS", "Access-Control-Allow-Headers":"content-type, apikey", "Cache-Control":"no-store", "Content-Type":"application/json"};
  const result = (status: number, code: string) => new Response(JSON.stringify({code}), {status, headers});
  if (req.headers.get("origin") !== origin) return result(403,"forbidden");
  if (req.method === "OPTIONS") return new Response(null,{status:204,headers});
  if (req.method !== "POST") return result(405,"method");
  // Explicit fail-closed deployment gate.
  if (env("MVA_CONTACT_ENABLED") !== "true") return result(503,"unavailable");
  const secret=env("TURNSTILE_SECRET_KEY"), apiKey=env("RESEND_API_KEY"), sender=env("MVA_CONTACT_FROM");
  if (!secret || !apiKey || !sender) return result(503,"unavailable");
  try {
    if (!req.headers.get("content-type")?.startsWith("application/json") || !req.body) return result(400,"invalid");
    const reader=req.body.getReader(); let total=0; const chunks: Uint8Array[]=[];
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>24000){await reader.cancel();return result(413,"too_large");}chunks.push(value);}
    const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
    const body=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    const {name="",email,subject,message,token}=body;
    if(typeof name!=="string"||name.length>100||typeof email!=="string"||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||typeof subject!=="string"||!subject.trim()||subject.length>150||/[\r\n]/.test(subject)||typeof message!=="string"||!message.trim()||message.length>4000||typeof token!=="string"||!token||token.length>2048)return result(400,"invalid");
    const check=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret,response:token}),signal:AbortSignal.timeout(8000)});
    if(!check.ok)return result(503,"unavailable");
    const verification=await check.json();
    if(verification.success!==true||verification.hostname!=="adventurevapor.github.io"||verification.action!=="mva_contact")return result(400,"captcha");
    const dbUrl=env("SUPABASE_URL"), role=env("SUPABASE_SERVICE_ROLE_KEY");
    if(!dbUrl||!role)return result(503,"unavailable");
    const quota=await fetch(dbUrl+"/rest/v1/rpc/mva_contact_take_quota",{method:"POST",headers:{apikey:role,Authorization:"Bearer "+role,"Content-Type":"application/json"},body:"{}",signal:AbortSignal.timeout(5000)});
    if(!quota.ok)return result(503,"unavailable");
    if(await quota.json()!==true)return result(429,"rate_limited");
    const sent=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json"},body:JSON.stringify({from:sender,to:["myvapingadventure@gmail.com"],reply_to:email,subject:"MVA Kontakt: "+subject,text:"Name: "+name+"\nE-Mail: "+email+"\n\n"+message}),signal:AbortSignal.timeout(10000)});
    if(!sent.ok)return result(502,"send_failed");
    return result(200,"accepted");
  } catch {return result(503,"unavailable");}
});
