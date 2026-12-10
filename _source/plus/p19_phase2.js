/* =====================================================================
   3D2Y — PHASE 2 : finition, compacité, Sport en espaces séparés,
   séries complètes (RPE, tempo, repos), Profil hiérarchisé.
   Aucune donnée modifiée ; champs ajoutés aux séries seulement à la saisie.
   ===================================================================== */
const P2 = { adv: {}, dEdit: "", ringSeen: "" };

/* ---------- Anneaux : animation à l'arrivée sur un jour, états manquant / dépassé ---------- */
(function(){
  const _r = rfRingsHTML;
  rfRingsHTML = function(){
    let h = _r(); const key = state.sel + "|" + (state.status || "");
    if (P2.ringSeen !== key) { P2.ringSeen = key; h = h.replace('<section class="card rf-rings">', '<section class="card rf-rings rf-anim">') }
    // donnée manquante : « non saisi » au lieu d'un tiret seul ; dépassement : « +x % »
    h = h.replace(/<span class="p num">–<\/span>/g, '<span class="p num miss">non saisi</span>');
    h = h.replace(/<span class="p num">(\d+) %( ✓)?<\/span>/g, (m, p, ok) => +p > 100 ? `<span class="p num over">+${+p - 100} %</span>` : m);
    return h;
  };
})();

/* ---------- Boissons : modifier la quantité d'une boisson déjà saisie ---------- */
async function p2DrinkQty(id, ml){
  const k = state.sel, d = day(k), x = (d.drinks || []).find(y => y.id === id); if (!x || !(ml > 0) || ml > 5000) return;
  const p = PXD_PRESETS.find(q => q.k === x.k), t = x.t;
  let nx;
  if (p) nx = pxdFromPreset(p, ml);
  else { const f = ml / (num(x.ml) || ml); nx = { k: x.k, n: x.n, ml, kind: x.kind || "bois" }; ["caf", "kcal", "prot", "sug"].forEach(z => { if (x[z] != null) nx[z] = Math.round(num(x[z]) * f * 10) / 10 }) }
  await pxdDel(id);                    // retire proprement l'ancienne quantité (eau, alcool, kcal, protéines)
  await pxdAdd(nx);                    // ajoute la nouvelle
  const d2 = Object.assign({}, day(k)), L = (d2.drinks || []).slice(), last = L[L.length - 1];
  if (last && t != null) { L[L.length - 1] = Object.assign({}, last, { t }); d2.drinks = L; d2.updated = Date.now(); await save("days", k, d2) }
  rfSafe(() => logChange("Boisson modifiée : " + x.n + " (" + k + ")", x.ml + " ml", ml + " ml", "manuel"));
  P2.dEdit = ""; render();
}
(function(){
  const _w = rfHomeWaterHTML;
  rfHomeWaterHTML = function(){
    let h = _w();
    return h.replace(/<div class="pxd-it"><span class="num meta">([^<]*)<\/span><span><b>([^<]*)<\/b>([\s\S]*?)<\/span><button class="linkbtn" data-pxddel="([^"]+)"/g, (m, t, n, rest, id) => {
      const x = (day(state.sel).drinks || []).find(y => y.id === id), ed = P2.dEdit === id;
      return `<div class="pxd-it"><span class="num meta">${t}</span><span><button class="p2-dname" data-p2dedit="${id}"><b>${n}</b>${rest}</button>${ed && x ? `<span class="p2-dq"><input id="p2-dq" type="text" inputmode="decimal" value="${fmt(num(x.ml) / 10, num(x.ml) % 10 ? 1 : 0)}" aria-label="Nouvelle quantité en cl"><span class="meta">cl</span><button class="btn sm" data-p2dok="${id}">OK</button></span>` : ""}</span><button class="linkbtn" data-pxddel="${id}"`;
    });
  };
})();

/* ---------- Activité : 2 × 2 sur téléphone (CSS) ; Poids : carte compacte (CSS) ---------- */

