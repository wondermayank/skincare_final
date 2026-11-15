/* ===========================================================
   THEME + SERVICE WORKER: shared across all pages.
   The theme is set before first paint by the inline script in
   <head> and toggled by kit.js (header button). It is only ever
   'light' (blue) or 'dark' (purple), never the system setting.
   The loader is hidden by kit.js.
   =========================================================== */
(function(){
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  document.documentElement.setAttribute("data-theme", saved === "dark" ? "dark" : "light");
})();

/* Service worker registration: enables offline support + "Add to Home
   Screen". Safe no-op on hosts without HTTPS/SW support (e.g. plain http
   local file testing) since registration just fails silently there. */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function(){
    navigator.serviceWorker.register("sw.js").catch(function(){ /* offline support unavailable; app still works online */ });
  });
}
