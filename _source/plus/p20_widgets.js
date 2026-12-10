/* =====================================================================
   3D2Y — ACCUEIL EN WIDGETS PERSONNALISABLES (décembre 2026)
   Couche d'affichage : les widgets lisent et écrivent les vraies données
   (journées, séances, mesures) par les fonctions existantes.
   Disposition enregistrée dans prefs/home (synchronisée avec le reste).
   Retirer un widget ne supprime jamais de donnée.
   ===================================================================== */
const W3 = { edit: false, work: null, lib: false, libCat: "quotidien", libSz: {}, cfg: "", menu: "", arm: "", wIn: "", legacy: { coach: [], plan: [], sess: "" }, supp: 0, msg: "" };
const W3_ = {};
/* sauvegarde intégrale unique avant l'arrivée des widgets */
(function(){ const R = "avant accueil en widgets (décembre 2026)"; let n = 0;
  const t = setInterval(() => { n++; if (n > 180) { clearInterval(t); return }
    if (state.status !== "ready" || !state.loaded || !state.loaded.backups) return; clearInterval(t);
    if (Object.values(state.backups || {}).some(b => b && b.reason === R)) return;
    if (!Object.keys(state.days || {}).length && !Object.keys(state.sessions || {}).length) return;
    makeBackup(R) }, 1000) })();
/* point d'extension : un module futur appelle w3Register("id", { n, sizes, r(sz, o, it), ... }) et w3Lib({ c, t, n }) */
function w3Register(t, d){ W3_[t] = Object.assign({ sizes: ["M"], opts: {}, go: "" }, d) }
const W3_LIB = [];
function w3Lib(e){ W3_LIB.push(e) }
window.w3Register = w3Register; window.w3Lib = w3Lib;
const W3_CATS = [["quotidien", "Quotidien"], ["nutrition", "Nutrition"], ["corps", "Corps"], ["sport", "Sport"], ["habitudes", "Habitudes"], ["stats", "Statistiques"], ["autres", "Autres"]];
const W3_SZ = ["S", "M", "L", "XL"], W3_SZN = { S: "Petit", M: "Moyen", L: "Grand", XL: "Très grand" };
const W3_PER = { l: "Période", v: [["7", "7 j"], ["30", "30 j"], ["90", "3 mois"], ["365", "1 an"]], d: "30" };

/* ---------- grille : colonnes selon la largeur disponible ---------- */
function w3Cols(){ const w = window.innerWidth || 390, a = Math.min(w - (w >= 900 ? 232 : 0) - 32, 1148); return a >= 960 ? 6 : a >= 620 ? 4 : 2 }
function w3Span(sz, c){ c = c || w3Cols(); return sz === "S" ? 1 : sz === "M" ? 2 : sz === "L" ? (c === 6 ? 3 : 2) : c }
function w3Eff(D, s){ let L = D.sizes.slice(); if (w3Cols() < 4 && L.length > 1) L = L.filter(x => x !== "XL"); if (L.includes(s)) return s;
  const i = W3_SZ.indexOf(s); let best = L[0], bd = 9; L.forEach(x => { const d = Math.abs(W3_SZ.indexOf(x) - i); if (d < bd || (d === bd && W3_SZ.indexOf(x) < i)) { bd = d; best = x } }); return best }
function w3Opt(D, it){ const o = {}; Object.entries(D.opts || {}).forEach(([k, v]) => o[k] = v.d); return Object.assign(o, it.o || {}) }
function w3Id(){ return "w" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }
const w3Clone = x => JSON.parse(JSON.stringify(x));

/* ---------- disposition ---------- */
function w3Default(){ return [["rings", "L"], ["water", "M"], ["activity", "M"], ["nutrition", "L"], ["session", "M"], ["plan", "M"], ["weight", "M"], ["coach", "M"]].map(([t, s], i) => ({ id: "d" + i, t, s, o: {} })) }
function w3Saved(){ const h = state.prefs && state.prefs.home; return h && Array.isArray(h.items) ? h : null }
function w3Items(){ return W3.edit && W3.work ? W3.work : ((w3Saved() || {}).items || w3Default()) }
async function w3Save(items, why){
  const cur = w3Saved(), before = cur ? cur.items : w3Default();
  if (JSON.stringify(before) === JSON.stringify(items)) return;
  rfSafe(() => logChange("Accueil : " + (why || "disposition modifiée"), before.length + " widgets", items.length + " widgets", "manuel"));
  await putDoc("prefs", "home", { v: 1, items: w3Clone(items), prev: w3Clone(before), updated: Date.now() });
}
async function w3Mut(fn, why){ if (W3.edit) { fn(W3.work); render(); return } const L = w3Clone(w3Items()); fn(L); await w3Save(L, why); render() }

/* ---------- petits éléments graphiques ---------- */
const w3T = (t, right) => `<div class="w3-h"><span class="w3-t">${t}</span>${right || ""}</div>`;
const w3Big = (v, u, col) => `<div class="w3-big num"${col ? ` style="color:${col}"` : ""}>${v}${u ? `<small> ${u}</small>` : ""}</div>`;
const w3Bar = (p, col) => `<div class="w3-bar"><i style="width:${Math.max(0, Math.min(100, p || 0)).toFixed(1)}%;background:${col || "var(--accent)"}"></i></div>`;
function w3Ring(p, col, txt, sub){ const r = 34, L = 2 * Math.PI * r, pc = Math.min(1, Math.max(0, p || 0));
  return `<svg viewBox="0 0 84 84" class="w3-ring" aria-hidden="true"><circle cx="42" cy="42" r="${r}" class="trk" style="stroke:${col}"/><circle cx="42" cy="42" r="${r}" class="val" style="stroke:${col};stroke-dasharray:${L.toFixed(1)};stroke-dashoffset:${(L * (1 - pc)).toFixed(1)}" transform="rotate(-90 42 42)"/><text x="42" y="${sub ? 42 : 47}" text-anchor="middle" class="w3-rv">${txt}</text>${sub ? `<text x="42" y="56" text-anchor="middle" class="w3-ru">${sub}</text>` : ""}</svg>` }
function w3Spark(vals, col){ const P = vals.map((v, i) => [i, v]).filter(x => x[1] != null); if (P.length < 2) return "";
  const mn = Math.min(...P.map(x => x[1])), mx = Math.max(...P.map(x => x[1])), W = 100, H = 30, n = vals.length - 1 || 1, y = v => mx === mn ? H / 2 : H - 3 - (v - mn) / (mx - mn) * (H - 6);
  return `<svg class="w3-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${P.map(([i, v]) => (i / n * W).toFixed(1) + "," + y(v).toFixed(1)).join(" ")}" fill="none" stroke="${col || "var(--accent)"}" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>` }
function w3Dots(vals, col){ return `<div class="w3-dots">${vals.map(([l, v]) => `<span class="${v === true ? "ok" : v === false ? "ko" : ""}" title="${esc(l)}"${v === true && col ? ` style="background:${col}"` : ""}><b>${esc(l)}</b></span>`).join("")}</div>` }
const w3Kpi = L => `<div class="w3-kpis">${L.map(([l, v, col, sub]) => `<div><span class="lbl">${l}</span><b class="num"${col ? ` style="color:${col}"` : ""}>${v}</b>${sub ? `<span class="meta">${sub}</span>` : ""}</div>`).join("")}</div>`;
const w3Chart = (pts, o) => rfChart(pts, Object.assign({ h: 84 }, o));

/* ---------- données ---------- */
const w3Sel = () => state.sel;
function w3Week(k){ k = k || state.sel; const m = addDays(k, -((parseKey(k).getDay() + 6) % 7)); return [...Array(7)].map((_, i) => addDays(m, i)) }
function w3Eat(k){ return rfSafe(() => energy(k).eaten, null) }
function w3Mac(k){ const ms = day(k).meals || []; let g = 0, l = 0, hg = 0, hl = 0; ms.forEach(m => { if (num(m.gl) != null) { g += num(m.gl); hg = 1 } if (num(m.li) != null) { l += num(m.li); hl = 1 } }); return { prot: num(day(k).prot), gl: hg ? g : null, li: hl ? l : null } }
function w3W(k){ k = k || state.sel; const keys = Object.keys(state.days).filter(x => x <= k && num(state.days[x].weight) != null).sort(), lk = keys[keys.length - 1];
  const w = lk ? num(state.days[lk].weight) : null, a7 = lk ? rollingAvg(lk) : null, a7p = lk ? rollingAvg(addDays(lk, -7)) : null;
  return { k: lk, w, a7, ev: a7 != null && a7p != null ? a7 - a7p : null } }
function w3Act(k){ const d = day(k), E = rfSafe(() => energy(k), {}); let min = 0, dist = 0;
  rfSafe(() => actsOf(k), []).forEach(a => { const g = rfSafe(() => cdef(a).g, ""); if (["run", "walk", "bike"].includes(g) && num(a.dist)) dist += num(a.dist); if (a.dur) min += a.dur / 60 });
  (d.acts || []).forEach(a => min += num(a.min) || 0);
  const s = sess(k); if (s && s.done && s.type) min += rfSafe(() => sessionMinutes(k, s.type), 0) || 0;
  return { min, dist, kcal: (E.sport || 0) + (E.stepsIn != null ? E.neat || 0 : 0) } }
function w3Vol(k){ const s = sess(k); if (!s || !s.done) return null; let v = 0; Object.values(s.ex || {}).forEach(c => (c && c.sets || []).forEach(x => v += (num(x.kg) || 0) * (num(x.r) || 0))); return v || null }
function w3Done(k){ const s = sess(k); return !!(s && s.done) }
function w3Goals(k){ const d = day(k), E = w3Eat(k), h = rfHydra(k), pt = plannedType(k);
  return [["Calories", E == null ? null : E >= T.kcalMin && E <= T.kcalMax], ["Protéines", num(d.prot) == null ? null : num(d.prot) >= T.prot], ["Pas", num(d.steps) == null ? null : num(d.steps) >= T.steps], ["Eau", h ? h >= glassTarget(k) * 250 : null], ["Séance", w3Done(k) ? true : pt && k < todayKey() ? false : null]] }
