/* =====================================================================
   3D2Y — ONGLET NUTRITION SIMPLIFIÉ (décembre 2026)
   En haut : ajouter (repas, boisson). En dessous : le journal de la
   journée, dans l'ordre des heures, repas ET boissons (alcool compris),
   avec l'heure modifiable directement. Les totaux sont ceux de l'appli
   (calories saisies + boissons + alcool) : rien n'est recalculé autrement.
   ===================================================================== */
const NJ = { open: {} };
function njDrinkKcal(x){ if (x.kind === "alc") return (num(x.u) || 1) * alcKcal(); if (x.kind === "eau") return 0; return num(x.kcal) || 0 }
function njRows(k){
  const d = day(k), R = [];
  (d.meals || []).forEach(m => R.push({ type: "m", id: m.id, t: m.t || "", n: m.label || "Repas", kcal: num(m.kcal) || 0, prot: num(m.prot), sub: (m.items || []).map(i => i.n).filter(Boolean).slice(0, 4).join(", "), m }));
  (d.drinks || []).filter(x => x.kind !== "eau").forEach(x => R.push({ type: "d", id: x.id, t: x.t || "", n: x.n, kcal: njDrinkKcal(x), prot: num(x.prot), est: x.kind === "alc",
    sub: `${fmt(num(x.ml) / 10, num(x.ml) % 10 ? 1 : 0)} cl${x.kind === "alc" ? " · " + fmt(num(x.u) || 1, 1) + " verre" + ((num(x.u) || 1) > 1 ? "s" : "") + " standard" : ""}${x.caf ? " · " + Math.round(x.caf) + " mg caféine" : ""}`, x }));
  /* calories saisies directement (sans repas détaillé) : affichées pour que la liste tombe juste */
  const kc = num(d.kcal), sumM = R.filter(r => r.type === "m").reduce((a, r) => a + r.kcal, 0), sumD = R.filter(r => r.type === "d" && !r.est).reduce((a, r) => a + r.kcal, 0);
  if (kc != null && Math.abs(kc - sumM - sumD) >= 5) R.push({ type: "x", id: "x", t: "", n: "Saisie directe (sans détail)", kcal: kc - sumM - sumD, prot: null, sub: "Calories entrées à la main dans la saisie détaillée" });
  return R.sort((a, b) => (a.t ? 0 : 1) - (b.t ? 0 : 1) || a.t.localeCompare(b.t));
}
function njAddHTML(legacy){
  const pk = PXD_PRESETS.find(p => p.k === PXD.pick);
  const picker = PXD.open ? `<div class="nj-pick"><span class="lbl">Quelle boisson ?</span><div class="chips rf-dchips">${PXD_PRESETS.filter(p => p.k !== "eau").map(p => `<button class="chip${PXD.pick === p.k ? " on" : ""}" data-pxdpick="${p.k}">${esc(p.n)}</button>`).join("")}</div>
    ${pk ? `<div class="pxd-qty"><b>${esc(pk.n)}</b><div class="pxd-qrow"><input id="pxd-q" type="text" inputmode="decimal" value="${PXD.unit === "L" ? fmt(pk.q / 100, 2) : pk.q}" aria-label="Quantité bue"><div class="seg"><button class="${PXD.unit === "cl" ? "on" : ""}" data-pxdunit="cl">cl</button><button class="${PXD.unit === "L" ? "on" : ""}" data-pxdunit="L">L</button></div><button class="btn" data-pxdok="1">Ajouter</button></div>${pk.kind === "alc" ? `<span class="meta">Alcool : compté en verres standard (10 g), ${alcKcal()} kcal par verre, estimation.</span>` : ""}</div>` : ""}${PXD.msg ? `<p class="meta">${esc(PXD.msg)}</p>` : ""}</div>` : "";
  return `<section class="card nj-add${legacy ? " rf-addmeal" : ""}"><div class="nj-btns"><button class="btn nj-big" data-fbopen="1"><svg class="a3-pict" viewBox="0 0 24 24"><path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10M16 21V3c2.5 1.5 3.5 4 3.5 7s-1.5 4-3.5 4"/></svg>Ajouter un repas</button>
    <button class="btn ghost nj-big" data-rfdrinks="1"><svg class="a3-pict" viewBox="0 0 24 24"><path d="M6 3h12l-1.5 17a1.5 1.5 0 0 1-1.5 1.3H9a1.5 1.5 0 0 1-1.5-1.3Z"/><path d="M6.6 9h10.8"/></svg>${PXD.open ? "Fermer" : "Ajouter une boisson"}</button></div>
    ${legacy || ""}${picker}
    <div class="nj-links"><button class="linkbtn" data-goto="bilan">Dépensé contre mangé</button><button class="linkbtn" data-goto="nutriplan">Plan repas</button><button class="linkbtn" data-goto="suivihist">Historique</button></div></section>`;
}
function njJournalHTML(){
  const k = state.sel, d = day(k), R = njRows(k), E = rfSafe(() => energy(k), {}), eaten = E.eaten;
  let gl = 0, li = 0, hg = 0, hl = 0; (d.meals || []).forEach(m => { if (num(m.gl) != null) { gl += num(m.gl); hg = 1 } if (num(m.li) != null) { li += num(m.li); hl = 1 } });
  const prot = num(d.prot), p = eaten != null ? Math.min(100, eaten / T.kcalMax * 100) : 0, rest = eaten != null ? T.kcalMax - eaten : null;
  const s = rfSafe(() => pxdDay(k), { water: 0 });
  const rows = R.map(r => { const key = r.type + ":" + r.id, open = !!NJ.open[key], col = r.type === "m" ? "var(--c-kcal)" : r.est ? "#F472B6" : r.type === "d" ? "var(--c-h2o)" : "var(--muted)";
    let det = "";
    if (open && r.type === "m") det = `<div class="nj-det">${rfMealDetailHTML(r.m)}</div>`;
    if (open && r.type === "d") det = `<div class="nj-det"><div class="rf-steprow"><input id="nj-q-${r.id}" type="text" inputmode="decimal" value="${fmt(num(r.x.ml) / 10, num(r.x.ml) % 10 ? 1 : 0)}" aria-label="Quantité en cl"><span class="meta">cl</span><button class="btn ghost" data-njq="${r.id}">Modifier la quantité</button></div><div class="row"><button class="linkbtn danger" data-pxddel="${r.id}">Supprimer</button></div>${r.est ? `<span class="meta">Calories de l'alcool : ${alcKcal()} kcal par verre standard (estimation, réglable dans le profil).</span>` : ""}</div>`;
    if (open && r.type === "x") det = `<div class="nj-det"><span class="meta">Ce sont les calories entrées directement dans « Saisie détaillée » en bas de page, sans aliment associé.</span></div>`;
    return `<div class="nj-row${open ? " open" : ""}"><i class="nj-dot" style="background:${col}"></i>
      ${r.type === "x" ? `<span class="nj-t meta">—</span>` : `<input class="nj-t num" type="time" value="${esc(r.t)}" data-njt="${r.type}|${r.id}" aria-label="Heure de ${esc(r.n)}">`}
      <button class="nj-main" data-njtog="${key}" aria-expanded="${open}"><b>${esc(r.n)}</b>${r.sub ? `<span class="meta">${esc(r.sub)}</span>` : ""}</button>
      <span class="nj-k num"><span>${r.est ? "≈ " : ""}${Math.round(r.kcal).toLocaleString("fr-FR")}<small> kcal</small></span>${r.prot ? `<span class="meta">${fmt(r.prot, 0)} g prot.</span>` : ""}</span>
    </div>${det}` }).join("");
  return `<section class="card nj-list"><div class="rf-h"><h2>Ce que j'ai mangé et bu</h2><span class="meta">${k === todayKey() ? "aujourd'hui" : rfFmtDate(k)}</span></div>
    <div class="nj-tot"><div><b class="num" style="color:var(--c-kcal)">${eaten != null ? Math.round(eaten).toLocaleString("fr-FR") : "0"}</b><span class="meta"> / ${T.kcalMax.toLocaleString("fr-FR")} kcal</span></div><span class="meta">${rest != null ? (rest >= 0 ? "reste " + Math.round(rest).toLocaleString("fr-FR") : Math.round(-rest).toLocaleString("fr-FR") + " au-dessus") : ""}</span></div>
    <div class="w3-bar"><i style="width:${p.toFixed(1)}%;background:var(--c-kcal)"></i></div>
    <div class="nj-mac"><span><i style="background:var(--c-prot)"></i>Protéines <b class="num">${prot != null ? fmt(prot, 0) : "–"}</b> / ${T.prot} g</span><span><i style="background:var(--c-carb)"></i>Glucides <b class="num">${hg ? fmt(gl, 0) : "–"}</b> g</span><span><i style="background:var(--c-fat)"></i>Lipides <b class="num">${hl ? fmt(li, 0) : "–"}</b> g</span></div>
    ${rows ? `<div class="nj-rows">${rows}</div>` : `<p class="meta rf-empty">Rien de noté pour l'instant. Ajoute ton premier repas ou ta première boisson.</p>`}
    <span class="meta">Repas et boissons comptent dans le total, alcool compris. Touche l'heure pour la changer, touche une ligne pour le détail.${s.water ? ` Eau : ${fmt(s.water / 1000, 1)} L (0 kcal, onglet Eau).` : ""}</span></section>`;
}
(function(){
  const _vs = viewSuiviDay;
  viewSuiviDay = function(){
    const h = _vs();
    try {
      const tp = document.createElement("template"); tp.innerHTML = h; const C = [...tp.content.children];
      const head = C.find(e => e.classList.contains("rf-nhead")), add = C.find(e => e.classList.contains("rf-addmeal")), cats = C.find(e => e.classList.contains("rf-mcats")), more = C.find(e => e.matches && e.matches("details.rf-more"));
      if (!add || !more) return h;
      const panel = add.querySelector(".fbpanel");
      const before = C.slice(0, C.indexOf(head || add)).map(e => e.outerHTML).join("");
      const others = C.filter(e => ![head, add, cats, more].includes(e) && C.indexOf(e) > C.indexOf(head || add)).map(e => e.outerHTML).join("");
      if (head) { head.querySelectorAll(".row").forEach(r => r.remove()); more.querySelector("summary").insertAdjacentHTML("afterend", head.outerHTML); }
      const sm = more.querySelector("summary"); if (sm) sm.textContent = "Bilan détaillé, saisie manuelle, habitudes et bilan du matin";
      return before + njAddHTML(panel ? panel.outerHTML : "") + njJournalHTML() + others + more.outerHTML;
    } catch (e) { console.warn("3D2Y nutrition", e); return h }
  };
})();
async function njSetTime(type, id, t){
  const k = state.sel, d = Object.assign({}, day(k)); if (t && !/^\d{2}:\d{2}$/.test(t)) return;
  const L = type === "m" ? "meals" : "drinks", arr = (d[L] || []).map(x => Object.assign({}, x)), it = arr.find(x => x.id === id); if (!it || (it.t || "") === t) return;
  rfSafe(() => logChange("Heure modifiée : " + (it.label || it.n || "entrée") + " (" + k + ")", it.t || "", t, "manuel"));
  it.t = t; d[L] = arr; d.updated = Date.now(); await save("days", k, d); render();
}
document.addEventListener("change", e => { const t = e.target; if (!t || !t.dataset || !t.dataset.njt) return; const [ty, id] = t.dataset.njt.split("|"); njSetTime(ty, id, t.value) }, true);
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-njtog],[data-njq]"); if (!t) return; e.preventDefault(); e.stopImmediatePropagation();
  if (t.dataset.njtog) { const k = t.dataset.njtog; NJ.open[k] = !NJ.open[k]; render(); return }
  if (t.dataset.njq) { const id = t.dataset.njq, v = num((document.getElementById("nj-q-" + id) || {}).value || ""); if (v == null || v <= 0 || v > 500) return; p2DrinkQty(id, v * 10) }
}, true);
window.__nj = { rows: njRows };
/* un seul panneau d'ajout ouvert à la fois (repas ou boisson) */
window.addEventListener("click", e => { const t = e.target.closest && e.target.closest(".nj-add [data-fbopen],.nj-add [data-rfdrinks]"); if (!t) return;
  if (t.dataset.fbopen) PXD.open = false; else if (!PXD.open && typeof fb === "object" && !(fb.cart || []).length) { fb.open = false; fb.sel = null; fb.create = false } }, true);
