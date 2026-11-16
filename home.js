/* ===========================================================
   HOME page rendering (icons, stat tiles, welcome-back card, count-up)
   =========================================================== */
document.addEventListener("DOMContentLoaded", function(){
  const i1 = document.getElementById("how-icon-1");
  const i2 = document.getElementById("how-icon-2");
  const i3 = document.getElementById("how-icon-3");
  if(i1) i1.innerHTML = icon("user", "icon-lg");
  if(i2) i2.innerHTML = icon("shield", "icon-lg");
  if(i3) i3.innerHTML = icon("calendar", "icon-lg");

  const total = DB_SKIN_PRODUCTS.length + DB_HAIR_PRODUCTS.length + DB_BATH_PRODUCTS.length + DB_MAKEUP_PRODUCTS.length;
  const stats = [
    { icon:"step-serum", count: DB_SKIN_PRODUCTS.length, label:"Skin Care Products" },
    { icon:"hair-wavy", count: DB_HAIR_PRODUCTS.length, label:"Hair Care Products" },
    { icon:"bath", count: DB_BATH_PRODUCTS.length, label:"Bath & Body Products" },
    { icon:"palette", count: DB_MAKEUP_PRODUCTS.length, label:"Makeup Products" }
  ];
  const grid = document.getElementById("stats-grid");
  if(grid){
    grid.innerHTML = stats.map(s => `
      <div class="stat-tile">
        ${icon(s.icon)}
        <b data-count-to="${s.count}">${s.count}</b>
        <span>${s.label}</span>
      </div>`).join("");
  }

  /* count-up (skipped for reduced motion) */
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function countUp(el, to){
    if(reduce || !("IntersectionObserver" in window)){ el.textContent = to; return; }
    el.textContent = "0";
    const io = new IntersectionObserver(es => {
      if(!es[0].isIntersecting) return; io.disconnect();
      const t0 = performance.now(), d = 900;
      (function step(t){
        const p = Math.min(1, (t - t0) / d);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if(p < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: .4 });
    io.observe(el);
  }
  document.querySelectorAll("[data-count-to]").forEach(el => countUp(el, +el.dataset.countTo));
  const bp = document.querySelector('[data-count="products"]');
  if(bp) countUp(bp, total);

  document.querySelectorAll("[data-go-quiz]").forEach(a => a.addEventListener("click", function(e){
    e.preventDefault();
    const q = document.getElementById("quiz-section");
    if(q) q.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }));

  /* welcome back */
  const current = chStoreGetCurrentProfile();
  const banner = document.getElementById("welcome-back");
  if(current && banner){
    const skin = DB_SKIN_TYPES.find(s => s.id === current.skinType);
    const hair = DB_HAIR_TYPES.find(h => h.id === current.hairType);
    const chip = (ic, txt, c) => `<span style="--c:var(--${c});--k:var(--${c}-ink)">${icon(ic)}${chUI.esc(txt)}</span>`;
    banner.className = "welcome-card";
    banner.innerHTML = `
      <span class="wc-av" style="${chAvStyle(current.name)}" aria-hidden="true">${chUI.esc(chProfileInitial(current.name))}</span>
      <div class="wc-copy">
        <h2>Welcome back, ${chUI.esc(current.name)}</h2>
        <p>You already have a saved care plan.</p>
        <div class="wc-chips">
          ${skin ? chip(skin.icon, skin.name + " skin", "blue") : ""}
          ${hair ? chip(hair.icon, hair.name, "purple") : ""}
        </div>
      </div>
      <div class="wc-actions">
        <a href="dashboard.html" class="btn btn-primary btn-sm">View My Plan</a>
        <button type="button" class="btn btn-secondary btn-sm" id="wc-new">Start Over / New Profile</button>
      </div>`;
    document.getElementById("wc-new").addEventListener("click", function(){
      const q = document.getElementById("quiz-section");
      if(q) q.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  }
});