/* ---------- Nutrition : apports saisis / dépense estimée / déficit estimé, clairement séparés ---------- */
(function(){
  const _n = rfNutriHeadHTML;
  rfNutriHeadHTML = function(){
    const k = state.sel, E = rfSafe(() => energy(k), {}), eaten = E.eaten, gap = eaten != null && E.total ? eaten - E.total : null, rest = eaten != null ? T.kcalMax - eaten : null;
    let h = _n();
    const kp = `<div class="rf-kpis p2-k4"><div><span class="lbl">Apports saisis</span><b class="num" style="color:var(--c-kcal)">${eaten != null ? Math.round(eaten).toLocaleString("fr-FR") : "–"}</b><span class="meta">kcal</span></div>
      <div><span class="lbl">Dépense estimée</span><b class="num">${E.total ? "≈ " + E.total.toLocaleString("fr-FR") : "–"}</b><span class="meta">kcal</span></div>
      <div><span class="lbl">${gap != null && gap > 0 ? "Surplus estimé" : "Déficit estimé"}</span><b class="num">${gap != null ? "≈ " + (gap <= 0 ? "−" : "+") + Math.abs(Math.round(gap)).toLocaleString("fr-FR") : "–"}</b><span class="meta">kcal</span></div>
      <div><span class="lbl">${rest != null && rest < 0 ? "Au-dessus de l'objectif" : "Reste (objectif)"}</span><b class="num">${rest != null ? Math.abs(Math.round(rest)).toLocaleString("fr-FR") : "–"}</b><span class="meta">max ${T.kcalMax}</span></div></div>
      <span class="meta p2-est">Apports : ce que tu as saisi. Dépense et déficit : estimations (métabolisme, pas, séances, ±10–15 %), pas des mesures.</span>`;
    return h.replace(/<div class="rf-kpis k3">[\s\S]*?<\/div><\/div>\s*<div class="rf-macros">/, kp + '<div class="rf-macros">');
  };
})();

