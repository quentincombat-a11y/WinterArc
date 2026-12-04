/* ---------- NUTRITION : aliments par catégorie, plan de repas, liste de courses ---------- */
const PXN = { g1: "", g2: "", plan: null, diet: "omni", excl: "", meals: 4, msg: "", day: 0 };
/* catégories CIQUAL dans le panneau d'ajout de repas */
if(!FB_MODES.some(m => m[0] === "cat")) FB_MODES.splice(2, 0, ["cat", "Catégories"]);
function pxCatHTML(){
  if(!food.cq) return `<p class="meta">${food.err ? esc(food.err) : "Chargement de la base alimentaire…"}</p>`;
  const G = food.cq.grp || {}, foods = food.cq.foods;
  if(!PXN.g1){ const tops = Object.keys(G).filter(k => k.length === 2 && k !== "00" && G[k]);
    return `<div class="pxcats">${tops.map(k => `<button class="crow" data-pxng1="${k}"><b>${esc(G[k].charAt(0).toUpperCase() + G[k].slice(1))}</b><span class="meta">${foods.filter(f => String(f[2]).startsWith(k)).length} aliments</span></button>`).join("")}</div>` }
  const subs = Object.keys(G).filter(k => k.length === 4 && k.startsWith(PXN.g1) && G[k] && G[k] !== "-");
  const g = PXN.g2 || "", list = foods.filter(f => String(f[2]).startsWith(g || PXN.g1) && f[4] != null).sort((a, b) => a[1].localeCompare(b[1], "fr"));
  return `<button class="linkbtn" data-pxng1="">‹ Toutes les catégories</button><span class="lbl">${esc(G[PXN.g1])}</span>
    ${subs.length > 1 ? `<div class="chips">${subs.map(k => `<button class="chip ${PXN.g2 === k ? "on" : ""}" data-pxng2="${k}">${esc(G[k])}</button>`).join("")}</div>` : ""}
    <div class="fblist">${list.slice(0, 150).map(f => `<button class="fbrow" data-fbpick="c:${f[0]}"><span class="fn">${esc(f[1])}</span><span class="fm"><span class="meta num">${fmt(f[4], 0)} kcal · ${!isNaN(+(f[8] ?? f[9])) && (f[8] ?? f[9]) != null ? fmt(+(f[8] ?? f[9]), 1) : "?"} g prot. /100 g</span></span></button>`).join("")}</div>
    ${list.length > 150 ? `<span class="meta">${list.length - 150} autres aliments : affine avec une sous-catégorie ou la recherche.</span>` : ""}`;
}
const _pxFbPanel = fbPanelHTML;
fbPanelHTML = function(quickHTML, aiHTML){
  if(fb.mode !== "cat" || fb.create || fb.sel) return _pxFbPanel(quickHTML, aiHTML);
  fb.mode = "mes"; let h; try{ h = _pxFbPanel(quickHTML, aiHTML) } finally { fb.mode = "cat" }
  const mine = fbMineHTML(); const i = h.indexOf(mine); if(i >= 0) h = h.slice(0, i) + pxCatHTML() + h.slice(i + mine.length);
  return h.replace(/class="on" data-fbmode="mes" role="tab" aria-selected="true"/, 'class="" data-fbmode="mes" role="tab" aria-selected="false"').replace(/class="" data-fbmode="cat" role="tab" aria-selected="false"/, 'class="on" data-fbmode="cat" role="tab" aria-selected="true"');
};
/* ---- bibliothèque de repas (codes CIQUAL, grammes pour une portion de base) ---- */
const PX_TAG = { meat: [36018, 6251, 36308, 28203], pork: [28203], fish: [26230, 26025, 26039, 10007, 26136], egg: [22000, 22010], dairy: [19041, 19644, 19646, 19860, 19593, 12118, 16400], gluten: [32140, 32004, 7110, 9811, 7815, 9691], honey: [31008] };
const PX_MEALS = [
  ["b", "Porridge banane amandes", [[32140, 60], [19041, 250], [13005, 100], [15000, 15]]],
  ["b", "Fromage blanc, muesli et fraises", [[19644, 250], [32004, 40], [13014, 120], [31008, 10]]],
  ["b", "Tartines œuf dur et avocat", [[7110, 80], [22010, 110], [13004, 50], [20276, 80]]],
  ["b", "Porridge au soja et beurre de cacahuète", [[18900, 250], [32140, 60], [15202, 20], [13005, 100]]],
  ["b", "Yaourt grec, kiwi, noix et flocons", [[19860, 150], [13021, 100], [15005, 15], [32140, 30]]],
  ["b", "Fromage blanc, myrtilles et galettes de riz", [[19646, 200], [13028, 100], [7352, 30], [15000, 15]]],
  ["m", "Poulet, riz et brocoli", [[36018, 150], [9104, 200], [20304, 200], [17270, 10]]],
  ["m", "Saumon, patate douce et haricots verts", [[26230, 130], [4102, 250], [20030, 200], [17270, 5]]],
  ["m", "Pâtes bolognaise maison", [[6251, 125], [9811, 220], [11107, 120], [12118, 15], [25604, 50]]],
  ["m", "Dinde, quinoa et légumes", [[36308, 150], [9341, 200], [20021, 200], [20087, 80], [17270, 10]]],
  ["m", "Cabillaud, pommes de terre et épinards", [[26025, 180], [4003, 300], [20027, 200], [16400, 10]]],
  ["m", "Dahl de lentilles et riz complet", [[20587, 250], [9103, 150], [20276, 100], [20035, 50], [17270, 10]]],
  ["m", "Chili sin carne", [[20503, 200], [9104, 200], [20066, 60], [20087, 80], [11107, 100], [17270, 5]]],
  ["m", "Tofu sauté, riz complet et légumes", [[20904, 200], [9103, 180], [20304, 150], [20087, 80], [17270, 10]]],
  ["m", "Omelette, pommes de terre et salade", [[22000, 180], [4026, 250], [25604, 60], [20276, 100], [17270, 10]]],
  ["m", "Salade de pâtes au thon", [[26039, 120], [9811, 200], [20172, 100], [20019, 100], [20066, 50], [17270, 10]]],
  ["m", "Wraps au poulet", [[7815, 120], [36018, 120], [25604, 40], [20276, 80], [19646, 60]]],
  ["m", "Filet mignon, purée et haricots verts", [[28203, 150], [4003, 250], [20030, 200], [16400, 10]]],
  ["m", "Pois chiches, boulgour et houmous", [[20507, 200], [9691, 180], [20019, 100], [20276, 100], [25621, 40], [17270, 5]]],
  ["m", "Crevettes, riz et petits pois", [[10007, 150], [9104, 200], [20037, 100], [20087, 80], [17270, 10]]],
  ["m", "Sardines, pain complet et salade", [[26136, 120], [7110, 80], [25604, 60], [20276, 100], [17270, 5]]],
  ["m", "Tempeh, quinoa et courgettes", [[20917, 150], [9341, 200], [20021, 200], [17270, 10]]],
  ["s", "Fromage blanc et banane", [[19644, 200], [13005, 100]]],
  ["s", "Pomme et amandes", [[13039, 150], [15000, 25]]],
  ["s", "Yaourt, noix et miel", [[19593, 125], [15005, 15], [31008, 10]]],
  ["s", "Houmous et carottes", [[25621, 50], [20009, 150], [7110, 30]]],
  ["s", "Tartine beurre de cacahuète et banane", [[7110, 60], [15202, 20], [13005, 100]]],
  ["s", "Œufs durs et clémentines", [[22010, 110], [13024, 150]]]];
