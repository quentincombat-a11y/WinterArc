/* ---------- PLANS D'OBJECTIF : course à pied et trail (test, allures, garde-fous, plan semaine par semaine, calendrier) ---------- */
const PXP = { f: null, msg: "", open: "", wk: -1, recalc: false };
const PX_GOALS = { debut: ["Débuter la course (jusqu'à 30 min)", 0], "5k": ["5 km", 5], "10k": ["10 km", 10], semi: ["Semi-marathon", 21.0975], marathon: ["Marathon", 42.195], trail: ["Trail", 0] };
const PX_DOW = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
/* méthode VDOT de Jack Daniels : VO2 d'une vitesse et part de VO2max tenable selon la durée */
const pxVO2 = v => -4.6 + 0.182258 * v + 0.000104 * v * v;                       // v en m/min
const pxPct = t => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t); // t en min
const pxVdot = (m, min) => pxVO2(m / min) / pxPct(min);
const pxVelAt = vo2 => (-0.182258 + Math.sqrt(0.182258 ** 2 + 4 * 0.000104 * (vo2 + 4.6))) / (2 * 0.000104);
function pxRaceTime(vdot, m){ let lo = m / 600, hi = m / 40; for(let k = 0; k < 60; k++){ const mid = (lo + hi) / 2; if(pxVdot(m, mid) > vdot) lo = mid; else hi = mid } return (lo + hi) / 2 }
function pxRaceDistForTime(vdot, min){ let lo = 100, hi = 60000; for(let k = 0; k < 60; k++){ const mid = (lo + hi) / 2; if(pxRaceTime(vdot, mid) < min) lo = mid; else hi = mid } return (lo + hi) / 2 }
function pxPaces(vdot){ // secondes par km
  const sp = v => 60000 / v;
  const T = pxRaceDistForTime(vdot, 60), I = pxRaceDistForTime(vdot, 11);
  return { E: [sp(pxVelAt(vdot * .74)), sp(pxVelAt(vdot * .62))], M: pxRaceTime(vdot, 42195) * 60 / 42.195, T: 60 * 60 / (T / 1000), I: 11 * 60 / (I / 1000), R: pxRaceTime(vdot, 1609) * 60 / 1.609,
    semi: pxRaceTime(vdot, 21097.5) * 60 / 21.0975, k10: pxRaceTime(vdot, 10000) * 60 / 10, k5: pxRaceTime(vdot, 5000) * 60 / 5 };
}
const pxPace = s => { s = Math.round(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + "/km" };
const pxHMS = min => { const s = Math.round(min * 60), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return h ? h + " h " + String(m).padStart(2, "0") : m + " min " + String(ss).padStart(2, "0") };
function pxPredict(goal, vdot, testKm, testMin, km){
  const D = (goal === "trail" ? km : PX_GOALS[goal][1]) * 1000; if(!D || !vdot) return null;
  const v = pxRaceTime(vdot, D), r6 = testMin * (D / 1000 / testKm) ** 1.06, r10 = testMin * (D / 1000 / testKm) ** 1.10;
  return { lo: Math.min(v, r6), hi: Math.max(v, r10) * (D > 30000 ? 1.04 : 1) };
}
function pxMinWeeks(goal, beg, km){
  if(goal === "debut") return 8; if(goal === "5k") return beg ? 8 : 6; if(goal === "10k") return beg ? 10 : 8; if(goal === "semi") return beg ? 12 : 10; if(goal === "marathon") return beg ? 16 : 12;
  return km <= 21 ? (beg ? 12 : 10) : km <= 45 ? (beg ? 16 : 12) : (beg ? 20 : 16);
}
function pxMonday(k){ const d = parseKey(k), w = (d.getDay() + 6) % 7; return addDays(k, -w) }
function pxPlanDefaults(){
  const P = state.profile || {}, sp = P.sp || {};
  return { goal: "10k", date: addDays(todayKey(), 84), tgt: "", weekKm: "", longKm: "", days: [2, 4, 6], longDow: 0, testKm: "5", testTime: "", dplus: "", trailKm: "", hour: "18:30", name: "" };
}
function pxPlanFormHTML(){
  const f = PXP.f, beg = (num(f.weekKm) || 0) < 15;
  const inp = (id, l, v, ph, mode) => `<div class="field"><label for="${id}">${l}</label><input type="text" id="${id}" data-pxpf="${id.slice(4)}" inputmode="${mode || "decimal"}" value="${pxEsc(v)}" placeholder="${ph || ""}"></div>`;
  return `<button class="back" data-pxpclose="1">‹ Plans</button>
  <section class="card"><h2>Nouveau plan</h2>
    <div class="field"><label>Objectif</label><div class="chips">${Object.entries(PX_GOALS).map(([k, [l]]) => `<button class="chip ${f.goal === k ? "on" : ""}" data-pxpgoal="${k}">${l}</button>`).join("")}</div></div>
    ${f.goal === "trail" ? `<div class="fgrid">${inp("pxp-trailKm", "Distance du trail (km)", f.trailKm, "ex. 30")}${inp("pxp-dplus", "Dénivelé positif (m)", f.dplus, "ex. 1500", "numeric")}</div>` : ""}
    ${f.goal !== "debut" ? `<div class="fgrid"><div class="field"><label for="pxp-date">Date de la course</label><input type="date" id="pxp-date" data-pxpf="date" value="${esc(f.date)}" min="${todayKey()}"></div>${inp("pxp-tgt", "Temps visé (facultatif)", f.tgt, "ex. 50:00 ou 1:45:00", "text")}</div>` : `<div class="field"><label for="pxp-date">Date de départ</label><input type="date" id="pxp-date" data-pxpf="date" value="${esc(f.date)}"></div>`}
  </section>
  <section class="card"><h2>Ton niveau actuel</h2>
    <div class="fgrid">${inp("pxp-weekKm", "Km par semaine en ce moment", f.weekKm, "0 si tu ne cours pas")}${inp("pxp-longKm", "Plus longue sortie récente (km)", f.longKm, "")}</div>
    <span class="lbl">Test de niveau</span><span class="meta">Un chrono récent, idéalement un 5 km couru le plus vite possible (sur plat, après échauffement). Sans chrono, le plan commence par ce test et les allures seront calculées ensuite.</span>
    <div class="fgrid">${inp("pxp-testKm", "Distance du test (km)", f.testKm, "5")}${inp("pxp-testTime", "Temps (min:s)", f.testTime, "ex. 26:30", "text")}</div>
  </section>
  <section class="card"><h2>Ta semaine</h2>
    <div class="field"><label>Jours de course</label><div class="obdays pxdays">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="${f.days.includes(d) ? "on" : ""}" data-pxpday="${d}">${PX_DOW[d]}</button>`).join("")}</div><span class="meta">${f.days.length} sortie${f.days.length > 1 ? "s" : ""} par semaine${f.days.length < 3 && f.goal !== "debut" ? " · 3 sorties minimum recommandées pour progresser" : ""}</span></div>
    <div class="field"><label>Jour de la sortie longue</label><div class="chips">${f.days.slice().sort((a, b) => (a || 7) - (b || 7)).map(d => `<button class="chip ${f.longDow === d ? "on" : ""}" data-pxplong="${d}">${PX_DOW[d]}</button>`).join("")}</div></div>
    ${inp("pxp-hour", "Heure habituelle (pour le calendrier)", f.hour, "18:30", "text")}
  </section>
  ${PXP.msg ? `<section class="card"><span class="notice">${esc(PXP.msg)}</span></section>` : ""}
  <section class="card"><button class="btn wodgo" data-pxpgen="1">Calculer mon plan</button><span class="meta">Le plan est calculé par des règles (méthode VDOT de Jack Daniels pour les allures, progression d'environ 10 % par semaine au maximum, environ 80 % du temps en endurance facile). Les temps prédits sont des estimations.</span></section>`;
}
function pxParseTime(s){ s = String(s || "").trim(); if(!s) return null; const p = s.split(/[:h'"]/).filter(x => x !== "").map(Number); if(p.some(isNaN)) return null;
  return p.length === 3 ? p[0] * 60 + p[1] + p[2] / 60 : p.length === 2 ? p[0] + p[1] / 60 : p[0] }
const PX_DEBUT = [["8 × (1 min de course + 1 min 30 de marche)", 20], ["8 × (1 min 30 de course + 1 min 30 de marche)", 24], ["6 × (2 min de course + 1 min 30 de marche)", 21], ["5 × (3 min de course + 1 min 30 de marche)", 23], ["4 × (5 min de course + 2 min de marche)", 28], ["3 × (8 min de course + 2 min de marche)", 30], ["2 × (12 min de course + 2 min de marche)", 28], ["30 min de course continue, très facile", 30]];
function pxBuildPlan(f){
  const goal = f.goal, today = todayKey(), weekKm = Math.max(0, num(f.weekKm) || 0), longKm = Math.max(0, num(f.longKm) || 0);
  const tkm = num(f.testKm) || 5, tmin = pxParseTime(f.testTime), trailKm = num(f.trailKm) || 0, dplus = num(f.dplus) || 0;
  if(!f.days.length) return { err: "Choisis au moins un jour de course." };
  if(goal === "trail" && !trailKm) return { err: "Indique la distance du trail." };
  if(tmin && (tmin / tkm < 2.4 || tmin / tkm > 15)) return { err: "Le chrono du test semble incorrect : vérifie la distance et le temps." };
  const beg = weekKm < 15 || longKm < 8;
  const vdot = tmin ? pxVdot(tkm * 1000, tmin) : null, paces = vdot ? pxPaces(vdot) : null;
  const start = pxMonday(goal === "debut" ? (f.date || today) : today);
  const race = goal === "debut" ? null : f.date;
  if(goal !== "debut" && (!race || race <= today)) return { err: "Choisis une date de course dans le futur." };
  let weeks = goal === "debut" ? 8 : Math.floor((parseKey(race) - parseKey(start)) / 864e5 / 7) + 1;
  const minW = pxMinWeeks(goal, beg, trailKm), warn = [];
  if(goal !== "debut" && weeks < minW){
    const long = goal === "marathon" || goal === "trail" && trailKm > 30;
    if(long && beg) return { err: `Il reste ${weeks} semaine${weeks > 1 ? "s" : ""} avant la course. Pour un ${goal === "marathon" ? "premier marathon" : "trail de cette distance"} avec ton volume actuel, les plans sérieux durent au moins ${minW} semaines (16 à 20 pour un premier marathon). Le risque de blessure est trop élevé : choisis une course plus courte (un semi par exemple), une date plus lointaine, ou cours d'abord quelques semaines pour atteindre 15 à 20 km par semaine.`, alt: true };
    warn.push(`Délai court : ${weeks} semaines au lieu des ${minW} recommandées. Le plan est raccourci, la progression reste limitée à environ 10 % par semaine : vise surtout de finir en bon état.`);
  }
  if(weeks > 24){ weeks = 24 }
  const first = goal === "debut" ? start : addDays(pxMonday(race), -(weeks - 1) * 7);
  const days = f.days.slice().sort((a, b) => (a || 7) - (b || 7)), longDow = days.includes(f.longDow) ? f.longDow : days[days.length - 1];
  const out = { id: uid(), goal, name: goal === "trail" ? `Trail ${fmt(trailKm, trailKm % 1 ? 1 : 0)} km${dplus ? " · " + dplus + " m D+" : ""}` : PX_GOALS[goal][0], created: today, race, weeks: [], vdot, paces, test: tmin ? { km: tkm, min: tmin } : null,
    trailKm, dplus, hour: f.hour || "18:30", tgt: pxParseTime(f.tgt), beg, warn, pred: vdot ? pxPredict(goal, vdot, tkm, tmin, trailKm) : null, active: true };
  if(out.tgt && out.pred){ const D = goal === "trail" ? 0 : PX_GOALS[goal][1]; if(D && out.tgt < out.pred.lo * .93) warn.push(`Le temps visé (${pxHMS(out.tgt)}) est nettement plus rapide que ce que ton test permet d'estimer (${pxHMS(out.pred.lo)} à ${pxHMS(out.pred.hi)}). Le plan utilise les allures de ton test ; refais un test dans 4 à 6 semaines pour les mettre à jour.`) }
  const dateOf = (wk, dow) => addDays(addDays(first, wk * 7), (dow + 6) % 7);
  const P = paces, pz = k => P ? pxPace(P[k]) : "allure à définir après le test", eZ = P ? pxPace(P.E[0]) + " à " + pxPace(P.E[1]) : "allure facile, tu peux parler";
  if(goal === "debut"){
    for(let w = 0; w < 8; w++){ const s = days.slice(0, 3).filter(d => dateOf(w, d) >= today).map((d, j) => ({ date: dateOf(w, d), kind: "E", t: "Course-marche", d: PX_DEBUT[w][0] + (j === 2 && w < 7 ? " (ou une séance de la semaine précédente si c'était dur)" : ""), min: PX_DEBUT[w][1] + 10, km: 0 }));
      s.forEach(x => x.d += ". Commence par 5 min de marche rapide, termine par 5 min de marche."); out.weeks.push({ n: w + 1, ph: w < 4 ? "Base" : "Progression", km: 0, s }) }
    return out;
  }
  const D = goal === "trail" ? trailKm : PX_GOALS[goal][1];
  const cls = goal === "trail" ? (trailKm <= 21 ? "semi" : trailKm <= 45 ? "marathon" : "ultra") : goal;
  const peakKm = { "5k": beg ? 25 : 40, "10k": beg ? 30 : 50, semi: beg ? 38 : 55, marathon: beg ? 55 : 70, ultra: beg ? 60 : 80 }[cls] * (goal === "trail" ? 1.05 : 1);
  const peakLong = { "5k": 10, "10k": 14, semi: beg ? 17 : 19, marathon: beg ? 28 : 32, ultra: beg ? 32 : 38 }[cls];
  const taper = { "5k": 1, "10k": 2, semi: 2, marathon: 3, ultra: 3 }[cls];
  const build = Math.max(1, weeks - taper), base = Math.max(1, Math.round(build * .3)), dev = Math.max(1, Math.round(build * .4));
  let km = Math.max(weekKm, Math.min(days.length * 5, 12)), lg = Math.max(longKm || km * .3, 5), prevKm = km;
  const testWeeks = weeks >= 10 ? [Math.min(base + 1, build - 2), Math.min(base + dev, build - 1)].filter((x, i, a) => x > 0 && a.indexOf(x) === i) : [];
  for(let w = 0; w < weeks; w++){
    const ph = w < base ? "Base" : w < base + dev ? "Développement" : w < build ? "Spécifique" : "Affûtage";
    const rec = ph !== "Affûtage" && w > 0 && (w + 1) % 4 === 0;
    let wkKm, wkLong;
    if(ph === "Affûtage"){ const i = w - build, fr = taper === 3 ? [.8, .65, .45][i] : taper === 2 ? [.75, .5][i] : .6; wkKm = prevKm * fr; wkLong = Math.min(lg, wkKm * .35) }
    else if(rec){ wkKm = km * .75; wkLong = lg * .75 }
    else { if(w > 0) km = Math.min(peakKm, km * 1.1, km + 6); km = Math.max(km, 8); prevKm = km; wkKm = km;
      if(w > 0) lg = Math.min(peakLong, lg + (lg < 16 ? 1.5 : 2)); lg = Math.min(lg, wkKm * (cls === "marathon" || cls === "ultra" ? .5 : .4)); wkLong = lg }
    wkKm = Math.round(wkKm); wkLong = Math.round(wkLong * 2) / 2;
    const s = [], others = days.filter(d => d !== longDow);
    const nQ = ph === "Base" || rec ? (days.length >= 3 ? 1 : 0) : ph === "Affûtage" ? 1 : days.length >= 4 ? 2 : days.length >= 2 ? 1 : 0;
    const qDays = others.filter((d, i) => i % 2 === 0).slice(0, nQ).concat(others.filter((d, i) => i % 2 === 1)).slice(0, nQ);
    let rest = wkKm - wkLong;
    const isTest = testWeeks.includes(w) && !rec;
    qDays.forEach((d, qi) => { const q = pxQuality(goal, cls, rec ? ph + " · allégée" : ph, qi, wkKm, P, isTest && qi === 0, D, dplus, w); rest -= q.km; s.push(Object.assign({ date: dateOf(w, d) }, q)) });
    const easy = others.filter(d => !qDays.includes(d)), eKm = easy.length ? Math.max(4, Math.round(rest / easy.length)) : 0;
    easy.forEach(d => s.push({ date: dateOf(w, d), kind: "E", t: "Footing facile", d: `${eKm} km en endurance (${eZ}).${ph === "Base" && d === easy[0] ? " Termine par 4 à 6 lignes droites de 15 à 20 s, relâché." : ""}`, km: eKm, min: Math.round(eKm * (P ? P.E[0] / 60 : 7)) }));
    const last = ph === "Affûtage" && w === weeks - 1;
    if(last){
      const rd = race, dl = days.filter(d => dateOf(w, d) < rd);
      const sl = s.filter(x => x.date < rd && x.date >= today); out.weeks.push({ n: out.weeks.length + 1, ph, km: Math.round(sl.reduce((a, x) => a + (x.km || 0), 0) + D), s: sl.sort((a, b) => a.date.localeCompare(b.date)).concat([{ date: rd, kind: "R", t: "Course : " + out.name, d: (P && D ? `Allure cible autour de ${pxPace((out.tgt && out.tgt * 60 / D > pxRaceTime(out.vdot, D * 1000) * 60 / D ? out.tgt * 60 / D : pxRaceTime(out.vdot, D * 1000) * 60 / D))}. ` : "") + "Pars prudemment, échauffe-toi 10 à 15 min (sauf marathon : 5 min de trot suffisent). Bonne course.", km: D, min: P && D ? Math.round(pxRaceTime(out.vdot, D * 1000)) : 0 }]) });
      continue;
    }
    const mSeg = (cls === "marathon" || goal === "semi") && ph === "Spécifique" && !rec ? Math.round(wkLong * (goal === "semi" ? .4 : .35)) : 0;
    s.push({ date: dateOf(w, longDow), kind: "L", t: goal === "trail" ? "Sortie longue en nature" : "Sortie longue", d: `${wkLong} km en endurance (${eZ})${mSeg ? `, dont ${mSeg} km à allure ${goal === "semi" ? "semi" : "marathon"} (${pz(goal === "semi" ? "semi" : "M")}) dans la seconde moitié` : ""}.${goal === "trail" ? ` Sur terrain vallonné, avec du dénivelé (vise ${Math.round(Math.min(dplus || 600, wkLong * 40))} m D+). Marche dans les montées raides, entraîne-toi à descendre.` : ""}${wkLong >= 18 ? " Emporte de quoi boire et t'alimenter." : ""}`, km: wkLong, min: Math.round(wkLong * (P ? P.E[0] / 60 : 7) * (goal === "trail" ? 1.25 : 1)) });
    const sk = s.filter(x => x.date >= today); if(!sk.length) continue;
    out.weeks.push({ n: out.weeks.length + 1, ph: rec ? ph + " · semaine allégée" : ph, km: Math.round(sk.reduce((a, x) => a + (x.km || 0), 0)), s: sk.sort((a, b) => a.date.localeCompare(b.date)) });
  }
  return out;
}
function pxQuality(goal, cls, ph, qi, wkKm, P, test, D, dplus, w){
  const wu = "15 min de footing d'échauffement", cd = "10 min de retour au calme";
  if(test) return { kind: "X", t: "Test 5 km", d: `${wu} + gammes, puis 5 km le plus vite possible sur plat, ${cd}. Saisis ensuite ton chrono dans le plan pour recalculer tes allures.`, km: 9, min: 55 };
  const pz = k => P ? pxPace(P[k]) : "allure à définir";
  if(ph === "Base" || ph.includes("allégée")) return goal === "trail" || qi ? { kind: "Q", t: "Côtes courtes", d: `${wu}, puis 8 × 10 à 15 s en côte, vif, retour en marchant. ${cd}.`, km: 7, min: 45 }
    : { kind: "Q", t: "Footing + lignes droites", d: `40 à 45 min facile puis 6 lignes droites de 20 s, rapides mais relâchées (environ ${pz("R")}), récupération 1 min.`, km: 7, min: 45 };
  if(ph === "Affûtage") return { kind: "Q", t: "Rappel d'allure", d: `${wu}, puis ${goal === "5k" || goal === "10k" ? "4 × 1 km à allure " + (goal === "5k" ? "5 km (" + pz("k5") + ")" : "10 km (" + pz("k10") + ")") + ", récup 1 min 30" : goal === "semi" ? "2 × 3 km à allure semi (" + pz("semi") + "), récup 2 min" : "5 à 8 km à allure marathon (" + pz("M") + ")"}. ${cd}.`, km: 10, min: 55 };
  const tMin = Math.max(15, Math.min(40, Math.round(wkKm * .1 * (P ? P.T / 60 : 5.5)))), iKm = Math.max(2.4, Math.min(8, wkKm * .08));
  const ivReps = (len) => Math.max(3, Math.round(iKm * 1000 / len));
  if(ph === "Développement"){
    if(qi === 0){ const r = tMin <= 20 ? [2, Math.round(tMin / 2)] : [Math.round(tMin / 8), 8]; return { kind: "T", t: "Seuil", d: `${wu}, puis ${r[0]} × ${r[1]} min à allure seuil (${pz("T")}), récup 2 min en trottinant. ${cd}.`, km: Math.round(5 + r[0] * r[1] / (P ? P.T / 60 : 5)), min: 25 + r[0] * (r[1] + 2) } }
    if(goal === "trail") return { kind: "I", t: "Côtes longues", d: `${wu}, puis ${Math.max(4, Math.round(iKm * 1.5))} × 2 à 3 min en côte, effort soutenu, retour en trottinant. ${cd}.`, km: Math.round(6 + iKm), min: 60 };
    const n = ivReps(800); return { kind: "I", t: "Fractionné", d: `${wu}, puis ${n} × 800 m à allure I (${pz("I")}), récup 2 min en trottinant. ${cd}.`, km: Math.round(5 + n * .8 + n * .3), min: 30 + Math.round(n * (P ? P.I * .8 / 60 + 2 : 6)) };
  }
  // spécifique
  if(qi === 1){ const r = [Math.max(2, Math.round(tMin / 10)), 10]; return { kind: "T", t: "Seuil long", d: `${wu}, puis ${r[0]} × ${r[1]} min à allure seuil (${pz("T")}), récup 2 min. ${cd}.`, km: Math.round(5 + r[0] * r[1] / (P ? P.T / 60 : 5)), min: 25 + r[0] * 12 } }
  if(goal === "5k"){ const n = ivReps(400); return { kind: "I", t: "Fractionné court", d: `${wu}, puis ${n} × 400 m à allure 5 km ou un peu plus vite (${pz("I")}), récup 1 min 30. ${cd}.`, km: Math.round(5 + n * .6), min: 30 + n * 3 } }
  if(goal === "10k"){ const n = Math.max(4, Math.min(8, Math.round(iKm * 1.2))); return { kind: "I", t: "Allure 10 km", d: `${wu}, puis ${n} × 1 km à allure 10 km (${pz("k10")}), récup 1 min 30. ${cd}.`, km: Math.round(5 + n * 1.3), min: 30 + n * 6 } }
  if(goal === "semi"){ const n = Math.max(2, Math.min(4, Math.round(wkKm / 12))); return { kind: "M", t: "Allure semi", d: `${wu}, puis ${n} × 3 km à allure semi (${pz("semi")}), récup 2 min. ${cd}.`, km: 5 + n * 3, min: 30 + n * 16 } }
  if(goal === "trail") return { kind: "I", t: "Côtes et descentes", d: `${wu}, puis ${Math.max(5, Math.round(iKm * 1.5))} × 3 min en côte à effort soutenu, redescente en trottinant en soignant la technique. ${cd}.`, km: Math.round(7 + iKm), min: 65 };
  return { kind: "M", t: "Allure marathon", d: `${wu}, puis ${Math.max(6, Math.min(16, Math.round(wkKm * .2)))} km à allure marathon (${pz("M")}). ${cd}.`, km: Math.round(6 + Math.max(6, Math.min(16, wkKm * .2))), min: 30 + Math.round(Math.max(6, Math.min(16, wkKm * .2)) * (P ? P.M / 60 : 6)) };
}
function pxActivePlan(){ return Object.entries(state.plans || {}).filter(([, p]) => p && p.active).sort((a, b) => String(b[1].created).localeCompare(a[1].created))[0] || null }
function pxDoneOn(k){ return (actsOf(k) || []).some(a => a.cat === "cardio" && a.done && /run|walk/.test(cdef(a).g || "")) }
function pxPlanToday(p, k){ const out = []; (p.weeks || []).forEach(w => w.s.forEach(s => { if(s.date === k) out.push(s) })); return out }
function pxKindLbl(k){ return { E: "Facile", L: "Longue", Q: "Qualité", T: "Seuil", I: "Fractionné", M: "Allure spécifique", X: "Test", R: "Course" }[k] || "" }
function pxMissed(p){ const t = todayKey(), lo = addDays(t, -7); let n = 0; (p.weeks || []).forEach(w => w.s.forEach(s => { if(s.date >= lo && s.date < t && s.date >= (p.created || "") && s.kind !== "R" && !pxDoneOn(s.date, p.fam)) n++ })); return n }
function viewPlans(){
  if(PXP.f) return pxPlanFormHTML();
  const all = Object.entries(state.plans || {}).sort((a, b) => String(b[1].created).localeCompare(a[1].created));
  const acts = all.filter(([, p]) => p.active), act = acts[0];
  return `${statusNotice()}${PXP.flash ? `<section class="card"><span class="notice ok">${esc(PXP.flash)}</span></section>` : ""}
  ${act ? acts.map(([id, p]) => pxPlanHTML(id, p)).join("") : `<section class="card"><h2>Plans d'objectif</h2><p style="margin:0">Course (5 km au marathon, trail, débuter), vélo, natation ou musculation (prise de muscle, force, sèche, remise en forme). L'appli te pose quelques questions, calcule tes allures à partir d'un test et construit le plan semaine par semaine.</p></section>`}
  <section class="card"><button class="btn ${act ? "ghost" : "wodgo"} wide" data-pxpnew="1">${act ? "Ajouter un autre plan (une autre discipline)" : "Créer mon plan"}</button>
    ${all.filter(([, p]) => !p.active).length ? `<details><summary>Anciens plans</summary>${all.filter(([, p]) => !p.active).map(([id, p]) => `<div class="pxarch"><span>${esc(p.name)} · ${p.race ? fmtShort.format(parseKey(p.race)) : ""}</span><button class="linkbtn" data-pxpreact="${id}">Réactiver</button></div>`).join("")}</details>` : ""}
    <span class="meta">Repères utilisés : plans de 16 à 20 semaines pour un premier marathon (12 à 16 si tu cours déjà régulièrement), hausse du volume d'environ 10 % par semaine au maximum, environ 80 % du temps en endurance facile, fractionné limité à environ 8 % du kilométrage de la semaine. Plans disponibles : course et trail, vélo, natation, musculation (prise de muscle, force, sèche, remise en forme). Tu peux suivre un plan par discipline en même temps.</span></section>`;
}
function pxPlanHTML(id, p){
  const t = todayKey(), wi = Math.max(0, (p.weeks || []).findIndex(w => w.s.some(s => s.date >= t)));
  const open = PXP.wk >= 0 ? PXP.wk : wi, missed = pxMissed(p), P = p.paces;
  const done = (p.weeks || []).reduce((a, w) => a + w.s.filter(s => s.date < t && pxDoneOn(s.date, p.fam)).length, 0), past = (p.weeks || []).reduce((a, w) => a + w.s.filter(s => s.date < t).length, 0);
  return `<section class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><h2 style="margin:0">${esc(p.name)}</h2><span class="meta">${p.race ? "Course le " + fmtLong.format(parseKey(p.race)) + " · " : ""}${p.weeks.length} semaines · ${past ? done + "/" + past + " séances faites" : "commence le " + fmtShort.format(parseKey(p.weeks[0].s[0] ? p.weeks[0].s[0].date : t))}</span></div></div>
    ${(p.warn || []).map(w => `<span class="notice">${esc(w)}</span>`).join("")}
    ${missed >= 2 ? `<div class="alertcard pxalert"><b>${missed} séances manquées cette semaine</b><span class="meta">Ne les rattrape pas en les empilant. Proposition : alléger la semaine prochaine de 20 % pour reprendre en douceur.</span><button class="btn ghost" data-pxplight="${id}">Alléger la semaine prochaine</button></div>` : ""}
    ${p.fam && p.fam !== "course" ? `${p.note ? `<span class="meta">${esc(p.note)}</span>` : ""}${p.fam === "muscu" && p.cust ? `<span class="meta">Les séances du plan sont dans Entraînement → Mes séances (dossier « Plan ${esc(PX_GOALS[p.goal][0])} »).</span>` : ""}` : P ? `<span class="lbl">Tes allures (test : ${fmt(p.test.km, p.test.km % 1 ? 1 : 0)} km en ${pxHMS(p.test.min)}, VDOT ${fmt(p.vdot, 1)})</span>
      <div class="pxpaces"><span><b>Facile</b>${pxPace(P.E[0])} à ${pxPace(P.E[1])}</span><span><b>Marathon</b>${pxPace(P.M)}</span><span><b>Seuil</b>${pxPace(P.T)}</span><span><b>Fractionné</b>${pxPace(P.I)}</span><span><b>Vitesse</b>${pxPace(P.R)}</span></div>
      ${p.pred ? `<span class="meta">Temps estimé sur ${esc(p.name.toLowerCase())} : entre ${pxHMS(p.pred.lo)} et ${pxHMS(p.pred.hi)}. Estimation : les formules de prédiction sont fiables jusqu'au semi mais sous-estiment souvent le temps d'un marathon chez les coureurs amateurs.</span>` : ""}`
      : `<span class="notice">Pas encore de test : fais le test prévu, puis entre ton chrono pour calculer tes allures.</span>`}
    ${p.fam && p.fam !== "course" ? "" : PXP.recalc ? `<div class="fgrid"><div class="field"><label for="pxp-rkm">Distance du test (km)</label><input type="text" id="pxp-rkm" inputmode="decimal" value="5"></div><div class="field"><label for="pxp-rt">Temps (min:s)</label><input type="text" id="pxp-rt" placeholder="26:30"></div></div><div class="row"><button class="btn" data-pxprecalcok="${id}">Recalculer les allures</button><button class="btn ghost" data-pxprecalc="0">Annuler</button></div>`
      : `<button class="linkbtn" data-pxprecalc="1">J'ai fait un nouveau test : mettre à jour mes allures</button>`}</section>
  ${pxPlanInsightsHTML(p)}
  <section class="card"><h2>Semaine par semaine</h2>
    <div class="pxweeks">${p.weeks.map((w, i) => `<details class="pxwk ${i === wi ? "cur" : ""}" ${i === open ? "open" : ""}><summary><b>S${w.n}</b> · ${esc(w.ph)}${w.km ? ` · ${w.km} ${w.unit || "km"}` : ""}<span class="meta">${fmtShort.format(parseKey(w.s[0] ? w.s[0].date : t))}</span></summary>
      ${w.s.map(s => { const dn = s.date < t ? pxDoneOn(s.date, p.fam) : null; return `<div class="pxsess k${s.kind} ${dn === true ? "done" : dn === false ? "miss" : ""} ${s.date === t ? "today" : ""}"><span class="pxsd">${PX_DOW[parseKey(s.date).getDay()]} ${parseKey(s.date).getDate()}</span><div><b>${esc(s.t)}</b> <span class="pill">${pxKindLbl(s.kind)}</span>${dn === true ? ` <span class="pill ok">fait</span>` : dn === false ? ` <span class="pill">manqué</span>` : ""}<span class="meta">${esc(s.d)}</span></div></div>` }).join("")}
      ${w.ph !== "Affûtage" ? `<span class="meta">Ajoute 1 séance de renforcement (gainage, fessiers, mollets) dans la semaine, idéalement après un footing facile.</span>` : ""}</details>`).join("")}</div></section>
  <section class="card"><h2>Calendrier</h2><span class="meta">Télécharge toutes les séances à venir dans un fichier .ics, puis ouvre-le : Calendrier (iPhone, Mac) propose de tout ajouter d'un coup. Sur Android, importe-le dans Google Agenda depuis calendar.google.com. Si le plan change, réimporte le fichier.</span>
    <div class="row"><button class="btn" data-pxpics="${id}">Télécharger le fichier calendrier</button><button class="btn ghost" data-pxpstop="${id}">Arrêter ce plan</button></div></section>`;
}
function pxICS(p){
  const ev = [], now = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), [hh, mm] = (p.hour || "18:30").split(":").map(n => +n || 0);
  const e = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const fold = l => { const out = []; let s = l; while(s.length > 72){ out.push(s.slice(0, 72)); s = " " + s.slice(72) } out.push(s); return out.join("\r\n") };
  let i = 0; const t = todayKey();
  (p.weeks || []).forEach(w => w.s.forEach(s => { if(s.date < t) return; i++;
    const d = s.date.replace(/-/g, ""), st = d + "T" + String(hh).padStart(2, "0") + String(mm).padStart(2, "0") + "00";
    ev.push(["BEGIN:VEVENT", "UID:" + p.id + "-" + i + "@sport-app", "DTSTAMP:" + now, s.kind === "R" ? "DTSTART;VALUE=DATE:" + d : "DTSTART:" + st, s.kind === "R" ? "" : "DURATION:PT" + Math.max(20, s.min || 45) + "M", "SUMMARY:" + e(s.t + (s.km ? " · " + s.km + " km" : "")), "DESCRIPTION:" + e(s.d + "\n\nSemaine " + w.n + " · " + w.ph + " · " + p.name), "CATEGORIES:Entraînement",
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + e(s.t), "TRIGGER:-PT30M", "END:VALARM", "END:VEVENT"].filter(Boolean).map(fold).join("\r\n")) }));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Appli sport//Plan d'entraînement//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + e("Plan " + p.name)].join("\r\n") + "\r\n" + ev.join("\r\n") + "\r\nEND:VCALENDAR\r\n";
}
async function pxPlanSave(p){ state.plans[p.id] = p; await putDoc("plans", p.id, p) }
function pxPlanCardHTML(){
  const k = state.sel; return Object.entries(state.plans || {}).filter(([, p]) => p && p.active).map(([id, p]) => { const list = pxPlanToday(p, k); if(!list.length) return "";
    const done = pxDoneOn(k, p.fam), s0 = list[0], btn = p.fam === "muscu" ? (p.cust && p.cust[s0.tk] ? `<button class="btn" data-pxstart="${p.cust[s0.tk]}">Démarrer la séance</button>` : "") : `<button class="btn" data-pxprun="${s0.kind}|${p.fam || "course"}">Enregistrer cette séance</button>`;
    return `<section class="card hcard pxtoday"><span class="lbl">Plan ${esc(p.name)} · ${k === todayKey() ? "aujourd'hui" : fmtLong.format(parseKey(k))}</span>${list.map(s => `<div class="hmid">${esc(s.t)}${s.km && p.fam !== "muscu" ? ` · ${s.km} km` : ""}</div><span class="meta">${esc(s.d)}</span>`).join("")}
    <div class="row">${done ? `<span class="pill ok">Fait</span>` : btn}<button class="btn ghost" data-goto="plans">Voir le plan</button></div></section>` }).join("");
}

function pxPlanInsightsHTML(p){
  let h = "";
  if(p.fam === "muscu" && p.vol){ const tgt = p.goal === "masse" ? 10 : p.goal === "seche" ? 8 : 0;
    h += `<span class="lbl">Volume par muscle et par semaine</span><div class="pxvol">${p.vol.map(([g, s, fq]) => `<span class="${tgt && s < tgt && g !== "Mollets" && g !== "Abdos" ? "low" : ""}"><b>${g}</b>${fmt(s, s % 1 ? 1 : 0)} séries · ${fq}×/sem</span>`).join("")}</div>
      <span class="meta">Séries directes comptées 1, indirectes 0,5. Repères : environ 10 séries par muscle et par semaine pour la prise de muscle (ACSM 2026), davantage apporte encore un peu avec des rendements décroissants ; chaque grand groupe au moins 2 fois par semaine.${p.goal === "force" ? " Pour la force : charges lourdes (environ 80 % du max et plus), 2 à 3 séries suffisent sur chaque mouvement." : ""}${p.goal === "seche" ? " En sèche : perte visée de 0,5 à 1 % du poids par semaine, protéines entre 1,8 et 2,7 g par kg." : ""}</span>` }
  if(p.fam && p.fam !== "muscu" || !p.fam){ let e = 0, hd = 0; (p.weeks || []).forEach(w => w.s.forEach(s => { const m = s.min || 0; if(/[ELQ]/.test(s.kind)) e += m; else hd += m }));
    if(e + hd) h += `<span class="lbl">Répartition des intensités</span><div class="bar"><i style="width:${Math.round(e / (e + hd) * 100)}%" class="ok"></i></div><span class="meta">${Math.round(e / (e + hd) * 100)} % du temps en intensité facile (échauffements et retours au calme des séances dures inclus dans ces dernières). Repère : les athlètes d'endurance font environ 80 % de leur entraînement à basse intensité. Affûtage : volume réduit de 40 à 60 % sur 1 à 3 semaines, intensité maintenue.</span>` }
  if(p.refs) h += `<details><summary>Repères et sources</summary><ul class="pxrefs">${p.refs.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></details>`;
  return h ? `<section class="card">${h}</section>` : "";
}