/* ---------- SPORT : six espaces distincts, plus de flux interminable ---------- */
const P2_SPORT = [["seance", "Séance"], ["messeances", "Mes séances"], ["atlas", "Atlas"], ["exos", "Exercices"], ["plans", "Programmes"], ["trainhist", "Historique"]];
trainHead = function(cur){
  const extra = [["records", "Records"], ["routines", "Routines"]], ex = extra.find(x => x[0] === cur);
  return `<div class="useg wide rf-seg p2-sport" role="tablist">${P2_SPORT.map(([t, l]) => `<button role="tab" class="${cur === t ? "on" : ""}" data-goto="${t}"${t === "seance" ? ' data-pxlsum="1"' : ""}>${l}</button>`).join("")}${extra.map(([t, l]) => `<button role="tab" class="${cur === t ? "on" : ""} p2-minor" data-goto="${t}">${l}</button>`).join("")}</div>`;
};
PX_VIEWS.trainplus = () => trainHead("trainplus") + viewTrainPlus();
function p2LastSessionHTML(){
  const t = state.sel, keys = Object.keys(state.sessions || {}).filter(k => k < t && state.sessions[k] && state.sessions[k].done).sort(), lk = keys[keys.length - 1];
  if (!lk) return `<section class="card"><h2>Aucune séance pour l'instant</h2><div class="row"><button class="btn" data-goto="messeances">Choisir une séance</button></div></section>`;
  const s = state.sessions[lk], P = PROGRAM[s.type] || {}, rows = [];
  Object.entries(s.ex || {}).forEach(([id, c]) => { if (!c || c.skip) return; const S = (c.sets || []).filter(x => x && (x.r || x.kg)); if (S.length) rows.push(`<div class="pxl-exr"><span>${esc(rfSafe(() => exInfo(effId(id, c), c).n, id))}</span><span class="meta num">${esc(pxlSetsTxt(c.sets))}</span></div>`) });
  return `<section class="card"><div class="rf-h"><div><span class="lbl">Dernière séance · ${rfFmtDate(lk)}</span><h2>${esc(P.name || "Séance")}</h2></div><button class="linkbtn" data-p2day="${lk}" data-p2open="1">Ouvrir ›</button></div>${rows.join("") || `<span class="meta">Pas de série notée.</span>`}</section>`;
}
(function(){
  const _v = viewSeance;
  viewSeance = function(){
    const full = PXL.sessOpen || (typeof sb === "object" && sb.open) || (state.sessCat && state.sessCat !== "muscu");
    if (full) return _v();
    const k = state.sel, s = sess(k), pt = plannedType(k);
    const sum = rfSafe(pxlSessSummaryHTML);
    return `${statusNotice()}${sum}${!(s && s.type) && !pt ? p2LastSessionHTML() : ""}<div class="row p2-atlink"><button class="btn ghost" data-goto="atlas">Muscles travaillés (atlas) ›</button><button class="btn ghost" data-goto="trainhist">Historique ›</button></div>`;
  };
})();
/* Mes séances : en cours et terminées en tête de page */
(function(){
  const _m = PX_VIEWS.messeances; if (!_m) return;
  PX_VIEWS.messeances = function(){
    const h = _m(), t = todayKey(), now = sess(t);
    const done = Object.keys(state.sessions || {}).filter(k => state.sessions[k] && state.sessions[k].done).sort().reverse().slice(0, 8);
    const card = `<section class="card p2-mys"><h2>Séances</h2>
      ${now && now.startedAt && !now.done ? `<button class="pxl-exr p2-row" data-p2day="${t}" data-p2open="1"><span><b>${esc((PROGRAM[now.type] || {}).name || "Séance")}</b> · en cours</span><span class="meta">Reprendre ›</span></button>` : ""}
      ${done.length ? done.map(k => { const s = state.sessions[k]; let n = 0; Object.values(s.ex || {}).forEach(c => n += ((c && c.sets) || []).filter(x => x && (x.r || x.kg)).length); return `<button class="pxl-exr p2-row" data-p2day="${k}" data-p2open="1"><span>${rfFmtDate(k)} · <b>${esc((PROGRAM[s.type] || {}).name || "Séance")}</b></span><span class="meta num">${n} séries ›</span></button>` }).join("") : `<p class="meta">Aucune séance terminée.</p>`}</section>`;
    const i = h.indexOf("</div>", h.indexOf('class="useg')); return i > 0 ? h.slice(0, i + 6) + card + h.slice(i + 6) : card + h;
  };
})();

/* ---------- Mode séance : RPE, tempo et repos par série (champs avancés repliés) ---------- */
function rfAdvRow(ex, i, st){
  if (ex.time) return "";
  const open = P2.adv[ex.id];
  if (!open) return i === 0 ? `<button class="linkbtn p2-advtog" data-p2adv="${ex.id}">＋ RPE, tempo, repos</button>` : "";
  const inp = (k, ph, lbl, mode) => `<label><span>${lbl}</span><input type="text" inputmode="${mode}" data-ex="${ex.id}" data-i="${i}" data-k="${k}" value="${esc(st[k] ?? "")}" placeholder="${ph}" aria-label="Série ${i + 1} ${lbl}"></label>`;
  return `<div class="p2-adv">${inp("rpe", "1–10", "RPE", "decimal")}${inp("tempo", "3-1-1", "Tempo", "text")}${inp("rest", "s", "Repos (s)", "numeric")}${i === 0 ? `<button class="linkbtn" data-p2adv="${ex.id}">masquer</button>` : ""}</div>`;
}

