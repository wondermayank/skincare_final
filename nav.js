/* ===========================================================
   NAV — shared header rendering across all pages, including
   the profile switcher dropdown (top-right).
   =========================================================== */
function chRenderNav(activePage){
  const brand = document.querySelector(".brand");
  if(brand){
    brand.innerHTML = icon("sparkles") + " Care Helper";
  }
  const navLinks = document.getElementById("nav-links");
  if(navLinks){
    const links = [
      { href: "home.html", label: "Home", key: "home" },
      { href: "dashboard.html", label: "My Routine", key: "dashboard" },
      { href: "products.html", label: "Product Library", key: "products" },
      { href: "ingredients.html", label: "Ingredient Science", key: "ingredients", secondary: true },
      { href: "colors.html", label: "Colour Finder", key: "colors", secondary: true },
      { href: "progress.html", label: "Progress Log", key: "progress", secondary: true }
    ];
    navLinks.innerHTML = links.map(l =>
      `<a href="${l.href}" class="nav-link${l.secondary ? ' nav-link--secondary' : ''}${l.key===activePage ? ' active' : ''}">${l.label}</a>`
    ).join("");
  }

  chRenderProfileSwitcher();
  chRenderThemeIcon();
}

/* ── PROFILE SWITCHER ── */
function chProfileInitial(name){
  return (name || "?").trim().charAt(0).toUpperCase() || "?";
}

function chRenderProfileSwitcher(){
  const navActions = document.getElementById("nav-actions");
  if (!navActions) return;

  const current = (typeof chStoreGetCurrentProfile === "function") ? chStoreGetCurrentProfile() : null;

  navActions.innerHTML = `
    <div class="profile-switcher" id="profile-switcher">
      <button class="profile-pill" id="profile-pill-btn" aria-haspopup="true" aria-expanded="false" aria-label="Switch profile">
        <span class="profile-avatar">${chProfileInitial(current && current.name)}</span>
        <span class="profile-pill-name">${current ? chEscNav(current.name) : "Set up"}</span>
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <div class="profile-dropdown" id="profile-dropdown" hidden></div>
    </div>
    <button id="theme-toggle-btn" class="theme-toggle" onclick="chToggleTheme()" aria-label="Toggle dark mode"></button>
  `;

  const pillBtn = document.getElementById("profile-pill-btn");
  pillBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    chToggleProfileDropdown();
  });

  document.addEventListener("click", (e) => {
    const switcher = document.getElementById("profile-switcher");
    const dropdown = document.getElementById("profile-dropdown");
    if (dropdown && !dropdown.hidden && switcher && !switcher.contains(e.target)) {
      chCloseProfileDropdown();
    }
  });

  document.addEventListener("keydown", (e) => {
    const dropdown = document.getElementById("profile-dropdown");
    if (e.key === "Escape" && dropdown && !dropdown.hidden) chCloseProfileDropdown();
  });

  chRenderThemeIcon();
}

function chEscNav(str){
  return String(str || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function chToggleProfileDropdown(){
  const dropdown = document.getElementById("profile-dropdown");
  if (!dropdown) return;
  if (dropdown.hidden) chOpenProfileDropdown();
  else chCloseProfileDropdown();
}

function chOpenProfileDropdown(){
  const dropdown = document.getElementById("profile-dropdown");
  const pillBtn = document.getElementById("profile-pill-btn");
  if (!dropdown) return;

  const users = (typeof chStoreGetUsers === "function") ? chStoreGetUsers() : {};
  const currentProfile = (typeof chStoreGetCurrentProfile === "function") ? chStoreGetCurrentProfile() : null;
  const currentName = currentProfile ? currentProfile.name.toLowerCase() : null;
  const profiles = Object.values(users);

  let html = "";
  if (profiles.length) {
    html += `<div class="profile-dropdown-section">
      <div class="profile-dropdown-label">Your profiles</div>
      ${profiles.map(p => `
        <div class="profile-row${p.name.toLowerCase() === currentName ? ' is-current' : ''}" data-name="${chEscNav(p.name)}">
          <span class="profile-avatar">${chProfileInitial(p.name)}</span>
          <span class="profile-row-name">${chEscNav(p.name)}</span>
          ${p.name.toLowerCase() === currentName ? '<span class="profile-row-meta">Active</span>' : ''}
          <button class="profile-row-delete" data-delete="${chEscNav(p.name)}" aria-label="Delete profile ${chEscNav(p.name)}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
          </button>
        </div>
      `).join("")}
    </div>
    <div class="profile-dropdown-divider"></div>`;
  } else {
    html += `<div class="profile-dropdown-empty">No saved profiles yet.</div>
    <div class="profile-dropdown-divider"></div>`;
  }

  html += `<div class="profile-dropdown-action" id="profile-add-new">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
    Add new profile
  </div>`;

  dropdown.innerHTML = html;
  dropdown.hidden = false;
  pillBtn.setAttribute("aria-expanded", "true");

  dropdown.querySelectorAll(".profile-row").forEach(row => {
    row.addEventListener("click", (e) => {
      if (e.target.closest(".profile-row-delete")) return;
      chSwitchProfile(row.dataset.name);
    });
  });
  dropdown.querySelectorAll(".profile-row-delete").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      chDeleteProfileFromNav(btn.dataset.delete);
    });
  });
  const addNew = document.getElementById("profile-add-new");
  if (addNew) addNew.addEventListener("click", () => {
    if (typeof chStoreClearCurrent === "function") chStoreClearCurrent();
    window.location.href = "home.html";
  });
}

function chCloseProfileDropdown(){
  const dropdown = document.getElementById("profile-dropdown");
  const pillBtn = document.getElementById("profile-pill-btn");
  if (dropdown) dropdown.hidden = true;
  if (pillBtn) pillBtn.setAttribute("aria-expanded", "false");
}

function chSwitchProfile(name){
  if (typeof chStoreSetCurrent === "function") chStoreSetCurrent(name);
  // land on the dashboard for the newly active profile
  window.location.href = "dashboard.html";
}

function chDeleteProfileFromNav(name){
  if (!confirm(`Delete the profile "${name}"? This can't be undone.`)) return;
  const wasCurrent = (typeof chStoreGetCurrentProfile === "function" && chStoreGetCurrentProfile())
    ? chStoreGetCurrentProfile().name.toLowerCase() === name.toLowerCase() : false;
  if (typeof chStoreDeleteProfile === "function") chStoreDeleteProfile(name);
  if (wasCurrent) {
    window.location.href = "home.html";
  } else {
    chOpenProfileDropdown(); // re-render in place
  }
}

document.addEventListener("DOMContentLoaded", function(){
  chRenderNav(document.body.getAttribute("data-page"));
});
