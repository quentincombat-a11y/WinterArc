/* =====================  COACH ANALYSTE ET NUTRITIONNISTE (règles, sans IA)  ===================== */
const PXC = { tab: "jour" };
const PX_PROT_FOODS = [[19644, "fromage blanc 0 %", "dairy"], [36018, "blanc de poulet", "meat"], [26039, "thon au naturel", "fish"], [22010, "œufs durs", "egg"], [19860, "yaourt à la grecque", "dairy"], [6251, "steak haché 5 %", "meat"], [10007, "crevettes", "fish"], [20904, "tofu", ""], [20587, "lentilles cuites", ""], [20507, "pois chiches", ""], [36308, "escalope de dinde", "meat"], [26025, "cabillaud", "fish"]];
function pxcAvg(a){ a = a.filter(x => x != null && isFinite(x)); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null }
function pxcDays(n, end){ const e = end || todayKey(); return Array.from({ length: n }, (_, i) => addDays(e, -i)) }
function pxcTargets(){ const w = weightAt(todayKey()) || 75; return { kMin: T.kcalMin, kMax: T.kcalMax, prot: T.prot, steps: T.steps || 8000, perMeal: Math.round(.4 * w), fi: 30, w } }
/* ---- aujourd'hui ---- */
function pxcToday(k){
  const d = day(k), tg = pxcTargets(), out = [], kc = eatenOf(d), pr = num(d.prot), M = dayMacros(d), gl = num(d.glasses) || 0, gt = glassTarget(k), st = num(d.steps), rec = d.rec || {}, sl = num(rec.sleepH);
  const now = new Date(), hour = k === todayKey() ? now.getHours() : 23, late = hour >= 20;
  if(kc == null) out.push(["warn", "Calories", "Rien de noté pour l'instant.", "Note tes repas : sans données, aucune analyse n'est possible."]);
  else if(kc > tg.kMax * 1.05) out.push(["bad", "Calories", `${kc} kcal pour une cible de ${tg.kMin}–${tg.kMax}.`, `Dépassement de ${kc - tg.kMax} kcal. Pas de compensation brutale demain : reviens simplement dans ta fourchette.`]);
  else if(kc >= tg.kMin * .95) out.push(["ok", "Calories", `${kc} kcal, dans ta fourchette.`, ""]);
  else out.push([late ? "warn" : "info", "Calories", `${kc} kcal sur ${tg.kMin}–${tg.kMax}.`, late ? `Il te manque environ ${tg.kMin - kc} kcal : une journée très basse favorise les fringales et la perte de muscle.` : `Encore environ ${tg.kMin - kc} à ${tg.kMax - kc} kcal à répartir.`]);
  if(pr == null) out.push(["warn", "Protéines", "Non renseignées.", ""]);
  else if(pr >= tg.prot * .95) out.push(["ok", "Protéines", `${pr} g sur ${tg.prot} g.`, ""]);
  else out.push([late ? "bad" : "info", "Protéines", `${pr} g sur ${tg.prot} g.`, `Il te manque ${tg.prot - pr} g.`, "prot"]);
  if(M.meals) out.push([M.big >= 3 ? "ok" : M.big >= 2 ? "info" : "warn", "Répartition", `${M.big} repas avec au moins ${tg.perMeal} g de protéines.`, M.big >= 3 ? "" : "Vise 3 à 4 prises d'environ 0,4 g par kg : c'est une façon simple d'atteindre ton total."]);
  if(M.cover && M.fi != null) out.push([M.fi >= 25 ? "ok" : "warn", "Fibres", `${M.fi} g (repère : 30 g).`, M.fi >= 25 ? "" : "Ajoute des légumes, un fruit, des légumineuses ou du pain complet."]);
  out.push([gl >= gt ? "ok" : late ? "warn" : "info", "Hydratation", `${gl} verres sur ${gt}.`, gl >= gt ? "" : `Encore ${gt - gl} verre${gt - gl > 1 ? "s" : ""}.`]);
  if(st != null) out.push([st >= tg.steps ? "ok" : st >= tg.steps * .7 ? "info" : "warn", "Pas", `${st.toLocaleString("fr-FR")} sur ${tg.steps.toLocaleString("fr-FR")}.`, st >= tg.steps ? "" : `Une marche de ${Math.ceil((tg.steps - st) / 110)} min suffit à compléter.`]);
  if(sl != null) out.push([sl >= 7 ? "ok" : sl >= 6 ? "warn" : "bad", "Sommeil", `${fmt(sl, 1)} h.`, sl >= 7 ? "" : "Moins de 7 h : la récupération et la perte de gras en pâtissent (repère : au moins 7 h). Évite une séance à l'échec aujourd'hui."]);
  const pt = plannedType(k), s = sess(k);
  if(pt || (s && s.type)) out.push([s && s.done ? "ok" : "info", "Séance", s && s.done ? "Faite." : "Prévue aujourd'hui.", s && s.done ? "" : "Pense à manger une source de protéines et des glucides dans les 2 à 3 h autour de la séance."]);
  return out;
}
function pxcProtIdeas(gap, kcalLeft){
  if(!food.cqMap || gap <= 5) return "";
  const ex = (PX_DIETS[PXN.diet] || PX_DIETS.omni)[1], out = [];
  PX_PROT_FOODS.forEach(([c, n, tag]) => { if(tag && ex.includes(tag)) return; const r = pxRow100(c); if(!r || !r.prot) return; const g = Math.min(400, Math.round(gap / r.prot * 100 / 10) * 10), kc = Math.round(r.kcal * g / 100); out.push([n, g, kc, kc / gap]) });
  out.sort((a, b) => a[3] - b[3]);
  const fit = out.filter(o => kcalLeft == null || o[2] <= Math.max(150, kcalLeft)).slice(0, 4);
  return fit.length ? `<div class="pxcideas"><span class="lbl">Pour combler ${gap} g de protéines</span>${fit.map(([n, g, kc]) => `<span>${g} g de ${esc(n)} <span class="meta">≈ ${kc} kcal</span></span>`).join("")}<span class="meta">Valeurs CIQUAL, portions arrondies.</span></div>` : "";
}
function pxcNextMeal(k){
  if(!food.cqMap || k !== todayKey()) return "";
  const d = day(k), tg = pxcTargets(), kc = eatenOf(d) || 0, pr = num(d.prot) || 0, h = new Date().getHours();
  const lab = h < 10 ? ["b", "Petit-déjeuner"] : h < 15 ? ["m", "Déjeuner"] : h < 18 ? ["s", "Collation"] : ["m", "Dîner"];
  const left = (tg.kMin + tg.kMax) / 2 - kc; if(left < 200) return "";
  const share = lab[0] === "s" ? Math.min(left, 300) : Math.min(left, h >= 18 ? left : left * .5);
  const ex = (PX_DIETS[PXN.diet] || PX_DIETS.omni)[1], pool = PX_MEALS.filter(m => m[0] === lab[0] && pxMealOK(m, ex, []));
  if(!pool.length) return "";
  const protNeed = Math.max(0, tg.prot - pr), best = pool.map(m => { const c = pxMealCalc(m[2]), f = Math.max(.6, Math.min(1.8, share / (c.kcal || 1))); return [m, f, c.prot * f] }).sort((a, b) => Math.abs(b[2] - Math.min(protNeed, 50)) < Math.abs(a[2] - Math.min(protNeed, 50)) ? 1 : -1)[0];
  const [m, f] = best, items = m[2].map(([c, g]) => [c, Math.max(5, Math.round(g * f / 5) * 5)]), c = pxMealCalc(items);
  return `<div class="pxcmeal"><span class="lbl">Idée pour ton ${lab[1].toLowerCase()}</span><b>${esc(m[1])}</b><span class="meta">${items.map(([cd, g]) => g + " g " + esc(((pxRow100(cd) || {}).n || "").split(",")[0].toLowerCase())).join(" · ")}</span><span class="meta num">≈ ${Math.round(c.kcal)} kcal · ${Math.round(c.prot)} g de protéines</span></div>`;
}
/* ---- semaine ---- */
function pxcWeek(end){
  const ks = pxcDays(7, end), tg = pxcTargets(), D = ks.map(k => day(k));
  const kc = D.map(d => eatenOf(d)), pr = D.map(d => num(d.prot)), logged = kc.filter(x => x != null).length;
  const inK = kc.filter(x => x != null && x >= tg.kMin * .95 && x <= tg.kMax * 1.05).length, inP = pr.filter(x => x != null && x >= tg.prot * .95).length;
  const planned = ks.filter(k => plannedType(k)).length, done = ks.filter(k => { const s = sess(k); return s && s.done }).length;
  const steps = pxcAvg(D.map(d => num(d.steps))), sleep = pxcAvg(D.map(d => d.rec ? num(d.rec.sleepH) : null)), water = pxcAvg(D.map(d => num(d.glasses)));
  let cardioMin = 0, metMin = 0; ks.forEach(k => (actsOf(k) || []).forEach(a => { if(a.done && a.dur){ cardioMin += a.dur / 60; try{ metMin += a.dur / 60 * cMET(a) }catch(e){} } }));
  const vol = muscleVolume(ks[6], ks[0]);
  const nutri = logged ? Math.round((inK / 7 * .45 + inP / 7 * .55) * 100) : 0, train = planned ? Math.min(100, Math.round(done / planned * 100)) : (done ? 100 : 60);
  const habits = Math.round(pxcAvg([steps != null ? Math.min(1, steps / tg.steps) : null, sleep != null ? Math.min(1, sleep / 7.5) : null, water != null ? Math.min(1, water / T.glasses) : null]) * 100 || 0);
  return { ks, logged, avgK: pxcAvg(kc), avgP: pxcAvg(pr), inK, inP, planned, done, steps, sleep, water, cardioMin: Math.round(cardioMin), metMin: Math.round(metMin), vol, score: Math.round(nutri * .35 + train * .35 + habits * .3), nutri, train, habits };
}
/* ---- poids : tendance, rythme, dépense réelle estimée ---- */
function pxcWeight(){
  const t = todayKey(), a0 = rollingAvg(t), a7 = rollingAvg(addDays(t, -7)), a14 = rollingAvg(addDays(t, -14));
  const n14 = pxcDays(14).filter(k => num(day(k).weight) != null).length;
  if(a0 == null || a7 == null || n14 < 3) return { ok: false, msg: "Pèse-toi au moins 3 fois sur 14 jours (le matin, à jeun) pour obtenir une tendance fiable." };
  const rate = a0 - a7, rate2 = a14 != null ? (a0 - a14) / 2 : rate, pct = rate2 / a0 * 100, lose = GOAL < START_WEIGHT - .5, gain = GOAL > START_WEIGHT + .5;
  let verdict = "", cls = "ok", prop = 0;
  if(lose){ if(pct < -1) { verdict = `Perte rapide (${fmt(-pct, 2)} % par semaine) : au-delà de 1 % par semaine, la part de muscle perdue augmente.`; cls = "warn"; prop = 150 }
    else if(pct <= -.5) verdict = `Rythme idéal : ${fmt(-pct, 2)} % du poids par semaine (repère 0,5 à 1 %).`;
    else if(pct <= -.2) { verdict = `Rythme lent (${fmt(-pct, 2)} % par semaine) mais dans le bon sens.`; cls = "info" }
    else { verdict = "Poids stable ou en hausse sur 2 semaines alors que l'objectif est de perdre."; cls = "warn"; prop = -150 } }
  else if(gain){ if(rate2 > .45) { verdict = `Prise rapide (${fmt(rate2, 2)} kg par semaine) : une partie sera du gras.`; cls = "warn"; prop = -150 }
    else if(rate2 >= .1) verdict = `Prise lente et maîtrisée (${fmt(rate2, 2)} kg par semaine).`;
    else { verdict = "Poids stable : pour prendre du muscle, un léger surplus aide."; cls = "info"; prop = 150 } }
  else verdict = Math.abs(rate2) < .3 ? "Poids stable, conforme à ton objectif de maintien." : `Variation de ${fmt(rate2, 2)} kg par semaine.`;
  const ks = pxcDays(14), kc = ks.map(k => eatenOf(day(k))).filter(x => x != null);
  let tdee = null; if(kc.length >= 10 && a14 != null) tdee = Math.round(pxcAvg(kc) - (a0 - a14) * 7700 / 14);
  return { ok: true, a0, rate: rate2, pct, verdict, cls, prop, tdee, left: GOAL != null ? Math.abs(a0 - GOAL) : null, eta: GOAL != null && Math.abs(rate2) > .05 && Math.sign(GOAL - a0) === Math.sign(rate2) ? Math.ceil(Math.abs(GOAL - a0) / Math.abs(rate2)) : null };
}
/* ---- progression : 1RM estimé (Epley) par exercice ---- */
function pxcProgress(){
  const t = todayKey(), from = addDays(t, -56), by = {};
  Object.keys(state.sessions).filter(k => k >= from && k <= t).sort().forEach(k => { const s = state.sessions[k]; if(!s || !s.ex) return;
    Object.entries(s.ex).forEach(([slot, e]) => { if(!e || e.wod || e.skip) return; const id = e.alt || slot, ex = exInfo(id, e), sets = doneSets(e); if(!sets.length) return;
      let best = 0; sets.forEach(x => { const kg = num(x.kg) || 0, r = num(x.r); if(r && r <= 15){ const v = e1rm(ex, kg, r, k); if(v > best) best = v } });
      if(best > 0) (by[id] = by[id] || { n: ex.n, pts: [] }).pts.push([k, best]) }) });
  const out = []; Object.values(by).forEach(o => { if(o.pts.length < 3) return; const p = o.pts, last = p[p.length - 1][1], first = p[0][1], prev = Math.max(...p.slice(-4, -1).map(x => x[1]));
    out.push({ n: o.n, n_s: p.length, gain: (last - first) / first * 100, stall: p.length >= 4 && last <= prev * 1.005, last }) });
  return out.sort((a, b) => b.gain - a.gain);
}
/* ---- charge et récupération ---- */
function pxcLoad(){
  const t = todayKey(), sum = (a, b) => { let v = 0; Object.values(muscleVolume(a, b)).forEach(o => v += o.eff); pxcDays(diffDays(a, b) + 1, b).forEach(k => (actsOf(k) || []).forEach(x => { if(x.done && x.dur) v += x.dur / 60 / 10 })); return v };
  const acute = sum(addDays(t, -6), t), chronic = sum(addDays(t, -27), t) / 4;
  const rirs = []; Object.values(muscleVolume(addDays(t, -13), t)).forEach(o => rirs.push(...o.rir));
  const fail = rirs.length >= 10 ? rirs.filter(r => r <= 0).length / rirs.length : null;
  return { acute, chronic, ratio: chronic > 3 ? acute / chronic : null, fail };
}
/* ---- actions prioritaires ---- */
function pxcActions(W, P, L, today){
  const a = [], tg = pxcTargets();
  if(W.logged < 5) a.push([90, "Note tes repas au moins 5 jours sur 7", "Sans données régulières, les analyses et les ajustements ne sont pas fiables."]);
  if(W.avgP != null && W.avgP < tg.prot * .9) a.push([85, `Monte tes protéines : ${Math.round(W.avgP)} g en moyenne pour ${tg.prot} g`, "Ajoute une source de 25 à 40 g à un repas qui en manque (laitage, œufs, viande, poisson, tofu, légumineuses)."]);
  if(W.logged >= 4 && W.inK <= 3) a.push([80, `Régularité des calories : ${W.inK} jour${W.inK > 1 ? "s" : ""} sur 7 dans ta fourchette`, "Les écarts d'un jour à l'autre comptent moins que la moyenne, mais une fourchette stable rend l'objectif prévisible."]);
  if(W.planned && W.done < W.planned) a.push([75, `Séances : ${W.done} sur ${W.planned} prévues`, "Si la semaine est chargée, garde au moins les exercices principaux de chaque séance (30 min)."]);
  Object.entries(W.vol).forEach(([m, o]) => { if(["Pecs", "Dos", "Quadriceps", "Ischios", "Fessiers", "Épaules"].includes(m) && W.done && o.eff < 6) a.push([55, `${m} : ${fmt(o.eff, 1)} séries cette semaine`, "Vise environ 10 séries par semaine et par muscle pour la prise de muscle."]) });
  if(L.ratio != null && L.ratio > 1.5) a.push([70, "Charge d'entraînement en forte hausse", `Cette semaine représente ${fmt(L.ratio, 1)} fois ta moyenne des 4 dernières semaines : une hausse brutale augmente le risque de blessure et de fatigue.`]);
  if(L.fail != null && L.fail > .5) a.push([60, `${Math.round(L.fail * 100)} % de tes séries sont à l'échec (RIR 0)`, "S'arrêter à 1 ou 2 répétitions de l'échec donne une prise de muscle comparable avec moins de fatigue."]);
  if(W.sleep != null && W.sleep < 7) a.push([65, `Sommeil moyen : ${fmt(W.sleep, 1)} h`, "Vise au moins 7 h : c'est un levier majeur de récupération et de composition corporelle."]);
  if(W.steps != null && W.steps < tg.steps * .75) a.push([45, `Pas : ${Math.round(W.steps).toLocaleString("fr-FR")} par jour en moyenne`, "Les pas sont la dépense la plus facile à augmenter : 10 min de marche après deux repas."]);
  P.filter(p => p.stall).slice(0, 2).forEach(p => a.push([50, `${p.n} stagne`, "Plus de progrès depuis 3 séances : vérifie sommeil et calories, change de fourchette de répétitions ou fais une semaine allégée."]));
  return a.sort((x, y) => y[0] - x[0]);
}
/* ---- écran ---- */
const PXC_ICO = { ok: "✓", warn: "!", bad: "×", info: "·" };
function viewCoachRB(){
  if(!food.cq && !food.loading && !food.err) loadCiqual();
  const k = state.sel, today = pxcToday(k), W = pxcWeek(), Wt = pxcWeight(), P = pxcProgress(), L = pxcLoad(), A = pxcActions(W, P, L, today), d = day(k), tg = pxcTargets();
  const gap = Math.max(0, tg.prot - (num(d.prot) || 0)), kLeft = eatenOf(d) != null ? tg.kMax - eatenOf(d) : null;
  const tabs = `<div class="useg wide">${[["jour", "Aujourd'hui"], ["semaine", "Semaine"], ["poids", "Poids"], ["prog", "Progression"]].map(([v, l]) => `<button class="${PXC.tab === v ? "on" : ""}" data-pxctab="${v}">${l}</button>`).join("")}</div>`;
  let body = "";
  if(PXC.tab === "jour") body = `<section class="card"><h2>${k === todayKey() ? "Aujourd'hui" : fmtLong.format(parseKey(k))}</h2><div class="pxclist">${today.map(([c, t, v, adv, x]) => `<div class="pxci ${c}"><span class="pxcic">${PXC_ICO[c]}</span><div><b>${t}</b> <span>${esc(v)}</span>${adv ? `<span class="meta">${esc(adv)}</span>` : ""}${x === "prot" ? pxcProtIdeas(gap, kLeft) : ""}</div></div>`).join("")}</div>${pxcNextMeal(k)}</section>`;
  if(PXC.tab === "semaine") body = `<section class="card"><h2>7 derniers jours</h2>
      <div class="pxcscore"><b class="num">${W.score}</b><span>/100</span><div class="pxcsub"><span>Nutrition ${W.nutri}</span><span>Entraînement ${W.train}</span><span>Habitudes ${W.habits}</span></div></div>
      <div class="pxvol">${[["Jours notés", W.logged + "/7"], ["Calories moy.", W.avgK != null ? Math.round(W.avgK) + " kcal" : "–"], ["Protéines moy.", W.avgP != null ? Math.round(W.avgP) + " g" : "–"], ["Jours dans la cible", W.inK + "/7 kcal · " + W.inP + "/7 prot."], ["Séances", W.done + (W.planned ? "/" + W.planned : "")], ["Cardio et sports", W.cardioMin + " min · " + W.metMin + " MET-min"], ["Pas moy.", W.steps != null ? Math.round(W.steps).toLocaleString("fr-FR") : "–"], ["Sommeil moy.", W.sleep != null ? fmt(W.sleep, 1) + " h" : "–"]].map(([l, v]) => `<span><b>${l}</b>${v}</span>`).join("")}</div>
      <span class="meta">Score : nutrition 35 %, entraînement 35 %, habitudes (pas, sommeil, eau) 30 %. C'est un indicateur de régularité, pas une mesure de résultat.</span></section>
    <section class="card"><h2>Volume musculaire de la semaine</h2><div class="pxvol">${Object.entries(W.vol).map(([m, o]) => `<span class="${o.eff < 6 && !["Mollets", "Abdos"].includes(m) ? "low" : ""}"><b>${m}</b>${fmt(o.eff, o.eff % 1 ? 1 : 0)} séries · ${o.days.size}×</span>`).join("")}</div><span class="meta">Séries indirectes comptées en partie. Repère : environ 10 séries par muscle et par semaine pour la prise de muscle, chaque muscle au moins 2 fois.</span></section>
    <section class="card"><h2>Charge et récupération</h2><span class="meta">${L.ratio != null ? `Charge des 7 derniers jours : ${fmt(L.ratio, 2)} fois ta moyenne des 4 dernières semaines (${L.ratio > 1.5 ? "forte hausse : allège" : L.ratio < .8 ? "en baisse" : "stable"}).` : "Pas encore assez d'historique (4 semaines) pour comparer ta charge."} ${L.fail != null ? `${Math.round(L.fail * 100)} % de tes séries notées sont à l'échec sur 14 jours.` : "Note ton RIR (répétitions en réserve) pour suivre la fatigue."}</span></section>`;
  if(PXC.tab === "poids") body = `<section class="card"><h2>Tendance du poids</h2>${!Wt.ok ? `<p class="meta">${esc(Wt.msg)}</p>` : `
      <div class="pxvol"><span><b>Moyenne 7 jours</b>${fmt(Wt.a0)} kg</span><span><b>Rythme</b>${Wt.rate > 0 ? "+" : ""}${fmt(Wt.rate, 2)} kg/sem</span><span><b>Objectif</b>${fmt(GOAL)} kg${Wt.left != null ? " · reste " + fmt(Wt.left) + " kg" : ""}</span><span><b>Arrivée estimée</b>${Wt.eta ? "≈ " + Wt.eta + " semaines" : "–"}</span></div>
      <span class="notice ${Wt.cls === "ok" ? "ok" : ""}">${esc(Wt.verdict)}</span>
      ${Wt.tdee ? `<span class="meta">Dépense réelle estimée sur 14 jours : environ ${Wt.tdee.toLocaleString("fr-FR")} kcal par jour (apports moyens corrigés de la variation de poids, 7 700 kcal par kg : estimation).</span>` : `<span class="meta">Dépense réelle : il faut au moins 10 jours de repas notés sur 14 pour l'estimer.</span>`}
      ${Wt.prop ? `<div class="pxcprop"><b>Proposition : ${Wt.prop > 0 ? "+" : ""}${Wt.prop} kcal par jour</b><span class="meta">Soit ${T.kcalMin + Wt.prop}–${T.kcalMax + Wt.prop} kcal. À valider toi-même dans Profil → Réglages : l'appli ne change jamais tes cibles seule. Attends 2 semaines avant de juger l'effet.</span></div>` : ""}`}
      <span class="meta">Repères : perte de 0,5 à 1 % du poids par semaine pour préserver le muscle ; en prise de muscle, une prise lente limite le gras. Le poids varie de 1 à 2 kg d'un jour à l'autre (eau, sel, glucides) : seule la moyenne compte.</span></section>`;
  if(PXC.tab === "prog") body = `<section class="card"><h2>Progression (8 dernières semaines)</h2>${P.length ? `<div class="pxclist">${P.slice(0, 12).map(p => `<div class="pxci ${p.stall ? "warn" : p.gain > 0 ? "ok" : "info"}"><span class="pxcic">${p.stall ? "=" : p.gain > 0 ? "↑" : "↓"}</span><div><b>${esc(p.n)}</b> <span>${p.gain >= 0 ? "+" : ""}${fmt(p.gain, 1)} % · max estimé ${fmt(p.last, 0)} kg</span><span class="meta">${p.n_s} séances${p.stall ? " · stagne depuis 3 séances" : ""}</span></div></div>`).join("")}</div>` : `<p class="meta">Il faut au moins 3 séances avec le même exercice pour mesurer une progression.</p>`}
      <span class="meta">Max estimé par la formule d'Epley (charge × (1 + répétitions ÷ 30)) sur ta meilleure série de 15 répétitions ou moins : c'est une estimation.</span></section>`;
  return `${statusNotice()}<section class="card"><h2 class="ttl">Coach analyste</h2><span class="meta">Analyse automatique de tes données, par règles et repères scientifiques, sans IA. Les propositions de changement de cibles sont toujours à valider toi-même.</span></section>
    ${A.length ? `<section class="card"><h2>Priorités</h2><ol class="pxcact">${A.slice(0, 4).map(([, t, d]) => `<li><b>${esc(t)}</b><span class="meta">${esc(d)}</span></li>`).join("")}</ol></section>` : `<section class="card"><span class="notice ok">Rien d'urgent : continue comme ça.</span></section>`}
    ${tabs}${body}`;
}
function pxcHomeCard(){
  try{ const W = pxcWeek(), A = pxcActions(W, pxcProgress(), pxcLoad(), []);
    return `<section class="card hcard pxchome"><div class="row" style="justify-content:space-between;align-items:center"><span class="lbl">Coach · régularité de la semaine</span><b class="num">${W.score}/100</b></div>
      ${A.length ? A.slice(0, 2).map(([, t, d]) => `<div class="pxcmini"><b>${esc(t)}</b><span class="meta">${esc(d)}</span></div>`).join("") : `<span class="meta">Rien d'urgent cette semaine.</span>`}
      <button class="btn ghost wide" data-psub2="coachrb">Analyse complète</button></section>` }catch(e){ return "" }
}
/* intégration */
const _pxcViewProfil = viewProfil;
viewProfil = function(){ if(state.psub === "coachrb") return `<button class="back" data-psub="">‹ Profil</button>` + pxSafe(viewCoachRB);
  let h = _pxcViewProfil(); if(!state.psub) h = h.replace('<span class="lbl">Analyses</span><div class="pmenu">', `<span class="lbl">Analyses</span><div class="pmenu"><button class="prow" data-psub="coachrb"><img src="icons/i-chart.webp" alt=""><span><b>Coach analyste (sans IA)</b><span class="meta">Nutrition, entraînement, poids, progression, priorités</span></span><span class="chev">›</span></button>`); return h };
const _pxcAccueil = viewAccueil;
viewAccueil = function(){ const h = _pxcAccueil(); const c = pxcHomeCard(); const i = h.indexOf('<section class="card hcard"><div class="hrow"><div><span class="lbl">Poids'); return c ? (i >= 0 ? h.slice(0, i) + c + h.slice(i) : h + c) : h };
document.addEventListener("click", e => { const t = e.target.closest("[data-pxctab]"); if(!t) return; e.stopImmediatePropagation(); PXC.tab = t.dataset.pxctab; render() }, true);
window.__pxc = { pxcWeek, pxcProgress, pxcLoad, pxcActions, pxcWeight, pxcToday };
