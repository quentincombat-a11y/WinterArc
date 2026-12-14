/* =====================================================================
   3D2Y — DESIGN SYSTEM « EMERALD EDITION » : thème clair par défaut
   Une seule fois : le thème passe en Clair (nouvelle identité). Le choix
   reste modifiable dans Profil › Personnalisation (Clair, Sombre,
   Automatique) et il est enregistré avec les préférences synchronisées.
   ===================================================================== */
(function(){ let n = 0; const t = setInterval(() => { n++; if (n > 120) { clearInterval(t); return }
  if (state.status !== "ready" || !state.prefs) return; clearInterval(t);
  const P = rfPrefs(); if (P.ds24) return;
  rfSafe(() => logChange("Apparence : nouvelle identité Emerald", P.theme || "sombre (défaut)", "clair", "manuel"));
  rfSetPref({ theme: "light", ds24: 1 }).then(() => rfApplyTheme()) }, 800) })();
/* couleur de la barre d'état iPhone selon le thème */
(function(){ const m = document.querySelector('meta[name="theme-color"]') || document.head.appendChild(Object.assign(document.createElement("meta"), { name: "theme-color" }));
  const upd = () => { m.content = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#F7F9F6" }; upd(); setInterval(upd, 1500) })();
