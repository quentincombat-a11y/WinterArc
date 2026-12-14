/* =====================================================================
   3D2Y — POSITION DU MENU (déc. 2026)
   Dans l'app Claude, la page est affichée sous le bandeau de Claude et le
   bas de l'écran peut être masqué : le menu se place alors EN HAUT par
   défaut, où il ne peut pas être coupé. Ailleurs (Safari, écran d'accueil),
   il reste en bas. Réglable dans Profil › Personnalisation, par appareil.
   ===================================================================== */
const NAVP = { embedded: (() => { try { return window.self !== window.top } catch (e) { return true } })() };
function navPos(){ try { const v = localStorage.getItem("3d2y-navpos"); if (v === "haut" || v === "bas") return v } catch (e) {} return NAVP.embedded ? "haut" : "bas" }
function navApply(){ document.body.classList.toggle("navtop", navPos() === "haut");
  /* menu en bas : rester au-dessus de la partie réellement visible (barres d'outils, clavier) */
  const vv = window.visualViewport; const gap = vv ? Math.max(0, Math.round(window.innerHeight - (vv.offsetTop + vv.height))) : 0;
  document.documentElement.style.setProperty("--vvgap", gap + "px") }
navApply(); setInterval(navApply, 1500);
if (window.visualViewport) { visualViewport.addEventListener("resize", navApply); visualViewport.addEventListener("scroll", navApply) }
window.addEventListener("resize", navApply);
(function(){ const _p = rfPersoHTML; rfPersoHTML = function(){ const p = navPos(); return _p().replace(/<\/section>\s*$/, () => `<span class="lbl">Position du menu</span><div class="chips">${[["haut", "En haut"], ["bas", "En bas"]].map(([v, l]) => `<button class="chip${p === v ? " on" : ""}" data-navpos="${v}">${l}</button>`).join("")}</div><span class="meta">${NAVP.embedded ? "Dans l'app Claude, le bas de l'écran peut être masqué : « En haut » évite que le menu soit coupé." : "En bas, la hauteur se règle dans Réglages."} Réglage propre à cet appareil.</span></section>`) } })();
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-navpos]"); if (!t) return; e.preventDefault(); e.stopImmediatePropagation(); try { localStorage.setItem("3d2y-navpos", t.dataset.navpos) } catch (x) {} navApply(); render() }, true);
