/* ===========================================================
   TINY SKINCARE AI — floating chat widget (Groq-only, via proxy)
   Visual pattern: launcher bubble (bottom-right) that opens a
   slide-up chat panel with a gradient header, name-aware greeting,
   quick-suggestion pills, bubble history with timestamps, and a
   "Clear chat" link — same shape as the Luna app's widget, themed
   in Thunder light-blue (#6699FB) instead of pink.

   Groq-only: there is no local fallback. If the proxy isn't
   configured, or a request fails, the widget shows a single
   maintenance notice in the chat instead of a normal reply.

   The Groq API key is never present in this file or in the page.
   It lives server-side as a Vercel environment variable and is
   used only inside /api/chat.js (a serverless function). This
   script just calls that same-origin endpoint.
   =========================================================== */

const TINY_AI_PROXY_ENDPOINT = "/api/chat";
const TINY_AI_HISTORY_KEY = "tinyAiChatHistory";
const TINY_AI_MAINTENANCE_MSG = "Tiny AI is currently under maintenance. Please check back soon!";
const TINY_AI_DAILY_LIMIT_KEY = "tinyAiDailyUsage";
const TINY_AI_DAILY_LIMIT = 10;
const TINY_AI_LIMIT_MSG = "You've reached today's limit of 10 messages. Tiny AI will be ready again tomorrow!";

let tinyAiHistory = [];
let tinyAiOpen = false;
let tinyAiBusy = false;

function tinyAiTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function tinyAiGetUsageToday() {
  try {
    const raw = JSON.parse(localStorage.getItem(TINY_AI_DAILY_LIMIT_KEY) || "null");
    if (raw && raw.day === tinyAiTodayKey()) return raw.count;
    return 0;
  } catch (e) {
    return 0;
  }
}

function tinyAiIncrementUsageToday() {
  const count = tinyAiGetUsageToday() + 1;
  try {
    localStorage.setItem(TINY_AI_DAILY_LIMIT_KEY, JSON.stringify({ day: tinyAiTodayKey(), count }));
  } catch (e) { /* storage unavailable — limit just won't persist across reloads this session */ }
  return count;
}

function tinyAiRemainingToday() {
  return Math.max(0, TINY_AI_DAILY_LIMIT - tinyAiGetUsageToday());
}

function tinyAiUpdateUsageIndicator() {
  const el = document.getElementById("tiny-ai-usage");
  const sendBtn = document.getElementById("tiny-ai-send");
  if (!el) return;
  const remaining = tinyAiRemainingToday();
  if (remaining <= 0) {
    el.textContent = "Daily limit reached — resets tomorrow.";
    if (sendBtn) sendBtn.disabled = true;
  } else if (remaining <= 3) {
    el.textContent = `${remaining} message${remaining === 1 ? "" : "s"} left today.`;
    if (sendBtn) sendBtn.disabled = false;
  } else {
    el.textContent = "General education, not medical advice.";
    if (sendBtn) sendBtn.disabled = false;
  }
}

function tinyAiGetName() {
  try {
    const profile = typeof chStoreGetCurrentProfile === "function" ? chStoreGetCurrentProfile() : null;
    return (profile && profile.name) ? profile.name : null;
  } catch (e) { return null; }
}

function tinyAiLookupNames(db, ids) {
  // safe lookup: db may be undefined on pages that don't load that DB file (e.g. colors.html),
  // and ids may be missing/empty on an incomplete profile — degrade to [] rather than throwing
  if (typeof db === "undefined" || !Array.isArray(db) || !Array.isArray(ids) || ids.length === 0) return [];
  return ids
    .map(id => {
      const match = db.find(item => item.id === id);
      return match ? match.name : null;
    })
    .filter(Boolean);
}

function tinyAiGetProfileContext() {
  try {
    const profile = typeof chStoreGetCurrentProfile === "function" ? chStoreGetCurrentProfile() : null;
    if (!profile) return null;

    const skinTypeLabel = profile.skinType
      ? `${profile.skinType.charAt(0).toUpperCase()}${profile.skinType.slice(1)} skin`
      : null;

    const skinIssueNames = tinyAiLookupNames(typeof DB_SKIN_ISSUES !== "undefined" ? DB_SKIN_ISSUES : undefined, profile.skinIssues);
    const hairMatch = (typeof DB_HAIR_TYPES !== "undefined" && Array.isArray(DB_HAIR_TYPES))
      ? DB_HAIR_TYPES.find(h => h.id === profile.hairType) : null;
    const hairLabel = hairMatch ? hairMatch.name : null;
    const preferenceNames = tinyAiLookupNames(typeof DB_PREFERENCES !== "undefined" ? DB_PREFERENCES : undefined, profile.preferences);

    return {
      name: profile.name || null,
      skinTypeLabel,
      skinIssueNames,
      hairLabel,
      preferenceNames
    };
  } catch (e) {
    return null;
  }
}

