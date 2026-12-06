/* ===== Accueil réordonné : saisie rapide en haut, séance ensuite, analyses et coach en bas =====
   Aucune carte n'est supprimée : les cartes existantes sont seulement remises dans cet ordre. */
function pxhQuickHTML(){
  const k = state.sel, d = day(k), g = num(d.glasses) || 0, gt = glassTarget(k), slots = Math.max(gt, g) + (g >= gt ? 1 : 0);
  const glasses = [...Array(slots)].map((_, i) => `<button class="gl ${i < g ? "" : "empty"} ${i >= gt && i >= g ? "extra" : ""}" data-glass="${i + 1}" aria-label="${i + 1} verre${i ? "s" : ""}"><img src="icons/i-glass-${i < g ? "full" : "empty"}.webp" alt=""></button>`).join("");
  return `<section class="card pxquick"><div class="waterhead"><h2 class="ttl"><img class="ico" src="icons/i-drop.webp" alt="">Eau</h2><span class="meta num"><b class="big" style="color:var(--${g >= gt ? "good" : "fg"})">${g}</b> / ${gt} verres · ${fmt(g * 0.25, g % 4 ? 2 : 0)} L</span></div>
    <div class="water" role="group" aria-label="Verres d'eau bus">${glasses}</div>
    <div class="pxq-btns"><button class="btn" data-quickmeal="1">+ Repas</button><button class="btn ghost" data-step="glasses" data-d="1">+ Verre d'eau</button><button class="btn ghost" data-pxhdrink="1">+ Boisson</button></div></section>`;
}
function pxhRank(el){
  const c = el.classList, h = el.outerHTML;
  if (c.contains("notice") || h.indexOf('class="notice"') >= 0 && !c.contains("hcard")) return 0;
  if (c.contains("pxquick")) return 1;
  if (c.contains("sesscard")) return 2;
  if (c.contains("pxtoday")) return 3;               // séance du plan du jour (course, vélo, muscu…)
  if (h.indexOf('data-quickmeal') >= 0 && h.indexOf("Nutrition") >= 0) return 4;
  if (h.indexOf("Poids · moyenne") >= 0) return 5;
  if (c.contains("tiles")) return 6;
  if (c.contains("pxchome")) return 8;               // coach, régularité de la semaine
  if (h.indexOf("notif") >= 0 && !c.contains("hcard")) return 9;
  return 7;                                          // tout autre bloc, avant le coach
}
(function(){
  const _va = viewAccueil;
  viewAccueil = function(){
    const h = _va();
    try {
      const tp = document.createElement("template"); tp.innerHTML = pxhQuickHTML() + h;
      const els = [...tp.content.children].map((el, i) => ({ el, i, r: pxhRank(el) }));
      els.sort((a, b) => a.r - b.r || a.i - b.i);
      return els.map(x => x.el.outerHTML).join("");
    } catch (e) { console.warn(e); return h }
  };
})();
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-pxhdrink]"); if (!t) return; e.preventDefault(); e.stopImmediatePropagation();
  if (typeof PXD === "object") { PXD.open = true; PXD.pick = null }
  state.tab = "jour"; render(); setTimeout(() => { const c = document.querySelector(".pxd"); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" }) }, 60) }, true);
