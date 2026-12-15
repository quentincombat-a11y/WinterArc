/* =====================================================================
   3D2Y — ACCUEIL SPORT LIBRE (déc. 2026)
   La séance du planning devient une PROPOSITION, pas une obligation.
   Écran d'entrée de l'onglet Sport tant que rien n'est commencé ce jour-là :
     1. Proposée aujourd'hui (ou repos prévu) : Commencer / Voir et modifier
     2. Autres idées : 3 séances classées (la moins récente d'abord)
     3. Toutes les séances (dépliable) + Créer ma séance
     4. Plutôt autre chose : Cardio, Sport, Repos aujourd'hui
   Écritures : uniquement session.type (comme le sélecteur d'origine) et
   session.rest (facultatif, « repos choisi »). Aucune donnée supprimée.
   ===================================================================== */
const HUB = { go: {}, back: {}, all: false };
function hubLogged(s){ return !!(s && Object.values(s.ex || {}).some(e => e && (e.sets || []).some(x => x && (num(x.r) != null || num(x.kg) != null)))) }
/* l'écran d'entrée s'affiche tant que la séance n'a pas démarré */
function hubWanted(){
  const k = state.sel, s = sess(k);
  if (state.sessCat && state.sessCat !== "muscu") return false;
  if ((typeof sb === "object" && sb.open) || state.sesspick || HUB.go[k]) return false;
  if (s && (s.startedAt || s.done || hubLogged(s) || s.wod)) return false;
  if (typeof MU === "object" && MU.view && MU.view[k] && MU.view[k] !== "prep") return false;
  if (HUB.back[k]) return true;
  /* une séance choisie ailleurs (Mes séances, rattrapage, assistant…) s'ouvre directement */
  if (s && s.type && s.type !== plannedType(k)) return false;
  return true;
}
/* « repos choisi » : le planning ne propose plus rien ce jour-là */
(function(){ const _p = plannedType; plannedType = function(k){ const s = sess(k); if (s && s.rest && !s.type) return null; return _p(k) } })();
function hubLastDone(id, k){ let best = null;
  Object.keys(state.sessions || {}).forEach(d => { if (d >= k) return; const s = state.sessions[d]; if (!s || s.type !== id) return; if (!(s.done || hubLogged(s))) return; if (!best || d > best) best = d });
  return best }
function hubAgo(id, k){ const d = hubLastDone(id, k); if (!d) return { n: 9999, t: "Jamais faite" };
  const n = Math.round((parseKey(k) - parseKey(d)) / 864e5); return { n, t: n === 0 ? "Faite aujourd'hui" : n === 1 ? "Faite hier" : `Faite il y a ${n} jours` } }
function hubInfo(id){ const p = PROGRAM[id] || {}; return `${p.wod || p.amrap ? "chrono · " + (p.dur || 20) + " min" : (p.ex || []).length + " exercices · ~" + (p.dur || 60) + " min"}` }
function hubIdeas(k, cur){
  const E = Object.entries(PROGRAM).filter(([id, p]) => id !== cur && p && !p.archived && p.ex && p.ex.length && !p.wod && !p.amrap);
  const rank = L => L.map(([id]) => ({ id, a: hubAgo(id, k) })).sort((x, y) => y.a.n - x.a.n);
  const prog = rank(E.filter(([, p]) => !p.carte && !p.custom)), carte = rank(E.filter(([, p]) => p.carte || p.custom));
  const out = prog.slice(0, 2); if (carte[0]) out.push(carte[0]); else if (prog[2]) out.push(prog[2]);
  return out }
function hubCard(id, k, opt){ const p = PROGRAM[id], a = hubAgo(id, k);
  return `<button class="hub-idea" data-hubpick="${id}"><img src="icons/s-${sessIco(id)}.webp" alt="" loading="lazy"><span class="hub-it"><b>${esc(p.name)}</b><span class="meta">${esc(p.desc || SESS_DESC[id] || "")}</span><span class="meta">${hubInfo(id)}${opt && opt.ago === false ? "" : " · " + a.t.toLowerCase()}</span></span><span class="hub-chev" aria-hidden="true">›</span></button>` }