function w3Exs(){ const c = {}; Object.keys(state.sessions || {}).forEach(k => { const s = state.sessions[k]; if (!s || !s.ex) return; Object.entries(s.ex).forEach(([id, e]) => { if (!e || e.skip || e.wod) return; if ((e.sets || []).some(x => num(x.kg) > 0)) { const i = e.alt || id; c[i] = (c[i] || 0) + 1 } }) });
  return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([id]) => [id, rfSafe(() => exInfo(id).n, id)]) }
const w3F = (v, d) => v == null ? "–" : fmt(v, d == null ? 0 : d);
const w3N = v => v == null ? "–" : Math.round(v).toLocaleString("fr-FR");

/* =====================================================================
   CATALOGUE
   ===================================================================== */
/* --- Quotidien --- */
w3Register("rings", { n: "Daily Rings", sizes: ["S", "M", "L", "XL"], go: "jour", single: true,
  r(sz){ const R = rfRingData(state.sel);
    if (sz === "L") return rfRingsHTML();
    if (sz === "XL") { const h = rfRingsHTML(), E = rfSafe(() => energy(state.sel), {}), a = w3Act(state.sel);
      return h.replace(/<\/section>\s*$/, () => `<div class="w3-xlrow">${w3Kpi([["Dépense estimée", E.total ? "≈ " + w3N(E.total) + " kcal" : "–"], ["Activité", a.min ? Math.round(a.min) + " min" : "–", "var(--c-act)"], ["Séance", w3Done(state.sel) ? "Faite ✓" : plannedType(state.sel) ? "Prévue" : "Repos"], ["Poids", w3W().w != null ? fmt(w3W().w) + " kg" : "–"]])}</div></section>`) }
    const C = 84, cx = 42, rs = [38, 30, 22, 14], sw = sz === "S" ? 6.5 : 6;
    const svg = `<svg viewBox="0 0 ${C} ${C}" class="w3-rings" aria-label="Anneaux du jour">${R.map((r, i) => { const rad = rs[i], L = 2 * Math.PI * rad, p = r.v != null && r.goal ? Math.min(1, r.v / r.goal) : 0; return `<circle cx="${cx}" cy="${cx}" r="${rad}" class="trk" style="stroke:${RF_COL[r.id]}" stroke-width="${sw}"/><circle cx="${cx}" cy="${cx}" r="${rad}" class="val" style="stroke:${RF_COL[r.id]};stroke-dasharray:${L.toFixed(1)};stroke-dashoffset:${(L * (1 - p)).toFixed(1)}" stroke-width="${sw}" transform="rotate(-90 ${cx} ${cx})"/>` }).join("")}</svg>`;
    if (sz === "S") return `<div class="w3-rs" data-w3go2="jour">${svg}</div>`;
    return `${w3T("Anneaux du jour")}<div class="w3-rm">${svg}<div class="w3-rl">${R.map(r => { const p = r.v != null && r.goal ? Math.round(r.v / r.goal * 100) : null; return `<div><i style="background:${RF_COL[r.id]}"></i><span>${r.n}</span><b class="num">${p != null ? p + " %" : "non saisi"}</b></div>` }).join("")}</div></div>` } });
w3Register("kcal", { n: "Calories", sizes: ["S", "M", "L"], go: "jour",
  opts: { main: { l: "Valeur principale", v: [["eaten", "Consommées"], ["left", "Restantes"]], d: "eaten" }, goal: { l: "Comparer à l'objectif", v: [["on", "Oui"], ["off", "Non"]], d: "on" } },
  r(sz, o){ const k = state.sel, e = w3Eat(k), left = e != null ? T.kcalMax - e : null, main = o.main === "left";
    const val = main ? (left != null ? w3N(Math.abs(left)) : "–") : w3N(e), sub = main ? (left != null && left < 0 ? "en trop" : "restantes") : "kcal", p = e != null ? e / T.kcalMax : 0;
    const ring = w3Ring(o.goal === "off" ? (e != null ? 1 : 0) : p, "var(--c-kcal)", val, sub);
    if (sz === "S") return `${w3T(main ? "Calories restantes" : "Calories")}<div class="w3-center">${ring}</div>`;
    const E = rfSafe(() => energy(k), {});
    const info = `<div class="w3-side">${o.goal !== "off" ? `<span class="meta">Cible ${T.kcalMin.toLocaleString("fr-FR")}–${T.kcalMax.toLocaleString("fr-FR")} kcal</span>` : ""}<span class="meta">${main ? "Consommées " + w3N(e) + " kcal" : left != null ? (left >= 0 ? "Reste " + w3N(left) + " kcal" : w3N(-left) + " kcal au-dessus") : "Aucun repas saisi"}</span>${E.total ? `<span class="meta">Dépense estimée ≈ ${w3N(E.total)} kcal</span>` : ""}<button class="btn ghost sm" data-quickmeal="1">+ Repas</button></div>`;
    const head = `${w3T(main ? "Calories restantes" : "Calories consommées")}<div class="w3-rowc">${ring}${info}</div>`;
    return sz === "L" ? head + w3Chart(w3Days7().map(x => ({ k: x, v: w3Eat(x) })), { type: "bar", zero: true, unit: "kcal", goal: o.goal === "off" ? null : T.kcalMax, color: "var(--c-kcal)" }) : head } });
function w3Days7(){ return rfDays(7, state.sel) }
const W3_MAC = { prot: ["Protéines", "var(--c-prot)", () => T.prot], gl: ["Glucides", "var(--c-carb)", () => null], li: ["Lipides", "var(--c-fat)", () => null] };
w3Register("macro", { n: "Macronutriment", sizes: ["S", "M", "L"], go: "jour",
  opts: { m: { l: "Nutriment", v: [["prot", "Protéines"], ["gl", "Glucides"], ["li", "Lipides"]], d: "prot" } },
  r(sz, o){ const [n, col, gf] = W3_MAC[o.m] || W3_MAC.prot, g = gf(), v = w3Mac(state.sel)[o.m] ?? null, e = w3Eat(state.sel), kc = v != null ? v * (o.m === "li" ? 9 : 4) : null;
    const sub = g ? (v != null ? Math.round(v / g * 100) + " % de " + g + " g" : "objectif " + g + " g") : (kc && e ? Math.round(kc / e * 100) + " % des calories" : (v == null ? "non renseigné" : ""));
    if (sz === "S") return `${w3T(n)}${w3Big(w3F(v), "g", col)}${g ? w3Bar(v / g * 100, col) : ""}<span class="meta">${sub}</span>`;
    const head = `${w3T(n)}<div class="w3-rowc">${w3Ring(g ? (v || 0) / g : (v != null ? 1 : 0), col, w3F(v), "g")}<div class="w3-side"><span class="meta">${sub}</span>${g && v != null ? `<span class="meta">${v >= g ? "Objectif atteint" : "Reste " + w3F(g - v) + " g"}</span>` : ""}${o.m !== "prot" ? `<span class="meta">Selon les repas où la valeur est renseignée.</span>` : ""}</div></div>`;
    return sz === "L" ? head + w3Chart(w3Days7().map(x => ({ k: x, v: w3Mac(x)[o.m] ?? null })), { type: "bar", zero: true, unit: "g", goal: g, color: col }) : head } });
w3Register("water", { n: "Hydratation", sizes: ["S", "M", "L"], go: "eau", single: true,
  r(sz){ const k = state.sel, d = day(k), g = num(d.glasses) || 0, gt = glassTarget(k), s = rfSafe(() => pxdDay(k), { hydra: g * 250, caf: 0 });
    if (sz === "S") return `${w3T("Eau")}${w3Big(g, "/ " + gt, "var(--c-h2o)")}${w3Bar(g / gt * 100, "var(--c-h2o)")}<div class="w3-foot"><span class="meta">${fmt(s.hydra / 1000, 1)} L</span><button class="btn ghost sm" data-step="glasses" data-d="1" aria-label="Ajouter un verre d'eau">+1</button></div>`;
    const h = rfHomeWaterHTML(); return sz === "L" ? h.replace(/<\/section>\s*$/, () => `<span class="lbl">7 derniers jours</span>${w3Chart(w3Days7().map(x => { const v = rfHydra(x); return { k: x, v: v ? v / 1000 : null } }), { type: "bar", zero: true, unit: "L", goal: gt * .25, color: "var(--c-h2o)" })}</section>`) : h } });
w3Register("steps", { n: "Nombre de pas", sizes: ["S", "M", "L"], go: "activite",
  r(sz, o, it){ const st = num(day(state.sel).steps), p = st != null ? st / T.steps * 100 : 0;
    const top = `${w3T("Pas")}${w3Big(st != null ? w3N(st) : "–", "", "var(--c-act)")}${w3Bar(p, "var(--c-act)")}<span class="meta">Objectif ${w3N(T.steps)}${st != null ? " · " + Math.round(p) + " %" : ""}</span>`;
    if (sz === "S") return top;
    const inp = `<div class="rf-steprow"><input id="w3st-${it.id}" type="number" inputmode="numeric" min="0" step="100" placeholder="Saisir les pas" value="${st != null ? st : ""}" aria-label="Nombre de pas"><button class="btn ghost" data-w3steps="${it.id}">OK</button></div>`;
    return top + inp + (sz === "L" ? w3Chart(w3Days7().map(x => ({ k: x, v: num(day(x).steps) })), { type: "bar", zero: true, unit: "pas", goal: T.steps, color: "var(--c-act)" }) : "") } });