const PX_DIETS = { omni: ["Omnivore", []], sanspork: ["Sans porc", ["pork"]], pesce: ["Pescétarien", ["meat"]], vege: ["Végétarien", ["meat", "fish"]], vegan: ["Végan", ["meat", "fish", "egg", "dairy", "honey"]], sanslac: ["Sans lactose", ["dairy"]], sansglu: ["Sans gluten", ["gluten"]] };
function pxRow100(code){ const r = food.cqMap && food.cqMap.get(code); if(!r) return null; const n = i => { const v = r[i]; return v == null || v === "" || isNaN(+v) ? 0 : +v };
  return { n: r[1], kcal: n(4), prot: n(8) || n(9), gl: n(10), li: n(11), grp: String(r[2]) } }
function pxMealOK(m, excl, words){ const bad = new Set(excl.flatMap(t => PX_TAG[t] || [])); if(m[2].some(([c]) => bad.has(c))) return false;
  if(words.length){ const txt = PX_NORM(m[1] + " " + m[2].map(([c]) => (pxRow100(c) || {}).n || "").join(" ")); if(words.some(w => txt.includes(w))) return false } return true }
function pxMealCalc(items){ return items.reduce((a, [c, g]) => { const r = pxRow100(c); if(r){ a.kcal += r.kcal * g / 100; a.prot += r.prot * g / 100; a.gl += r.gl * g / 100; a.li += r.li * g / 100 } return a }, { kcal: 0, prot: 0, gl: 0, li: 0 }) }
function pxGenNutri(){
  const target = (T.kcalMin + T.kcalMax) / 2, protT = T.prot, excl = PX_DIETS[PXN.diet][1], words = PX_NORM(PXN.excl).split(/[,;\n]+/).map(s => s.trim()).filter(s => s.length > 2);
  const pool = t => PX_MEALS.filter(m => m[0] === t && pxMealOK(m, excl, words));
  const dens = m => { const c = pxMealCalc(m[2]); return c.kcal ? c.prot / c.kcal : 0 };
  const rich = (arr, keep) => arr.slice().sort((a, b) => dens(b) - dens(a)).slice(0, Math.max(keep, Math.ceil(arr.length * .6)));
  const hiP = protT / target > .055;
  const B = hiP ? rich(pool("b"), 3) : pool("b"), M = hiP ? rich(pool("m"), 4) : pool("m"), S = hiP ? rich(pool("s"), 3) : pool("s");
  if(!B.length || M.length < 2 || (PXN.meals === 4 && !S.length)) return { err: "Pas assez de repas compatibles avec ces exclusions : retire une exclusion ou choisis un autre régime." };
  const share = PXN.meals === 4 ? { b: .25, l: .35, s: .1, d: .3 } : { b: .3, l: .4, d: .3 };
  let seed = Date.now() % 997; const pick = (arr, i, avoid) => { let k = (i * 7 + seed) % arr.length; for(let t = 0; t < arr.length && avoid && avoid.includes(arr[k]); t++) k = (k + 1) % arr.length; return arr[k] };
  const scale = (m, kc) => { const base = pxMealCalc(m[2]).kcal || 1; const f = Math.max(.6, Math.min(1.8, kc / base)); return m[2].map(([c, g]) => [c, Math.max(5, Math.round(g * f / 5) * 5)]) };
  const days = []; const used = [];
  for(let i = 0; i < 7; i++){
    const l = pick(M, i * 2, used.slice(-3)); used.push(l); const d = pick(M, i * 2 + 1, used.slice(-3).concat([l])); used.push(d);
    const meals = [["Petit-déjeuner", pick(B, i), share.b], ["Déjeuner", l, share.l]].concat(PXN.meals === 4 ? [["Collation", pick(S, i), share.s]] : []).concat([["Dîner", d, share.d]]);
    const out = meals.map(([lab, m, sh]) => { const items = scale(m, target * sh); return { lab, n: m[1], items, c: pxMealCalc(items) } });
    const tot = out.reduce((a, m) => ({ kcal: a.kcal + m.c.kcal, prot: a.prot + m.c.prot, gl: a.gl + m.c.gl, li: a.li + m.c.li }), { kcal: 0, prot: 0, gl: 0, li: 0 });
    days.push({ meals: out, tot });
  }
  return { days, target, protT, diet: PXN.diet, made: Date.now() };
}
function viewNutriPlan(){
  if(!food.cq && !food.loading && !food.err) loadCiqual();
  const P = PXN.plan;
  const form = `<section class="card"><h2>Plan de repas</h2><span class="meta">7 jours de menus simples calculés pour tes cibles : ${T.kcalMin}–${T.kcalMax} kcal et ${T.prot} g de protéines par jour (estimations modifiables dans Profil → Réglages). Valeurs nutritionnelles : table CIQUAL de l'Anses.</span>
    <div class="field"><label>Régime</label><div class="chips">${Object.entries(PX_DIETS).map(([k, [l]]) => `<button class="chip ${PXN.diet === k ? "on" : ""}" data-pxndiet="${k}">${l}</button>`).join("")}</div></div>
    <div class="field"><label>Repas par jour</label><div class="chips">${[3, 4].map(n => `<button class="chip ${PXN.meals === n ? "on" : ""}" data-pxnmeals="${n}">${n} repas${n === 4 ? " (avec collation)" : ""}</button>`).join("")}</div></div>
    <div class="field"><label for="px-nexcl">Aliments à éviter (séparés par des virgules)</label><input type="text" id="px-nexcl" value="${pxEsc(PXN.excl)}" placeholder="ex. saumon, champignons"></div>
    ${PXN.msg ? `<span class="notice">${esc(PXN.msg)}</span>` : ""}
    <button class="btn wodgo" data-pxngen="1" ${food.cq ? "" : "disabled"}>${food.cq ? (P ? "Générer un nouveau plan" : "Générer mon plan") : "Chargement de la base…"}</button>
    <span class="meta">Ce n'est pas un avis médical. En cas de pathologie, de grossesse ou de trouble alimentaire, demande l'avis d'un professionnel de santé.</span></section>`;
  if(!P) return statusNotice() + form;
  const d = P.days[PXN.day], low = d.tot.prot < P.protT * .9;
  return `${statusNotice()}<section class="card"><div class="chips pxdaysel">${P.days.map((x, i) => `<button class="chip ${PXN.day === i ? "on" : ""}" data-pxnday="${i}">Jour ${i + 1}</button>`).join("")}</div>
    <div class="pxntot"><b>${Math.round(d.tot.kcal)} kcal</b><span>${Math.round(d.tot.prot)} g prot.</span><span>${Math.round(d.tot.gl)} g gluc.</span><span>${Math.round(d.tot.li)} g lip.</span></div>
    ${low ? `<span class="notice">Protéines un peu sous ta cible ce jour-là : ajoute un laitage, des œufs ou une portion de légumineuses.</span>` : ""}
    ${d.meals.map((m, mi) => `<div class="pxmeal"><div class="row" style="justify-content:space-between"><b>${esc(m.lab)} · ${esc(m.n)}</b><span class="meta num">${Math.round(m.c.kcal)} kcal · ${Math.round(m.c.prot)} g</span></div>
      <span class="meta">${m.items.map(([c, g]) => `${g} g ${esc(((pxRow100(c) || {}).n || "").split(",")[0].toLowerCase())}`).join(" · ")}</span>
      <button class="linkbtn" data-pxnadd="${PXN.day}|${mi}">Ajouter ce repas à aujourd'hui</button></div>`).join("")}
    <span class="meta">Portions ajustées pour approcher ta cible (estimation : la cuisson et les marques changent les valeurs).</span></section>
  <section class="card"><details><summary><b>Liste de courses pour la semaine</b></summary>${pxShopHTML(P)}</details></section>${form}`;
}
function pxShopHTML(P){
  const tot = {}; P.days.forEach(d => d.meals.forEach(m => m.items.forEach(([c, g]) => tot[c] = (tot[c] || 0) + g)));
  const G = (food.cq && food.cq.grp) || {}, by = {};
  Object.entries(tot).forEach(([c, g]) => { const r = pxRow100(+c); if(!r) return; const k = r.grp.slice(0, 2); (by[k] = by[k] || []).push([r.n, g]) });
  return Object.entries(by).sort().map(([k, list]) => `<span class="lbl">${esc(G[k] || "Autres")}</span><ul class="pxshop">${list.sort((a, b) => a[0].localeCompare(b[0], "fr")).map(([n, g]) => `<li><span>${esc(n)}</span><span class="num">${g >= 1000 ? fmt(g / 1000, 1) + " kg" : Math.round(g) + " g"}</span></li>`).join("")}</ul>`).join("")
    + `<span class="meta">Quantités cuites pour les féculents et légumineuses : compte environ un tiers du poids en sec pour les pâtes, le riz et les lentilles.</span>`;
}
function pxNutriAdd(di, mi){
  const m = PXN.plan && PXN.plan.days[di] && PXN.plan.days[di].meals[mi]; if(!m) return;
  m.items.forEach(([c, g]) => { const f = getFood("c:" + c); if(f) fb.cart.push(itemFromFood(f, g)) });
  fb.label = m.lab; fb.open = true; fb.mode = "base"; state.sel = todayKey(); state.tab = "jour"; render();
  setTimeout(() => { const el = document.querySelector(".fbcart"); if(el) el.scrollIntoView({ block: "center", behavior: "smooth" }) }, 60);
}
