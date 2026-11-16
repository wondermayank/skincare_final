/* ===========================================================
   WELCOME POPUP (animated clay popup, first thing a new visitor sees)
   - Other pages: shows on every load until a profile exists (product decision).
   - Home: shows once per session, after the loader finishes.
   Starts the quiz or lets the person close it.
   =========================================================== */
function onboardHasProfile(){
  try { return !!(typeof chStoreGetCurrentProfile === "function" && chStoreGetCurrentProfile()); }
  catch (e) { return true; } /* storage unavailable: do not block the page */
}

function onboardShow(){
  if (typeof chUI === "undefined" || onboardHasProfile()) return;
  const isHome = document.body.getAttribute("data-page") === "home";
  if (isHome) {
    try { if (sessionStorage.getItem("chWelcomeSeen") === "1") return; sessionStorage.setItem("chWelcomeSeen", "1"); } catch (e) {}
  }
  const feat = (i, ic, c, t, d) => `<div class="chp-feat" style="--i:${i};--c:var(--${c});--k:var(--${c}-ink)"><span class="fi">${icon(ic)}</span><div><b>${t}</b><span>${d}</span></div></div>`;
  chUI.popup({
    tone: "primary", icon: "sparkle",
    title: "Welcome to Care Helper",
    text: "Answer 7 quick questions and we'll build your personalised routine. Free, no account needed.",
    html: `<div class="chp-feats">
      ${feat(0, "calendar", "blue", "Personalised weekly routine", "Skincare, hair wash schedule and makeup tips matched to you.")}
      ${feat(1, "chat", "purple", "Tiny Skincare AI", "Ask any skincare or haircare question, any time.")}
      ${feat(2, "lock", "green", "Stays on your device", "No login, no uploads. Everything is stored in your browser.")}
    </div>`,
    actions: [
      { label: "Start the Quiz", kind: "primary", close: false, onClick: function(close){
          close();
          if (isHome) { const q = document.getElementById("quiz-section"); if (q) q.scrollIntoView({ behavior: "smooth" }); }
          else chUI.go("index.html#quiz-section");
        } },
      { label: "Maybe later", kind: "ghost" }
    ]
  });
}

document.addEventListener("DOMContentLoaded", function(){
  const isHome = document.body.getAttribute("data-page") === "home";
  setTimeout(onboardShow, isHome ? 2600 : 900);
});