w3Register("actkcal", { n: "Calories actives", sizes: ["S", "M"], go: "activite",
  r(sz){ const a = w3Act(state.sel); return `${w3T("Calories actives")}${w3Big(a.kcal ? "≈ " + w3N(a.kcal) : "–", "kcal", "var(--c-act)")}<span class="meta">Estimation (pas et activités, MET)</span>${sz === "M" ? w3Spark(w3Days7().map(x => w3Act(x).kcal || null), "var(--c-act)") : ""}` } });
w3Register("actdur", { n: "Durée d'activité", sizes: ["S", "M"], go: "activite",
  r(sz){ const a = w3Act(state.sel); return `${w3T("Durée d'activité")}${w3Big(a.min ? Math.round(a.min) : "–", "min", "var(--c-act)")}${a.dist ? `<span class="meta">${fmt(a.dist, 1)} km parcourus</span>` : `<span class="meta">Séances et activités saisies</span>`}${sz === "M" ? w3Spark(w3Days7().map(x => w3Act(x).min || null), "var(--c-act)") : ""}` } });
w3Register("activity", { n: "Résumé d'activité", sizes: ["M", "L"], go: "activite", single: true,
  r(sz){ const h = rfActivityHTML(); return sz === "L" ? h.replace(/<\/section>\s*$/, () => `${w3Chart(w3Days7().map(x => ({ k: x, v: num(day(x).steps) })), { type: "bar", zero: true, unit: "pas", goal: T.steps, color: "var(--c-act)" })}</section>`) : h } });
w3Register("daysum", { n: "Résumé de la journée", sizes: ["M", "L", "XL"], go: "jour",
  r(sz){ const k = state.sel, d = day(k), e = w3Eat(k), h = rfHydra(k), W = w3W(k), s = sess(k), pt = plannedType(k);
    const L = [["Calories", w3N(e), "var(--c-kcal)", "/ " + w3N(T.kcalMax)], ["Protéines", w3F(num(d.prot)) + " g", "var(--c-prot)", "/ " + T.prot + " g"], ["Pas", w3N(num(d.steps)), "var(--c-act)", "/ " + w3N(T.steps)], ["Eau", h ? fmt(h / 1000, 1) + " L" : "–", "var(--c-h2o)", "/ " + fmt(glassTarget(k) * .25, 1) + " L"], ["Séance", s && s.done ? "Faite ✓" : pt ? "Prévue" : "Repos", "", pt && PROGRAM[pt] ? esc(PROGRAM[pt].name) : ""], ["Poids", W.w != null ? fmt(W.w) + " kg" : "–", "", W.k ? rfFmtDate(W.k) : ""]];
    const base = `${w3T("Ma journée", `<span class="meta">${k === todayKey() ? "aujourd'hui" : rfFmtDate(k)}</span>`)}${w3Kpi(sz === "M" ? L.slice(0, 4) : L)}`;
    if (sz !== "XL") return base;
    return base + `<div class="w3-two"><div><span class="lbl">Calories · 7 j</span>${w3Chart(w3Days7().map(x => ({ k: x, v: w3Eat(x) })), { type: "bar", zero: true, unit: "kcal", goal: T.kcalMax, color: "var(--c-kcal)" })}</div><div><span class="lbl">Pas · 7 j</span>${w3Chart(w3Days7().map(x => ({ k: x, v: num(day(x).steps) })), { type: "bar", zero: true, unit: "pas", goal: T.steps, color: "var(--c-act)" })}</div></div>` } });
/* --- Nutrition --- */
w3Register("nutrition", { n: "Résumé nutritionnel", sizes: ["M", "L", "XL"], go: "jour", single: true,
  r(sz){ const k = state.sel, d = day(k), e = w3Eat(k), pr = num(d.prot);
    const meters = `${rfSafe(() => meterHTML("Calories", e, T.kcalMin, T.kcalMax, " kcal", { cap: T.kcalMax * 1.03, lowOk: .93 }))}${rfSafe(() => meterHTML("Protéines", pr, T.prot, T.prot, " g"))}`;
    if (sz === "M") return `${w3T("Nutrition", `<span class="meta">${e != null ? (T.kcalMax - e >= 0 ? "reste " + w3N(T.kcalMax - e) + " kcal" : w3N(e - T.kcalMax) + " kcal en trop") : ""}</span>`)}${meters}<button class="btn wide" data-quickmeal="1">+ Ajouter un repas</button>`;
    const m = rfMealsHTML().replace(/^\s*<section class="card rf-meals">\s*<div class="rf-h"><h2>Repas<\/h2>/, `<section class="card rf-meals"><div class="rf-h"><h2>Nutrition</h2>`);
    return m.replace(/(<\/div>)/, m1 => m1 + meters + rfSafe(() => macroMiniHTML(d))).replace(/<\/section>\s*$/, () => sz === "XL" ? `<span class="lbl">7 derniers jours</span>${w3Chart(w3Days7().map(x => ({ k: x, v: w3Eat(x) })), { type: "bar", zero: true, unit: "kcal", goal: T.kcalMax, color: "var(--c-kcal)" })}</section>` : `</section>`) } });
w3Register("macros", { n: "Répartition des macros", sizes: ["M", "L"], go: "jour",
  r(sz){ const k = state.sel, M = w3Mac(k), p = (M.prot || 0) * 4, g = (M.gl || 0) * 4, l = (M.li || 0) * 9, t = p + g + l;
    const head = `${w3T("Répartition des macros")}${t ? `<div class="rf-split"><i style="width:${p / t * 100}%;background:var(--c-prot)"></i><i style="width:${g / t * 100}%;background:var(--c-carb)"></i><i style="width:${l / t * 100}%;background:var(--c-fat)"></i></div>${w3Kpi([["Protéines", w3F(M.prot) + " g", "var(--c-prot)", Math.round(p / t * 100) + " %"], ["Glucides", w3F(M.gl) + " g", "var(--c-carb)", M.gl != null ? Math.round(g / t * 100) + " %" : "non renseigné"], ["Lipides", w3F(M.li) + " g", "var(--c-fat)", M.li != null ? Math.round(l / t * 100) + " %" : "non renseigné"]])}` : `<p class="meta">Aucun macronutriment saisi ce jour.</p>`}`;
    return sz === "L" ? head + `<span class="lbl">Moyenne sur 7 jours</span>` + rfSafe(() => RF_MODS.macros[2](w3Days7())) : head } });
w3Register("meals", { n: "Repas du jour", sizes: ["M", "L"], go: "jour", single: true,
  r(sz){ const h = rfMealsHTML(); return sz === "M" ? h.replace(/<div class="chips rf-sc">[\s\S]*<\/div><\/section>\s*$/, `</section>`) : h } });
w3Register("lastmeal", { n: "Dernier repas", sizes: ["S", "M"], go: "jour",
  r(sz){ const ms = (day(state.sel).meals || []).slice().sort((a, b) => (a.t || "").localeCompare(b.t || "")), m = ms[ms.length - 1];
    if (!m) return `${w3T("Dernier repas")}<p class="meta">Aucun repas saisi.</p><button class="btn ghost sm" data-quickmeal="1">+ Repas</button>`;
    return `${w3T("Dernier repas", `<span class="meta num">${esc(m.t || "")}</span>`)}<b class="w3-name">${esc(m.label || "Repas")}</b><span class="meta num">${w3N(num(m.kcal))} kcal · ${w3F(num(m.prot))} g prot.</span>${sz === "M" && (m.items || []).length ? `<span class="meta">${m.items.slice(0, 4).map(i => esc(i.n)).join(", ")}</span>` : ""}` } });
w3Register("nutgoal", { n: "Objectif nutritionnel", sizes: ["S", "M"], go: "profil",
  r(sz){ return sz === "S" ? `${w3T("Objectifs")}${w3Big(T.kcalMin.toLocaleString("fr-FR") + "–" + T.kcalMax.toLocaleString("fr-FR"), "kcal", "var(--c-kcal)")}<span class="meta">${T.prot} g de protéines</span>`
    : `${w3T("Objectifs nutritionnels", `<span class="linkbtn">Modifier ›</span>`)}${w3Kpi([["Calories", T.kcalMin.toLocaleString("fr-FR") + "–" + T.kcalMax.toLocaleString("fr-FR"), "var(--c-kcal)", "kcal / jour"], ["Protéines", T.prot + " g", "var(--c-prot)", "par jour"], ["Eau", T.glasses + " verres", "var(--c-h2o)", T.glassesTrain + " les jours de séance"]])}<span class="meta">Les propositions du coach restent à valider à la main.</span>` } });
w3Register("foodhist", { n: "Historique alimentaire", sizes: ["M", "L"], go: "suivihist",
  r(sz){ const D = rfDays(sz === "L" ? 14 : 5, state.sel).reverse();
    const rows = D.map(k => { const e = w3Eat(k), p = num(day(k).prot); return `<button class="w3-hr" data-gotoday="${k}"><span>${rfFmtDate(k)}</span><span class="num ${e != null && e > T.kcalMax * 1.03 ? "warnc" : ""}">${w3N(e)} kcal</span><span class="num ${p != null && p >= T.prot ? "okc" : ""}">${w3F(p)} g</span></button>` }).join("");
    return `${w3T("Historique alimentaire")}${rows}${sz === "L" ? w3Chart(rfDays(14, state.sel).map(x => ({ k: x, v: w3Eat(x) })), { type: "bar", zero: true, unit: "kcal", goal: T.kcalMax, color: "var(--c-kcal)" }) : ""}` } });
