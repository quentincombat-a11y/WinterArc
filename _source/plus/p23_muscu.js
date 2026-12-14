/* =====================================================================
   3D2Y — REFONTE DE L'EXPÉRIENCE MUSCULATION (décembre 2026)
   Couche d'interface : Préparation → Séance (une seule page) → Bilan.
   Toutes les écritures passent par les mécanismes existants (champs
   data-ex/data-i/data-k, data-setok, data-addset, data-swap, save()…).
   Ajouts au modèle, tous facultatifs et réversibles :
     session.order   ordre d'affichage choisi (absent = ordre du programme)
     session.feel    ressenti de 1 à 5
     session.summary instantané du bilan au moment de terminer
     ex.note         note libre sur un exercice
     settings.volCoef coefficients des séries indirectes
   Composants : muHeader (WorkoutHeader + WorkoutProgress), muCard
   (ExerciseCard + ExerciseSetRow), muRest (RestTimer), muDetails
   (ExerciseDetails), swapHTML (ExerciseReplacement), muMap (MuscleMap),
   muSummary (WorkoutSummary), muPrep (préparation).
   ===================================================================== */
const MU = { tab: {}, menu: false, add: false, arm: "", undo: {}, reorder: false, prepOpen: "", edit: {}, rest: {} };
/* sauvegarde intégrale unique avant la refonte de la musculation */
(function(){ const R = "avant refonte musculation (décembre 2026)"; let n = 0;
  const t = setInterval(() => { n++; if (n > 180) { clearInterval(t); return }
    if (state.status !== "ready" || !state.loaded || !state.loaded.backups) return; clearInterval(t);
    if (Object.values(state.backups || {}).some(b => b && b.reason === R)) return;
    if (!Object.keys(state.sessions || {}).length) return;
    makeBackup(R) }, 1000) })();
const MU_COL = { p: "#35E58A", s: "#16A765", st: "#0B5E3B" };

/* ---------- données de la séance ---------- */
function muType(k){ const s = sess(k); return (s && s.type) || plannedType(k) || "" }
function muEligible(){ const k = state.sel, t = muType(k), P = PROGRAM[t];
  return !!(t && P && P.ex && P.ex.length && !P.amrap && !P.wod && !(typeof sb === "object" && sb.open) && (!state.sessCat || state.sessCat === "muscu") && !state.sesspick) }