function tinyAiGetPhaseLabel() {
  const ctx = tinyAiGetProfileContext();
  return (ctx && ctx.skinTypeLabel) ? ctx.skinTypeLabel : null;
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
  const ctx = tinyAiGetProfileContext();

  let profileLine = "";
  if (ctx) {
    const parts = [];
    if (ctx.skinTypeLabel) parts.push(ctx.skinTypeLabel.toLowerCase());
    if (ctx.skinIssueNames.length) parts.push(`dealing with ${ctx.skinIssueNames.join(", ").toLowerCase()}`);
    if (ctx.hairLabel) parts.push(`${ctx.hairLabel.toLowerCase()}`);
    if (ctx.preferenceNames.length) parts.push(`prefers ${ctx.preferenceNames.join(", ").toLowerCase()}`);
    if (parts.length) profileLine = ` The user has ${parts.join("; ")}.`;
  }

  const name = tinyAiGetName();
  return `You are Tiny, the small and friendly skincare AI, a friendly, honest skincare and haircare advisor with a background in dermatology science, built into the Care Helper app${name ? ` for a user named ${name}` : ""}.${profileLine} Give concise, science-backed answers grounded in real ingredient science, tailored to the user's profile above when relevant. Avoid hype and fads. If evidence for something is weak or mixed, say so plainly. You are not a substitute for a dermatologist — say so for anything that sounds like a medical condition. Max 3 sentences per answer.`;
}

/* ── WIDGET DOM ── */
function tinyAiInjectWidget() {
  if (document.getElementById("tiny-ai-root")) return;

  const root = document.createElement("div");
  root.id = "tiny-ai-root";
  root.innerHTML = `
    <div id="tiny-ai-panel" class="tiny-ai-panel" hidden>
      <div class="tiny-ai-topbar"><div class="tiny-ai-head"><span class="tiny-ai-head-name">Tiny</span><span class="tiny-ai-live" role="status"><i class="tiny-ai-live-dot" aria-hidden="true"></i>Tiny is live</span></div></div>
      <div class="tiny-ai-body" id="tiny-ai-body"></div>
      <div class="tiny-ai-pills" id="tiny-ai-pills"></div>
      <div class="tiny-ai-inputbar">
        <input type="text" id="tiny-ai-input" placeholder="Ask Tiny anything…" aria-label="Ask Tiny" autocomplete="off">
        <button id="tiny-ai-send" class="tiny-ai-send-btn" aria-label="Send">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>
      <div class="tiny-ai-footerbar">
        <span class="tiny-ai-disclaimer" id="tiny-ai-usage">General education, not medical advice.</span>
        <button class="tiny-ai-clear" id="tiny-ai-clear">Clear chat</button>
      </div>
    </div>
    <button id="tiny-ai-launcher" class="tiny-ai-launcher" aria-label="Open Tiny, live skincare AI" aria-expanded="false">
      <svg class="tiny-ai-launcher-icon-open" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
      <svg class="tiny-ai-launcher-icon-close" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" hidden><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      <span class="tiny-ai-launcher-badge" aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9z"/><path d="M19 14l.9 2.6 2.6.9-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z"/></svg></span>
    </button>
  `;
  document.body.appendChild(root);

  document.getElementById("tiny-ai-launcher").addEventListener("click", tinyAiToggle);
  document.getElementById("tiny-ai-send").addEventListener("click", tinyAiSend);
  document.getElementById("tiny-ai-clear").addEventListener("click", tinyAiClearChat);
  document.getElementById("tiny-ai-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") tinyAiSend();
  });

  // close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && tinyAiOpen) tinyAiClose();
  });

  // close when clicking outside the widget
  document.addEventListener("click", (e) => {
    if (!tinyAiOpen) return;
    const widgetRoot = document.getElementById("tiny-ai-root");
    if (widgetRoot && !widgetRoot.contains(e.target)) tinyAiClose();
  });

  tinyAiLoadHistory();
  tinyAiRenderPills();
  tinyAiRenderHistory();
  tinyAiUpdateUsageIndicator();
}

