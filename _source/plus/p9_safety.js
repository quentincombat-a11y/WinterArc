/* sauvegarde intégrale automatique, une seule fois, avant la première utilisation des nouveautés */
(function(){ const R = "avant nouveautés (décembre 2026)"; let n = 0;
  const t = setInterval(() => { n++; if(n > 120){ clearInterval(t); return }
    if(state.status !== "ready" || !state.loaded || !state.loaded.backups) return; clearInterval(t);
    if(Object.values(state.backups || {}).some(b => b && b.reason === R)) return;
    if(!Object.keys(state.days || {}).length && !Object.keys(state.sessions || {}).length) return;
    makeBackup(R) }, 1000) })();
try{ pxApplyMods() }catch(e){}
window.__px = { pxPlanSave, pxActivePlan, pxICS, pxBuildPlan, pxSearch, pxParseLine, pxGenNutri, pxVdot, pxPaces };
