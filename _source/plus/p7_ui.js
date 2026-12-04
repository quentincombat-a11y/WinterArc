/* ---------- PROFIL SPORTIF : sports, objectifs, modules affichés ---------- */
const PX_WHY = [["noter", "Juste noter mes séances"], ["forme", "Garder la forme"], ["gras", "Perdre du gras"], ["muscle", "Prendre du muscle"], ["force", "Gagner en force"], ["course", "Préparer une course"], ["sport", "Progresser dans mon sport"], ["sante", "Santé et bien-être"], ["aucun", "Pas d'objectif particulier"]];
const PX_MODS = [["muscu", "Musculation"], ["cardio", "Cardio et sports"], ["nutrition", "Nutrition"], ["poids", "Poids"], ["plans", "Plans d'objectif"]];
const PXF = { d: null, msg: "" };
function pxMods(){ const m = (state.profile && state.profile.sp && state.profile.sp.mods) || {}; const o = {}; PX_MODS.forEach(([k]) => o[k] = m[k] !== false); return o }
function viewSportProfile(){
  const sp = PXF.d || (PXF.d = JSON.parse(JSON.stringify(Object.assign({ why: [], sports: [], mods: {} }, (state.profile || {}).sp || {}))));
  const mods = Object.assign({}, pxMods(), sp.mods);
  return `<section class="card"><h2>Mon profil sportif</h2><span class="meta">Ces réponses adaptent l'appli : sports proposés en premier, modules affichés sur l'accueil. Tout reste modifiable ici.</span>
    <div class="field"><label>Pourquoi tu utilises l'appli (plusieurs choix)</label><div class="chips">${PX_WHY.map(([k, l]) => `<button class="chip ${sp.why.includes(k) ? "on" : ""}" data-pxfwhy="${k}">${l}</button>`).join("")}</div></div>
    <div class="field"><label>Mes sports</label><input type="search" id="px-fsq" placeholder="Chercher un sport" value="${pxEsc(PXF.q || "")}" autocomplete="off">
      <div class="chips">${Object.entries(SPORTS).filter(([k, d]) => k !== "autre" && (!PXF.q || PX_NORM(d.n).includes(PX_NORM(PXF.q)) || sp.sports.includes(k))).map(([k, d]) => `<button class="chip ${sp.sports.includes(k) ? "on" : ""}" data-pxfsport="${k}">${esc(d.n)}</button>`).join("")}</div></div>
    <div class="field"><label>Ce que je veux voir</label>${PX_MODS.map(([k, l]) => `<label class="cchk"><input type="checkbox" data-pxfmod="${k}" ${mods[k] ? "checked" : ""}> ${l}</label>`).join("")}<span class="meta">Un module masqué garde toutes ses données et revient dès que tu le réactives.</span></div>
    ${PXF.msg ? `<span class="notice ok">${esc(PXF.msg)}</span>` : ""}
    <button class="btn" data-pxfsave="1">Enregistrer</button></section>`;
}
async function pxSaveSportProfile(){
  const P = Object.assign({}, state.profile || {}); P.sp = { why: PXF.d.why, sports: PXF.d.sports, mods: Object.assign({}, pxMods(), PXF.d.mods) };
  state.profile = P; try{ await saveProfile() }catch(e){} PXF.msg = "Profil sportif enregistré."; pxApplyMods(); render();
}
function pxApplyMods(){ const m = pxMods(); PX_MODS.forEach(([k]) => document.documentElement.classList.toggle("nomod-" + k, !m[k])) }

