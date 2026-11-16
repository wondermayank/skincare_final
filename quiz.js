/* ===========================================================
   QUIZ WIZARD — collects profile answers, then redirects to dashboard
   =========================================================== */
const GENDER_OPTIONS = [
  { id:"female", name:"Female", icon:"venus" },
  { id:"male", name:"Male", icon:"mars" },
  { id:"non-binary", name:"Non-binary", icon:"users" },
  { id:"prefer-not-to-say", name:"Prefer not to say", icon:"user" }
];

let QUIZ_STEPS = [];
let qState = { step: 0, answers: { name:"", gender:null, skinType:null, skinIssues:[], hairType:null, unsuitable:[], preferences:[] } };

function buildQuizSteps(){
  QUIZ_STEPS = [
    { key:"name", title:"Let's set up your plan", subtitle:"Pick a name for your profile — this stays only in your own browser, no account or email needed.", type:"name" },
    { key:"gender", title:"What's your gender?", subtitle:"Helps tailor the tone of advice — entirely optional.", type:"single", options: GENDER_OPTIONS, required:false },
    { key:"skinType", title:"What's your skin type?", subtitle:"Pick what best matches how your skin usually feels by midday.", type:"single", options: DB_SKIN_TYPES.map(s=>({id:s.id,name:s.name,icon:s.icon})), required:true },
    { key:"skinIssues", title:"Any skin concerns?", subtitle:"Select all that apply, or skip if you don't have any in particular.", type:"multi", options: DB_SKIN_ISSUES.map(s=>({id:s.id,name:s.name,icon:s.icon})), required:false },
    { key:"hairType", title:"What's your hair & scalp type?", subtitle:"Pick the closest match — this sets your recommended wash frequency.", type:"single", options: DB_HAIR_TYPES.map(h=>({id:h.id,name:h.name,icon:h.icon})), required:true },
    { key:"unsuitable", title:"Anything NOT suitable for you?", subtitle:"Allergies, sensitivities, or ingredients/products you want the plan to avoid completely.", type:"multi", options: DB_UNSUITABLE_ITEMS.map(u=>({id:u.id,name:u.name})), required:false },
    { key:"preferences", title:"What do you like?", subtitle:"This shapes your routine pace and your makeup tutorial style.", type:"grouped", required:false },
    { key:"review", title:"Review your answers", type:"review" }
  ];
}

function qAnswer(key){ return qState.answers[key]; }
function qIsSelected(key, id){
  const v = qState.answers[key];
  return Array.isArray(v) ? v.includes(id) : v === id;
}
function qToggleSingle(key, id){ qState.answers[key] = id; renderQuizStep(); }
function qToggleMulti(key, id){
  const arr = qState.answers[key];
  const idx = arr.indexOf(id);
  if(idx >= 0) arr.splice(idx,1); else arr.push(id);
  renderQuizStep();
}
function qToggleGrouped(groupKey, id, group){
  const arr = qState.answers.preferences;
  if(group === "makeup-style"){
    DB_PREFERENCES.filter(p=>p.group==="makeup-style").forEach(p=>{
      const i = arr.indexOf(p.id); if(i>=0) arr.splice(i,1);
    });
    arr.push(id);
  } else {
    const idx = arr.indexOf(id);
    if(idx >= 0) arr.splice(idx,1); else arr.push(id);
  }
  renderQuizStep();
}

function qCanProceed(){
  const step = QUIZ_STEPS[qState.step];
  if(step.type === "name") return qState.answers.name.trim().length > 0;
  if(step.required) return !!qState.answers[step.key];
  return true;
}

const QZ_TINTS = ["blue","purple","green","pink","orange","teal","cyan","yellow","lime"];
const QZ_SKIN_TINT = { oily:"cyan", dry:"orange", combination:"purple", normal:"green", sensitive:"pink" };
let qDir = "fwd";