function tinyAiToggle() {
  tinyAiOpen = !tinyAiOpen;
  const panel = document.getElementById("tiny-ai-panel");
  const launcher = document.getElementById("tiny-ai-launcher");
  panel.hidden = !tinyAiOpen;
  panel.classList.toggle("tiny-ai-panel-open", tinyAiOpen);
  launcher.setAttribute("aria-expanded", String(tinyAiOpen));
  launcher.querySelector(".tiny-ai-launcher-icon-open").hidden = tinyAiOpen;
  launcher.querySelector(".tiny-ai-launcher-icon-close").hidden = !tinyAiOpen;
  if (tinyAiOpen) {
    const body = document.getElementById("tiny-ai-body");
    body.scrollTop = body.scrollHeight;
    document.getElementById("tiny-ai-input").focus();
  }
}

function tinyAiClose() {
  if (!tinyAiOpen) return;
  tinyAiToggle();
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

/* ── PROXY CALL WITH RETRY ──
   Retries transient failures (network errors, 502/503 from our own
   proxy — which usually mean a momentary Groq hiccup) with short
   backoff. Does NOT retry 429 (rate limited) or 4xx client errors,
   since retrying those just wastes attempts on a failure that won't
   resolve itself. */
const TINY_AI_RETRY_DELAYS_MS = [400, 900]; // up to 2 retries after the first attempt

async function tinyAiCallProxy(apiMessages) {
  const attempts = TINY_AI_RETRY_DELAYS_MS.length + 1;

  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetch(TINY_AI_PROXY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages })
      });

      if (res.ok) {
        const data = await res.json();
        if (data && data.reply) return data.reply;
        return null; // 200 but malformed body — not worth retrying
      }

      if (res.status === 429 || (res.status >= 400 && res.status < 500)) {
        return null; // client-side error or rate limited — retrying won't help
      }
      // else: 5xx-ish — fall through to retry
    } catch (e) {
      // network error — fall through to retry
    }

    if (attempt < TINY_AI_RETRY_DELAYS_MS.length) {
      await new Promise(r => setTimeout(r, TINY_AI_RETRY_DELAYS_MS[attempt]));
    }
  }

  return null;
}

/* ── SEND / GROQ CALL ── */
async function tinyAiSend() {
  if (tinyAiBusy) return;
  const input = document.getElementById("tiny-ai-input");
  const msg = input.value.trim();
  if (!msg) return;

  if (tinyAiRemainingToday() <= 0) {
    input.value = "";
    tinyAiAppendBubble("ai", TINY_AI_LIMIT_MSG, Date.now());
    tinyAiUpdateUsageIndicator();
    return;
  }

  input.value = "";

  const now = Date.now();
  tinyAiHistory.push({ role: "user", text: msg, ts: now });
  tinyAiAppendBubble("user", msg, now);
  tinyAiSaveHistory();
  tinyAiIncrementUsageToday();
  tinyAiUpdateUsageIndicator();

  tinyAiBusy = true;
  const sendBtn = document.getElementById("tiny-ai-send");
  sendBtn.disabled = true;
  const typingBubble = tinyAiAppendBubble("ai", "Typing…", Date.now());
  typingBubble.classList.add("tiny-ai-typing");

  const apiMessages = [
    { role: "system", content: tinyAiBuildSystemPrompt() },
    ...tinyAiHistory.slice(-8).map(m => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text }))
  ];

  let reply = null;
  try {
    reply = await tinyAiCallProxy(apiMessages);
  } catch (e) {
    reply = null;
  }

  const isMaintenance = !reply;
  const finalText = isMaintenance ? TINY_AI_MAINTENANCE_MSG : reply;

  typingBubble.classList.remove("tiny-ai-typing");
  typingBubble.textContent = finalText;
  if (isMaintenance) { typingBubble.classList.add("tiny-ai-maintenance"); var _l=document.querySelector(".tiny-ai-live"); if(_l){ _l.classList.add("is-resting"); _l.lastChild.textContent="Tiny is resting"; } } else { var _l2=document.querySelector(".tiny-ai-live"); if(_l2){ _l2.classList.remove("is-resting"); _l2.lastChild.textContent="Tiny is live"; } }

  // only persist real AI replies to history, not maintenance notices,
  // so a later working request isn't confused by a broken-reply transcript
  if (!isMaintenance) {
    tinyAiHistory.push({ role: "ai", text: finalText, ts: Date.now() });
    tinyAiSaveHistory();
  }

  tinyAiBusy = false;
  sendBtn.disabled = false;
  tinyAiUpdateUsageIndicator();
  const body = document.getElementById("tiny-ai-body");
  body.scrollTop = body.scrollHeight;
}

document.addEventListener("DOMContentLoaded", tinyAiInjectWidget);