function muList(k){
  const s = sess(k) || {}, t = muType(k), P = PROGRAM[t] || { ex: [] }, extras = s.extra || [], out = [], seen = new Set();
  const push = (slotEx, isExtra) => { const cur = (s.ex || {})[slotEx.id] || {}; const eid = effId(slotEx.id, cur), info = exInfo(eid, cur);
    const ex = { id: slotEx.id, n: info.n, t: isExtra ? slotEx.t : targetOf(slotEx.id, slotEx.t), sets: isExtra ? (+String(slotEx.t || "3").split("×")[0] || 3) : slotEx.sets, rest: info.rest, time: info.time, bw: info.bw, icon: info.icon || slotEx.id };
    out.push({ id: slotEx.id, eid, info, ex, cur, extra: isExtra, skip: !!cur.skip, n: nSets(ex, cur), done: (cur.sets || []).slice(0, nSets(ex, cur)).filter(setRowDone).length }) };
  const after = id => extras.filter(x => x.after === id && !seen.has(x.id)).forEach(x => { seen.add(x.id); push({ id: x.id, t: x.t }, true); after(x.id) });
  after(""); (P.ex || []).forEach(se => { push(se, false); after(se.id) }); extras.filter(x => !seen.has(x.id)).forEach(x => { seen.add(x.id); push({ id: x.id, t: x.t }, true) });
  const ord = Array.isArray(s.order) ? s.order : null;
  if (ord) out.sort((a, b) => { const ia = ord.indexOf(a.id), ib = ord.indexOf(b.id); return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) });
  return out;
}
function muMus(eid){ const m = rfSafe(() => exMuscles(eid), { p: [], s: [] }); return { p: m.p || [], s: m.s || [] } }
function muMusTxt(eid){ const m = muMus(eid); return [m.p.slice(0, 2).join(", "), m.s.slice(0, 2).join(", ")].filter(Boolean).join(" • ") }
function muVolOf(cur){ let v = 0; (cur.sets || []).forEach(x => { if (setRowDone(x)) v += (num(x.kg) || 0) * (num(x.r) || 0) }); return v }
function muEstVol(L, k){ let v = 0, ok = 0; L.forEach(it => { if (it.skip) return; const l = rfSafe(() => lastSets(it.eid, k), null); if (!l) return; ok++; (l.e.sets || []).slice(0, it.n).forEach(x => v += (num(x.kg) || 0) * (num(x.r) || 0)) }); return ok ? v : null }
function muDur(s, k, t){ if (s && s.startedAt) { const end = s.done ? (s.endedAt || null) : Date.now(); if (end) return Math.max(1, Math.round((end - s.startedAt) / 60000)) } return (PROGRAM[t] || {}).dur || rfSafe(() => sessionMinutes(k, t), 60) }
function muFmtMin(m){ return m >= 60 ? Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") : m + " min" }
function muCoef(){ const c = (state.settings || {}).volCoef || {}; return { sec: c.sec != null ? +c.sec : .5, stab: c.stab != null ? +c.stab : 0 } }

/* ---------- carte musculaire (vues face et dos) ---------- */
const muShots = {};
function muMap(weights, w, h){
  if (atl.engine && atl.status === "ready") { const key = JSON.stringify(weights) + w; if (!muShots[key]) { const col = {}; Object.entries(weights).forEach(([m, l]) => col[m] = l >= 1 ? MU_COL.p : l >= .5 ? MU_COL.s : MU_COL.st); try { muShots[key] = atl.engine.bodyShot(col, w, h) } catch (e) { muShots[key] = "" } } return muShots[key] ? `<img class="mu-map" src="${muShots[key]}" alt="Muscles ciblés, vues de face et de dos">` : "" }
  if (atl.status !== "error") { rfSafe(atEnsureEngine); atl._visuWait = true }
  return `<div class="mu-map mu-mapph">${A3.body ? A3.body({}) : ""}</div>`;
}
function muGroups(L){ const G = {}, W = {};
  L.forEach(it => { if (it.skip) return; rfSafe(() => atCoef(it.eid).list, []).forEach(([m, l]) => { W[m] = Math.max(W[m] || 0, l); if (l < 1) return; Object.entries(AT_GROUP).forEach(([g, ms]) => { if (ms.includes(m)) G[g] = (G[g] || 0) + it.n }) }) });
  return { groups: Object.entries(G).sort((a, b) => b[1] - a[1]), weights: W } }

/* =====================================================================
   ÉCRAN 1 — PRÉPARATION
   ===================================================================== */
function muPrep(){
  const k = state.sel, s = sess(k), t = muType(k), P = PROGRAM[t], L = muList(k), act = L.filter(x => !x.skip), sets = act.reduce((a, x) => a + x.n, 0), vol = muEstVol(act, k), G = muGroups(act);
  const last = act.length ? act[act.length - 1].id : "";
  const rows = act.map((it, i) => { const open = MU.prepOpen === it.id;
    return `<div class="mu-pr${open ? " open" : ""}">
      ${MU.reorder ? `<span class="mu-ord"><button class="ib" data-muord="${it.id}|-1" ${i ? "" : "disabled"} aria-label="Monter">↑</button><button class="ib" data-muord="${it.id}|1" ${i < act.length - 1 ? "" : "disabled"} aria-label="Descendre">↓</button></span>` : ""}
      <button class="mu-prm" data-muprep="${it.id}" aria-expanded="${open}"><img class="mu-th" src="icons/${it.ex.icon}.webp" alt="" loading="lazy"><span class="mu-prt"><b>${esc(it.ex.n)}</b><span class="meta">${esc(muMusTxt(it.eid) || it.info.mus || "")}</span></span><span class="mu-prn num">${it.n} × ${esc(String(it.ex.t || "").replace(/^\d+×/, ""))}</span><span class="mu-chev">${open ? "⌃" : "›"}</span></button>
      ${open ? `<div class="mu-pra">
        <div class="mu-step"><span class="meta">Séries</span><button class="ib" data-delset="${it.id}" ${it.n <= 1 ? "disabled" : ""} aria-label="Retirer une série">−</button><b class="num">${it.n}</b><button class="ib" data-addset="${it.id}" aria-label="Ajouter une série">+</button></div>
        <div class="mu-pbtn"><button class="btn ghost sm" data-musheet="${it.eid}">Détails</button><button class="btn ghost sm" data-muswap="${it.id}">Remplacer</button><button class="btn ghost sm danger" data-muskip="${it.id}">Retirer</button></div></div>` : ""}</div>` }).join("");
  const skipped = L.filter(x => x.skip);
  return `<div class="mu mu-prep">
    <div class="mu-ph"><div><span class="lbl">${k === todayKey() ? "Ma séance" : rfFmtDate(k)}</span><h1>${esc(P.name)}</h1></div><button class="mu-dots" data-mumenu="1" aria-label="Options de la séance">•••</button></div>
    <div class="mu-meta"><span>⏱ ~${muDur(null, k, t)} min</span><span>◫ ${act.length} exercice${act.length > 1 ? "s" : ""}</span></div>
    <section class="mu-anat"><div class="mu-anf">${muMap(G.weights, 260, 300)}</div><div class="mu-ang"><b>Groupes ciblés</b>${G.groups.slice(0, 6).map(([g]) => `<span><i></i>${esc(g)}</span>`).join("") || `<span class="meta">Aucun muscle associé</span>`}</div></section>
    <div class="mu-kpi"><div><b class="num">${act.length}</b><span>Exercices</span></div><div><b class="num">${sets}</b><span>Séries</span></div><div><b class="num">${vol ? Math.round(vol).toLocaleString("fr-FR") + " kg" : "–"}</b><span>Volume estimé</span></div></div>
    <button class="btn mu-go" data-mustart="1">▶ ${s && s.startedAt && !s.done ? "Reprendre la séance" : "Démarrer la séance"}</button>
    <div class="mu-lh"><b>Exercices (${act.length})</b><span><button class="linkbtn" data-mureorder="1">${MU.reorder ? "Terminé" : "Réorganiser"}</button></span></div>
    <div class="mu-plist">${rows}</div>
    <button class="btn ghost wide" data-muadd="${last}">＋ Ajouter un exercice</button>
    <div class="mu-more"><button class="btn ghost" data-sesscat="cardio">＋ Cardio</button><button class="btn ghost" data-sesscat="sport">＋ Sport</button>${rfSafe(() => typeof pxhBtnHTML === "function" ? pxhBtnHTML() : "", "")}</div>
    ${skipped.length ? `<div class="mu-skip"><span class="lbl">Retirés de cette séance</span>${skipped.map(x => `<div class="mu-skr"><span>${esc(x.ex.n)}</span><button class="linkbtn" data-unskip="${x.id}">Remettre</button></div>`).join("")}</div>` : ""}
    <p class="meta mu-foot">Le volume estimé reprend tes charges de la dernière fois sur chaque exercice.</p>
  </div>`;
}

/* =====================================================================
   ÉCRAN 2 — SÉANCE SUR UNE SEULE PAGE
   ===================================================================== */
function muHeader(k, s, t, L){
  const act = L.filter(x => !x.skip), tot = act.reduce((a, x) => a + x.n, 0), done = act.reduce((a, x) => a + Math.min(x.done, x.n), 0), exd = act.filter(x => x.done >= x.n).length;
  const cur = act.find(x => x.done < x.n) || act[act.length - 1], rest = MU.rest[k] || (cur ? cur.ex.rest : 90);
  return `<header class="mu-head"><div class="mu-hr"><button class="mu-back" data-muback="1" aria-label="Préparation">‹</button><div class="mu-ht"><b>${esc(PROGRAM[t].name)}</b><span class="meta">${act.length} exercices • ${tot} séries${s && s.startedAt ? ` • <span class="num" data-rfel="${s.startedAt}">${rfElapsed(s.startedAt)}</span>` : ""}</span></div><button class="mu-dots" data-mumenu="1" aria-label="Options">•••</button></div>
    <div class="mu-prog"><i style="width:${tot ? (done / tot * 100).toFixed(1) : 0}%"></i></div><span class="meta mu-pl">${exd}/${act.length} exercices terminés · ${done}/${tot} séries</span>
    <div class="mu-rest"><button class="mu-rb" data-murestset="1" aria-label="Changer la durée du repos">⏱ Repos <b class="num">${restLabel(rest)}</b></button><button class="mu-play" data-rest="${rest}" data-restlabel="Repos" aria-label="Lancer le repos">▶</button></div>
    ${MU.restPick ? `<div class="chips mu-rpick">${[45, 60, 75, 90, 120, 150, 180, 240].map(v => `<button class="chip${v === rest ? " on" : ""}" data-murest="${v}">${restLabel(v)}</button>`).join("")}</div>` : ""}</header>`;
}
function muHist(eid, k, n){
  const R = []; Object.keys(state.sessions || {}).filter(x => x < k || (x === k)).sort().reverse().forEach(d => { if (R.length >= (n || 6)) return; const s = state.sessions[d]; if (!s || !s.ex) return;
    Object.entries(s.ex).forEach(([slot, e]) => { if (!e || e.wod || (e.alt || slot) !== eid || d === k) return; const S = (e.sets || []).filter(setRowDone); if (S.length) R.push({ d, S }) }) });
  if (!R.length) return `<p class="meta">Aucune performance enregistrée avant aujourd'hui.</p>`;
  const best = x => Math.max(0, ...x.S.map(z => num(z.kg) || 0)), e1 = x => Math.max(0, ...x.S.map(z => (num(z.kg) || 0) * (1 + (num(z.r) || 0) / 30)));
  const top = R.reduce((a, x) => Math.max(a, best(x)), 0);
  return `<div class="mu-hist">${R.map((x, i) => { const p = R[i + 1], dv = p ? e1(x) - e1(p) : null;
    return `<div class="mu-hrw"><span class="meta">${rfFmtDate(x.d)}</span><span class="num">${x.S.map(z => (num(z.kg) ? fmt(num(z.kg), num(z.kg) % 1 ? 1 : 0) + "×" : "") + z.r + (z.rir != null && z.rir !== "" ? " @" + z.rir : "")).join(" · ")}</span>${dv != null && Math.abs(dv) >= .5 ? `<span class="${dv > 0 ? "okc" : "warnc"} num">${dv > 0 ? "▲" : "▼"}</span>` : "<span></span>"}</div>` }).join("")}
    <span class="meta">Meilleure charge : <b>${fmt(top, top % 1 ? 1 : 0)} kg</b>. ▲ ▼ : progression ou baisse de la force estimée (Epley) par rapport à la séance d'avant.</span></div>`;
}
function muDetails(it, k){
  const l = rfSafe(() => lastSets(it.eid, k), null), setV = it.cur.set || "", lastSet = l && l.e.set;
  return `<div class="mu-det">${rfSafe(() => exVisuHTML(it.eid), "")}
    ${it.ex.time || it.ex.bw ? "" : `<label class="mu-fld"><span>⚙ Réglage machine</span><input type="text" id="set-${it.id}" data-ex="${it.id}" data-k="set" value="${esc(setV)}" placeholder="${esc(lastSet ? "Dernière fois : " + lastSet : "Siège, dossier, poignées, poulie…")}"></label>${!setV && lastSet ? `<button class="linkbtn" data-musetcopy="${it.id}">Reprendre « ${esc(lastSet)} »</button>` : ""}`}
    <label class="mu-fld"><span>✎ Note</span><input type="text" data-munote="${it.id}" value="${esc(it.cur.note || "")}" placeholder="Sensation, douleur, technique…"></label>
    <button class="linkbtn" data-musheet="${it.eid}">Fiche complète de l'exercice ›</button></div>`;
}
function muDecorate(html, L, k){
  const tp = document.createElement("template"); tp.innerHTML = html;
  const byId = {}; L.forEach(it => byId[it.id] = it);
  tp.content.querySelectorAll(".exw[data-slot]").forEach(w => { const it = byId[w.dataset.slot]; if (!it) return; const okey = k + "|" + it.id, tab = swap.open === it.id ? "alt" : (MU.tab[okey] || "");
    w.classList.add("mu-card"); if (it.done >= it.n) w.classList.add("mu-done");
    const ch = w.querySelector(".mchips"), mt = muMusTxt(it.eid); if (ch && mt && !ch.querySelector("[data-pxmus]")) ch.outerHTML = `<span class="mu-mus">${esc(mt)}</span>`;
    const sum = w.querySelector(".ex-sum"); if (sum) sum.insertAdjacentHTML("beforeend", `<span class="mu-cp" style="--p:${it.n ? Math.min(100, it.done / it.n * 100) : 0}%"></span>`);
    const body = w.querySelector(".ex-body"); if (!body) return;
    const visu = body.querySelector(".exvisu"), info = visu ? visu.nextElementSibling : null, swapEl = body.querySelector(".swap"), setRow = body.querySelector('input[data-k="set"]');
    const coach = info && info.querySelector(".coach"), lastLn = info ? [...info.querySelectorAll(".meta")].find(m => /Dernière fois|Première fois/.test(m.textContent)) : null, fill = info && info.querySelector("[data-filllast]");
    if (visu) visu.remove(); if (setRow) setRow.closest(".row").remove();
    const quick = document.createElement("div"); quick.className = "mu-quick";
    quick.innerHTML = `${lastLn ? `<span class="meta">${lastLn.innerHTML}</span>` : ""}${fill ? fill.outerHTML : ""}${coach ? coach.outerHTML : ""}`;
    if (info) info.remove(); if (swapEl) swapEl.remove();
    const tabs = document.createElement("div"); tabs.className = "mu-tabs"; tabs.setAttribute("role", "tablist");
    tabs.innerHTML = [["det", "Détails"], ["hist", "Historique"], ["alt", "Alternatives"]].map(([v, l]) => `<button role="tab" class="${tab === v ? "on" : ""}" data-mutab="${okey}|${v}|${it.id}">${l}</button>`).join("");
    const pane = document.createElement("div"); pane.className = "mu-pane";
    pane.innerHTML = tab === "det" ? muDetails(it, k) : tab === "hist" ? muHist(it.eid, k, 8) : tab === "alt" ? (swap.open === it.id ? swapHTML(it.id, it.eid) : "") : "";
    body.prepend(quick); body.prepend(pane); body.prepend(tabs);
    const acts = body.querySelector(".ex-actions"); if (acts) { const rb = acts.querySelector(".restbtn"); if (rb) rb.classList.add("mu-restpill");
      acts.insertAdjacentHTML("afterbegin", `<button class="linkbtn mu-addset" data-addset="${it.id}">＋ Ajouter une série</button>`) }
    w.querySelectorAll(".setok.on").forEach(b => { if (MU.undo[b.dataset.setok]) { b.classList.add("mu-undo"); b.textContent = "↺" } });
  });
  /* ordre choisi */
  const ord = (sess(k) || {}).order; if (Array.isArray(ord)) { const W = [...tp.content.querySelectorAll(".exw[data-slot]")]; if (W.length) { const par = W[0].parentNode, anchor = document.createComment("mu"); par.insertBefore(anchor, W[0]); W.sort((a, b) => { const ia = ord.indexOf(a.dataset.slot), ib = ord.indexOf(b.dataset.slot); return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) }).forEach(x => par.insertBefore(x, anchor)) } }
  return tp;
}
function muLive(legacy){
  const k = state.sel, s = sess(k), t = muType(k), L = muList(k);
  const tp = muDecorate(legacy, L, k);
  const cards = [...tp.content.querySelectorAll(".exw[data-slot]")].map(x => x.outerHTML).join("");
  const addp = tp.content.querySelector(".addpick"), skipped = tp.content.querySelector(".skipped");
  const combo = [...tp.content.children].filter(e => /pxlcombo/.test(e.className || "")).map(e => e.outerHTML).join("");
  const last = L.filter(x => !x.skip).slice(-1)[0];
  const done = s && s.done;
  return `<div class="mu mu-live">${muHeader(k, s, t, L)}<div class="mu-cards">${cards}</div>
    ${addp ? addp.outerHTML : `<button class="btn ghost wide" data-addat="${last ? last.id : ""}">＋ Ajouter un exercice</button>`}
    ${skipped ? skipped.outerHTML : ""}${combo}
    ${/data-sesscat/.test(combo) ? "" : `<div class="mu-more"><button class="btn ghost" data-sesscat="cardio">＋ Cardio</button><button class="btn ghost" data-sesscat="sport">＋ Sport</button>${/data-pxhang/.test(combo) ? "" : rfSafe(() => typeof pxhBtnHTML === "function" ? pxhBtnHTML() : "", "")}</div>`}
    ${done ? `<button class="btn wide" data-muview="sum">Voir le bilan</button>` : `<button class="btn mu-go${MU.arm === "finish" ? " mu-arm" : ""}" data-mufinish="1">${MU.arm === "finish" ? "Confirmer : terminer la séance" : "Terminer la séance"}</button>${MU.arm === "finish" ? `<span class="meta mu-foot">Les séries non validées ne comptent pas. Tu pourras encore corriger après.</span>` : ""}`}
  </div>`;
}

