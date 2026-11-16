/* ===========================================================
   NAV: profile menu (top-right avatar) for the clay header.
   The header, drop menu, sidebar and dock are static markup in
   each page; kit.js drives them. This file only fills the
   profile menu and handles open, close, keys and switching.
   =========================================================== */
const CH_AV_COLORS = ["purple","blue","green","pink","orange","teal"];
function chEscNav(str){
  return String(str || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function chProfileInitial(name){
  return (name || "?").trim().charAt(0).toUpperCase() || "?";
}
function chAvStyle(name){
  const s = String(name || "?");
  let n = 0; for (let i = 0; i < s.length; i++) n = (n + s.charCodeAt(i)) % 97;
  const c = CH_AV_COLORS[n % CH_AV_COLORS.length];
  return "--c:var(--" + c + ");--k:var(--" + c + "-ink)";
}
const CH_I = {
  check: '<path d="m5 12 5 5 9-10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
};
function chSvg(k){ return '<svg aria-hidden="true" viewBox="0 0 24 24">' + CH_I[k] + '</svg>'; }

const chPop = { home: null };
function chIsPhone(){ return window.matchMedia("(max-width:640px)").matches; }

function chRenderNav(){
  const btn = document.getElementById("pmBtn");
  const panel = document.getElementById("pmMenu");
  if (!btn || !panel) return;
  chRenderProfileButton();
  chPop.home = panel.parentNode;

  btn.addEventListener("click", (e) => { e.stopPropagation(); chIsPopOpen() ? chClosePop() : chOpenPop(); });
  panel.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", () => chClosePop());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && chIsPopOpen()) { e.preventDefault(); chClosePop(true); } });
  window.addEventListener("resize", () => chClosePop());
  window.addEventListener("scroll", () => { if (chIsPhone() && chIsPopOpen()) chClosePop(); }, { passive: true });
  btn.addEventListener("keydown", (e) => {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !chIsPopOpen()) { e.preventDefault(); chOpenPop(); }
  });
  panel.addEventListener("keydown", (e) => {
    const items = Array.from(panel.querySelectorAll('[role="menuitem"]'));
    const i = items.indexOf(document.activeElement), k = e.key;
    if (!items.length) return;
    if (k === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    else if (k === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    else if (k === "Home") { e.preventDefault(); items[0].focus(); }
    else if (k === "End") { e.preventDefault(); items[items.length - 1].focus(); }
    else if (k === "Tab") chClosePop();
  });
}

function chRenderProfileButton(){
  const current = (typeof chStoreGetCurrentProfile === "function") ? chStoreGetCurrentProfile() : null;
  const av = document.getElementById("pmAv"), nm = document.getElementById("pmName");
  if (av) { av.textContent = chProfileInitial(current && current.name); av.setAttribute("style", chAvStyle(current && current.name)); }
  if (nm) nm.textContent = current ? current.name : "Set up";
  const btn = document.getElementById("pmBtn");
  if (btn) btn.setAttribute("aria-label", current ? "Profiles, active: " + current.name : "Profiles, set up your first profile");
}

function chIsPopOpen(){ const p = document.getElementById("pmMenu"); return !!(p && p.classList.contains("open")); }

function chBuildPop(){
  const panel = document.getElementById("pmMenu");
  const users = (typeof chStoreGetUsers === "function") ? chStoreGetUsers() : {};
  const current = (typeof chStoreGetCurrentProfile === "function") ? chStoreGetCurrentProfile() : null;
  const cur = current ? current.name.toLowerCase() : null;
  const profiles = Object.values(users);
  let h = '<div class="mi-who"><span class="av" style="' + chAvStyle(current && current.name) + ';width:42px;height:42px;border:0">' +
    chEscNav(chProfileInitial(current && current.name)) + '</span><div><b>' + (current ? chEscNav(current.name) : "No profile yet") +
    '</b><small>' + (current ? "Active profile" : "Take the quiz to create one") + '</small></div></div>';
  h += '<div class="mi-sep" role="separator"></div>';
  if (profiles.length) {
    h += profiles.map(p => {
      const isCur = p.name.toLowerCase() === cur;
      return '<div class="mi-row' + (isCur ? ' is-current' : '') + '">' +
        '<button class="mi" type="button" role="menuitem" data-switch="' + chEscNav(p.name) + '"' + (isCur ? ' aria-current="true"' : '') + '>' +
        '<span class="av mi-av" style="' + chAvStyle(p.name) + '">' + chEscNav(chProfileInitial(p.name)) + '</span>' +
        '<span class="mi-name">' + chEscNav(p.name) + '</span>' + (isCur ? '<span class="mi-meta">' + chSvg("check") + 'Active</span>' : '') + '</button>' +
        '<button class="mi-del" type="button" role="menuitem" data-delete="' + chEscNav(p.name) + '" aria-label="Delete profile ' + chEscNav(p.name) + '">' + chSvg("trash") + '</button></div>';
    }).join("");
  } else {
    h += '<p class="mi-empty">No saved profiles yet.</p>';
  }
  h += '<div class="mi-sep" role="separator"></div>';
  h += '<button class="mi" type="button" role="menuitem" id="pmAdd">' + chSvg("plus") + 'Add new profile</button>';
  h += '<button class="mi" type="button" role="menuitem" id="pmTheme">' + chSvg("moon") + 'Switch theme</button>';
  panel.innerHTML = h;
  panel.querySelectorAll("[data-switch]").forEach(b => b.addEventListener("click", () => {
    if (b.getAttribute("aria-current")) { chClosePop(true); return; }
    chSwitchProfile(b.dataset.switch);
  }));
  panel.querySelectorAll("[data-delete]").forEach(b => b.addEventListener("click", (e) => { e.stopPropagation(); chDeleteProfileFromNav(b.dataset.delete); }));
  const add = document.getElementById("pmAdd");
  if (add) add.addEventListener("click", () => {
    if (typeof chStoreClearCurrent === "function") chStoreClearCurrent();
    window.location.href = "index.html";
  });
  const th = document.getElementById("pmTheme");
  if (th) th.addEventListener("click", () => { chClosePop(); const t = document.getElementById("themeBtn"); if (t) t.click(); });
}

function chOpenPop(){
  const btn = document.getElementById("pmBtn"), panel = document.getElementById("pmMenu");
  if (!btn || !panel) return;
  document.dispatchEvent(new Event("click")); // closes the header drop menu
  chBuildPop();
  if (chIsPhone()) {
    // the header is a glass bar, so on phones the panel moves to <body> and spans the screen with a 16px gutter
    document.body.appendChild(panel);
    panel.classList.add("pfx");
    let t = btn.getBoundingClientRect().bottom + 10;
    if (innerHeight - t < 300) t = Math.max(80, innerHeight - 420);
    panel.style.top = t + "px";
    panel.style.maxHeight = Math.max(220, innerHeight - t - 16) + "px";
  }
  panel.classList.add("open");
  btn.setAttribute("aria-expanded", "true");
  const first = panel.querySelector('[role="menuitem"]'); if (first) first.focus();
}

function chClosePop(focusBtn){
  const btn = document.getElementById("pmBtn"), panel = document.getElementById("pmMenu");
  if (!btn || !panel || !panel.classList.contains("open")) return;
  panel.classList.remove("open");
  btn.setAttribute("aria-expanded", "false");
  if (panel.classList.contains("pfx") && chPop.home) {
    panel.classList.remove("pfx"); panel.style.top = ""; panel.style.maxHeight = "";
    chPop.home.appendChild(panel);
  }
  if (focusBtn) btn.focus();
}

function chSwitchProfile(name){
  const cur = (typeof chStoreGetCurrentProfile === "function") ? chStoreGetCurrentProfile() : null;
  chClosePop();
  const arrow = '<svg class="chp-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const av = (n, cls) => '<span class="chp-av ' + cls + '" style="' + chAvStyle(n) + '">' + chEscNav(chProfileInitial(n)) + '</span>';
  const proceed = function(){
    if (typeof chStoreSetCurrent === "function") chStoreSetCurrent(name);
    if (window.chUI) chUI.flash("Profile switched");
    if (window.chUI) chUI.go("dashboard.html"); else window.location.href = "dashboard.html";
  };
  if (!window.chUI) { proceed(); return; }
  /* save the choice now, so closing the popup never leaves the old profile half-active */
  if (typeof chStoreSetCurrent === "function") chStoreSetCurrent(name);
  chUI.flash("Profile switched");
  chUI.popup({
    tone: "primary",
    avatars: (cur ? av(cur.name, "from") + arrow : "") + av(name, "to"),
    title: "Switched to " + name,
    text: "Loading " + name + "'s care plan.",
    dismissible: false,
    autoClose: 1400,
    onAuto: function(){ chUI.go("dashboard.html"); },
    actions: [{ label: "Open plan now", kind: "primary", close: false, onClick: function(){ chUI.go("dashboard.html"); } }]
  });
}

function chDeleteProfileFromNav(name){
  const run = function(){
    const wasCurrent = (typeof chStoreGetCurrentProfile === "function" && chStoreGetCurrentProfile())
      ? chStoreGetCurrentProfile().name.toLowerCase() === name.toLowerCase() : false;
    if (typeof chStoreDeleteProfile === "function") chStoreDeleteProfile(name);
    if (wasCurrent) { if (window.chUI) chUI.flash("Profile deleted", "info"); window.location.href = "index.html"; return; }
    chRenderProfileButton(); chBuildPop();
    if (window.chUI) chUI.toast("Profile deleted", { type: "info", icon: "trash" });
    const f = document.querySelector("#pmMenu [role=menuitem]"); if (f) f.focus();
  };
  if (!window.chUI) { if (confirm('Delete the profile "' + name + '"? This can\'t be undone.')) run(); return; }
  chClosePop();
  chUI.confirm({ title: "Delete " + name + "?", text: "This profile and its answers will be removed from this device. This can't be undone.", ok: "Delete profile" })
    .then(function(ok){ if (ok) run(); });
}

document.addEventListener("DOMContentLoaded", function(){ chRenderNav(); });
