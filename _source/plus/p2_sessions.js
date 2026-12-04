/* ---------- MES SÉANCES : création de A à Z, modèles, import et export ---------- */
const PXS = { ed: null, msg: "", imp: null, impTxt: "", folder: "", share: "" };
const PX_BLOCKS = [["warm", "Échauffement"], ["main", "Corps de séance"], ["cool", "Retour au calme"]];
const PX_MODES = [["reps", "Charge × reps"], ["bw", "Poids du corps × reps"], ["time", "Durée"], ["dist", "Distance"]];
const PX_COLORS = ["#62BDF6", "#E0524F", "#3FB97B", "#EE9A3E", "#A57CF0", "#F06EAA", "#8A94A6"];
function pxT(e){ const s = e.sets || 1, r = String(e.reps || "").trim();
  if(e.mode === "time") return s + "×" + (r || "30") + " s";
  if(e.mode === "dist") return s + "×" + (r || "400") + " m";
  return s + "×" + (r || "10"); }
function pxNewEx(id){
  const x = PX_DB.map[id] || (LIB[id] ? { id, n: LIB[id].n, cat: "muscu", eq: "" } : null); if(!x) return null;
  pxRegister(PX_DB.map[id]);
  const L = LIB[id] || {}, time = L.time || /etirement|mobilite|gainage|massage/.test(x.cat) && /planche|gainage|hollow|tenu|chaise|etirement|posture|l-sit/.test(PX_NORM(x.n + " " + x.cat));
  return { id, n: x.n, mode: time ? "time" : (L.bw || x.eq === "pdc" ? "bw" : "reps"), sets: x.cat === "etirement" || x.cat === "mobilite" ? 1 : 3, reps: time ? "30" : x.cat === "cardio" ? "20" : "10", load: "", rest: L.rest || (x.cat === "muscu" ? 90 : 45),
    block: x.cat === "echauffement" ? "warm" : x.cat === "etirement" ? "cool" : "main", grp: "", note: "" };
}
function pxEdOpen(id, addEx){
  const c = id && state.customs[id];
  const doc = c ? JSON.parse(JSON.stringify(c)) : { name: "", folder: PXS.folder || "", color: PX_COLORS[0], ex: [], v: 2 };
  doc.ex = (doc.ex || []).map(e => Object.assign({ mode: LIB[e.id] && LIB[e.id].time ? "time" : "reps", reps: (String(e.t || "").split("×")[1] || "").replace(/[^\d–-]/g, "") || "10", load: "", block: "main", grp: "", note: "" }, e));
  (addEx || []).forEach(x => { const e = pxNewEx(x); if(e) doc.ex.push(e) });
  PXS.ed = { id: id || null, doc }; PXS.msg = ""; state.tab = "messeances"; PX.open = ""; PX.addto = "";
}
function pxEstMin(doc){ return Math.round((doc.ex || []).reduce((a, e) => a + (e.sets || 1) * ((e.mode === "time" ? (num(e.reps) || 30) : e.mode === "dist" ? (num(e.reps) || 400) / 4 : 40) + (+e.rest || 60)), 0) / 60) }
function pxEdHTML(){
  const ed = PXS.ed, d = ed.doc, folders = pxFolders();
  const rows = PX_BLOCKS.map(([b, bl]) => { const list = d.ex.map((e, i) => [e, i]).filter(([e]) => (e.block || "main") === b);
    if(!list.length && b !== "main") return "";
    return `<span class="lbl pxblk">${bl}</span>${list.map(([e, i]) => pxEdRow(e, i, d)).join("") || `<p class="meta">Aucun exercice pour l'instant.</p>`}` }).join("");
  return `<section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${ed.id ? "Modifier la séance" : "Nouvelle séance"}</h2><button class="btn ghost" data-pxedclose="1">Fermer</button></div>
    <div class="field"><label for="px-ed-name">Nom</label><input type="text" id="px-ed-name" maxlength="40" value="${pxEsc(d.name)}" placeholder="ex. Pecs lourd, Abdos 15 min"></div>
    <div class="fgrid"><div class="field"><label for="px-ed-folder">Dossier</label><input type="text" id="px-ed-folder" list="px-folders" maxlength="24" value="${pxEsc(d.folder || "")}" placeholder="ex. Salle, Maison"><datalist id="px-folders">${folders.map(f => `<option value="${pxEsc(f)}">`).join("")}</datalist></div>
      <div class="field"><label>Couleur</label><div class="pxcolors">${PX_COLORS.map(c => `<button class="${d.color === c ? "on" : ""}" style="background:${c}" data-pxcolor="${c}" aria-label="Couleur ${c}"></button>`).join("")}</div></div></div></section>
  <section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Exercices</h2><span class="meta">${d.ex.length} exercice${d.ex.length > 1 ? "s" : ""} · environ ${pxEstMin(d)} min</span></div>
    ${rows}
    <button class="btn wide" data-pxpickopen="1">+ Ajouter des exercices</button>
    <span class="meta">Le lien ⛓ regroupe un exercice avec le suivant (superset ou circuit) : enchaîne-les sans repos, le repos se prend après le dernier.</span></section>
  <section class="card">${PXS.msg ? `<span class="notice">${esc(PXS.msg)}</span>` : ""}
    <div class="row"><button class="btn" data-pxedsave="start">Enregistrer et faire maintenant</button><button class="btn ghost" data-pxedsave="save">Enregistrer</button></div></section>`;
}
function pxEdRow(e, i, d){
  const nx = d.ex[i + 1], linked = e.grp && nx && nx.grp === e.grp;
  const u = e.mode === "time" ? "s" : e.mode === "dist" ? "m" : "reps";
  return `<div class="pxed ${e.grp ? "grp" : ""}">
    <div class="pxedh">${pxIcon(PX_DB.map[e.id] || { icon: LIB[e.id] && LIB[e.id].icon, cat: "muscu" })}<b>${e.grp ? `<span class="pxgrp">${esc(e.grp)}</span> ` : ""}${esc(e.n)}</b>
      <span class="pxedctl"><button class="ib" data-pxmv="${i}|-1" aria-label="Monter" ${i ? "" : "disabled"}>↑</button><button class="ib" data-pxmv="${i}|1" aria-label="Descendre" ${i < d.ex.length - 1 ? "" : "disabled"}>↓</button><button class="ib" data-pxdup="${i}" aria-label="Dupliquer">⧉</button><button class="ib" data-pxdel="${i}" aria-label="Retirer">×</button></span></div>
    <div class="pxedf">
      <div class="field"><label>Séries</label><div class="sbctl"><button class="ib" data-pxsets="${i}|-1" aria-label="Une série de moins">−</button><span class="num">${e.sets}</span><button class="ib" data-pxsets="${i}|1" aria-label="Une série de plus">+</button></div></div>
      <div class="field"><label for="pxf-${i}-reps">${u === "reps" ? "Reps" : u === "s" ? "Secondes" : "Mètres"}</label><input type="text" id="pxf-${i}-reps" data-pxf="${i}|reps" inputmode="${u === "reps" ? "text" : "numeric"}" value="${pxEsc(e.reps)}" placeholder="${u === "reps" ? "8-10" : u === "s" ? "45" : "400"}"></div>
      ${e.mode === "reps" ? `<div class="field"><label for="pxf-${i}-load">Charge (kg)</label><input type="text" id="pxf-${i}-load" data-pxf="${i}|load" inputmode="decimal" value="${pxEsc(e.load)}" placeholder="auto"></div>` : ""}
      <div class="field"><label for="pxf-${i}-rest">Repos</label><select id="pxf-${i}-rest" data-pxf="${i}|rest">${[0, 15, 30, 45, 60, 75, 90, 120, 150, 180, 240].map(s => `<option value="${s}" ${+e.rest === s ? "selected" : ""}>${s ? restLabel(s) : "aucun"}</option>`).join("")}</select></div>
    </div>
    <div class="pxedf">
      <div class="field"><label for="pxf-${i}-mode">Mesure</label><select id="pxf-${i}-mode" data-pxf="${i}|mode">${PX_MODES.map(([v, l]) => `<option value="${v}" ${e.mode === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div class="field"><label for="pxf-${i}-block">Bloc</label><select id="pxf-${i}-block" data-pxf="${i}|block">${PX_BLOCKS.map(([v, l]) => `<option value="${v}" ${(e.block || "main") === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      ${i < d.ex.length - 1 ? `<button class="chip ${linked ? "on" : ""}" data-pxlink="${i}" aria-pressed="${!!linked}" title="Enchaîner avec l'exercice suivant">⛓ ${linked ? "Enchaîné" : "Enchaîner"}</button>` : ""}
    </div>
    <input type="text" class="pxnote" data-pxf="${i}|note" value="${pxEsc(e.note)}" placeholder="Note (tempo, prise, réglage machine…)" aria-label="Note pour ${pxEsc(e.n)}">
  </div>`;
}
function pxFolders(){ return [...new Set(Object.values(state.customs || {}).filter(c => c && !c.archived).map(c => c.folder || "").filter(Boolean))].sort() }
function pxRelink(d){ // regroupements consécutifs -> lettres A, B, C…
  let L = 0, prev = ""; const map = {};
  d.ex.forEach((e, i) => { if(!e.grp){ prev = ""; return } if(!map[e.grp]) map[e.grp] = "ABCDEFGHIJ"[L++] || "Z"; e.grp = map[e.grp] });
  d.ex.forEach((e, i) => { if(!e.grp) return; const p = d.ex[i - 1], n = d.ex[i + 1]; if(!(p && p.grp === e.grp) && !(n && n.grp === e.grp)) e.grp = "" });
}
async function pxEdSave(start){
  const d = PXS.ed.doc;
  d.name = (d.name || "").trim().slice(0, 40);
  if(!d.name){ PXS.msg = "Donne un nom à ta séance."; render(); return }
  if(!d.ex.length){ PXS.msg = "Ajoute au moins un exercice."; render(); return }
  pxRelink(d);
  d.ex.forEach((e, i) => { e.sets = Math.max(1, Math.min(20, +e.sets || 1)); e.t = pxT(e); e.rest = +e.rest; const nx = d.ex[i + 1]; if(e.grp && nx && nx.grp === e.grp) e.rest = 0 });
  const muscles = [...new Set(d.ex.flatMap(e => { const x = PX_DB.map[e.id]; return x ? x.p.map(z => ({ pecs: "Pecs", dorsaux: "Dos", milieudos: "Dos", trapezes: "Dos", lombaires: "Dos", epaules: "Épaules", biceps: "Biceps", triceps: "Triceps", quadriceps: "Quadriceps", ischios: "Ischios", fessiers: "Fessiers", mollets: "Mollets", abdos: "Abdos", obliques: "Abdos" }[z])).filter(Boolean) : [] }))];
  const id = PXS.ed.id || uid(), prev = state.customs[id];
  const doc = Object.assign({}, prev || {}, { name: d.name, folder: (d.folder || "").trim().slice(0, 24), color: d.color, v: 2, muscles: muscles.length ? muscles : (prev && prev.muscles) || [], dur: pxEstMin(d) || 30, ex: d.ex.map(e => ({ id: e.id, n: e.n, t: e.t, sets: e.sets, rest: e.rest, mode: e.mode, reps: String(e.reps || ""), load: String(e.load || ""), block: e.block || "main", grp: e.grp || "", note: String(e.note || "").slice(0, 120) })), ts: Date.now() });
  doc.ex.forEach(e => pxRegister(PX_DB.map[e.id]));
  state.customs[id] = doc; await putDoc("customs", id, doc); registerCustoms();
  if(prev) logChange("Séance « " + doc.name + " »", (prev.ex || []).length + " exercices", doc.ex.length + " exercices", "toi");
  PXS.ed = null; PXS.msg = "";
  if(start) pxStartCustom(id); else { PXS.flash = "Séance « " + doc.name + " » enregistrée."; render(); toTop() }
}
function pxStartCustom(id){
  const k = todayKey(); state.sel = k; const b = sessionBody(); b.type = "c_" + id; save("sessions", k, b);
  state.tab = "seance"; state.sessCat = "muscu"; render(); toTop();
}
function viewMesSeances(){
  if(!PX_DB.list && !PX_DB.loading) pxLoadDB();
  if(PX.pick) return viewExLib(true);
  if(PXS.ed) return pxEdHTML();
  const all = Object.entries(state.customs || {}).filter(([, c]) => c && c.ex && !c.archived).sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
  const groups = {}; all.forEach(([id, c]) => (groups[c.folder || "Sans dossier"] = groups[c.folder || "Sans dossier"] || []).push([id, c]));
  const arch = Object.entries(state.customs || {}).filter(([, c]) => c && c.archived && c.ex);
  return `${statusNotice()}${PXS.flash ? `<section class="card"><span class="notice ok">${esc(PXS.flash)}</span></section>` : ""}
  <section class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Mes séances</h2><button class="btn" data-pxednew="1">+ Nouvelle séance</button></div>
    ${all.length ? Object.entries(groups).sort((a, b) => a[0] === "Sans dossier" ? 1 : b[0] === "Sans dossier" ? -1 : a[0].localeCompare(b[0], "fr")).map(([f, list]) => `<span class="lbl pxblk">${esc(f)}</span>${list.map(([id, c]) => pxCardHTML(id, c)).join("")}`).join("")
      : `<p class="empty">Aucune séance enregistrée. Crée la tienne, pars d'un programme ci-dessous ou importe une séance.</p>`}</section>
  ${PXS.share ? `<section class="card"><span class="lbl">Partager</span><textarea id="px-share" rows="4" readonly>${esc(PXS.share)}</textarea><div class="row"><button class="btn" data-pxcopy="px-share">Copier</button><button class="btn ghost" data-pxshareclose="1">Fermer</button></div>
    <span class="meta">${location.protocol.startsWith("http") && window.WA_CONFIG ? "Le lien ouvre l'appli et propose d'ajouter la séance. Le code fonctionne aussi : colle-le dans « Importer »." : "Envoie ce code : il se colle dans « Importer » de l'appli, sur n'importe quel compte."}</span></section>` : ""}
  ${pxImportHTML()}
  ${pxReadyHTML()}
  ${arch.length ? `<section class="card"><details><summary>Séances archivées (${arch.length})</summary>${arch.map(([id, c]) => `<div class="pxarch"><span>${esc(c.name)}</span><button class="linkbtn" data-pxunarch="${id}">Restaurer</button></div>`).join("")}</details></section>` : ""}`;
}
function pxCardHTML(id, c){
  const exs = c.ex || [], dur = c.dur || 0;
  return `<div class="pxcard" style="--c:${esc(c.color || PX_COLORS[0])}"><div class="pxcardh"><b>${esc(c.name)}</b><span class="meta">${exs.length} exercice${exs.length > 1 ? "s" : ""}${dur ? " · ~" + dur + " min" : ""}${(c.muscles || []).length ? " · " + esc(c.muscles.slice(0, 4).join(", ")) : ""}</span>
      <span class="meta pxexl">${exs.slice(0, 6).map(e => esc(e.n) + " " + esc(e.t || "")).join(" · ")}${exs.length > 6 ? " …" : ""}</span></div>
    <div class="row pxcardb"><button class="btn" data-pxstart="${id}">Faire maintenant</button><button class="btn ghost" data-pxedit="${id}">Modifier</button>
      <details class="pxmore"><summary class="btn ghost" aria-label="Plus d'actions">…</summary><div class="pxmenu"><button data-pxdupl="${id}">Dupliquer</button><button data-pxsharec="${id}">Partager</button><button data-pxcsv="${id}">Exporter en CSV</button><button data-pxarch="${id}">Archiver</button></div></details></div></div>`;
}

/* ---- programmes prêts à l'emploi ---- */
const PX_READY = [
  { k: "fb-a", f: "Full body débutant", n: "Full body A", lv: "Débutant", ex: [["squat-goblet", 3, "10-12", 90], ["dc-halt", 3, "8-12", 90], ["rowing-poulie", 3, "10-12", 90], ["dev-epaules", 2, "10-12", 75], ["leg-curl", 2, "12-15", 60], ["gainage", 3, "30", 45, "time"]] },
  { k: "fb-b", f: "Full body débutant", n: "Full body B", lv: "Débutant", ex: [["presse", 3, "10-12", 90], ["tirage", 3, "10-12", 90], ["incline-halt", 3, "8-12", 90], ["sdt-roumain-halt", 3, "10-12", 90], ["elev-lat", 2, "12-15", 60], ["dead-bug", 2, "10", 45, "bw"]] },
  { k: "push", f: "Push Pull Legs", n: "Push (poussée)", lv: "Intermédiaire", ex: [["dc-barre", 4, "6-8", 150], ["incline-halt", 3, "8-10", 120], ["dev-epaules", 3, "8-10", 90], ["elev-lat", 3, "12-15", 60], ["triceps-poulie", 3, "10-12", 60], ["extension-corde-nuque", 2, "12-15", 60]] },
  { k: "pull", f: "Push Pull Legs", n: "Pull (tirage)", lv: "Intermédiaire", ex: [["tractions", 4, "6-10", 120], ["rowing-barre", 3, "8-10", 120], ["tirage-serre", 3, "10-12", 90], ["face-pull", 3, "12-15", 60], ["curl-ez", 3, "8-12", 60], ["marteau", 2, "10-12", 60]] },
  { k: "legs", f: "Push Pull Legs", n: "Legs (jambes)", lv: "Intermédiaire", ex: [["squat-barre", 4, "6-8", 150], ["sdt-roumain", 3, "8-10", 120], ["presse", 3, "10-12", 90], ["leg-curl", 3, "10-12", 60], ["mollets", 4, "10-15", 60], ["releve-jambes", 3, "10-12", 60, "bw"]] },
  { k: "haut", f: "Haut / bas", n: "Haut du corps", lv: "Intermédiaire", ex: [["dc-halt", 4, "6-10", 120], ["rowing-halt", 4, "8-10", 90], ["dev-epaules", 3, "8-10", 90], ["tirage", 3, "10-12", 90], ["curl", 2, "10-12", 60], ["triceps-poulie", 2, "10-12", 60]] },
  { k: "bas", f: "Haut / bas", n: "Bas du corps", lv: "Intermédiaire", ex: [["squat-barre", 4, "6-8", 150], ["hip-thrust", 3, "8-10", 120], ["bulgare-halt", 3, "8-10", 90], ["leg-curl-assis", 3, "10-12", 60], ["mollets-assis", 3, "12-15", 60], ["pallof", 3, "10", 45]] },
  { k: "5x5a", f: "Force 5×5", n: "5×5 A", lv: "Intermédiaire", ex: [["squat-barre", 5, "5", 180], ["dc-barre", 5, "5", 180], ["rowing-barre", 5, "5", 150]] },
  { k: "5x5b", f: "Force 5×5", n: "5×5 B", lv: "Intermédiaire", ex: [["squat-barre", 5, "5", 180], ["dev-militaire", 5, "5", 180], ["x-barbell-deadlift", 1, "5", 180]] },
  { k: "pdc", f: "Poids du corps", n: "Poids du corps complet", lv: "Tous niveaux", ex: [["h-squat-saute", 3, "10", 60, "bw"], ["pompes", 4, "8-15", 75, "bw"], ["h-rowing-table", 3, "8-12", 75, "bw"], ["bulgare", 3, "10", 60, "bw"], ["pompes-pike", 3, "8-10", 60, "bw"], ["gainage", 3, "40", 30, "time"], ["h-burpee", 3, "10", 60, "bw"]] },
  { k: "abdos", f: "Abdos", n: "Abdos 15 min", lv: "Tous niveaux", ex: [["h-crunch-velo", 3, "20", 20, "bw"], ["releve-jambes", 3, "12", 30, "bw"], ["gainage-lat", 3, "30", 20, "time"], ["h-planche-epaules", 3, "20", 30, "bw"], ["dead-bug", 3, "12", 20, "bw"], ["hollow", 3, "25", 30, "time"]] },
  { k: "maison", f: "Maison sans matériel", n: "Maison 30 min", lv: "Débutant", ex: [["h-jumping-jack", 2, "45", 15, "time"], ["h-fente-laterale", 3, "10", 45, "bw"], ["h-pompes-genoux", 3, "10-15", 60, "bw"], ["h-pont-fessier-pdc", 3, "15", 45, "bw"], ["h-superman-yt", 3, "12", 45, "bw"], ["h-chaise-murale", 3, "40", 45, "time"], ["h-planche-genoux", 3, "30", 30, "time"]] }];
function pxReadyHTML(){
  const fam = {}; PX_READY.forEach(r => (fam[r.f] = fam[r.f] || []).push(r));
  return `<section class="card"><h2>Programmes prêts à l'emploi</h2><span class="meta">Ajoute une séance à « Mes séances », puis modifie-la librement. Les charges te seront proposées d'après tes séances précédentes.</span>
    ${Object.entries(fam).map(([f, list]) => `<div class="pxready"><b>${esc(f)}</b><span class="meta">${esc(list[0].lv)} · ${list.length} séance${list.length > 1 ? "s" : ""} : ${list.map(r => esc(r.n)).join(", ")}</span><button class="btn ghost" data-pxready="${esc(f)}">Ajouter</button></div>`).join("")}
    <span class="meta">Repères de fréquence (ACSM) : 2 à 3 séances par semaine pour débuter, 3 à 4 en intermédiaire, 4 à 5 en confirmé. Augmente la charge de 2 à 10 % quand tu fais 1 à 2 répétitions de plus que le haut de la fourchette.</span></section>`;
}
async function pxAddReady(f){
  const list = PX_READY.filter(r => r.f === f); let n = 0;
  for(const r of list){
    const ex = r.ex.map(([id, sets, reps, rest, mode]) => { const L = LIB[id] || PX_DB.map[id]; if(!L) return null; pxRegister(PX_DB.map[id]);
      const e = { id, n: L.n, mode: mode || (LIB[id] && LIB[id].bw ? "bw" : "reps"), sets, reps, load: "", rest, block: "main", grp: "", note: "" }; e.t = pxT(e); return e }).filter(Boolean);
    if(!ex.length) continue;
    const id = uid(), doc = { name: r.n, folder: f, color: PX_COLORS[n % PX_COLORS.length], v: 2, muscles: [], dur: pxEstMin({ ex }), ex, ts: Date.now() + n };
    state.customs[id] = doc; await putDoc("customs", id, doc); n++;
  }
  registerCustoms(); PXS.flash = n + " séance" + (n > 1 ? "s" : "") + " ajoutée" + (n > 1 ? "s" : "") + " dans le dossier « " + f + " »."; render(); toTop();
}

/* ---- import : texte collé, code ou lien de partage, fichier CSV ou Excel ---- */
function pxImportHTML(){
  const I = PXS.imp;
  return `<section class="card"><h2>Importer une séance</h2>
    <textarea id="px-imp" rows="5" placeholder="Colle ta séance, une ligne par exercice :&#10;Développé couché 4x8 80 kg&#10;3 séries de 12 pompes&#10;Planche 3 x 45 s&#10;ou un code de partage">${esc(PXS.impTxt)}</textarea>
    <div class="row"><button class="btn" data-pximp="1">Analyser le texte</button><label class="btn ghost pxfile">Fichier CSV ou Excel<input type="file" id="px-file" accept=".csv,.txt,.xlsx,.xls" hidden></label><button class="linkbtn" data-pxtpl="1">Modèle de fichier</button></div>
    ${I ? pxImpPreview(I) : ""}</section>`;
}
function pxBestMatch(name){
  const q = PX_NORM(name).replace(/\b(series?|reps?|repetitions?|x|kg|sec|s|min|m)\b/g, " ").trim(); if(!q) return null;
  const toks = q.split(/[^a-z0-9]+/).filter(t => t.length > 1);
  let best = null, bs = 0;
  for(const x of (PX_DB.list || pxLibItems().concat(pxHouse()))){
    const t = PX_NORM(x.n); let s = 0; toks.forEach(tk => { if(t.includes(tk)) s += tk.length }); s = s / Math.max(t.replace(/[^a-z]/g, "").length, 1) * 2 + (t === q ? 5 : 0) + (x.src === "appli" ? .15 : x.fr ? .1 : 0);
    if(s > bs){ bs = s; best = x }
  }
  return bs > .5 ? best : null;
}
function pxParseLine(l){
  let s = l.trim().replace(/^[-•*\d]+[.)]\s+/, ""); if(!s) return null;
  let sets = null, reps = null, load = null, mode = "reps", rest = null, m;
  if((m = s.match(/(\d+)\s*(?:min|')\s*(?:de\s*)?repos|repos\s*:?\s*(\d+)\s*(s|sec|min)?/i))){ const v = +(m[1] || m[2]); rest = m[1] || /min/i.test(m[3] || "") ? v * 60 : v; s = s.replace(m[0], " ") }
  if((m = s.match(/(\d+(?:[.,]\d+)?)\s*kg/i))){ load = m[1].replace(".", ","); s = s.replace(m[0], " ") }
  if((m = s.match(/(\d+)\s*[x×*]\s*(\d+(?:\s*[-–à]\s*\d+)?)\s*(s|sec|secondes?|min|m|km)?\b/i))){ sets = +m[1]; reps = m[2].replace(/\s/g, "").replace("à", "-"); const u = (m[3] || "").toLowerCase();
    if(/^s/.test(u)) mode = "time"; else if(u === "min"){ mode = "time"; reps = String(+reps * 60) } else if(u === "m"){ mode = "dist" } else if(u === "km"){ mode = "dist"; reps = String(+reps * 1000) } s = s.replace(m[0], " ") }
  else if((m = s.match(/(\d+)\s*s[ée]ries?\s*(?:de\s*)?(\d+(?:\s*[-–à]\s*\d+)?)?\s*(s|sec|secondes?|reps?|r[ée]p[ée]titions?)?/i))){ sets = +m[1]; if(m[2]){ reps = m[2].replace(/\s/g, ""); if(/^s/i.test(m[3] || "")) mode = "time" } s = s.replace(m[0], " ") }
  if(!reps && (m = s.match(/(\d+)\s*(s|sec|secondes?)\b/i))){ reps = m[1]; mode = "time"; s = s.replace(m[0], " ") }
  if(!reps && (m = s.match(/(\d+)\s*(reps?|r[ée]p[ée]titions?)\b/i))){ reps = m[1]; s = s.replace(m[0], " ") }
  if(!reps && (m = s.match(/^\s*(\d+)\s+(?=[a-zA-ZÀ-ÿ])/))){ reps = m[1]; s = s.replace(m[0], " ") }
  const name = s.replace(/\b(de|d')\s*$/i, "").replace(/[,:;()]+/g, " ").replace(/\s+/g, " ").trim();
  if(!name) return null;
  const x = pxBestMatch(name);
  return { raw: l.trim(), name, id: x ? x.id : "", sets: sets || 3, reps: reps || (mode === "time" ? "30" : "10"), load: load || "", mode: x && mode === "reps" && (x.eq === "pdc" || (LIB[x.id] && LIB[x.id].bw)) && !load ? "bw" : mode, rest: rest != null ? rest : 90 };
}
function pxDecodeShare(txt){
  const m = String(txt).match(/WA-SEANCE:([A-Za-z0-9_-]+)/); if(!m) return null;
  try{ const b = m[1].replace(/-/g, "+").replace(/_/g, "/"); const j = JSON.parse(decodeURIComponent(escape(atob(b + "===".slice((b.length + 3) % 4))))); return j && j.n && Array.isArray(j.e) ? j : null }catch(e){ return null }
}
function pxEncodeShare(c){
  const j = { n: c.name, f: c.folder || "", e: (c.ex || []).map(e => [e.id, e.n, e.sets, e.reps || "", e.mode || "reps", e.rest, e.load || "", e.block || "main", e.grp || "", e.note || ""]) };
  return "WA-SEANCE:" + btoa(unescape(encodeURIComponent(JSON.stringify(j)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function pxImportText(txt){
  PXS.impTxt = txt;
  const sh = pxDecodeShare(txt);
  if(sh){ PXS.imp = { name: sh.n, folder: sh.f || "Importées", rows: sh.e.map(([id, n, sets, reps, mode, rest, load, block, grp, note]) => ({ raw: n, name: n, id: (PX_DB.map[id] || LIB[id]) ? id : (pxBestMatch(n) || {}).id || "", sets, reps, mode, rest, load, block, grp, note })) }; render(); return }
  const rows = txt.split(/\n|;(?=\s*[A-Za-zÀ-ÿ])/).map(pxParseLine).filter(Boolean);
  PXS.imp = rows.length ? { name: "Séance importée", folder: "Importées", rows } : null;
  PXS.msg = rows.length ? "" : "Aucun exercice reconnu dans ce texte."; render();
}
function pxImpPreview(I){
  const ok = I.rows.filter(r => r.id).length;
  return `<div class="pximp"><div class="field"><label for="px-imp-name">Nom de la séance</label><input type="text" id="px-imp-name" value="${pxEsc(I.name)}" maxlength="40"></div>
    ${I.rows.map((r, i) => { const x = PX_DB.map[r.id] || (LIB[r.id] && { n: LIB[r.id].n });
      return `<div class="pximprow ${r.id ? "" : "bad"}"><span class="meta">« ${esc(r.raw)} »</span><span>${x ? `<b>${esc(x.n)}</b>` : `<b>Pas reconnu</b>`} · ${r.sets} × ${esc(r.reps)}${r.mode === "time" ? " s" : r.mode === "dist" ? " m" : ""}${r.load ? " · " + esc(r.load) + " kg" : ""}</span>
        <button class="linkbtn" data-pximpfix="${i}">${r.id ? "Changer" : "Choisir l'exercice"}</button></div>` }).join("")}
    <span class="meta">${ok}/${I.rows.length} exercice${I.rows.length > 1 ? "s" : ""} reconnu${ok > 1 ? "s" : ""}. Vérifie chaque correspondance avant de valider.${ok < I.rows.length ? " Les lignes non reconnues seront ignorées." : ""}</span>
    <div class="row"><button class="btn" data-pximpok="1" ${ok ? "" : "disabled"}>Créer la séance</button><button class="btn ghost" data-pximpcancel="1">Annuler</button></div></div>`;
}
async function pxImpCommit(){
  const I = PXS.imp; const nm = document.getElementById("px-imp-name"); if(nm) I.name = nm.value.trim().slice(0, 40) || I.name;
  const ex = I.rows.filter(r => r.id).map(r => { const x = PX_DB.map[r.id], L = LIB[r.id]; pxRegister(x); const e = { id: r.id, n: (L || x).n, mode: r.mode, sets: +r.sets || 3, reps: String(r.reps), load: String(r.load || ""), rest: +r.rest || 90, block: r.block || "main", grp: r.grp || "", note: r.note || "" }; e.t = pxT(e); return e });
  const id = uid(), doc = { name: I.name, folder: I.folder || "Importées", color: PX_COLORS[1], v: 2, muscles: [], dur: pxEstMin({ ex }), ex, ts: Date.now(), imported: true };
  state.customs[id] = doc; await putDoc("customs", id, doc); registerCustoms();
  PXS.imp = null; PXS.impTxt = ""; PXS.flash = "Séance « " + doc.name + " » importée (" + ex.length + " exercices). Tu peux la modifier."; render(); toTop();
}
function pxCSV(c){
  const q = v => { v = String(v ?? ""); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v };
  return "﻿exercice;series;reps;charge_kg;repos_s;mesure;bloc;groupe;note\n" + (c.ex || []).map(e => [e.n, e.sets, e.reps || (String(e.t || "").split("×")[1] || ""), e.load || "", e.rest, e.mode || "reps", e.block || "main", e.grp || "", e.note || ""].map(q).join(";")).join("\n");
}
function pxParseCSV(text){
  const rows = []; let row = [], cur = "", q = false; const sep = (text.split("\n")[0].match(/;/g) || []).length >= (text.split("\n")[0].match(/,/g) || []).length ? ";" : ",";
  for(let i = 0; i < text.length; i++){ const ch = text[i];
    if(q){ if(ch === '"' && text[i + 1] === '"'){ cur += '"'; i++ } else if(ch === '"') q = false; else cur += ch }
    else if(ch === '"') q = true; else if(ch === sep){ row.push(cur); cur = "" } else if(ch === "\n"){ row.push(cur); rows.push(row); row = []; cur = "" } else if(ch !== "\r") cur += ch }
  if(cur || row.length){ row.push(cur); rows.push(row) }
  return rows.filter(r => r.some(c => c.trim()));
}
function pxRowsToImport(rows, fname){
  const h = rows[0].map(c => PX_NORM(c).replace(/[^a-z]/g, "")); const col = (...ks) => h.findIndex(c => ks.some(k => c.startsWith(k)));
  const ci = { n: col("exercice", "exercise", "nom", "name"), s: col("serie", "sets", "set"), r: col("rep", "reps", "duree", "distance"), l: col("charge", "poids", "kg", "load", "weight"), rest: col("repos", "rest"), m: col("mesure", "mode"), b: col("bloc", "block"), g: col("groupe", "group", "superset"), no: col("note") };
  const hasHead = ci.n >= 0; const data = hasHead ? rows.slice(1) : rows; if(!hasHead){ ci.n = 0; ci.s = 1; ci.r = 2; ci.l = 3; ci.rest = 4 }
  const out = data.map(r => { const name = (r[ci.n] || "").trim(); if(!name) return null; const x = pxBestMatch(name), mode = ci.m >= 0 && r[ci.m] ? r[ci.m].trim() : "reps";
    return { raw: name, name, id: x ? x.id : "", sets: num(r[ci.s]) || 3, reps: String(r[ci.r] || "10").trim(), load: ci.l >= 0 ? String(r[ci.l] || "").trim() : "", mode: ["reps", "bw", "time", "dist"].includes(mode) ? mode : "reps", rest: ci.rest >= 0 ? num(r[ci.rest]) || 90 : 90, block: ci.b >= 0 ? r[ci.b] || "main" : "main", grp: ci.g >= 0 ? r[ci.g] || "" : "", note: ci.no >= 0 ? r[ci.no] || "" : "" } }).filter(Boolean);
  PXS.imp = out.length ? { name: String(fname || "Séance importée").replace(/\.[a-z]+$/i, "").slice(0, 40), folder: "Importées", rows: out } : null;
  PXS.msg = out.length ? "" : "Aucune ligne exploitable dans ce fichier."; render();
}
async function pxReadFile(file){
  if(!file) return;
  try{
    if(/\.xlsx?$/i.test(file.name)){
      if(!window.XLSX) await new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"; s.onload = ok; s.onerror = () => ko(new Error("lecteur Excel indisponible")); document.head.appendChild(s) });
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" }); const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false }).map(r => r.map(c => String(c ?? "")));
      pxRowsToImport(rows.filter(r => r.some(c => c.trim())), file.name);
    } else pxRowsToImport(pxParseCSV(await file.text()), file.name);
  }catch(e){ PXS.flash = ""; PXS.imp = null; PXS.msg = ""; alertMsg("Lecture impossible : " + (e.message || "erreur") + ". Enregistre le fichier en CSV et réessaie.") }
}
function alertMsg(m){ PXS.flash = m; render(); toTop() }
/* lien de partage (version web) : ?seance=WA-SEANCE:… */
try{ const qs = new URLSearchParams(location.search).get("seance"); if(qs){ PXS.impTxt = qs; setTimeout(() => { state.tab = "messeances"; pxImportText(qs) }, 1500) } }catch(e){}