/* =====================================================================
   ÉCRAN 5 — BILAN DE FIN DE SÉANCE
   ===================================================================== */
function muStats(k){
  const s = sess(k) || {}, L = muList(k).filter(x => !x.skip), C = muCoef(); let sets = 0, vol = 0, exd = 0; const G = {}, GI = {}, rec = [], prog = [], drop = [];
  L.forEach(it => { const S = (it.cur.sets || []).filter(setRowDone); if (!S.length) return; exd++; sets += S.length; vol += muVolOf(it.cur);
    rfSafe(() => atCoef(it.eid).list, []).forEach(([m, l]) => Object.entries(AT_GROUP).forEach(([g, ms]) => { if (!ms.includes(m)) return; if (l >= 1) G[g] = Math.max(G[g] || 0, S.length); else { const c = l >= .5 ? C.sec : C.stab; if (c) GI[g] = Math.max(GI[g] || 0, S.length * c) } }));
    const best = Math.max(0, ...S.map(x => num(x.kg) || 0)), e1 = Math.max(0, ...S.map(x => (num(x.kg) || 0) * (1 + (num(x.r) || 0) / 30)));
    let prevBest = 0; Object.keys(state.sessions).filter(x => x < k).forEach(x => { const o = state.sessions[x]; Object.entries((o && o.ex) || {}).forEach(([i2, c2]) => { if (c2 && rfSafe(() => effId(i2, c2), i2) === it.eid) (c2.sets || []).forEach(z => prevBest = Math.max(prevBest, num(z.kg) || 0)) }) });
    const bestSet = S.slice().sort((a, b) => (num(b.kg) || 0) - (num(a.kg) || 0) || (num(b.r) || 0) - (num(a.r) || 0))[0];
    if (prevBest && best > prevBest) rec.push({ n: it.ex.n, v: fmt(best, best % 1 ? 1 : 0) + " kg × " + bestSet.r, d: "+" + fmt(best - prevBest, 1) + " kg" });
    const l = rfSafe(() => lastSets(it.eid, k), null); if (l) { const pe = Math.max(0, ...(l.e.sets || []).filter(setRowDone).map(x => (num(x.kg) || 0) * (1 + (num(x.r) || 0) / 30))); if (pe && e1) { const dd = (e1 - pe) / pe * 100; if (dd >= 2) prog.push({ n: it.ex.n, d: dd }); else if (dd <= -5) drop.push({ n: it.ex.n, d: dd }) } } });
  return { sets, vol, exd, ex: L.length, G, GI, rec, prog, drop, min: muDur(s, k, muType(k)) };
}
function muSummary(){
  const k = state.sel, s = sess(k), t = muType(k), P = PROGRAM[t], st = muStats(k);
  const prevK = Object.keys(state.sessions || {}).filter(x => x < k && state.sessions[x] && state.sessions[x].done && state.sessions[x].type === t).sort().pop();
  let cmp = ""; if (prevK) { const sel = state.sel; state.sel = prevK; const ps = rfSafe(() => muStats(prevK), null); state.sel = sel;
    if (ps) { const dv = st.vol - ps.vol, ds = st.sets - ps.sets; cmp = `<section class="mu-sc"><div class="mu-sch"><b>Par rapport au ${rfFmtDate(prevK)}</b></div><div class="mu-cmp"><span>Volume <b class="num ${dv >= 0 ? "okc" : "warnc"}">${dv >= 0 ? "+" : ""}${Math.round(dv).toLocaleString("fr-FR")} kg</b></span><span>Séries <b class="num">${ds >= 0 ? "+" : ""}${ds}</b></span></div>
      ${st.prog.length ? `<span class="meta">En progrès : ${st.prog.slice(0, 4).map(x => esc(x.n) + " (+" + Math.round(x.d) + " %)").join(", ")}</span>` : ""}${st.drop.length ? `<span class="meta warnc">En baisse : ${st.drop.slice(0, 3).map(x => esc(x.n) + " (" + Math.round(x.d) + " %)").join(", ")}</span>` : ""}</section>` } }
  const mx = Math.max(1, ...Object.values(st.G)), feel = s.feel || 0;
  return `<div class="mu mu-sum">
    <div class="mu-ok" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28"/><path d="M20 33l8 8 16-17"/></svg></div>
    <h1 class="mu-st">Séance terminée !</h1><p class="meta mu-ss">${esc(P.name)} · ${rfFmtDate(k)}</p>
    <div class="mu-kpi mu-k3"><div><b class="num">${s.startedAt && s.endedAt ? "" : "≈ "}${muFmtMin(st.min)}</b><span>${s.startedAt && s.endedAt ? "Durée" : "Durée estimée"}</span></div><div><b class="num">${Math.round(st.vol).toLocaleString("fr-FR")} kg</b><span>Volume</span></div><div><b class="num">${st.exd}/${st.ex}</b><span>Exercices</span></div></div>
    <div class="mu-kpi mu-k1"><div><b class="num">${st.sets}</b><span>séries réalisées</span></div></div>
    <section class="mu-sc"><div class="mu-sch"><b>🏆 Records personnels (${st.rec.length})</b></div>${st.rec.length ? st.rec.map(r => `<div class="mu-rr"><span>${esc(r.n)}</span><span class="num">${esc(r.v)} <b class="okc">(${esc(r.d)})</b></span></div>`).join("") : `<span class="meta">Pas de nouveau record de charge cette fois.</span>`}</section>
    ${Object.keys(st.G).length ? `<section class="mu-sc"><div class="mu-sch"><b>Groupes musculaires</b><span class="meta">séries directes</span></div>${Object.entries(st.G).sort((a, b) => b[1] - a[1]).map(([g, n]) => `<div class="mu-gb"><span>${esc(g)}</span><i><u style="width:${(n / mx * 100).toFixed(0)}%"></u></i><b class="num">${n} série${n > 1 ? "s" : ""}</b></div>`).join("")}
      ${Object.keys(st.GI).length ? `<span class="meta">Indirect (×${String(muCoef().sec).replace(".", ",")}) : ${Object.entries(st.GI).filter(([g]) => !st.G[g]).map(([g, v]) => esc(g) + " " + String(Math.round(v * 10) / 10).replace(".", ",")).join(", ") || "rien en plus"}</span>` : ""}</section>` : ""}
    ${cmp}
    <section class="mu-sc"><div class="mu-sch"><b>Ressenti</b></div><div class="mu-feel">${["Très dur", "Dur", "Correct", "Bien", "Facile"].map((l, i) => `<button class="${feel === i + 1 ? "on" : ""}" data-mufeel="${i + 1}">${l}</button>`).join("")}</div>
      <label class="mu-fld"><span>Note sur la séance</span><textarea id="rf-snote" rows="2" placeholder="Sensations, douleurs, contexte…">${esc(s.note || "")}</textarea></label><button class="btn ghost sm" data-rfsnote="1">Enregistrer la note</button></section>
    <button class="btn mu-go" data-mudone="1">Terminer</button>
    <div class="mu-sumb"><button class="linkbtn" data-muview="live">Voir ou corriger les séries</button><button class="linkbtn" data-goto="trainhist">Historique</button></div>
  </div>`;
}

