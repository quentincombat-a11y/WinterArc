/* ---------- SPORTS : tous les sports, données propres à chaque sport, statistiques ---------- */
/* coûts énergétiques (MET) : Compendium of Physical Activities 2024 (code entre crochets) ; les sports déjà présents restent inchangés */
const PX_FAM = { raquette: "Raquette", collectif: "Sports collectifs", combat: "Combat", glisse: "Glisse et montagne", eau: "Sports d'eau", forme: "Forme et cours", danse: "Danse", nature: "Nature et autres", athle: "Athlétisme" };
const PX_SPORTS_ADD = {
  pingpong: { n: "Tennis de table", f: "raquette", lv: [["Loisir", 4, 15660]] },
  volley: { n: "Volley-ball", f: "collectif", lv: [["Loisir", 3, 15720], ["Compétition", 6, 15711], ["Beach-volley", 8, 15725]] },
  hand: { n: "Handball", f: "collectif", lv: [["Match", 8, 15330]] },
  rugby: { n: "Rugby", f: "collectif", lv: [["Touché, loisir", 6.3, 15562], ["Compétition", 8.3, 15560]] },
  hockeyglace: { n: "Hockey sur glace", f: "collectif", lv: [["Loisir", 8, 15360], ["Compétition", 10, 15362]] },
  hockeygazon: { n: "Hockey sur gazon", f: "collectif", lv: [["Normal", 7.8, 15350]] },
  ultimate: { n: "Ultimate frisbee", f: "collectif", lv: [["Normal", 8, 15250]] },
  waterpolo: { n: "Water-polo", f: "collectif", lv: [["Normal", 10, 18360]] },
  judo: { n: "Judo", f: "combat", lv: [["Normal", 11.3, 15433]] },
  karate: { n: "Karaté, jiu-jitsu", f: "combat", lv: [["Technique", 5.3, 15425], ["Rythme modéré", 10.3, 15430]] },
  taekwondo: { n: "Taekwondo", f: "combat", lv: [["Technique", 5.3, 15425], ["Combat", 14.3, 15432]] },
  kickboxing: { n: "Kickboxing", f: "combat", lv: [["Normal", 7.3, 15457]] },
  lutte: { n: "Lutte", f: "combat", lv: [["Compétition", 6, 15730]] },
  escrime: { n: "Escrime", f: "combat", lv: [["Loisir", 6, 15200], ["Épée, compétition", 9.8, 15203]] },
  snowboard: { n: "Snowboard", f: "glisse", lv: [["Modéré", 6.3, 19160], ["Intense", 8, 19170]] },
  skifond: { n: "Ski de fond", f: "glisse", lv: [["Lent", 6.8, 19080], ["Modéré", 8.5, 19090], ["Soutenu", 11.3, 19100], ["Skating", 13.3, 19135]] },
  raquettes: { n: "Raquettes à neige", f: "glisse", lv: [["Modéré", 5.3, 19190], ["Intense", 10, 19192]] },
  patinage: { n: "Patinage sur glace", f: "glisse", lv: [["Tranquille", 5.5, 19020], ["Normal", 7, 19030], ["Rapide", 9, 19040]] },
  roller: { n: "Roller", f: "glisse", lv: [["Loisir", 7.5, 15591], ["Modéré", 9.8, 15592], ["Rapide", 12.3, 15593]] },
  skate: { n: "Skateboard", f: "glisse", lv: [["Modéré", 5, 15580], ["Intense", 6, 15582]] },
  surf: { n: "Surf", f: "eau", lv: [["Loisir", 3, 18220], ["Rame soutenue", 6.8, 18221]] },
  paddle: { n: "Stand up paddle", f: "eau", lv: [["Normal", 6.5, 18224]] },
  kayak: { n: "Kayak, canoë", f: "eau", lv: [["Loisir", 3.5, 18070], ["Modéré", 5, 18100], ["Compétition", 12.5, 18060]] },
  aviron: { n: "Aviron sur l'eau", f: "eau", lv: [["Loisir", 3.5, 18070], ["Compétition", 12, 18080]] },
  voile: { n: "Voile, planche à voile", f: "eau", lv: [["Loisir", 3, 18120], ["Compétition", 4.5, 18130]] },
  kitesurf: { n: "Kitesurf, windsurf", f: "eau", lv: [["Loisir", 5, 18380], ["Soutenu", 11, 18385]] },
  plongee: { n: "Plongée", f: "eau", lv: [["Loisir", 6.8, 18208]] },
  aquagym: { n: "Aquagym", f: "eau", lv: [["Normal", 5.5, 18355], ["Intense", 7.5, 18358]] },
  crossfit: { n: "CrossFit, HIIT", f: "forme", lv: [["Modéré", 7, 2210], ["Intense", 11, 2214]] },
  circuit: { n: "Circuit training", f: "forme", lv: [["Modéré", 5, 2035], ["Avec kettlebells", 7.5, 2040]] },
  pilates: { n: "Pilates", f: "forme", lv: [["Normal", 2.8, 2105]] },
  zumba: { n: "Zumba", f: "forme", lv: [["Cours", 6.5, 2310]] },
  step: { n: "Step, aérobic", f: "forme", lv: [["Step", 7.3, 2002], ["Aérobic intense", 8, 2006]] },
  coursco: { n: "Cours collectif (body pump, cardio…)", f: "forme", lv: [["Normal", 7.8, 2062]] },
  calisthenics: { n: "Street workout, calisthenics", f: "forme", lv: [["Modéré", 3.8, 2022], ["Intense", 7.5, 2020]] },
  stretching: { n: "Étirements", f: "forme", lv: [["Doux", 2.3, 2101]] },
  salsa: { n: "Salsa, danses latines", f: "danse", lv: [["Avec partenaire", 4.8, 3090]] },
  classique: { n: "Danse classique, moderne, jazz", f: "danse", lv: [["Cours", 5, 3010], ["Spectacle", 6.8, 3012]] },
  hiphop: { n: "Danse en soirée, hip-hop", f: "danse", lv: [["Intense", 9.8, 3031]] },
  salon: { n: "Danse de salon", f: "danse", lv: [["Loisir", 6, 3042], ["Compétition", 11.3, 3038]] },
  marchenord: { n: "Marche nordique", f: "nature", lv: [["Modérée", 5.3, 17304], ["Rapide", 8.5, 17305]] },
  vtt: { n: "VTT", f: "nature", lv: [["Balade", 8.5, 1009], ["Montée intense", 14, 1003]] },
  orientation: { n: "Course d'orientation", f: "nature", lv: [["Normal", 9, 15480]] },
  equitation: { n: "Équitation", f: "nature", lv: [["Pas", 3.8, 15400], ["Trot", 5.8, 15390], ["Galop", 7.3, 15395], ["Saut", 9, 15402]] },
  golf: { n: "Golf", f: "nature", lv: [["Avec voiturette", 3.5, 15290], ["À pied, sac porté", 4.3, 15265]] },
  bowling: { n: "Bowling", f: "nature", lv: [["Normal", 3.8, 15092]] },
  petanque: { n: "Pétanque", f: "nature", lv: [["Normal", 3.3, 15465]] },
  trampoline: { n: "Trampoline", f: "nature", lv: [["Loisir", 6.3, 15700], ["Compétition", 10.3, 15702]] },
  gym: { n: "Gymnastique", f: "nature", lv: [["Normal", 3.8, 15300]] },
  athlancers: { n: "Lancers (poids, disque…)", f: "athle", lv: [["Normal", 4, 15732]] },
  athsauts: { n: "Sauts (hauteur, longueur…)", f: "athle", lv: [["Normal", 6, 15733]] },
  athhaies: { n: "Haies, steeple", f: "athle", lv: [["Normal", 10, 15734]] } };
