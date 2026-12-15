/* =====================================================================
   3D2Y — MACHINES CARDIO DE SALLE (déc. 2026)
   Tapis de course, vélos, rameur, elliptique, stepper, vélo à air, SkiErg.
   Chaque machine a ses réglages (vitesse, pente, watts, niveau, cadence…),
   rangés dans activité.mx. Les anciennes saisies restent valables : sans
   réglage, la dépense se calcule comme avant (intensité choisie).
   Dépense (estimations) :
   - tapis : équations métaboliques de l'ACSM (marche < 8 km/h, course au-delà),
     avec la pente, phase par phase ;
   - vélos et vélo à air avec watts : équation ACSM du pédalage (VO2 = 7 + 10,8 × W / kg) ;
   - rameur et SkiErg : formule Concept2 (kcal/h = 4 × watts + 300), watts
     calculés depuis le temps au 500 m si besoin ;
   - stepper avec cadence : équation ACSM de la montée de marches (marche de 20 cm,
     sans la descente) ;
   - sinon : MET de l'intensité choisie.
   ===================================================================== */
const MX = {
  tapis: { n: "Tapis de course", g: "tread", mach: 1, desc: "Vitesse, pente, phases", f: ["phases", "dist", "mkcal"], lv: [["Marche", 4.3], ["Marche inclinée", 6.5], ["Course", 9.8]] },
  hometrainer: { f: ["watts", "level", "rpm", "dist", "mkcal"] },
  velo_allonge: { n: "Vélo semi-allongé", g: "lvl", mach: 1, f: ["watts", "level", "rpm", "dist", "mkcal"], lv: [["Léger", 3.5], ["Modéré", 5.5], ["Soutenu", 7]] },
  spinning: { n: "Vélo de biking (spinning)", g: "lvl", mach: 1, desc: "Cours ou séance libre", f: ["watts", "level", "rpm", "dist", "mkcal"], lv: [["Modéré", 6.8], ["Cours intense", 8.5]] },
  airbike: { n: "Vélo à air (Assault, Echo)", g: "lvl", mach: 1, desc: "Bras et jambes", f: ["watts", "rpm", "dist", "mkcal"], lv: [["Modéré", 7], ["Intense", 10], ["Sprints", 12]] },
  rameur: { f: ["split", "watts", "spm", "mkcal"] },
  skierg: { n: "SkiErg", g: "lvl", mach: 1, desc: "Tirage bras et tronc", f: ["distm", "split", "watts", "spm", "mkcal"], lv: [["Modéré", 6.8], ["Intense", 9]] },
  elliptique: { f: ["level", "rpm", "watts", "dist", "mkcal"] },
  stepper: { n: "Stepper / escalier (StairMaster)", g: "lvl", mach: 1, desc: "Marches par minute, niveau, étages", f: ["spm", "level", "floors", "mkcal"], lv: [["Modéré", 7], ["Soutenu", 9], ["Intense", 11]] }
};
/* ajout des nouvelles machines, et des réglages aux machines déjà présentes (données inchangées) */
Object.entries(MX).forEach(([k, d]) => { if (CARDIO[k]) { CARDIO[k].mach = 1; CARDIO[k].f = d.f } else CARDIO[k] = d });
const MX_ORDER = ["tapis", "hometrainer", "velo_allonge", "spinning", "airbike", "rameur", "skierg", "elliptique", "stepper"];
const MX_F = { watts: ["Puissance moyenne", "W", "numeric"], level: ["Niveau / résistance", "1 à 20", "numeric"], rpm: ["Cadence", "tr/min", "numeric"], spm: ["Cadence", "coups ou pas/min", "numeric"], floors: ["Étages montés", "", "numeric"], dist: ["Distance", "km", "decimal"], distm: ["Distance", "m", "numeric"], split: ["Temps au 500 m", "m:ss", "text"], mkcal: ["Calories affichées par la machine", "kcal", "numeric"] };

