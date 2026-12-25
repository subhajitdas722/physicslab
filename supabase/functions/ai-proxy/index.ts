// SUBA AI proxy v15 — authenticated, payment-free, 10 runs per IST day
function originAllowed(req: Request) {
  const origin = req.headers.get("Origin");
  if (!origin) return true;
  const allowed = (Deno.env.get("ALLOWED_SITE_ORIGINS") || "").split(",").map(x => x.trim()).filter(Boolean);
  return allowed.includes(origin);
}
function secureHeaders(req: Request) {
  const origin = req.headers.get("Origin");
  return {
    "Access-Control-Allow-Origin": origin && originAllowed(req) ? origin : "null",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "600", "Vary": "Origin", "Content-Type": "application/json",
    "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer"
  };
}
const allow: Record<string, Set<string>> = {
  groq: new Set(["openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.1-8b-instant"]),
  gemini: new Set(["gemini-3.5-flash", "gemini-3.7-flash", "gemini-3.5-flash-lite", "gemini-1.5-flash"]),
  openrouter: new Set(["openrouter/free"]), cloudflare: new Set(["@cf/meta/llama-3.1-8b-instruct"]),
  "groq-audio": new Set(["whisper-large-v3-turbo"])
};
const reply = (req: Request, status: number, data: unknown) => new Response(JSON.stringify({ status, data }), { status: 200, headers: secureHeaders(req) });
function adminHeaders(service: string, extra: Record<string, string> = {}) {
  return { apikey: service, Authorization: `Bearer ${service}`, ...extra };
}
async function countRows(url: string, service: string, query: string) {
  const response = await fetch(`${url}/rest/v1/ai_usage_events?select=id&${query}`, {
    method: "HEAD", headers: adminHeaders(service, { Prefer: "count=exact" })
  });
  if (!response.ok) throw new Error("AI allowance could not be checked");
  const range = response.headers.get("content-range") || "*/0";
  return Number(range.split("/").pop() || 0);
}
async function authoriseRun(req: Request, usageToken: string) {
  if (Deno.env.get("ENFORCE_AI_ACCESS") === "false") return { ok: true, status: 200, message: "" };
  const url = Deno.env.get("SUPABASE_URL") || "", anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "", auth = req.headers.get("Authorization") || "";
  if (!url || !anon || !service || !auth) return { ok: false, status: 401, message: "Sign in to use your daily free SUBA allowance" };
  if (!/^[0-9a-f-]{36}$/i.test(usageToken)) return { ok: false, status: 400, message: "A valid AI run token is required" };
  const authResponse = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, Authorization: auth } });
  if (!authResponse.ok) return { ok: false, status: 401, message: "Sign in to use SUBA" };
  const user = await authResponse.json();
  if (!user?.id) return { ok: false, status: 401, message: "Sign in to use SUBA" };
  const uid = encodeURIComponent(user.id), token = encodeURIComponent(usageToken), now = new Date();
  const existing = await fetch(`${url}/rest/v1/ai_usage_events?select=id&user_id=eq.${uid}&usage_token=eq.${token}&limit=1`, { headers: adminHeaders(service) });
  if (!existing.ok) return { ok: false, status: 503, message: "AI allowance could not be checked" };
  if ((await existing.json()).length) return { ok: true, status: 200, message: "" };
  const minuteAgo = encodeURIComponent(new Date(now.getTime() - 60_000).toISOString());
  if (await countRows(url, service, `user_id=eq.${uid}&created_at=gte.${minuteAgo}`) >= 12)
    return { ok: false, status: 429, message: "Too many AI requests. Wait one minute and try again." };
  const ist = new Date(now.getTime() + 19_800_000);
  const start = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - 19_800_000);
  const end = new Date(start.getTime() + 86_400_000);
  const dailyQuery = `user_id=eq.${uid}&created_at=gte.${encodeURIComponent(start.toISOString())}&created_at=lt.${encodeURIComponent(end.toISOString())}`;
  if (await countRows(url, service, dailyQuery) >= 10)
    return { ok: false, status: 402, message: "Your 10 free SUBA runs for today are used. Your allowance resets at midnight IST." };
  const inserted = await fetch(`${url}/rest/v1/ai_usage_events`, {
    method: "POST", headers: adminHeaders(service, { "Content-Type": "application/json", Prefer: "resolution=ignore-duplicates,return=minimal" }),
    body: JSON.stringify({ user_id: user.id, usage_token: usageToken, access_plan: "free" })
  });
  if (!inserted.ok && inserted.status !== 409) return { ok: false, status: 503, message: "AI allowance could not be checked" };
  return { ok: true, status: 200, message: "" };
}
Deno.serve(async req => {
  if (req.method === "OPTIONS") return originAllowed(req) ? new Response(null, { status: 204, headers: secureHeaders(req) }) : reply(req, 403, { error: { message: "Origin not allowed" } });
  if (!originAllowed(req)) return reply(req, 403, { error: { message: "Origin not allowed" } });
  if (req.method !== "POST") return reply(req, 405, { error: { message: "POST required" } });
  try {
    const raw = await req.text();
    if (raw.length > 18_000_000) return reply(req, 413, { error: { message: "Request too large" } });
    const body = JSON.parse(raw), provider = String(body.provider || ""), model = String(body.model || "");
    const payload = body.payload || {}, usageToken = String(body.usage_token || "");
    if (!allow[provider]?.has(model)) return reply(req, 400, { error: { message: "Provider or model is not allowlisted" } });
    const access = await authoriseRun(req, usageToken);
    if (!access.ok) return reply(req, access.status, { error: { message: access.message } });
    let endpoint = "", headers: Record<string, string> = { "Content-Type": "application/json" }, out = payload;
    if (provider === "groq-audio") {
      const key = Deno.env.get("GROQ_API_KEY"); if (!key) return reply(req, 503, { error: { message: "GROQ_API_KEY is not configured" } });
      const b64 = String(payload.audio || ""); if (!b64 || b64.length > 16_000_000) return reply(req, 400, { error: { message: "Invalid or oversized audio" } });
      const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), form = new FormData();
      form.append("file", new Blob([bin]), String(payload.filename || "viva.webm")); form.append("model", model);
      form.append("language", String(payload.language || "en")); form.append("response_format", "json");
      const upstream = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form });
      const text = await upstream.text(); let data; try { data = JSON.parse(text) } catch { data = { error: { message: text.slice(0, 500) } } } return reply(req, upstream.status, data);
    } else if (provider === "groq") {
      const key = Deno.env.get("GROQ_API_KEY"); if (!key) return reply(req, 503, { error: { message: "GROQ_API_KEY is not configured" } });
      endpoint = "https://api.groq.com/openai/v1/chat/completions"; headers.Authorization = `Bearer ${key}`;
    } else if (provider === "gemini") {
      const key = Deno.env.get("GEMINI_API_KEY"); if (!key) return reply(req, 503, { error: { message: "GEMINI_API_KEY is not configured" } });
      endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
    } else if (provider === "openrouter") {
      const key = Deno.env.get("OPENROUTER_API_KEY"); if (!key) return reply(req, 503, { error: { message: "OpenRouter free fallback is not configured" } });
      endpoint = "https://openrouter.ai/api/v1/chat/completions"; headers.Authorization = `Bearer ${key}`; headers["HTTP-Referer"] = "https://physicslab.app"; headers["X-Title"] = "PhysicsLab SUBA AI";
    } else {
      const account = Deno.env.get("CLOUDFLARE_ACCOUNT_ID"), key = Deno.env.get("CLOUDFLARE_API_TOKEN");
      if (!account || !key) return reply(req, 503, { error: { message: "Cloudflare Workers AI fallback is not configured" } });
      endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/ai/run/${model}`; headers.Authorization = `Bearer ${key}`;
      out = { messages: Array.isArray(payload.messages) ? payload.messages : [], temperature: Number(payload.temperature ?? 0.4), max_tokens: Math.min(4096, Number(payload.max_tokens || 2048)) };
    }
    const upstream = await fetch(endpoint, { method: "POST", headers, body: JSON.stringify(out) }), text = await upstream.text();
    let data; try { data = JSON.parse(text) } catch { data = { error: { message: text.slice(0, 500) } } } return reply(req, upstream.status, data);
  } catch (e) { return reply(req, 500, { error: { message: e instanceof Error ? e.message : "Proxy failure" } }); }
});