/* ---------- menu de la séance ---------- */
function muMenu(){
  const k = state.sel, s = sess(k), t = muType(k), pt = plannedType(k);
  return `<div class="w3-ov" role="dialog" aria-label="Options de la séance"><div class="w3-sheet"><div class="w3-sh"><b>${esc(PROGRAM[t].name)}</b><button class="btn ghost sm" data-mumenux="1">Fermer</button></div>
    <div class="w3-mlist"><button class="btn ghost wide" data-mupick="1">Changer de séance</button><button class="btn ghost wide" data-sbopen="1">Créer ma séance</button>
    <span class="lbl">Adapter la séance à mon temps</span><div class="chips">${[30, 45, 60, 75].map(m => `<button class="chip${tplan.min === m ? " on" : ""}" data-tmin="${m}">${m} min</button>`).join("")}</div>
    ${tplan.min ? rfSafe(() => { const tp = document.createElement("template"); tp.innerHTML = PXL._legacy || ""; const a = tp.content.querySelector("[data-tapply]"); return a ? `<button class="btn wide" data-tapply="${a.dataset.tapply}">${esc(a.textContent)}</button>` : "" }, "") : ""}
    <span class="lbl">Dans la même séance</span><div class="row"><button class="btn ghost" data-sesscat="cardio">＋ Cardio</button><button class="btn ghost" data-sesscat="sport">＋ Sport</button></div>
    <span class="lbl">Aller à</span><div class="row"><button class="btn ghost" data-goto="atlas">Anatomie</button><button class="btn ghost" data-goto="exos">Exercices</button><button class="btn ghost" data-goto="trainhist">Historique</button></div>
    ${s && s.done ? `<button class="btn ghost wide" id="markDone">Annuler « séance faite »</button>` : ""}</div></div></div>`;
}

