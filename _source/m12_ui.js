/* =====================  INTERFACE : 4 onglets (Accueil, Suivi, Entraînement, Profil)  ===================== */
/* Réorganisation de l'affichage uniquement : mêmes données, mêmes calculs, mêmes fonctions. */
const NAV_GROUP = { accueil: "accueil", journee: "jour", jour: "jour", suivihist: "jour", seance: "seance", atlas: "seance", trainhist: "seance", records: "seance", coach: "profil", profil: "profil" };
function navGroupOf(t){ return NAV_GROUP[t] || t }
function segHTML(items, cur){ return `<div class="useg" role="tablist">${items.map(([t, l]) => `<button role="tab" aria-selected="${t === cur}" class="${t === cur ? "on" : ""}" data-goto="${t}">${l}</button>`).join("")}</div>` }
function suiviHead(cur){ return segHTML([["jour", "Aujourd'hui"], ["journee", "Bilan"], ["suivihist", "Historique"]], cur) }
function trainHead(cur){ return segHTML([["seance", "Séance"], ["atlas", "Muscles"], ["trainhist", "Historique"], ["records", "Records"]], cur) }
function profBack(){ return `<button class="linkbtn backlink" data-goto="profil">‹ Profil</button>` }

/* ---- petits composants ---- */
function meterHTML(label, val, min, max, unit, opts){
  opts = opts || {}; const tgt = max || min, pct = val != null && tgt ? Math.min(100, val / tgt * 100) : 0;
  const ok = val != null && val >= (min || 0) * (opts.lowOk || 1) && (!opts.cap || val <= opts.cap), over = val != null && opts.cap && val > opts.cap;
  return `<div class="meter"><div class="meter-h"><span>${label}</span><span class="num"><b>${val != null ? fmt(val, 0) : "–"}</b> / ${min && max && min !== max ? min.toLocaleString("fr-FR") + "–" + max.toLocaleString("fr-FR") : tgt.toLocaleString("fr-FR")}${unit}</span></div>
    <div class="bar"><i style="width:${pct}%" class="${over ? "over" : ok ? "ok" : ""}"></i></div></div>`;
}
function nextPlanned(k){ for(let i = 0; i < 14; i++){ const d = addDays(k, i), t = plannedType(d), s = sess(d); if(t && !(s && s.done)) return { k: d, type: t } } return null }

/* ---- planning du jour (déplacé de l'Accueil vers Suivi) ---- */
function planningHTML(k){
  const p = planOf(k) || {}, pt = plannedType(k), isToday = k === todayKey(), nm = nowMin(), items = [];
  if(p.pesee) items.push({ s: "09:00", e: "09:10", w: "Pesée à jeun" });
  (p.shifts || []).forEach(x => items.push({ s: x[0], e: x[1], w: "Travail · " + x[2] }));
  (p.sprints || []).forEach(x => items.push({ s: x[0], e: x[1], w: "Sprints football" + (x[2] ? " (facultatif)" : "") }));
  if(p.session && PROGRAM[p.session.type]) items.push({ s: p.session.s, e: p.session.e, w: "Séance " + PROGRAM[p.session.type].name + (p.session.prov ? " · horaire provisoire" : ""), cls: "sess", go: 1 });
  else if(pt) items.push({ s: "", e: "", w: "Séance " + PROGRAM[pt].name + " (heure libre)", cls: "sess", go: 1 });
  items.sort((a, b) => (a.s || "99").localeCompare(b.s || "99"));
  if(!items.length) return "";
  return `<details class="card plain-d"${isToday ? " open" : ""}><summary><span class="ttl"><img class="ico" src="icons/i-calendar.webp" alt="">Planning du jour</span></summary><div class="timeline">${items.map(i => { const past = isToday && i.e && hm(i.e) <= nm && i.e !== "24:00";
    return `<div class="tl ${i.cls || ""} ${past ? "past" : ""}"><span class="h">${i.s ? hfmt(i.s) + "–" + hfmt(i.e) : "—"}</span><span class="w">${i.go ? `<button class="linkbtn" data-goto="seance" style="font-size:inherit;font-weight:600;text-align:left">${esc(i.w)} ›</button>` : esc(i.w)}</span></div>` }).join("")}</div></details>`;
}
/* ---- eau (déplacée de l'Accueil vers Suivi, compteur identique) ---- */
function waterCardHTML(k){
  const d = day(k), g = num(d.glasses) || 0, gt = glassTarget(k), pt = plannedType(k), slots = Math.max(gt, g) + (g >= gt ? 1 : 0);
  const glasses = [...Array(slots)].map((_, i) => `<button class="gl ${i < g ? "" : "empty"} ${i >= gt && i >= g ? "extra" : ""}" data-glass="${i + 1}" aria-label="${i + 1} verre${i ? "s" : ""}"><img src="icons/i-glass-${i < g ? "full" : "empty"}.webp" alt=""></button>`).join("");
  return `<section class="card"><div class="waterhead"><h2 class="ttl"><img class="ico" src="icons/i-drop.webp" alt="">Eau</h2><span class="meta num"><b class="big" style="color:var(--${g >= gt ? "good" : "fg"})">${g}</b> / ${gt} verres · ${fmt(g * 0.25, g % 4 ? 2 : 0)} L</span></div>
    <div class="water" role="group" aria-label="Verres d'eau bus">${glasses}</div>
    <div class="row" style="justify-content:space-between"><span class="meta">Un verre = 25 cl.${pt ? " Jour d'entraînement : 3 L." : ""}</span>
      <div class="stepper"><button data-step="glasses" data-d="-1" aria-label="Retirer un verre d'eau">−</button><button data-step="glasses" data-d="1" aria-label="Ajouter un verre d'eau">+</button></div></div></section>`;
}

