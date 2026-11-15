/* ===========================================================
   ONBOARDING MODAL
   Shows on every page load when there's no saved profile yet
   (i.e. the quiz hasn't been completed). Reappears on every
   visit until a profile exists — by design, per product
   decision, since the quiz entry point was hard to discover
   from pages other than Home.

   Does not show on index.html itself (the quiz is already the
   focal point there) or on progress.html's lightbox-heavy flow
   isn't affected either way — it's gated purely by page id below.
   =========================================================== */

const ONBOARD_SKIP_PAGES = ["home"]; // pages where the modal would be redundant with on-page content

function onboardShouldShow() {
  const page = document.body.getAttribute("data-page");
  if (ONBOARD_SKIP_PAGES.includes(page)) return false;
  try {
    const profile = typeof chStoreGetCurrentProfile === "function" ? chStoreGetCurrentProfile() : null;
    return !profile;
  } catch (e) {
    return false; // if storage is unavailable for some reason, don't block the page
  }
}

function onboardInject() {
  if (!onboardShouldShow()) return;
  if (document.getElementById("onboard-overlay")) return;

  const overlay = document.createElement("div");
  overlay.className = "onboard-overlay";
  overlay.id = "onboard-overlay";
  overlay.innerHTML = `
    <div class="onboard-modal" role="dialog" aria-modal="true" aria-labelledby="onboard-title">
      <div class="onboard-hero">
        <button class="onboard-close" id="onboard-close-btn" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <div class="onboard-hero-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
        </div>
        <h2 id="onboard-title">Welcome to Care Helper</h2>
        <p>Answer 7 quick questions and we'll build your personalised routine — free, no account needed.</p>
      </div>
      <div class="onboard-body">
        <div class="onboard-feature-list">
          <div class="onboard-feature">
            <div class="onboard-feature-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
            </div>
            <div class="onboard-feature-text">
              <strong>Personalised weekly routine</strong>
              <span>Skincare, hair wash schedule, and makeup tips matched to you.</span>
            </div>
          </div>
          <div class="onboard-feature">
            <div class="onboard-feature-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
            </div>
            <div class="onboard-feature-text">
              <strong>Tiny Skincare AI</strong>
              <span>Ask any skincare or haircare question, any time.</span>
            </div>
          </div>
          <div class="onboard-feature">
            <div class="onboard-feature-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <div class="onboard-feature-text">
              <strong>Stays on your device</strong>
              <span>No login, no uploads — everything is stored locally in your browser.</span>
            </div>
          </div>
        </div>
        <div class="onboard-actions">
          <a href="index.html#quiz-section" class="btn btn-primary btn-block" id="onboard-start-btn">Start the Quiz</a>
          <button class="onboard-skip" id="onboard-skip-btn">Maybe later</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById("onboard-close-btn").addEventListener("click", onboardDismiss);
  document.getElementById("onboard-skip-btn").addEventListener("click", onboardDismiss);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) onboardDismiss();
  });
  document.addEventListener("keydown", onboardEscHandler);
}

function onboardEscHandler(e) {
  if (e.key === "Escape" && document.getElementById("onboard-overlay")) onboardDismiss();
}

function onboardDismiss() {
  const overlay = document.getElementById("onboard-overlay");
  if (overlay) overlay.remove();
  document.removeEventListener("keydown", onboardEscHandler);
  // intentionally NOT persisted anywhere — by design this modal returns on
  // the next page load/visit until a profile exists, per product decision
}

document.addEventListener("DOMContentLoaded", onboardInject);