/* ---------- navigation : nouveaux écrans ---------- */
Object.assign(NAV_GROUP, { exos: "seance", messeances: "seance", plans: "seance", routines: "seance", nutriplan: "jour" });
trainHead = function(cur){ return segHTML([["seance", "Séance"], ["messeances", "Mes séances"], ["exos", "Exercices"], ["plans", "Plans"], ["routines", "Échauffements"], ["atlas", "Muscles"], ["trainhist", "Historique"], ["records", "Records"]], cur).replace('class="useg"', 'class="useg wide"') };
suiviHead = function(cur){ return segHTML([["jour", "Aujourd'hui"], ["journee", "Bilan"], ["nutriplan", "Plan repas"], ["suivihist", "Historique"]], cur).replace('class="useg"', 'class="useg wide"') };
const PX_VIEWS = { exos: () => trainHead("exos") + viewExLib(false), messeances: () => trainHead("messeances") + viewMesSeances(), plans: () => trainHead("plans") + viewPlans(), routines: () => trainHead("routines") + viewRoutines(), nutriplan: () => suiviHead("nutriplan") + viewNutriPlan() };
const _pxRender = render;
render = function(){
  pxApplyMods();
  const T_ = state.tab, act0 = document.activeElement, aid0 = act0 && act0.id, pos0 = act0 && act0.selectionStart;
  if(!PX_VIEWS[T_]){ _pxRender(); pxAfter(); if(aid0 && /^px-/.test(aid0)){ const el = document.getElementById(aid0); if(el && el !== document.activeElement){ el.focus(); try{ if(pos0 != null) el.setSelectionRange(pos0, pos0) }catch(e){} } } return }
  try{ registerCustoms() }catch(e){}
  const k = state.sel;
  document.getElementById("dateLabel").textContent = fmtLong.format(parseKey(k));
  document.getElementById("goToday").hidden = k === todayKey();
  document.getElementById("daynav").hidden = true;
  document.querySelectorAll(".tab").forEach(b => b.setAttribute("aria-current", b.dataset.tab === navGroupOf(T_) ? "page" : "false"));
  try{ updateBell() }catch(e){}
  app.classList.remove("home");
  const y = (document.getElementById("scroller") || {}).scrollTop, act = document.activeElement, aid = act && act.id, pos = act && act.selectionStart;
  app.innerHTML = pxSafe(PX_VIEWS[T_]);
  if(aid){ const el = document.getElementById(aid); if(el && /^(px-|pxp-|pxf-|pxs-)/.test(aid)){ el.focus(); try{ if(pos != null) el.setSelectionRange(pos, pos) }catch(e){} } }
  pxAfter();
  if(T_ === "routines") pxRoutTick();
};
function pxAfter(){ try{ pxFillPhotos() }catch(e){} const on = document.querySelector(".useg.wide button.on"); if(on && on.scrollIntoView){ const p = on.parentElement; p.scrollLeft = on.offsetLeft - p.clientWidth / 2 + on.clientWidth / 2 } }
const _pxViewAccueil = viewAccueil;
viewAccueil = function(){ let h = _pxViewAccueil(); try{ const c = pxModOK("plans") ? pxPlanCardHTML() : ""; if(c){ const i = h.indexOf('<section class="card hcard sesscard"'); h = i >= 0 ? h.slice(0, i) + c + h.slice(i) : c + h } }catch(e){ console.warn(e) } return h };
function pxModOK(k){ return pxMods()[k] }
const _pxViewProfil = viewProfil;
viewProfil = function(){
  const back = `<button class="back" data-psub="">‹ Profil</button>`;
  if(state.psub === "sportstats") return back + pxSafe(viewSportStats);
  if(state.psub === "sportprof") return back + pxSafe(viewSportProfile);
  let h = _pxViewProfil();
  if(!state.psub){ h = h.replace('<span class="lbl">Analyses</span><div class="pmenu">', `<span class="lbl">Analyses</span><div class="pmenu"><button class="prow" data-psub="sportstats"><img src="icons/i-trophy.webp" alt=""><span><b>Sports : statistiques</b><span class="meta">Heures par sport, matchs, victoires, volume d'activité</span></span><span class="chev">›</span></button>`);
    h = h.replace('<span class="lbl">Programme et réglages</span><div class="pmenu">', `<span class="lbl">Programme et réglages</span><div class="pmenu"><button class="prow" data-psub="sportprof"><img src="icons/i-muscle.webp" alt=""><span><b>Mon profil sportif</b><span class="meta">Mes sports, mes objectifs, modules affichés</span></span><span class="chev">›</span></button>`) }
  return h;
};

