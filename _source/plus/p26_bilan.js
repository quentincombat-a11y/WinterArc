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
if (typeof w3Register === "function") {
  w3Register("balance", { n: "Dépensé contre mangé", sizes: ["S", "M"], go: "bilan",
    r(sz){ const B = bjRows(state.sel); if (!B) return ""; const d = B.inn != null ? B.out - B.inn : null, mx = Math.max(B.out, B.inn || 0, 1);
      if (sz === "S") return `${w3T("Bilan du jour")}${w3Big(d == null ? "–" : (d >= 0 ? "−" : "+") + Math.abs(Math.round(d)).toLocaleString("fr-FR"), "kcal", d == null ? "" : d >= 0 ? "var(--good)" : "var(--warn)")}<span class="meta">${d == null ? "aucun repas" : d >= 0 ? "déficit estimé" : "surplus estimé"}</span>`;
      return `${w3T("Dépensé contre mangé")}<div class="bj-cmp"><div class="bj-l"><span>Dépensé</span><b class="num">≈ ${Math.round(B.out).toLocaleString("fr-FR")}</b></div><div class="bj-bar"><i style="width:${(B.out / mx * 100).toFixed(1)}%;background:var(--primary-light,#8EB99B)"></i></div><div class="bj-l"><span>Mangé</span><b class="num">${B.inn != null ? Math.round(B.inn).toLocaleString("fr-FR") : "–"}</b></div><div class="bj-bar"><i style="width:${((B.inn || 0) / mx * 100).toFixed(1)}%;background:var(--c-prot)"></i></div></div><span class="meta">${d == null ? "Aucun repas saisi" : (d >= 0 ? "Déficit" : "Surplus") + " ≈ " + Math.abs(Math.round(d)).toLocaleString("fr-FR") + " kcal (estimation)"}</span>` } });
  w3Lib({ c: "quotidien", t: "balance", n: "Dépensé contre mangé", s: "M", o: {} }); w3Lib({ c: "nutrition", t: "balance", n: "Bilan du jour (déficit)", s: "S", o: {} });
}
document.addEventListener("click", e => { const g = e.target.closest && e.target.closest("[data-bjday]"); if (!g) return; e.preventDefault(); e.stopImmediatePropagation(); state.sel = g.dataset.bjday; render() }, true);