/* ---- ACCUEIL : tableau de bord court ---- */
function viewAccueil(){
  const k = state.sel, d = day(k), isToday = k === todayKey(), s = sess(k), pt = plannedType(k);
    // poids
  const lastKey = Object.keys(state.days).filter(x => x <= k && num(state.days[x].weight) != null).sort().pop();
  const cur = lastKey ? rollingAvg(lastKey) : null, span = START_WEIGHT - GOAL;
  const prog = cur != null && span ? Math.max(0, Math.min(100, (START_WEIGHT - cur) / span * 100)) : 0, left = cur != null ? Math.abs(cur - GOAL) : null;
  const wToday = num(d.weight);
  const weightCard = `<section class="card hcard"><div class="hrow"><div><span class="lbl">Poids · moyenne 7 jours</span><div class="hbig num">${cur != null ? fmt(cur) : "–"}<span class="unit"> kg</span></div></div>
      <div class="hright"><span class="lbl">Objectif</span><div class="hmid num">${fmt(GOAL)} kg</div></div></div>
    <div class="bar big"><i style="width:${prog}%" class="ok"></i></div>
    <div class="row" style="justify-content:space-between"><span class="meta">${left != null ? (left < 0.05 ? "Objectif atteint" : "Reste " + fmt(left) + " kg · départ " + fmt(START_WEIGHT) + " kg") : "Pèse-toi pour suivre ta tendance."}</span>${wToday == null && isToday ? `<button class="linkbtn" data-goto="jour">Peser ›</button>` : `<span class="meta">aujourd'hui ${fmt(wToday)} kg</span>`}</div></section>`;
  // nutrition
  const kcal = eatenOf(d), prot = num(d.prot);
  const nutri = `<section class="card hcard"><h2 class="ttl"><img class="ico" src="icons/i-flame.webp" alt="">Nutrition</h2>
    ${meterHTML("Calories", kcal, T.kcalMin, T.kcalMax, " kcal", { cap: T.kcalMax * 1.03, lowOk: .93 })}
    ${meterHTML("Protéines", prot, T.prot, T.prot, " g")}
    ${macroMiniHTML(d)}
    <button class="btn wide" data-quickmeal="1">+ Ajouter un repas</button></section>`;
  // eau et pas
  const g = num(d.glasses) || 0, gt = glassTarget(k), steps = num(d.steps);
  const tiles = `<div class="tiles"><section class="card tile"><span class="lbl">Eau</span><div class="hmid num">${g}<span class="unit"> / ${gt} verres</span></div><div class="bar"><i style="width:${Math.min(100, g / gt * 100)}%" class="${g >= gt ? "ok" : ""}"></i></div><button class="btn ghost" data-step="glasses" data-d="1" aria-label="Ajouter un verre d'eau">+ 1 verre</button></section>
    <section class="card tile"><span class="lbl">Pas</span><div class="hmid num">${steps != null ? steps.toLocaleString("fr-FR") : "–"}</div><div class="bar"><i style="width:${steps ? Math.min(100, steps / T.steps * 100) : 0}%" class="${steps >= T.steps ? "ok" : ""}"></i></div><button class="btn ghost" data-goto="jour">Saisir</button></section></div>`;
  // séance
  const np = s && s.done ? null : (pt ? { k, type: pt } : nextPlanned(addDays(k, 1)));
  const p = planOf(k) || {};
  let sessCard;
  if(s && s.done && s.type && PROGRAM[s.type]) sessCard = `<section class="card hcard sesscard"><div class="hrow"><img class="sico" src="icons/s-${sessIco(s.type)}.webp" alt=""><div style="flex:1"><span class="lbl">Séance du jour</span><div class="hmid">${esc(PROGRAM[s.type].name)}</div><span class="pill good">Faite ✓</span></div></div><button class="btn ghost wide" data-goto="seance">Voir la séance</button></section>`;
  else if(np && PROGRAM[np.type]){ const P = PROGRAM[np.type], when = np.k === k ? (p.session && p.session.type === np.type ? "Aujourd'hui · " + hfmt(p.session.s) : "Aujourd'hui") : fmtLong.format(parseKey(np.k));
    const started = np.k === k && s && s.startedAt;
    sessCard = `<section class="card hcard sesscard"><div class="hrow"><img class="sico" src="icons/s-${sessIco(np.type)}.webp" alt=""><div style="flex:1;min-width:0"><span class="lbl">${np.k === k ? "Séance prévue" : "Prochaine séance"}</span><div class="hmid">${esc(P.name)}</div><span class="meta">${esc(when)}${P.wod ? "" : " · " + P.ex.length + " exercices · ~" + (P.dur || 60) + " min"}</span></div></div>
      ${np.k === k ? `<button class="btn wide" data-startsess="1">${started ? "Reprendre la séance" : "Démarrer"}</button>` : `<button class="btn ghost wide" data-goto="seance">Voir l'entraînement</button>`}</section>`; }
  else sessCard = `<section class="card hcard sesscard"><span class="lbl">Séance</span><div class="hmid">Repos</div><button class="btn ghost wide" data-goto="seance">Faire une séance quand même</button></section>`;
  return `${statusNotice()}${goalUI.msg ? `<section class="card"><span class="notice">${esc(goalUI.msg)}</span></section>` : ""}${sessCard}${weightCard}${nutri}${tiles}${state.notifOpen ? notifPanelHTML() : ""}`;
}

/* ---- SUIVI : historique des journées ---- */
function viewDayHistory(){
  const t = todayKey(), rows = [];
  for(let i = 0; i < 45; i++){ const k = addDays(t, -i), d = state.days[k], s = sess(k); if(!d && !s) continue;
    const kc = d ? eatenOf(d) : null, pr = d ? num(d.prot) : null, w = d ? num(d.weight) : null, st = d ? num(d.steps) : null;
    rows.push(`<button class="hrowbtn" data-gotoday="${k}"><span class="hd">${fmtShort.format(parseKey(k))}</span><span class="num">${w != null ? fmt(w) : "–"}</span><span class="num ${kc != null && kc > T.kcalMax * 1.03 ? "warnc" : ""}">${kc != null ? kc.toLocaleString("fr-FR") : "–"}</span><span class="num ${pr != null && pr >= T.prot ? "okc" : ""}">${pr != null ? fmt(pr, 0) : "–"}</span><span class="num">${st != null ? (st / 1000).toFixed(1).replace(".", ",") + "k" : "–"}</span><span>${s && s.done && PROGRAM[s.type] ? "✓" : ""}</span></button>`) }
  return `<section class="card"><h2>Historique des journées</h2><div class="dhist"><div class="hrowbtn head"><span>Jour</span><span>Poids</span><span>Kcal</span><span>Prot.</span><span>Pas</span><span>Séance</span></div>${rows.join("") || `<p class="empty">Aucune journée enregistrée.</p>`}</div>
    <span class="meta">45 derniers jours. Touche une journée pour l'ouvrir. Bilans détaillés par semaine : Profil → Bilans de la semaine.</span></section>`;
}

/* ---- ENTRAÎNEMENT : historique des séances ---- */
function viewSessionHistory(){
  const ks = Object.keys(state.sessions).filter(k => k <= todayKey()).sort().reverse(), rows = [];
  ks.forEach(k => { const s = state.sessions[k]; if(!s) return;
    const P = s.type && PROGRAM[s.type]; let sets = 0, vol = 0;
    Object.entries(s.ex || {}).forEach(([slot, e]) => { if(!e || e.skip) return; doneSets(e).forEach(x => { sets++; const kg = num(x.kg), r = num(x.r); if(kg && r) vol += kg * r }) });
    const acts = (s.acts || []).filter(a => a && a.done);
    if(P && (sets || s.done || (s.wod && s.wod.final))) rows.push(`<button class="shist" data-gotoday="${k}" data-gototab="seance"><img src="icons/s-${sessIco(s.type)}.webp" alt=""><span class="sh-t"><b>${esc(P.name)}</b><span class="meta">${fmtLong.format(parseKey(k))}${sets ? " · " + sets + " séries" : ""}${vol ? " · " + Math.round(vol).toLocaleString("fr-FR") + " kg soulevés" : ""}${s.wod && s.wod.final ? " · circuit" : ""}</span></span>${s.done ? `<span class="pill good">faite</span>` : `<span class="pill">en cours</span>`}</button>`);
    acts.forEach(a => rows.push(`<button class="shist" data-gotoday="${k}" data-gototab="seance"><img src="icons/i-${a.cat === "sport" ? "trophy" : "flame"}.webp" alt=""><span class="sh-t"><b>${esc(cname(a))}</b><span class="meta">${fmtLong.format(parseKey(k))} · ${Math.round((a.dur || 0) / 60)} min${a.dist ? " · " + fmt(a.dist, 1) + " km" : ""}</span></span><span class="pill">${a.cat === "sport" ? "sport" : "cardio"}</span></button>`));
  });
  return `<section class="card"><h2>Historique des séances</h2><div class="shists">${rows.join("") || `<p class="empty">Aucune séance enregistrée.</p>`}</div><span class="meta">Touche une séance pour la rouvrir et la modifier.</span></section>`;
}
function viewRecords(){ return `<section class="card"><h2 class="ttl"><img class="ico" src="icons/i-trophy.webp" alt="">Records de musculation</h2>${records()}<span class="meta">1RM estimé par formule (estimation). Progression détaillée : Profil → Progrès et Analyse musculaire. Records de cardio : Profil → Cardio et sports.</span></section>` }

/* ---- démarrer une séance ---- */
function startSession(){
  const k = state.sel, pt = plannedType(k); state.tab = "seance"; state.sessCat = "muscu";
  const b = sessionBody(); if(!b.type) b.type = (sess(k) && sess(k).type) || pt || "";
  if(!b.startedAt && k === todayKey()) b.startedAt = Date.now();
  if(b.type) save("sessions", k, b);
  const P = PROGRAM[b.type]; if(P && P.ex && P.ex.length){ const o = state.exOpen = state.exOpen || {}; const first = P.ex.find(e => !((b.ex || {})[e.id] && (b.ex[e.id].skip || doneSets(b.ex[e.id]).length >= (e.sets || 3)))) || P.ex[0]; o[k + "|" + first.id] = true }
  render(); toTop();
}
function trainHero(){ return "" }
function sessStartHTML(type, k, s){
  if(!type || !PROGRAM[type] || (s && s.done) || PROGRAM[type].amrap || !PROGRAM[type].ex) return "";
  const started = s && s.startedAt, P = PROGRAM[type];
  let doneN = 0, tot = 0; P.ex.forEach(e => { tot += e.sets || 3; const c = s && s.ex && s.ex[e.id]; if(c && !c.skip) doneN += Math.min(e.sets || 3, doneSets(c).length) });
  return `<div class="bar"><i class="ok" style="width:${tot ? doneN / tot * 100 : 0}%"></i></div>
    <div class="row" style="justify-content:space-between;align-items:center"><span class="meta">${doneN}/${tot} séries${started ? " · commencée à " + new Date(s.startedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : ""}</span>
    ${k === todayKey() ? `<button class="btn startbtn" data-startsess="1">${started ? "Continuer" : "Démarrer"}</button>` : ""}</div>`;
}

document.addEventListener("click", e => {
  const t = e.target.closest("button"); if(!t || !t.closest("#app")) return; const d = t.dataset;
  if(d.startsess){ startSession(); return }
  if(d.quickmeal){ state.tab = "jour"; fb.open = true; render(); setTimeout(() => { const el = document.querySelector(".fbpanel"); if(el) el.scrollIntoView({ block: "start", behavior: "smooth" }) }, 30); return }
  if(d.fbopen){ fb.open = true; render(); return }
  if(d.fbclose){ fb.open = false; fb.sel = null; render(); return }
  if(d.gototab && d.gotoday){ e.stopImmediatePropagation(); state.sel = d.gotoday; state.tab = d.gototab; state.sessCat = "muscu"; render(); toTop(); return }
}, true);

/* ---- SUIVI : aujourd'hui = résumé + saisie (inchangée) + eau + bilan du matin + planning ---- */
function viewSuiviDay(){
  const k = state.sel, d = day(k), kcal = eatenOf(d), prot = num(d.prot), g = num(d.glasses) || 0, gt = glassTarget(k), w = num(d.weight);
  const stat = (l, v, sub, ok) => `<div class="sstat ${ok ? "ok" : ""}"><span class="lbl">${l}</span><b class="num">${v}</b><span class="meta">${sub}</span></div>`;
  const sum = `<section class="card"><div class="sstats">${stat("Poids", w != null ? fmt(w) : "–", "kg", w != null)}${stat("Calories", kcal != null ? kcal.toLocaleString("fr-FR") : "–", "/ " + T.kcalMin + "–" + T.kcalMax, kcal != null && kcal >= T.kcalMin - 150 && kcal <= T.kcalMax)}${stat("Protéines", prot != null ? fmt(prot, 0) : "–", "/ " + T.prot + " g", prot != null && prot >= T.prot)}${stat("Eau", g, "/ " + gt + " verres", g >= gt)}</div>
    <div class="qadd"><button class="btn" data-quickmeal="1">+ Repas</button><button class="btn ghost" data-step="glasses" data-d="1">+ Verre d'eau</button><button class="btn ghost" data-focus="f-weight">Poids</button><button class="btn ghost" data-focus="f-steps">Pas</button></div></section>`;
  return sum + viewJour() + waterCardHTML(k) + recCardHTML(k) + planningHTML(k);
}
document.addEventListener("click", e => { const t = e.target.closest("[data-focus]"); if(!t) return; const el = document.getElementById(t.dataset.focus); if(el){ el.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(() => el.focus(), 250) } });

/* ---- notifications : cloche en haut à droite de l'Accueil ---- */
function notifItems(){
  const out = [], t = todayKey(), miss = missedSession();
  if(miss && PROGRAM[miss.type]) out.push({ key: "miss" + miss.k, html: `<div class="nitem warn"><b>Séance ${esc(PROGRAM[miss.type].name)} du ${fmtLong.format(parseKey(miss.k))} non faite</b><span class="meta">Pas de séance prévue aujourd'hui : rattrape-la plutôt que de la sauter.</span><button class="btn" data-catchup="${miss.type}">La faire aujourd'hui</button></div>` });
  if(goalState().reached) out.push({ key: "goal", html: `<div class="nitem good">${goalCardHTML()}</div>` });
  coachAlerts().forEach(a => out.push({ key: a.t, html: `<div class="nitem ${a.cls || ""}"><b>${esc(a.t)}</b><span class="meta">${esc(a.d)}</span>${a.go ? `<button class="linkbtn" data-notifgo="${a.go}">Y aller ›</button>` : ""}</div>` }));
  return out;
}
function notifSig(items){ return items.map(i => i.key).join("|") }
function notifSeen(){ try{ return localStorage.getItem("wa_notif_seen") || "" }catch(e){ return "" } }
function updateBell(){
  const b = document.getElementById("bellbtn"); if(!b) return;
  const show = state.tab === "accueil" && state.status === "ready" && !(typeof onbNeeded === "function" && onbNeeded());
  b.hidden = !show; if(!show) return;
  const items = notifItems(), unseen = items.length && notifSig(items) !== notifSeen();
  b.classList.toggle("has", !!unseen);
  const n = b.querySelector(".bcount"); if(n) n.textContent = items.length ? String(items.length) : "";
  b.setAttribute("aria-label", items.length ? items.length + " notification" + (items.length > 1 ? "s" : "") + (unseen ? ", nouvelles" : "") : "Notifications : rien d'important");
}
function notifPanelHTML(){
  const items = notifItems();
  return `<div class="nback" data-notifclose="1"></div><div class="npanel" role="dialog" aria-label="Notifications">
    <div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Notifications</h2><button class="ib" data-notifclose="1" aria-label="Fermer les notifications">✕</button></div>
    ${items.length ? items.map(i => i.html).join("") : `<p class="empty" style="margin:0">Rien d'important pour l'instant.</p>`}</div>`;
}
document.addEventListener("click", e => {
  if(e.target.closest(".npanel [data-catchup]")) state.notifOpen = false;
  const t = e.target.closest("#bellbtn,[data-notifclose],[data-notifgo]"); if(!t) return;
  if(t.id === "bellbtn"){ state.notifOpen = !state.notifOpen; if(state.notifOpen){ try{ localStorage.setItem("wa_notif_seen", notifSig(notifItems())) }catch(x){} } render(); return }
  if(t.dataset.notifclose){ state.notifOpen = false; render(); return }
  if(t.dataset.notifgo){ e.stopImmediatePropagation(); state.notifOpen = false; state.tab = t.dataset.notifgo; render(); toTop(); return }
}, true);
document.addEventListener("keydown", e => { if(e.key === "Escape" && state.notifOpen){ state.notifOpen = false; render() } });

/* ---- repas : onglet « Mes aliments » (favoris et produits enregistrés) ---- */
function fbMineHTML(){
  const P = foodPrefs(), favRefs = P.fav || [], favs = favRefs.map(r => ({ r, f: getFood(r) })).filter(x => x.f);
  const mine = Object.keys(state.myfoods || {}).map(id => "p:" + id).filter(r => !favRefs.includes(r)).map(r => ({ r, f: getFood(r) })).filter(x => x.f);
  const row = ({ r, f }, fav) => { const pg = f.portion ? f.portion.g : null, kc = f.v && f.v.kcal != null ? f.v.kcal : null, pr = f.v && f.v.prot != null ? f.v.prot : null;
    const per = pg ? `${esc(f.portion.lbl || pg + " " + f.unit)} : ${kc != null ? Math.round(kc * pg / 100) + " kcal" : "? kcal"} · ${pr != null ? fmt(pr * pg / 100, 1) + " g prot." : "? g prot."}` : `100 ${f.unit} : ${kc != null ? Math.round(kc) + " kcal" : "? kcal"} · ${pr != null ? fmt(pr, 1) + " g prot." : "? g prot."}`;
    return `<div class="mfood"><button class="mf-main" data-fbpick="${r}"><span class="mf-t"><b>${esc(f.n)}</b><span class="meta">${f.brand ? esc(f.brand) + " · " : ""}${per}</span></span></button>
      <button class="ib mf-ed" data-favedit="${r}" aria-label="Modifier ${esc(f.n)}">✎</button><button class="ib star ${fav ? "on" : ""}" data-fbfav="${r}" aria-label="${fav ? "Retirer des favoris" : "Ajouter aux favoris"}">${fav ? "★" : "☆"}</button></div>` };
  return `<button class="btn wide" data-fbnewfav="1">+ Ajouter un aliment préféré</button>
    <span class="meta">${meal.sample && meal.images ? "Ta whey, ton skyr, tes céréales… Prends en photo le tableau nutritionnel, l'IA remplit les valeurs, tu vérifies et tu enregistres. Ensuite, un toucher suffit pour l'ajouter à un repas." : "Ta whey, ton skyr, tes céréales… Recopie le tableau nutritionnel une seule fois (ou scanne le code-barres), puis un toucher suffit pour l'ajouter à un repas."}</span>
    ${favs.length ? `<span class="lbl">Favoris</span><div class="mfoods">${favs.map(x => row(x, true)).join("")}</div>` : `<p class="empty" style="margin:0">Pas encore d'aliment préféré. Tu peux aussi mettre une étoile ☆ sur n'importe quel aliment de la base.</p>`}
    ${mine.length ? `<span class="lbl">Tes autres produits</span><div class="mfoods">${mine.map(x => row(x, false)).join("")}</div>` : ""}`;
}
document.addEventListener("click", e => { const t = e.target.closest("[data-fbnewfav]"); if(!t) return; e.stopImmediatePropagation(); fb.open = true; fb.create = { kind: "etiquette", unit: "g", n: "", code: "", fav: true }; fb.msg = ""; render(); setTimeout(() => { const el = document.querySelector(".fbcreate"); if(el) el.scrollIntoView({ block: "start", behavior: "smooth" }) }, 30) }, true);

function macroMiniHTML(d){
  const m = dayMacros(d), tg = macroTargets(); if(!m.meals) return "";
  if(!m.cover) return `<span class="meta">Glucides et lipides : pas encore de repas avec ces valeurs aujourd'hui.</span>`;
  const P = x => m.inc && m.inc[x] ? "+" : "";
  return `<div class="mmini"><span><b>${m.gl ?? "–"}${P("gl")} g</b> glucides<i>~${tg.gl}</i></span><span><b>${m.li ?? "–"}${P("li")} g</b> lipides<i>min. ${tg.li}</i></span><span><b>${m.fi ?? "–"}${P("fi")} g</b> fibres<i>${tg.fi}</i></span></div>${m.cover < m.meals ? `<span class="meta">Sur ${m.cover} repas sur ${m.meals} (les autres n'ont pas ces valeurs).</span>` : ""}`;
}

/* ---- hauteur du menu flottant (réglable, mémorisée sur l'appareil) ---- */
function navPadGet(){ try{ const v = parseInt(localStorage.getItem("wa_navlift2"), 10); return isNaN(v) ? 90 : Math.max(0, Math.min(200, v)) }catch(e){ return 90 } }
function navPadApply(){ document.documentElement.style.setProperty("--navlift", navPadGet() + "px") }
navPadApply();
const _viewReglagesUI = viewReglages;
viewReglages = function(){ const v = navPadGet();
  return `<section class="card"><h2>Affichage</h2><div class="field"><label for="navpad">Hauteur du menu flottant : <b id="navpadv">${v} px</b> au-dessus du bas</label><input type="range" id="navpad" min="0" max="200" step="2" value="${v}"></div><span class="meta">Monte le menu si ses boutons sont trop près du bas de l'écran. Réglage propre à cet appareil.</span></section>` + _viewReglagesUI() };
document.addEventListener("input", e => { if(e.target.id !== "navpad") return; try{ localStorage.setItem("wa_navlift2", e.target.value) }catch(x){} navPadApply(); const l = document.getElementById("navpadv"); if(l) l.textContent = e.target.value + " px" });

/* modifier un aliment de « Mes aliments » : tes produits directement, sinon une copie personnelle qui remplace le favori */
document.addEventListener("click", e => { const t = e.target.closest("[data-favedit]"); if(!t) return; e.stopImmediatePropagation();
  const ref = t.dataset.favedit, fav = (foodPrefs().fav || []).includes(ref);
  if(ref.startsWith("p:") && state.myfoods[ref.slice(2)]) fb.create = Object.assign({}, clone(state.myfoods[ref.slice(2)]), { id: ref.slice(2), fav });
  else { const f = getFood(ref); if(!f) return;
    fb.create = { n: f.n, brand: f.brand || "", code: f.code || "", unit: f.unit === "ml" ? "ml" : "g", kind: "etiquette", v: Object.assign({}, f.v), portion: f.portion ? f.portion.g : null, fav, replaceFav: fav ? ref : null,
      aiNote: "Copie personnelle de cet aliment : tes modifications remplaceront l'original dans tes favoris. La base d'origine ne change pas." } }
  fb.open = true; fb.msg = ""; render(); setTimeout(() => { const el = document.querySelector(".fbcreate"); if(el) el.scrollIntoView({ block: "start", behavior: "smooth" }) }, 30) }, true);
