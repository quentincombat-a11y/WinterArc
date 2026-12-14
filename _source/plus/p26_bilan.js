/* =====================================================================
   3D2Y — BILAN DU JOUR : DÉPENSES CONTRE APPORTS (déc. 2026)
   Un seul écran (Suivi › Bilan) : tout ce qui a été dépensé dans la
   journée, poste par poste, face à tout ce qui a été mangé et bu.
   Les chiffres viennent de energy() et du journal nutrition : aucun
   calcul nouveau, seulement une présentation. Dépenses = estimations.
   ===================================================================== */
function bjRows(k){
  const E = rfSafe(() => energy(k), null); if (!E) return null;
  const R = [];
  R.push({ n: "Métabolisme de base", sub: "Énergie au repos (formule de Mifflin-St Jeor)", v: E.bmr, c: "#8EB99B" });
  R.push({ n: "Pas et mouvements du quotidien", sub: E.stepsIn != null ? `${Math.round(E.stepsIn).toLocaleString("fr-FR")} pas` : "4 000 pas comptés par défaut (pas non saisis)", v: E.neat, c: "var(--c-act)", est: E.stepsIn == null });
  (E.lines || []).forEach(l => R.push({ n: l.n, sub: `${Math.round(l.min || 0)} min${l.met ? " · MET " + fmt(l.met, 1) : ""}${l.dup ? " · " + l.dup + " kcal déjà comptés dans les pas" : ""}`, v: l.kcal, c: "var(--accent)" }));
  if (E.tef) R.push({ n: "Digestion", sub: "≈ 10 % de ce que tu as mangé", v: E.tef, c: "#B7A56B" });
  if (E.adj) R.push({ n: "Ajustement personnel", sub: `Calibrage d'après ton évolution de poids (×${fmt(E.calib, 2)})`, v: E.adj, c: "var(--muted)" });
  return { E, R, out: E.total, inn: E.eaten };
}
function bjBars(k, n){
  const D = rfDays(n, k), P = D.map(x => { const E = rfSafe(() => energy(x), {}); return { k: x, o: E.total || 0, i: E.eaten } });
  const mx = Math.max(1, ...P.map(p => Math.max(p.o, p.i || 0))), W = 300, H = 110, bw = W / n;
  return `<svg class="bj-week" viewBox="0 0 ${W} ${H + 16}" role="img" aria-label="Dépenses et apports des ${n} derniers jours">${P.map((p, i) => { const x = i * bw, ho = p.o / mx * H, hi = (p.i || 0) / mx * H, sel = p.k === k;
    return `<g data-bjday="${p.k}" role="button" aria-label="${rfFmtDate(p.k)}" style="cursor:pointer"><rect x="${(x + bw * .16).toFixed(1)}" y="${(H - ho).toFixed(1)}" width="${(bw * .32).toFixed(1)}" height="${ho.toFixed(1)}" rx="3" fill="var(--primary-light,#8EB99B)" opacity="${sel ? 1 : .7}"/>${p.i != null ? `<rect x="${(x + bw * .52).toFixed(1)}" y="${(H - hi).toFixed(1)}" width="${(bw * .32).toFixed(1)}" height="${hi.toFixed(1)}" rx="3" fill="var(--c-prot)" opacity="${sel ? 1 : .7}"/>` : ""}<text x="${(x + bw / 2).toFixed(1)}" y="${H + 13}" text-anchor="middle" font-size="10" fill="${sel ? "var(--fg)" : "var(--muted)"}" font-weight="${sel ? 700 : 400}">${["L", "M", "M", "J", "V", "S", "D"][(parseKey(p.k).getDay() + 6) % 7]}</text></g>` }).join("")}</svg>`;
}
function viewBilanJour(){
  const k = state.sel, B = bjRows(k);
  if (!B) return `${suiviHead("bilan")}<section class="card"><p class="meta">Calcul impossible pour ce jour.</p></section>`;
  const { E, R, out, inn } = B, diff = inn != null ? out - inn : null, mx = Math.max(out, inn || 0, 1);
  const rowsIn = rfSafe(() => njRows(k), []);
  const sumOut = R.reduce((a, r) => a + r.v, 0);
  return `${suiviHead("bilan")}
  <section class="card bj-top">
    <div class="rf-h"><h2>Dépensé contre mangé</h2><span class="meta">${k === todayKey() ? "aujourd'hui" : rfFmtDate(k)}</span></div>
    <div class="bj-cmp">
      <div class="bj-l"><span>Dépensé</span><b class="num">≈ ${Math.round(out).toLocaleString("fr-FR")}<small> kcal</small></b></div><div class="bj-bar"><i style="width:${(out / mx * 100).toFixed(1)}%;background:var(--primary-light,#8EB99B)"></i></div>
      <div class="bj-l"><span>Mangé et bu</span><b class="num">${inn != null ? Math.round(inn).toLocaleString("fr-FR") : "–"}<small> kcal</small></b></div><div class="bj-bar"><i style="width:${((inn || 0) / mx * 100).toFixed(1)}%;background:var(--c-prot)"></i></div>
    </div>
    <div class="bj-res ${diff == null ? "" : diff >= 0 ? "def" : "sur"}">${diff == null ? `<b>Aucun repas saisi</b><span class="meta">Ajoute ce que tu as mangé pour voir ton bilan.</span>` : `<b class="num">${diff >= 0 ? "Déficit" : "Surplus"} ≈ ${Math.abs(Math.round(diff)).toLocaleString("fr-FR")} kcal</b><span class="meta">${diff >= 0 ? "Tu as dépensé plus que tu n'as mangé." : "Tu as mangé plus que tu n'as dépensé."} ${k === todayKey() ? "La journée n'est pas finie : la dépense augmente encore avec tes pas." : ""}</span>`}</div>
    <span class="meta">Les dépenses sont des estimations, pas des mesures : elles reposent sur ton poids, ta taille, ton âge, tes pas et tes séances.</span>
  </section>
  <section class="card bj-list"><div class="rf-h"><h2>Mes dépenses</h2><b class="num">≈ ${Math.round(sumOut).toLocaleString("fr-FR")} kcal</b></div>
    ${R.map(r => `<div class="bj-row"><i style="background:${r.c}"></i><span class="bj-n"><b>${esc(r.n)}</b><span class="meta">${esc(r.sub)}</span></span><span class="bj-v num"><span>${r.v < 0 ? "−" : ""}${Math.abs(Math.round(r.v)).toLocaleString("fr-FR")}<small> kcal</small></span><u style="width:${Math.max(2, Math.abs(r.v) / sumOut * 100).toFixed(0)}%;background:${r.c}"></u></span></div>`).join("")}
    <div class="row"><button class="btn ghost sm" data-goto="activite">＋ Activité ou pas</button>${!sess(k) || !sess(k).done ? `<button class="btn ghost sm" data-goto="seance">Séance</button>` : ""}</div>
  </section>
  <section class="card bj-list"><div class="rf-h"><h2>Ce que j'ai mangé et bu</h2><b class="num">${inn != null ? Math.round(inn).toLocaleString("fr-FR") + " kcal" : "–"}</b></div>
    ${rowsIn.length ? rowsIn.map(r => `<div class="bj-row"><i style="background:${r.type === "m" ? "var(--c-kcal)" : r.est ? "#F472B6" : "var(--c-h2o)"}"></i><span class="bj-n"><b>${esc(r.n)}</b><span class="meta">${esc([r.t, r.sub].filter(Boolean).join(" · "))}</span></span><span class="bj-v num"><span>${r.est ? "≈ " : ""}${Math.round(r.kcal).toLocaleString("fr-FR")}<small> kcal</small></span></span></div>`).join("") : `<p class="meta rf-empty">Rien de noté pour ce jour.</p>`}
    <div class="row"><button class="btn ghost sm" data-goto="jour">＋ Repas ou boisson</button><button class="linkbtn" data-goto="journee">Détail du calcul ›</button></div>
  </section>
  <section class="card"><div class="rf-h"><h2>7 derniers jours</h2></div>
    <div class="bj-leg"><span><i style="background:var(--primary-light,#8EB99B)"></i>Dépensé</span><span><i style="background:var(--c-prot)"></i>Mangé</span></div>${bjBars(k, 7)}
    <span class="meta">Touche un jour pour l'afficher.</span></section>`;
}
PX_VIEWS.bilan = () => viewBilanJour();
NAV_GROUP.bilan = "jour";
(function(){ const _h = suiviHead; suiviHead = function(cur){ const h = _h(cur === "bilan" ? "__" : cur); return h.replace(/<\/button>/, m => m + `<button role="tab" class="${cur === "bilan" ? "on" : ""}" data-goto="bilan">Bilan</button>`) } })();
/* sélecteur de date visible sur le bilan */
(function(){ const _r = render; render = function(){ const o = _r.apply(this, arguments); if (state.tab === "bilan") { const n = document.getElementById("daynav"); if (n) n.hidden = false } return o } })();
/* widget d'accueil */
/* widget d'accueil : deux anneaux, dépensé (extérieur) et mangé (intérieur) */
function bjRings(B, size){
  const out = Math.max(1, B.out), inn = B.inn || 0, R1 = 44, R2 = 33, L1 = 2 * Math.PI * R1, L2 = 2 * Math.PI * R2, p2 = Math.min(1.25, inn / out), d = B.inn != null ? B.out - B.inn : null;
  const over = p2 > 1 ? Math.min(.25, p2 - 1) : 0;
  return `<svg viewBox="0 0 110 110" class="bj-rings" style="width:${size}px;height:${size}px" role="img" aria-label="Dépensé ${Math.round(B.out)} kcal, mangé ${Math.round(inn)} kcal">
    <circle cx="55" cy="55" r="${R1}" fill="none" stroke="var(--primary-light,#8EB99B)" stroke-opacity=".22" stroke-width="10"/>
    <circle cx="55" cy="55" r="${R1}" fill="none" stroke="var(--primary-light,#8EB99B)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${L1.toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 55 55)" class="bj-r1"/>
    <circle cx="55" cy="55" r="${R2}" fill="none" stroke="var(--c-prot)" stroke-opacity=".16" stroke-width="10"/>
    <circle cx="55" cy="55" r="${R2}" fill="none" stroke="var(--c-prot)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${L2.toFixed(1)}" stroke-dashoffset="${(L2 * (1 - Math.min(1, p2))).toFixed(1)}" transform="rotate(-90 55 55)" class="bj-r2"/>
    ${over ? `<circle cx="55" cy="55" r="${R2}" fill="none" stroke="var(--warn)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(L2 * over).toFixed(1)} ${L2.toFixed(1)}" transform="rotate(-90 55 55)"/>` : ""}
    <text x="55" y="${size < 120 ? 58 : 53}" text-anchor="middle" class="bj-rv" style="fill:${d == null ? "var(--muted)" : d >= 0 ? "var(--good)" : "var(--warn)"}">${d == null ? "–" : (d >= 0 ? "−" : "+") + Math.abs(Math.round(d)).toLocaleString("fr-FR")}</text>
    ${size >= 120 ? `<text x="55" y="67" text-anchor="middle" class="bj-ru">${d == null ? "aucun repas" : d >= 0 ? "kcal de déficit" : "kcal de surplus"}</text>` : ""}</svg>`;
}
if (typeof w3Register === "function") {
  w3Register("balance", { n: "Dépensé contre mangé", sizes: ["S", "M", "L"], go: "bilan",
    r(sz){ const B = bjRows(state.sel); if (!B) return ""; const d = B.inn != null ? B.out - B.inn : null;
      const leg = `<div class="bj-wl"><span><i style="background:var(--primary-light,#8EB99B)"></i>Dépensé</span><b class="num">≈ ${Math.round(B.out).toLocaleString("fr-FR")}</b><span><i style="background:var(--c-prot)"></i>Mangé</span><b class="num">${B.inn != null ? Math.round(B.inn).toLocaleString("fr-FR") : "–"}</b></div>`;
      if (sz === "S") return `${w3T("Bilan du jour")}<div class="w3-center">${bjRings(B, 96)}</div>`;
      const main = `${w3T("Dépensé contre mangé", `<span class="meta">kcal</span>`)}<div class="bj-wm">${bjRings(B, 132)}<div class="bj-ws">${leg}<span class="meta">${d == null ? "Ajoute un repas pour voir ton bilan." : (d >= 0 ? "Déficit" : "Surplus") + " estimé : la dépense est une estimation."}</span></div></div>`;
      if (sz === "M") return main;
      const E = B.E; return main + `<div class="bj-wd">${B.R.map(r => `<span><i style="background:${r.c}"></i>${esc(r.n)} <b class="num">${Math.round(r.v).toLocaleString("fr-FR")}</b></span>`).join("")}</div>` } });
  w3Lib({ c: "quotidien", t: "balance", n: "Dépensé contre mangé", s: "M", o: {} }); w3Lib({ c: "nutrition", t: "balance", n: "Bilan du jour (anneaux)", s: "S", o: {} });
  /* accueil par défaut : juste après les anneaux du jour */
  (function(){ const _d = w3Default; w3Default = function(){ const L = _d(); if (!L.some(x => x.t === "balance")) L.splice(1, 0, { id: "d8", t: "balance", s: "M", o: {} }); return L } })();
  /* une seule fois : ajouté sur l'accueil déjà personnalisé, après les anneaux */
  (function(){ let n = 0; const t = setInterval(() => { n++; if (n > 120) { clearInterval(t); return }
    if (state.status !== "ready" || !state.prefs || !(state.loaded && state.loaded.prefs)) return; clearInterval(t);
    const P = rfPrefs(); if (P.b26) return; const h = state.prefs.home;
    const done = () => rfSetPref({ b26: 1 });
    if (!h || !Array.isArray(h.items) || h.items.some(x => x.t === "balance")) { done(); return }
    const items = JSON.parse(JSON.stringify(h.items)), i = items.findIndex(x => x.t === "rings");
    items.splice(i >= 0 ? i + 1 : 0, 0, { id: w3Id(), t: "balance", s: "M", o: {} });
    w3Save(items, "widget ajouté (Dépensé contre mangé)").then(done).then(() => { if (state.tab === "accueil") render() }) }, 800) })();
}
document.addEventListener("click", e => { const g = e.target.closest && e.target.closest("[data-bjday]"); if (!g) return; e.preventDefault(); e.stopImmediatePropagation(); state.sel = g.dataset.bjday; render() }, true);
