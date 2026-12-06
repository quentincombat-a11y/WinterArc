/* ===== Mise en page demandée (décembre 2026) : Accueil, Suivi « Aujourd'hui », Entraînement =====
   Rien n'est supprimé des données ni des fonctions : les écrans sont réordonnés, quelques cartes de
   synthèse sont ajoutées, et les écrans secondaires de l'Entraînement passent dans « Plus ». */
const PXL = { sessOpen: false };
const pxlSafe = (f, d = "") => { try { return f() } catch (e) { console.warn(e); return d } };
function pxlGap(k){ const E = energy(k); return { E, gap: E.eaten != null ? E.eaten - E.total : null } }
function pxlGapTxt(g){ return g == null ? "–" : g <= 0 ? "−" + Math.abs(g).toLocaleString("fr-FR") : "+" + g.toLocaleString("fr-FR") }
function pxlGapCol(g){ return g == null ? "fg" : g > 0 ? "bad" : g >= -750 && g <= -300 ? "good" : "warn" }

/* ---------------- ACCUEIL ---------------- */
function pxlStepsHTML(){
  const k = state.sel, st = num(day(k).steps), pct = st ? Math.min(100, st / T.steps * 100) : 0;
  return `<section class="card pxlsteps"><div class="waterhead"><h2 class="ttl"><img class="ico" src="icons/i-steps.webp" alt="">Pas</h2><span class="meta num"><b class="big" style="color:var(--${st >= T.steps ? "good" : "fg"})">${st != null ? st.toLocaleString("fr-FR") : "–"}</b> / ${T.steps.toLocaleString("fr-FR")}</span></div>
    <div class="bar"><i style="width:${pct}%" class="${st >= T.steps ? "ok" : ""}"></i></div>
    <div class="pxl-steprow"><input id="pxl-steps" type="number" inputmode="numeric" min="0" step="100" placeholder="Pas du jour" value="${st != null ? st : ""}" aria-label="Nombre de pas"><button class="btn" data-pxlsteps="1">Enregistrer</button></div></section>`;
}
function pxlCoachTodayHTML(){
  const L = pxlSafe(() => pxcToday(state.sel), []) || []; if (!L.length) return "";
  const rank = { bad: 0, warn: 1, "": 2, good: 3, ok: 3 };
  const items = L.slice().sort((a, b) => (rank[a[0]] ?? 2) - (rank[b[0]] ?? 2)).slice(0, 5);
  return `<section class="card pxlcoachday"><span class="lbl">Coach · aujourd'hui</span>${items.map(([c, t, v, a]) => `<div class="pxcmini"><b style="color:var(--${c === "bad" ? "bad" : c === "warn" ? "warn" : c === "good" || c === "ok" ? "good" : "fg"})">${esc(t)}${v ? " · " + esc(v) : ""}</b>${a ? `<span class="meta">${esc(a)}</span>` : ""}</div>`).join("")}<button class="btn ghost wide" data-psub2="coachrb">Analyse complète</button></section>`;
}
function pxlNutriInject(html){
  const k = state.sel, { E, gap } = pxlGap(k);
  const row = `<div class="pxl-gap"><div><span class="lbl">Mangé</span><b class="num">${E.eaten != null ? E.eaten.toLocaleString("fr-FR") : "–"}</b></div><div><span class="lbl">Dépensé · estimé</span><b class="num">${E.total.toLocaleString("fr-FR")}</b></div><div><span class="lbl">${gap != null && gap > 0 ? "Surplus" : "Déficit"}</span><b class="num" style="color:var(--${pxlGapCol(gap)})">${pxlGapTxt(gap)}</b></div></div>
    <span class="meta">Dépense = métabolisme + pas + séance + cardio et sports saisis (estimation ±10–15 %). Cible : 300 à 750 kcal de déficit.</span>`;
  return html.replace('<button class="btn wide" data-quickmeal="1">', row + '<button class="btn wide" data-quickmeal="1">');
}
function pxlHomeRank(el){
  const c = el.classList, h = el.outerHTML;
  if (c.contains("notice") || (h.indexOf('class="notice"') >= 0 && !c.contains("hcard"))) return 0;
  if (c.contains("pxquick")) return 1;
  if (h.indexOf("data-quickmeal") >= 0 && h.indexOf("Nutrition") >= 0) return 2;
  if (c.contains("pxlsteps")) return 3;
  if (c.contains("sesscard")) return 4;
  if (c.contains("pxtoday")) return 5;
  if (h.indexOf("Poids · moyenne") >= 0) return 6;
  if (c.contains("pxlcoachday")) return 8;
  if (c.contains("pxchome")) return 9;
  if (h.indexOf("notif") >= 0 && !c.contains("hcard")) return 10;
  return 7;
}
(function(){
  const _va = viewAccueil; // déjà enrichi (plans, coach, saisie rapide)
  viewAccueil = function(){
    const h = _va();
    try {
      const tp = document.createElement("template"); tp.innerHTML = h + pxlStepsHTML() + pxlCoachTodayHTML();
      let els = [...tp.content.children].filter(el => !el.classList.contains("tiles")); // eau et pas : remplacés par la saisie rapide et la carte Pas
      els = els.map((el, i) => ({ el, i, r: pxlHomeRank(el) })).sort((a, b) => a.r - b.r || a.i - b.i);
      return els.map(x => x.r === 2 ? pxlNutriInject(x.el.outerHTML) : x.el.outerHTML).join("");
    } catch (e) { console.warn(e); return h }
  };
})();