const PX_FAM_OF = { padel: "raquette", tennis: "raquette", badminton: "raquette", squash: "raquette", foot: "collectif", futsal: "collectif", basket: "collectif", boxe: "combat", combat: "combat", escalade: "nature", rando: "nature", ski: "glisse", yoga: "forme", danse: "danse", autre: "nature" };
Object.entries(PX_SPORTS_ADD).forEach(([k, v]) => { if(!SPORTS[k]){ const o = Object.assign({}, v); delete o.f; SPORTS[k] = o; PX_FAM_OF[k] = v.f } });
// garder « Autre sport » en dernier
if(SPORTS.autre){ const a = SPORTS.autre; delete SPORTS.autre; SPORTS.autre = a }
const PX_STATS = {
  raquette: [["kind", "Type", "sel", ["Match", "Entraînement", "Cours"]], ["res", "Résultat", "sel", ["Victoire", "Défaite", "Nul"]], ["score", "Score", "txt", "6-4 3-6 7-5"], ["with", "Partenaire ou adversaire", "txt", ""]],
  collectif: [["kind", "Type", "sel", ["Match", "Entraînement"]], ["res", "Résultat", "sel", ["Victoire", "Défaite", "Nul"]], ["score", "Score", "txt", "3-1"], ["pos", "Poste", "txt", ""], ["buts", "Buts / points marqués", "num", ""], ["passes", "Passes décisives", "num", ""], ["mins", "Minutes jouées", "num", ""]],
  combat: [["kind", "Type", "sel", ["Technique", "Sparring", "Combat"]], ["rounds", "Rounds", "num", ""], ["rlen", "Durée d'un round (min)", "num", ""], ["res", "Résultat (combat)", "sel", ["Victoire", "Défaite", "Nul"]]],
  nature: [["dist", "Distance (km)", "num", ""], ["dplus", "Dénivelé + (m)", "num", ""], ["voies", "Voies ou blocs (escalade)", "num", ""], ["grade", "Cotation max", "txt", "6a"]],
  glisse: [["dist", "Distance (km)", "num", ""], ["dplus", "Dénivelé (m)", "num", ""], ["runs", "Descentes", "num", ""]],
  eau: [["dist", "Distance (km)", "num", ""]], forme: [["score", "Score / résultat (WOD…)", "txt", ""]], danse: [], athle: [["perf", "Meilleure performance", "txt", "ex. 5,20 m"]] };