/* =====================================================================
   PRISE EN MAIN DE L'ONGLET SÉANCE
   ===================================================================== */
(function(){
  const _v = viewSeance;
  viewSeance = function(){
    if (!muEligible()) return _v();
    const k = state.sel, s = sess(k);
    let view = MU.view && MU.view[k];
    if (!view) view = s && s.done ? "sum" : (s && s.startedAt) ? "live" : "prep";
    let out = "";
    if (view === "prep") out = muPrep();
    else if (view === "sum" && s && s.done) out = muSummary();
    else { const o = PXL.sessOpen; PXL.sessOpen = true; const leg = _v(); PXL.sessOpen = o; PXL._legacy = leg; out = muLive(leg) }
    if (view === "prep") { const o = PXL.sessOpen; PXL.sessOpen = true; PXL._legacy = rfSafe(_v, ""); PXL.sessOpen = o }
    if (MU.add && view === "prep") { const tp = document.createElement("template"); tp.innerHTML = PXL._legacy || ""; const a = tp.content.querySelector(".addpick"); if (a) out += `<div class="w3-ov"><div class="w3-sheet mu-addsheet">${a.outerHTML}</div></div>` }
    if (swap.open && view === "prep") { const it = muList(k).find(x => x.id === swap.open); if (it) out += `<div class="w3-ov"><div class="w3-sheet">${swapHTML(it.id, it.eid)}</div></div>` }
    if (MU.menu) out += muMenu();
    return `${statusNotice()}${out}`;
  };
})();
function muSetView(v){ MU.view = MU.view || {}; MU.view[state.sel] = v; render(); toTop() }

