/* =====================================================================
   3D2Y — REFONTE (décembre 2026)
   Couche d'interface au-dessus de l'existant : aucune donnée migrée,
   aucun calcul modifié, toutes les vues existantes restent accessibles.
   Nouveau stockage additif : collection "prefs" (préférences d'affichage).
   ===================================================================== */
if (!EXTRA_COLLS.includes("prefs")) EXTRA_COLLS.push("prefs");
if (!state.prefs) state.prefs = {};
const RF = { ring: "", mealOpen: {}, editItem: "", measOpen: "", statPer: "30", statFrom: "", statTo: "", statAdd: false, scEdit: false, tip: {}, rest: null, noteOpen: false };
const rfSafe = (f, d = "") => { try { return f() } catch (e) { console.warn("3D2Y", e); return d } };
function rfPrefs(){ return (state.prefs && state.prefs.ui) || {} }
async function rfSetPref(patch){ const p = Object.assign({}, rfPrefs(), patch, { updated: Date.now() }); if (!state.prefs) state.prefs = {}; await putDoc("prefs", "ui", p); render() }
const RF_COL = { kcal: "var(--c-kcal)", prot: "var(--c-prot)", act: "var(--c-act)", h2o: "var(--c-h2o)" };

/* ---------- export complet : ajoute toutes les collections à l'export et aux sauvegardes ---------- */
(function(){ const _ad = allData; allData = function(){ const o = _ad(); EXTRA_COLLS.filter(c => !["offcache", "backups", "photos"].includes(c)).forEach(c => { if (!(("coll_" + c) in o)) o["coll_" + c] = state[c] || {} }); o.coll_settings = state.settings || {}; return o } })();
/* ---------- sauvegarde intégrale unique avant la refonte ---------- */
(function(){ const R = "avant refonte complète (décembre 2026)"; let n = 0;
  const t = setInterval(() => { n++; if (n > 180) { clearInterval(t); return }
    if (state.status !== "ready" || !state.loaded || !state.loaded.backups) return; clearInterval(t);
    if (Object.values(state.backups || {}).some(b => b && b.reason === R)) return;
    if (!Object.keys(state.days || {}).length && !Object.keys(state.sessions || {}).length) return;
    makeBackup(R) }, 1000) })();

/* ---------- thème : sombre par défaut, clair au choix ---------- */
function rfApplyTheme(){ const t = rfPrefs().theme || "dark"; const r = document.documentElement;
  if (t === "auto") { r.removeAttribute("data-theme") } else r.setAttribute("data-theme", t) }
setInterval(() => rfSafe(rfApplyTheme), 1500); rfApplyTheme();

