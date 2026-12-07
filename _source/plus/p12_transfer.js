/* ===== Transfert complet entre versions (export brut de toutes les collections + import dans la version publique) ===== */
const PXT_SKIP = ["backups", "photos", "offcache"]; // backups/photos pointent vers des fichiers propres à la version privée ; offcache = simple cache
function pxtCollections(){ return ["days","sessions","planning","bodychecks"].concat(EXTRA_COLLS.filter(c => !PXT_SKIP.includes(c))) }
function pxtPayload(){
  const colls = {};
  pxtCollections().forEach(c => { const o = state[c] || {}; if (Object.keys(o).length) colls[c] = clone(o) });
  const settings = {};
  if (state.settings && Object.keys(state.settings).length) settings.swaps = clone(state.settings);
  if (state.profile && Object.keys(state.profile).length) settings.profile = clone(state.profile);
  if (Object.keys(settings).length) colls.settings = settings;
  const count = Object.values(colls).reduce((n, o) => n + Object.keys(o).length, 0);
  return { format: "3d2y-transfert", v: 1, exporte_le: new Date().toISOString(), documents: count, collections: colls };
}
function pxtExport(){ downloadFile("3d2y-transfert-" + todayKey() + ".json", JSON.stringify(pxtPayload())) }
const PXT = { busy: false, msg: "" };
function pxTransferHTML(){
  const canImport = !!window.WA_CONFIG || !!window.PXT_ALLOW_IMPORT; // version publique, ou copie de travail
  return `<div class="row"><button class="btn ghost" data-pxtexport="1">Exporter pour transfert (tout)</button>${canImport ? `<label class="btn ghost" style="cursor:pointer">Importer un transfert<input type="file" id="pxt-file" accept=".json,application/json" hidden></label>` : ""}</div>
  <span class="meta">${PXT.msg ? esc(PXT.msg) : (canImport ? "Importe ici le fichier « 3d2y-transfert » exporté depuis l'autre version : journées, séances, planning, séances perso, plans, aliments, recettes, mesures et historique. Les photos ne sont pas transférées." : "Crée un fichier avec toutes tes données pour les importer dans la version publique.")}</span>`;
}
async function pxtImport(file){
  if (PXT.busy) return; PXT.busy = true; PXT.msg = "Import en cours…"; render();
  try {
    const d = JSON.parse(await file.text());
    if (!d || d.format !== "3d2y-transfert" || !d.collections) throw new Error("Ce fichier n'est pas un transfert 3D2Y.");
    // sauvegarde locale de l'état actuel avant toute écriture
    const before = {}; pxtCollections().concat(["settings"]).forEach(c => before[c] = clone(state[c] || {}));
    before.profile = clone(state.profile || {});
    try { idbSet("pre-import-" + Date.now(), before) } catch (e) {}
    let n = 0, kept = 0;
    for (const [c, docs] of Object.entries(d.collections)) {
      if (PXT_SKIP.includes(c)) continue;
      for (const [id, data] of Object.entries(docs || {})) {
        if (c === "settings") {
          if (id === "profile") { if (state.db) await state.db.doc("settings/profile").set(clone(data)); state.profile = data; try { applyProfile() } catch (e) {} n++; }
          else if (id === "swaps") { if (state.db) await state.db.doc("settings/swaps").set(clone(data)); state.settings = data; n++; }
          continue;
        }
        if (!state[c]) state[c] = {};
        if (!EXTRA_COLLS.includes(c) && !["days","sessions","planning","bodychecks"].includes(c)) EXTRA_COLLS.push(c);
        const cur = state[c][id];
        if (cur && (cur.updated || 0) > (data.updated || 0)) { kept++; continue } // une saisie plus récente déjà présente ici est gardée
        await putDoc(c, id, data); n++;
      }
    }
    try { if (typeof registerCustoms === "function") registerCustoms() } catch (e) {}
    PXT.msg = `Import terminé : ${n} éléments importés` + (kept ? `, ${kept} gardés car plus récents ici` : "") + `. Fichier exporté le ${new Date(d.exporte_le).toLocaleString("fr-FR")}.`;
  } catch (e) { PXT.msg = "Import impossible : " + (e && e.message || e) }
  finally { PXT.busy = false; render() }
}
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest("[data-pxtexport]"); if (!t) return; e.preventDefault(); e.stopImmediatePropagation(); pxtExport() }, true);
document.addEventListener("change", e => { if (e.target && e.target.id === "pxt-file" && e.target.files && e.target.files[0]) { const f = e.target.files[0]; e.target.value = ""; pxtImport(f) } }, true);
window.__pxt = { payload: pxtPayload, importFile: pxtImport };