/* =====================================================================
   ÉCRAN 4 — REMPLACEMENT : recherche, filtres, classement
   ===================================================================== */
const MU_EQ = [["", "Tout"], ["barre", "Barre"], ["haltères", "Haltères"], ["machine", "Machine"], ["poulie", "Poulie"], ["poids du corps", "Poids du corps"]];
swapHTML = function(slot, eff){
  const baseId = LIB[slot] ? slot : eff, base = LIB[baseId] || { pat: "", mus: "", eq: "" }, q = norm((swap.q || "").trim()), planned = !!ALL_EX[slot];
  const MUS = [...new Set(Object.values(LIB).map(x => x.mus))].filter(Boolean).sort((a, b) => a.localeCompare(b, "fr"));
  const mg = swap.mg == null ? "" : swap.mg, eq = swap.eq || "";
  /* classement : 1. même mouvement (biomécanique) 2. mêmes muscles 3. même matériel */
  const bm = rfSafe(() => exMuscles(baseId).p, []);
  let opts = Object.values(LIB).filter(x => x.id !== slot && x.id !== eff || (x.id === eff && eff !== slot)).map(x => { const pm = rfSafe(() => exMuscles(x.id).p, []), ov = bm.filter(m => pm.includes(m)).length;
    return { x, same: x.pat === base.pat, sc: (x.pat === base.pat ? 100 : 0) + (x.mus === base.mus ? 30 : 0) + ov * 6 + (x.eq === base.eq ? 3 : 0) } });
  if (q) opts = opts.filter(o => norm(o.x.n + " " + o.x.mus + " " + o.x.eq).includes(q));
  else opts = opts.filter(o => o.sc >= 30 || (mg && o.x.mus === mg));
  if (eq) opts = opts.filter(o => o.x.eq === eq);
  if (mg) opts = opts.filter(o => o.x.mus === mg);
  opts.sort((a, b) => b.sc - a.sc || a.x.n.localeCompare(b.x.n, "fr")); opts = opts.slice(0, 40);
  const card = o => `<button class="mu-alt${o.x.id === eff ? " on" : ""}" data-swap="${o.x.id}"><img class="mu-th" src="icons/${o.x.icon || o.x.id}.webp" alt="" loading="lazy"><span class="mu-prt"><b>${esc(o.x.n)}</b><span class="meta">${esc(muMusTxt(o.x.id) || o.x.mus)} · ${esc(o.x.eq)}</span></span><span class="mu-tag ${o.same ? "same" : ""}">${o.same ? "Même mouvement" : "Autre mouvement"}</span></button>`;
  const same = opts.filter(o => o.same), other = opts.filter(o => !o.same);
  return `<div class="swap mu-swap">
    <div class="row" style="justify-content:space-between"><b>Remplacer ${esc((LIB[eff] || exInfo(eff)).n)}</b><button class="linkbtn" data-swapclose="1">Fermer</button></div>
    <input type="text" id="swap-q" placeholder="Rechercher un exercice" value="${esc(swap.q || "")}" autocomplete="off">
    <div class="chips mu-fil">${MU_EQ.map(([v, l]) => `<button class="chip${eq === v ? " on" : ""}" data-mueq="${v}">${l}</button>`).join("")}</div>
    <div class="chips mu-fil">${[["", "Muscles proches"]].concat(MUS.map(m => [m, m.charAt(0).toUpperCase() + m.slice(1)])).map(([v, l]) => `<button class="chip${mg === v ? " on" : ""}" data-mumg="${esc(v)}">${esc(l)}</button>`).join("")}</div>
    <div class="actres" id="swap-results">
      ${planned && eff !== slot ? `<button class="mu-alt" data-swap="${slot}"><span class="mu-prt"><b>↩ Revenir à l'exercice prévu</b><span class="meta">${esc(LIB[slot].n)}</span></span></button>` : ""}
      ${same.length ? `<span class="lbl">Même mouvement</span>${same.map(card).join("")}` : ""}
      ${other.length ? `<span class="lbl">${q ? "Autres résultats" : "Mêmes muscles, autre mouvement"}</span>${other.map(card).join("")}` : ""}
      ${!opts.length ? `<p class="meta">Aucun exercice avec ces filtres.</p>` : ""}
    </div>
    <div class="row"><input type="text" id="swap-custom" placeholder="Autre exercice : tape son nom" style="flex:1"><button class="btn ghost" data-swapcustom="1">Utiliser</button></div>
    ${planned ? `<label class="keep"><input type="checkbox" id="swap-keep" ${swap.keep ? "checked" : ""}> Garder ce choix pour les prochaines séances</label>` : ""}
    <span class="meta">Classement : même mouvement d'abord, puis muscles en commun, puis même matériel. L'historique et les records de chaque exercice restent séparés : rien n'est fusionné ni supprimé.</span>
  </div>`;
};

/* =====================================================================
   VOLUME PAR GROUPE MUSCULAIRE (onglet Anatomie)
   ===================================================================== */
function muVolumeCard(){
  const t = todayKey(), C = muCoef(), D = (a, b) => { const out = {}; Object.keys(state.sessions || {}).filter(k => k >= a && k <= b).forEach(k => { const s = state.sessions[k]; if (!s || !s.ex) return;
      Object.entries(s.ex).forEach(([slot, e]) => { if (!e || e.skip || e.wod) return; const n = (e.sets || []).filter(setRowDone).length; if (!n) return; const eid = rfSafe(() => effId(slot, e), slot);
        rfSafe(() => atCoef(eid).list, []).forEach(([m, l]) => Object.entries(AT_GROUP).forEach(([g, ms]) => { if (!ms.includes(m)) return; const o = out[g] = out[g] || { d: 0, i: 0, days: new Set(), last: "" };
          if (l >= 1) { o.d += n / ms.filter(x => (rfSafe(() => atCoef(eid).list, []).find(z => z[0] === x) || [0, 0])[1] >= 1).length; o.days.add(k); if (k > o.last) o.last = k } else o.i += n * (l >= .5 ? C.sec : C.stab) / ms.length })) }) }); return out };
  const cur = D(addDays(t, -6), t), prev = D(addDays(t, -13), addDays(t, -7));
  const rows = Object.keys(AT_GROUP).map(g => { const c = cur[g] || { d: 0, i: 0, days: new Set(), last: "" }, p = prev[g] || { d: 0, i: 0 }, tot = c.d + c.i, pt = p.d + p.i, open = MU.vg === g;
    const lastAll = Object.keys(state.sessions || {}).filter(k => k <= t).sort().reverse().find(k => { const s = state.sessions[k]; return s && s.ex && Object.entries(s.ex).some(([slot, e]) => e && (e.sets || []).some(setRowDone) && rfSafe(() => atCoef(effId(slot, e)).list, []).some(([m, l]) => l >= 1 && AT_GROUP[g].includes(m))) });
    const h = lastAll ? diffDays(lastAll, t) * 24 : null;
    return `<button class="mu-vr${open ? " open" : ""}" data-muvg="${esc(g)}"><span>${esc(g)}</span><span class="mu-vb"><i style="width:${Math.min(100, c.d / 20 * 100)}%"></i><u style="width:${Math.min(100, c.i / 20 * 100)}%"></u></span><b class="num">${String(Math.round(tot * 10) / 10).replace(".", ",")}</b></button>
      ${open ? `<div class="mu-vd"><span>Séries directes : <b class="num">${String(Math.round(c.d * 10) / 10).replace(".", ",")}</b></span><span>Séries indirectes : <b class="num">${String(Math.round(c.i * 10) / 10).replace(".", ",")}</b></span><span>Semaine d'avant : <b class="num">${String(Math.round(pt * 10) / 10).replace(".", ",")}</b>${pt ? ` (${tot - pt >= 0 ? "+" : ""}${Math.round((tot - pt) / pt * 100)} %)` : ""}</span><span>Jours sollicités (7 j) : <b class="num">${c.days.size}</b></span><span>Dernière séance : <b>${lastAll ? rfFmtDate(lastAll) : "–"}</b></span><span>Récupération estimée : <b>${h == null ? "–" : h >= 72 ? "récupéré" : h >= 48 ? "presque récupéré" : "en récupération"}</b></span></div>` : ""}` }).join("");
  return `<section class="card mu-vol"><div class="rf-h"><h2>Volume par muscle · 7 jours</h2></div>
    <div class="mu-leg"><span><i class="d"></i>directes</span><span><i class="n"></i>indirectes</span><span class="meta">repère : 10 à 20 séries par semaine</span></div>${rows}
    <details class="mu-coef"><summary>Comment c'est compté</summary><p class="meta">Une série compte <b>1</b> pour un muscle principal de l'exercice (réparti entre les muscles principaux d'un même groupe). Muscle secondaire : <b>×${String(C.sec).replace(".", ",")}</b>. Stabilisateur : <b>×${String(C.stab).replace(".", ",")}</b>. Récupération estimée : moins de 48 h depuis le dernier travail direct = en récupération, 48 à 72 h = presque, plus = récupéré. Ce sont des repères, pas des mesures.</p>
      <span class="lbl">Secondaire</span><div class="chips">${[0, .25, .5, .75].map(v => `<button class="chip${C.sec === v ? " on" : ""}" data-mucoef="sec|${v}">×${String(v).replace(".", ",")}</button>`).join("")}</div>
      <span class="lbl">Stabilisateur</span><div class="chips">${[0, .1, .25].map(v => `<button class="chip${C.stab === v ? " on" : ""}" data-mucoef="stab|${v}">×${String(v).replace(".", ",")}</button>`).join("")}</div></details></section>`;
}
(function(){ const _a = atlasCardHTML; atlasCardHTML = function(){ return (state.tab === "atlas" ? rfSafe(muVolumeCard, "") : "") + _a() } })();

/* ---------- fiche exercice : retour à la séance ---------- */
(function(){ const _s = viewExSheet; viewExSheet = function(id){ const h = _s(id); return MU.fromSess ? `<button class="linkbtn backlink" data-muretsess="1">‹ Retour à la séance</button>` + h : h } })();

/* =====================================================================
   ÉVÉNEMENTS
   ===================================================================== */
async function muSaveSess(fn){ const b = sessionBody(); if (!b.type) b.type = muType(state.sel); fn(b); b.updated = Date.now(); await save("sessions", state.sel, b); render() }
/* validation : un second appui sur une série validée propose de l'annuler (non réalisée) */
window.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".mu-card .setok.on"); if (!b) return;
  const key = b.dataset.setok; e.preventDefault(); e.stopImmediatePropagation();
  if (!MU.undo[key]) { MU.undo[key] = Date.now(); b.classList.add("mu-undo"); b.textContent = "↺"; setTimeout(() => { if (MU.undo[key]) { delete MU.undo[key]; const x = document.querySelector(`[data-setok="${key}"]`); if (x) { x.classList.remove("mu-undo"); x.textContent = "✓" } } }, 3000); return }
  delete MU.undo[key]; const [slot, i] = key.split("|"), r = document.getElementById(`s-${slot}-${i}-r`); if (r) { r.value = ""; r.dispatchEvent(new Event("input", { bubbles: true })) } setTimeout(render, 60);
}, true);
document.addEventListener("click", async e => {
  const t = e.target.closest && e.target.closest("[data-mustart],[data-muback],[data-mumenu],[data-mumenux],[data-muprep],[data-muord],[data-mureorder],[data-muadd],[data-musheet],[data-muswap],[data-muskip],[data-mutab],[data-murestset],[data-murest],[data-mufinish],[data-muview],[data-mufeel],[data-mudone],[data-mupick],[data-mueq],[data-mumg],[data-muvg],[data-mucoef],[data-musetcopy],[data-muretsess]");
  if (!t) { if (e.target.classList && e.target.classList.contains("w3-ov") && (MU.menu || MU.add || (swap.open && muEligible()))) { MU.menu = false; MU.add = false; swap.open = ""; addx.at = null; render() } return }
  e.preventDefault(); e.stopImmediatePropagation(); const d = t.dataset, k = state.sel;
  if (d.mustart) { startSession(); PXL.sessOpen = true; state.sessCat = "muscu"; muSetView("live"); return }
  if (d.muback) { PXL.sessOpen = false; muSetView("prep"); return }
  if (d.mumenu) { MU.menu = true; render(); return }
  if (d.mumenux) { MU.menu = false; render(); return }
  if (d.mupick) { MU.menu = false; state.sesspick = true; render(); toTop(); return }
  if (d.muprep) { MU.prepOpen = MU.prepOpen === d.muprep ? "" : d.muprep; render(); return }
  if (d.mureorder) { MU.reorder = !MU.reorder; MU.prepOpen = ""; render(); return }
  if (d.muord) { const [id, dir] = d.muord.split("|"), L = muList(k).map(x => x.id), i = L.indexOf(id), j = i + (+dir); if (i < 0 || j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; await muSaveSess(b => b.order = L); return }
  if (d.muadd != null) { MU.add = true; addx.at = d.muadd; addx.q = ""; render(); return }
  if (d.musheet) { MU.fromSess = true; PX.open = d.musheet; state.tab = "exos"; render(); toTop(); return }
  if (d.muretsess) { MU.fromSess = false; PX.open = ""; state.tab = "seance"; render(); toTop(); return }
  if (d.muswap) { swap.open = d.muswap; swap.q = ""; swap.eq = ""; swap.mg = ""; render(); return }
  if (d.muskip) { const id = d.muskip; MU.prepOpen = ""; await muSaveSess(b => { const xi = (b.extra || []).find(x => x.id === id); if (xi) { b.extra = b.extra.filter(x => x.id !== id); delete b.ex[id] } else { b.ex[id] = Object.assign({ sets: [] }, b.ex[id] || {}, { skip: true }) } }); return }
  if (d.mutab) { const [day, slot, tab, id] = d.mutab.split("|"), okey = day + "|" + slot, cur = MU.tab[okey] || ""; MU.tab[okey] = cur === tab ? "" : tab;
    if (MU.tab[okey] === "alt") { swap.open = id; swap.q = ""; swap.eq = ""; swap.mg = "" } else if (swap.open === id) swap.open = ""; render(); return }
  if (d.murestset) { MU.restPick = !MU.restPick; render(); return }
  if (d.murest) { MU.rest[k] = +d.murest; MU.restPick = false; render(); return }
  if (d.mufinish) { if (MU.arm !== "finish") { MU.arm = "finish"; render(); return } MU.arm = "";
    const st = muStats(k); await muSaveSess(b => { b.done = true; if (b.startedAt && !b.endedAt) b.endedAt = Date.now(); b.summary = { at: Date.now(), min: st.min, sets: st.sets, vol: Math.round(st.vol), exd: st.exd, ex: st.ex, rec: st.rec.map(r => r.n + " " + r.v), groups: st.G } });
    rfSafe(() => logChange("Séance terminée (" + k + ")", "", st.sets + " séries, " + Math.round(st.vol) + " kg", "manuel")); PXL.sessOpen = false; muSetView("sum"); return }
  if (d.muview) { muSetView(d.muview); return }
  if (d.mufeel) { const v = +d.mufeel; await muSaveSess(b => b.feel = b.feel === v ? 0 : v); return }
  if (d.mudone) { MU.view = MU.view || {}; delete MU.view[k]; PXL.sessOpen = false; state.tab = "accueil"; render(); toTop(); return }
  if (d.mueq != null) { swap.eq = d.mueq; render(); return }
  if (d.mumg != null) { swap.mg = d.mumg; render(); return }
  if (d.muvg) { MU.vg = MU.vg === d.muvg ? "" : d.muvg; render(); return }
  if (d.mucoef) { const [kk, v] = d.mucoef.split("|"); const st = JSON.parse(JSON.stringify(state.settings || {})); st.volCoef = Object.assign({}, st.volCoef || {}, { [kk]: +v }); rfSafe(() => logChange("Coefficient séries " + (kk === "sec" ? "secondaires" : "stabilisateurs"), String(muCoef()[kk]), v, "manuel")); state.settings = st; saveSettings(); render(); return }
  if (d.musetcopy) { const it = muList(k).find(x => x.id === d.musetcopy), l = it && rfSafe(() => lastSets(it.eid, k), null); if (l && l.e.set) await muSaveSess(b => { b.ex[it.id] = Object.assign({ sets: [] }, b.ex[it.id] || {}, { set: l.e.set }) }); return }
}, true);
/* fermeture des panneaux après une action existante (ajout ou remplacement d'exercice) */
window.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-addex],[data-addcustom],[data-swap],[data-swapcustom],[data-swapclose],[data-addclose]"); if (!t) return; setTimeout(() => { if (t.dataset.addex || t.dataset.addcustom || t.dataset.addclose) MU.add = false; if (t.dataset.swapclose) Object.keys(MU.tab).forEach(k => { if (MU.tab[k] === "alt") MU.tab[k] = "" }); if (MU.add === false) render() }, 0) }, true);
document.addEventListener("change", async e => { const el = e.target; if (!el || !el.dataset || el.dataset.munote == null) return; const id = el.dataset.munote, v = el.value.trim(); await muSaveSess(b => { b.ex[id] = Object.assign({ sets: [] }, b.ex[id] || {}); if (v) b.ex[id].note = v; else delete b.ex[id].note }) }, true);
/* fin du repos : signal visuel et sonore */
const MU_DING = { last: 0 };
setInterval(() => { try { if (typeof timer === "undefined" || !timer) return; if (Date.now() < timer.end || MU_DING.last === timer.end) return; MU_DING.last = timer.end;
  if (localStorage.getItem("wa-restsound") !== "0") { const A = window.__muAC = window.__muAC || new (window.AudioContext || window.webkitAudioContext)(); [0, .18, .36].forEach((d, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = i === 2 ? 1175 : 880; g.gain.setValueAtTime(.0001, A.currentTime + d); g.gain.exponentialRampToValueAtTime(.2, A.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.0001, A.currentTime + d + .16); o.connect(g); g.connect(A.destination); o.start(A.currentTime + d); o.stop(A.currentTime + d + .18) }) }
  try { navigator.vibrate && navigator.vibrate([120, 80, 120]) } catch (x) {}
  const el = document.getElementById("timerbar"); if (el) { el.classList.add("mu-flash"); setTimeout(() => el.classList.remove("mu-flash"), 1800) } } catch (x) {} }, 250);
/* le son a besoin d'un premier geste sur iPhone : on prépare l'audio au premier appui */
window.addEventListener("pointerdown", () => { try { if (!window.__muAC) window.__muAC = new (window.AudioContext || window.webkitAudioContext)(); if (window.__muAC.state === "suspended") window.__muAC.resume() } catch (x) {} }, { capture: true, passive: true });
window.__mu = { MU, list: muList, stats: muStats };