function w3AvgW(sz, o, n, f, unit, col, goal, ttl){ const D = rfPeriodDaysN(o.per), P = D.map(k => ({ k, v: f(k) })), a = avg(P.map(p => p.v)), c = P.filter(p => p.v != null).length;
  return `${w3T(ttl, `<span class="meta">${W3_PER.v.find(x => x[0] === o.per)?.[1] || ""}</span>`)}${w3Big(a != null ? w3N(a) : "–", unit, col)}<span class="meta">${c} jour${c > 1 ? "s" : ""} saisi${c > 1 ? "s" : ""}${goal ? " · objectif " + w3N(goal) + " " + unit : ""}</span>${sz !== "S" ? w3Chart(P, { type: "bar", zero: true, unit, goal, color: col }) : ""}` }
function rfPeriodDaysN(per){ return rfDays(per === "7" ? 7 : per === "90" ? 90 : per === "365" ? 365 : 30, state.sel) }
w3Register("kcalavg", { n: "Moyenne calorique", sizes: ["S", "M", "L"], go: "stats", opts: { per: W3_PER }, r: (sz, o) => w3AvgW(sz, o, 0, w3Eat, "kcal", "var(--c-kcal)", T.kcalMax, "Moyenne calorique") });
w3Register("protavg", { n: "Moyenne des protéines", sizes: ["S", "M", "L"], go: "stats", opts: { per: W3_PER }, r: (sz, o) => w3AvgW(sz, o, 0, k => num(day(k).prot), "g", "var(--c-prot)", T.prot, "Moyenne des protéines") });
/* --- Corps --- */
w3Register("weight", { n: "Poids", sizes: ["S", "M", "L", "XL"], go: "corps",
  opts: { per: { l: "Période du graphique", v: [["7", "7 j"], ["30", "30 j"], ["90", "3 mois"], ["all", "Depuis le début"]], d: "30" }, goal: { l: "Ligne d'objectif", v: [["on", "Oui"], ["off", "Non"]], d: "on" } },
  r(sz, o, it){ const W = w3W(), k = state.sel;
    if (sz === "S") return `${w3T("Poids")}${w3Big(W.w != null ? fmt(W.w) : "–", "kg")}<span class="meta">${W.ev != null ? (W.ev > 0 ? "+" : "") + fmt(W.ev, 1) + " kg / 7 j" : W.k ? rfFmtDate(W.k) : "aucune pesée"}</span>${w3Spark(rfDays(14, k).map(x => num(day(x).weight)), "var(--accent)")}`;
    const open = W3.wIn === it.id, wt = num(day(k).weight);
    const quick = open ? `<div class="rf-steprow"><input id="w3w-${it.id}" type="text" inputmode="decimal" placeholder="Poids du ${rfFmtDate(k)} (kg)" value="${wt != null ? fmt(wt) : ""}" aria-label="Poids"><button class="btn" data-w3wsave="${it.id}">OK</button></div>` : `<button class="btn ghost sm" data-w3wopen="${it.id}">${wt != null ? "Modifier la pesée" : "+ Pesée"}</button>`;
    const kp = w3Kpi([["Dernier", W.w != null ? fmt(W.w) + " kg" : "–", "", W.k ? rfFmtDate(W.k) : "aucune pesée"], ["Moy. 7 j", W.a7 != null ? fmt(W.a7) : "–", "", W.ev != null ? (W.ev > 0 ? "+" : "") + fmt(W.ev, 1) + " kg / 7 j" : ""], ["Objectif", fmt(GOAL, GOAL % 1 ? 1 : 0) + " kg", "", W.a7 != null ? (W.a7 - GOAL > 0 ? "encore " + fmt(W.a7 - GOAL, 1) + " kg" : "atteint") : ""]]);
    if (sz === "M") return `<section class="card rf-weight">${w3T("Poids et objectif")}${kp}${w3Spark(rfDays(30, k).map(x => num(day(x).weight)), "var(--accent)")}<div class="w3-foot">${quick}</div></section>`;
    const D = o.per === "all" ? rfPeriodDays("all") : rfDays(+o.per || 30, k);
    return `<section class="card rf-weight">${w3T("Courbe de poids")}${sz === "XL" ? kp : `<span class="meta num">${W.w != null ? "Dernier " + fmt(W.w) + " kg" : "Aucune pesée"}${W.a7 != null ? " · moy. 7 j " + fmt(W.a7) + " kg" : ""}</span>`}${rfChart(D.map(x => ({ k: x, v: num(day(x).weight) })), { unit: "kg", goal: o.goal === "off" ? null : GOAL, aria: "Poids", h: sz === "XL" ? 150 : 110 })}<div class="w3-foot">${quick}</div></section>` } });
w3Register("wgoal", { n: "Objectif de poids", sizes: ["S", "M"], go: "corps",
  r(sz){ const W = w3W(), span = START_WEIGHT - GOAL, p = W.a7 != null && span ? Math.max(0, Math.min(100, (START_WEIGHT - W.a7) / span * 100)) : 0;
    return `${w3T("Objectif de poids")}${w3Big(fmt(GOAL, GOAL % 1 ? 1 : 0), "kg")}${w3Bar(p)}<span class="meta">${W.a7 != null ? Math.round(p) + " % · " + (W.a7 - GOAL > 0 ? "encore " + fmt(W.a7 - GOAL, 1) + " kg" : "atteint") : "Pèse-toi pour suivre"}</span>${sz === "M" ? `<span class="meta">Départ ${fmt(START_WEIGHT, 1)} kg → moyenne 7 j ${W.a7 != null ? fmt(W.a7, 1) + " kg" : "–"}</span>` : ""}` } });
w3Register("w7", { n: "Évolution sur 7 jours", sizes: ["S", "M"], go: "corps",
  r(sz){ const W = w3W(), D = w3Days7(); return `${w3T("Poids · 7 jours")}${w3Big(W.ev != null ? (W.ev > 0 ? "+" : "") + fmt(W.ev, 1) : "–", "kg", W.ev != null ? (W.ev <= 0 ? "var(--good)" : "var(--warn)") : "")}<span class="meta">Moyenne 7 j comparée à la semaine précédente</span>${sz === "M" ? w3Chart(D.map(x => ({ k: x, v: num(day(x).weight) })), { unit: "kg" }) : w3Spark(D.map(x => num(day(x).weight)))}` } });
w3Register("wavg", { n: "Moyenne hebdomadaire", sizes: ["S"], go: "corps",
  r(){ const W = w3W(); return `${w3T("Moyenne 7 j")}${w3Big(W.a7 != null ? fmt(W.a7) : "–", "kg")}<span class="meta">${W.k ? "jusqu'au " + rfFmtDate(W.k) : "aucune pesée"}</span>` } });
w3Register("meas", { n: "Mensurations", sizes: ["M", "L"], go: "corps",
  r(sz){ const rows = RF_MEAS.map(([f, n]) => { const S = rfMeasSeries(f); if (!S.length) return ""; const c = S[S.length - 1], p = S[S.length - 2]; return `<div class="w3-mr"><span>${esc(n)}</span><b class="num">${fmt(c.v, 1)} cm</b><span class="meta num">${p ? (c.v - p.v > 0 ? "+" : "") + fmt(c.v - p.v, 1) : rfFmtDate(c.k)}</span></div>` }).filter(Boolean);
    return `${w3T("Mensurations", `<span class="linkbtn">Saisir ›</span>`)}${rows.length ? rows.slice(0, sz === "M" ? 4 : 20).join("") : `<p class="meta">Aucune mensuration enregistrée.</p>`}` } });
w3Register("bodyprog", { n: "Progression corporelle", sizes: ["M", "L"], go: "corps",
  r(sz){ const W = w3W(), t = rfMeasSeries("taille");
    const L = [["Poids", W.a7 != null ? (W.a7 - START_WEIGHT > 0 ? "+" : "") + fmt(W.a7 - START_WEIGHT, 1) + " kg" : "–", W.a7 != null && W.a7 <= START_WEIGHT ? "var(--good)" : "", "depuis " + fmt(START_WEIGHT, 1) + " kg"], ["Tour de taille", t.length > 1 ? (t[t.length - 1].v - t[0].v > 0 ? "+" : "") + fmt(t[t.length - 1].v - t[0].v, 1) + " cm" : "–", "", t.length ? fmt(t[t.length - 1].v, 1) + " cm" : "non mesuré"]];
    return `${w3T("Progression corporelle", `<span class="meta">depuis le ${rfFmtDate(START)}</span>`)}${w3Kpi(L)}${sz === "L" ? rfSafe(() => RF_MODS.mesures[2](rfPeriodDays("all"))) : ""}` } });
/* --- Sport --- */
w3Register("session", { n: "Séance du jour", sizes: ["M", "L"], go: "seance",
  r(sz){ const h = W3.legacy.sess; if (!h || sz === "M") return h; const pt = plannedType(state.sel), P = pt && PROGRAM[pt];
    return P && !P.wod ? h.replace(/<\/section>\s*$/, () => `<div class="w3-exl">${P.ex.map(e => `<span>${esc(rfSafe(() => exInfo(e.id).n, e.n || e.id))}</span>`).join("")}</div></section>`) : h } });
w3Register("plan", { n: "Programme du jour", sizes: ["M", "L"], go: "seance", empty: "Aucun programme actif pour ce jour.",
  r(){ return W3.legacy.plan.join("") } });
w3Register("nextsess", { n: "Prochaine séance", sizes: ["S", "M"], go: "seance",
  r(sz){ const np = rfSafe(() => nextPlanned(addDays(state.sel, w3Done(state.sel) ? 1 : 0)), null), P = np && PROGRAM[np.type];
    if (!P) return `${w3T("Prochaine séance")}<p class="meta">Aucune séance prévue.</p>`;
    return `${w3T("Prochaine séance")}<b class="w3-name">${esc(P.name)}</b><span class="meta">${np.k === todayKey() ? "Aujourd'hui" : esc(fmtLong.format(parseKey(np.k)))}</span>${sz === "M" && !P.wod ? `<span class="meta">${P.ex.length} exercices · ~${P.dur || 60} min</span>` : ""}` } });
