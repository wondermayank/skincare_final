/* ===========================================================
   UI HELPERS (shared on every page)
   - chUI.toast(msg, opts)   small pill message above the dock
   - chUI.popup(opts)        animated clay popup (welcome, success, switch)
   - chUI.confirm(opts)      popup with Cancel / Confirm, returns a Promise
   - chUI.flash(msg, type)   queue a toast for the NEXT page (after a redirect)
   - chUI.reveal(root)       fade cards in as they scroll into view
   - chUI.go(href)           page-to-page fade, then navigate
   Motion is skipped when the person prefers reduced motion.
   =========================================================== */
(function(){
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var de = document.documentElement;
  de.classList.add("js");
  if (!reduce) de.classList.add("motion-ok");

  function esc(s){
    return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }
  function svg(inner, cls){
    return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }
  var GLYPH = {
    check:  '<path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1"/>',
    x:      '<path d="M18 6 6 18M6 6l12 12"/>',
    info:   '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alert:  '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.6h.01"/>',
    sparkle:'<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9z"/><path d="M19 15l.9 2.6 2.6.9-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z"/>',
    swap:   '<path d="M7 4 3 8l4 4"/><path d="M3 8h14"/><path d="m17 20 4-4-4-4"/><path d="M21 16H7"/>',
    trash:  '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    user:   '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
  };
  function glyph(name, cls){ return svg(GLYPH[name] || GLYPH.info, cls); }

  /* ---------- TOAST ---------- */
  var toastEl, toastT;
  function getToast(){
    toastEl = document.getElementById("toast");
    if (!toastEl){
      toastEl = document.createElement("div");
      toastEl.id = "toast"; toastEl.className = "toast";
      toastEl.setAttribute("role","status"); toastEl.setAttribute("aria-live","polite");
      document.body.appendChild(toastEl);
    }
    return toastEl;
  }
  function toast(msg, opts){
    opts = opts || {};
    var type = opts.type || "success";
    var el = getToast();
    var g = opts.icon || (type === "success" ? "check" : type === "warn" ? "alert" : type === "error" ? "x" : "info");
    el.className = "toast toast-" + type;
    el.innerHTML = '<span class="t-ico">' + glyph(g) + '</span><span class="t-msg">' + esc(msg) + "</span>";
    void el.offsetWidth;
    el.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function(){ el.classList.remove("show"); }, opts.ms || 2600);
  }

  /* ---------- POPUP ---------- */
  var current = null;
  function focusables(root){
    return [].slice.call(root.querySelectorAll('a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])'))
      .filter(function(n){ return n.offsetParent !== null; });
  }
  function popup(o){
    o = o || {};
    if (current) current.close(true);
    var prev = document.activeElement;
    var id = "chp" + Math.random().toString(36).slice(2, 7);
    var ov = document.createElement("div");
    ov.className = "chp-ov";
    var tone = o.tone || "primary";
    var dismiss = o.dismissible !== false;
    var iconHtml = o.iconHtml || glyph(o.icon || "sparkle", o.icon === "check" ? "chp-check" : "");
    var acts = (o.actions || []).map(function(a, i){
      var cls = "btn " + (a.kind === "secondary" ? "btn-secondary" : a.kind === "danger" ? "btn-danger" : a.kind === "ghost" ? "btn-soft" : "btn-primary");
      return '<button type="button" class="' + cls + '" data-i="' + i + '">' + esc(a.label) + "</button>";
    }).join("");
    ov.innerHTML =
      '<div class="chp-card chp-' + esc(tone) + (o.className ? " " + esc(o.className) : "") + '"' + (o.vars ? ' style="' + esc(o.vars) + '"' : "") + ' role="dialog" aria-modal="true" aria-labelledby="' + id + '-t" tabindex="-1">' +
        (dismiss ? '<button type="button" class="chp-x" aria-label="Close">' + glyph("x") + "</button>" : "") +
        (o.avatars ? '<div class="chp-swap" aria-hidden="true">' + o.avatars + "</div>"
                   : '<div class="chp-ico" aria-hidden="true"><i class="chp-ring"></i><i class="chp-ring r2"></i>' + iconHtml + "</div>") +
        '<h2 id="' + id + '-t">' + esc(o.title || "") + "</h2>" +
        (o.text ? '<p class="chp-text">' + esc(o.text) + "</p>" : "") +
        (o.html ? '<div class="chp-body">' + o.html + "</div>" : "") +
        (acts ? '<div class="chp-acts">' + acts + "</div>" : "") +
        (o.autoClose ? '<i class="chp-bar" style="animation-duration:' + o.autoClose + 'ms"></i>' : "") +
      "</div>";
    document.body.appendChild(ov);
    de.classList.add("chp-open");
    var card = ov.firstChild, closed = false, timer;
    requestAnimationFrame(function(){ ov.classList.add("in"); });

    function close(silent){
      if (closed) return; closed = true;
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey, true);
      ov.classList.remove("in"); ov.classList.add("out");
      de.classList.remove("chp-open");
      var done = function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); };
      if (reduce) done(); else setTimeout(done, 260);
      if (current && current.el === ov) current = null;
      if (!silent){ try{ if (prev && prev.focus) prev.focus(); }catch(e){} if (o.onClose) o.onClose(); }
    }
    function onKey(e){
      if (e.key === "Escape" && dismiss){ e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === "Tab"){
        var f = focusables(card); if (!f.length){ e.preventDefault(); return; }
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKey, true);
    ov.addEventListener("mousedown", function(e){ if (e.target === ov && dismiss) close(); });
    var x = card.querySelector(".chp-x"); if (x) x.addEventListener("click", function(){ close(); });
    [].forEach.call(card.querySelectorAll(".chp-acts .btn"), function(b){
      b.addEventListener("click", function(){
        var a = o.actions[+b.getAttribute("data-i")];
        if (a && a.onClick) a.onClick(close);
        if (!a || a.close !== false) close();
      });
    });
    if (o.autoClose){ timer = setTimeout(function(){ close(); if (o.onAuto) o.onAuto(); }, o.autoClose); }
    setTimeout(function(){
      var pref = card.querySelector(".chp-acts .btn-primary, .chp-acts .btn-danger") || card.querySelector(".chp-acts .btn") || card;
      try{ pref.focus({ preventScroll: true }); }catch(e){}
    }, 60);
    current = { close: close, el: ov };
    return current;
  }

  function confirmBox(o){
    o = o || {};
    return new Promise(function(resolve){
      var settled = false;
      function done(v){ if (!settled){ settled = true; resolve(v); } }
      popup({
        tone: o.tone || "danger", icon: o.icon || "trash", title: o.title, text: o.text,
        actions: [
          { label: o.cancel || "Cancel", kind: "secondary", onClick: function(){ done(false); } },
          { label: o.ok || "Confirm", kind: o.tone === "primary" ? "primary" : "danger", onClick: function(){ done(true); } }
        ],
        onClose: function(){ done(false); }
      });
    });
  }

  /* ---------- FLASH (toast on the next page) ---------- */
  function flash(msg, type){
    try{ sessionStorage.setItem("chFlash", JSON.stringify({ m: msg, t: type || "success" })); }catch(e){}
  }
  function showFlash(){
    try{
      var raw = sessionStorage.getItem("chFlash");
      if (!raw) return;
      sessionStorage.removeItem("chFlash");
      var f = JSON.parse(raw);
      setTimeout(function(){ toast(f.m, { type: f.t }); }, 650);
    }catch(e){}
  }

  /* ---------- SCROLL REVEAL ---------- */
  var SEL = ".card,.bt,.sec-head,.how-card,.hx-stat,.ingredient-card,.faq-item,.pcard,.tl-item,.cmp,.welcome-card,.stat-tile,.wash-day,.tone-swatch,.palette-chip,.outfit-item,.fitz-card,.qz-note,[data-rv]";
  var io = null;
  function setupIO(){
    if (io || !("IntersectionObserver" in window)) return;
    io = new IntersectionObserver(function(entries){
      var n = 0;
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        var el = en.target; io.unobserve(el);
        el.style.transitionDelay = Math.min(n++, 6) * 55 + "ms";
        el.classList.add("in");
        setTimeout(function(){ el.classList.remove("rv", "in"); el.style.transitionDelay = ""; }, 1000);
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -4% 0px" });
  }
  function reveal(root){
    if (reduce || !("IntersectionObserver" in window)) return;
    setupIO();
    [].forEach.call((root || document).querySelectorAll(SEL), function(el){
      if (el.__rv || el.closest(".quiz-card-wrap,.chp-ov,.tiny-ai-panel,.no-rv,.dock,.nav,footer")) return;
      el.__rv = true;
      el.classList.add("rv");
      io.observe(el);
    });
  }
  function watchMain(){
    var m = document.querySelector("main");
    if (!m || reduce || !("MutationObserver" in window)) return;
    var t;
    new MutationObserver(function(){ clearTimeout(t); t = setTimeout(function(){ reveal(m); }, 30); })
      .observe(m, { childList: true, subtree: true });
  }

  /* ---------- PAGE TRANSITIONS ---------- */
  function go(href){
    if (reduce){ location.href = href; return; }
    de.classList.add("pg-leave");
    setTimeout(function(){ location.href = href; }, 210);
  }
  document.addEventListener("click", function(e){
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    var h = a.getAttribute("href");
    if (!h || h.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(h)) return;
    var u; try{ u = new URL(a.href, location.href); }catch(err){ return; }
    if (u.origin !== location.origin) return;
    if (u.pathname === location.pathname && u.search === location.search) return;
    e.preventDefault();
    go(a.href);
  });
  window.addEventListener("pageshow", function(e){ if (e.persisted) de.classList.remove("pg-leave"); });

  /* ---------- THEME TOAST ---------- */
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest("#themeBtn");
    if (!b) return;
    setTimeout(function(){
      var dark = de.getAttribute("data-theme") === "dark";
      toast(dark ? "Dark mode on" : "Light mode on", { type: "info", icon: dark ? "sparkle" : "info", ms: 1800 });
    }, 120);
  });

  document.addEventListener("DOMContentLoaded", function(){
    reveal(document);
    watchMain();
    showFlash();
  });

  window.chUI = { toast: toast, popup: popup, confirm: confirmBox, flash: flash, reveal: reveal, go: go, esc: esc, glyph: glyph, reduce: reduce };
})();
