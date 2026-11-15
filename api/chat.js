/* ===========================================================
   /api/chat — Vercel serverless proxy for Tiny Skincare AI.
   Holds GROQ_API_KEY server-side (set as a Vercel env var) and
   forwards chat requests to Groq. The browser never sees the key.

   Env vars (Vercel → Project → Settings → Environment Variables):
     GROQ_API_KEY   (required)  your Groq API key
     GROQ_MODEL     (optional)  defaults to openai/gpt-oss-120b

   Rate limiting: the primary 10-messages/day limit is enforced
   client-side (tiny-ai.js, via localStorage) for a clean UX. This
   file adds a coarse server-side safety net on top — an in-memory
   per-IP counter — so a single warm function instance can't be
   hammered even if someone bypasses the client check. It resets
   whenever Vercel cold-starts a new instance, so it isn't a hard
   global guarantee; for that you'd want Vercel KV/Upstash. For a
   personal/portfolio project this is a reasonable zero-cost layer.
   =========================================================== */

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b"; // llama-3.3-70b-versatile was shut down by Groq on 16 Aug 2026
const MAX_MESSAGES = 10; // 1 system + up to 9 turns from the client

const RATE_LIMIT_MAX = 10; // requests per window, per IP, per warm instance
const RATE_LIMIT_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const rateLimitStore = new Map(); // ip -> { count, windowStart }

function getClientIp(req) {
  const forwarded = req.headers && req.headers["x-forwarded-for"];
  if (forwarded) return forwarded.split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "unknown";
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(ip, { count: 1, windowStart: now });
    return { ok: true, remaining: RATE_LIMIT_MAX - 1 };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { ok: false, remaining: 0 };
  }

  entry.count += 1;
  return { ok: true, remaining: RATE_LIMIT_MAX - entry.count };
}

// periodic cleanup so the Map doesn't grow unbounded across a long-lived warm instance
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateLimitStore) {
    if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS) rateLimitStore.delete(ip);
  }
}, 60 * 60 * 1000);

module.exports = async function handler(req, res) {
  // basic CORS for same-origin widget use; tighten origin if you front this with a custom domain
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const clientIp = getClientIp(req);
  const rateLimit = checkRateLimit(clientIp);
  res.setHeader("X-RateLimit-Limit", String(RATE_LIMIT_MAX));
  res.setHeader("X-RateLimit-Remaining", String(rateLimit.remaining));
  if (!rateLimit.ok) {
    res.status(429).json({ error: "Rate limit exceeded. Please try again later." });
    return;
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    // No key configured on Vercel yet — the widget treats any non-200 as "under maintenance"
    res.status(503).json({ error: "GROQ_API_KEY not configured" });
    return;
  }

  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch (e) {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }

  const messages = Array.isArray(body && body.messages) ? body.messages : null;
  if (!messages || messages.length === 0) {
    res.status(400).json({ error: "messages array is required" });
    return;
  }

  // basic shape/size guarding before forwarding to Groq
  const safeMessages = messages
    .slice(-MAX_MESSAGES)
    .filter(m => m && typeof m.content === "string" && ["system", "user", "assistant"].includes(m.role))
    .map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));

  if (safeMessages.length === 0) {
    res.status(400).json({ error: "messages array contained no valid entries" });
    return;
  }

  try {
    // Try the configured model first, then Groq-supported fallbacks, so a retired or
    // mistyped model name never takes Tiny offline. A 400/404 means bad model or params, so move on.
    const models = [process.env.GROQ_MODEL, DEFAULT_MODEL, "openai/gpt-oss-20b", "qwen/qwen3.6-27b"]
      .filter((m, i, a) => m && a.indexOf(m) === i);
    let lastStatus = 0;
    for (const model of models) {
      const isOss = model.startsWith("openai/gpt-oss");
      const bodies = [{
        model, messages: safeMessages, temperature: 0.7,
        max_completion_tokens: isOss ? 900 : 400,
        ...(isOss ? { reasoning_effort: "low", include_reasoning: false } : {})
      }];
      if (isOss) bodies.push({ model, messages: safeMessages, temperature: 0.7, max_completion_tokens: 900 });
      for (const body of bodies) {
        const groqRes = await fetch(GROQ_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
          body: JSON.stringify(body)
        });
        lastStatus = groqRes.status;
        if (groqRes.ok) {
          const data = await groqRes.json();
          const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
          if (reply) { res.status(200).json({ reply: reply.trim() }); return; }
          continue;
        }
        console.error("Groq error", groqRes.status, model, (await groqRes.text()).slice(0, 300));
        if (groqRes.status === 401 || groqRes.status === 403 || groqRes.status === 429) {
          res.status(502).json({ error: `Groq API error ${groqRes.status}` });
          return;
        }
      }
    }
    res.status(502).json({ error: `Groq API error ${lastStatus || "no reply"}` });
  } catch (e) {
    res.status(502).json({ error: "Failed to reach Groq" });
  }
};