/* ---------- PROFIL : espaces clairement séparés et ordonnés ---------- */
(function(){
  const _vp = viewProfil;
  viewProfil = function(){
    const h = _vp(); if (state.psub) return h;
    try {
      const tp = document.createElement("template"); tp.innerHTML = h;
      const els = [...tp.content.children];
      const pick = f => { const i = els.findIndex(f); return i >= 0 ? els.splice(i, 1)[0] : null };
      const info = els.length ? els.shift() : null;
      const goals = pick(el => (el.querySelector("h2") || {}).textContent === "Mes objectifs");
      const coach = pick(el => /Coach IA/.test(el.textContent) && el.textContent.length < 400);
      const perso = pick(el => (el.querySelector("h2") || {}).textContent === "Personnalisation");
      const sync = pick(el => el.classList.contains("rf-sync"));
      if (perso) { const h2 = perso.querySelector("h2"); if (h2) h2.textContent = "Apparence" }
      const sec = (t, el) => el ? `<span class="lbl p2-sec">${t}</span>` + el.outerHTML : "";
      const restHTML = els.map(el => el.outerHTML).join("");
      const kb = `<section class="card"><div class="pmenu"><button class="prow" data-psub="kb"><img src="icons/i-notes.webp" alt=""><span><b>Bibliothèque scientifique</b><span class="meta">Fiches et références vérifiées</span></span><span class="chev">›</span></button></div></section>`;
      const save = `<section class="card"><div class="pmenu"><button class="prow" data-psub="reglages"><img src="icons/i-check.webp" alt=""><span><b>Sauvegardes et export</b><span class="meta">Sauvegarde manuelle, export complet, restauration, historique des modifications</span></span><span class="chev">›</span></button></div></section>`;
      return sec("Informations personnelles", info) + sec("Mes objectifs", goals) + sec("Coach IA", coach) + sec("Apparence", perso) + `<span class="lbl p2-sec">Paramètres et analyses</span>` + restHTML + `<span class="lbl p2-sec">Bibliothèque scientifique</span>` + kb + sec("Synchronisation", sync) + `<span class="lbl p2-sec">Sauvegardes et export</span>` + save;
    } catch (e) { console.warn(e); return h }
  };
})();