w3Register("lastsess", { n: "Dernière séance", sizes: ["M", "L"], go: "trainhist",
  r(sz){ const h = rfSafe(p2LastSessionHTML); return sz === "M" ? h.replace(/(<div class="pxl-exr">[\s\S]*?<\/div>)((?:<div class="pxl-exr">[\s\S]*?<\/div>){0,2})[\s\S]*?(<\/section>\s*)$/, "$1$2$3") : h } });
w3Register("weeksess", { n: "Séances de la semaine", sizes: ["S", "M"], go: "messeances",
  r(sz){ const D = w3Week(), n = D.filter(w3Done).length, pl = D.filter(k => plannedType(k)).length;
    return `${w3T("Cette semaine")}${w3Big(n, pl ? "/ " + pl : "séance" + (n > 1 ? "s" : ""))}${sz === "M" ? w3Dots(D.map(k => [["L", "M", "M", "J", "V", "S", "D"][(parseKey(k).getDay() + 6) % 7], w3Done(k) ? true : plannedType(k) && k < todayKey() ? false : null])) : w3Bar(pl ? n / pl * 100 : 0)}` } });
w3Register("volume", { n: "Volume d'entraînement", sizes: ["S", "M", "L"], go: "trainhist", opts: { per: W3_PER },
  r(sz, o){ const D = rfPeriodDaysN(o.per), P = D.map(k => ({ k, v: w3Vol(k) })), tot = P.reduce((a, p) => a + (p.v || 0), 0);
    return `${w3T("Volume", `<span class="meta">${W3_PER.v.find(x => x[0] === o.per)?.[1] || ""}</span>`)}${w3Big(tot ? w3N(tot) : "–", "kg")}<span class="meta">Charge × répétitions des séances terminées</span>${sz !== "S" ? w3Chart(P, { type: "bar", zero: true, unit: "kg", empty: "Aucune série avec charge sur la période." }) : ""}` } });
w3Register("records", { n: "Records personnels", sizes: ["M", "L"], go: "records",
  r(sz){ const h = rfSafe(records); if (sz === "L") return w3T("Records personnels") + h; const tp = document.createElement("template"); tp.innerHTML = h; const rows = [...tp.content.querySelectorAll("tbody tr")]; rows.slice(4).forEach(r => r.remove());
    return w3T("Records personnels", rows.length > 4 ? `<span class="meta">${rows.length} au total</span>` : "") + tp.innerHTML } });
w3Register("muscles", { n: "Groupes musculaires travaillés", sizes: ["M", "L"], go: "atlas", opts: { per: { l: "Période", v: [["7", "7 j"], ["30", "30 j"], ["90", "3 mois"]], d: "7" } },
  r(sz, o){ return w3T("Muscles travaillés", `<span class="meta">${o.per} j · séries</span>`) + rfSafe(() => RF_MODS.muscles[2](rfPeriodDaysN(o.per))).replace(sz === "M" ? /((?:<div class="rf-hbar">[\s\S]*?<\/div>){5})[\s\S]*$/ : /$^/, "$1") } });
w3Register("exprog", { n: "Progression sur un exercice", sizes: ["M", "L", "XL"], go: "records",
  opts: { ex: { l: "Exercice", v: () => w3Exs(), d: "" } },
  r(sz, o){ const L = w3Exs(), id = o.ex || (L[0] || [])[0]; if (!id) return `${w3T("Progression")}<p class="meta">Il faut une première séance avec charge.</p>`;
    const P = Object.keys(state.sessions || {}).sort().map(k => { const s = state.sessions[k]; if (!s || !s.ex) return null; let b = 0; Object.entries(s.ex).forEach(([sl, e]) => { if (!e || (e.alt || sl) !== id) return; (e.sets || []).forEach(x => b = Math.max(b, num(x.kg) || 0)) }); return b ? { k, v: b } : null }).filter(Boolean);
    const last = P[P.length - 1], first = P[0];
    return `${w3T(esc(rfSafe(() => exInfo(id).n, id)))}<span class="meta num">${last ? "Dernière charge " + fmt(last.v, 1) + " kg" + (P.length > 1 ? " · " + (last.v - first.v >= 0 ? "+" : "") + fmt(last.v - first.v, 1) + " kg depuis le début" : "") : ""}</span>${rfChart(P, { unit: "kg", aria: "Charge maximale par séance", h: sz === "XL" ? 150 : 100 })}` } });
/* --- Habitudes --- */
w3Register("goals", { n: "Objectifs quotidiens", sizes: ["M", "L"], go: "jour",
  r(sz){ const G = w3Goals(state.sel), ok = G.filter(g => g[1] === true).length;
    const list = `<div class="w3-chk">${G.map(([l, v]) => `<span class="${v === true ? "ok" : v === false ? "ko" : ""}">${v === true ? "✓" : v === false ? "✗" : "·"} ${l}</span>`).join("")}</div>`;
    return `${w3T("Objectifs du jour", `<b class="num">${ok}/${G.length}</b>`)}${list}${sz === "L" ? w3Habits() : ""}` } });
function w3Habits(n){ const D = rfDays(n || 7, state.sel), rows = ["Calories", "Protéines", "Pas", "Eau", "Séance"];
  return `<div class="w3-hab" style="grid-template-columns:78px repeat(${D.length},minmax(0,1fr))"><span></span>${D.map(k => `<span class="meta">${["L", "M", "M", "J", "V", "S", "D"][(parseKey(k).getDay() + 6) % 7]}</span>`).join("")}${rows.map((r, i) => `<span class="meta">${r}</span>${D.map(k => { const v = w3Goals(k)[i][1]; return `<i class="${v === true ? "ok" : v === false ? "ko" : ""}" title="${rfFmtDate(k)}"></i>` }).join("")}`).join("")}</div>` }
w3Register("habits", { n: "Suivi des habitudes", sizes: ["M", "L", "XL"], go: "stats",
  r(sz){ return `${w3T("Habitudes", `<span class="meta">${sz === "XL" ? 14 : 7} derniers jours</span>`)}${w3Habits(sz === "XL" ? 14 : 7)}<span class="meta">Vert : objectif atteint · rouge : manqué · gris : non saisi</span>` } });
w3Register("regular", { n: "Régularité sportive", sizes: ["M", "L"], go: "trainhist",
  r(sz){ const n = sz === "L" ? 12 : 8, wk = [...Array(n)].map((_, i) => w3Week(addDays(state.sel, -7 * (n - 1 - i)))[0]);
    const P = wk.map(m => ({ k: m, v: w3Week(m).filter(w3Done).length }));
    let streak = 0; for (let i = P.length - 1; i >= 0; i--) { if (P[i].v > 0) streak++; else if (i < P.length - 1) break }
    return `${w3T("Régularité sportive")}${w3Kpi([["Séances / sem.", fmt(avg(P.map(p => p.v)) || 0, 1), "", n + " semaines"], ["Série", streak + " sem.", "var(--good)", "avec au moins 1 séance"]])}${w3Chart(P, { type: "bar", zero: true, unit: "séances", aria: "Séances par semaine" })}` } });
w3Register("weekrev", { n: "Bilan de la semaine", sizes: ["M", "L", "XL"], go: "stats",
  r(sz){ const D = w3Week().filter(k => k <= todayKey()), e = avg(D.map(w3Eat)), p = avg(D.map(k => num(day(k).prot))), s = avg(D.map(k => num(day(k).steps))), n = D.filter(w3Done).length, W = w3W();
    const head = `${w3T("Bilan de la semaine", `<span class="meta">${rfFmtDate(w3Week()[0])} → ${rfFmtDate(w3Week()[6])}</span>`)}${w3Kpi([["Calories moy.", w3N(e), "var(--c-kcal)"], ["Protéines moy.", w3F(p) + " g", "var(--c-prot)"], ["Pas moy.", w3N(s), "var(--c-act)"], ["Séances", String(n)], ["Poids 7 j", W.ev != null ? (W.ev > 0 ? "+" : "") + fmt(W.ev, 1) + " kg" : "–"]].slice(0, sz === "M" ? 4 : 5))}`;
    return sz === "M" ? head : head + rfSafe(() => RF_MODS.objectifs[2](D)) } });
/* --- Statistiques : n'importe quel module du tableau de bord --- */
w3Register("stat", { n: "Module de statistiques", sizes: ["M", "L", "XL"], go: "stats",
  opts: { mod: { l: "Module", v: () => Object.entries(RF_MODS).map(([id, m]) => [id, m[1]]), d: "poids" }, per: W3_PER },
  r(sz, o){ const M = RF_MODS[o.mod] || RF_MODS.poids; return `${w3T(esc(M[1]), `<span class="meta">${W3_PER.v.find(x => x[0] === o.per)?.[1] || ""}</span>`)}${rfSafe(() => M[2](rfPeriodDaysN(o.per)), `<p class="meta">Calcul impossible.</p>`)}` } });
/* --- Autres --- */
w3Register("coach", { n: "Coach du jour", sizes: ["M", "L"], go: "", empty: "Pas de conseil du coach pour ce jour.",
  r(){ const h = W3.legacy.coach.join(""); if (!h) return ""; const tp = document.createElement("template"); tp.innerHTML = h; const seen = {}; [...tp.content.querySelectorAll("[data-psub2]")].reverse().forEach(b => { const k = b.dataset.psub2; if (seen[k]) b.remove(); seen[k] = 1 }); return tp.innerHTML } });

