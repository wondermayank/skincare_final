/* ===========================================================
   RITUAL AI — Groq-powered skincare chat assistant.
   Key/model are injected at deploy time via meta tags
   (same pattern as the Luna app): GitHub Actions sed-replaces
   __GROQ_API_KEY__ / __GROQ_MODEL__ in index.html before publish.
   Falls back to a local, rule-based reply bank if no key is present
   or the request fails — the chat always works, online or not.
   =========================================================== */

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

function chGetGroqKey() {
  const meta = document.querySelector('meta[name="groq-key"]');
  return (meta && meta.content && meta.content !== "__GROQ_API_KEY__") ? meta.content : null;
}
function chGetGroqModel() {
  const meta = document.querySelector('meta[name="groq-model"]');
  return (meta && meta.content && meta.content !== "__GROQ_MODEL__") ? meta.content : "llama-3.3-70b-versatile";
}

const chChatHistory = [];

function chBuildSystemPrompt(profile) {
  const skinType = profile && profile.skinType ? profile.skinType : "unknown";
  const issues = (profile && profile.skinIssues && profile.skinIssues.length) ? profile.skinIssues.join(", ") : "none stated";
  const hairType = profile && profile.hairType ? profile.hairType : "unknown";
  return `You are Ritual AI, a friendly, honest skincare and haircare advisor with a background in dermatology science, built into the Care Helper app. The user has ${skinType} skin, concerns: ${issues}, hair/scalp type: ${hairType}. Give concise, science-backed answers grounded in real ingredient science. Avoid hype and fads. If evidence for something is weak or mixed, say so plainly. You are not a substitute for a dermatologist — say so for anything that sounds like a medical condition (persistent cystic acne, suspicious moles, infections). Max 3 sentences per answer.`;
}

async function chSendChatMessage(userText, profile) {
  chChatHistory.push({ role: "user", content: userText });

  const apiKey = chGetGroqKey();
  let reply = "";

  if (apiKey) {
    try {
      const res = await fetch(GROQ_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: chGetGroqModel(),
          messages: [
            { role: "system", content: chBuildSystemPrompt(profile) },
            ...chChatHistory.slice(-8)
          ],
          temperature: 0.7,
          max_tokens: 300
        })
      });
      const data = await res.json();
      reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "";
    } catch (e) {
      reply = "";
    }
  }

  if (!reply) reply = chGetLocalReply(userText);

  chChatHistory.push({ role: "assistant", content: reply });
  return reply;
}

function chGetLocalReply(msg) {
  const m = msg.toLowerCase();
  if (m.includes("retinol")) return "Retinol (vitamin A) is the gold-standard anti-ageing active with decades of clinical evidence. Start low (0.025%) twice a week and build up over months. Always pair with SPF the next morning — it increases photosensitivity.";
  if (m.includes("niacinamide")) return "Niacinamide (vitamin B3) is one of the most versatile, well-tolerated actives. At 5% it visibly minimises pores and regulates sebum; at 10% it helps with hyperpigmentation. It pairs well with almost everything else in a routine.";
  if (m.includes("vitamin c") || m.includes("ascorbic")) return "L-Ascorbic Acid is the most bioavailable form of vitamin C for skin. It brightens, helps protect against UV-induced damage, and supports collagen production. It's unstable, so store it in a cool, dark place.";
  if (m.includes("spf") || m.includes("sunscreen")) return "SPF is the single most evidence-backed anti-ageing step there is. Apply it after moisturiser, use SPF 30+ daily, and reapply roughly every two hours of direct sun. Mineral SPF (zinc oxide) suits sensitive skin well.";
  if (m.includes("hyaluronic") || m.includes(" ha ") || m.endsWith(" ha")) return "Hyaluronic acid holds up to 1000x its weight in water — it's a hydration magnet, not a moisturiser on its own. Apply to damp skin and seal it with a moisturiser, especially in dry climates.";
  if (m.includes("ceramide")) return "Ceramides are the lipids that hold your skin barrier together. If your skin is dry or sensitive, they're often depleted — ceramide moisturisers (with cholesterol and fatty acids) directly restore that barrier function.";
  if (m.includes("order") || m.includes("layer") || m.includes("sequence")) return "Go thin to thick: cleanser, toner, serum, eye cream, moisturiser, then SPF in the morning. Wait 30-60 seconds between steps. SPF always goes last in the morning — never apply moisturiser over it.";
  if (m.includes("acne") || m.includes("breakout") || m.includes("pimple")) return "For acne, salicylic acid (BHA) penetrates pores to dissolve the sebum and dead-cell mixture, and niacinamide helps calm inflammation. Avoid heavy, comedogenic oils. If breakouts are cystic or hormonal, a dermatologist is more effective than anything over the counter.";
  if (m.includes("hair") || m.includes("scalp") || m.includes("shampoo")) return "Wash frequency depends mostly on scalp oil production, not hair texture — oily scalps need more frequent washing, dry or coily hair needs less. Focus shampoo at the roots and conditioner from mid-length to ends.";
  if (m.includes("dark circle")) return "Caffeine and vitamin K can help temporarily constrict blood vessels and reduce puffiness, but genetics and thin under-eye skin play a big role too. Gently pat — never rub — products into that area.";
  if (m.includes("pregnan")) return "Pregnancy changes which actives are considered safe — retinoids and high-dose salicylic acid are typically avoided, while azelaic acid, vitamin C, and niacinamide are generally considered fine. Always confirm with your doctor before starting anything new.";
  return "Good question — for anything specific to your situation, a dermatologist is the most reliable source. As a general rule: stick to evidence-backed actives, introduce one new product at a time, and give each at least 4-6 weeks before judging the results.";
}
