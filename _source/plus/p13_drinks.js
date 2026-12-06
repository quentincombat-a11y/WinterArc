/* ===== Boissons : tout ce qui se boit, avec caféine, calories, sucre, hydratation =====
   Données : day.drinks = [{id, k, n, ml, kcal, prot, sug, caf, kind:"eau"|"alc"|"bois", u, t}]
   - "eau" : ajoute u verres au compteur d'eau existant (25 cl) ; rien d'autre.
   - "alc" : ajoute u verres au compteur d'alcool existant (kcal comptées par la règle alcool existante).
   - "bois" : ajoute kcal et protéines au total du jour, comme un repas.
   Le compteur de verres d'eau reste identique et continue de fonctionner seul. */
const PXD_SRC = {
  efsa: "EFSA 2015, avis scientifique sur la sécurité de la caféine (valeurs approximatives)",
  monster: "Monster Energy, fiche produit France (500 ml)",
  coca: "Coca-Cola France (étiquette et FAQ caféine)",
  est: "estimation moyenne, à corriger selon l'étiquette"
};
const PXD_PRESETS = [
  { k: "eau25", n: "Eau 25 cl", ml: 250, kind: "eau", u: 1 },
  { k: "eau50", n: "Eau 50 cl", ml: 500, kind: "eau", u: 2 },
  { k: "eau100", n: "Eau 1 L", ml: 1000, kind: "eau", u: 4 },
  { k: "expresso", n: "Expresso", ml: 60, caf: 80, kcal: 2, src: "efsa" },
  { k: "cafe", n: "Café filtre / allongé", ml: 200, caf: 90, kcal: 2, src: "efsa" },
  { k: "cafelait", n: "Café au lait / cappuccino", ml: 250, caf: 80, kcal: 110, prot: 6, sug: 10, src: "est" },
  { k: "the", n: "Thé", ml: 220, caf: 50, kcal: 1, src: "efsa" },
  { k: "monster", n: "Monster Energy 50 cl", ml: 500, caf: 160, kcal: 235, sug: 55, src: "monster" },
  { k: "monster0", n: "Monster zéro sucre 50 cl", ml: 500, caf: 160, kcal: 10, sug: 0, src: "monster" },
  { k: "redbull", n: "Red Bull 25 cl", ml: 250, caf: 80, kcal: 115, sug: 27, src: "efsa" },
  { k: "coca", n: "Coca-Cola 33 cl", ml: 330, caf: 33, kcal: 139, sug: 35, src: "coca" },
  { k: "coca0", n: "Coca zéro 33 cl", ml: 330, caf: 33, kcal: 1, sug: 0, src: "est" },
  { k: "jus", n: "Jus d'orange 25 cl", ml: 250, kcal: 110, prot: 2, sug: 22, src: "est" },
  { k: "lait", n: "Lait demi-écrémé 25 cl", ml: 250, kcal: 115, prot: 8, sug: 12, src: "est" },
  { k: "biere25", n: "Bière 25 cl", ml: 250, kind: "alc", u: 1 },
  { k: "pinte", n: "Pinte de bière 50 cl", ml: 500, kind: "alc", u: 2 },
  { k: "vin", n: "Verre de vin 12 cl", ml: 120, kind: "alc", u: 1 }
];
const PXD = { open: false, custom: false, msg: "" };
const pxdNum = v => { const x = num(v); return x == null || isNaN(x) ? 0 : x };
function pxdHM(){ const n = new Date(); return String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0") }
function pxdDay(k){
  const d = day(k), L = d.drinks || [];
  let caf = 0, kcal = 0, sug = 0, ml = 0, last = null, late = 0, maxOne = 0;
  L.forEach(x => {
    const c = pxdNum(x.caf); caf += c; maxOne = Math.max(maxOne, c);
    if (x.kind !== "eau" && x.kind !== "alc") { kcal += pxdNum(x.kcal); sug += pxdNum(x.sug); ml += pxdNum(x.ml) }
    if (c && x.t) { if (!last || x.t > last) last = x.t; if (x.t >= "16:00") late += c }
  });
  const water = (num(d.glasses) || 0) * 250;
  return { caf, kcal, sug, ml, water, hydra: water + ml, last, late, maxOne, n: L.length };
}
function pxdWeek(k){
  const days = [...Array(7)].map((_, i) => addDays(k, i - 6)), S = days.map(x => ({ k: x, s: pxdDay(x) }));
  const withCaf = S.filter(x => x.s.caf > 0);
  return { S, avg: S.reduce((a, x) => a + x.s.caf, 0) / 7, max: Math.max(0, ...S.map(x => x.s.caf)), over: S.filter(x => x.s.caf > 400).length,
    lateDays: S.filter(x => x.s.late > 0).length, kcal: S.reduce((a, x) => a + x.s.kcal, 0), sug: S.reduce((a, x) => a + x.s.sug, 0), cafDays: withCaf.length };
}
async function pxdAdd(p){
  const k = state.sel, d = Object.assign({}, day(k)), x = { id: uid(), k: p.k || "perso", n: p.n, ml: pxdNum(p.ml), kind: p.kind || "bois",
    t: k === todayKey() ? pxdHM() : "" };
  if (x.kind === "eau") { x.u = p.u || Math.max(1, Math.round(x.ml / 250)); d.glasses = (num(d.glasses) || 0) + x.u }
  else if (x.kind === "alc") { x.u = p.u || 1; d.alcohol = (num(d.alcohol) || 0) + x.u }
  else {
    ["caf", "kcal", "prot", "sug"].forEach(f => { if (p[f] != null) x[f] = pxdNum(p[f]) });
    if (p.src) x.src = p.src;
    if (x.kcal) d.kcal = String((num(d.kcal) || 0) + x.kcal);
    if (x.prot) d.prot = String((num(d.prot) || 0) + x.prot);
  }
  d.drinks = (d.drinks || []).concat([x]); d.updated = Date.now();
  await save("days", k, d); PXD.msg = x.n + " ajouté."; render();
}
async function pxdDel(id){
  const k = state.sel, d = Object.assign({}, day(k)), x = (d.drinks || []).find(y => y.id === id); if (!x) return;
  if (x.kind === "eau") { const g = Math.max(0, (num(d.glasses) || 0) - (x.u || 1)); if (g) d.glasses = g; else delete d.glasses }
  else if (x.kind === "alc") { const a = Math.max(0, (num(d.alcohol) || 0) - (x.u || 1)); if (a) d.alcohol = a; else delete d.alcohol }
  else {
    if (x.kcal) { const v = Math.max(0, (num(d.kcal) || 0) - x.kcal); if (v) d.kcal = String(v); else delete d.kcal }
    if (x.prot) { const v = Math.max(0, (num(d.prot) || 0) - x.prot); if (v) d.prot = String(v); else delete d.prot }
  }
  d.drinks = (d.drinks || []).filter(y => y.id !== id); if (!d.drinks.length) delete d.drinks; d.updated = Date.now();
  await save("days", k, d); PXD.msg = ""; render();
}
function drinksCardHTML(k){
  const s = pxdDay(k), W = pxdWeek(k), d = day(k), L = d.drinks || [];
  const cafCol = s.caf > 400 ? "bad" : s.caf > 300 ? "warn" : "fg";
  const chips = PXD_PRESETS.map(p => `<button class="chip" data-pxdadd="${p.k}">${esc(p.n)}${p.caf ? ` · ${p.caf} mg` : ""}</button>`).join("");
  const list = L.length ? `<div class="pxd-list">${L.map(x => `<div class="pxd-it"><span class="num meta">${x.t || "—"}</span><span><b>${esc(x.n)}</b><span class="meta"> ${fmt(pxdNum(x.ml) / 10, 0)} cl${x.caf ? " · " + x.caf + " mg caféine" : ""}${x.kind === "bois" && x.kcal ? " · " + x.kcal + " kcal" : ""}${x.kind === "alc" ? " · " + x.u + " verre" + (x.u > 1 ? "s" : "") + " d'alcool" : ""}${x.kind === "eau" ? " · " + x.u + " verre" + (x.u > 1 ? "s" : "") + " d'eau" : ""}</span></span><button class="linkbtn" data-pxddel="${x.id}" aria-label="Supprimer ${esc(x.n)}">×</button></div>`).join("")}</div>` : `<p class="meta">Aucune boisson enregistrée ce jour.</p>`;
  const bars = W.S.map(x => { const h = Math.min(100, x.s.caf / 500 * 100); return `<div class="pxd-b" title="${x.k} : ${Math.round(x.s.caf)} mg"><i style="height:${h}%;background:var(--${x.s.caf > 400 ? "bad" : "accent"})"></i><span>${parseKey(x.k).toLocaleDateString("fr-FR", { weekday: "narrow" })}</span></div>` }).join("");
  const notes = [];
  if (s.caf > 400) notes.push("Plus de 400 mg aujourd'hui : au-delà de la limite quotidienne jugée sans risque par l'EFSA pour un adulte.");
  if (s.maxOne > 200) notes.push("Une boisson dépasse 200 mg en une prise : au-delà de la dose unique jugée sans risque par l'EFSA.");
  if (s.late > 0) notes.push(`${Math.round(s.late)} mg après 16 h. Selon l'EFSA, 100 mg près du coucher peuvent déjà affecter le sommeil chez certains adultes.`);
  const custom = PXD.custom ? `<div class="fgrid pxd-form">
      <label>Nom<input id="pxd-n" type="text" placeholder="Ex. Monster Ultra"></label>
      <label>Volume (ml)<input id="pxd-ml" type="number" inputmode="decimal" placeholder="500"></label>
      <label>Caféine (mg)<input id="pxd-caf" type="number" inputmode="decimal" placeholder="0"></label>
      <label>Calories (kcal)<input id="pxd-kcal" type="number" inputmode="decimal" placeholder="0"></label>
      <label>Sucres (g)<input id="pxd-sug" type="number" inputmode="decimal" placeholder="0"></label>
      <label>Protéines (g)<input id="pxd-prot" type="number" inputmode="decimal" placeholder="0"></label>
    </div><div class="row"><button class="btn" data-pxdsave="1">Ajouter cette boisson</button><button class="btn ghost" data-pxdcustom="0">Annuler</button></div>` : "";
  return `<section class="card pxd"><div class="waterhead"><h2 class="ttl"><img class="ico" src="icons/i-drop.webp" alt="">Boissons et caféine</h2><span class="meta num"><b class="big" style="color:var(--${cafCol})">${Math.round(s.caf)}</b> / 400 mg</span></div>
    <div class="pxd-kpi"><div><span class="lbl">Hydratation</span><b class="num">${fmt(s.hydra / 1000, 2)} L</b><span class="meta">eau ${fmt(s.water / 1000, 2)} L + autres ${fmt(s.ml / 1000, 2)} L</span></div>
      <div><span class="lbl">Calories boissons</span><b class="num">${Math.round(s.kcal)} kcal</b><span class="meta">déjà incluses dans le total du jour</span></div>
      <div><span class="lbl">Sucres boissons</span><b class="num">${Math.round(s.sug)} g</b><span class="meta">${s.last ? "dernière caféine " + s.last : "pas de caféine"}</span></div></div>
    ${notes.length ? `<div class="pxd-notes">${notes.map(n => `<p class="meta">${esc(n)}</p>`).join("")}</div>` : ""}
    ${list}
    <details${PXD.open ? " open" : ""} class="pxd-add"><summary data-pxdtoggle="1">+ Ajouter une boisson</summary><div class="chips">${chips}<button class="chip" data-pxdcustom="1">Autre boisson…</button></div>${custom}</details>
    ${PXD.msg ? `<p class="meta">${esc(PXD.msg)}</p>` : ""}
    <div class="pxd-week"><div class="pxd-bars">${bars}</div><div class="meta">7 derniers jours : moyenne ${Math.round(W.avg)} mg/jour · max ${Math.round(W.max)} mg · ${W.over} jour${W.over > 1 ? "s" : ""} au-dessus de 400 mg · caféine après 16 h ${W.lateDays} jour${W.lateDays > 1 ? "s" : ""} · ${Math.round(W.kcal)} kcal et ${Math.round(W.sug)} g de sucres venus des boissons.</div></div>
    <p class="meta" style="font-size:.74rem">Valeurs typiques, pas des mesures : ${[...new Set(PXD_PRESETS.filter(p => p.src).map(p => PXD_SRC[p.src]))].join(" ; ")}. Repère : 400 mg/jour et 200 mg par prise (EFSA, adulte en bonne santé, hors grossesse).</p></section>`;
}
(function(){
  const _w = waterCardHTML;
  waterCardHTML = function(k){ return _w(k) + drinksCardHTML(k) };
})();
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-pxdadd],[data-pxddel],[data-pxdcustom],[data-pxdsave],[data-pxdtoggle]"); if (!t) return;
  if (t.dataset.pxdtoggle) { PXD.open = !t.closest("details").open; return }
  e.preventDefault(); e.stopImmediatePropagation();
  if (t.dataset.pxdadd) { const p = PXD_PRESETS.find(x => x.k === t.dataset.pxdadd); if (p) { PXD.open = true; pxdAdd(p) } return }
  if (t.dataset.pxddel) { pxdDel(t.dataset.pxddel); return }
  if (t.dataset.pxdcustom) { PXD.custom = t.dataset.pxdcustom === "1"; PXD.open = true; render(); return }
  if (t.dataset.pxdsave) {
    const v = id => (document.getElementById(id) || {}).value || "";
    const n = v("pxd-n").trim(), ml = num(v("pxd-ml"));
    if (!n || !ml) { PXD.msg = "Indique au moins le nom et le volume."; render(); return }
    PXD.custom = false; pxdAdd({ n, ml, caf: v("pxd-caf"), kcal: v("pxd-kcal"), sug: v("pxd-sug"), prot: v("pxd-prot") });
  }
}, true);
window.__pxd = { day: pxdDay, week: pxdWeek, add: pxdAdd, del: pxdDel, presets: PXD_PRESETS };
/* coach analyste : ajoute la caféine aux constats du jour */
if (typeof pxcToday === "function") { const _pt = pxcToday; pxcToday = function(k){ const out = _pt(k) || [], s = pxdDay(k);
  if (s.caf > 400) out.push(["bad", "Caféine", `${Math.round(s.caf)} mg aujourd'hui.`, "Au-delà de 400 mg/jour (repère EFSA). Remplace la prochaine boisson caféinée par de l'eau."]);
  else if (s.late >= 100) out.push(["warn", "Caféine tardive", `${Math.round(s.late)} mg après 16 h.`, "Selon l'EFSA, 100 mg près du coucher peuvent déjà gêner le sommeil. Avance ta dernière boisson caféinée."]);
  return out } }
