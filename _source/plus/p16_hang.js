/* ===== Suspension à la barre (dead hang) + muscles des exercices personnalisés ===== */
/* Suspension passive : surtout les fléchisseurs des avant-bras (la prise) ; dos, épaules et gainage en stabilisation légère. */
LIB["suspension"] = { id: "suspension", n: "Suspension à la barre", pat: "", mus: "avant-bras", eq: "barre de traction", rest: 90, time: true, bw: true, icon: "" };
AT_EX["suspension"] = "fa_flex:1 lats:.25 teres_maj:.25 trap_inf:.25 rhomb:.25 rectus:.25";
const PXM = { id: "" };
function pxhBest(){
  let best = 0, when = "";
  Object.entries(state.sessions || {}).forEach(([k, s]) => { Object.entries((s && s.ex) || {}).forEach(([id, cur]) => {
    if (!cur || (id !== "suspension" && cur.alt !== "suspension")) return;
    (cur.sets || []).forEach(x => { const v = num(x && x.r); if (v && v > best) { best = v; when = k } });
  }) });
  return { best, when };
}
async function pxhAddHang(){
  const b = sessionBody(); b.extra = (b.extra || []).slice();
  const already = Object.values(b.ex || {}).some(c => c && c.alt === "suspension") || (b.ex && b.ex.suspension);
  if (already) { PXL.msg = "La suspension est déjà dans la séance."; render(); return }
  if (!b.type) b.type = plannedType(state.sel) || "";
  const P = PROGRAM[b.type], last = b.extra.length ? b.extra[b.extra.length - 1].id : (P && P.ex && P.ex.length ? P.ex[P.ex.length - 1].id : "");
  const id = "e-" + Date.now().toString(36);
  b.extra.push({ id, after: last, t: "1×max" });
  b.ex[id] = { alt: "suspension", sets: [], n: 1 };
  await save("sessions", state.sel, b); PXL.sessOpen = true; render();
  setTimeout(() => { const el = document.querySelector(`[data-exopen="${id}"]`) || [...document.querySelectorAll(".ex-name")].find(e => e.textContent.indexOf("Suspension") >= 0); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }) }, 80);
}
function pxhBtnHTML(){
  const r = pxhBest();
  return `<button class="btn ghost" data-pxhang="1">+ Suspension à la barre${r.best ? ` · record ${r.best} s` : ""}</button>`;
}
/* bouton dans « Ajouter à cette séance » et dans le résumé */
(function(){
  const _c = pxsComboHTML;
  pxsComboHTML = function(body, k, s){ return _c(body, k, s).replace('<button class="btn ghost" data-sesscat="cardio">+ Cardio</button>', pxhBtnHTML() + '<button class="btn ghost" data-sesscat="cardio">+ Cardio</button>') };
  const _s = pxlSessSummaryHTML;
  pxlSessSummaryHTML = function(){ return _s().replace('<div class="row pxl-more">', '<div class="row pxl-more">' + pxhBtnHTML()) };
})();
/* exercice sans muscles connus : bouton pour les indiquer */
(function(){
  const _e = exChipsHTML;
  exChipsHTML = function(id){
    const h = _e(id); if (h) return h;
    return `<span class="mchips"><span class="mchip ask" role="button" tabindex="0" data-pxmus="${esc(id)}">+ indiquer les muscles travaillés</span></span>`;
  };
})();
function pxmOverlayHTML(){
  if (!PXM.id || atl.edit !== PXM.id) { PXM.id = ""; return "" }
  return `<div class="pxm-ov" role="dialog" aria-modal="true" aria-label="Muscles travaillés"><div class="pxm-box card"><h2>Muscles travaillés</h2>
    <p class="meta" style="margin:0 0 6px">Ajoute chaque muscle avec son niveau : principal (le muscle qui travaille le plus), secondaire ou stabilisateur. L'atlas, la récupération et le volume par muscle en tiendront compte.</p>
    ${atEditorHTML(PXM.id)}</div></div>`;
}
(function(){
  const _r = render;
  render = function(){
    const out = _r.apply(this, arguments);
    const old = document.querySelector(".pxm-ov"); if (old) old.remove();
    const h = pxmOverlayHTML(); if (h) (document.getElementById("app") || document.body).insertAdjacentHTML("beforeend", h); document.body.classList.toggle("pxm-open", !!h);
    return out;
  };
})();
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-pxmus],[data-pxhang],.pxm-ov"); if (!t) return;
  if (t.classList.contains("pxm-ov")) { if (e.target === t) { atl.edit = ""; PXM.id = ""; render() } return }
  e.preventDefault(); e.stopImmediatePropagation();
  if (t.dataset.pxmus) { PXM.id = t.dataset.pxmus; atl.edit = PXM.id; atl.draft = null; render(); return }
  if (t.dataset.pxhang) { pxhAddHang(); return }
}, true);
window.__pxh = { best: pxhBest, add: pxhAddHang };