function mxW(){ return rfSafe(() => weightAt(state.sel), 80) || 80 }
function mxPhases(e){ const P = (e.mx && e.mx.phases) || []; return P.filter(p => num(p.min) > 0 && num(p.kmh) > 0) }
function mxTreadMET(kmh, inc){ const v = kmh * 1000 / 60, gr = Math.max(-.05, Math.min(.4, (inc || 0) / 100)); const vo2 = kmh < 8 ? 3.5 + .1 * v + 1.8 * v * gr : 3.5 + .2 * v + .9 * v * gr; return Math.max(2, Math.min(22, vo2 / 3.5)) }
function mxSplitSec(e){ const m = e.mx || {}; if (m.split) return parseDur(m.split); if (e.dist && e.dur) return e.dur / (e.dist * 2); return null }
function mxWatts(e){ const m = e.mx || {}; if (num(m.watts)) return num(m.watts); const t = e.t; if ((t === "rameur" || t === "skierg")) { const sp = mxSplitSec(e); if (sp && sp > 60 && sp < 300) return 2.8 / Math.pow(sp / 500, 3) } return null }
/* MET calculé à partir des réglages ; null = pas assez d'information */
function mxMET(e){
  const t = e.t, m = e.mx || {}, w = mxW();
  if (t === "tapis") { const P = mxPhases(e); if (P.length) { const tot = P.reduce((a, p) => a + num(p.min), 0); return P.reduce((a, p) => a + mxTreadMET(num(p.kmh), num(p.inc) || 0) * num(p.min), 0) / tot }
    if (e.dist && e.dur) return mxTreadMET(e.dist / (e.dur / 3600), 0); return null }
  const W = mxWatts(e);
  if ((t === "rameur" || t === "skierg") && W) return Math.max(3, Math.min(20, (4 * W + 300) / w));
  if (["hometrainer", "velo_allonge", "spinning", "airbike"].includes(t) && W) return Math.max(2.5, Math.min(20, (7 + 10.8 * W / w) / 3.5));
  if (t === "stepper" && num(m.spm)) { const f = num(m.spm); return Math.max(3, Math.min(18, (.2 * f + 1.8 * .2 * f + 3.5) / 3.5)) }
  return null;
}
(function(){ const _m = cMET; cMET = function(e){ if (e && e.cat === "cardio" && cdef(e).mach) { const v = mxMET(e); if (v) return Math.round(v * 10) / 10 } return _m(e) } })();
(function(){ const _s = cStepsPerMin; cStepsPerMin = function(e){ if (e && e.t === "tapis") { const P = mxPhases(e), sp = P.length ? P.reduce((a, p) => a + num(p.kmh) * num(p.min), 0) / P.reduce((a, p) => a + num(p.min), 0) : (e.dist && e.dur ? e.dist / (e.dur / 3600) : 5); return sp >= 8 ? 160 : 105 } if (e && e.t === "stepper") return num((e.mx || {}).spm) || 70; return _s(e) } })();
function mxBits(e){ const m = e.mx || {}, b = [], t = e.t;
  if (t === "tapis") { const P = mxPhases(e); if (P.length === 1) b.push(fmt(num(P[0].kmh), 1) + " km/h · " + fmt(num(P[0].inc) || 0, 1) + " %"); else if (P.length > 1) { b.push(P.length + " phases"); b.push("pente max " + fmt(Math.max(...P.map(p => num(p.inc) || 0)), 1) + " %") } }
  const W = mxWatts(e); if (W && !(t === "tapis")) b.push(Math.round(W) + " W" + (num(m.watts) ? "" : " (calculés)"));
  if ((t === "rameur" || t === "skierg") && mxSplitSec(e)) b.push(mmss(mxSplitSec(e) * 1000) + " /500 m");
  if (num(m.level)) b.push("niveau " + num(m.level)); if (num(m.rpm)) b.push(num(m.rpm) + " tr/min"); if (num(m.spm)) b.push(num(m.spm) + (t === "stepper" ? " pas/min" : " coups/min")); if (num(m.floors)) b.push(num(m.floors) + " étages");
  return b }
(function(){ const _c = cSummary; cSummary = function(e){ const s = _c(e); if (!e || !cdef(e).mach) return s; const b = mxBits(e); let s2 = s;
  if (mxMET(e)) { const l = (cdef(e).lv[e.lv || 0] || [""])[0].toLowerCase(); s2 = s.replace(" · " + l, "") }
  return [s2, b.join(" · ")].filter(Boolean).join(" · ") } })();