/* ---------------- SUIVI · AUJOURD'HUI ---------------- */
function pxlEnergyTopHTML(){
  const k = state.sel, d = day(k), { E, gap } = pxlGap(k), prot = num(d.prot), pp = prot != null ? Math.min(100, prot / T.prot * 100) : 0;
  return `<section class="card pxlenergy"><div class="pxl-gap big">
      <div><span class="lbl">Protéines</span><b class="num" style="color:var(--${prot >= T.prot ? "good" : "fg"})">${prot != null ? fmt(prot, 0) : "–"}<span class="unit"> / ${T.prot} g</span></b></div>
      <div><span class="lbl">${gap != null && gap > 0 ? "Surplus" : "Déficit"} du jour</span><b class="num" style="color:var(--${pxlGapCol(gap)})">${pxlGapTxt(gap)}<span class="unit"> kcal</span></b></div></div>
    <div class="bar"><i style="width:${pp}%" class="${prot >= T.prot ? "ok" : ""}"></i></div>
    <div class="pxl-gap"><div><span class="lbl">Mangé</span><b class="num">${E.eaten != null ? E.eaten.toLocaleString("fr-FR") : "–"}</b></div><div><span class="lbl">Dépensé · estimé</span><b class="num">${E.total.toLocaleString("fr-FR")}</b></div><div><span class="lbl">Cible</span><b class="num">${T.kcalMin.toLocaleString("fr-FR")}–${T.kcalMax.toLocaleString("fr-FR")}</b></div></div>
    <div class="row"><button class="btn" data-quickmeal="1">+ Repas</button><button class="btn ghost" data-goto="journee">Bilan énergétique détaillé</button></div></section>`;
}
function pxlMealsDetailHTML(){
  const d = day(state.sel), ms = d.meals || []; if (!ms.length) return "";
  const f = (v, dd = 0) => v == null || v === "" ? "–" : fmt(num(v), dd);
  const tot = { kcal: 0, prot: 0, gl: 0, li: 0, fi: 0, sug: 0 }, has = { gl: 0, li: 0, fi: 0, sug: 0 };
  ms.forEach(m => { tot.kcal += num(m.kcal) || 0; tot.prot += num(m.prot) || 0; ["gl", "li", "fi", "sug"].forEach(x => { if (num(m[x]) != null) { tot[x] += num(m[x]); has[x] = 1 } }) });
  const L = d.drinks || [], dk = L.filter(x => x.kind === "bois").reduce((a, x) => a + (num(x.kcal) || 0), 0), dp = L.filter(x => x.kind === "bois").reduce((a, x) => a + (num(x.prot) || 0), 0);
  const alc = num(d.alcohol) || 0;
  const rows = ms.map(m => `<tr><td>${esc(m.t || "")}</td><td>${esc(m.label || "")}</td><td>${f(m.kcal)}</td><td>${f(m.prot)}</td><td>${f(m.gl)}</td><td>${f(m.li)}</td><td>${f(m.fi)}</td></tr>`).join("");
  return `<section class="card pxlmeals"><h2 class="ttl"><img class="ico" src="icons/i-check.webp" alt="">Bilan de ce que tu as mangé</h2>
    <div class="tablewrap"><table class="pxl-t"><thead><tr><th>Heure</th><th>Repas</th><th>kcal</th><th>Prot. g</th><th>Gluc. g</th><th>Lip. g</th><th>Fibres g</th></tr></thead><tbody>${rows}
    ${dk || dp ? `<tr><td></td><td>Boissons</td><td>${fmt(dk, 0)}</td><td>${fmt(dp, 0)}</td><td>–</td><td>–</td><td>–</td></tr>` : ""}
    ${alc ? `<tr><td></td><td>Alcool (${alc} verre${alc > 1 ? "s" : ""})</td><td>${fmt(alc * alcKcal(), 0)}</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>` : ""}</tbody>
    <tfoot><tr><td></td><td><b>Total</b></td><td><b>${fmt(tot.kcal + dk + alc * alcKcal(), 0)}</b></td><td><b>${fmt(tot.prot + dp, 0)}</b></td><td><b>${has.gl ? fmt(tot.gl, 0) : "–"}</b></td><td><b>${has.li ? fmt(tot.li, 0) : "–"}</b></td><td><b>${has.fi ? fmt(tot.fi, 0) : "–"}</b></td></tr></tfoot></table></div>
    <span class="meta">Chiffres tels qu'enregistrés : valeurs de base (CIQUAL, étiquette) ou estimations selon le repas. « – » = non renseigné.</span></section>`;
}
function pxlSuiviRank(el){
  const c = el.classList, h2 = el.querySelector && el.querySelector("h2"), t = ((h2 && h2.textContent) || "").trim().toLowerCase();
  if (c.contains("useg")) return 0;
  if (el.tagName !== "SECTION" && el.querySelector && el.querySelector(".notice")) return 1;
  if (c.contains("pxlenergy")) return 2;
  if (t === "repas") return 3;
  if (c.contains("pxlmeals")) return 4;
  if (t === "nutrition") return 5;
  if (t === "corps") return 6;
  if (t === "habitudes") return 7;
  if (c.contains("pxd")) return 20;
  return 10;
}
(function(){
  const _vs = viewSuiviDay;
  viewSuiviDay = function(){
    const h = _vs();
    try {
      const tp = document.createElement("template"); tp.innerHTML = pxlEnergyTopHTML() + h + pxlMealsDetailHTML();
      const els = [...tp.content.children].filter(el => {
        const x = el.outerHTML;
        if (el.tagName === "SECTION" && x.indexOf('data-step="glasses"') >= 0 && !el.classList.contains("pxd") && (x.indexOf("data-quickmeal") >= 0 || x.indexOf('class="water"') >= 0)) return false; // résumé du haut et compteur d'eau : déjà sur l'Accueil
        return true;
      }).map((el, i) => ({ el, i, r: pxlSuiviRank(el) })).sort((a, b) => a.r - b.r || a.i - b.i);
      return els.map(x => x.el.outerHTML).join("");
    } catch (e) { console.warn(e); return h }
  };
})();

