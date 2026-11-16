/* Care Helper clay kit: loader, theme toggle, header menu, dock, sidebar, back to top. Source: design_ai.html */
(function(){
  var loader=document.getElementById('loader');
  function hideLoader(){ if(loader) loader.classList.add('hide'); }
  var skin=loader&&loader.classList.contains('loader-skin'),seen=false;
  try{ seen=sessionStorage.getItem('chLoaded')==='1'; sessionStorage.setItem('chLoaded','1'); }catch(e){}
  var minMs=(skin&&!seen)?2200:200;
  window.addEventListener('DOMContentLoaded',function(){ setTimeout(hideLoader,minMs); });
  setTimeout(hideLoader,minMs+1300);

  /* ---------- THEME ---------- */
  var themeBtn=document.getElementById('themeBtn');
  function syncIcons(){ var dark=document.documentElement.getAttribute('data-theme')==='dark'; if(themeBtn) themeBtn.setAttribute('aria-pressed',dark?'true':'false'); }
  syncIcons();
  if(themeBtn) themeBtn.addEventListener('click',function(){
    var de=document.documentElement,next=de.getAttribute('data-theme')==='dark'?'light':'dark';
    function apply(){ de.setAttribute('data-theme',next); try{ localStorage.setItem('theme',next); }catch(e){}
      var mt=document.getElementById('metaTheme'); if(mt) mt.setAttribute('content',next==='dark'?'#9A7AFB':'#70A1FC');
      var ms=document.getElementById('metaScheme'); if(ms) ms.setAttribute('content',next); syncIcons(); }
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!document.startViewTransition||reduce){ apply(); return; }
    var r=themeBtn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    var rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    de.classList.add('theme-swap');
    var t=document.startViewTransition(apply);
    t.ready.then(function(){ de.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+rad+'px at '+x+'px '+y+'px)']},{duration:650,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'}); });
    t.finished.then(function(){ de.classList.remove('theme-swap'); },function(){ de.classList.remove('theme-swap'); });
  });

  /* ---------- ACTIVE PAGE (header icons, menu, sidebar, dock) ---------- */
  var cur=document.body.getAttribute('data-page')||'';
  if(cur==='index') cur='dashboard';
  [].forEach.call(document.querySelectorAll('[data-page]'),function(el){
    if(el===document.body) return;
    if(el.getAttribute('data-page')===cur){ el.setAttribute('aria-current','page'); el.classList.add('active'); }
  });

  /* ---------- HEADER MENU (drop menu) ---------- */
  var ham=document.getElementById('hamBtn'), menu=document.getElementById('mobileMenu');
  function closeMenu(){ if(!menu||!ham) return; menu.classList.remove('open'); ham.setAttribute('aria-expanded','false'); }
  if(ham&&menu){
    ham.addEventListener('click',function(e){ e.stopPropagation(); var open=menu.classList.toggle('open'); ham.setAttribute('aria-expanded',open?'true':'false'); });
    menu.addEventListener('click',function(e){ e.stopPropagation(); if(e.target.closest('a')) closeMenu(); });
    document.addEventListener('click',closeMenu);
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&menu.classList.contains('open')){ closeMenu(); ham.focus(); } });
  }

  /* ---------- TOAST ---------- */
  var toast=document.getElementById('toast'),toastT;
  window.thunderSay=function(msg){ if(window.chUI) return chUI.toast(msg); if(!toast) return; toast.textContent=msg; toast.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(function(){ toast.classList.remove('show'); },1800); };

  /* ---------- FLOATING DOCK (below 1024px) ---------- */
  var dock=document.querySelector('.dock');
  if(dock){
    var ind=dock.querySelector('.dock-indicator');
    var btns=[].slice.call(dock.querySelectorAll('.dock-btn'));
    var active=btns.filter(function(b){ return b.getAttribute('aria-current')==='page'; })[0]||null;
    function place(){ if(!active){ ind.style.opacity='0'; return; } ind.style.opacity=''; ind.style.setProperty('--dx',(active.offsetLeft+(active.offsetWidth-ind.offsetWidth)/2)+'px'); }
    ind.classList.add('no-anim'); place(); void ind.offsetWidth; ind.classList.remove('no-anim');
    requestAnimationFrame(function(){ requestAnimationFrame(place); });
    window.addEventListener('resize',place);
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(place);
    btns.forEach(function(b){
      b.addEventListener('pointerdown',function(){ var r=document.createElement('span'); r.className='dock-ripple'; b.appendChild(r); setTimeout(function(){ r.remove(); },600); });
      b.addEventListener('click',function(){
        btns.forEach(function(o){ o.removeAttribute('aria-current'); });
        b.setAttribute('aria-current','page'); active=b; place();
        var href=b.getAttribute('data-href'); if(href){ if(window.chUI) chUI.go(href); else location.href=href; }
      });
    });
    var lastY=window.pageYOffset,tick=false;
    window.addEventListener('scroll',function(){
      if(tick) return; tick=true;
      requestAnimationFrame(function(){
        var y=window.pageYOffset,d=y-lastY;
        if(Math.abs(d)>8){ dock.classList.toggle('hide',d>0&&y>160); lastY=y; }
        if((window.innerHeight+y)>=document.documentElement.scrollHeight-4) dock.classList.remove('hide');
        tick=false;
      });
    },{passive:true});
  }

  /* ---------- SIDEBAR (1024px and up): icons, labels, open ---------- */
  var side=document.getElementById('sideNav');
  if(side){
    var tg=document.getElementById('sideToggle');
    var links=[].slice.call(side.querySelectorAll('.side-link'));
    links.forEach(function(a,i){ a.style.setProperty('--i',i); var t=a.querySelector('.side-text'); if(t) a.title=t.textContent; });
    var ST=['min','rail','open'],LBL={min:'Show sidebar icons',rail:'Show sidebar labels',open:'Hide sidebar'};
    var state=function(){ return side.classList.contains('open')?'open':side.classList.contains('min')?'min':'rail'; };
    var setState=function(n){ side.classList.toggle('min',n==='min'); side.classList.toggle('open',n==='open'); tg.setAttribute('aria-expanded',n==='min'?'false':'true'); tg.setAttribute('aria-label',LBL[n]); tg.title=LBL[n]; };
    setState('min');
    tg.addEventListener('click',function(e){ e.stopPropagation(); setState(ST[(ST.indexOf(state())+1)%3]); });
    document.addEventListener('click',function(e){ if(state()==='open'&&!side.contains(e.target)) setState('rail'); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&state()==='open'){ setState('rail'); tg.focus(); } });
    var ft=document.querySelector('footer.wmf');
    if(ft) new IntersectionObserver(function(es){ side.classList.toggle('gone',es[0].isIntersecting); }).observe(ft);
  }
  /* back to top (below 1024px): appears after scrolling */
  var tt=document.getElementById('toTop');
  if(tt){ var tk=false; var chk=function(){ tt.classList.toggle('show',window.pageYOffset>400); tk=false; };
    window.addEventListener('scroll',function(){ if(!tk){ tk=true; requestAnimationFrame(chk); } },{passive:true}); chk(); }

  /* ---------- HEADER hides on scroll down, returns on scroll up ---------- */
  var n=document.querySelector('.nav');
  if(n){ var l=window.scrollY,t=false;
    var f=function(){ var y=window.scrollY,d=y-l; if(Math.abs(d)>6){ n.classList.toggle('up',d>0&&y>120); l=y; if(n.classList.contains('up')) closeMenu(); } if(y<40) n.classList.remove('up'); t=false; };
    window.addEventListener('scroll',function(){ if(!t){ t=true; requestAnimationFrame(f); } },{passive:true}); }
})();