function qEsc(s){ return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function qQuestionCount(){ return QUIZ_STEPS.length - 1; } /* last step is the review */

function renderProgressDots(){
  const el = document.getElementById("progress-dots");
  if(!el) return;
  const total = qQuestionCount();
  const isReview = QUIZ_STEPS[qState.step].type === "review";
  const n = isReview ? total : qState.step + 1;
  el.setAttribute("role", "progressbar");
  el.setAttribute("aria-valuemin", "1");
  el.setAttribute("aria-valuemax", String(total));
  el.setAttribute("aria-valuenow", String(n));
  el.setAttribute("aria-label", isReview ? "Final step: review" : `Step ${n} of ${total}`);
  el.innerHTML = `
    <div class="qz-meta"><span>${isReview ? "Final step" : `Step <b>${n}</b> of ${total}`}</span><span>${isReview ? "Review" : Math.round(n / total * 100) + "%"}</span></div>
    <div class="qz-bar" aria-hidden="true"><i style="--w:${n / total * 100}%"></i></div>`;
}

function qTile(opt, selected, onclickJs, mode, size, tint, desc){
  const aria = mode === "multi" ? `aria-pressed="${selected}"` : `role="radio" aria-checked="${selected}"`;
  return `<button type="button" class="qz-tile${size === "sm" ? " sm" : ""}" onclick="${onclickJs}" ${aria}>
    <span class="qt-ico" style="--c:var(--${tint});--k:var(--${tint}-ink)">${icon(opt.icon || "sparkle")}</span>
    <span><span class="qt-name">${qEsc(opt.name)}</span>${desc ? `<span class="qt-desc" style="display:-webkit-box;margin-top:4px">${qEsc(desc)}</span>` : ""}</span>
    <span class="qt-check" aria-hidden="true">${icon("check")}</span>
  </button>`;
}

function chipHtml(opt, selected, onclickJs, mode) {
  const ariaAttr = mode === "multi" ? `aria-pressed="${selected}"` : `role="radio" aria-checked="${selected}"`;
  return `<button type="button" class="chip${selected ? ' is-selected' : ''}" onclick="${onclickJs}" ${ariaAttr}>${opt.name}</button>`;
}

function qDescFor(stepKey, o){
  if(stepKey === "skinType"){ const s = DB_SKIN_TYPES.find(x => x.id === o.id); return s ? s.description : ""; }
  if(stepKey === "hairType"){ const h = DB_HAIR_TYPES.find(x => x.id === o.id); return h ? `Wash about ${h.washPerWeek}x a week` : ""; }
  return "";
}

function renderQuizStep(){
  renderProgressDots();
  const step = QUIZ_STEPS[qState.step];
  const card = document.getElementById("quiz-card");
  let body = "";
  const head = `<h2 class="display-sm mb-sm">${step.title}</h2>${step.subtitle ? `<p class="body-light mb-md">${step.subtitle}</p>` : ""}`;

  if(step.type === "name"){
    body = `${head}
      <div class="field">
        <label for="quiz-name-input">Your name</label>
        <input id="quiz-name-input" type="text" placeholder="e.g. Asha" autocomplete="given-name" value="${qEsc(qState.answers.name)}" />
      </div>
      <p class="caption" id="name-hint"></p>`;
  } else if(step.type === "single" || step.type === "multi"){
    const multi = step.type === "multi";
    const compact = ["skinIssues","unsuitable","gender"].includes(step.key);
    const tiles = step.options.map((o, i) => {
      const tint = step.key === "skinType" ? (QZ_SKIN_TINT[o.id] || "blue")
                 : step.key === "unsuitable" ? "red"
                 : QZ_TINTS[i % QZ_TINTS.length];
      const opt = step.key === "unsuitable" ? { ...o, icon: "ban" } : o;
      const js = multi ? `qToggleMulti('${step.key}','${o.id}')` : `qToggleSingle('${step.key}','${o.id}')`;
      return qTile(opt, qIsSelected(step.key, o.id), js, multi ? "multi" : "single", compact && step.key !== "gender" ? "sm" : "", tint, qDescFor(step.key, o));
    }).join("");
    body = `${head}<div class="qz-grid${step.key === "unsuitable" ? " dense" : ""}" role="${multi ? "group" : "radiogroup"}" aria-label="${qEsc(step.title)}">${tiles}</div>`;
  } else if(step.type === "grouped"){
    const groups = [
      { key:"product-style", label:"Product Style", mode:"multi" },
      { key:"routine-style", label:"Routine Pace", mode:"multi" },
      { key:"makeup-style", label:"Makeup Style", mode:"single" }
    ];
    body = `${head}${groups.map(g => `
      <p class="label-uppercase mb-sm" style="margin-top:var(--sp-md);" id="qgroup-${g.key}">${g.label}</p>
      <div class="chip-group mb-md" role="${g.mode === 'single' ? 'radiogroup' : 'group'}" aria-labelledby="qgroup-${g.key}">
        ${DB_PREFERENCES.filter(p=>p.group===g.key).map(p =>
          chipHtml({id:p.id,name:p.name}, qState.answers.preferences.includes(p.id), `qToggleGrouped('preferences','${p.id}','${g.key}')`, g.mode)
        ).join("")}
      </div>`).join("")}`;
  } else if(step.type === "review"){
    const a = qState.answers;
    const skin = DB_SKIN_TYPES.find(s=>s.id===a.skinType);
    const hair = DB_HAIR_TYPES.find(h=>h.id===a.hairType);
    const issues = a.skinIssues.map(id => DB_SKIN_ISSUES.find(s=>s.id===id)?.name).filter(Boolean);
    const avoid = a.unsuitable.map(id => DB_UNSUITABLE_ITEMS.find(u=>u.id===id)?.name).filter(Boolean);
    const prefs = a.preferences.map(id => DB_PREFERENCES.find(p=>p.id===id)?.name).filter(Boolean);
    const gender = GENDER_OPTIONS.find(g=>g.id===a.gender);
    const row = (k, v, idx) => `<div class="qz-rv"><span class="k">${k}</span><span class="v">${qEsc(v)}</span><button type="button" onclick="qJump(${idx})" aria-label="Edit ${k}">${icon("edit")}</button></div>`;
    body = `${head.replace(step.title, step.title)}<p class="body-light mb-md">Here's what we'll build your plan from. You can change any of this later.</p>
      <div class="qz-review">
        ${row("Name", a.name || "-", 0)}
        ${row("Gender", gender ? gender.name : "Not specified", 1)}
        ${row("Skin type", skin ? skin.name : "-", 2)}
        ${row("Concerns", issues.length ? issues.join(", ") : "None selected", 3)}
        ${row("Hair", hair ? hair.name : "-", 4)}
        ${row("Avoiding", avoid.length ? avoid.join(", ") : "Nothing specified", 5)}
        ${row("Likes", prefs.length ? prefs.join(", ") : "None selected", 6)}
      </div>`;
  }

  const isFirst = qState.step === 0;
  const isReview = step.type === "review";
  const nextLabel = isReview ? "Generate My Care Plan" : "Next";
  const nextAction = isReview ? "qSubmit()" : "qGoNext()";
  const disabled = (!isReview && !qCanProceed()) ? "disabled" : "";

  card.innerHTML = `<div class="qz-step${qDir === "back" ? " back" : ""}">${body}
    <div class="qz-nav">
      <button type="button" class="btn btn-secondary" onclick="qGoBack()" ${isFirst ? "disabled" : ""}>Back</button>
      <button type="button" class="btn btn-primary" onclick="${nextAction}" ${disabled}>${nextLabel}</button>
    </div></div>`;

  if(step.type === "name"){
    const input = document.getElementById("quiz-name-input");
    input.addEventListener("input", function(){
      qState.answers.name = this.value;
      const hint = document.getElementById("name-hint");
      const existing = chStoreGetProfile(this.value);
      hint.textContent = existing ? `A saved profile for "${existing.name}" was found. Continuing will load and let you update those answers.` : "";
      const nb = document.querySelector('#quiz-card .qz-nav .btn-primary');
      if(this.value.trim()) nb.removeAttribute("disabled"); else nb.setAttribute("disabled","disabled");
    });
    input.addEventListener("keydown", function(e){ if(e.key === "Enter" && qCanProceed()) qGoNext(); });
  }
}

function qJump(i){ qDir = "back"; qState.step = i; renderQuizStep(); }

function qGoNext(){
  if(!qCanProceed()) return;
  if(qState.step === 0){
    const existing = chStoreGetProfile(qState.answers.name);
    if(existing){
      qState.answers = JSON.parse(JSON.stringify(existing));
    }
  }
  qDir = "fwd";
  qState.step = Math.min(qState.step + 1, QUIZ_STEPS.length - 1);
  renderQuizStep();
  document.getElementById("quiz-section").scrollIntoView({behavior:"smooth", block:"start"});
}
function qGoBack(){
  qDir = "back";
  qState.step = Math.max(qState.step - 1, 0);
  renderQuizStep();
}
function qSubmit(){
  const name = qState.answers.name.trim() || "Guest";
  const isNew = !chStoreGetProfile(name);
  const profile = {
    name,
    gender: qState.answers.gender,
    skinType: qState.answers.skinType,
    skinIssues: qState.answers.skinIssues,
    hairType: qState.answers.hairType,
    unsuitable: qState.answers.unsuitable,
    preferences: qState.answers.preferences,
    updatedAt: new Date().toISOString()
  };
  chStoreSaveProfile(profile);
  const skin = DB_SKIN_TYPES.find(s => s.id === profile.skinType);
  const hair = DB_HAIR_TYPES.find(h => h.id === profile.hairType);
  const chips = [];
  if(skin) chips.push(`<span class="chp-chip" style="--c:var(--blue);--k:var(--blue-ink)">${qEsc(skin.name)} skin</span>`);
  if(hair) chips.push(`<span class="chp-chip" style="--c:var(--purple);--k:var(--purple-ink)">${qEsc(hair.name)}</span>`);
  (profile.skinIssues || []).slice(0, 3).forEach(id => { const x = DB_SKIN_ISSUES.find(i => i.id === id); if(x) chips.push(`<span class="chp-chip" style="--c:var(--pink);--k:var(--pink-ink)">${qEsc(x.name)}</span>`); });
  chUI.flash(isNew ? "Profile created" : "Profile updated");
  const go = () => chUI.go("dashboard.html");
  chUI.popup({
    tone: "success", icon: "check",
    title: isNew ? `Profile created, ${name}!` : `Profile updated, ${name}!`,
    text: "Your weekly routine, hair plan and product picks are ready.",
    html: `<div class="chp-chips">${chips.join("")}</div>`,
    dismissible: false,
    actions: [
      { label: "View my plan", kind: "primary", close: false, onClick: go },
      { label: "Edit answers", kind: "secondary", onClick: function(){ try{ sessionStorage.removeItem("chFlash"); }catch(e){} qJump(0); } }
    ]
  });
}

document.addEventListener("DOMContentLoaded", function(){
  buildQuizSteps();
  if(new URLSearchParams(window.location.search).get("edit") === "true"){
    const current = chStoreGetCurrentProfile();
    if(current) qState.answers = JSON.parse(JSON.stringify(current));
  }
  renderQuizStep();
});
