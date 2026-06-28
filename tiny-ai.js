/* ===========================================================
   TINY SKINCARE AI — floating chat widget (Groq-only)
   Visual pattern: launcher bubble (bottom-right) that opens a
   slide-up chat panel with a gradient header, name-aware greeting,
   quick-suggestion pills, bubble history with timestamps, and a
   "Clear chat" link — same shape as the Luna app's widget, themed
   in Thunder light-blue (#6699FB) instead of pink.

   Groq-only: there is no local fallback. If no key is configured,
   or a request fails, the widget shows a single maintenance notice
   in the chat instead of a normal reply.

   Key/model are injected at deploy time via meta tags (same pattern
   as Luna): GitHub Actions sed-replaces __GROQ_API_KEY__ /
   __GROQ_MODEL__ in index.html and dashboard.html before publish.
   =========================================================== */

const TINY_AI_GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const TINY_AI_HISTORY_KEY = "tinyAiChatHistory";
const TINY_AI_MAINTENANCE_MSG = "Tiny AI is currently under maintenance. Please check back soon!";

let tinyAiHistory = [];
let tinyAiOpen = false;
let tinyAiBusy = false;

function tinyAiGetGroqKey() {
  const meta = document.querySelector('meta[name="groq-key"]');
  return (meta && meta.content && meta.content !== "__GROQ_API_KEY__") ? meta.content : null;
}
function tinyAiGetGroqModel() {
  const meta = document.querySelector('meta[name="groq-model"]');
  return (meta && meta.content && meta.content !== "__GROQ_MODEL__") ? meta.content : "llama-3.3-70b-versatile";
}

function tinyAiGetName() {
  try {
    const profile = typeof chStoreGetCurrentProfile === "function" ? chStoreGetCurrentProfile() : null;
    return (profile && profile.name) ? profile.name : null;
  } catch (e) { return null; }
}

function tinyAiGetPhaseLabel() {
  try {
    const profile = typeof chStoreGetCurrentProfile === "function" ? chStoreGetCurrentProfile() : null;
    return (profile && profile.skinType) ? `${profile.skinType.charAt(0).toUpperCase()}${profile.skinType.slice(1)} skin` : null;
  } catch (e) { return null; }
}

function tinyAiGreeting() {
  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const name = tinyAiGetName();
  const phase = tinyAiGetPhaseLabel();
  let msg = `${timeOfDay}${name ? ", " + name : ""}! ✨`;
  msg += phase ? ` You're set up with ${phase.toLowerCase()} today. What can I help with?` : ` What can I help with today?`;
  return msg;
}

function tinyAiFormatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

function tinyAiBuildSystemPrompt() {
  const phase = tinyAiGetPhaseLabel();
  const name = tinyAiGetName();
  return `You are Tiny Skincare AI, a friendly, honest skincare and haircare advisor with a background in dermatology science, built into the Care Helper app${name ? ` for a user named ${name}` : ""}. ${phase ? `The user has ${phase.toLowerCase()}.` : ""} Give concise, science-backed answers grounded in real ingredient science. Avoid hype and fads. If evidence for something is weak or mixed, say so plainly. You are not a substitute for a dermatologist — say so for anything that sounds like a medical condition. Max 3 sentences per answer.`;
}

/* ── WIDGET DOM ── */
function tinyAiInjectWidget() {
  if (document.getElementById("tiny-ai-root")) return;

  const root = document.createElement("div");
  root.id = "tiny-ai-root";
  root.innerHTML = `
    <div id="tiny-ai-panel" class="tiny-ai-panel" hidden>
      <div class="tiny-ai-topbar"></div>
      <div class="tiny-ai-body" id="tiny-ai-body"></div>
      <div class="tiny-ai-pills" id="tiny-ai-pills"></div>
      <div class="tiny-ai-inputbar">
        <input type="text" id="tiny-ai-input" placeholder="Ask Tiny AI anything…" aria-label="Ask Tiny Skincare AI" autocomplete="off">
        <button id="tiny-ai-send" class="tiny-ai-send-btn" aria-label="Send">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>
      <div class="tiny-ai-footerbar">
        <span class="tiny-ai-disclaimer">General education, not medical advice.</span>
        <button class="tiny-ai-clear" id="tiny-ai-clear">Clear chat</button>
      </div>
    </div>
    <button id="tiny-ai-launcher" class="tiny-ai-launcher" aria-label="Open Tiny Skincare AI" aria-expanded="false">
      <svg class="tiny-ai-launcher-icon-open" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
      <svg class="tiny-ai-launcher-icon-close" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" hidden><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      <span class="tiny-ai-launcher-badge">✨</span>
    </button>
  `;
  document.body.appendChild(root);

  document.getElementById("tiny-ai-launcher").addEventListener("click", tinyAiToggle);
  document.getElementById("tiny-ai-send").addEventListener("click", tinyAiSend);
  document.getElementById("tiny-ai-clear").addEventListener("click", tinyAiClearChat);
  document.getElementById("tiny-ai-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") tinyAiSend();
  });

  tinyAiLoadHistory();
  tinyAiRenderPills();
  tinyAiRenderHistory();
}