const PX_STAT_ALL = [["pts", "Points / score perso", "num", ""], ["note", "Note", "txt", ""]];
function pxSportFam(t){ return PX_FAM_OF[t] || "nature" }
function pxStatsHTML(e){
  const st = e.stats || {}, f = PX_STATS[pxSportFam(e.t)] || [], all = f.concat(PX_STAT_ALL);
  return `<section class="card pxstats"><h2>Données du ${esc(cname(e).toLowerCase())}</h2><div class="fgrid">${all.map(([k, l, ty, ph]) => {
    if(ty === "sel") return `<div class="field"><label>${l}</label><div class="chips">${ph.map(o => `<button class="chip ${st[k] === o ? "on" : ""}" data-pxstat="${e.id}|${k}|${pxEsc(o)}">${o}</button>`).join("")}</div></div>`;
    return `<div class="field"><label for="pxs-${k}">${l}</label><input type="text" id="pxs-${k}" data-pxstatf="${e.id}|${k}" ${ty === "num" ? 'inputmode="decimal"' : ""} value="${pxEsc(st[k] ?? "")}" placeholder="${pxEsc(ph)}"></div>` }).join("")}</div>
    <span class="meta">Enregistré automatiquement. Ces données alimentent tes statistiques de sport (Profil → Sports : statistiques).</span></section>`;
}
const _pxCEntry = cEntryHTML;
cEntryHTML = function(e, k){ const h = _pxCEntry(e, k); if(e.cat === "sport" && (e.done || e.mode === "manual")) return h + pxStatsHTML(e); return h };
const _pxViewCardio = viewCardio;
viewCardio = function(cat){
  const h = _pxViewCardio(cat);
  if(cat !== "sport" || cv.open) return h;
  const i = h.indexOf('<div class="sgrid">'); if(i < 0) return h;
  const j = h.indexOf("</div>", i); if(j < 0) return h;
  const q = PX_NORM(PX.sq || ""), mine = ((state.profile.sp || {}).sports || []).filter(k => SPORTS[k]);
  const fams = {}; Object.entries(SPORTS).forEach(([id, d]) => { if(q && !PX_NORM(d.n).includes(q)) return; (fams[pxSportFam(id)] = fams[pxSportFam(id)] || []).push([id, d]) });
  const btn = ([id, d]) => `<button class="spick noimg" data-cnew="sport|${id}"><span><b>${esc(d.n)}</b></span></button>`;
  const grid = `<input type="search" id="px-sq" placeholder="Chercher un sport (${Object.keys(SPORTS).length} disponibles)" value="${pxEsc(PX.sq || "")}" autocomplete="off">
    ${mine.length && !q ? `<span class="lbl">Mes sports</span><div class="sgrid">${mine.map(id => btn([id, SPORTS[id]])).join("")}</div>` : ""}
    ${Object.entries(PX_FAM).filter(([f]) => fams[f]).map(([f, l]) => `<details class="pxfam" ${q ? "open" : ""}><summary>${l} <span class="meta">${fams[f].length}</span></summary><div class="sgrid">${fams[f].map(btn).join("")}</div></details>`).join("") || `<p class="meta">Aucun sport trouvé : choisis « Autre sport » et donne-lui un nom.</p>`}
    <button class="linkbtn" data-psub2="sportstats">Mes statistiques de sport ›</button>`;
  return h.slice(0, i) + grid + h.slice(j + 6);
};
/* minutes et dépense d'une activité, à partir des fonctions existantes */
function pxActMin(a){ return a.done && a.dur ? a.dur / 60 : 0 }
function pxActMET(a){ try{ return cMET(a) }catch(e){ return 6 } }
function viewSportStats(){
  const rows = []; Object.keys(state.sessions).sort().forEach(k => (actsOf(k) || []).forEach(a => { if(a.done) rows.push([k, a]) }));
  const now = todayKey(), y0 = addDays(now, -364);
  const sp = rows.filter(([k, a]) => a.cat === "sport" && k >= y0);
  const by = {}; sp.forEach(([k, a]) => { const t = a.t === "autre" && a.name ? "autre:" + a.name : a.t; const b = by[t] = by[t] || { n: cname(a), min: 0, nb: 0, match: 0, v: 0, d: 0, nul: 0, buts: 0, passes: 0, pts: 0, last: k, best: "" };
    b.min += pxActMin(a); b.nb++; b.last = k; const s = a.stats || {}; if(s.kind === "Match" || s.kind === "Combat") b.match++; if(s.res === "Victoire") b.v++; if(s.res === "Défaite") b.d++; if(s.res === "Nul") b.nul++;
    b.buts += num(s.buts) || 0; b.passes += num(s.passes) || 0; b.pts += num(s.pts) || 0 });
  // MET-minutes par semaine (8 dernières semaines), toutes activités confondues (muscu non comprise)
  const wk = []; for(let i = 7; i >= 0; i--){ const end = addDays(now, -i * 7), start = addDays(end, -6); let mm = 0, mn = 0;
    rows.forEach(([k, a]) => { if(k >= start && k <= end){ const m = pxActMin(a); mm += m * pxActMET(a); mn += m } }); wk.push({ end, mm: Math.round(mm), mn: Math.round(mn) }) }
  const mx = Math.max(1000, ...wk.map(w => w.mm));
  return `<section class="card"><h2>Sports : statistiques</h2><span class="meta">12 derniers mois · ${sp.length} séance${sp.length > 1 ? "s" : ""} de sport</span>
    ${Object.keys(by).length ? `<div class="pxsst">${Object.values(by).sort((a, b) => b.min - a.min).map(b => { const tot = b.v + b.d + b.nul;
      return `<div class="pxssr"><b>${esc(b.n)}</b><span class="meta">${b.nb} séance${b.nb > 1 ? "s" : ""} · ${hfmt0(b.min)}${b.match ? ` · ${b.match} match${b.match > 1 ? "s" : ""}` : ""}${tot ? ` · ${b.v} V / ${b.d} D${b.nul ? " / " + b.nul + " N" : ""} (${Math.round(b.v / tot * 100)} % de victoires)` : ""}${b.buts ? ` · ${b.buts} buts/points` : ""}${b.passes ? ` · ${b.passes} passes déc.` : ""}${b.pts ? ` · ${fmt(b.pts, 0)} pts` : ""}</span><span class="meta">Dernière fois : ${fmtShort.format(parseKey(b.last))}</span></div>` }).join("")}</div>` : `<p class="empty">Aucun sport enregistré sur les 12 derniers mois. Ajoute-les depuis Entraînement → Séance → Sports.</p>`}</section>
  <section class="card"><h2>Volume d'activité par semaine</h2><span class="meta">En MET-minutes (intensité × durée), cardio et sports. Repère : 500 à 1 000 MET-minutes par semaine correspondent aux recommandations de santé (150 à 300 min d'activité modérée). Estimation, la musculation n'est pas comptée ici.</span>
    <div class="pxbars">${wk.map(w => `<div class="pxbar"><i style="height:${Math.round(w.mm / mx * 100)}%" class="${w.mm >= 500 ? "ok" : ""}"></i><span class="num">${w.mm}</span><span class="meta">${parseKey(w.end).getDate()}/${parseKey(w.end).getMonth() + 1}</span></div>`).join("")}</div>
    <span class="meta">Cette semaine : ${wk[7].mn} min d'activité, ${wk[7].mm} MET-minutes.</span></section>`;
}
function hfmt0(min){ min = Math.round(min); const h = Math.floor(min / 60), m = min % 60; return h ? h + " h" + (m ? " " + String(m).padStart(2, "0") : "") : m + " min" }
