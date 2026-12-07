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
  nocco: "NOCCO, fiche produit France (330 ml : 180 mg de caféine, 12 kcal, 3 000 mg de BCAA)",
  est: "estimation moyenne, à corriger selon l'étiquette"
};
/* valeurs pour 100 ml ; q = quantité proposée par défaut (cl) ; abv = degré d'alcool */
const PXD_PRESETS = [
  { k: "eau", n: "Eau", kind: "eau", q: 25 },
  { k: "cafe", n: "Café", caf: 45, kcal: 1, q: 20, src: "efsa" },
  { k: "expresso", n: "Expresso", caf: 133, kcal: 2, q: 6, src: "efsa" },
  { k: "cafelait", n: "Café au lait", caf: 32, kcal: 44, prot: 2.4, sug: 4, q: 25, src: "est" },
  { k: "the", n: "Thé", caf: 23, kcal: 1, q: 25, src: "efsa" },
  { k: "monster", n: "Monster", caf: 32, kcal: 47, sug: 11, q: 50, src: "monster" },
  { k: "monster0", n: "Monster sans sucre", caf: 32, kcal: 2, sug: 0, q: 50, src: "monster" },
  { k: "redbull", n: "Red Bull", caf: 32, kcal: 46, sug: 11, q: 25, src: "efsa" },
  { k: "redbull0", n: "Red Bull sans sucre", caf: 32, kcal: 3, sug: 0, q: 25, src: "efsa" },
  { k: "nocco", n: "NOCCO BCAA", caf: 180 / 3.3, kcal: 12 / 3.3, prot: 3 / 3.3, sug: 0, q: 33, src: "nocco" },
  { k: "coca", n: "Coca-Cola", caf: 10, kcal: 42, sug: 10.6, q: 33, src: "coca" },
  { k: "coca0", n: "Coca zéro", caf: 10, kcal: 0.3, sug: 0, q: 33, src: "est" },
  { k: "soda", n: "Autre soda sucré", kcal: 40, sug: 10, q: 33, src: "est" },
  { k: "icetea", n: "Thé glacé", caf: 8, kcal: 19, sug: 4.3, q: 33, src: "est" },
  { k: "jus", n: "Jus de fruits", kcal: 44, prot: 0.7, sug: 9, q: 25, src: "est" },
  { k: "lait", n: "Lait demi-écrémé", kcal: 46, prot: 3.3, sug: 4.8, q: 25, src: "est" },
  { k: "biere", n: "Bière", kind: "alc", abv: 5, q: 25 },
  { k: "vin", n: "Vin", kind: "alc", abv: 12, q: 12 },
  { k: "alcfort", n: "Alcool fort", kind: "alc", abv: 40, q: 4 }
];
const PXD = { open: false, custom: false, msg: "", pick: null, unit: "cl" };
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
  const wd = L.filter(x => x.kind === "eau"), water = Math.max(0, (num(d.glasses) || 0) * 250 - wd.reduce((a, x) => a + (x.u || 0) * 250, 0) + wd.reduce((a, x) => a + pxdNum(x.ml), 0));
  return { caf, kcal, sug, ml, water, hydra: water + ml, last, late, maxOne, n: L.length };
}
function pxdWeek(k){
  const days = [...Array(7)].map((_, i) => addDays(k, i - 6)), S = days.map(x => ({ k: x, s: pxdDay(x) }));
  const withCaf = S.filter(x => x.s.caf > 0);
  return { S, avg: S.reduce((a, x) => a + x.s.caf, 0) / 7, max: Math.max(0, ...S.map(x => x.s.caf)), over: S.filter(x => x.s.caf > 400).length,
    lateDays: S.filter(x => x.s.late > 0).length, kcal: S.reduce((a, x) => a + x.s.kcal, 0), sug: S.reduce((a, x) => a + x.s.sug, 0), cafDays: withCaf.length };
}
function pxdFromPreset(p, ml){
  const f = ml / 100, o = { k: p.k, n: p.n, ml, kind: p.kind || "bois", src: p.src };
  if (o.kind === "eau") o.u = ml / 250;
  else if (o.kind === "alc") { o.abv = p.abv; o.u = Math.max(0.5, Math.round(ml * p.abv / 100 * 0.789 / 10 * 2) / 2) } // verres standard de 10 g d'alcool, arrondis au demi
  else ["caf", "kcal", "prot", "sug"].forEach(x => { if (p[x] != null) o[x] = Math.round(p[x] * f * 10) / 10 });
  return o;
}
async function pxdAdd(p){
  const k = state.sel, d = Object.assign({}, day(k)), x = { id: uid(), k: p.k || "perso", n: p.n, ml: pxdNum(p.ml), kind: p.kind || "bois",
    t: k === todayKey() ? pxdHM() : "" };
  if (x.kind === "eau") {
    // le compteur de verres reste entier : on ajoute le nombre de verres arrondi, et on garde le volume exact pour l'hydratation
    x.u = Math.max(0, Math.round(x.ml / 250)); if (x.u) d.glasses = (num(d.glasses) || 0) + x.u;
  }
  else if (x.kind === "alc") { x.u = p.u || 1; if (p.abv) x.abv = p.abv; d.alcohol = (num(d.alcohol) || 0) + x.u }
  else {
    ["caf", "kcal", "prot", "sug"].forEach(f => { if (p[f] != null) x[f] = pxdNum(p[f]) });
    if (p.src) x.src = p.src;
    if (x.kcal) d.kcal = String(Math.round(((num(d.kcal) || 0) + x.kcal) * 10) / 10);
    if (x.prot) d.prot = String(Math.round(((num(d.prot) || 0) + x.prot) * 10) / 10);
  }
  d.drinks = (d.drinks || []).concat([x]); d.updated = Date.now();
  await save("days", k, d); PXD.msg = `${x.n} · ${fmt(x.ml / 10, x.ml % 10 ? 1 : 0)} cl ajouté.`; render();
}
async function pxdDel(id){
  const k = state.sel, d = Object.assign({}, day(k)), x = (d.drinks || []).find(y => y.id === id); if (!x) return;
  if (x.kind === "eau") { const g = Math.max(0, (num(d.glasses) || 0) - (x.u || 0)); if (g) d.glasses = g; else delete d.glasses }
  else if (x.kind === "alc") { const a = Math.max(0, (num(d.alcohol) || 0) - (x.u || 1)); if (a) d.alcohol = a; else delete d.alcohol }
  else {
    if (x.kcal) { const v = Math.max(0, Math.round(((num(d.kcal) || 0) - x.kcal) * 10) / 10); if (v) d.kcal = String(v); else delete d.kcal }
    if (x.prot) { const v = Math.max(0, Math.round(((num(d.prot) || 0) - x.prot) * 10) / 10); if (v) d.prot = String(v); else delete d.prot }
  }
  d.drinks = (d.drinks || []).filter(y => y.id !== id); if (!d.drinks.length) delete d.drinks; d.updated = Date.now();
  await save("days", k, d); PXD.msg = ""; render();
}
function drinksCardHTML(k){
  const s = pxdDay(k), W = pxdWeek(k), d = day(k), L = d.drinks || [];
  const cafCol = s.caf > 400 ? "bad" : s.caf > 300 ? "warn" : "fg";
  const chips = PXD_PRESETS.map(p => `<button class="chip${PXD.pick === p.k ? " on" : ""}" data-pxdpick="${p.k}">${esc(p.n)}</button>`).join("");
  const pk = PXD_PRESETS.find(p => p.k === PXD.pick);
  const qty = pk ? `<div class="pxd-qty"><b>${esc(pk.n)}</b><div class="pxd-qrow"><input id="pxd-q" type="text" inputmode="decimal" value="${PXD.unit === "L" ? fmt(pk.q / 100, 2) : pk.q}" aria-label="Quantité bue"><div class="seg"><button class="${PXD.unit === "cl" ? "on" : ""}" data-pxdunit="cl">cl</button><button class="${PXD.unit === "L" ? "on" : ""}" data-pxdunit="L">L</button></div><button class="btn" data-pxdok="1">Ajouter</button></div><span class="meta">${pk.kind === "alc" ? pk.abv + " % vol. · compté dans ton suivi d'alcool" : pk.kind === "eau" ? "Ajoute les verres au compteur d'eau" : [pk.caf ? fmt(pk.caf, pk.caf % 1 ? 1 : 0) + " mg de caféine" : "sans caféine", pk.kcal != null ? fmt(pk.kcal, pk.kcal % 1 ? 1 : 0) + " kcal" : "", pk.sug != null ? pk.sug + " g de sucres" : ""].filter(Boolean).join(" · ") + " pour 100 ml"}</span></div>` : "";
  const list = L.length ? `<div class="pxd-list">${L.map(x => `<div class="pxd-it"><span class="num meta">${x.t || "—"}</span><span><b>${esc(x.n)}</b><span class="meta"> ${fmt(pxdNum(x.ml) / 10, pxdNum(x.ml) % 10 ? 1 : 0)} cl${x.caf ? " · " + Math.round(x.caf) + " mg caféine" : ""}${x.kind === "bois" && x.kcal ? " · " + Math.round(x.kcal) + " kcal" : ""}${x.kind === "alc" ? " · " + fmt(x.u, x.u % 1 ? 1 : 0) + " verre" + (x.u > 1 ? "s" : "") + " standard d'alcool" : ""}</span></span><button class="linkbtn" data-pxddel="${x.id}" aria-label="Supprimer ${esc(x.n)}">×</button></div>`).join("")}</div>` : `<p class="meta">Aucune boisson enregistrée ce jour.</p>`;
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
    <details${PXD.open ? " open" : ""} class="pxd-add"><summary data-pxdtoggle="1">+ Ajouter une boisson</summary><div class="chips">${chips}<button class="chip" data-pxdcustom="1">Autre boisson…</button></div>${qty}${custom}</details>
    ${PXD.msg ? `<p class="meta">${esc(PXD.msg)}</p>` : ""}
    <div class="pxd-week"><div class="pxd-bars">${bars}</div><div class="meta">7 derniers jours : moyenne ${Math.round(W.avg)} mg/jour · max ${Math.round(W.max)} mg · ${W.over} jour${W.over > 1 ? "s" : ""} au-dessus de 400 mg · caféine après 16 h ${W.lateDays} jour${W.lateDays > 1 ? "s" : ""} · ${Math.round(W.kcal)} kcal et ${Math.round(W.sug)} g de sucres venus des boissons.</div></div>
    <p class="meta" style="font-size:.74rem">Valeurs typiques, pas des mesures : ${[...new Set(PXD_PRESETS.filter(p => p.src).map(p => PXD_SRC[p.src]))].join(" ; ")}. Repère : 400 mg/jour et 200 mg par prise (EFSA, adulte en bonne santé, hors grossesse).</p></section>`;
}
(function(){
  const _w = waterCardHTML;
  waterCardHTML = function(k){ return _w(k) + drinksCardHTML(k) };
})();
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-pxdadd],[data-pxddel],[data-pxdcustom],[data-pxdsave],[data-pxdtoggle],[data-pxdpick],[data-pxdunit],[data-pxdok]"); if (!t) return;
  if (t.dataset.pxdtoggle) { PXD.open = !t.closest("details").open; return }
  e.preventDefault(); e.stopImmediatePropagation();
  if (t.dataset.pxdpick) { PXD.pick = PXD.pick === t.dataset.pxdpick ? null : t.dataset.pxdpick; PXD.custom = false; PXD.open = true; PXD.msg = ""; render(); setTimeout(() => { const i = document.getElementById("pxd-q"); if (i) { i.focus(); i.select() } }, 30); return }
  if (t.dataset.pxdunit) { const i = document.getElementById("pxd-q"), v = i ? num(i.value) : null; PXD.unit = t.dataset.pxdunit; render(); const j = document.getElementById("pxd-q"); if (j && v != null) j.value = PXD.unit === "L" ? fmt(v / 100, 2) : fmt(v * 100, 0); return }
  if (t.dataset.pxdok) { const p = PXD_PRESETS.find(x => x.k === PXD.pick), v = num((document.getElementById("pxd-q") || {}).value || "");
    if (!p || !v || v <= 0) { PXD.msg = "Indique la quantité bue."; render(); return }
    const ml = Math.round(PXD.unit === "L" ? v * 1000 : v * 10); if (ml > 5000) { PXD.msg = "Quantité trop grande : vérifie l'unité (cl ou L)."; render(); return }
    PXD.pick = null; pxdAdd(pxdFromPreset(p, ml)); return }
  if (t.dataset.pxdadd) { const p = PXD_PRESETS.find(x => x.k === t.dataset.pxdadd); if (p) { PXD.open = true; pxdAdd(pxdFromPreset(p, p.q * 10)) } return }
  if (t.dataset.pxddel) { pxdDel(t.dataset.pxddel); return }
  if (t.dataset.pxdcustom) { PXD.custom = t.dataset.pxdcustom === "1"; PXD.open = true; render(); return }
  if (t.dataset.pxdsave) {
    const v = id => (document.getElementById(id) || {}).value || "";
    const n = v("pxd-n").trim(), ml = num(v("pxd-ml"));
    if (!n || !ml) { PXD.msg = "Indique au moins le nom et le volume."; render(); return }
    PXD.custom = false; pxdAdd({ n, ml, caf: v("pxd-caf"), kcal: v("pxd-kcal"), sug: v("pxd-sug"), prot: v("pxd-prot") });
  }
}, true);
window.__pxd = { day: pxdDay, week: pxdWeek, add: pxdAdd, del: pxdDel, presets: PXD_PRESETS, fromPreset: pxdFromPreset };
/* coach analyste : ajoute la caféine aux constats du jour */
if (typeof pxcToday === "function") { const _pt = pxcToday; pxcToday = function(k){ const out = _pt(k) || [], s = pxdDay(k);
  if (s.caf > 400) out.push(["bad", "Caféine", `${Math.round(s.caf)} mg aujourd'hui.`, "Au-delà de 400 mg/jour (repère EFSA). Remplace la prochaine boisson caféinée par de l'eau."]);
  else if (s.late >= 100) out.push(["warn", "Caféine tardive", `${Math.round(s.late)} mg après 16 h.`, "Selon l'EFSA, 100 mg près du coucher peuvent déjà gêner le sommeil. Avance ta dernière boisson caféinée."]);
  return out } }
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target && e.target.id === "pxd-q") { e.preventDefault(); const b = document.querySelector("[data-pxdok]"); if (b) b.click() } }, true);
