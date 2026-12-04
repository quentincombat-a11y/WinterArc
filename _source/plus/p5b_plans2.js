/* ---------- PLANS : vélo, natation, musculation ---------- */
Object.assign(PX_GOALS, { velo: ["Vélo (sortie ou cyclosportive)", 0], natation: ["Natation", 0], masse: ["Prise de muscle", 0], force: ["Force", 0], seche: ["Sèche (perdre du gras, garder le muscle)", 0], forme: ["Remise en forme", 0] });
const PX_PFAM = { course: ["Course et trail", ["debut", "5k", "10k", "semi", "marathon", "trail"]], velo: ["Vélo", ["velo"]], natation: ["Natation", ["natation"]], muscu: ["Musculation", ["masse", "force", "seche", "forme"]] };
const pxFamOf = g => Object.keys(PX_PFAM).find(k => PX_PFAM[k][1].includes(g)) || "course";
const _pxPlanDefaults = pxPlanDefaults;
pxPlanDefaults = function(){ return Object.assign(_pxPlanDefaults(), { veloKm: "100", veloH: "", veloLong: "", veloSpeed: "25", swimGoal: "1500", swimCap: "", swim400: "", mDays: 4, mDur: 60, mEq: "salle", mLvl: "inter", mWeeks: "12" }) };
const _pxPlanForm = pxPlanFormHTML;
pxPlanFormHTML = function(){
  const f = PXP.f, fam = pxFamOf(f.goal);
  const famChips = `<section class="card"><h2>Nouveau plan</h2><div class="field"><label>Discipline</label><div class="chips">${Object.entries(PX_PFAM).map(([k, [l, gs]]) => `<button class="chip ${fam === k ? "on" : ""}" data-pxpgoal="${gs[gs.length > 1 && k === "course" ? 2 : 0]}">${l}</button>`).join("")}</div></div></section>`;
  if(fam === "course") return _pxPlanForm().replace('<section class="card"><h2>Nouveau plan</h2>', famChips + '<section class="card"><h2>Course et trail</h2>');
  const inp = (id, l, v, ph, mode) => `<div class="field"><label for="pxp-${id}">${l}</label><input type="text" id="pxp-${id}" data-pxpf="${id}" inputmode="${mode || "decimal"}" value="${pxEsc(v)}" placeholder="${ph || ""}"></div>`;
  const dateF = `<div class="field"><label for="pxp-date">Date de l'objectif</label><input type="date" id="pxp-date" data-pxpf="date" value="${esc(f.date)}" min="${todayKey()}"></div>`;
  const days = `<div class="field"><label>Jours disponibles</label><div class="obdays pxdays">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="${f.days.includes(d) ? "on" : ""}" data-pxpday="${d}">${PX_DOW[d]}</button>`).join("")}</div><span class="meta">${f.days.length} séance${f.days.length > 1 ? "s" : ""} par semaine</span></div>`;
  let body = "";
  if(fam === "velo") body = `<section class="card"><h2>Vélo</h2><div class="fgrid">${dateF}${inp("veloKm", "Distance visée (km)", f.veloKm, "ex. 100")}</div>
      <div class="fgrid">${inp("veloH", "Heures de vélo par semaine en ce moment", f.veloH, "0 si tu débutes")}${inp("veloLong", "Plus longue sortie récente (km)", f.veloLong, "")}${inp("veloSpeed", "Vitesse moyenne habituelle (km/h)", f.veloSpeed, "25")}</div></section>
    <section class="card"><h2>Ta semaine</h2>${days}<div class="field"><label>Jour de la sortie longue</label><div class="chips">${f.days.slice().sort((a, b) => (a || 7) - (b || 7)).map(d => `<button class="chip ${f.longDow === d ? "on" : ""}" data-pxplong="${d}">${PX_DOW[d]}</button>`).join("")}</div></div>${inp("hour", "Heure habituelle", f.hour, "18:30", "text")}</section>`;
  if(fam === "natation") body = `<section class="card"><h2>Natation</h2>
      <div class="field"><label>Objectif</label><div class="chips">${[["1000", "Nager 1 km sans m'arrêter"], ["750", "750 m (triathlon S)"], ["1500", "1 500 m (triathlon M)"], ["1900", "1 900 m (half)"], ["3800", "3 800 m (Ironman)"], ["5000", "5 km en eau libre"]].map(([v, l]) => `<button class="chip ${f.swimGoal === v ? "on" : ""}" data-pxpswim="${v}">${l}</button>`).join("")}</div></div>
      <div class="fgrid">${dateF}${inp("swimCap", "Distance nagée sans t'arrêter aujourd'hui (m)", f.swimCap, "ex. 200", "numeric")}${inp("swim400", "Temps sur 400 m (min:s), facultatif", f.swim400, "ex. 8:30", "text")}</div></section>
    <section class="card"><h2>Ta semaine</h2>${days}${inp("hour", "Heure habituelle", f.hour, "12:30", "text")}</section>`;
  if(fam === "muscu") body = `<section class="card"><h2>Musculation</h2>
      <div class="field"><label>Objectif</label><div class="chips">${PX_PFAM.muscu[1].map(g => `<button class="chip ${f.goal === g ? "on" : ""}" data-pxpgoal="${g}">${PX_GOALS[g][0]}</button>`).join("")}</div></div>
      <div class="field"><label>Séances par semaine</label><div class="chips">${[2, 3, 4, 5, 6].map(n => `<button class="chip ${+f.mDays === n ? "on" : ""}" data-pxpm="mDays|${n}">${n} séances</button>`).join("")}</div><span class="meta">${({ 2: "2 full body", 3: f.mLvl === "debutant" ? "3 full body" : "Push, Pull, Jambes", 4: "Haut / Bas, deux fois", 5: "Haut, Bas, Push, Pull, Jambes", 6: "Push, Pull, Jambes, deux fois" })[+f.mDays]}</span></div>
      <div class="field"><label>Niveau</label><div class="chips">${[["debutant", "Débutant (moins de 6 mois)"], ["inter", "Intermédiaire"], ["confirme", "Confirmé (2 ans et plus)"]].map(([v, l]) => `<button class="chip ${f.mLvl === v ? "on" : ""}" data-pxpm="mLvl|${v}">${l}</button>`).join("")}</div></div>
      <div class="field"><label>Matériel</label><div class="chips">${[["salle", "Salle complète"], ["halteres", "Haltères"], ["pdc", "Poids du corps"]].map(([v, l]) => `<button class="chip ${f.mEq === v ? "on" : ""}" data-pxpm="mEq|${v}">${l}</button>`).join("")}</div></div>
      <div class="field"><label>Durée du plan</label><div class="chips">${["8", "12", "16"].map(v => `<button class="chip ${f.mWeeks === v ? "on" : ""}" data-pxpm="mWeeks|${v}">${v} semaines</button>`).join("")}</div></div>
      ${days.replace("Jours disponibles", "Jours d'entraînement (facultatif, pour le calendrier)")}${inp("hour", "Heure habituelle", f.hour, "18:30", "text")}</section>`;
  return `<button class="back" data-pxpclose="1">‹ Plans</button>${famChips}${body}
  ${PXP.msg ? `<section class="card"><span class="notice">${esc(PXP.msg)}</span></section>` : ""}
  <section class="card"><button class="btn wodgo" data-pxpgen="1">Calculer mon plan</button><span class="meta">${fam === "muscu" ? "Repères ACSM : 2 à 3 séances par semaine pour débuter, 3 à 4 en intermédiaire, 4 à 5 en confirmé ; 8 à 12 répétitions pour l'hypertrophie, charges lourdes (1 à 6 répétitions) pour la force. Les séances sont ajoutées à « Mes séances »." : "Plan calculé par règles : progression d'environ 10 % par semaine au maximum, une semaine allégée toutes les 4 semaines, la majorité du volume à intensité facile. Les intensités sont données en ressenti (RPE) : ce sont des repères, pas des mesures."}</span></section>`;
};
const _pxBuild = pxBuildPlan;
pxBuildPlan = function(f){ const fam = pxFamOf(f.goal); return fam === "velo" ? pxBuildBike(f) : fam === "natation" ? pxBuildSwim(f) : fam === "muscu" ? pxBuildMuscu(f) : _pxBuild(f) };
function pxEndSchedule(f, minW, longName){
  const today = todayKey(); if(!f.days.length) return { err: "Choisis au moins un jour." };
  if(!f.date || f.date <= today) return { err: "Choisis une date dans le futur." };
  const start = pxMonday(today); let weeks = Math.min(24, Math.floor((parseKey(f.date) - parseKey(start)) / 864e5 / 7) + 1);
  const first = addDays(pxMonday(f.date), -(weeks - 1) * 7), days = f.days.slice().sort((a, b) => (a || 7) - (b || 7));
  return { today, weeks, first, days, longDow: days.includes(f.longDow) ? f.longDow : days[days.length - 1], dateOf: (w, d) => addDays(addDays(first, w * 7), (d + 6) % 7) };
}
const pxH = m => { m = Math.round(m / 5) * 5; return m >= 60 ? Math.floor(m / 60) + " h" + (m % 60 ? " " + String(m % 60).padStart(2, "0") : "") : m + " min" };
function pxBuildBike(f){
  const D = num(f.veloKm) || 0, H = num(f.veloH) || 0, lk = num(f.veloLong) || 0, sp = Math.max(12, Math.min(40, num(f.veloSpeed) || 25));
  if(!D) return { err: "Indique la distance visée." };
  const S = pxEndSchedule(f); if(S.err) return S; const { today, weeks, days, longDow, dateOf } = S;
  const beg = H < 3 || lk < D * .4, minW = (D <= 60 ? 6 : D <= 110 ? 10 : 14) + (beg ? 4 : 0), warn = [], eventMin = D / sp * 60;
  if(weeks < minW){ if(beg && D > 110 && weeks < minW - 4) return { err: `Il reste ${weeks} semaines : pour ${D} km avec ton volume actuel, compte au moins ${minW} semaines. Choisis une distance plus courte ou une date plus lointaine.` };
    warn.push(`Délai court : ${weeks} semaines au lieu des ${minW} conseillées. Vise de finir à ton rythme.`) }
  const taper = D > 110 ? 2 : 1, build = Math.max(1, weeks - taper), peakH = D <= 60 ? 4 : D <= 110 ? 6 : 8, peakLong = Math.min(eventMin * .85, 330);
  let h = Math.max(H, days.length * .75), lg = Math.max(lk / sp * 60, 45);
  const out = { id: uid(), goal: "velo", fam: "velo", name: `Vélo ${D} km`, created: today, race: f.date, weeks: [], hour: f.hour || "09:00", warn, active: true, note: `Durée estimée de l'objectif : environ ${pxH(eventMin)} à ${fmt(sp, 0)} km/h (estimation).` };
  for(let w = 0; w < weeks; w++){
    const ph = w < build * .35 ? "Base" : w < build * .75 ? "Développement" : w < build ? "Spécifique" : "Affûtage", rec = ph !== "Affûtage" && w > 0 && (w + 1) % 4 === 0;
    let wh = h, wl = lg;
    if(ph === "Affûtage"){ wh = h * (w === weeks - 1 ? .5 : .7); wl = lg * .6 } else if(rec){ wh = h * .7; wl = lg * .75 } else if(w > 0){ h = Math.min(peakH, h * 1.1); lg = Math.min(peakLong, lg * 1.12); wh = h; wl = lg }
    const s = [], others = days.filter(d => d !== longDow), nQ = ph === "Base" || rec ? Math.min(1, others.length) : ph === "Affûtage" ? 1 : Math.min(2, others.length - (others.length > 2 ? 1 : 0));
    let rest = wh * 60 - wl;
    others.forEach((d, i) => { let x;
      if(i < nQ){ const st = ph === "Base" || rec ? { t: "Cadence et vélocité", d: "Endurance facile avec 6 × 1 min en tournant les jambes vite (cadence élevée), braquet léger.", m: 60 }
          : i === 0 ? { t: "Seuil (sweet spot)", d: `Échauffement 15 min, puis ${w < build * .6 ? "3 × 10" : "2 × 20"} min à effort soutenu (RPE 7 sur 10, respiration forte mais régulière), récup 5 min facile. Retour au calme 10 min.`, m: 75 }
          : { t: "Intervalles courts", d: "Échauffement 15 min, puis 5 × 3 min très dur (RPE 8 à 9), récup 3 min facile. Retour au calme 10 min.", m: 65 };
        x = Object.assign({ kind: i === 0 ? "T" : "I" }, st) }
      else x = { kind: "E", t: "Endurance", d: "Sortie facile (RPE 3 à 4 : tu peux parler), terrain plat ou vallonné.", m: Math.max(45, rest / Math.max(1, others.length - nQ)) };
      if(x.kind !== "E") rest -= x.m;
      s.push({ date: dateOf(w, d), kind: x.kind, t: x.t, d: x.d + (x.kind === "E" ? ` Durée : ${pxH(x.m)}.` : ""), km: 0, min: Math.round(x.m) }) });
    const last = ph === "Affûtage" && w === weeks - 1;
    if(last) s.push({ date: f.date, kind: "R", t: `Objectif : ${D} km`, d: "Pars facile la première heure, bois toutes les 15 à 20 min et mange dès la première heure sur les longues distances.", km: D, min: Math.round(eventMin) });
    else s.push({ date: dateOf(w, longDow), kind: "L", t: "Sortie longue", d: `${pxH(wl)} en endurance (environ ${Math.round(wl / 60 * sp * .95)} km), allure régulière. Entraîne-toi à boire et manger sur le vélo.`, km: Math.round(wl / 60 * sp * .95), min: Math.round(wl) });
    const sk = s.filter(x => x.date >= today && (!last || x.date <= f.date)).sort((a, b) => a.date.localeCompare(b.date)); if(!sk.length) continue;
    out.weeks.push({ n: out.weeks.length + 1, ph: rec ? ph + " · semaine allégée" : ph, km: Math.round(sk.reduce((a, x) => a + (x.min || 0), 0) / 60 * 10) / 10, unit: "h", s: sk });
  }
  return out;
}
function pxBuildSwim(f){
  const G = +f.swimGoal || 1500, cap = num(f.swimCap) || 0, t4 = pxParseTime(f.swim400);
  const S = pxEndSchedule(f); if(S.err) return S; const { today, weeks, days, dateOf } = S;
  if(t4 && (t4 < 3.5 || t4 > 20)) return { err: "Le temps sur 400 m semble incorrect." };
  const beg = cap < 400, minW = G <= 1000 ? 8 : G <= 1900 ? (beg ? 12 : 8) : (beg ? 20 : 14), warn = [];
  if(weeks < minW){ if(G >= 3800 && beg) return { err: `Il reste ${weeks} semaines : pour ${G} m en partant de ${cap || 0} m sans arrêt, compte au moins ${minW} semaines. Choisis une distance plus courte ou une date plus lointaine.` }; warn.push(`Délai court : ${weeks} semaines au lieu des ${minW} conseillées.`) }
  const ref = t4 ? t4 * 60 / 4 : null, p = d => ref ? Math.floor((ref + d) / 60) + ":" + String(Math.round((ref + d) % 60)).padStart(2, "0") + "/100 m" : "allure à sentir";
  const peak = Math.min(4000, Math.max(1800, G * (G >= 3800 ? .9 : 1.3))), taper = G >= 1900 ? 2 : 1, build = Math.max(1, weeks - taper);
  let vol = Math.max(800, Math.min(1500, cap * 3 || 800)), cont = Math.max(cap, 100);
  const out = { id: uid(), goal: "natation", fam: "natation", name: G === 1000 ? "Nager 1 km sans s'arrêter" : `Natation ${G} m`, created: today, race: f.date, weeks: [], hour: f.hour || "12:30", warn, active: true,
    note: ref ? `Allure de référence (ton 400 m) : ${p(0)}. Facile : ${p(12)}. Seuil : ${p(3)}.` : "Fais un 400 m chronométré pendant la première semaine pour obtenir tes allures." };
  for(let w = 0; w < weeks; w++){
    const ph = w < build * .35 ? "Base" : w < build * .75 ? "Développement" : w < build ? "Spécifique" : "Affûtage", rec = ph !== "Affûtage" && w > 0 && (w + 1) % 4 === 0;
    if(w > 0 && !rec && ph !== "Affûtage"){ vol = Math.min(peak, vol * 1.1); cont = Math.min(G, cont * 1.2 + 50) }
    const sv = Math.round((ph === "Affûtage" ? vol * .6 : rec ? vol * .75 : vol) / 50) * 50, s = [];
    days.forEach((d, i) => { const main = sv - 400 - 200 - 200; let x;
      if(i === days.length - 1 && !rec && ph !== "Affûtage"){ const c = Math.round(Math.min(G, cont) / 50) * 50; x = { kind: "L", t: "Nage continue", d: `Échauffement 200 m, éducatifs 4 × 50 m, puis ${c} m sans t'arrêter (${p(12)}), retour au calme 100 m.`, m: c + 400 } }
      else if(i === 0 && ph !== "Base"){ const n = Math.max(4, Math.round(main / 100)); x = { kind: "T", t: "Seuil", d: `Échauffement 400 m varié, éducatifs 4 × 50 m, puis ${n} × 100 m allure seuil (${p(3)}), récup 15 à 20 s. Retour au calme 200 m.`, m: 600 + n * 100 } }
      else { const n = Math.max(2, Math.round(main / 200)); x = { kind: "E", t: ph === "Base" ? "Technique et endurance" : "Endurance", d: `Échauffement 400 m, éducatifs (rattrapé, poings fermés, battements) 4 × 50 m, puis ${n} × 200 m facile (${p(12)}) récup 20 s, retour au calme 200 m.`, m: 800 + n * 200 } }
      s.push({ date: dateOf(w, d), kind: x.kind, t: x.t, d: x.d + ` Total ≈ ${x.m} m.`, km: Math.round(x.m / 100) / 10, min: Math.round(x.m / 100 * (ref ? (ref + 12) / 60 : 2.5)) }) });
    const last = ph === "Affûtage" && w === weeks - 1;
    if(last && G !== 1000) s.push({ date: f.date, kind: "R", t: `Objectif : ${G} m`, d: "Échauffe-toi 10 min, pars sur une allure facile et accélère seulement dans le dernier quart.", km: G / 1000, min: Math.round(G / 100 * (ref ? (ref + 6) / 60 : 2.3)) });
    const sk = s.filter(x => x.date >= today && x.date <= f.date).sort((a, b) => a.date.localeCompare(b.date)); if(!sk.length) continue;
    out.weeks.push({ n: out.weeks.length + 1, ph: rec ? ph + " · semaine allégée" : ph, km: Math.round(sk.reduce((a, x) => a + x.km, 0) * 10) / 10, s: sk });
  }
  return out;
}
/* ---- musculation ---- */
const PX_SLOTS = {
  salle: { squat: "squat-barre", hinge: "sdt-roumain", pushH: "dc-barre", pushI: "incline-halt", pushV: "dev-epaules", pullV: "tirage", pullV2: "tractions-dos", pullH: "rowing-barre", pullH2: "rowing-poulie", lunge: "bulgare-halt", legp: "presse", ham: "leg-curl", quadI: "leg-ext", calf: "mollets", bi: "curl-ez", bi2: "marteau", tri: "triceps-poulie", tri2: "extension-corde-nuque", lat: "elev-lat", rear: "face-pull", core: "gainage", core2: "releve-jambes", glute: "hip-thrust" },
  halteres: { squat: "squat-goblet", hinge: "sdt-roumain-halt", pushH: "dc-halt", pushI: "incline-halt", pushV: "dev-epaules", pullV: "tractions-elastique", pullV2: "rowing-halt", pullH: "rowing-halt", pullH2: "oiseau", lunge: "bulgare-halt", legp: "fentes-marchees", ham: "sdt-roumain-halt", quadI: "step-up", calf: "mollets-uni", bi: "curl", bi2: "marteau", tri: "extension-nuque", tri2: "kickback", lat: "elev-lat", rear: "oiseau", core: "gainage", core2: "dead-bug", glute: "h-pont-fessier-pdc" },
  pdc: { squat: "bulgare", hinge: "h-pont-fessier-pdc", pushH: "pompes", pushI: "pompes-declinees", pushV: "pompes-pike", pullV: "tractions", pullV2: "chin-up", pullH: "rows-aus", pullH2: "h-rowing-table", lunge: "h-fentes-avant-alt", legp: "h-cossack", ham: "nordic", quadI: "sissy", calf: "mollets-uni", bi: "chin-up", bi2: "h-rowing-table", tri: "pompes-diamant", tri2: "dips-banc", lat: "h-superman-yt", rear: "h-superman-yt", core: "gainage", core2: "hollow", glute: "h-pont-fessier-pdc" } };