function viewSportHub(){
  const k = state.sel, s = sess(k), pt = plannedType(k), chosen = s && s.type && s.type !== pt ? s.type : "", cur = chosen || pt || "", P = PROGRAM[cur];
  const today = k === todayKey(), rest = s && s.rest && !s.type;
  const acts = actsOf(k);
  const head = P ? `<section class="card hub-main">
      <span class="pill ${chosen ? "good" : "acc"}">${chosen ? "Choisie" : "Proposée " + (today ? "aujourd'hui" : "ce jour-là")}</span>
      <div class="hub-mh"><img src="icons/s-${sessIco(cur)}.webp" alt=""><div><h2>${esc(P.name)}</h2><span class="meta">${esc(P.desc || SESS_DESC[cur] || "")}</span><span class="meta">${hubInfo(cur)} · ${hubAgo(cur, k).t.toLowerCase()}</span></div></div>
      <div class="hub-btns"><button class="btn" data-hubstart="1">▶ Commencer</button><button class="btn ghost" data-hubopen="1">Voir et modifier</button></div>
      ${chosen && pt ? `<button class="linkbtn" data-hubpick="${pt}">Revenir à la séance prévue (${esc((PROGRAM[pt] || {}).name || "")})</button>` : `<span class="meta">${P.wod || P.amrap ? "" : "Rien d'obligatoire : tu peux retirer, remplacer ou ajouter des exercices, ou choisir autre chose juste en dessous."}</span>`}
    </section>`
    : `<section class="card hub-main hub-rest"><span class="pill">${rest ? "Repos choisi" : "Repos prévu"}</span><h2>${rest ? "Journée de repos" : "Pas de séance prévue"}</h2>
      <span class="meta">${rest ? "C'est noté. Si tu changes d'avis, choisis une séance ci-dessous." : "Profite pour récupérer, ou entraîne-toi quand même avec une des idées ci-dessous."}</span>
      ${rest && TYPE_BY_DOW[parseKey(k).getDay()] ? `<button class="linkbtn" data-hubunrest="1">Annuler le repos</button>` : ""}</section>`;
  const ideas = hubIdeas(k, cur);
  const all = Object.entries(PROGRAM).filter(([id, p]) => p && !p.archived && id !== cur);
  const grp = (lbl, L) => L.length ? `<span class="lbl">${lbl}</span><div class="hub-list">${L.map(([id]) => hubCard(id, k)).join("")}</div>` : "";
  const allHTML = HUB.all ? `<div class="hub-all">
      ${grp("Mon programme", all.filter(([, p]) => !p.carte && !p.custom))}
      ${grp("Mes séances", all.filter(([, p]) => p.custom))}
      ${grp("À la carte", all.filter(([, p]) => p.carte && !p.wod && !p.custom))}
      ${grp("Circuits chronométrés", all.filter(([, p]) => p.wod))}</div>` : "";
  const doneToday = acts.length ? `<section class="card"><h2>Déjà noté ${today ? "aujourd'hui" : "ce jour-là"}</h2>${acts.map(a => `<button class="pxl-exr" data-hubact="${a.cat}|${a.id}"><span><b>${esc(rfSafe(() => cname(a), a.t))}</b></span><span class="meta">${esc(a.done ? rfSafe(() => cSummary(a), "") || "fait" : "à compléter")}</span></button>`).join("")}</section>` : "";
  return `${statusNotice()}${sessTabsHTML()}${head}
    <section class="card"><h2>${P ? "Envie d'autre chose ?" : "Idées de séances"}</h2><span class="meta">Classées de la moins récente à la plus récente.</span>
      <div class="hub-list">${ideas.map(x => hubCard(x.id, k)).join("")}</div>
      <button class="btn ghost wide" data-huball="1" aria-expanded="${HUB.all}">${HUB.all ? "Masquer la liste" : "Toutes les séances"}</button>${allHTML}
      <button class="spick noimg sbnew hub-new" data-sbopen="1"><span><b>＋ Créer ma séance</b><span class="meta">Touche les muscles à travailler, l'appli compose la séance</span></span></button></section>
    <section class="card"><h2>Plutôt autre chose ?</h2><div class="hub-alt">
      <button data-sesscat="cardio"><span class="hub-ai">${(A3_MXP && A3_MXP.tapis) || ""}</span><b>Cardio</b><span class="meta">Tapis, vélo, rameur, course…</span></button>
      <button data-sesscat="sport"><span class="hub-ai"><svg class="a3-pict" viewBox="0 0 24 24"><circle cx="9" cy="9" r="6"/><path d="M13.5 13.5L21 21M6 6l6 6M12 6l-6 6"/></svg></span><b>Sport</b><span class="meta">Padel, foot, rando…</span></button>
      ${P ? `<button data-hubrest="1"><span class="hub-ai"><svg class="a3-pict" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></span><b>Repos</b><span class="meta">Je ne m'entraîne pas ${today ? "aujourd'hui" : "ce jour-là"}</span></button>` : ""}</div></section>
    ${doneToday}`;
}
(function(){ const _v = viewSeance; viewSeance = function(){ if (hubWanted()) return viewSportHub(); return _v() } })();

/* ---------- actions ---------- */
function hubSetType(id){ const k = state.sel, b = sessionBody(); b.type = id; delete b.rest; b.updated = Date.now(); save("sessions", k, b) }
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-hubact],[data-hubpick],[data-hubstart],[data-hubopen],[data-huball],[data-hubrest],[data-hubunrest]"); if (!t) return;
  e.preventDefault(); e.stopImmediatePropagation(); const k = state.sel, d = t.dataset;
  if (d.hubact) { const [c, id] = d.hubact.split("|"); state.sessCat = c; cv.open = id; render(); toTop(); return }
  if (d.huball) { HUB.all = !HUB.all; render(); return }
  if (d.hubrest) { const b = sessionBody(); b.type = ""; b.rest = true; b.updated = Date.now(); save("sessions", k, b); HUB.go[k] = false; render(); toTop(); return }
  if (d.hubunrest) { const b = sessionBody(); delete b.rest; b.type = plannedType(k) || ""; b.updated = Date.now(); save("sessions", k, b); render(); return }
  if (d.hubpick != null) { hubSetType(d.hubpick); HUB.go[k] = true; HUB.back[k] = false; HUB.all = false; PXL.sessOpen = true; state.sessCat = "muscu"; if (typeof MU === "object") { MU.view = MU.view || {}; MU.view[k] = "prep" } render(); toTop(); return }
  if (d.hubopen) { const s = sess(k); if (!(s && s.type)) hubSetType(plannedType(k) || ""); HUB.go[k] = true; HUB.back[k] = false; PXL.sessOpen = true; state.sessCat = "muscu"; render(); toTop(); return }
  if (d.hubstart) { const s = sess(k); if (!(s && s.type)) hubSetType(plannedType(k) || ""); HUB.go[k] = true; HUB.back[k] = false; PXL.sessOpen = true; state.sessCat = "muscu";
    if (typeof muEligible === "function" && muEligible()) { startSession(); muSetView("live") } else { render(); toTop() } return }
}, true);
/* retour à l'écran d'entrée depuis la préparation */
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-hubback]"); if (!t) return; e.preventDefault(); e.stopImmediatePropagation();
  HUB.go[state.sel] = false; HUB.back[state.sel] = true; state.sesspick = false; render(); toTop() }, true);
(function(){ if (typeof muPrep !== "function") return; const _m = muPrep; muPrep = function(){ const h = _m(), k = state.sel, s = sess(k), pt = plannedType(k), lbl = s && s.type && s.type !== pt ? "Séance choisie" : "Séance proposée";
  return h.replace(/<span class="lbl">[^<]*<\/span>(<h1>)/, `<button class="linkbtn hub-back" data-hubback="1">‹ Changer de séance</button><span class="lbl">${lbl}</span>$1`) } })();
window.__hub = { HUB, ideas: hubIdeas, wanted: hubWanted };
/* une séance créée avec « Créer ma séance » et lancée s'ouvre directement */
(function(){ const _s = sbPersist; sbPersist = async function(start){ if (start) { HUB.go[state.sel] = true; PXL.sessOpen = true } return _s(start) } })();
/* ---------- sous-menu Sport allégé : 3 entrées + « Plus » ---------- */
(function(){
  const MAIN = [["seance", "Séance"], ["messeances", "Mes séances"], ["trainhist", "Historique"]];
  const MORE = [["atlas", "Atlas"], ["exos", "Exercices"], ["plans", "Programmes"], ["records", "Records"], ["routines", "Routines"]];
  trainHead = function(cur){
    const inMore = MORE.some(x => x[0] === cur), open = HUB.more || inMore;
    const b = ([t, l]) => `<button role="tab" class="${cur === t ? "on" : ""}" data-goto="${t}"${t === "seance" ? ' data-pxlsum="1"' : ""}>${l}</button>`;
    return `<div class="useg wide rf-seg p2-sport hub-sub${open ? " open" : ""}" role="tablist">${MAIN.map(b).join("")}<button class="hub-morebtn${inMore ? " on" : ""}" data-hubmore="1" aria-expanded="${!!open}">${open ? "Moins ▴" : "Plus ▾"}</button><div class="hub-subx">${MORE.map(b).join("")}</div></div>`;
  };
  document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-hubmore]"); if (!t) return; e.preventDefault(); e.stopImmediatePropagation(); HUB.more = !HUB.more; render() }, true);
})();