/* ---------- graphiques : courbe et barres, valeur + date au toucher ---------- */
function rfFmtDate(k){ return rfSafe(() => fmtShort.format(parseKey(k)), k) }
function rfChart(pts, o = {}){
  pts = (pts || []).filter(p => p && p.v != null && !isNaN(p.v));
  if (!pts.length) return `<p class="meta rf-empty">${esc(o.empty || "Pas encore de données sur cette période.")}</p>`;
  const id = "c" + Math.random().toString(36).slice(2, 8), W = 320, H = o.h || 120, pad = 6; if (o.dec == null) o.dec = pts.some(p => Math.abs(p.v % 1) > 1e-9) ? 1 : 0;
  const vals = pts.map(p => p.v).concat(o.goal != null ? [o.goal] : []);
  let mn = o.zero ? 0 : Math.min(...vals), mx = Math.max(...vals); if (mx === mn) { mx += 1; mn -= o.zero ? 0 : 1 }
  const y = v => H - pad - (v - mn) / (mx - mn) * (H - pad * 2), u = o.unit || "", f = v => fmt(v, o.dec != null ? o.dec : (Math.abs(v) < 20 ? 1 : 0));
  const col = o.color || "var(--accent)";
  let body = "";
  if (o.type === "bar") { const bw = W / pts.length;
    body = pts.map((p, i) => `<rect x="${(i * bw + bw * .15).toFixed(1)}" y="${y(Math.max(p.v, mn)).toFixed(1)}" width="${(bw * .7).toFixed(1)}" height="${Math.max(1, H - pad - y(Math.max(p.v, mn))).toFixed(1)}" rx="2" fill="${col}" data-tip="${esc(rfFmtDate(p.k) + " · " + f(p.v) + " " + u)}" data-tipc="${id}"/>`).join("");
  } else { const step = pts.length > 1 ? W / (pts.length - 1) : 0, X = i => pts.length > 1 ? i * step : W / 2;
    body = `<polyline points="${pts.map((p, i) => X(i).toFixed(1) + "," + y(p.v).toFixed(1)).join(" ")}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` +
      pts.map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="${pts.length > 40 ? 2 : 3.2}" fill="${col}"/><rect x="${(X(i) - Math.max(step, 8) / 2).toFixed(1)}" y="0" width="${Math.max(step, 8).toFixed(1)}" height="${H}" fill="transparent" data-tip="${esc(rfFmtDate(p.k) + " · " + f(p.v) + " " + u)}" data-tipc="${id}"/>`).join("");
  }
  const goal = o.goal != null ? `<line x1="0" x2="${W}" y1="${y(o.goal).toFixed(1)}" y2="${y(o.goal).toFixed(1)}" stroke="var(--muted)" stroke-dasharray="4 4" stroke-width="1" vector-effect="non-scaling-stroke"/>` : "";
  const last = pts[pts.length - 1];
  return `<div class="rf-chart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc(o.aria || "Graphique")}">${goal}${body}</svg>
    <div class="rf-axis meta"><span>${rfFmtDate(pts[0].k)}</span><span class="rf-tip" id="${id}">${o.goal != null ? "Objectif " + f(o.goal) + " " + u + " · " : ""}Touchez un point</span><span>${rfFmtDate(last.k)}</span></div></div>`;
}
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-tip]"); if (!t) return; const el = document.getElementById(t.getAttribute("data-tipc")); if (el) { el.textContent = t.getAttribute("data-tip"); el.classList.add("on") } }, true);
function rfDays(n, end){ end = end || todayKey(); const out = []; for (let i = n - 1; i >= 0; i--) out.push(addDays(end, -i)); return out }
function rfPeriodDays(per){
  if (per === "custom" && RF.statFrom && RF.statTo && RF.statFrom <= RF.statTo) { const out = []; let k = RF.statFrom; while (k <= RF.statTo && out.length < 800) { out.push(k); k = addDays(k, 1) } return out }
  const n = per === "7" ? 7 : per === "90" ? 90 : per === "365" ? 365 : per === "all" ? Math.max(7, Math.round((parseKey(todayKey()) - parseKey(START)) / 864e5) + 1) : 30;
  return rfDays(n);
}

/* =====================================================================
   ACCUEIL
   ===================================================================== */
function rfHydra(k){ return rfSafe(() => pxdDay(k).hydra, (num(day(k).glasses) || 0) * 250) }
function rfRingData(k){
  const d = day(k), E = rfSafe(() => energy(k), {}), eaten = E.eaten, prot = num(d.prot), st = num(d.steps), ml = rfHydra(k), gt = glassTarget(k) * 250;
  return [
    { id: "kcal", n: "Calories", v: eaten, goal: T.kcalMax, unit: "kcal", txt: eaten != null ? Math.round(eaten).toLocaleString("fr-FR") : "–", gtxt: T.kcalMax.toLocaleString("fr-FR"), go: "jour" },
    { id: "prot", n: "Protéines", v: prot, goal: T.prot, unit: "g", txt: prot != null ? fmt(prot, 0) : "–", gtxt: T.prot, go: "jour" },
    { id: "act", n: "Activité", v: st, goal: T.steps, unit: "pas", txt: st != null ? st.toLocaleString("fr-FR") : "–", gtxt: T.steps.toLocaleString("fr-FR"), go: "activite" },
    { id: "h2o", n: "Hydratation", v: ml ? ml / 1000 : null, goal: gt / 1000, unit: "L", txt: ml ? fmt(ml / 1000, 1) : "–", gtxt: fmt(gt / 1000, 1), go: "eau" }
  ];
}
function rfRingsHTML(){
  const k = state.sel, R = rfRingData(k), t = todayKey(), future = k > t, sel = RF.ring;
  const C = 140, cx = C / 2, rs = [62, 50, 38, 26], sw = 9;
  const rings = R.map((r, i) => { const rad = rs[i], L = 2 * Math.PI * rad, p = r.v != null && r.goal ? r.v / r.goal : 0, pc = Math.min(1, p), over = p > 1 ? Math.min(1, p - 1) : 0;
    const dim = sel && sel !== r.id ? " dim" : "", big = sel === r.id ? " big" : "";
    return `<g class="rf-ring${dim}${big}" data-rfring="${r.id}"><circle cx="${cx}" cy="${cx}" r="${rad}" class="trk" style="stroke:${RF_COL[r.id]}" stroke-width="${sw}"/>
      <circle cx="${cx}" cy="${cx}" r="${rad}" class="val" style="stroke:${RF_COL[r.id]};stroke-dasharray:${L.toFixed(1)};stroke-dashoffset:${(L * (1 - pc)).toFixed(1)}" stroke-width="${sw}" transform="rotate(-90 ${cx} ${cx})"/>
      ${over ? `<circle cx="${cx}" cy="${cx}" r="${rad}" class="ovr" style="stroke-dasharray:${L.toFixed(1)};stroke-dashoffset:${(L * (1 - over)).toFixed(1)}" stroke-width="${sw}" transform="rotate(-90 ${cx} ${cx})"/>` : ""}</g>` }).join("");
  const S = R.find(r => r.id === sel);
  const center = S ? `<text x="${cx}" y="${cx - 2}" text-anchor="middle" class="rf-cv">${esc(String(S.txt))}</text><text x="${cx}" y="${cx + 12}" text-anchor="middle" class="rf-cu">${esc(S.unit)}</text>` : "";
  const legend = R.map(r => { const p = r.v != null && r.goal ? Math.round(r.v / r.goal * 100) : null, st = r.v == null ? "" : p >= 100 ? (p > 110 && r.id === "kcal" ? " · dépassé" : " ✓") : "";
    return `<button class="rf-leg${sel === r.id ? " on" : ""}" data-rfring="${r.id}"><i style="background:${RF_COL[r.id]}"></i><span class="n">${r.n}</span><span class="v num">${esc(String(r.txt))}<span class="g"> / ${esc(String(r.gtxt))} ${r.unit}</span></span><span class="p num">${p != null ? p + " %" : "–"}${st}</span></button>` }).join("");
  const note = future ? "Journée à venir" : k < t ? "Journée passée · " + rfFmtDate(k) : "";
  return `<section class="card rf-rings"><div class="rf-rwrap"><svg viewBox="0 0 ${C} ${C}" class="rf-rsvg" role="img" aria-label="Anneaux du jour : calories, protéines, activité, hydratation">${rings}${center}</svg><div class="rf-legend">${legend}</div></div>
    ${S ? `<div class="rf-ringgo"><span class="meta">${esc(S.n)} : ${S.v == null ? "aucune donnée saisie" : esc(String(S.txt)) + " / " + esc(String(S.gtxt)) + " " + S.unit}</span><button class="btn ghost sm" data-rfgo="${S.go}">Ouvrir ›</button></div>` : ""}
    ${note ? `<span class="meta rf-daynote">${note}</span>` : ""}</section>`;
}
function rfActivityHTML(){
  const k = state.sel, d = day(k), st = num(d.steps), E = rfSafe(() => energy(k), { lines: [] });
  const sa = rfSafe(() => actsOf(k), []), da = d.acts || [];
  let dist = 0, min = 0; const names = [];
  sa.forEach(a => { const g = rfSafe(() => cdef(a).g, ""); if (["run", "walk", "bike"].includes(g) && num(a.dist)) dist += num(a.dist); if (a.dur) min += a.dur / 60; names.push(rfSafe(() => cname(a), a.t)) });
  da.forEach(a => { min += num(a.min) || 0; names.push(a.n) });
  const s = sess(k); if (s && s.done && s.type) { const m = rfSafe(() => sessionMinutes(k, s.type), 0); if (m) min += m; names.unshift("Séance " + (PROGRAM[s.type] ? PROGRAM[s.type].name : "")) }
  const act = (E.sport || 0) + (E.stepsIn != null ? E.neat : 0);
  return `<section class="card rf-act"><div class="rf-h"><h2>Activité</h2><button class="linkbtn" data-rfgo="activite">Détail ›</button></div>
    <div class="rf-kpis"><div><span class="lbl">Pas</span><b class="num" style="color:var(--c-act)">${st != null ? st.toLocaleString("fr-FR") : "–"}</b></div>
      <div><span class="lbl">Distance</span><b class="num">${dist ? fmt(dist, 1) + " km" : "–"}</b></div>
      <div><span class="lbl">Actives · estim.</span><b class="num">${act ? Math.round(act) + " kcal" : "–"}</b></div>
      <div><span class="lbl">Durée</span><b class="num">${min ? Math.round(min) + " min" : "–"}</b></div></div>
    ${names.length ? `<span class="meta">${names.map(esc).join(" · ")}</span>` : `<span class="meta">Aucune activité enregistrée.</span>`}
    <div class="rf-steprow"><input id="pxl-steps" type="number" inputmode="numeric" min="0" step="100" placeholder="Saisir les pas" value="${st != null ? st : ""}" aria-label="Nombre de pas"><button class="btn ghost" data-pxlsteps="1">OK</button></div></section>`;
}
const RF_MEALS = [["pdj", "Petit-déjeuner"], ["dej", "Déjeuner"], ["col", "Collation"], ["din", "Dîner"]];
function rfMealCat(m){ if (m.cat && RF_MEALS.some(x => x[0] === m.cat)) return m.cat; const t = m.t || ""; if (!t) return "col"; if (t < "10:30") return "pdj"; if (t < "15:00") return "dej"; if (t < "18:30") return "col"; return "din" }
const RF_SC = { meal: ["+ Repas", 'data-quickmeal="1"'], water: ["+ 25 cl d'eau", 'data-rfwater="250"'], drink: ["+ Boisson", 'data-pxhdrink="1"'], weight: ["Poids", 'data-rfgo="corps"'], activity: ["+ Activité", 'data-rfgo="activite"'], session: ["Séance", 'data-rfgo="seance"'], steps: ["Pas", 'data-rfgo="activite"'] };
const RF_SC_DEF = ["meal", "water", "weight", "activity", "session"];
function rfMealsHTML(){
  const d = day(state.sel), ms = d.meals || [], sc = rfPrefs().shortcuts || RF_SC_DEF;
  const rows = RF_MEALS.map(([c, n]) => { const L = ms.filter(m => rfMealCat(m) === c), kc = L.reduce((a, m) => a + (num(m.kcal) || 0), 0), pr = L.reduce((a, m) => a + (num(m.prot) || 0), 0);
    return `<button class="rf-mrow" data-rfmeal="${c}"><span class="n">${n}</span><span class="meta">${L.length ? L.map(m => esc(m.label)).join(", ") : "—"}</span><span class="num v">${L.length ? Math.round(kc) + " kcal · " + Math.round(pr) + " g" : ""}</span></button>` }).join("");
  const chips = RF.scEdit ? Object.entries(RF_SC).map(([id, [l]]) => `<button class="chip${sc.includes(id) ? " on" : ""}" data-rfsc="${id}">${l}</button>`).join("") + `<button class="chip" data-rfscdone="1">Terminé</button>`
    : sc.filter(id => RF_SC[id]).map(id => `<button class="chip" ${RF_SC[id][1]}>${RF_SC[id][0]}</button>`).join("") + `<button class="chip ghostchip" data-rfscedit="1" aria-label="Choisir les raccourcis">✎</button>`;
  return `<section class="card rf-meals"><div class="rf-h"><h2>Repas</h2><button class="linkbtn" data-rfgo="jour">Nutrition ›</button></div>${rows}<div class="chips rf-sc">${chips}</div></section>`;
}
function rfWeightHTML(){
  const k = state.sel, keys = Object.keys(state.days).filter(x => x <= k && num(state.days[x].weight) != null).sort(), lk = keys[keys.length - 1];
  const w = lk ? num(state.days[lk].weight) : null, a7 = lk ? rollingAvg(lk) : null, a7p = lk ? rollingAvg(addDays(lk, -7)) : null, ev = a7 != null && a7p != null ? a7 - a7p : null;
  return `<section class="card rf-weight" data-rfgo="corps"><div class="rf-h"><h2>Poids et objectif</h2><span class="linkbtn">Corps ›</span></div>
    <div class="rf-kpis"><div><span class="lbl">Dernier</span><b class="num">${w != null ? fmt(w) + " kg" : "–"}</b><span class="meta">${lk ? rfFmtDate(lk) : "aucune pesée"}</span></div>
    <div><span class="lbl">Moy. 7 j</span><b class="num">${a7 != null ? fmt(a7) : "–"}</b><span class="meta">${ev != null ? (ev > 0 ? "+" : "") + fmt(ev, 1) + " kg / 7 j" : ""}</span></div>
    <div><span class="lbl">Objectif</span><b class="num">${fmt(GOAL, GOAL % 1 ? 1 : 0)} kg</b><span class="meta">${a7 != null ? (a7 - GOAL > 0 ? "encore " + fmt(a7 - GOAL, 1) + " kg" : "atteint") : ""}</span></div></div></section>`;
}
/* Eau et boissons sur l'accueil, juste sous les anneaux */
function rfHomeWaterHTML(){
  const k = state.sel, d = day(k), g = num(d.glasses) || 0, gt = glassTarget(k), slots = Math.max(gt, g) + (g >= gt ? 1 : 0);
  const s = rfSafe(() => pxdDay(k), { hydra: g * 250, caf: 0 }), L = (d.drinks || []).filter(x => x.kind !== "eau");
  const glasses = [...Array(slots)].map((_, i) => `<button class="gl ${i < g ? "" : "empty"} ${i >= gt && i >= g ? "extra" : ""}" data-glass="${i + 1}" aria-label="${i + 1} verre${i ? "s" : ""}"><img src="icons/i-glass-${i < g ? "full" : "empty"}.webp" alt=""></button>`).join("");
  const pk = PXD_PRESETS.find(p => p.k === PXD.pick);
  const chips = PXD.open ? `<div class="chips rf-dchips">${PXD_PRESETS.filter(p => p.k !== "eau").map(p => `<button class="chip${PXD.pick === p.k ? " on" : ""}" data-pxdpick="${p.k}">${esc(p.n)}</button>`).join("")}</div>
    ${pk ? `<div class="pxd-qty"><b>${esc(pk.n)}</b><div class="pxd-qrow"><input id="pxd-q" type="text" inputmode="decimal" value="${PXD.unit === "L" ? fmt(pk.q / 100, 2) : pk.q}" aria-label="Quantité bue"><div class="seg"><button class="${PXD.unit === "cl" ? "on" : ""}" data-pxdunit="cl">cl</button><button class="${PXD.unit === "L" ? "on" : ""}" data-pxdunit="L">L</button></div><button class="btn" data-pxdok="1">Ajouter</button></div></div>` : ""}` : "";
  return `<section class="card rf-hwater"><div class="rf-h"><h2>Eau</h2><span class="meta num"><b class="big" style="color:var(--c-h2o)">${g}</b> / ${gt} verres · ${fmt(s.hydra / 1000, 2)} L bus</span></div>
    <div class="water" role="group" aria-label="Verres d'eau bus">${glasses}</div>
    <div class="rf-h rf-dhead"><h3>Boissons</h3><span class="meta num">${Math.round(s.caf || 0)} mg de caféine</span></div>
    ${L.length ? `<div class="pxd-list">${L.map(x => `<div class="pxd-it"><span class="num meta">${x.t || "—"}</span><span><b>${esc(x.n)}</b><span class="meta"> ${fmt(num(x.ml) / 10, num(x.ml) % 10 ? 1 : 0)} cl${x.caf ? " · " + Math.round(x.caf) + " mg" : ""}${x.kind === "bois" && x.kcal ? " · " + Math.round(x.kcal) + " kcal" : ""}</span></span><button class="linkbtn" data-pxddel="${x.id}" aria-label="Supprimer ${esc(x.n)}">×</button></div>`).join("")}</div>` : `<p class="meta" style="margin:4px 0">Aucune autre boisson aujourd'hui.</p>`}
    <div class="row"><button class="btn ghost" data-step="glasses" data-d="1">+ 1 verre d'eau</button><button class="btn ghost" data-rfdrinks="1">${PXD.open ? "Fermer" : "+ Boisson"}</button></div>
    ${chips}${PXD.msg && PXD.open ? `<p class="meta">${esc(PXD.msg)}</p>` : ""}</section>`;
}
function rfHomeRank(el){
  const c = el.classList, h = el.outerHTML;
  if (c.contains("notice") || (el.querySelector && el.querySelector(".notice") && !c.contains("card"))) return 0;
  if (c.contains("rf-rings")) return 1; if (c.contains("rf-hwater")) return 1.5; if (c.contains("rf-act")) return 2; if (c.contains("rf-meals")) return 3;
  if (c.contains("sesscard")) return 4; if (c.contains("pxtoday")) return 5; if (c.contains("rf-weight")) return 6;
  if (c.contains("pxlcoachday")) return 8; if (c.contains("pxchome")) return 9; return 7;
}
(function(){
  const _va = viewAccueil;
  viewAccueil = function(){
    const h = _va();
    try {
      const tp = document.createElement("template"); tp.innerHTML = rfRingsHTML() + rfHomeWaterHTML() + rfActivityHTML() + rfMealsHTML() + rfWeightHTML() + h;
      const drop = el => { const c = el.classList, x = el.outerHTML;
        if (c.contains("pxquick") || c.contains("pxlsteps") || c.contains("tiles")) return true;          // remplacés par anneaux, activité, raccourcis
        if (x.indexOf("Poids · moyenne") >= 0) return true;                                                // remplacé par « Poids et objectif »
        if (x.indexOf("data-quickmeal") >= 0 && x.indexOf("Nutrition") >= 0 && !c.contains("rf-meals")) return true; // remplacé par anneaux + repas
        return false };
      return [...tp.content.children].filter(el => !drop(el)).map((el, i) => ({ el, i, r: rfHomeRank(el) })).sort((a, b) => a.r - b.r || a.i - b.i).map(x => x.el.outerHTML).join("");
    } catch (e) { console.warn(e); return h }
  };
})();

/* =====================================================================
   SUIVI : Nutrition · Corps · Hydratation · Activité · Statistiques
   ===================================================================== */
suiviHead = function(cur){
  const m = { jour: "jour", journee: "jour", suivihist: "jour", nutriplan: "jour" }[cur] || cur;
  return `<div class="useg wide rf-seg" role="tablist">${[["jour", "Nutrition"], ["corps", "Corps"], ["eau", "Eau"], ["activite", "Activité"], ["stats", "Stats"]].map(([t, l]) => `<button role="tab" class="${m === t ? "on" : ""}" data-goto="${t}">${l}</button>`).join("")}</div>`;
};
Object.assign(NAV_GROUP, { corps: "jour", eau: "jour", activite: "jour", stats: "jour" });
/* --- Nutrition --- */
function rfNutriHeadHTML(){
  const k = state.sel, d = day(k), ms = d.meals || [], E = rfSafe(() => energy(k), {}), eaten = E.eaten;
  let gl = 0, li = 0, fi = 0, hg = 0, hl = 0; ms.forEach(m => { if (num(m.gl) != null) { gl += num(m.gl); hg = 1 } if (num(m.li) != null) { li += num(m.li); hl = 1 } if (num(m.fi) != null) fi += num(m.fi) });
  const rest = eaten != null ? T.kcalMax - eaten : null, prot = num(d.prot);
  return `<section class="card rf-nhead"><div class="rf-kpis k3"><div><span class="lbl">Consommé</span><b class="num" style="color:var(--c-kcal)">${eaten != null ? Math.round(eaten).toLocaleString("fr-FR") : "–"}</b><span class="meta">objectif ${T.kcalMin}–${T.kcalMax}</span></div>
    <div><span class="lbl">${rest != null && rest < 0 ? "Dépassement" : "Restant"}</span><b class="num">${rest != null ? Math.abs(Math.round(rest)).toLocaleString("fr-FR") : "–"}</b><span class="meta">kcal</span></div>
    <div><span class="lbl">Déficit estimé</span><b class="num">${eaten != null && E.total ? (eaten - E.total <= 0 ? "−" : "+") + Math.abs(Math.round(eaten - E.total)).toLocaleString("fr-FR") : "–"}</b><span class="meta">dépense ${E.total ? E.total.toLocaleString("fr-FR") : "–"}</span></div></div>
    <div class="rf-macros"><span><i style="background:var(--c-prot)"></i>Protéines <b class="num">${prot != null ? fmt(prot, 0) : "–"}</b> / ${T.prot} g</span><span><i style="background:var(--c-carb)"></i>Glucides <b class="num">${hg ? fmt(gl, 0) : "–"}</b> g</span><span><i style="background:var(--c-fat)"></i>Lipides <b class="num">${hl ? fmt(li, 0) : "–"}</b> g</span>${fi ? `<span>Fibres <b class="num">${fmt(fi, 0)}</b> g</span>` : ""}</div>
    <div class="row"><button class="btn" data-quickmeal="1">+ Ajouter un aliment</button><button class="btn ghost" data-goto="journee">Bilan énergétique</button><button class="btn ghost" data-goto="nutriplan">Plan repas</button><button class="btn ghost" data-goto="suivihist">Historique</button></div></section>`;
}
function rfMealCatsHTML(){
  const d = day(state.sel), ms = d.meals || [];
  return `<section class="card rf-mcats"><h2>Repas du jour</h2>${RF_MEALS.map(([c, n]) => { const L = ms.filter(m => rfMealCat(m) === c), kc = L.reduce((a, m) => a + (num(m.kcal) || 0), 0), open = RF.mealOpen[c];
    return `<div class="rf-cat${open ? " open" : ""}"><button class="rf-cathead" data-rfcat="${c}"><span class="n">${n}</span><span class="num meta">${L.length ? Math.round(kc) + " kcal" : "vide"}</span><span class="chev">${open ? "▾" : "▸"}</span></button>
      ${open ? (L.length ? L.map(m => rfMealDetailHTML(m)).join("") : `<p class="meta">Aucun repas. <button class="linkbtn" data-quickmeal="1">Ajouter</button></p>`) : ""}</div>` }).join("")}</section>`;
}
function rfMealDetailHTML(m){
  const f = v => v == null || v === "" ? "–" : fmt(num(v), 0);
  const items = (m.items || []).map((it, i) => { const key = m.id + "|" + i, ed = RF.editItem === key;
    return `<tr><td>${esc(it.n || "")}<div class="meta">${esc(it.q || "")}</div>${ed ? `<div class="rf-qedit"><input id="rf-q" type="text" inputmode="decimal" value="${it.g ? fmt(it.g, 0) : "1"}" aria-label="${it.g ? "Quantité en grammes" : "Multiplicateur"}"><span class="meta">${it.g ? "g" : "× portion"}</span><button class="btn sm" data-rfqok="${esc(key)}">OK</button></div>` : `<button class="linkbtn" data-rfqedit="${esc(key)}">Modifier la quantité</button>`}</td><td class="num">${f(it.kcal)}</td><td class="num">${f(it.prot)}</td><td class="num">${f(it.gl)}</td><td class="num">${f(it.li)}</td></tr>` }).join("");
  return `<div class="rf-meal"><div class="rf-mtitle"><b>${esc(m.label || "Repas")}</b><span class="meta">${esc(m.t || "")}</span><select data-rfmcat="${esc(m.id)}" aria-label="Catégorie du repas">${RF_MEALS.map(([c, n]) => `<option value="${c}"${rfMealCat(m) === c ? " selected" : ""}>${n}</option>`).join("")}</select></div>
    ${items ? `<div class="tablewrap"><table class="rf-t"><thead><tr><th>Aliment</th><th>kcal</th><th>P</th><th>G</th><th>L</th></tr></thead><tbody>${items}</tbody><tfoot><tr><td><b>Total</b></td><td class="num"><b>${f(m.kcal)}</b></td><td class="num"><b>${f(m.prot)}</b></td><td class="num">${f(m.gl)}</td><td class="num">${f(m.li)}</td></tr></tfoot></table></div>` : `<span class="meta num">${f(m.kcal)} kcal · ${f(m.prot)} g de protéines</span>`}
    <div class="row"><button class="linkbtn" data-mealdup="${esc(m.id)}">${state.sel === todayKey() ? "Dupliquer" : "Copier aujourd'hui"}</button><button class="linkbtn" data-mealtpl="${esc(m.id)}">Mémoriser</button><button class="linkbtn danger" data-delmeal="${esc(m.id)}">Supprimer</button></div></div>`;
}
async function rfScaleItem(key, val){
  const [mid, ii] = key.split("|"), k = state.sel, d = Object.assign({}, day(k)), meals = (d.meals || []).map(m => Object.assign({}, m)), m = meals.find(x => x.id === mid); if (!m) return;
  const items = (m.items || []).map(x => Object.assign({}, x)), it = items[+ii]; if (!it) return;
  const v = num(val); if (v == null || v <= 0) return;
  const f = it.g ? v / it.g : v; if (!isFinite(f) || f <= 0 || f > 20) return;
  const F = ["kcal", "prot", "gl", "li", "fi", "sug", "salt", "ags"], old = {};
  F.forEach(x => { old[x] = num(it[x]); if (old[x] != null) it[x] = Math.round(old[x] * f * 10) / 10 });
  if (it.g) { it.g = Math.round(v); it.q = Math.round(v) + " g" } else it.q = (it.q ? it.q + " " : "") + "×" + fmt(f, 2);
  m.items = items;
  const dk = (num(it.kcal) || 0) - (old.kcal || 0), dp = (num(it.prot) || 0) - (old.prot || 0);
  m.kcal = Math.round((num(m.kcal) || 0) + dk); m.prot = Math.round((num(m.prot) || 0) + dp);
  ["gl", "li", "fi", "sug", "salt"].forEach(x => { if (num(m[x]) != null && old[x] != null) m[x] = Math.round((num(m[x]) + (num(it[x]) - old[x])) * 10) / 10 });
  d.meals = meals;
  if (num(d.kcal) != null) d.kcal = String(Math.max(0, Math.round(num(d.kcal) + dk)));
  if (num(d.prot) != null) d.prot = String(Math.max(0, Math.round(num(d.prot) + dp)));
  d.updated = Date.now(); rfSafe(() => logChange("Quantité modifiée : " + (it.n || "aliment") + " (" + k + ")", old.kcal, it.kcal, "manuel"));
  RF.editItem = ""; await save("days", k, d); render();
}
async function rfSetMealCat(mid, c){ const k = state.sel, d = Object.assign({}, day(k)); d.meals = (d.meals || []).map(m => m.id === mid ? Object.assign({}, m, { cat: c }) : m); d.updated = Date.now(); await save("days", k, d); render() }
(function(){
  const _vs = viewSuiviDay;
  viewSuiviDay = function(){
    const h = _vs();
    try {
      const tp = document.createElement("template"); tp.innerHTML = h;
      const kids = [...tp.content.children].filter(el => !el.classList.contains("pxlenergy") && !el.classList.contains("pxlmeals"));
      const isRepas = el => { const h2 = el.querySelector && el.querySelector("h2"); return h2 && h2.textContent.trim().toLowerCase() === "repas" };
      const repas = kids.find(isRepas);
      if (repas) { repas.querySelectorAll(".meal").forEach(x => x.remove()); const h2 = repas.querySelector("h2"); if (h2) h2.lastChild.textContent = "Ajouter un repas"; repas.classList.add("rf-addmeal") }
      const rest = kids.filter(el => el !== repas).map(el => el.outerHTML).join("");
      return rfNutriHeadHTML() + (repas ? repas.outerHTML : "") + rfMealCatsHTML() + `<details class="card rf-more"><summary>Saisie détaillée, habitudes, boissons et bilan du matin</summary>${rest}</details>`;
    } catch (e) { console.warn(e); return h }
  };
})();
/* --- Corps --- */
const RF_MEAS = [["taille", "Tour de taille"], ["poitrine", "Tour de poitrine"], ["epaules", "Épaules"], ["brasG", "Bras gauche"], ["brasD", "Bras droit"], ["avbrasG", "Avant-bras gauche"], ["avbrasD", "Avant-bras droit"], ["hanches", "Hanches"], ["cuisseG", "Cuisse gauche"], ["cuisseD", "Cuisse droite"], ["molletG", "Mollet gauche"], ["molletD", "Mollet droit"], ["bras", "Tour de bras (ancien champ)"], ["cuisse", "Tour de cuisse (ancien champ)"]];
function rfMeasSeries(f){ return Object.keys(state.measures || {}).sort().map(k => ({ k, v: num((state.measures[k] || {})[f]) })).filter(p => p.v != null) }
function viewCorps(){
  const per = RF.corpsPer || "30", days = rfPeriodDays(per), k = state.sel;
  const wpts = days.map(x => ({ k: x, v: num(day(x).weight) })).filter(p => p.v != null);
  const keys = Object.keys(state.days).filter(x => num(state.days[x].weight) != null).sort(), lk = keys[keys.length - 1], w = lk ? num(state.days[lk].weight) : null;
  const a7 = lk ? rollingAvg(lk) : null, a7p = lk ? rollingAvg(addDays(lk, -7)) : null;
  const lastBody = Object.values(state.bodychecks || {}).sort((a, b) => String(b.date).localeCompare(a.date))[0];
  const rows = RF_MEAS.map(([f, n]) => { const S = rfMeasSeries(f); if (!S.length && /ancien/.test(n)) return "";
    const c = S[S.length - 1], p = S[S.length - 2], open = RF.measOpen === f;
    return `<div class="rf-meas${open ? " open" : ""}"><button class="rf-mrow" data-rfmeas="${f}"><span class="n">${n}</span><span class="num v">${c ? fmt(c.v, 1) + " cm" : "–"}</span><span class="meta num">${c && p ? (c.v - p.v > 0 ? "+" : "") + fmt(c.v - p.v, 1) : ""}${c ? " · " + rfFmtDate(c.k) : ""}</span></button>
      ${open ? `<div class="rf-mdet">${rfChart(S, { unit: "cm", aria: n })}<div class="tablewrap"><table class="rf-t"><thead><tr><th>Date</th><th>cm</th><th></th></tr></thead><tbody>${S.slice().reverse().map(x => `<tr><td>${rfFmtDate(x.k)}</td><td><input class="rf-min" type="text" inputmode="decimal" value="${fmt(x.v, 1)}" data-rfmedit="${f}|${x.k}" aria-label="${esc(n)} le ${rfFmtDate(x.k)}"></td><td><button class="linkbtn danger" data-rfmdel="${f}|${x.k}">${RF.arm === f + "|" + x.k ? "Confirmer la suppression" : "Supprimer"}</button></td></tr>`).join("")}</tbody></table></div></div>` : ""}</div>` }).join("");
  return `${suiviHead("corps")}<section class="card"><div class="rf-h"><h2>Poids</h2><span class="meta">${lk ? "dernière pesée " + rfFmtDate(lk) : "aucune pesée"}</span></div>
    <div class="rf-kpis k3"><div><span class="lbl">Actuel</span><b class="num">${w != null ? fmt(w) : "–"}</b><span class="meta">kg</span></div><div><span class="lbl">Objectif</span><b class="num">${fmt(GOAL, GOAL % 1 ? 1 : 0)}</b><span class="meta">${a7 != null ? (a7 > GOAL ? "−" + fmt(a7 - GOAL, 1) + " kg à faire" : "atteint") : ""}</span></div><div><span class="lbl">7 jours</span><b class="num">${a7 != null && a7p != null ? (a7 - a7p > 0 ? "+" : "") + fmt(a7 - a7p, 1) : "–"}</b><span class="meta">moyenne glissante</span></div></div>
    <div class="chips rf-per">${[["7", "7 j"], ["30", "30 j"], ["90", "90 j"], ["365", "1 an"], ["all", "Tout"]].map(([v, l]) => `<button class="chip${per === v ? " on" : ""}" data-rfcper="${v}">${l}</button>`).join("")}</div>
    ${rfChart(wpts, { unit: "kg", goal: GOAL, aria: "Courbe du poids" })}
    <div class="rf-steprow"><input id="rf-w" type="text" inputmode="decimal" placeholder="Poids du ${rfFmtDate(k)} (kg)" value="${num(day(k).weight) != null ? fmt(num(day(k).weight)) : ""}" aria-label="Poids"><button class="btn" data-rfwsave="1">Enregistrer</button></div>
    ${lastBody ? `<span class="meta">Masse grasse estimée ${fmt(lastBody.bf)} % (${rfFmtDate(lastBody.date)}) — estimation, pas une mesure.</span>` : ""}</section>
    <section class="card"><div class="rf-h"><h2>Mensurations</h2><span class="meta">en cm</span></div>
    <details class="rf-mquick"><summary class="btn ghost">Saisir des mesures (${rfFmtDate(k)})</summary><div class="rf-mgrid">${RF_MEAS.filter(([, n]) => !/ancien/.test(n)).map(([f, n]) => `<label>${n}<input type="text" inputmode="decimal" data-rfmq="${f}" value="${num(((state.measures || {})[k] || {})[f]) != null ? fmt(num(state.measures[k][f]), 1) : ""}"></label>`).join("")}</div><button class="btn wide" data-rfmqsave="1">Enregistrer les mesures saisies</button><span class="meta">Remplis seulement ce que tu as mesuré.</span></details>
    ${rows}</section>
    <section class="card"><div class="pmenu"><button class="prow" data-goto="profil" data-psub="lab"><span><b>Composition, tests et analyses</b><span class="meta">Laboratoire physique existant</span></span><span class="chev">›</span></button></div></section>`;
}
async function rfSaveMeasures(pairs, k){
  const cur = Object.assign({}, (state.measures || {})[k] || {}); let n = 0;
  pairs.forEach(([f, v]) => { const x = num(v); if (v === "" || v == null) return; if (x == null || x <= 0 || x > 300) return; if (num(cur[f]) !== x) { rfSafe(() => logChange("Mensuration " + f + " (" + k + ")", cur[f], x, "manuel")); cur[f] = String(x); n++ } });
  if (!n) return 0; cur.updated = Date.now(); await putDoc("measures", k, cur); return n;
}
/* --- Hydratation --- */
function viewEau(){
  const k = state.sel, s = rfSafe(() => pxdDay(k), { water: 0, hydra: 0, ml: 0 }), goal = glassTarget(k) * 250, ml = s.hydra, p = Math.min(1, ml / goal), L = 2 * Math.PI * 52;
  const items = (day(k).drinks || []).slice().reverse();
  return `${suiviHead("eau")}<section class="card rf-water"><div class="rf-wwrap"><svg viewBox="0 0 120 120" class="rf-wring" role="img" aria-label="Hydratation ${fmt(ml / 1000, 2)} litres sur ${fmt(goal / 1000, 1)}"><circle cx="60" cy="60" r="52" class="trk" style="stroke:var(--c-h2o)"/><circle cx="60" cy="60" r="52" class="val" style="stroke:var(--c-h2o);stroke-dasharray:${L.toFixed(1)};stroke-dashoffset:${(L * (1 - p)).toFixed(1)}" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" class="rf-cv">${fmt(ml / 1000, 2)}</text><text x="60" y="74" text-anchor="middle" class="rf-cu">/ ${fmt(goal / 1000, 1)} L</text></svg>
      <div class="rf-wbtns">${[150, 250, 330, 500].map(v => `<button class="btn ghost" data-rfwater="${v}">+ ${v} ml</button>`).join("")}<div class="rf-steprow"><input id="rf-wml" type="number" inputmode="numeric" placeholder="ml" aria-label="Quantité d'eau en ml"><button class="btn" data-rfwatercustom="1">Ajouter</button></div></div></div>
    <span class="meta">Eau ${fmt(s.water / 1000, 2)} L + autres boissons ${fmt(s.ml / 1000, 2)} L. Compteur de verres (25 cl) : ${num(day(k).glasses) || 0}.</span>
    <div class="row"><button class="btn ghost sm" data-step="glasses" data-d="-1">− 1 verre</button><button class="btn ghost sm" data-step="glasses" data-d="1">+ 1 verre</button></div></section>
    ${rfSafe(() => drinksCardHTML(k))}`;
}
/* --- Activité --- */
function viewActivite(){
  const k = state.sel, d = day(k), sa = rfSafe(() => actsOf(k), []), da = d.acts || [], st = num(d.steps);
  const list = sa.map(a => `<div class="pxl-exr"><span>${esc(rfSafe(() => cname(a), a.t))}<span class="meta"> · séance</span></span><span class="meta num">${esc(rfSafe(() => cSummary(a), ""))}${a.hr ? " · FC " + a.hr : ""}${a.notes ? " · " + esc(a.notes) : ""}</span></div>`).join("") + da.map(a => `<div class="pxl-exr"><span>${esc(a.n)}</span><span class="meta num">${a.min} min · ~${Math.round((a.met - 1) * (weightAt(k) || 80) * a.min / 60)} kcal estimées</span></div>`).join("");
  const hist = rfDays(30, k).reverse().map(x => { const dd = day(x), s2 = sess(x), n = (dd.acts || []).length + ((s2 && s2.acts) || []).length, stp = num(dd.steps); if (!n && stp == null && !(s2 && s2.done)) return "";
    return `<button class="pxl-exr rf-hrow" data-rfday="${x}"><span>${rfFmtDate(x)}</span><span class="meta num">${stp != null ? stp.toLocaleString("fr-FR") + " pas" : ""}${s2 && s2.done ? " · séance" : ""}${n ? " · " + n + " activité" + (n > 1 ? "s" : "") : ""}</span></button>` }).join("");
  return `${suiviHead("activite")}<section class="card"><div class="rf-h"><h2>Aujourd'hui</h2><span class="meta">${rfFmtDate(k)}</span></div>
    <div class="rf-steprow"><input id="pxl-steps" type="number" inputmode="numeric" min="0" step="100" placeholder="Pas" value="${st != null ? st : ""}" aria-label="Nombre de pas"><button class="btn" data-pxlsteps="1">Enregistrer les pas</button></div>
    ${list || `<p class="meta">Aucune activité enregistrée ce jour.</p>`}
    <div class="row"><button class="btn ghost" data-rfgocat="cardio">+ Course, vélo, marche, cardio</button><button class="btn ghost" data-rfgocat="sport">+ Padel, foot, autre sport</button><button class="btn ghost" data-goto="journee">+ Activité du quotidien</button></div>
    <span class="meta">Seules les valeurs saisies ou mesurées sont affichées ; les calories d'activité sont des estimations (MET).</span></section>
    <section class="card"><h2>30 derniers jours</h2>${hist || `<p class="meta">Pas encore d'historique.</p>`}</section>`;
}
/* --- Statistiques : tableau de bord modulaire --- */
const RF_MODS = {
  poids: ["Corps", "Poids", D => rfChart(D.map(k => ({ k, v: num(day(k).weight) })), { unit: "kg", goal: GOAL, aria: "Poids" })],
  taille: ["Corps", "Tour de taille", D => rfChart(rfMeasSeries("taille").filter(p => p.k >= D[0] && p.k <= D[D.length - 1]), { unit: "cm", aria: "Tour de taille" })],
  mesures: ["Corps", "Mensurations (début → fin)", D => { const r = RF_MEAS.map(([f, n]) => { const S = rfMeasSeries(f).filter(p => p.k >= D[0] && p.k <= D[D.length - 1]); return S.length ? `<tr><td>${n}</td><td class="num">${fmt(S[0].v, 1)}</td><td class="num">${fmt(S[S.length - 1].v, 1)}</td><td class="num">${(S[S.length - 1].v - S[0].v > 0 ? "+" : "") + fmt(S[S.length - 1].v - S[0].v, 1)}</td></tr>` : "" }).join(""); return r ? `<table class="rf-t"><thead><tr><th></th><th>Début</th><th>Fin</th><th>Δ</th></tr></thead><tbody>${r}</tbody></table>` : `<p class="meta rf-empty">Aucune mensuration sur la période.</p>` }],
  objectif: ["Corps", "Progression vers l'objectif", () => { const lk = Object.keys(state.days).filter(x => num(state.days[x].weight) != null).sort().pop(), a = lk ? rollingAvg(lk) : null, span = START_WEIGHT - GOAL, p = a != null && span ? Math.max(0, Math.min(100, (START_WEIGHT - a) / span * 100)) : null; return p == null ? `<p class="meta rf-empty">Pas de pesée.</p>` : `<div class="bar"><i style="width:${p}%"></i></div><span class="meta">${Math.round(p)} % du chemin : ${fmt(START_WEIGHT, 1)} → ${fmt(a, 1)} kg, objectif ${fmt(GOAL, 1)} kg.</span>` }],
  kcal: ["Nutrition", "Calories par jour", D => { const P = D.map(k => ({ k, v: rfSafe(() => energy(k).eaten, null) })); const a = avg(P.map(p => p.v)); return rfChart(P, { type: "bar", zero: true, unit: "kcal", goal: T.kcalMax, color: "var(--c-kcal)", aria: "Calories" }) + `<span class="meta">Moyenne ${a != null ? Math.round(a) + " kcal" : "–"} sur les jours saisis.</span>` }],
  prot: ["Nutrition", "Protéines par jour", D => { const P = D.map(k => ({ k, v: num(day(k).prot) })); const a = avg(P.map(p => p.v)); return rfChart(P, { type: "bar", zero: true, unit: "g", goal: T.prot, color: "var(--c-prot)", aria: "Protéines" }) + `<span class="meta">Moyenne ${a != null ? Math.round(a) + " g" : "–"}.</span>` }],
  macros: ["Nutrition", "Glucides, lipides et répartition", D => { let p = 0, g = 0, l = 0, n = 0; D.forEach(k => { const ms = day(k).meals || []; if (!ms.some(m => num(m.gl) != null)) return; n++; ms.forEach(m => { p += num(m.prot) || 0; g += num(m.gl) || 0; l += num(m.li) || 0 }) }); if (!n) return `<p class="meta rf-empty">Glucides et lipides renseignés sur aucun jour de la période.</p>`; const kp = p * 4, kg = g * 4, kl = l * 9, t = kp + kg + kl || 1; return `<div class="rf-split"><i style="width:${kp / t * 100}%;background:var(--c-prot)"></i><i style="width:${kg / t * 100}%;background:var(--c-carb)"></i><i style="width:${kl / t * 100}%;background:var(--c-fat)"></i></div><span class="meta">Sur ${n} jour${n > 1 ? "s" : ""} complets : protéines ${Math.round(p / n)} g (${Math.round(kp / t * 100)} %), glucides ${Math.round(g / n)} g (${Math.round(kg / t * 100)} %), lipides ${Math.round(l / n)} g (${Math.round(kl / t * 100)} %) par jour. Calcul 4/4/9 kcal par gramme.</span>` }],
  regul: ["Nutrition", "Régularité alimentaire", D => { const n = D.filter(k => (day(k).meals || []).length).length; return `<b class="num rf-big">${n} / ${D.length}</b><span class="meta"> jours avec au moins un repas saisi.</span>` }],
  seances: ["Performance", "Séances terminées", D => { const n = D.filter(k => { const s = sess(k); return s && s.done }).length; const wk = {}; D.forEach(k => { const s = sess(k); if (s && s.done) { const w = addDays(k, -((parseKey(k).getDay() + 6) % 7)); wk[w] = (wk[w] || 0) + 1 } }); return `<b class="num rf-big">${n}</b><span class="meta"> séances sur la période.</span>` + rfChart(Object.keys(wk).sort().map(k => ({ k, v: wk[k] })), { type: "bar", zero: true, unit: "séances", aria: "Séances par semaine", empty: "Aucune séance terminée." }) }],
  volume: ["Performance", "Volume d'entraînement (kg × rép.)", D => rfChart(D.map(k => { const s = sess(k); if (!s || !s.done) return { k, v: null }; let v = 0; Object.values(s.ex || {}).forEach(c => (c && c.sets || []).forEach(x => v += (num(x.kg) || 0) * (num(x.r) || 0))); return { k, v: v || null } }), { type: "bar", zero: true, unit: "kg", aria: "Volume", empty: "Aucune série avec charge sur la période." })],
  charges: ["Performance", "Progression des charges", D => { const best = {}; D.forEach(k => { const s = sess(k); if (!s) return; Object.entries(s.ex || {}).forEach(([id, c]) => { if (!c) return; const kg = Math.max(0, ...((c.sets || []).map(x => num(x.kg) || 0))); if (!kg) return; const e = rfSafe(() => effId(id, c), id); (best[e] = best[e] || []).push({ k, v: kg }) }) }); const rows = Object.entries(best).filter(([, L]) => L.length > 1).map(([e, L]) => [e, L[0].v, L[L.length - 1].v, Math.max(...L.map(x => x.v))]).sort((a, b) => (b[2] - b[1]) - (a[2] - a[1])).slice(0, 8); return rows.length ? `<table class="rf-t"><thead><tr><th>Exercice</th><th>Début</th><th>Fin</th><th>Max</th></tr></thead><tbody>${rows.map(([e, a, b, m]) => `<tr><td>${esc(rfSafe(() => exInfo(e).n, e))}</td><td class="num">${fmt(a, 1)}</td><td class="num">${fmt(b, 1)}</td><td class="num">${fmt(m, 1)}</td></tr>`).join("")}</tbody></table>` : `<p class="meta rf-empty">Il faut au moins deux séances avec charge sur le même exercice.</p>` }],
  records: ["Performance", "Records personnels", () => `<p class="meta">Calculés sur toutes tes séances.</p><button class="btn ghost" data-goto="records">Voir les records ›</button>`],
  muscles: ["Performance", "Répartition musculaire (séries)", D => { const g = {}; D.forEach(k => { const s = sess(k); if (!s || !s.done) return; Object.entries(s.ex || {}).forEach(([id, c]) => { if (!c) return; const n = (c.sets || []).filter(x => x && (x.r || x.kg)).length; if (!n) return; const M = rfSafe(() => exMuscles(effId(id, c)).p, []); M.forEach(m => g[m] = (g[m] || 0) + n) }) }); const E = Object.entries(g).sort((a, b) => b[1] - a[1]); const mx = E.length ? E[0][1] : 1; return E.length ? E.map(([m, n]) => `<div class="rf-hbar"><span>${esc(m)}</span><span class="bar"><i style="width:${n / mx * 100}%"></i></span><span class="num meta">${n}</span></div>`).join("") : `<p class="meta rf-empty">Aucune série sur la période.</p>` }],
  eau: ["Habitudes", "Hydratation (L)", D => rfChart(D.map(k => { const h = rfHydra(k); return { k, v: h ? h / 1000 : null } }), { type: "bar", zero: true, unit: "L", goal: T.glasses * .25, color: "var(--c-h2o)", aria: "Hydratation" })],
  pas: ["Habitudes", "Pas", D => rfChart(D.map(k => ({ k, v: num(day(k).steps) })), { type: "bar", zero: true, unit: "pas", goal: T.steps, color: "var(--c-act)", aria: "Pas" })],
  activites: ["Habitudes", "Minutes d'activité", D => rfChart(D.map(k => { let m = 0; (day(k).acts || []).forEach(a => m += num(a.min) || 0); rfSafe(() => actsOf(k), []).forEach(a => m += (a.dur || 0) / 60); const s = sess(k); if (s && s.done && s.type) m += rfSafe(() => sessionMinutes(k, s.type), 0) || 0; return { k, v: m || null } }), { type: "bar", zero: true, unit: "min", color: "var(--c-act)", aria: "Activité" })],
  objectifs: ["Habitudes", "Objectifs quotidiens atteints", D => { const c = { kcal: 0, prot: 0, pas: 0, eau: 0 }; let n = 0; D.forEach(k => { const d = day(k), E = rfSafe(() => energy(k).eaten, null); if (!d.updated) return; n++; if (E != null && E >= T.kcalMin && E <= T.kcalMax) c.kcal++; if (num(d.prot) >= T.prot) c.prot++; if (num(d.steps) >= T.steps) c.pas++; if (rfHydra(k) >= glassTarget(k) * 250) c.eau++ }); return n ? `<div class="rf-kpis">${[["Calories", c.kcal, "var(--c-kcal)"], ["Protéines", c.prot, "var(--c-prot)"], ["Pas", c.pas, "var(--c-act)"], ["Eau", c.eau, "var(--c-h2o)"]].map(([l, v, col]) => `<div><span class="lbl">${l}</span><b class="num" style="color:${col}">${v}/${n}</b></div>`).join("")}</div><span class="meta">Jours où l'objectif est atteint, sur ${n} jours saisis.</span>` : `<p class="meta rf-empty">Aucun jour saisi.</p>` }]
};
const RF_MODS_DEF = ["poids", "kcal", "prot", "seances", "eau", "pas", "objectifs"];
function viewStats(){
  const P = rfPrefs(), mods = (P.stats || RF_MODS_DEF.map(id => ({ id }))).filter(m => RF_MODS[m.id]), per = RF.statPer, D = rfPeriodDays(per);
  const cards = mods.map((m, i) => { const [cat, ttl, fn] = RF_MODS[m.id];
    return `<section class="card rf-mod${m.closed ? " closed" : ""}"><div class="rf-h"><button class="rf-mtog" data-rfmtog="${m.id}"><span class="lbl">${cat}</span><h2>${ttl}</h2></button><span class="rf-mctl"><button class="ib" data-rfmup="${i}" aria-label="Monter">↑</button><button class="ib" data-rfmdown="${i}" aria-label="Descendre">↓</button><button class="ib" data-rfmrm="${m.id}" aria-label="Retirer de l'affichage">✕</button></span></div>${m.closed ? "" : rfSafe(() => fn(D), `<p class="meta">Calcul impossible.</p>`)}</section>` }).join("");
  const hidden = Object.keys(RF_MODS).filter(id => !mods.some(m => m.id === id));
  return `${suiviHead("stats")}<section class="card rf-statbar"><div class="chips">${[["7", "7 j"], ["30", "30 j"], ["90", "3 mois"], ["365", "1 an"], ["custom", "Période…"]].map(([v, l]) => `<button class="chip${per === v ? " on" : ""}" data-rfsper="${v}">${l}</button>`).join("")}</div>
    ${per === "custom" ? `<div class="rf-steprow"><input type="date" id="rf-sfrom" value="${RF.statFrom || addDays(todayKey(), -30)}" aria-label="Du"><input type="date" id="rf-sto" value="${RF.statTo || todayKey()}" aria-label="Au"><button class="btn sm" data-rfsapply="1">OK</button></div>` : ""}
    <span class="meta">${rfFmtDate(D[0])} → ${rfFmtDate(D[D.length - 1])} · calculé sur tes données réelles</span></section>
    ${cards || `<p class="meta rf-empty card">Aucun module affiché.</p>`}
    <section class="card"><button class="btn ghost wide" data-rfmadd="1">＋ Ajouter un module</button>${RF.statAdd ? `<div class="chips">${hidden.length ? hidden.map(id => `<button class="chip" data-rfmaddid="${id}">${RF_MODS[id][0]} · ${RF_MODS[id][1]}</button>`).join("") : `<span class="meta">Tous les modules sont affichés.</span>`}</div>` : ""}</section>`;
}
async function rfModsSet(fn){ const P = rfPrefs(), mods = (P.stats || RF_MODS_DEF.map(id => ({ id }))).map(m => Object.assign({}, m)); fn(mods); await rfSetPref({ stats: mods }) }
PX_VIEWS.corps = () => viewCorps();
PX_VIEWS.eau = () => viewEau();
PX_VIEWS.activite = () => viewActivite();
PX_VIEWS.stats = () => viewStats();

/* =====================================================================
   SPORT
   ===================================================================== */
(function(){ const _th = trainHead;
  trainHead = function(cur){
    const main = [["seance", "Séance"], ["messeances", "Mes séances"], ["atlas", "Atlas"], ["exos", "Exercices"]];
    const more = PXL_MORE.filter(x => !main.some(m => m[0] === x[0]));
    const inMore = more.find(x => x[0] === cur);
    return `<div class="useg wide rf-seg" role="tablist">${main.map(([t, l]) => `<button role="tab" class="${cur === t ? "on" : ""}" data-goto="${t}"${t === "seance" ? ' data-pxlsum="1"' : ""}>${l}</button>`).join("")}<button role="tab" class="${inMore || cur === "trainplus" ? "on" : ""}" data-goto="trainplus">${inMore ? esc(inMore[1].split(" ")[0]) : "Plus"}</button></div>`;
  } })();
/* en-tête du mode séance en direct + chrono de repos manuel */
function rfLiveHeadHTML(){
  const k = state.sel, s = sess(k); if (!s || !s.startedAt || s.done) return "";
  const P = PROGRAM[s.type] || {}, ids = (P.ex || []).map(e => e.id).concat((s.extra || []).map(e => e.id));
  let done = 0, sets = 0, total = 0; ids.forEach(id => { const c = (s.ex || {})[id]; if (c && c.skip) return; const n = (c && c.n) || ((P.ex || []).find(e => e.id === id) || {}).sets || 3; total += +n || 3; const S = ((c && c.sets) || []).filter(x => x && (x.r || x.kg)).length; sets += S; if (S && S >= (+n || 3)) done++ });
  const pct = total ? Math.min(100, sets / total * 100) : 0;
  return `<section class="card rf-live"><div class="rf-h"><div><span class="lbl">En cours</span><h2>${esc(P.name || "Séance")}</h2></div><b class="num rf-el" data-rfel="${s.startedAt}">${rfElapsed(s.startedAt)}</b></div>
    <div class="bar"><i style="width:${pct}%"></i></div><span class="meta">${done}/${ids.length} exercices · ${sets}/${total} séries</span>
    <div class="row">${[60, 90, 120, 180].map(v => `<button class="btn ghost sm" data-rest="${v}" data-restlabel="Repos">Repos ${v >= 120 ? v / 60 + " min" : v + " s"}</button>`).join("")}</div></section>`;
}
function rfElapsed(t){ const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") }
setInterval(() => document.querySelectorAll("[data-rfel]").forEach(el => el.textContent = rfElapsed(+el.dataset.rfel)), 1000);
/* résumé de fin de séance enrichi : muscles, records, note */
function rfEndSummaryHTML(){
  const k = state.sel, s = sess(k); if (!s || !s.done) return "";
  const M = {}, rec = [];
  Object.entries(s.ex || {}).forEach(([id, c]) => { if (!c) return; const S = (c.sets || []).filter(x => x && (x.r || x.kg)); if (!S.length) return; const e = rfSafe(() => effId(id, c), id);
    rfSafe(() => exMuscles(e).p, []).forEach(m => M[m] = 1);
    const best = Math.max(0, ...S.map(x => num(x.kg) || 0)); if (!best) return;
    let prev = 0; Object.keys(state.sessions).filter(x => x < k).forEach(x => { const o = state.sessions[x]; Object.entries((o && o.ex) || {}).forEach(([i2, c2]) => { if (c2 && rfSafe(() => effId(i2, c2), i2) === e) (c2.sets || []).forEach(z => prev = Math.max(prev, num(z.kg) || 0)) }) });
    if (prev && best > prev) rec.push(rfSafe(() => exInfo(e).n, e) + " : " + fmt(best, 1) + " kg (avant " + fmt(prev, 1) + ")") });
  return `<section class="card rf-end"><h2>Fin de séance</h2>${Object.keys(M).length ? `<span class="meta">Muscles principaux : ${Object.keys(M).map(esc).join(", ")}</span>` : ""}
    ${rec.length ? `<div class="rf-rec">${rec.map(r => `<span class="chip on">Record · ${esc(r)}</span>`).join("")}</div>` : `<span class="meta">Pas de nouveau record de charge cette fois.</span>`}
    <label class="rf-note">Note<textarea id="rf-snote" rows="2" placeholder="Sensations, douleurs, contexte…">${esc(s.note || "")}</textarea></label><button class="btn ghost sm" data-rfsnote="1">Enregistrer la note</button></section>`;
}
(function(){
  const _s = pxlSessSummaryHTML;
  pxlSessSummaryHTML = function(){ return rfSafe(rfLiveHeadHTML) + _s() + rfSafe(rfEndSummaryHTML) };
  const _v = viewSeance;
  viewSeance = function(){ const h = _v(); return PXL.sessOpen ? h.replace('<button class="linkbtn backlink" data-pxsclose="1">‹ Résumé et muscles</button>', '<button class="linkbtn backlink" data-pxsclose="1">‹ Résumé et muscles</button>' + rfSafe(rfLiveHeadHTML)) : h };
})();
/* chrono : contrôles pause, reprise, réinitialisation, passer */
function rfTimerCtl(){
  const bar = document.getElementById("timerbar"); if (!bar || bar.hidden) { const c = document.getElementById("rf-tctl"); if (c) c.remove(); return }
  if (!document.getElementById("rf-tctl")) bar.insertAdjacentHTML("afterbegin", `<div id="rf-tctl" class="rf-tctl"><button data-rftpause="1" aria-label="Pause">Pause</button><button data-rftreset="1" aria-label="Réinitialiser">↺</button><button data-tstop="1" aria-label="Passer">Passer</button></div>`);
  const b = document.querySelector("[data-rftpause]"); if (b) b.textContent = RF.rest ? "Reprendre" : "Pause";
}
/* chrono en pause : barre dédiée (le minuteur d'origine est arrêté, le temps restant est gardé) */
function rfPausedBar(){ let el = document.getElementById("rf-paused");
  if (!RF.rest) { if (el) el.remove(); return }
  const h = `<div class="rf-pbox"><span class="num"><b>${Math.floor(RF.rest.left / 60)}:${String(RF.rest.left % 60).padStart(2, "0")}</b> repos en pause</span><button data-rftpause="1">Reprendre</button><button data-rftreset="1">↺</button><button data-rftstop="1">Passer</button></div>`;
  if (!el) { document.body.insertAdjacentHTML("beforeend", `<div id="rf-paused" class="rf-paused" role="timer">${h}</div>`) } else el.innerHTML = h }
setInterval(() => rfSafe(rfTimerCtl), 500);

/* =====================================================================
   PROFIL
   ===================================================================== */
function rfSyncHTML(){
  const web = !!window.WA_CONFIG, online = navigator.onLine;
  const b = Object.values(state.backups || {}).sort((x, y) => (y.ts || 0) - (x.ts || 0))[0];
  const st = state.status === "ready" ? (online ? "Connecté" : "Hors connexion") : state.status === "error" ? "Erreur de connexion" : "Connexion en cours…";
  return `<section class="card rf-sync"><div class="rf-h"><h2>Synchronisation et sauvegardes</h2><span class="rf-dot ${state.status === "ready" && online ? "ok" : "ko"}">${st}</span></div>
    <span class="meta">${web ? "Version publique : données enregistrées sur ce téléphone puis envoyées sur ton compte anonyme (Supabase). Les autres appareils ne voient pas ces données." : "Version privée : données enregistrées dans ton compte Claude, retrouvées sur iPhone, iPad et Mac dès que tu ouvres l'appli connecté à Claude. Hors connexion, l'enregistrement n'est pas garanti."}</span>
    <span class="meta">Dernière sauvegarde : ${b ? new Date(b.ts).toLocaleString("fr-FR") + (b.reason ? " · " + esc(b.reason) : "") : "aucune"}</span>
    <div class="row"><button class="btn ghost" data-psub="reglages">Sauvegarder, exporter, restaurer ›</button></div></section>`;
}
function rfPersoHTML(){
  const P = rfPrefs(), th = P.theme || "dark";
  return `<section class="card"><h2>Personnalisation</h2><span class="lbl">Apparence</span><div class="chips">${[["dark", "Sombre"], ["light", "Clair"], ["auto", "Comme l'appareil"]].map(([v, l]) => `<button class="chip${th === v ? " on" : ""}" data-rftheme="${v}">${l}</button>`).join("")}</div>
    <span class="lbl">Raccourcis de l'accueil</span><div class="chips">${Object.entries(RF_SC).map(([id, [l]]) => `<button class="chip${(P.shortcuts || RF_SC_DEF).includes(id) ? " on" : ""}" data-rfsc="${id}">${l}</button>`).join("")}</div>
    <span class="lbl">Unités</span><span class="meta">kg, km, cm et litres. Les autres unités ne sont pas disponibles pour l'instant.</span>
    <span class="meta">La couleur verte 3D2Y est fixe. Modules de statistiques : Suivi › Stats.</span></section>`;
}
(function(){
  const _vp = viewProfil;
  viewProfil = function(){
    const h = _vp(); if (state.psub) return h;
    try {
      const tp = document.createElement("template"); tp.innerHTML = h; const els = [...tp.content.children];
      const goals = `<section class="card"><h2>Mes objectifs</h2><div class="rf-kpis"><div><span class="lbl">Poids</span><b class="num">${fmt(GOAL, GOAL % 1 ? 1 : 0)} kg</b></div><div><span class="lbl">Calories</span><b class="num" style="color:var(--c-kcal)">${T.kcalMin}–${T.kcalMax}</b></div><div><span class="lbl">Protéines</span><b class="num" style="color:var(--c-prot)">${T.prot} g</b></div><div><span class="lbl">Pas</span><b class="num" style="color:var(--c-act)">${T.steps.toLocaleString("fr-FR")}</b></div><div><span class="lbl">Eau</span><b class="num" style="color:var(--c-h2o)">${fmt(T.glasses * .25, 1)}–${fmt(T.glassesTrain * .25, 1)} L</b></div></div>
        <div class="row"><button class="btn ghost" data-psub="plan">Modifier mes objectifs et mon plan ›</button></div><span class="meta">Toute modification proposée par le coach reste à valider manuellement.</span></section>`;
      const out = []; els.forEach((el, i) => { out.push(el.outerHTML); if (i === 1) out.push(goals + rfPersoHTML()) });
      return out.join("") + rfSyncHTML();
    } catch (e) { console.warn(e); return h }
  };
})();

/* =====================================================================
   ÉVÉNEMENTS
   ===================================================================== */
document.addEventListener("click", async e => {
  const t = e.target.closest && e.target.closest("[data-rfring],[data-rfgo],[data-rfwater],[data-rfwatercustom],[data-rfsc],[data-rfscedit],[data-rfscdone],[data-rfmeal],[data-rfcat],[data-rfqedit],[data-rfqok],[data-rfmeas],[data-rfmdel],[data-rfmqsave],[data-rfwsave],[data-rfcper],[data-rfsper],[data-rfsapply],[data-rfmtog],[data-rfmup],[data-rfmdown],[data-rfmrm],[data-rfmadd],[data-rfmaddid],[data-rfgocat],[data-rfday],[data-rfsnote],[data-rftheme],[data-rftpause],[data-rftreset],[data-rftstop],[data-rfdrinks]");
  if (!t) return; const d = t.dataset;
  if (d.rfsc && !RF.scEdit && !t.closest(".card.rf-meals") && state.tab !== "profil") return;
  e.preventDefault(); e.stopImmediatePropagation();
  const go = tab => { state.tab = tab; render(); toTop() };
  if (d.rfdrinks) { PXD.open = !PXD.open; PXD.pick = null; PXD.msg = ""; render(); return }
  if (d.rfring) { RF.ring = RF.ring === d.rfring ? "" : d.rfring; render(); return }
  if (d.rfgo) { if (d.rfgo === "seance") PXL.wantSum = true; go(d.rfgo); return }
  if (d.rfwater) { await pxdAdd(pxdFromPreset(PXD_PRESETS.find(p => p.k === "eau"), +d.rfwater)); return }
  if (d.rfwatercustom) { const v = num((document.getElementById("rf-wml") || {}).value || ""); if (v > 0 && v <= 3000) await pxdAdd(pxdFromPreset(PXD_PRESETS.find(p => p.k === "eau"), Math.round(v))); return }
  if (d.rfscedit) { RF.scEdit = true; render(); return }
  if (d.rfscdone) { RF.scEdit = false; render(); return }
  if (d.rfsc) { const L = (rfPrefs().shortcuts || RF_SC_DEF).slice(), i = L.indexOf(d.rfsc); if (i >= 0) L.splice(i, 1); else L.push(d.rfsc); await rfSetPref({ shortcuts: L }); return }
  if (d.rfmeal) { RF.mealOpen = { [d.rfmeal]: true }; go("jour"); return }
  if (d.rfcat) { RF.mealOpen[d.rfcat] = !RF.mealOpen[d.rfcat]; render(); return }
  if (d.rfqedit) { RF.editItem = d.rfqedit; render(); setTimeout(() => { const i = document.getElementById("rf-q"); if (i) { i.focus(); i.select() } }, 30); return }
  if (d.rfqok) { await rfScaleItem(d.rfqok, (document.getElementById("rf-q") || {}).value); return }
  if (d.rfmeas) { RF.measOpen = RF.measOpen === d.rfmeas ? "" : d.rfmeas; render(); return }
  if (d.rfmdel) { if (RF.arm !== d.rfmdel) { RF.arm = d.rfmdel; render(); return } RF.arm = ""; const [f, k] = d.rfmdel.split("|"); const cur = Object.assign({}, state.measures[k] || {}); rfSafe(() => logChange("Mensuration supprimée " + f + " (" + k + ")", cur[f], null, "manuel")); delete cur[f]; cur.updated = Date.now(); await putDoc("measures", k, cur); render(); return }
  if (d.rfmqsave) { const pairs = [...document.querySelectorAll("[data-rfmq]")].map(i => [i.dataset.rfmq, i.value.trim()]); const n = await rfSaveMeasures(pairs, state.sel); RF.msg = n ? n + " mesure(s) enregistrée(s)." : "Rien de nouveau à enregistrer."; render(); return }
  if (d.rfwsave) { const v = num((document.getElementById("rf-w") || {}).value || ""); if (v != null && v > 25 && v < 400) { setDayField("weight", String(v)); render() } return }
  if (d.rfcper) { RF.corpsPer = d.rfcper; render(); return }
  if (d.rfsper) { RF.statPer = d.rfsper; render(); return }
  if (d.rfsapply) { RF.statFrom = (document.getElementById("rf-sfrom") || {}).value || ""; RF.statTo = (document.getElementById("rf-sto") || {}).value || ""; render(); return }
  if (d.rfmtog) { await rfModsSet(M => { const m = M.find(x => x.id === d.rfmtog); if (m) m.closed = !m.closed }); return }
  if (d.rfmup) { await rfModsSet(M => { const i = +d.rfmup; if (i > 0) [M[i - 1], M[i]] = [M[i], M[i - 1]] }); return }
  if (d.rfmdown) { await rfModsSet(M => { const i = +d.rfmdown; if (i < M.length - 1) [M[i + 1], M[i]] = [M[i], M[i + 1]] }); return }
  if (d.rfmrm) { await rfModsSet(M => { const i = M.findIndex(x => x.id === d.rfmrm); if (i >= 0) M.splice(i, 1) }); return }
  if (d.rfmadd) { RF.statAdd = !RF.statAdd; render(); return }
  if (d.rfmaddid) { await rfModsSet(M => M.push({ id: d.rfmaddid })); return }
  if (d.rfgocat) { PXL.sessOpen = true; state.sessCat = d.rfgocat; go("seance"); return }
  if (d.rfday) { state.sel = d.rfday; render(); return }
  if (d.rfsnote) { const k = state.sel, s = Object.assign({}, sess(k)); s.note = (document.getElementById("rf-snote") || {}).value || ""; s.updated = Date.now(); await save("sessions", k, s); render(); return }
  if (d.rftheme) { await rfSetPref({ theme: d.rftheme }); rfApplyTheme(); return }
  if (d.rftpause) { rfSafe(() => { if (RF.rest) { const r = RF.rest; RF.rest = null; startTimer(r.left, r.label) } else if (timer) { RF.rest = { left: Math.max(1, Math.round((timer.end - Date.now()) / 1000)), label: timer.label, dur: timer.dur }; stopTimer() } }); rfSafe(rfPausedBar); return }
  if (d.rftstop) { RF.rest = null; rfSafe(rfPausedBar); return }
  if (d.rftreset) { rfSafe(() => { const dur = timer ? timer.dur : RF.rest && RF.rest.dur, lb = timer ? timer.label : RF.rest && RF.rest.label; RF.rest = null; if (dur) startTimer(dur, lb) }); rfSafe(rfPausedBar); return }
}, true);
document.addEventListener("change", async e => {
  const t = e.target; if (!t || !t.dataset) return;
  if (t.dataset.rfmcat) { await rfSetMealCat(t.dataset.rfmcat, t.value); return }
  if (t.dataset.rfmedit) { const [f, k] = t.dataset.rfmedit.split("|"); await rfSaveMeasures([[f, t.value.trim()]], k); render(); return }
}, true);
document.addEventListener("keydown", e => { if (e.key !== "Enter" || !e.target) return; const id = e.target.id; const map = { "rf-q": "[data-rfqok]", "rf-w": "[data-rfwsave]", "rf-wml": "[data-rfwatercustom]" }; if (map[id]) { e.preventDefault(); const b = document.querySelector(map[id]); if (b) b.click() } }, true);
/* repos : plus de démarrage automatique (voir la modification de construction), le bouton « Repos » de chaque exercice le lance */
window.__rf = { RF, prefs: rfPrefs, ring: rfRingData, mods: RF_MODS, scale: rfScaleItem, measures: rfSaveMeasures, period: rfPeriodDays };