/* ---------- événements ---------- */
document.addEventListener("click", async e => {
  const t = e.target.closest && e.target.closest("[data-p2dedit],[data-p2dok],[data-p2adv],[data-p2open]"); if (!t) return;
  const d = t.dataset;
  if (d.p2open) { PXL.sessOpen = true; state.sessCat = "muscu"; if (d.p2day) state.sel = d.p2day; state.tab = "seance"; PXL.lastTab = "seance"; e.preventDefault(); e.stopImmediatePropagation(); render(); toTop(); return }
  e.preventDefault(); e.stopImmediatePropagation();
  if (d.p2dedit) { P2.dEdit = P2.dEdit === d.p2dedit ? "" : d.p2dedit; render(); setTimeout(() => { const i = document.getElementById("p2-dq"); if (i) { i.focus(); i.select() } }, 30); return }
  if (d.p2dok) { const v = num((document.getElementById("p2-dq") || {}).value || ""); if (v > 0) await p2DrinkQty(d.p2dok, Math.round(v * 10)); return }
  if (d.p2adv) { P2.adv[d.p2adv] = !P2.adv[d.p2adv]; render(); return }
}, true);
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "p2-dq") { e.preventDefault(); const b = document.querySelector("[data-p2dok]"); if (b) b.click() } }, true);
window.__p2 = { P2, drinkQty: p2DrinkQty };
/* ---------- Fiche exercice : muscles sollicités pour tous les exercices (programme, perso, base) ---------- */
(function(){
  const _s = viewExSheet;
  viewExSheet = function(id){
    const h = _s(id), M = rfSafe(() => exMuscles(id), null);
    if (!M || (!(M.p || []).length && !(M.s || []).length) || h.indexOf("p2-mus") >= 0) return h;
    const blk = `<div class="p2-mus"><span class="lbl">Muscles sollicités</span><div class="mchips">${(M.p || []).map(m => `<span class="mchip p">${esc(m)}</span>`).join("")}${(M.s || []).map(m => `<span class="mchip s">${esc(m)}</span>`).join("")}</div><span class="meta">Plein : principal · contour : secondaire</span></div>`;
    return h.replace(/(<\/h2>(?:<span class="meta">[^<]*<\/span>)?)/, "$1" + blk);
  };
})();
/* ---------- Mes objectifs : chaque objectif modifiable à la main, indépendamment ---------- */
const P2_GOALS = [["goal", "Poids visé (kg)", 40, 200], ["kcalMin", "Calories min", 1200, 4000], ["kcalMax", "Calories max", 1300, 4500], ["prot", "Protéines (g)", 50, 300], ["steps", "Pas", 1000, 30000], ["glasses", "Eau, repos (verres de 25 cl)", 4, 24], ["glassesTrain", "Eau, entraînement (verres)", 4, 24]];
function p2GoalFormHTML(){
  const cur = { goal: GOAL, kcalMin: T.kcalMin, kcalMax: T.kcalMax, prot: T.prot, steps: T.steps, glasses: T.glasses, glassesTrain: T.glassesTrain };
  return `<div class="p2-goals">${P2_GOALS.map(([k, l]) => `<label><span>${l}</span><input type="text" inputmode="decimal" data-p2goal="${k}" value="${fmt(cur[k], k === "goal" && cur[k] % 1 ? 1 : 0).replace(/\s/g, "")}"></label>`).join("")}</div>
    <div class="row"><button class="btn" data-p2goalsave="1">Enregistrer mes objectifs</button><button class="btn ghost" data-p2goaltog="1">Annuler</button></div>${P2.goalMsg ? `<span class="notice">${esc(P2.goalMsg)}</span>` : ""}`;
}
async function p2SaveGoals(){
  const vals = {}; let err = "";
  document.querySelectorAll("[data-p2goal]").forEach(i => { const f = P2_GOALS.find(x => x[0] === i.dataset.p2goal), v = num(i.value.replace(/\s/g, "")); if (v == null || v < f[2] || v > f[3]) err = err || `${f[1]} : valeur entre ${f[2]} et ${f[3]}.`; else vals[f[0]] = v });
  if (!err && vals.kcalMin > vals.kcalMax) err = "Les calories min doivent être inférieures aux calories max.";
  if (err) { P2.goalMsg = err; render(); return }
  const before = { goal: GOAL, kcalMin: T.kcalMin, kcalMax: T.kcalMax, prot: T.prot, steps: T.steps, glasses: T.glasses, glassesTrain: T.glassesTrain };
  const ch = Object.keys(vals).filter(k => +before[k] !== +vals[k]); if (!ch.length) { P2.goalEdit = false; P2.goalMsg = ""; render(); return }
  ch.forEach(k => rfSafe(() => logChange("Objectif modifié à la main : " + (P2_GOALS.find(x => x[0] === k) || [k, k])[1], before[k], vals[k], "manuel")));
  state.profile = Object.assign({}, state.profile || {}, Object.fromEntries(ch.map(k => [k, vals[k]])));
  applyProfile(); await saveProfile(); P2.goalEdit = false; P2.goalMsg = ""; render();
}
(function(){
  const _vp = viewProfil;
  viewProfil = function(){
    const h = _vp(); if (state.psub) return h;
    return h.replace('<button class="btn ghost" data-psub="plan">Modifier mes objectifs et mon plan ›</button>', P2.goalEdit ? "" : '<button class="btn" data-p2goaltog="1">Modifier mes objectifs</button><button class="btn ghost" data-psub="plan">Mon plan ›</button>')
      .replace(/(<h2>Mes objectifs<\/h2>)/, "$1" + (P2.goalEdit ? p2GoalFormHTML() : ""));
  };
})();
document.addEventListener("click", async e => {
  const t = e.target.closest && e.target.closest("[data-p2goaltog],[data-p2goalsave]"); if (!t) return; e.preventDefault(); e.stopImmediatePropagation();
  if (t.dataset.p2goaltog) { P2.goalEdit = !P2.goalEdit; P2.goalMsg = ""; render(); return }
  if (t.dataset.p2goalsave) await p2SaveGoals();
}, true);