[["quotidien", "rings", "Daily Rings", "L"], ["quotidien", "kcal", "Calories", "M"], ["quotidien", "macro", "Protéines", "S", { m: "prot" }], ["quotidien", "macro", "Glucides", "S", { m: "gl" }], ["quotidien", "macro", "Lipides", "S", { m: "li" }], ["quotidien", "water", "Hydratation", "M"], ["quotidien", "steps", "Nombre de pas", "S"], ["quotidien", "actkcal", "Calories actives", "S"], ["quotidien", "actdur", "Durée d'activité", "S"], ["quotidien", "activity", "Résumé d'activité", "M"], ["quotidien", "daysum", "Résumé de la journée", "L"],
 ["nutrition", "nutrition", "Résumé nutritionnel", "L"], ["nutrition", "kcal", "Calories consommées", "S", { main: "eaten" }], ["nutrition", "kcal", "Calories restantes", "S", { main: "left" }], ["nutrition", "macros", "Répartition des macros", "M"], ["nutrition", "macro", "Protéines quotidiennes", "M", { m: "prot" }], ["nutrition", "meals", "Repas du jour", "M"], ["nutrition", "lastmeal", "Dernier repas", "S"], ["nutrition", "nutgoal", "Objectif nutritionnel", "M"], ["nutrition", "foodhist", "Historique alimentaire", "M"],
 ["corps", "weight", "Poids actuel", "S"], ["corps", "wgoal", "Objectif de poids", "S"], ["corps", "w7", "Évolution sur 7 jours", "S"], ["corps", "weight", "Courbe de poids", "L", { per: "30" }], ["corps", "wavg", "Moyenne hebdomadaire", "S"], ["corps", "meas", "Mensurations", "M"], ["corps", "bodyprog", "Progression corporelle", "M"],
 ["sport", "session", "Séance du jour", "M"], ["sport", "plan", "Programme du jour", "M"], ["sport", "nextsess", "Prochaine séance", "S"], ["sport", "lastsess", "Dernière séance", "M"], ["sport", "weeksess", "Séances de la semaine", "S"], ["sport", "volume", "Volume d'entraînement", "M"], ["sport", "records", "Records personnels", "M"], ["sport", "muscles", "Groupes musculaires travaillés", "M"], ["sport", "exprog", "Progression sur un exercice", "L"],
 ["habitudes", "water", "Hydratation", "M"], ["habitudes", "steps", "Pas", "M"], ["habitudes", "goals", "Objectifs quotidiens", "M"], ["habitudes", "regular", "Régularité sportive", "M"], ["habitudes", "habits", "Suivi des habitudes", "L"], ["habitudes", "weekrev", "Bilan de la semaine", "M"],
 ["stats", "stat", "Évolution du poids", "L", { mod: "poids", per: "90" }], ["stats", "stat", "Progression des performances", "L", { mod: "charges", per: "90" }], ["stats", "kcalavg", "Moyenne calorique", "S"], ["stats", "protavg", "Moyenne des protéines", "S"], ["stats", "volume", "Volume d'entraînement", "L", { per: "30" }], ["stats", "stat", "Fréquence sportive", "M", { mod: "seances", per: "90" }], ["stats", "weekrev", "Bilan hebdomadaire", "L"], ["stats", "stat", "Autre module (au choix)", "M", { mod: "pas" }],
 ["autres", "coach", "Coach du jour", "M"]
].forEach(([c, t, n, s, o]) => w3Lib({ c, t, n, s, o: o || {} }));

/* =====================================================================
   RENDU
   ===================================================================== */
