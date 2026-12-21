import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const origin = "https://adventurevapor.github.io";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Vary": "Origin",
  "Cache-Control": "no-store",
  "Content-Type": "application/json",
};
const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers });

Deno.serve(async (req: Request) => {
  if (req.headers.get("Origin") !== origin) return json({ error: "Forbidden" }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const apiUrl = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!apiUrl || !key) return json({ error: "Unavailable" }, 503);
  try {
    const response = await fetch(apiUrl + "/rest/v1/rpc/mva_preview_record_info_view", {
      method: "POST",
      headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: "{}",
    });
    if (!response.ok) return json({ error: "Unavailable" }, 503);
    const total = await response.json();
    if (typeof total !== "string" || !/^\d+$/.test(total)) return json({ error: "Unavailable" }, 503);
    return json({ total });
  } catch {
    return json({ error: "Unavailable" }, 503);
  }
});