/* ---------------- ENTRAÎNEMENT ---------------- */
const PXL_MORE = [["messeances", "Mes séances", "i-dumbbell"], ["exos", "Exercices", "i-dumbbell"], ["plans", "Plans d'entraînement", "i-calendar"], ["routines", "Échauffements et routines", "i-check"], ["atlas", "Muscles en détail", "i-muscle"], ["trainhist", "Historique des séances", "i-chart"], ["records", "Records", "i-chart"]];
trainHead = function(cur){
  const more = PXL_MORE.find(x => x[0] === cur);
  return `<div class="useg wide" role="tablist"><button role="tab" class="${cur === "seance" ? "on" : ""}" data-goto="seance" data-pxlsum="1">Séance</button><button role="tab" class="${cur !== "seance" ? "on" : ""}" data-goto="trainplus">${more ? esc(more[1]) + " · Plus" : "Plus"}</button></div>`;
};
function viewTrainPlus(){
  return `<section class="card"><h2>Tout l'entraînement</h2><div class="pmenu">${PXL_MORE.map(([t, l, i]) => `<button class="prow" data-goto="${t}"><img class="ico" src="icons/${i}.webp" alt=""><span>${l}</span><span class="meta">›</span></button>`).join("")}</div></section>`;
}
Object.assign(NAV_GROUP, { trainplus: "seance" });
PX_VIEWS.trainplus = () => trainHead("trainplus") + viewTrainPlus();
function pxlSetsTxt(sets){
  const S = (sets || []).filter(x => x && (x.r || x.kg)); if (!S.length) return "";
  const kgs = [...new Set(S.map(x => x.kg || "0"))];
  if (kgs.length === 1) return (num(kgs[0]) ? kgs[0] + " kg × " : "") + S.map(x => x.r || "?").join(" · ");
  return S.map(x => (num(x.kg) ? x.kg + "×" : "") + (x.r || "?")).join(", ");
}
function pxlSessSummaryHTML(){
  const k = state.sel, s = sess(k), pt = plannedType(k), type = (s && s.type) || pt || "", P = PROGRAM[type];
  const acts = actsOf(k), started = s && s.startedAt && !s.done, done = s && s.done;
  const exRows = []; let nSets = 0, vol = 0;
  if (s && s.ex) Object.entries(s.ex).forEach(([id, cur]) => { if (!cur || cur.skip) return; const S = (cur.sets || []).filter(x => x && (x.r || x.kg)); if (!S.length) return;
    nSets += S.length; S.forEach(x => vol += (num(x.kg) || 0) * (num(x.r) || 0));
    exRows.push(`<div class="pxl-exr"><span>${esc(pxlSafe(() => exInfo(effId(id, cur), cur).n, id))}</span><span class="meta num">${esc(pxlSetsTxt(cur.sets))}</span></div>`) });
  let wod = "";
  if (s && s.wod && P && P.amrap) { const st = pxlSafe(() => wodStats(s.wod, P.amrap), null); if (st) wod = `<div class="pxl-exr"><span>${esc(P.name)}</span><span class="meta num">${st.rounds} tour${st.rounds > 1 ? "s" : ""}${st.partial ? " + " + st.partial + " rép." : ""} · ${st.reps} rép.</span></div>` }
  const actRows = acts.map(a => `<div class="pxl-exr"><span>${esc(pxlSafe(() => cdef(a).n, a.t || "Cardio"))}</span><span class="meta num">${esc(pxlSafe(() => cSummary(a), ""))}</span></div>`).join("");
  const min = done ? pxlSafe(() => sessionMinutes(k, type), null) : null;
  const status = done ? "Faite ✓" : started ? "En cours" : type ? (pt === type ? "Prévue aujourd'hui" : "Choisie") : "Repos";
  const btn = done ? "Voir et modifier le détail" : started ? "Continuer la séance" : type ? "Ouvrir la séance" : "Choisir une séance";
  const content = wod + exRows.join("") + actRows;
  return `<section class="card pxlsess"><button class="pxl-sesshead" data-pxsopen="1">${type ? `<img class="sico" src="icons/s-${sessIco(type)}.webp" alt="">` : ""}<div style="flex:1;min-width:0;text-align:left"><span class="lbl">Séance du jour · ${status}</span><div class="hmid">${type ? esc(P.name) : "Pas de séance"}</div>
      <span class="meta">${[exRows.length ? exRows.length + " exercice" + (exRows.length > 1 ? "s" : "") + " · " + nSets + " séries" : "", vol ? Math.round(vol).toLocaleString("fr-FR") + " kg soulevés" : "", acts.length ? acts.length + " activité" + (acts.length > 1 ? "s" : "") + " cardio/sport" : "", min ? "~" + min + " min" : ""].filter(Boolean).join(" · ") || (type ? esc(P.desc || "") : "Choisis une séance si tu veux t'entraîner.")}</span></div><span class="meta">›</span></button>
    ${content ? `<div class="pxl-exlist">${content}</div>` : ""}
    <div class="row"><button class="btn wide" data-pxsopen="1">${btn}</button></div><div class="row pxl-more"><button class="btn ghost" data-sesscat="cardio">+ Cardio</button><button class="btn ghost" data-sesscat="sport">+ Sport</button></div></section>`;
}
(function(){
  const _vse = viewSeance;
  viewSeance = function(){
    const full = PXL.sessOpen || (typeof sb === "object" && sb.open) || (state.sessCat && state.sessCat !== "muscu");
    if (!full) return `${statusNotice()}${pxlSessSummaryHTML()}${pxlSafe(atlasCardHTML)}`;
    let h = _vse();
    const k = state.sel, s = sess(k), type = (s && s.type) || plannedType(k) || "";
    if ((!state.sessCat || state.sessCat === "muscu") && type && !(PROGRAM[type] && PROGRAM[type].amrap)) h += pxsComboHTML(null, k, s);
    return `<button class="linkbtn backlink" data-pxsclose="1">‹ Résumé et muscles</button>` + h;
  };
})();
/* une séance = un tout : circuit, exercices en plus, cardio et sport dans la même séance */
function pxsComboHTML(body, k, s){
  const acts = actsOf(k);
  return `<section class="card pxlcombo"><h2>Ajouter à cette séance</h2>
    <p class="meta" style="margin:0">Tout ce que tu ajoutes ici reste dans la même séance du jour : circuit, exercices, cardio et sport.</p>
    ${body ? `<span class="lbl">Exercices en plus</span>${body}` : ""}
    ${acts.length ? `<span class="lbl">Cardio et sport de cette séance</span>${acts.map(a => `<div class="pxl-exr"><span>${esc(pxlSafe(() => cdef(a).n, a.t || ""))}</span><span class="meta num">${esc(pxlSafe(() => cSummary(a), ""))}</span></div>`).join("")}` : ""}
    <div class="row"><button class="btn ghost" data-sesscat="cardio">+ Cardio</button><button class="btn ghost" data-sesscat="sport">+ Sport</button></div></section>`;
}
(function(){
  const _ss = startSession;
  startSession = function(){ PXL.sessOpen = true; return _ss.apply(this, arguments) };
})();
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-pxsopen],[data-pxsclose],[data-pxlsteps],[data-pxlsum],[data-sesscat]"); if (!t) return;
  if (t.dataset.sesscat) { PXL.sessOpen = true; return } // laisse le gestionnaire existant changer d'onglet
  if (t.dataset.pxlsum) { PXL.sessOpen = false; PXL.wantSum = true; return }  // « Séance » dans l'en-tête : revient au résumé
  e.preventDefault(); e.stopImmediatePropagation();
  if (t.dataset.pxsopen) { PXL.sessOpen = true; state.sessCat = "muscu"; render(); toTop(); return }
  if (t.dataset.pxsclose) { PXL.sessOpen = false; state.sessCat = "muscu"; render(); toTop(); return }
  if (t.dataset.pxlsteps) { const v = num((document.getElementById("pxl-steps") || {}).value || ""); setDayField("steps", v != null && v >= 0 ? Math.round(v) : null); render(); return }
}, true);
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "pxl-steps") { e.preventDefault(); const b = document.querySelector("[data-pxlsteps]"); if (b) b.click() } }, true);
/* Arrivée sur l'onglet Entraînement par la barre du bas ou un lien « Voir l'entraînement » : résumé + muscles.
   Ouverture par une action (démarrer une séance, rattraper, ouvrir un cardio) : détail de la séance directement. */
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest('[data-tab="seance"],[data-goto="seance"]'); if (t) PXL.wantSum = true }, true);
(function(){
  const _r = render;
  render = function(){
    if (state.tab === "seance" && PXL.lastTab !== "seance") PXL.sessOpen = !PXL.wantSum;
    PXL.wantSum = false; PXL.lastTab = state.tab;
    return _r.apply(this, arguments);
  };
})();
window.__pxl = PXL;
window.__pxlT = { sel: k => { state.sel = k; render() }, circuit: async () => { const b = sessionBody(); b.type = "cindy"; await save("sessions", state.sel, b); state.tab = "seance"; render() }, ev: f => eval(f) };
