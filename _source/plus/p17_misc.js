/* ===== Pas de zoom + nouveaux exercices (V-squat, curl inversé poulie basse) ===== */
(function(){
  // 1) iOS zoome automatiquement sur un champ dont le texte fait moins de 16 px : tous les champs passent à 16 px (voir CSS).
  // 2) Pincement et double-tap : bloqués.
  try {
    let m = document.querySelector('meta[name="viewport"]');
    if (!m) { m = document.createElement("meta"); m.name = "viewport"; document.head.appendChild(m) }
    m.setAttribute("content", "width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover");
  } catch (e) {}
  ["gesturestart", "gesturechange", "gestureend"].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
  document.addEventListener("touchmove", e => { if (e.touches && e.touches.length > 1) e.preventDefault() }, { passive: false });
  let last = 0;
  document.addEventListener("touchend", e => { const n = Date.now(); if (n - last < 300 && !(e.target.closest && e.target.closest("input,textarea,select"))) e.preventDefault(); last = n }, { passive: false });
})();
function pxAddLib(id, n, pat, mus, eq, rest, kind, icon){ if (!LIB[id]) LIB[id] = { id, n, pat, mus, eq, rest, time: kind === "time", bw: kind === "bw", icon } }
pxAddLib("v-squat", "V-squat (machine)", "quad", "jambes", "machine", 120, "", "hack");
pxAddLib("curl-inverse-poulie", "Curl inversé à la poulie basse", "bi_n", "biceps", "poulie", 75, "", (LIB["curl-poulie"] || {}).icon || "curl");
// ton « V squat » déjà saisi comme exercice personnalisé compte désormais pour les bons muscles
if (!AT_EX["x-v-squat"]) AT_EX["x-v-squat"] = AT_PAT.quad;