/* ---------- formulaire : réglages de la machine ---------- */
function mxFormHTML(e){
  const d = cdef(e), m = e.mx || {}, F = d.f || [], w = mxW();
  const fld = (k) => { const [l, u, mode] = MX_F[k]; let v = m[k]; if (k === "dist") v = e.dist; if (k === "distm") v = e.dist ? Math.round(e.dist * 1000) : null;
    return `<div class="field"><label for="mx-${k}">${l}${u ? ` <span class="meta">(${u})</span>` : ""}</label><input type="text" inputmode="${mode}" id="mx-${k}" value="${v == null || v === "" ? "" : esc(String(v)).replace(".", ",")}" placeholder="facultatif"></div>` };
  let ph = "";
  if (F.includes("phases")) { const P = (m.phases && m.phases.length ? m.phases : [{ min: "", kmh: "", inc: "" }]);
    ph = `<span class="lbl">Vitesse et pente</span><div class="mx-ph"><span class="meta">Minutes</span><span class="meta">km/h</span><span class="meta">Pente %</span><span></span>
      ${P.map((p, i) => `<input type="text" inputmode="decimal" id="mx-p${i}-min" value="${p.min == null ? "" : String(p.min).replace(".", ",")}" placeholder="30" aria-label="Phase ${i + 1} : minutes"><input type="text" inputmode="decimal" id="mx-p${i}-kmh" value="${p.kmh == null ? "" : String(p.kmh).replace(".", ",")}" placeholder="5,5" aria-label="Phase ${i + 1} : vitesse"><input type="text" inputmode="decimal" id="mx-p${i}-inc" value="${p.inc == null ? "" : String(p.inc).replace(".", ",")}" placeholder="0" aria-label="Phase ${i + 1} : pente"><button class="ib" data-mxphdel="${i}" ${P.length > 1 ? "" : "disabled"} aria-label="Retirer la phase">−</button>`).join("")}</div>
      <div class="row"><button class="linkbtn" data-mxphadd="1">＋ Ajouter une phase</button><span class="chips">${[["12-3-30", 30, 4.8, 12], ["Marche inclinée", 20, 5, 8], ["Footing", 30, 9.5, 1]].map(([n, mi, s, i]) => `<button class="chip" data-mxpreset="${mi}|${s}|${i}">${n}</button>`).join("")}</span></div>
      <span class="meta">Une phase par changement de vitesse ou de pente. La durée totale se remplit toute seule si tu la laisses vide. « 12-3-30 » : pente 12 %, 3 mph (4,8 km/h), 30 min.</span>` }
  const others = F.filter(k => k !== "phases").map(fld).join("");
  const met = mxMET(e), est = e.dur ? Math.round(((met || cMET(e)) - 1) * w * e.dur / 3600) : null;
  return `<div class="mx-box"><span class="lbl">Réglages de la machine</span>${ph}<div class="fgrid">${others}</div>
    ${e.done && est != null ? `<span class="meta">Dépense estimée par 3D2Y : ≈ ${est} kcal${num(m.mkcal) ? ` · affichée par la machine : ${num(m.mkcal)} kcal (souvent surestimée, non utilisée)` : ""}. ${met ? "Calculée avec tes réglages." : "Calculée avec l'intensité choisie : ajoute vitesse, watts ou cadence pour plus de précision."}</span>` : `<span class="meta">${d.f.includes("phases") ? "Vitesse et pente suffisent pour calculer la dépense." : "Watts, temps au 500 m ou cadence rendent l'estimation plus précise que l'intensité seule."}</span>`}</div>`;
}
(function(){ const _f = cFormHTML; cFormHTML = function(e, k){ const h = _f(e, k); if (!e || !cdef(e).mach) return h;
  let out = h; if ((cdef(e).f || []).some(x => x === "dist" || x === "distm")) out = out.replace(/<div class="field"><label for="cf-dist">[\s\S]*?<\/div>/, "");
  /* intensité inutile quand les réglages suffisent au calcul */
  if (mxMET(e)) out = out.replace(/<div class="field"><label for="cf-lv">[\s\S]*?<\/select><\/div>/, "");
  return out.replace(/(<span class="lbl">Ressenti de l'effort)/, mxFormHTML(e) + "$1") } })();
/* durée et distance déduites des phases tant que tu ne les as pas tapées toi-même */
function mxAuto(p, mx){ const P = mxPhases({ mx }); if (!P.length) return;
  const T = Math.round(P.reduce((a, x) => a + x.min, 0) * 60), D = Math.round(P.reduce((a, x) => a + x.kmh * x.min / 60, 0) * 100) / 100;
  if (!p.dur || (mx.autoT != null && p.dur === mx.autoT)) { p.dur = T; mx.autoT = T } else mx.autoT = null;
  if (p.dist == null || (mx.autoD != null && Math.abs(p.dist - mx.autoD) < .006)) { p.dist = D; mx.autoD = D } else mx.autoD = null }
function mxReadPhases(){ const P = []; for (let i = 0; i < 20; i++) { const g = s => { const el = document.getElementById(`mx-p${i}-${s}`); return el ? el.value : null }; if (g("min") == null) break; P.push({ min: num(g("min")), kmh: num(g("kmh")), inc: num(g("inc")) }) } return P }
(function(){ const _r = cReadForm; cReadForm = function(e){ const p = _r(e); if (!e || !cdef(e).mach) return p;
  const F = cdef(e).f || [], mx = Object.assign({}, e.mx || {}), g = id => { const el = document.getElementById(id); return el ? el.value : null };
  F.forEach(k => { if (k === "phases") { mx.phases = mxReadPhases(); return } const v = g("mx-" + k); if (v == null) return;
    if (k === "dist") { const n = num(v); p.dist = n == null ? null : n; return } if (k === "distm") { const n = num(v); p.dist = n == null ? null : n / 1000; return }
    if (k === "split") { mx.split = v.trim() || null; return } const n = num(v); mx[k] = n == null ? null : n });
  if (F.includes("phases")) mxAuto(p, mx);
  p.mx = mx; return p } })();
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-mxphadd],[data-mxphdel],[data-mxpreset]"); if (!t) return; e.preventDefault(); e.stopImmediatePropagation();
  const a = cCur(); if (!a) return; const p = cReadForm(a), P = (p.mx.phases || []).slice();
  if (t.dataset.mxphadd) P.push({ min: null, kmh: P.length ? P[P.length - 1].kmh : null, inc: null });
  if (t.dataset.mxphdel != null) P.splice(+t.dataset.mxphdel, 1);
  if (t.dataset.mxpreset) { const [mi, s, i] = t.dataset.mxpreset.split("|").map(Number); P.length = 0; P.push({ min: mi, kmh: s, inc: i }); p.dur = null; p.dist = null }
  p.mx.phases = P; mxAuto(p, p.mx); cUpd(a.id, p); render();
}, true);

/* ---------- liste : les machines de salle regroupées en premier ---------- */
(function(){ const _v = viewCardio; viewCardio = function(cat){ const h = _v(cat); if (cat !== "cardio" || cv.open && actsOf(state.sel).some(x => x.id === cv.open)) return h;
  const tp = document.createElement("template"); tp.innerHTML = h; const grid = tp.content.querySelector(".sgrid"); if (!grid) return h;
  const btn = id => grid.querySelector(`[data-cnew="cardio|${id}"]`);
  const mach = MX_ORDER.map(btn).filter(Boolean); const rest = [...grid.children].filter(b => !mach.includes(b));
  const ico = id => `<span class="mx-ico">${A3 && A3.pict ? (A3_MXP[id] || "") : ""}</span>`;
  mach.forEach(b => { const id = b.dataset.cnew.split("|")[1]; b.classList.add("mx-pick"); b.insertAdjacentHTML("afterbegin", ico(id)) });
  grid.innerHTML = `<span class="lbl mx-h">Machines de salle</span>${mach.map(b => b.outerHTML).join("")}<span class="lbl mx-h">Dehors et autres</span>${rest.map(b => b.outerHTML).join("")}`;
  return tp.innerHTML } })();
const A3_MXP = {
  tapis: `<svg class="a3-pict" viewBox="0 0 24 24"><path d="M3 19h15l3-6M16 13h5M6 19l-2 2M15 19l2 2"/><circle cx="12" cy="4" r="1.6"/><path d="M12 6l-1 4 3 2-1 4M11 10l-3 1M12 8l3 1"/></svg>`,
  hometrainer: `<svg class="a3-pict" viewBox="0 0 24 24"><circle cx="9" cy="16" r="3.5"/><path d="M9 16l4-7h4M13 9l-2-3h-2M17 9v11M5 21h14"/></svg>`,
  velo_allonge: `<svg class="a3-pict" viewBox="0 0 24 24"><circle cx="16" cy="15" r="3.5"/><path d="M4 11h5l3 4h4M7 11V7M4 21h16M8 21v-6"/></svg>`,
  spinning: `<svg class="a3-pict" viewBox="0 0 24 24"><circle cx="7" cy="15" r="4"/><path d="M7 15l6-6h4M13 9l-1-4h-2M17 9l1 12M4 21h16"/></svg>`,
  airbike: `<svg class="a3-pict" viewBox="0 0 24 24"><circle cx="8" cy="15" r="5"/><path d="M8 10v10M3 15h10M11 11l5-6h3M16 5l1 16M4 21h16"/></svg>`,
  rameur: `<svg class="a3-pict" viewBox="0 0 24 24"><path d="M2 19h20M5 19v-3h4M18 19v-6"/><circle cx="18" cy="11" r="2.5"/><circle cx="10" cy="8" r="1.6"/><path d="M10 10l-1 4h4l3-2"/></svg>`,
  skierg: `<svg class="a3-pict" viewBox="0 0 24 24"><path d="M16 2v20M13 21h6"/><circle cx="16" cy="6" r="2.5"/><circle cx="8" cy="5" r="1.6"/><path d="M8 7v6l-2 7M8 13l2 7M8 9l5-2"/></svg>`,
  elliptique: `<svg class="a3-pict" viewBox="0 0 24 24"><ellipse cx="12" cy="17" rx="6" ry="2.5"/><path d="M8 17l-2-9M16 17l2-9M6 8l-1-4M18 8l1-4M4 21h16"/></svg>`,
  stepper: `<svg class="a3-pict" viewBox="0 0 24 24"><path d="M3 21h4v-4h4v-4h4V9h4V5h2"/><circle cx="11" cy="5" r="1.6"/><path d="M11 7l-1 3 2 2"/></svg>`
};
window.__mx = { MET: mxMET, watts: mxWatts };