/* ---------- événements ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-pxopen],[data-pxclose],[data-pxzone],[data-pxreset],[data-pxmore],[data-pxpick],[data-pxpickdone],[data-pxpickcancel],[data-pxpickopen],[data-pxaddto],[data-pxaddnew],[data-pxaddcust],[data-pxtr],"
    + "[data-pxednew],[data-pxedit],[data-pxedclose],[data-pxedsave],[data-pxmv],[data-pxdup],[data-pxdel],[data-pxsets],[data-pxlink],[data-pxcolor],[data-pxstart],[data-pxdupl],[data-pxsharec],[data-pxcsv],[data-pxarch],[data-pxunarch],[data-pxcopy],[data-pxshareclose],[data-pxready],[data-pximp],[data-pximpok],[data-pximpcancel],[data-pximpfix],[data-pxtpl],"
    + "[data-pxstat],[data-psub2],[data-pxrout],[data-pxroutgo],[data-pxroutstop],[data-pxroutnav],[data-pxroutpause],"
    + "[data-pxpswim],[data-pxpm],[data-pxpnew],[data-pxpclose],[data-pxpgoal],[data-pxpday],[data-pxplong],[data-pxpgen],[data-pxpics],[data-pxpstop],[data-pxpreact],[data-pxplight],[data-pxprecalc],[data-pxprecalcok],[data-pxprun],"
    + "[data-pxng1],[data-pxng2],[data-pxndiet],[data-pxnmeals],[data-pxngen],[data-pxnday],[data-pxnadd],[data-pxfwhy],[data-pxfsport],[data-pxfsave]");
  if(!t) return;
  const d = t.dataset; e.stopImmediatePropagation(); e.preventDefault();
  try{ pxClick(t, d) }catch(err){ console.warn(err); PXS.flash = "Action impossible : " + (err.message || err); render() }
}, true);
function pxClick(t, d){
  /* bibliothèque */
  if(d.pxopen != null){ PX.open = d.pxopen; PX.addto = ""; render(); toTop(); return }
  if(d.pxclose){ PX.open = ""; render(); return }
  if(d.pxzone != null){ PX.zone = PX.zone === d.pxzone ? "" : d.pxzone; PX.limit = 60; render(); return }
  if(d.pxreset){ PX.q = ""; PX.zone = ""; PX.cat = ""; PX.eq = ""; PX.lvl = ""; render(); return }
  if(d.pxmore){ PX.limit += 60; render(); return }
  if(d.pxtr){ pxTranslate(d.pxtr); return }
  if(d.pxaddto){ PX.addto = PX.addto === d.pxaddto ? "" : d.pxaddto; render(); return }
  if(d.pxaddnew){ pxEdOpen(null, [d.pxaddnew]); render(); toTop(); return }
  if(d.pxaddcust){ const [cid, xid] = d.pxaddcust.split("|"); pxEdOpen(cid, [xid]); render(); toTop(); return }
  if(d.pxpickopen){ PX.pick = { sel: [] }; PX.q = ""; PX.zone = ""; PX.cat = ""; PX.eq = ""; PX.lvl = ""; PX.limit = 60; render(); toTop(); return }
  if(d.pxpick){ const s = PX.pick.sel, i = s.indexOf(d.pxpick); if(i >= 0) s.splice(i, 1); else s.push(d.pxpick); render(); return }
  if(d.pxpickdone){ PX.pick.sel.forEach(id => { const ex = pxNewEx(id); if(ex) PXS.ed.doc.ex.push(ex) }); PX.pick = null; render(); return }
  if(d.pxpickcancel){ PX.pick = null; render(); return }
  /* éditeur */
  if(d.pxednew){ PXS.flash = ""; pxEdOpen(null, []); render(); toTop(); return }
  if(d.pxedit){ PXS.flash = ""; pxEdOpen(d.pxedit, []); render(); toTop(); return }
  if(d.pxedclose){ PXS.ed = null; render(); return }
  if(d.pxedsave){ pxEdSave(d.pxedsave === "start"); return }
  const ex = PXS.ed && PXS.ed.doc.ex;
  if(d.pxmv){ const [i, s] = d.pxmv.split("|").map(Number), j = i + s; if(ex[j]){ [ex[i], ex[j]] = [ex[j], ex[i]]; if(ex[i].block !== ex[j].block){ const b = ex[i].block; ex[i].block = ex[j].block; ex[j].block = b } } render(); return }
  if(d.pxdup){ const i = +d.pxdup; ex.splice(i + 1, 0, Object.assign({}, ex[i], { grp: "" })); render(); return }
  if(d.pxdel){ ex.splice(+d.pxdel, 1); render(); return }
  if(d.pxsets){ const [i, s] = d.pxsets.split("|").map(Number); ex[i].sets = Math.max(1, Math.min(20, (+ex[i].sets || 1) + s)); render(); return }
  if(d.pxlink){ const i = +d.pxlink, a = ex[i], b = ex[i + 1]; if(a.grp && b.grp === a.grp){ b.grp = "" } else { const g = a.grp || ("g" + Date.now().toString(36)); a.grp = g; b.grp = g } pxRelink(PXS.ed.doc); render(); return }
  if(d.pxcolor){ PXS.ed.doc.color = d.pxcolor; render(); return }
  /* liste des séances */
  if(d.pxstart){ pxStartCustom(d.pxstart); return }
  if(d.pxdupl){ const c = state.customs[d.pxdupl]; if(!c) return; const id = uid(), doc = Object.assign(JSON.parse(JSON.stringify(c)), { name: (c.name + " (copie)").slice(0, 40), ts: Date.now() }); state.customs[id] = doc; putDoc("customs", id, doc).then(() => { registerCustoms(); PXS.flash = "Séance dupliquée."; render() }); return }
  if(d.pxsharec){ const c = state.customs[d.pxsharec]; if(!c) return; const code = pxEncodeShare(c); PXS.share = location.protocol.startsWith("http") && window.WA_CONFIG ? location.origin + location.pathname + "?seance=" + encodeURIComponent(code) + "\n\n" + code : code; render(); toTop(); return }
  if(d.pxshareclose){ PXS.share = ""; render(); return }
  if(d.pxcopy){ const el = document.getElementById(d.pxcopy); if(!el) return; try{ navigator.clipboard.writeText(el.value).then(() => { t.textContent = "Copié" }, () => { el.select(); t.textContent = "Sélectionné : copie-le" }) }catch(x){ el.select() } return }
  if(d.pxcsv){ const c = state.customs[d.pxcsv]; if(c) downloadFile(("seance-" + PX_NORM(c.name).replace(/[^a-z0-9]+/g, "-")).slice(0, 40) + ".csv", pxCSV(c)); return }
  if(d.pxtpl){ downloadFile("modele-seance.csv", pxCSV({ ex: [{ n: "Développé couché barre", sets: 4, reps: "8", load: "60", rest: 120, mode: "reps", block: "main" }, { n: "Pompes", sets: 3, reps: "12", rest: 60, mode: "bw", block: "main" }, { n: "Planche (gainage ventral)", sets: 3, reps: "45", rest: 45, mode: "time", block: "main" }] })); return }
  if(d.pxarch){ const c = state.customs[d.pxarch]; if(!c) return; if(!t.dataset.sure){ t.dataset.sure = "1"; t.textContent = "Confirmer l'archivage"; return } const doc = Object.assign({}, c, { archived: true }); state.customs[d.pxarch] = doc; putDoc("customs", d.pxarch, doc).then(() => { registerCustoms(); render() }); return }
  if(d.pxunarch){ const c = state.customs[d.pxunarch]; if(!c) return; const doc = Object.assign({}, c, { archived: false }); state.customs[d.pxunarch] = doc; putDoc("customs", d.pxunarch, doc).then(() => { registerCustoms(); render() }); return }
  if(d.pxready){ pxAddReady(d.pxready); return }
  if(d.pximp){ const el = document.getElementById("px-imp"); pxImportText(el ? el.value : ""); return }
  if(d.pximpok){ pxImpCommit(); return }
  if(d.pximpcancel){ PXS.imp = null; render(); return }
  if(d.pximpfix){ PXS.fix = +d.pximpfix; PX.pick = { sel: [], single: true }; PX.zone = ""; PX.cat = ""; PX.eq = ""; PX.lvl = ""; PX.q = PXS.imp.rows[PXS.fix].name; render(); toTop(); return }
  /* sports */
  if(d.pxstat){ const [id, k, v] = d.pxstat.split("|"); const a = actsOf(state.sel).find(x => x.id === id); const st = Object.assign({}, (a && a.stats) || {}); st[k] = st[k] === v ? "" : v; cUpd(id, { stats: st }); render(); return }
  if(d.psub2){ state.tab = "profil"; state.psub = d.psub2; render(); toTop(); return }
  /* routines */
  if(d.pxrout){ PXR.run = { id: d.pxrout, i: 0 }; render(); toTop(); return }
  if(d.pxroutgo){ const b = document.getElementById("px-beep"); PXR.beep = !b || b.checked; PXR.run.start = Date.now(); PXR.run.t0 = Date.now(); keepAwake(true); pxBeep(1); render(); return }
  if(d.pxroutstop){ PXR.run = null; clearInterval(pxRTick); keepAwake(false); render(); return }
  if(d.pxroutnav){ const R = PXR.run; R.i = Math.max(0, R.i + +d.pxroutnav); R.t0 = Date.now() - 5000; R.paused = R.paused ? Date.now() : 0; render(); return }
  if(d.pxroutpause){ const R = PXR.run; if(R.paused){ R.t0 += Date.now() - R.paused; R.paused = 0 } else R.paused = Date.now(); render(); return }
  /* plans */
  if(d.pxpnew){ PXP.f = pxPlanDefaults(); PXP.msg = ""; render(); toTop(); return }
  if(d.pxpclose){ PXP.f = null; render(); return }
  if(d.pxpgoal){ pxReadPlanForm(); PXP.f.goal = d.pxpgoal; PXP.msg = ""; if(d.pxpgoal === "debut") PXP.f.date = todayKey(); else if(PXP.f.date <= todayKey()) PXP.f.date = addDays(todayKey(), 84); render(); return }
  if(d.pxpday){ pxReadPlanForm(); const v = +d.pxpday, a = PXP.f.days, i = a.indexOf(v); if(i >= 0) a.splice(i, 1); else a.push(v); if(!a.includes(PXP.f.longDow)) PXP.f.longDow = a.slice().sort((x, y) => (x || 7) - (y || 7)).pop(); render(); return }
  if(d.pxpswim){ pxReadPlanForm(); PXP.f.swimGoal = d.pxpswim; render(); return }
  if(d.pxpm){ pxReadPlanForm(); const [k, v] = d.pxpm.split("|"); PXP.f[k] = k === "mDays" ? +v : v; render(); return }
  if(d.pxplong){ pxReadPlanForm(); PXP.f.longDow = +d.pxplong; render(); return }
  if(d.pxpgen){ pxReadPlanForm(); const p = pxBuildPlan(PXP.f); if(p.err){ PXP.msg = p.err; render(); return }
    Object.entries(state.plans || {}).forEach(([id, o]) => { if(o.active && pxFamOf(o.goal) === pxFamOf(p.goal)){ const doc = Object.assign({}, o, { active: false }); state.plans[id] = doc; putDoc("plans", id, doc) } });
    pxPlanSave(p).then(() => { logChange("Plan d'objectif", "–", p.name + " · " + p.weeks.length + " semaines", "toi"); PXP.f = null; PXP.wk = -1; PXP.flash = "Plan créé : " + p.weeks.length + " semaines. Télécharge-le dans ton calendrier en bas de page."; render(); toTop() }); return }
  if(d.pxpics){ const p = state.plans[d.pxpics]; if(p) downloadFile("plan-" + PX_NORM(p.name).replace(/[^a-z0-9]+/g, "-") + ".ics", pxICS(p)); return }
  if(d.pxpstop){ if(!t.dataset.sure){ t.dataset.sure = "1"; t.textContent = "Confirmer l'arrêt"; return } const p = state.plans[d.pxpstop]; const doc = Object.assign({}, p, { active: false }); state.plans[d.pxpstop] = doc; putDoc("plans", d.pxpstop, doc).then(render); return }
  if(d.pxpreact){ const g0 = pxFamOf(state.plans[d.pxpreact].goal); Object.entries(state.plans).forEach(([id, o]) => { if(o.active && id !== d.pxpreact && pxFamOf(o.goal) === g0){ const x = Object.assign({}, o, { active: false }); state.plans[id] = x; putDoc("plans", id, x) } }); const doc = Object.assign({}, state.plans[d.pxpreact], { active: true }); state.plans[d.pxpreact] = doc; putDoc("plans", d.pxpreact, doc).then(render); return }
  if(d.pxplight){ const p = JSON.parse(JSON.stringify(state.plans[d.pxplight])), t0 = todayKey(), nx = pxMonday(addDays(t0, 7)); const w = p.weeks.find(x => x.s.some(s => s.date >= nx)); if(!w) return;
    w.km = Math.round(w.km * .8); w.ph += " · allégée"; w.s.forEach(s => { if(s.kind !== "R" && s.km){ const k2 = Math.max(3, Math.round(s.km * .8)); s.d = s.d.replace(/^(\d+(?:[.,]\d+)?) km/, k2 + " km") + " (allégée de 20 %)"; s.km = k2 } });
    logChange("Plan " + p.name, "semaine " + w.n + " normale", "semaine " + w.n + " allégée de 20 %", "toi"); pxPlanSave(p).then(() => { PXP.flash = "Semaine " + w.n + " allégée de 20 %."; render() }); return }
  if(d.pxprecalc != null){ PXP.recalc = d.pxprecalc === "1"; render(); return }
  if(d.pxprecalcok){ const km = num((document.getElementById("pxp-rkm") || {}).value) || 5, mn = pxParseTime((document.getElementById("pxp-rt") || {}).value); if(!mn || mn / km < 2.4 || mn / km > 15){ PXP.flash = "Chrono incorrect."; render(); return }
    const p = JSON.parse(JSON.stringify(state.plans[d.pxprecalcok])), old = p.vdot; p.vdot = pxVdot(km * 1000, mn); p.paces = pxPaces(p.vdot); p.test = { km, min: mn }; p.pred = pxPredict(p.goal, p.vdot, km, mn, p.trailKm);
    const P = p.paces; p.weeks.forEach(w => w.s.forEach(s => { if(s.date >= todayKey()) s.d = s.d.replace(/allure à définir après le test|allure à définir/g, "allure calculée : voir tes allures") }));
    logChange("Allures du plan " + p.name, old ? "VDOT " + fmt(old, 1) : "aucun test", "VDOT " + fmt(p.vdot, 1) + " (" + km + " km en " + pxHMS(mn) + ")", "toi");
    pxPlanSave(p).then(() => { PXP.recalc = false; PXP.flash = "Allures mises à jour : facile " + pxPace(P.E[0]) + ", seuil " + pxPace(P.T) + ", fractionné " + pxPace(P.I) + "."; render() }); return }
  if(d.pxprun){ const [kd, fam] = d.pxprun.split("|"); d.pxprun = kd;
    if(fam === "velo" || fam === "natation"){ state.tab = "seance"; state.sessCat = "cardio"; const id = uid(), ty = fam === "velo" ? "velo" : "natation"; cSaveActs(state.sel, acts => acts.push({ id, cat: "cardio", t: ty, ts: Date.now() })); cv.open = id; render(); toTop(); return }
    const ty = { E: "footing", L: "sl", Q: "footing", T: "tempo", I: "frac", M: "tempo", X: "course", R: "course" }[d.pxprun] || "footing"; const a = pxActivePlan(); state.tab = "seance"; state.sessCat = "cardio";
    const id = uid(); cSaveActs(state.sel, acts => acts.push({ id, cat: "cardio", t: a && a[1].goal === "trail" && d.pxprun === "L" ? "trail" : ty, ts: Date.now(), plan: CARDIO[ty] && CARDIO[ty].iv ? Object.assign({}, IV_PRESETS[2]) : undefined })); cv.open = id; render(); toTop(); return }
  /* nutrition */
  if(d.pxng1 != null){ PXN.g1 = d.pxng1; PXN.g2 = ""; render(); return }
  if(d.pxng2){ PXN.g2 = PXN.g2 === d.pxng2 ? "" : d.pxng2; render(); return }
  if(d.pxndiet){ PXN.diet = d.pxndiet; render(); return }
  if(d.pxnmeals){ PXN.meals = +d.pxnmeals; render(); return }
  if(d.pxngen){ const el = document.getElementById("px-nexcl"); if(el) PXN.excl = el.value; const r = pxGenNutri(); if(r.err){ PXN.msg = r.err } else { PXN.plan = r; PXN.msg = ""; PXN.day = 0; try{ localStorage.setItem("wa_nplan", JSON.stringify(r)) }catch(x){} } render(); return }
  if(d.pxnday){ PXN.day = +d.pxnday; render(); return }
  if(d.pxnadd){ const [a, b] = d.pxnadd.split("|").map(Number); pxNutriAdd(a, b); return }
  /* profil sportif */
  if(d.pxfwhy){ const a = PXF.d.why, i = a.indexOf(d.pxfwhy); if(i >= 0) a.splice(i, 1); else a.push(d.pxfwhy); render(); return }
  if(d.pxfsport){ const a = PXF.d.sports, i = a.indexOf(d.pxfsport); if(i >= 0) a.splice(i, 1); else a.push(d.pxfsport); render(); return }
  if(d.pxfsave){ pxSaveSportProfile(); return }
}
/* sélection unique pour corriger un import */
const _pxClick = pxClick;
pxClick = function(t, d){
  if(PX.pick && PX.pick.single && d.pxpick){ const r = PXS.imp && PXS.imp.rows[PXS.fix]; if(r) r.id = d.pxpick; PX.pick = null; state.tab = "messeances"; render(); return }
  if(PX.pick && PX.pick.single && d.pxpickcancel){ PX.pick = null; render(); return }
  return _pxClick(t, d);
};
function pxReadPlanForm(){ document.querySelectorAll("[data-pxpf]").forEach(el => { PXP.f[el.dataset.pxpf] = el.value }) }
document.addEventListener("input", e => {
  const el = e.target, id = el.id || "";
  if(id === "px-q"){ PX.q = el.value; PX.limit = 60; pxRerenderKeep(el); return }
  if(id === "px-sq"){ PX.sq = el.value; pxRerenderKeep(el); return }
  if(id === "px-fsq"){ PXF.q = el.value; pxRerenderKeep(el); return }
  if(id === "px-ed-name" && PXS.ed){ PXS.ed.doc.name = el.value; return }
  if(id === "px-ed-folder" && PXS.ed){ PXS.ed.doc.folder = el.value; return }
  if(el.dataset && el.dataset.pxf && PXS.ed){ const [i, k] = el.dataset.pxf.split("|"); const x = PXS.ed.doc.ex[+i]; if(x){ x[k] = el.value; if(el.tagName === "SELECT") render() } return }
  if(el.dataset && el.dataset.pxstatf){ const [aid, k] = el.dataset.pxstatf.split("|"); const a = actsOf(state.sel).find(x => x.id === aid); const st = Object.assign({}, (a && a.stats) || {}); st[k] = el.value; clearTimeout(pxStatT); pxStatT = setTimeout(() => cUpd(aid, { stats: st }), 600); return }
  if(el.dataset && el.dataset.pxpf && PXP.f){ PXP.f[el.dataset.pxpf] = el.value; return }
}, true);
let pxStatT = null, pxQT = null;
function pxRerenderKeep(el){ clearTimeout(pxQT); pxQT = setTimeout(() => render(), 160) }
document.addEventListener("change", e => {
  const el = e.target, id = el.id || "";
  if(id === "px-cat" || id === "px-eq" || id === "px-lvl"){ PX[id.slice(3)] = el.value; PX.limit = 60; render(); e.stopImmediatePropagation(); return }
  if(id === "px-file"){ pxReadFile(el.files && el.files[0]); e.stopImmediatePropagation(); return }
  if(id === "px-beep"){ PXR.beep = el.checked; return }
  if(el.dataset && el.dataset.pxfmod && PXF.d){ PXF.d.mods = PXF.d.mods || {}; PXF.d.mods[el.dataset.pxfmod] = el.checked; return }
  if(el.dataset && el.dataset.pxf && PXS.ed && el.tagName === "SELECT"){ const [i, k] = el.dataset.pxf.split("|"); const x = PXS.ed.doc.ex[+i]; if(x){ x[k] = el.value; render() } e.stopImmediatePropagation() }
}, true);
document.addEventListener("keydown", e => { const z = e.target.closest && e.target.closest("[data-pxzone]"); if(z && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); z.click() } });
try{ const s = localStorage.getItem("wa_nplan"); if(s) PXN.plan = JSON.parse(s) }catch(e){}