function tinyAiToggle() {
  tinyAiOpen = !tinyAiOpen;
  const panel = document.getElementById("tiny-ai-panel");
  const launcher = document.getElementById("tiny-ai-launcher");
  panel.hidden = !tinyAiOpen;
  launcher.setAttribute("aria-expanded", String(tinyAiOpen));
  launcher.querySelector(".tiny-ai-launcher-icon-open").hidden = tinyAiOpen;
  launcher.querySelector(".tiny-ai-launcher-icon-close").hidden = !tinyAiOpen;
  if (tinyAiOpen) {
    const body = document.getElementById("tiny-ai-body");
    body.scrollTop = body.scrollHeight;
    document.getElementById("tiny-ai-input").focus();
  }
}

/* ── HISTORY (session-only, sessionStorage) ── */
function tinyAiLoadHistory() {
  try {
    tinyAiHistory = JSON.parse(sessionStorage.getItem(TINY_AI_HISTORY_KEY) || "[]");
  } catch (e) {
    tinyAiHistory = [];
  }
}
function tinyAiSaveHistory() {
  try {
    sessionStorage.setItem(TINY_AI_HISTORY_KEY, JSON.stringify(tinyAiHistory.slice(-40)));
  } catch (e) { /* storage may be unavailable — chat still works for this session */ }
}

function tinyAiRenderHistory() {
  const body = document.getElementById("tiny-ai-body");
  body.innerHTML = "";

  // greeting bubble always shown first
  tinyAiAppendBubble("ai", tinyAiGreeting(), Date.now(), false);

  tinyAiHistory.forEach(m => tinyAiAppendBubble(m.role, m.text, m.ts, false));
  body.scrollTop = body.scrollHeight;
}

function tinyAiAppendBubble(role, text, ts, scroll) {
  const body = document.getElementById("tiny-ai-body");
  const row = document.createElement("div");
  row.className = `tiny-ai-row ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "tiny-ai-bubble";
  bubble.textContent = text;
  const time = document.createElement("div");
  time.className = "tiny-ai-time";
  time.textContent = tinyAiFormatTime(ts || Date.now());
  row.appendChild(bubble);
  row.appendChild(time);
  body.appendChild(row);
  if (scroll !== false) body.scrollTop = body.scrollHeight;
  return bubble;
}

function tinyAiClearChat() {
  tinyAiHistory = [];
  tinyAiSaveHistory();
  tinyAiRenderHistory();
}

/* ── QUICK PILLS ── */
const TINY_AI_PILLS = [
  "What's my AM routine?",
  "Foods for healthy skin?",
  "Can I mix retinol & vitamin C?",
  "What does niacinamide do?"
];
function tinyAiRenderPills() {
  const wrap = document.getElementById("tiny-ai-pills");
  wrap.innerHTML = TINY_AI_PILLS.map(p => `<button type="button" class="tiny-ai-pill">${tinyAiEsc(p)}</button>`).join("");
  wrap.querySelectorAll(".tiny-ai-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById("tiny-ai-input").value = btn.textContent;
      tinyAiSend();
    });
  });
}

function tinyAiEsc(str) {
  return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/* ── SEND / GROQ CALL ── */
async function tinyAiSend() {
  if (tinyAiBusy) return;
  const input = document.getElementById("tiny-ai-input");
  const msg = input.value.trim();
  if (!msg) return;
  input.value = "";

  const now = Date.now();
  tinyAiHistory.push({ role: "user", text: msg, ts: now });
  tinyAiAppendBubble("user", msg, now);
  tinyAiSaveHistory();

  tinyAiBusy = true;
  const sendBtn = document.getElementById("tiny-ai-send");
  sendBtn.disabled = true;
  const typingBubble = tinyAiAppendBubble("ai", "Typing…", Date.now());
  typingBubble.classList.add("tiny-ai-typing");

  const apiKey = tinyAiGetGroqKey();
  let reply = null;

  if (apiKey) {
    try {
      const res = await fetch(TINY_AI_GROQ_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: tinyAiGetGroqModel(),
          messages: [
            { role: "system", content: tinyAiBuildSystemPrompt() },
            ...tinyAiHistory.slice(-8).map(m => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text }))
          ],
          temperature: 0.7,
          max_tokens: 300
        })
      });
      if (!res.ok) throw new Error(`Groq API error ${res.status}`);
      const data = await res.json();
      reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || null;
    } catch (e) {
      reply = null;
    }
  }

  const isMaintenance = !reply;
  const finalText = isMaintenance ? TINY_AI_MAINTENANCE_MSG : reply;

  typingBubble.classList.remove("tiny-ai-typing");
  typingBubble.textContent = finalText;
  if (isMaintenance) typingBubble.classList.add("tiny-ai-maintenance");

  // only persist real AI replies to history, not maintenance notices,
  // so a later working request isn't confused by a broken-reply transcript
  if (!isMaintenance) {
    tinyAiHistory.push({ role: "ai", text: finalText, ts: Date.now() });
    tinyAiSaveHistory();
  }

  tinyAiBusy = false;
  sendBtn.disabled = false;
  const body = document.getElementById("tiny-ai-body");
  body.scrollTop = body.scrollHeight;
}

document.addEventListener("DOMContentLoaded", tinyAiInjectWidget);
