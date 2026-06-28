/* ===========================================================
   /api/chat — Vercel serverless proxy for Tiny Skincare AI.
   Holds GROQ_API_KEY server-side (set as a Vercel env var) and
   forwards chat requests to Groq. The browser never sees the key.

   Env vars (Vercel → Project → Settings → Environment Variables):
     GROQ_API_KEY   (required)  your Groq API key
     GROQ_MODEL     (optional)  defaults to llama-3.3-70b-versatile
   =========================================================== */

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";
const MAX_MESSAGES = 10; // 1 system + up to 9 turns from the client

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
    const groqRes = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || DEFAULT_MODEL,
        messages: safeMessages,
        temperature: 0.7,
        max_tokens: 300
      })
    });

    if (!groqRes.ok) {
      res.status(502).json({ error: `Groq API error ${groqRes.status}` });
      return;
    }

    const data = await groqRes.json();
    const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;

    if (!reply) {
      res.status(502).json({ error: "Empty response from Groq" });
      return;
    }

    res.status(200).json({ reply });
  } catch (e) {
    res.status(502).json({ error: "Failed to reach Groq" });
  }
};