const PX_MTPL = {
  fb: ["Full body", ["squat:c", "pushH:c", "pullH:c", "hinge:c", "pushV:a", "core:a"]], fb2: ["Full body B", ["legp:c", "pullV:c", "pushI:c", "glute:a", "lat:a", "core2:a"]],
  up: ["Haut du corps", ["pushH:c", "pullV:c", "pushV:c", "pullH2:a", "bi:a", "tri:a"]], lo: ["Bas du corps", ["squat:c", "hinge:c", "lunge:a", "ham:a", "calf:a", "core:a"]],
  up2: ["Haut du corps B", ["pushI:c", "pullH:c", "pullV2:c", "lat:a", "bi2:a", "tri2:a"]], lo2: ["Bas du corps B", ["legp:c", "glute:c", "quadI:a", "ham:a", "calf:a", "core2:a"]],
  push: ["Push (poussée)", ["pushH:c", "pushV:c", "pushI:a", "lat:a", "tri:a", "tri2:a"]], pull: ["Pull (tirage)", ["pullV:c", "pullH:c", "pullH2:a", "rear:a", "bi:a", "bi2:a"]], legs: ["Jambes", ["squat:c", "hinge:c", "legp:a", "ham:a", "calf:a", "core:a"]] };
const PX_MSPLIT = { 2: ["fb", "fb2"], 3: ["push", "pull", "legs"], "3b": ["fb", "fb2", "fb"], 4: ["up", "lo", "up2", "lo2"], 5: ["up", "lo", "push", "pull", "legs"], 6: ["push", "pull", "legs", "push", "pull", "legs"] };
const PX_MDOSE = { masse: { c: [4, "6-10", 150], a: [3, "10-15", 75] }, force: { c: [5, "3-5", 180], a: [3, "8-12", 90] }, seche: { c: [3, "8-12", 120], a: [3, "12-15", 60] }, forme: { c: [3, "10-12", 90], a: [2, "12-15", 60] } };
function pxBuildMuscu(f){
  const n = +f.mDays || 4, today = todayKey(), weeks = +f.mWeeks || 12, eq = PX_SLOTS[f.mEq] || PX_SLOTS.salle, dose = PX_MDOSE[f.goal];
  const keys = n === 3 && f.mLvl === "debutant" ? PX_MSPLIT["3b"] : PX_MSPLIT[n], warn = [];
  if(f.mLvl === "debutant" && n >= 5) warn.push("Pour débuter, 2 à 3 séances par semaine suffisent (repère ACSM) : 5 ou 6 séances augmentent le risque de fatigue sans gain démontré au début.");
  const tpl = {}; [...new Set(keys)].forEach(k => { const [nm, slots] = PX_MTPL[k];
    tpl[k] = { name: nm, ex: slots.map(sl => { const [slot, ty] = sl.split(":"), id = eq[slot], L = LIB[id] || PX_DB.map[id]; if(!L) return null; pxRegister(PX_DB.map[id]);
      const [sets, reps, rest] = dose[ty], time = LIB[id] && LIB[id].time; const e = { id, n: L.n, mode: time ? "time" : LIB[id] && LIB[id].bw ? "bw" : "reps", sets: f.mLvl === "debutant" ? Math.min(sets, 3) : sets, reps: time ? "40" : reps, load: "", rest, block: "main", grp: "", note: "" }; e.t = pxT(e); return e }).filter(Boolean) } });
  const days = f.days.slice().sort((a, b) => (a || 7) - (b || 7)), useDays = days.length >= n ? days.slice(0, n) : null;
  const first = pxMonday(today), dow0 = [1, 2, 4, 5, 6, 3, 0];
  const sched = useDays || dow0.slice(0, n).sort((a, b) => (a || 7) - (b || 7));
  const out = { id: uid(), goal: f.goal, fam: "muscu", name: `${PX_GOALS[f.goal][0]} · ${n} séances/semaine`, created: today, race: addDays(first, weeks * 7 - 1), weeks: [], hour: f.hour || "18:30", warn, active: true, tpl, keys,
    note: { masse: "Double progression : quand tu fais le haut de la fourchette sur toutes les séries, augmente la charge de 2 à 10 %. Mange en léger surplus avec 1,6 à 2,2 g de protéines par kg.", force: "Sur les mouvements principaux, ajoute 2,5 kg (haut du corps) à 5 kg (bas du corps) quand toutes les séries de 5 passent. Repos longs (3 min).", seche: "Garde des charges lourdes pour préserver le muscle, déficit modéré, protéines élevées, environ 8 000 à 10 000 pas par jour.", forme: "Technique d'abord, garde 2 à 3 répétitions en réserve. Ajoute 2 à 3 sorties de cardio facile par semaine si tu peux." }[f.goal] };
  for(let w = 0; w < weeks; w++){
    const rec = (w + 1) % 4 === 0, ph = rec ? "Semaine allégée" : w < weeks / 3 ? "Adaptation" : w < weeks * 2 / 3 ? "Progression" : "Intensification";
    const rir = rec ? "Une série de moins par exercice, charges à environ 90 %." : ph === "Adaptation" ? "Garde 2 à 3 répétitions en réserve (RIR 2-3)." : ph === "Progression" ? "RIR 1 à 2 : augmente les charges dès que la fourchette est atteinte." : "RIR 0 à 1 sur la dernière série des exercices principaux.";
    const s = sched.map((d, i) => { const k = keys[i % keys.length]; return { date: addDays(addDays(first, w * 7), (d + 6) % 7), kind: "S", t: tpl[k].name, d: rir + " " + tpl[k].ex.map(e => e.n + " " + e.t).join(" · "), km: 0, min: Math.round(pxEstMin(tpl[k]) * 1.1), tk: k } }).filter(x => x.date >= today);
    if(s.length) out.weeks.push({ n: out.weeks.length + 1, ph, km: 0, s });
  }
  return out;
}
/* séances de musculation du plan -> « Mes séances » */
const _pxPlanSave = pxPlanSave;
pxPlanSave = async function(p){
  if(p.fam === "muscu" && p.tpl && !p.cust){ p.cust = {}; let i = 0;
    for(const [k, t] of Object.entries(p.tpl)){ const id = uid() + i++, doc = { name: t.name + " · " + PX_GOALS[p.goal][0], folder: "Plan " + PX_GOALS[p.goal][0], color: PX_COLORS[i % PX_COLORS.length], v: 2, muscles: [], dur: pxEstMin(t), ex: t.ex, ts: Date.now() + i, plan: p.id };
      state.customs[id] = doc; await putDoc("customs", id, doc); p.cust[k] = id }
    registerCustoms() }
  return _pxPlanSave(p);
};
const _pxDoneOn = pxDoneOn;
pxDoneOn = function(k, fam){ const a = actsOf(k) || [];
  if(fam === "muscu"){ const s = sess(k); return !!(s && (s.done || Object.values(s.ex || {}).some(e => (e.sets || []).some(x => num(x.r) != null)))) }
  if(fam === "velo") return a.some(x => x.done && (x.cat === "cardio" && /bike|lvl/.test(cdef(x).g || "") && /velo|hometrainer/.test(x.t) || x.cat === "sport" && x.t === "vtt"));
  if(fam === "natation") return a.some(x => x.done && x.cat === "cardio" && x.t === "natation");
  return _pxDoneOn(k) };