function w3Render(it, edit, prev){
  const D = W3_[it.t]; if (!D) return edit ? w3Shell(it, { n: "Widget inconnu", sizes: ["M"] }, "M", `<section class="card w3-card"><p class="meta">Ce widget n'existe plus. Tu peux le retirer.</p></section>`, true) : "";
  const sz = w3Eff(D, it.s), o = w3Opt(D, it);
  let h = rfSafe(() => D.r(sz, o, it), `<p class="meta">Affichage impossible.</p>`);
  if (!h || !String(h).trim()) { if (!edit && !prev) return ""; h = `<p class="meta w3-emptyw">${esc(D.empty || "Rien à afficher pour l'instant.")}</p>` }
  h = String(h).trim(); let cls = "", inner = h;
  if (/^<section/.test(h)) { const tp = document.createElement("template"); tp.innerHTML = h; const S = [...tp.content.children].filter(x => x.tagName === "SECTION");
    if (S.length && S.length === tp.content.children.length) { cls = [...new Set(S.flatMap(x => x.className.split(/\s+/)))].filter(c => c && c !== "card").join(" "); S[0].removeAttribute("data-rfgo"); inner = S.map(x => x.innerHTML).join('<hr class="w3-sep">') } }
  const name = (it.n || (W3_LIB.find(e => e.t === it.t && JSON.stringify(e.o) === JSON.stringify(it.o || {})) || {}).n || D.n);
  return w3Shell(it, D, sz, `<section class="card w3-card ${cls}"${!edit && !prev && D.go ? ` data-w3go="${D.go}"` : ""} aria-label="${esc(name)}">${inner}</section>`, edit, name, prev);
}
function w3Shell(it, D, sz, body, edit, name, prev){
  if (prev) return `<div class="w3-w w3-${sz} w3-prevw">${body}</div>`;
  const c = w3Cols(), sizes = D.sizes;
  const ctl = edit ? `<div class="w3-ctl"><button class="w3-grip" data-w3grip="${it.id}" aria-label="Déplacer ${esc(name || D.n)}" title="Glisser pour déplacer">⠿ <span>${esc(name || D.n)}</span></button><span class="w3-cb"><button class="ib" data-w3mv="${it.id}|-1" aria-label="Avancer">↑</button><button class="ib" data-w3mv="${it.id}|1" aria-label="Reculer">↓</button>${Object.keys(D.opts || {}).length ? `<button class="ib" data-w3cfg="${it.id}" aria-label="Réglages du widget">⚙</button>` : ""}<button class="ib w3-x" data-w3rm="${it.id}" aria-label="Retirer de l'accueil">✕</button></span></div>
    ${sizes.length > 1 ? `<div class="w3-szr" role="group" aria-label="Taille">${sizes.map(s => { const dis = s === "XL" && c < 4; return `<button class="${w3Eff(D, it.s) === s ? "on" : ""}" data-w3sz="${it.id}|${s}"${dis ? ` disabled title="Écran trop étroit : affiché en grand"` : ""}>${s}</button>` }).join("")}</div>` : ""}<span class="w3-rsz" data-w3rsz="${it.id}" aria-hidden="true"></span>` : "";
  return `<div class="w3-w w3-${sz}${edit ? " w3-e" : ""}" data-w3id="${it.id}" data-w3t="${it.t}" style="--w3span:${w3Span(sz, c)}">${body}${ctl}</div>`;
}
function w3LegacyParse(h){
  const L = { coach: [], plan: [], sess: "" }; let top = "", rest = "";
  const tp = document.createElement("template"); tp.innerHTML = h;
  [...tp.content.children].forEach(el => { const c = el.classList, x = el.outerHTML;
    if (c.contains("rf-rings") || c.contains("rf-hwater") || c.contains("rf-act") || c.contains("rf-meals") || c.contains("rf-weight")) return;
    if (c.contains("sesscard")) { L.sess = x; return }
    if (c.contains("pxtoday")) { L.plan.push(x); return }
    if (c.contains("pxlcoachday") || c.contains("pxchome")) { L.coach.push(x); return }
    if (!c.contains("card") || el.querySelector(".notice")) { top += x; return }
    rest += x });
  return { L, top, rest };
}
function w3HomeHTML(){
  const items = w3Items(), E = W3.edit;
  const grid = items.map(it => w3Render(it, E)).join("");
  const k = state.sel, lbl = k === todayKey() ? "Aujourd'hui" : rfFmtDate(k);
  const head = E ? `<div class="w3-ebar"><button class="btn ghost sm" data-w3cancel="1">Annuler</button><b>Modifier l'accueil</b><button class="btn sm" data-w3done="1">Terminer</button></div>
      <div class="w3-etools"><button class="btn" data-w3lib="1">＋ Ajouter un widget</button><button class="btn ghost" data-w3prev="1"${w3Saved() && w3Saved().prev ? "" : " disabled"}>Disposition précédente</button><button class="btn ghost${W3.arm === "reset" ? " danger" : ""}" data-w3reset="1">${W3.arm === "reset" ? "Confirmer : revenir à l'accueil initial" : "Réinitialiser mon accueil"}</button></div>
      <p class="meta w3-help">Glisse ⠿ pour déplacer · S, M, L, XL pour la taille${w3Cols() >= 4 ? " (ou le coin en bas à droite)" : ""} · ⚙ pour les réglages · ✕ retire le widget sans toucher à tes données.</p>`
    : `<div class="w3-top"><span class="lbl">${esc(lbl)}</span><button class="btn ghost sm" data-w3edit="1" aria-label="Personnaliser l'accueil">Personnaliser</button></div>`;
  const empty = !grid.trim() ? `<section class="card"><p class="meta">Ton accueil est vide.</p><button class="btn" data-w3edit="1">Ajouter des widgets</button></section>` : "";
  return `<div class="w3-wrap${E ? " w3-editing" : ""}">${head}${W3.msg ? `<p class="meta w3-msg">${esc(W3.msg)}</p>` : ""}<div class="w3-grid" id="w3-grid">${grid}</div>${empty}</div>${W3.lib ? w3LibHTML() : ""}${W3.cfg ? w3CfgHTML(W3.cfg) : ""}${W3.menu ? w3MenuHTML(W3.menu) : ""}`;
}
function w3LibHTML(){
  const items = w3Items(), cat = W3.libCat, c = w3Cols();
  const L = W3_LIB.map((e, i) => Object.assign({ i }, e)).filter(e => e.c === cat && W3_[e.t]);
  const cards = L.map(e => { const D = W3_[e.t], sz = w3Eff(D, W3.libSz[e.i] || e.s), has = D.single && items.some(x => x.t === e.t);
    const pv = w3Render({ id: "pv" + e.i, t: e.t, s: sz, o: e.o }, false, true);
    return `<article class="w3-le"><div class="w3-lh"><b>${esc(e.n)}</b><div class="w3-szr">${D.sizes.map(s => `<button class="${sz === s ? "on" : ""}" data-w3lsz="${e.i}|${s}"${s === "XL" && c < 4 ? " disabled" : ""}>${s}</button>`).join("")}</div></div>
      <div class="w3-pv w3-pv-${sz}" aria-hidden="true">${pv}</div>
      <button class="btn${has ? " ghost" : ""} wide" data-w3add="${e.i}"${has ? " disabled" : ""}>${has ? "Déjà sur l'accueil" : "Ajouter · " + W3_SZN[sz]}</button></article>` }).join("");
  return `<div class="w3-ov" role="dialog" aria-modal="true" aria-label="Bibliothèque de widgets"><div class="w3-sheet w3-libs"><div class="w3-sh"><b>Bibliothèque de widgets</b><button class="btn ghost sm" data-w3libx="1">Fermer</button></div>
    <div class="chips w3-cats">${W3_CATS.map(([id, n]) => `<button class="chip${cat === id ? " on" : ""}" data-w3cat="${id}">${n}</button>`).join("")}</div>
    <div class="w3-lgrid">${cards || `<p class="meta">Aucun widget dans cette catégorie.</p>`}</div></div></div>`;
}
function w3Find(id){ return w3Items().find(x => x.id === id) }
function w3CfgHTML(id){
  const it = w3Find(id); if (!it || !W3_[it.t]) return ""; const D = W3_[it.t], o = w3Opt(D, it), sz = w3Eff(D, it.s), c = w3Cols();
  const opts = Object.entries(D.opts || {}).map(([k, O]) => { const V = typeof O.v === "function" ? O.v() : O.v, cur = o[k] || (V[0] || [])[0];
    return `<span class="lbl">${esc(O.l)}</span>${V.length > 6 ? `<select data-w3opt="${id}|${k}" aria-label="${esc(O.l)}">${V.map(([v, l]) => `<option value="${esc(v)}"${cur === v ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>` : `<div class="chips">${V.map(([v, l]) => `<button class="chip${cur === v ? " on" : ""}" data-w3opt="${id}|${k}|${esc(v)}">${esc(l)}</button>`).join("") || `<span class="meta">Aucun choix disponible.</span>`}</div>`}` }).join("");
  return `<div class="w3-ov" role="dialog" aria-modal="true" aria-label="Réglages du widget"><div class="w3-sheet"><div class="w3-sh"><b>${esc(D.n)}</b><button class="btn ghost sm" data-w3cfgx="1">${W3.edit ? "OK" : "Fermer"}</button></div>
    <span class="lbl">Taille</span><div class="chips">${D.sizes.map(s => `<button class="chip${sz === s ? " on" : ""}" data-w3sz="${id}|${s}"${s === "XL" && c < 4 ? " disabled" : ""}>${W3_SZN[s]} (${s})</button>`).join("")}</div>${opts}
    <div class="w3-pv w3-pv-${sz}" aria-hidden="true">${w3Render(it, false, true)}</div>
    <button class="btn ghost wide danger" data-w3rm="${id}">Retirer de l'accueil</button><span class="meta">Retirer un widget ne supprime aucune donnée.</span></div></div>`;
}
function w3MenuHTML(id){
  const it = w3Find(id); if (!it || !W3_[it.t]) return ""; const D = W3_[it.t], sz = w3Eff(D, it.s), c = w3Cols();
  return `<div class="w3-ov" role="dialog" aria-modal="true" aria-label="Options du widget"><div class="w3-sheet w3-menu"><div class="w3-sh"><b>${esc(D.n)}</b><button class="btn ghost sm" data-w3menux="1">Fermer</button></div>
    ${D.sizes.length > 1 ? `<span class="lbl">Taille</span><div class="chips">${D.sizes.map(s => `<button class="chip${sz === s ? " on" : ""}" data-w3sz="${id}|${s}"${s === "XL" && c < 4 ? " disabled" : ""}>${W3_SZN[s]}</button>`).join("")}</div>` : ""}
    <div class="w3-mlist">${Object.keys(D.opts || {}).length ? `<button class="btn ghost wide" data-w3cfg="${id}">⚙ Réglages du widget</button>` : ""}<button class="btn ghost wide" data-w3edit="1">✎ Modifier l'accueil</button><button class="btn ghost wide" data-w3lib="1">＋ Ajouter un widget</button><button class="btn ghost wide danger" data-w3rm="${id}">Retirer de l'accueil</button></div></div></div>`;
}

/* ---------- l'accueil devient la grille de widgets ---------- */
(function(){
  const _va = viewAccueil;
  viewAccueil = function(){
    const h = _va();
    try { const P = w3LegacyParse(h); W3.legacy = P.L; return P.top + w3HomeHTML() + P.rest }
    catch (e) { console.warn("3D2Y widgets", e); return h }
  };
})();
/* Profil › Personnalisation : accès à la personnalisation de l'accueil */
(function(){ const _p = rfPersoHTML; rfPersoHTML = function(){ return _p().replace(/<\/section>\s*$/, () => `<span class="lbl">Accueil</span><div class="row"><button class="btn ghost" data-w3edit="1">Personnaliser l'accueil</button><button class="btn ghost${W3.arm === "reset2" ? " danger" : ""}" data-w3reset2="1">${W3.arm === "reset2" ? "Confirmer la réinitialisation" : "Réinitialiser mon accueil"}</button></div></section>`) } })();

/* =====================================================================
   ÉVÉNEMENTS
   ===================================================================== */
function w3Go(tab){ if (!tab) return; if (tab === "seance") PXL.wantSum = true; state.tab = tab; render(); toTop() }
const W3_SEL = "[data-w3edit],[data-w3done],[data-w3cancel],[data-w3lib],[data-w3libx],[data-w3cat],[data-w3lsz],[data-w3add],[data-w3rm],[data-w3sz],[data-w3mv],[data-w3cfg],[data-w3cfgx],[data-w3opt],[data-w3menux],[data-w3prev],[data-w3reset],[data-w3reset2],[data-w3steps],[data-w3wopen],[data-w3wsave],[data-w3go2]";
document.addEventListener("click", async e => {
  if (W3.supp && Date.now() - W3.supp < 4000) { W3.supp = 0; e.preventDefault(); e.stopImmediatePropagation(); return }
  const t = e.target.closest && e.target.closest(W3_SEL);
  if (!t) {
    if (e.target.classList && e.target.classList.contains("w3-ov")) { W3.lib = false; W3.cfg = ""; W3.menu = ""; render(); return }
    const g = e.target.closest && e.target.closest("[data-w3go]");
    if (g && !W3.edit && !e.target.closest("button,a,input,select,textarea,label,summary,[data-rfring],[data-tip],[data-glass],[data-gotoday],[data-rfmeal],.rf-mrow,.pxd-it")) { e.preventDefault(); e.stopImmediatePropagation(); w3Go(g.dataset.w3go) }
    return }
  if (t.disabled) return;
  e.preventDefault(); e.stopImmediatePropagation(); const d = t.dataset; W3.msg = "";
  if (d.w3go2) { w3Go(d.w3go2); return }
  if (d.w3edit) { W3.edit = true; W3.work = w3Clone(w3Items()); W3.menu = ""; W3.cfg = ""; W3.arm = ""; if (state.tab !== "accueil") { state.tab = "accueil"; render(); toTop() } else render(); return }
  if (d.w3cancel) { W3.edit = false; W3.work = null; W3.lib = false; W3.cfg = ""; W3.arm = ""; render(); return }
  if (d.w3done) { const L = W3.work; W3.edit = false; W3.work = null; W3.lib = false; W3.cfg = ""; W3.arm = ""; if (L) await w3Save(L, "disposition modifiée"); W3.msg = "Accueil enregistré."; render(); setTimeout(() => { W3.msg = ""; if (state.tab === "accueil") render() }, 2500); return }
  if (d.w3lib) { W3.lib = true; W3.menu = ""; W3.cfg = ""; render(); return }
  if (d.w3libx) { W3.lib = false; render(); return }
  if (d.w3cat) { W3.libCat = d.w3cat; render(); const s = document.querySelector(".w3-libs"); if (s) s.scrollTop = 0; return }
  if (d.w3lsz) { const [i, s] = d.w3lsz.split("|"); W3.libSz[i] = s; render(); return }
  if (d.w3add) { const E = W3_LIB[+d.w3add]; if (!E) return; const it = { id: w3Id(), t: E.t, s: W3.libSz[d.w3add] || E.s, o: w3Clone(E.o || {}) }; if (E.n !== W3_[E.t].n) it.n = E.n;
    await w3Mut(L => L.push(it), "widget ajouté (" + E.n + ")"); W3.lib = false; W3.msg = "« " + E.n + " » ajouté en bas de l'accueil."; render();
    setTimeout(() => { const el = document.querySelector(`[data-w3id="${it.id}"]`); if (el && el.scrollIntoView) el.scrollIntoView({ block: "center", behavior: "smooth" }) }, 60); return }
  if (d.w3rm) { const id = d.w3rm; W3.cfg = ""; W3.menu = ""; await w3Mut(L => { const i = L.findIndex(x => x.id === id); if (i >= 0) L.splice(i, 1) }, "widget retiré"); return }
  if (d.w3sz) { const [id, s] = d.w3sz.split("|"); await w3Mut(L => { const x = L.find(y => y.id === id); if (x) x.s = s }, "taille modifiée"); return }
  if (d.w3mv) { const [id, dir] = d.w3mv.split("|"); await w3Mut(L => { const i = L.findIndex(x => x.id === id), j = i + (+dir); if (i >= 0 && j >= 0 && j < L.length) [L[i], L[j]] = [L[j], L[i]] }, "ordre modifié"); return }
  if (d.w3cfg) { W3.cfg = d.w3cfg; W3.menu = ""; render(); return }
  if (d.w3cfgx) { W3.cfg = ""; render(); return }
  if (d.w3menux) { W3.menu = ""; render(); return }
  if (d.w3opt) { const [id, k, v] = d.w3opt.split("|"); if (v == null) return; await w3Mut(L => { const x = L.find(y => y.id === id); if (x) { x.o = Object.assign({}, x.o || {}, { [k]: v }); delete x.n } }, "réglage modifié"); return }
  if (d.w3prev) { const P = w3Saved() && w3Saved().prev; if (P) { W3.work = w3Clone(P); W3.msg = "Disposition précédente rétablie. Touche Terminer pour la garder." } render(); return }
  if (d.w3reset) { if (W3.arm !== "reset") { W3.arm = "reset"; render(); return } W3.arm = ""; W3.work = w3Default(); W3.msg = "Accueil initial rétabli. Touche Terminer pour l'enregistrer."; render(); return }
  if (d.w3reset2) { if (W3.arm !== "reset2") { W3.arm = "reset2"; render(); return } W3.arm = ""; await w3Save(w3Default(), "accueil réinitialisé"); render(); return }
  if (d.w3steps) { const v = num((document.getElementById("w3st-" + d.w3steps) || {}).value || ""); if (v == null || v < 0 || v > 200000) return; setDayField("steps", Math.round(v)); render(); return }
  if (d.w3wopen) { W3.wIn = d.w3wopen; render(); setTimeout(() => { const i = document.getElementById("w3w-" + d.w3wopen); if (i) i.focus() }, 30); return }
  if (d.w3wsave) { const v = num((document.getElementById("w3w-" + d.w3wsave) || {}).value || ""); if (v == null || v <= 25 || v >= 400) { W3.msg = "Poids non valide."; render(); return } const k = state.sel, old = day(k).weight; rfSafe(() => logChange("Poids du " + k, old, String(v), "manuel")); setDayField("weight", String(v)); W3.wIn = ""; render(); return }
}, true);
document.addEventListener("change", async e => { const t = e.target; if (!t || !t.dataset || !t.dataset.w3opt) return; const [id, k] = t.dataset.w3opt.split("|"); await w3Mut(L => { const x = L.find(y => y.id === id); if (x) x.o = Object.assign({}, x.o || {}, { [k]: t.value }) }, "réglage modifié") }, true);
document.addEventListener("keydown", e => { if (e.key !== "Enter" || !e.target || !e.target.id) return; const id = e.target.id;
  if (id.startsWith("w3st-")) { e.preventDefault(); const b = document.querySelector(`[data-w3steps="${id.slice(5)}"]`); if (b) b.click() }
  if (id.startsWith("w3w-")) { e.preventDefault(); const b = document.querySelector(`[data-w3wsave="${id.slice(4)}"]`); if (b) b.click() } }, true);
document.addEventListener("keydown", e => { if (e.key === "Escape" && (W3.lib || W3.cfg || W3.menu)) { W3.lib = false; W3.cfg = ""; W3.menu = ""; render() } });

/* ---------- glisser-déposer (doigt et souris) et redimensionnement ---------- */
let w3P = null;
function w3Order(){ const g = document.getElementById("w3-grid"); return g ? [...g.querySelectorAll(":scope>.w3-w")].map(x => x.dataset.w3id) : [] }
document.addEventListener("pointerdown", e => {
  if (W3.supp) W3.supp = 0;
  const g = e.target.closest && e.target.closest("[data-w3grip],[data-w3rsz]");
  if (g && W3.edit) { const el = g.closest(".w3-w"), r = el.getBoundingClientRect(); e.preventDefault();
    w3P = { mode: g.dataset.w3grip ? "drag" : "size", id: el.dataset.w3id, el, ox: e.clientX - r.left, oy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, moved: false, pid: e.pointerId };
    try { g.setPointerCapture(e.pointerId) } catch (_) {}
    if (w3P.mode === "drag") el.classList.add("w3-drag"); return }
  /* appui long (ou clic droit) sur un widget : menu contextuel */
  const w = !W3.edit && e.target.closest && e.target.closest(".w3-w[data-w3id]");
  if (w && e.pointerType !== "mouse" && !e.target.closest("input,select,textarea")) { const x = e.clientX, y = e.clientY;
    const tm = setTimeout(() => { W3.supp = Date.now(); W3.menu = w.dataset.w3id; try { navigator.vibrate && navigator.vibrate(10) } catch (_) {} render() }, 550);
    const stop = ev => { if (ev.type !== "pointermove" || Math.hypot(ev.clientX - x, ev.clientY - y) > 10) { clearTimeout(tm); document.removeEventListener("pointermove", stop, true); document.removeEventListener("pointerup", stop, true); document.removeEventListener("pointercancel", stop, true) } };
    document.addEventListener("pointermove", stop, true); document.addEventListener("pointerup", stop, true); document.addEventListener("pointercancel", stop, true) }
}, true);
document.addEventListener("contextmenu", e => { const w = !W3.edit && e.target.closest && e.target.closest(".w3-w[data-w3id]"); if (!w || e.target.closest("input,textarea")) return; e.preventDefault(); W3.menu = w.dataset.w3id; render() }, true);
document.addEventListener("pointermove", e => {
  if (!w3P || e.pointerId !== w3P.pid) return; e.preventDefault(); const P = w3P, el = P.el;
  if (Math.hypot(e.clientX - P.x0, e.clientY - P.y0) > 4) P.moved = true;
  if (P.mode === "drag") {
    el.style.transform = "none"; el.style.pointerEvents = "none";
    const under = document.elementFromPoint(e.clientX, e.clientY), tw = under && under.closest && under.closest("#w3-grid>.w3-w");
    if (tw && tw !== el) { const r = tw.getBoundingClientRect(), sameRow = e.clientY > r.top && e.clientY < r.bottom, after = sameRow ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2; tw.parentNode.insertBefore(el, after ? tw.nextSibling : tw) }
    const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - P.ox - r.left).toFixed(0)}px,${(e.clientY - P.oy - r.top).toFixed(0)}px)`;
    const sc = document.getElementById("scroller"); if (sc) { if (e.clientY < 70) sc.scrollTop -= 12; else if (e.clientY > window.innerHeight - 90) sc.scrollTop += 12 }
  } else {
    const it = (W3.work || []).find(x => x.id === P.id), D = it && W3_[it.t]; if (!D) return;
    const grid = document.getElementById("w3-grid"), c = w3Cols(), gw = grid.getBoundingClientRect().width, colW = gw / c, r = el.getBoundingClientRect();
    const span = Math.max(1, Math.min(c, Math.round((e.clientX - r.left) / colW))), tall = e.clientY - r.top > r.height * 1.25;
    const cands = D.sizes.filter(s => !(s === "XL" && c < 4) && w3Span(s, c) === span);
    let pick = cands.length ? (cands.includes("L") && tall ? "L" : cands.includes(it.s) ? it.s : cands[0]) : null;
    if (!pick) { const L = D.sizes.filter(s => !(s === "XL" && c < 4)); pick = L.reduce((b, s) => Math.abs(w3Span(s, c) - span) < Math.abs(w3Span(b, c) - span) ? s : b, L[0]) }
    P.size = pick; W3_SZ.forEach(s => el.classList.toggle("w3-" + s, s === pick)); el.style.setProperty("--w3span", w3Span(pick, c));
  }
}, { capture: true, passive: false });
function w3End(e){ if (!w3P || (e && e.pointerId !== w3P.pid)) return; const P = w3P; w3P = null; P.el.classList.remove("w3-drag"); P.el.style.transform = ""; P.el.style.pointerEvents = "";
  if (!W3.work) return;
  if (P.mode === "drag") { const ord = w3Order(); if (P.moved) { W3.work.sort((a, b) => ord.indexOf(a.id) - ord.indexOf(b.id)); render() } }
  else if (P.size) { const it = W3.work.find(x => x.id === P.id); if (it) it.s = P.size; render() } }
document.addEventListener("pointerup", w3End, true); document.addEventListener("pointercancel", w3End, true);
/* changement d'orientation ou de taille de fenêtre : la grille se recalcule */
let w3LastCols = w3Cols(); window.addEventListener("resize", () => { const c = w3Cols(); if (c !== w3LastCols) { w3LastCols = c; if (state.tab === "accueil") render() } });
/* ---------- placement : chaque widget prend la hauteur de son contenu, la grille comble les trous ---------- */
let w3RO = null;
function w3Masonry(){ const g = document.getElementById("w3-grid"); if (!g) return;
  if (!w3RO && window.ResizeObserver) w3RO = new ResizeObserver(() => requestAnimationFrame(w3Fit));
  [...g.children].forEach(w => { const c = w.firstElementChild; if (c && w3RO && !c.__w3o) { c.__w3o = 1; w3RO.observe(c) } }); w3Fit() }
function w3Fit(){ const g = document.getElementById("w3-grid"); if (!g) return; g.classList.add("w3-mas");
  [...g.children].forEach(w => { const c = w.firstElementChild; if (!c) return; const h = c.getBoundingClientRect().height; w.style.gridRowEnd = "span " + Math.max(1, Math.ceil((h + 12) / 4)) }) }
(function(){ const _r = render; render = function(){ const x = _r.apply(this, arguments); try { if (state.tab === "accueil") w3Masonry() } catch (e) {} return x } })();
window.addEventListener("load", () => setTimeout(w3Masonry, 50));
window.__w3 = { fit: w3Masonry, W3, reg: W3_, lib: W3_LIB, items: w3Items, def: w3Default, cols: w3Cols, render: w3Render, save: w3Save, eff: w3Eff };
