/* =====================  EXTENSIONS (décembre 2026) : exercices, mes séances, sports, routines, plans, nutrition  ===================== */
const PX = { q: "", zone: "", side: "front", cat: "", eq: "", lvl: "", open: "", pick: null, limit: 60, msg: "", tr: {}, trBusy: "" };
if(!EXTRA_COLLS.includes("plans")){ EXTRA_COLLS.push("plans"); state.plans = state.plans || {} }
const PX_NORM = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ");
const pxEsc = s => esc(s).replace(/'/g, "&#39;");
function pxSafe(f){ try{ return f() }catch(e){ console.warn(e); return `<section class="card"><span class="notice">Cet écran a rencontré une erreur : ${esc(e.message || e)}</span></section>` } }

/* ---------- zones musculaires détaillées ---------- */
const PX_ZONES = {
  pecs: ["Pectoraux", "front"], epaules: ["Épaules", "both"], biceps: ["Biceps", "front"], avantbras: ["Avant-bras", "both"], abdos: ["Abdos", "front"], obliques: ["Obliques", "front"],
  quadriceps: ["Quadriceps", "front"], adducteurs: ["Adducteurs", "front"], abducteurs: ["Abducteurs", "front"], cou: ["Cou", "front"],
  trapezes: ["Trapèzes", "back"], dorsaux: ["Grand dorsal", "back"], milieudos: ["Milieu du dos", "back"], lombaires: ["Lombaires", "back"], triceps: ["Triceps", "back"],
  fessiers: ["Fessiers", "back"], ischios: ["Ischio-jambiers", "back"], mollets: ["Mollets", "both"] };
const PX_ZONE_ATLAS = { pecs: ["pec_stern", "pec_clav"], epaules: ["delt_ant", "delt_lat", "delt_post"], biceps: ["bic_long", "bic_short", "brachialis"], triceps: ["tri_long", "tri_lat", "tri_med"],
  avantbras: ["fa_flex", "fa_ext", "brachiorad"], abdos: ["rectus", "transv"], obliques: ["ext_obl", "int_obl"], dorsaux: ["lats", "teres_maj"], milieudos: ["rhomb", "trap_mid"], trapezes: ["trap_sup"],
  lombaires: ["erect"], fessiers: ["glute_max", "glute_med"], quadriceps: ["rf", "vl", "vm", "vi"], ischios: ["bf", "st", "sm"], mollets: ["gast_med", "gast_lat", "soleus"], adducteurs: ["add"],
  abducteurs: ["glute_med", "tfl"], cou: ["trap_sup"] };
const PX_ZONE_LIB = { pecs: "pecs", epaules: "épaules", biceps: "biceps", triceps: "triceps", avantbras: "biceps", abdos: "abdos", obliques: "abdos", dorsaux: "dos", milieudos: "dos", trapezes: "dos",
  lombaires: "dos", fessiers: "jambes", quadriceps: "quadriceps", ischios: "ischios", mollets: "mollets", adducteurs: "jambes", abducteurs: "jambes", cou: "dos" };
const PX_LIBMUS = { pecs: ["pecs"], dos: ["dorsaux", "milieudos"], "épaules": ["epaules"], jambes: ["quadriceps", "fessiers"], triceps: ["triceps"], biceps: ["biceps"], abdos: ["abdos"], ischios: ["ischios"], mollets: ["mollets"], quadriceps: ["quadriceps"] };
const PX_SYN = [
  [/^(abdo|abdos|abdominaux|ventre|gainage|sangle|core|tablette)/, ["abdos", "obliques"]], [/^(oblique)/, ["obliques"]], [/^(pec|pecs|pectora|poitrine|torse)/, ["pecs"]],
  [/^(dos|dorsa|lats)$/, ["dorsaux", "milieudos", "lombaires", "trapezes"]], [/^(epaule|deltoide|delto)/, ["epaules"]], [/^(bras)$/, ["biceps", "triceps", "avantbras"]], [/^(biceps|bicep)$/, ["biceps"]],
  [/^(triceps|tricep)$/, ["triceps"]], [/^(avant-bras|avantbras|poignet|grip)/, ["avantbras"]], [/^(jambe|jambes|cuisse|cuisses)$/, ["quadriceps", "ischios", "fessiers", "adducteurs", "mollets"]],
  [/^(quadri|quad)/, ["quadriceps"]], [/^(ischio)/, ["ischios"]], [/^(fesse|fessier|glute|booty)/, ["fessiers"]], [/^(mollet)/, ["mollets"]], [/^(lombaire|lombes)/, ["lombaires"]],
  [/^(trapeze|trap)s?$/, ["trapezes"]], [/^(cou|nuque)$/, ["cou"]], [/^(adducteur)/, ["adducteurs"]], [/^(abducteur)/, ["abducteurs"]]];
const PX_CATS = { muscu: "Musculation", etirement: "Étirement", mobilite: "Mobilité", echauffement: "Échauffement", plio: "Pliométrie", force: "Force athlétique", halte: "Haltérophilie",
  strongman: "Strongman", cardio: "Cardio", course: "Éducatif de course", massage: "Auto-massage", gainage: "Gainage et abdos" };
const PX_EQ = { pdc: "Poids du corps", halteres: "Haltères", barre: "Barre", ez: "Barre EZ", poulie: "Poulie", machine: "Machine", kettlebell: "Kettlebell", elastique: "Élastique", medball: "Médecine-ball",
  ballon: "Ballon", rouleau: "Rouleau", autre: "Autre", aucun: "Sans matériel" };
const PX_LVL = ["", "Débutant", "Intermédiaire", "Confirmé"];

/* ---------- exercices maison (consignes en français) ---------- */
const PX_HOUSE = [
  ["planche-genoux", "Planche sur les genoux", "gainage", "pdc", 1, ["abdos"], ["epaules"], "Comme la planche, genoux au sol|Corps aligné des genoux à la tête|Version pour débuter"],
  ["planche-epaules", "Planche avec touchers d'épaules", "gainage", "pdc", 2, ["abdos", "obliques"], ["epaules"], "Position de pompe, pieds écartés|Touche l'épaule opposée sans faire tourner le bassin|Alterne lentement"],
  ["planche-dyn", "Planche dynamique (montée-descente)", "gainage", "pdc", 2, ["abdos"], ["triceps", "epaules"], "Depuis la planche sur avant-bras, monte en appui sur les mains une main après l'autre|Redescends sur les avant-bras|Garde le bassin stable"],
  ["gainage-lat-rot", "Gainage latéral avec rotation", "gainage", "pdc", 2, ["obliques"], ["epaules", "abdos"], "Sur un avant-bras, corps aligné|Passe le bras libre sous le buste puis ouvre vers le plafond|Change de côté"],
  ["gainage-lat-genou", "Gainage latéral genoux au sol", "gainage", "pdc", 1, ["obliques"], ["abdos"], "Sur un avant-bras, genoux pliés au sol|Pousse la hanche vers le haut|Tiens puis change de côté"],
  ["crunch-velo", "Crunch vélo", "gainage", "pdc", 1, ["abdos", "obliques"], [], "Sur le dos, mains derrière la tête sans tirer sur la nuque|Amène le coude vers le genou opposé en tendant l'autre jambe|Alterne sans à-coups"],
  ["releve-jambes-sol", "Relevé de jambes allongé", "gainage", "pdc", 1, ["abdos"], [], "Sur le dos, mains sous les fesses|Monte les jambes tendues à la verticale|Redescends lentement sans toucher le sol"],
  ["v-ups", "V-ups", "gainage", "pdc", 2, ["abdos"], [], "Allongé bras au-dessus de la tête|Monte en même temps buste et jambes tendues pour toucher les pieds|Redescends contrôlé"],
  ["bird-dog", "Bird dog", "gainage", "pdc", 1, ["lombaires", "abdos"], ["fessiers", "epaules"], "À quatre pattes, dos neutre|Tends bras et jambe opposés sans bouger le bassin|Tiens 2 s et alterne"],
  ["l-sit", "L-sit", "gainage", "pdc", 3, ["abdos"], ["triceps", "quadriceps"], "Mains au sol ou sur des parallettes|Décolle les fesses, jambes tendues devant|Tiens bras verrouillés"],
  ["dragon-flag", "Dragon flag", "gainage", "pdc", 3, ["abdos"], ["lombaires"], "Allongé sur un banc, mains derrière la tête tenant le banc|Monte le corps gainé à la verticale sur les épaules|Redescends très lentement, corps droit"],
  ["crunch-talon", "Crunch talons (touchers)", "gainage", "pdc", 1, ["obliques"], ["abdos"], "Sur le dos, genoux pliés, épaules décollées|Va toucher un talon puis l'autre en restant enroulé|Petits mouvements rapides"],
  ["mountain-lent", "Mountain climbers lents", "gainage", "pdc", 1, ["abdos"], ["epaules", "quadriceps"], "Position de pompe|Amène un genou vers la poitrine, reviens, change|Garde le bassin bas et stable"],
  ["superman-hold", "Superman tenu", "gainage", "pdc", 1, ["lombaires"], ["fessiers"], "À plat ventre, bras devant|Décolle bras, poitrine et jambes|Tiens en regardant le sol"],
  ["pont-fessier-pdc", "Pont fessier au sol", "muscu", "pdc", 1, ["fessiers"], ["ischios", "lombaires"], "Sur le dos, pieds à plat près des fesses|Pousse dans les talons pour monter le bassin|Serre les fessiers en haut, redescends lentement"],
  ["squat-saute", "Squat sauté", "plio", "pdc", 2, ["quadriceps", "fessiers"], ["mollets"], "Descends en squat|Saute le plus haut possible|Réceptionne-toi en souplesse et enchaîne"],
  ["burpee", "Burpees", "cardio", "pdc", 2, ["quadriceps", "pecs"], ["epaules", "abdos"], "Accroupis, mains au sol|Saute pieds en arrière, pompe facultative|Ramène les pieds et saute bras en l'air"],
  ["jumping-jack", "Jumping jacks", "cardio", "pdc", 1, ["mollets"], ["epaules"], "Saute en écartant bras et jambes|Reviens pieds joints bras le long du corps|Rythme régulier"],
  ["fente-laterale", "Fente latérale", "muscu", "pdc", 1, ["quadriceps", "adducteurs"], ["fessiers"], "Grand pas sur le côté|Fléchis la jambe d'appui, l'autre reste tendue|Repousse pour revenir"],
  ["cossack", "Squat cosaque", "mobilite", "pdc", 2, ["adducteurs", "quadriceps"], ["fessiers"], "Pieds très écartés|Descends sur une jambe, l'autre tendue pointe vers le haut|Passe d'un côté à l'autre"],
  ["pistol-assist", "Squat sur une jambe assisté", "muscu", "pdc", 2, ["quadriceps", "fessiers"], [], "Tiens un appui (poteau, sangle)|Descends sur une jambe, l'autre tendue devant|Remonte en poussant dans le talon"],
  ["nordic-assist", "Nordic hamstring assisté", "muscu", "pdc", 3, ["ischios"], [], "À genoux, chevilles bloquées|Descends le buste droit le plus lentement possible|Rattrape-toi avec les mains, remonte en t'aidant"],
  ["pompes-genoux", "Pompes sur les genoux", "muscu", "pdc", 1, ["pecs"], ["triceps", "epaules"], "Genoux au sol, corps aligné des genoux à la tête|Descends la poitrine près du sol|Pousse fort"],
  ["pompes-archer", "Pompes archer", "muscu", "pdc", 3, ["pecs"], ["triceps", "epaules"], "Mains très écartées|Descends vers une main, l'autre bras reste tendu|Alterne les côtés"],
  ["dips-chaise", "Dips sur chaise", "muscu", "pdc", 1, ["triceps"], ["pecs", "epaules"], "Mains sur le bord d'une chaise stable|Descends en pliant les coudes vers l'arrière|Pousse pour remonter"],
  ["rowing-table", "Rowing sous une table", "muscu", "pdc", 2, ["dorsaux", "milieudos"], ["biceps"], "Allongé sous une table solide, mains au bord|Tire la poitrine vers la table, corps gainé|Redescends contrôlé"],
  ["superman-yt", "Y-T au sol", "muscu", "pdc", 1, ["milieudos", "trapezes"], ["epaules"], "À plat ventre|Monte les bras en Y puis en T, pouces vers le plafond|Serre les omoplates"],
  ["chaise-murale", "Chaise contre le mur", "muscu", "pdc", 1, ["quadriceps"], ["fessiers"], "Dos au mur, cuisses parallèles au sol|Genoux au-dessus des chevilles|Tiens le temps prévu"],
  ["mollets-marche", "Mollets sur une marche", "muscu", "pdc", 1, ["mollets"], [], "Avant des pieds sur une marche|Descends les talons sous la marche|Monte le plus haut possible"],
  ["gamme-skip-a", "Montées de genoux (skipping A)", "course", "pdc", 1, ["quadriceps"], ["mollets", "abdos"], "Monte le genou à hauteur de hanche|Pose l'avant du pied sous le bassin|Bras actifs, petites foulées rapides"],
  ["gamme-talons", "Talons-fesses", "course", "pdc", 1, ["ischios"], ["mollets"], "Ramène les talons vers les fesses|Reste sur l'avant du pied|Fréquence élevée"],
  ["gamme-skip-b", "Skipping B (jambe tendue griffée)", "course", "pdc", 2, ["ischios", "quadriceps"], [], "Monte le genou, tends la jambe devant|Ramène le pied en griffant le sol vers l'arrière|Rythme régulier"],
  ["gamme-bondissantes", "Foulées bondissantes", "course", "pdc", 2, ["quadriceps", "mollets"], ["fessiers"], "Grandes foulées en bondissant|Pousse fort sur la jambe arrière|Atterris sur l'avant du pied"],
  ["gamme-chasses", "Pas chassés", "course", "pdc", 1, ["adducteurs", "abducteurs"], ["mollets"], "De profil, pas chassés sans croiser les pieds|Reste bas sur les appuis|Change de côté"],
  ["gamme-acceleration", "Accélérations progressives (lignes droites)", "course", "pdc", 1, ["quadriceps", "ischios"], ["mollets"], "60 à 100 m en accélérant progressivement|Termine vite mais relâché|Retour en marchant"],
  ["gamme-cotes", "Montées de côte courtes", "course", "pdc", 2, ["quadriceps", "fessiers"], ["mollets"], "Côte de 6 à 10 %|8 à 15 s d'effort vif|Redescends en marchant"],
  ["rot-thoracique", "Rotation thoracique à quatre pattes", "mobilite", "pdc", 1, ["milieudos"], ["obliques"], "Main derrière la tête|Tourne le coude vers le plafond en suivant du regard|Bassin immobile"],
  ["hanche-9090", "Mobilité 90/90 des hanches", "mobilite", "pdc", 1, ["fessiers", "abducteurs"], [], "Assis, les deux genoux à 90°|Bascule les genoux d'un côté à l'autre sans les mains si possible|Buste droit"],
  ["chat-vache", "Chat-vache", "mobilite", "pdc", 1, ["lombaires"], ["abdos"], "À quatre pattes|Arrondis le dos en expirant puis creuse en inspirant|Mouvement lent"],
  ["fente-basse", "Fente basse (fléchisseurs de hanche)", "etirement", "pdc", 1, ["quadriceps"], ["abdos"], "Genou arrière au sol|Avance le bassin sans cambrer|Change de côté"],
  ["pigeon", "Posture du pigeon", "etirement", "pdc", 1, ["fessiers"], ["lombaires"], "Jambe avant pliée devant toi, l'autre tendue derrière|Penche le buste vers l'avant|Respire et relâche"],
  ["wall-slide", "Glissés au mur (wall slides)", "mobilite", "pdc", 1, ["epaules", "trapezes"], ["milieudos"], "Dos et avant-bras contre le mur|Fais glisser les bras vers le haut sans décoller|Redescends en serrant les omoplates"],
  ["dislocation", "Passages d'épaules au bâton ou à l'élastique", "mobilite", "elastique", 1, ["epaules"], ["pecs"], "Prise large|Passe les bras tendus au-dessus de la tête jusque derrière|Reviens devant, sans forcer"],
  ["cheville-genou-mur", "Mobilité de cheville genou au mur", "mobilite", "pdc", 1, ["mollets"], [], "Pied à 10 cm du mur|Avance le genou vers le mur sans décoller le talon|Recule le pied si c'est facile"],
  ["rotation-poignets", "Rotations des poignets", "echauffement", "pdc", 1, ["avantbras"], [], "Doigts croisés|Fais des cercles dans les deux sens|Relâché"],
  ["cercles-hanches-debout", "Cercles de hanches debout", "echauffement", "pdc", 1, ["fessiers"], ["lombaires"], "Mains sur les hanches|Grands cercles avec le bassin|Change de sens"],
  ["fentes-avant-alt", "Fentes avant alternées", "echauffement", "pdc", 1, ["quadriceps", "fessiers"], [], "Grand pas en avant, genou arrière près du sol|Repousse pour revenir|Alterne"]
];

/* ---------- base d'exercices (bibliothèque libre de droits, traduite) ---------- */
const PX_DB = { list: null, map: {}, loading: false, err: "" };
function pxHouse(){
  return PX_HOUSE.map(([id, n, cat, eq, lv, p, s, ins]) => ({ id: "h-" + id, n, en: "", cat, eq, lv, p, s, img: "", ins: ins.split("|"), fr: true, src: "maison" }));
}
function pxLibItems(){
  return Object.values(LIB).filter(x => !String(x.id).startsWith("x-") && !String(x.id).startsWith("h-")).map(x => {
    const z = (PX_LIBMUS[x.mus] || []).slice();
    return { id: x.id, n: x.n, en: "", cat: x.pat === "core" || x.pat === "core_lat" ? "gainage" : "muscu", eq: ({ "poids du corps": "pdc", "haltères": "halteres" }[x.eq] || x.eq || "aucun"), lv: 0, p: z, s: [], img: "", icon: x.icon, ins: [], fr: true, src: "appli" };
  });
}
async function pxLoadDB(){
  if(PX_DB.list || PX_DB.loading) return; PX_DB.loading = true;
  let raw = null;
  try{ const r = await fetch("data/exdb.json"); if(!r.ok) throw new Error("HTTP " + r.status); raw = await r.json() }catch(e){ PX_DB.err = "La grande base d'exercices n'a pas pu se charger (" + (e.message || "erreur") + "). Les exercices de l'appli restent disponibles." }
  const list = pxLibItems().concat(pxHouse());
  if(raw) raw.forEach(([id, n, en, cat, eq, lv, p, s, img, ins, mech, force]) => list.push({ id, n, en, cat, eq, lv, p, s, img: img || 0, ins, fr: false, mech, force, src: "free-exercise-db" }));
  list.forEach(x => { x._t = PX_NORM(x.n + " " + x.en + " " + (PX_CATS[x.cat] || "") + " " + (PX_EQ[x.eq] || "")); PX_DB.map[x.id] = x });
  PX_DB.list = list; PX_DB.loading = false; pxRegisterAll(); safeRender();
}
/* exercices de la base -> utilisables dans les séances, l'atlas et les statistiques */
function pxRegister(x){
  if(!x || LIB[x.id] || !(String(x.id).startsWith("x-") || String(x.id).startsWith("h-"))) return;
  const mus = PX_ZONE_LIB[x.p[0]] || "abdos", time = /gainage|etirement|mobilite|massage|echauffement/.test(x.cat) && !/crunch|releve|v-ups|crunch|pont|pompes|squat|fente/.test(x.id);
  LIB[x.id] = { id: x.id, n: x.n, pat: "", mus, eq: PX_EQ[x.eq] || "", rest: x.cat === "muscu" || x.cat === "force" ? 90 : 45, time, bw: x.eq === "pdc", icon: x.img && window.WA_CONFIG ? "../ex/" + x.img : ({ gainage: "gainage", cardio: "i-flame", plio: "i-flame", course: "i-steps", muscu: "i-dumbbell", force: "i-dumbbell" }[x.cat] || "i-muscle") };
}
function pxRegisterAll(){ Object.values(state.customs || {}).forEach(c => (c && c.ex || []).forEach(e => pxRegister(PX_DB.map[e.id]))) }
const _pxAtDefault = atDefault;
atDefault = function(id){
  const x = PX_DB.map[id];
  if(x && (String(id).startsWith("x-") || String(id).startsWith("h-"))){
    if(_atCache[id]) return _atCache[id];
    const L = {}; x.p.forEach(z => (PX_ZONE_ATLAS[z] || []).forEach(a => L[a] = 1)); x.s.forEach(z => (PX_ZONE_ATLAS[z] || []).forEach(a => { if(!L[a]) L[a] = .5 }));
    const list = Object.entries(L).filter(([a]) => ATM[a]); return _atCache[id] = { list, src: list.length ? "base d'exercices" : "aucune" };
  }
  return _pxAtDefault(id);
};
const _pxExInfo = exInfo;
exInfo = function(id, cur){ if(!LIB[id] && PX_DB.map[id]) pxRegister(PX_DB.map[id]); return _pxExInfo(id, cur) };

/* ---------- recherche ---------- */
function pxSearch(q, zone, f){
  const list = PX_DB.list || pxLibItems().concat(pxHouse());
  const toks = PX_NORM(q).split(/[^a-z0-9-]+/).filter(Boolean);
  const want = []; const txt = [];
  toks.forEach(t => { const s = PX_SYN.find(([re]) => re.test(t)); if(s) want.push(s[1]); else if(t.length > 1 && !["de", "du", "des", "la", "le", "les", "a", "au", "aux", "et", "en", "pour"].includes(t)) txt.push(t) });
  const out = [];
  for(const x of list){
    if(f.cat && x.cat !== f.cat) continue;
    if(f.eq && x.eq !== f.eq) continue;
    if(f.lvl && x.lv && x.lv > +f.lvl) continue;
    if(zone && !x.p.includes(zone) && !x.s.includes(zone)) continue;
    let sc = 0, ok = true;
    for(const g of want){ const hp = x.p.some(z => g.includes(z)), hs = x.s.some(z => g.includes(z)); if(!hp && !hs){ ok = false; break } sc += hp ? 6 : 2 }
    if(!ok) continue;
    for(const t of txt){ const i = x._t ? x._t.indexOf(t) : PX_NORM(x.n).indexOf(t); if(i < 0){ ok = false; break } sc += i === 0 ? 5 : 3 }
    if(!ok) continue;
    if(zone) sc += x.p.includes(zone) ? 4 : 1;
    sc += x.fr ? 2 : 0; sc += x.src === "appli" ? 2 : 0; sc -= (x.lv || 1) * .2;
    out.push([sc, x]);
  }
  out.sort((a, b) => b[0] - a[0] || a[1].n.localeCompare(b[1].n, "fr"));
  return out.map(o => o[1]);
}

/* ---------- corps à toucher (schéma) ---------- */
const PX_BODY_BASE = `<circle cx="100" cy="32" r="19"/><rect x="90" y="48" width="20" height="18" rx="6"/>
  <path d="M60 66 Q100 56 140 66 L152 82 Q148 140 134 200 L138 238 Q100 252 62 238 L66 200 Q52 140 48 82 Z"/>
  <path d="M50 78 Q34 84 33 112 L27 170 Q22 212 20 252 L34 254 Q38 212 43 172 L56 120 Z"/><path d="M150 78 Q166 84 167 112 L173 170 Q178 212 180 252 L166 254 Q162 212 157 172 L144 120 Z"/>
  <path d="M64 236 Q58 290 64 332 Q60 372 66 412 L88 412 Q92 372 89 332 Q99 290 99 246 Z"/><path d="M136 236 Q142 290 136 332 Q140 372 134 412 L112 412 Q108 372 111 332 Q101 290 101 246 Z"/>`;
const PX_BODY = {
  front: [["cou", `<rect x="92" y="52" width="16" height="13" rx="4"/>`], ["epaules", `<ellipse cx="56" cy="84" rx="12" ry="10"/><ellipse cx="144" cy="84" rx="12" ry="10"/>`],
    ["pecs", `<path d="M66 88 Q82 82 98 88 L98 118 Q82 124 66 114 Z"/><path d="M102 88 Q118 82 134 88 L134 114 Q118 124 102 118 Z"/>`],
    ["biceps", `<ellipse cx="42" cy="120" rx="7" ry="20"/><ellipse cx="158" cy="120" rx="7" ry="20"/>`], ["avantbras", `<ellipse cx="31" cy="202" rx="6" ry="27"/><ellipse cx="169" cy="202" rx="6" ry="27"/>`],
    ["abdos", `<rect x="88" y="124" width="24" height="70" rx="7"/>`], ["obliques", `<path d="M68 124 L85 128 L85 192 L72 196 Q65 160 68 124 Z"/><path d="M132 124 L115 128 L115 192 L128 196 Q135 160 132 124 Z"/>`],
    ["abducteurs", `<ellipse cx="66" cy="238" rx="6" ry="13"/><ellipse cx="134" cy="238" rx="6" ry="13"/>`],
    ["quadriceps", `<path d="M71 248 Q80 241 90 248 L88 320 Q80 328 72 320 Z"/><path d="M110 248 Q120 241 129 248 L128 320 Q120 328 112 320 Z"/>`],
    ["adducteurs", `<path d="M91 250 L98 250 L96 300 L91 296 Z"/><path d="M102 250 L109 250 L109 296 L104 300 Z"/>`],
    ["mollets", `<ellipse cx="77" cy="366" rx="7" ry="28"/><ellipse cx="123" cy="366" rx="7" ry="28"/>`]],
  back: [["trapezes", `<path d="M80 60 L120 60 L134 76 L100 98 L66 76 Z"/>`], ["epaules", `<ellipse cx="56" cy="86" rx="12" ry="10"/><ellipse cx="144" cy="86" rx="12" ry="10"/>`],
    ["dorsaux", `<path d="M64 98 L94 102 L92 160 Q75 150 66 130 Z"/><path d="M136 98 L106 102 L108 160 Q125 150 134 130 Z"/>`], ["milieudos", `<rect x="94" y="100" width="12" height="56" rx="4"/>`],
    ["lombaires", `<rect x="84" y="164" width="32" height="34" rx="7"/>`], ["triceps", `<ellipse cx="42" cy="120" rx="7" ry="20"/><ellipse cx="158" cy="120" rx="7" ry="20"/>`],
    ["avantbras", `<ellipse cx="31" cy="202" rx="6" ry="27"/><ellipse cx="169" cy="202" rx="6" ry="27"/>`],
    ["fessiers", `<path d="M66 208 Q82 201 98 211 L98 244 Q82 252 66 240 Z"/><path d="M134 208 Q118 201 102 211 L102 244 Q118 252 134 240 Z"/>`],
    ["ischios", `<path d="M70 256 Q80 249 90 256 L88 322 Q80 330 72 322 Z"/><path d="M130 256 Q120 249 110 256 L112 322 Q120 330 128 322 Z"/>`],
    ["mollets", `<ellipse cx="77" cy="362" rx="9" ry="27"/><ellipse cx="123" cy="362" rx="9" ry="27"/>`]] };
function pxBodyHTML(sel, attr){
  const one = side => `<svg viewBox="0 0 200 420" class="pxbody" role="group" aria-label="Corps vu de ${side === "front" ? "face" : "dos"}"><g class="pxsil">${PX_BODY_BASE}</g>
    ${PX_BODY[side].map(([z, d]) => `<g class="pxz ${sel === z ? "on" : ""}" ${attr}="${z}" role="button" tabindex="0" aria-label="${PX_ZONES[z][0]}" aria-pressed="${sel === z}"><title>${PX_ZONES[z][0]}</title>${d}</g>`).join("")}</svg>`;
  return `<div class="pxbodies"><div><span class="meta">Face</span>${one("front")}</div><div><span class="meta">Dos</span>${one("back")}</div></div>`;
}

/* ---------- écrans : bibliothèque d'exercices ---------- */
const PX_CAT_ICO = { muscu: "M6 10h2v4H6zM16 10h2v4h-2zM8 11h8v2H8zM3 9h2v6H3zM19 9h2v6h-2z", gainage: "M3 14h18v2H3zM5 11h4l2-2h6v2h-5l-2 2H5z", etirement: "M12 3a2 2 0 110 4 2 2 0 010-4zM6 20l4-7-2-3 4-2 3 4 4 1-1 2-4-1-2 3 3 3-1 1-4-3-2 2z",
  mobilite: "M12 4a8 8 0 108 8h-2a6 6 0 11-6-6V4zm0 0l3 3-3 3", cardio: "M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z", course: "M13 4a2 2 0 110 4 2 2 0 010-4zM7 21l3-6 2 2v5h2v-6l-2-3 1-3 2 2h4v-2h-3l-3-3-4 1-3 4 2 1 2-2-3 7z",
  plio: "M12 3l4 6h-3v6h-2V9H8zM5 19h14v2H5z", echauffement: "M12 2c1 4-3 5-3 9a3 3 0 006 0c0-2-1-3-1-3 2 1 4 3 4 6a6 6 0 01-12 0c0-6 6-8 6-12z", massage: "M4 10h16v4H4zM2 11h2v2H2zm18 0h2v2h-2z",
  force: "M6 10h2v4H6zM16 10h2v4h-2zM8 11h8v2H8zM3 9h2v6H3zM19 9h2v6h-2z", halte: "M5 10h14v2H5zM3 8h2v6H3zm16 0h2v6h-2zM11 12h2v8h-2z", strongman: "M4 16h16v3H4zM7 9h10l2 7H5z" };
function pxIcon(x, cls){
  if(x.icon) return `<img class="${cls || "thumb"}" src="icons/${esc(x.icon)}.webp" alt="" loading="lazy">`;
  return `<span class="${cls || "thumb"} pxico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${PX_CAT_ICO[x.cat] || PX_CAT_ICO.muscu}"/></svg></span>`;
}
function pxChips(x){ return `<span class="mchips">${x.p.map(z => `<span class="mchip p">${esc((PX_ZONES[z] || [z])[0])}</span>`).join("")}${x.s.slice(0, 3).map(z => `<span class="mchip s">${esc((PX_ZONES[z] || [z])[0])}</span>`).join("")}</span>` }
function pxRow(x, pickMode){
  const on = pickMode && PX.pick && PX.pick.sel.includes(x.id);
  return `<button class="pxrow ${on ? "on" : ""}" ${pickMode ? `data-pxpick="${pxEsc(x.id)}" aria-pressed="${on}"` : `data-pxopen="${pxEsc(x.id)}"`}>${pxIcon(x)}<span class="pxmid"><b>${esc(x.n)}</b><span class="meta">${esc(PX_CATS[x.cat] || "")} · ${esc(PX_EQ[x.eq] || "")}${x.lv ? " · " + PX_LVL[x.lv] : ""}</span>${pxChips(x)}</span>${pickMode ? `<span class="pxchk">${on ? "✓" : "+"}</span>` : `<span class="chev">›</span>`}</button>`;
}
function pxFilters(){
  const sel = (id, cur, opts, l) => `<select id="${id}" aria-label="${l}"><option value="">${l}</option>${opts.map(([v, t]) => `<option value="${v}" ${cur === v ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  return `<div class="pxfilters">${sel("px-cat", PX.cat, Object.entries(PX_CATS), "Tous les types")}${sel("px-eq", PX.eq, Object.entries(PX_EQ), "Tout le matériel")}${sel("px-lvl", PX.lvl, [["1", "Débutant"], ["2", "Jusqu'à intermédiaire"]], "Tous les niveaux")}</div>`;
}
function viewExLib(pickMode){
  if(!PX_DB.list && !PX_DB.loading) pxLoadDB();
  if(PX.open && !pickMode) return viewExSheet(PX.open);
  const res = pxSearch(PX.q, PX.zone, { cat: PX.cat, eq: PX.eq, lvl: PX.lvl }), shown = res.slice(0, PX.limit);
  const total = (PX_DB.list || []).length;
  return `${pickMode ? "" : statusNotice()}
  <section class="card"><h2 class="ttl">${pickMode ? "Ajouter des exercices" : "Exercices"}</h2>
    <input type="search" id="px-q" placeholder="Rechercher : abdos, pompes, fessiers, kettlebell…" value="${pxEsc(PX.q)}" autocomplete="off">
    ${pxFilters()}
    <details class="pxbodywrap" ${PX.zone || !PX.q ? "open" : ""}><summary>Toucher une zone du corps${PX.zone ? " · " + esc(PX_ZONES[PX.zone][0]) : ""}</summary>${pxBodyHTML(PX.zone, "data-pxzone")}
      <div class="chips">${Object.entries(PX_ZONES).map(([z, [l]]) => `<button class="chip ${PX.zone === z ? "on" : ""}" data-pxzone="${z}">${l}</button>`).join("")}</div></details>
    <span class="meta">${PX_DB.loading ? "Chargement de la base complète…" : PX_DB.err ? esc(PX_DB.err) : `${res.length.toLocaleString("fr-FR")} exercice${res.length > 1 ? "s" : ""} sur ${total.toLocaleString("fr-FR")}`}${PX.zone || PX.q || PX.cat || PX.eq || PX.lvl ? ` · <button class="linkbtn" data-pxreset="1">Tout effacer</button>` : ""}</span></section>
  ${pickMode && PX.pick.sel.length ? `<div class="pxpickbar"><span><b>${PX.pick.sel.length}</b> sélectionné${PX.pick.sel.length > 1 ? "s" : ""}</span><button class="btn" data-pxpickdone="1">Ajouter à la séance</button></div>` : ""}
  <section class="card"><div class="pxlist">${shown.map(x => pxRow(x, pickMode)).join("") || `<p class="empty">Aucun exercice ne correspond. Essaie un autre mot ou retire un filtre.</p>`}</div>
    ${res.length > shown.length ? `<button class="btn ghost wide" data-pxmore="1">Afficher plus (${res.length - shown.length} restants)</button>` : ""}</section>
  ${pickMode ? `<section class="card"><button class="btn ghost wide" data-pxpickcancel="1">Annuler</button></section>` : pxCreditHTML()}`;
}
function pxCreditHTML(){
  return `<section class="card"><span class="meta">Base d'exercices : exercices de l'appli, ajouts maison et <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener">Free Exercise DB</a> (domaine public, licence Unlicense), noms traduits en français. Les consignes de cette base sont en anglais.</span></section>`;
}
function viewExSheet(id){
  const x = PX_DB.map[id] || pxLibItems().find(e => e.id === id);
  if(!x) return `<button class="back" data-pxclose="1">‹ Exercices</button><section class="card"><p class="empty">Exercice introuvable.</p></section>`;
  const tr = PX.tr[id];
  const hist = pxHistory(id);
  return `<button class="back" data-pxclose="1">‹ Exercices</button>
  <section class="card pxsheet">${x.img ? `<img class="pxphoto" data-pxph="${x.img}" alt="${pxEsc(x.n)}">` : x.icon ? `<img class="pxphoto icon" src="icons/${esc(x.icon)}.webp" alt="">` : ""}
    <h2>${esc(x.n)}</h2>${x.en ? `<span class="meta">${esc(x.en)}</span>` : ""}
    ${pxChips(x)}
    <div class="kpis3"><div><span class="lbl">Type</span><span class="v sm">${esc(PX_CATS[x.cat] || "–")}</span></div><div><span class="lbl">Matériel</span><span class="v sm">${esc(PX_EQ[x.eq] || "–")}</span></div><div><span class="lbl">Niveau</span><span class="v sm">${x.lv ? PX_LVL[x.lv] : "–"}</span></div></div>
    ${x.ins && x.ins.length ? `<span class="lbl">Consignes${x.fr || tr ? "" : " (en anglais)"}</span><ol class="pxins">${(tr || x.ins).map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      ${!x.fr && !tr && PX.canAI ? `<button class="linkbtn" data-pxtr="${pxEsc(id)}" ${PX.trBusy ? "disabled" : ""}>${PX.trBusy === id ? "Traduction en cours…" : "Traduire les consignes en français (IA)"}</button>` : ""}${tr ? `<span class="meta">Traduction automatique par IA, à relire.</span>` : ""}` : x.src === "appli" ? `<span class="meta">Exercice de ton programme : la technique et l'historique sont détaillés pendant la séance.</span>` : ""}
    ${hist.length ? `<span class="lbl">Tes dernières fois</span><div class="pxhist">${hist.slice(0, 5).map(h => `<span><b>${fmtShort.format(parseKey(h.k))}</b> ${esc(h.txt)}</span>`).join("")}</div>` : ""}
    <div class="row"><button class="btn" data-pxaddto="${pxEsc(id)}">Ajouter à une séance</button></div>
    ${PX.addto === id ? pxAddToHTML(id) : ""}
    <span class="meta">${x.src === "free-exercise-db" ? "Source : Free Exercise DB (domaine public). Photo de démonstration issue de la même base." : x.src === "maison" ? "Exercice ajouté à l'appli, consignes rédigées en français." : "Exercice de la bibliothèque d'origine de l'appli."}</span></section>`;
}
function pxHistory(id){
  const out = [];
  Object.keys(state.sessions).sort().reverse().slice(0, 120).forEach(k => { const s = state.sessions[k]; const e = s && s.ex && s.ex[id]; if(!e || !e.sets) return;
    const sets = e.sets.filter(st => num(st.r) != null); if(!sets.length) return;
    out.push({ k, txt: sets.map(st => (num(st.kg) != null ? fmt(num(st.kg), num(st.kg) % 1 ? 1 : 0) + " kg × " : "") + st.r).join(" · ") }) });
  return out;
}
function pxAddToHTML(id){
  const mine = Object.entries(state.customs || {}).filter(([, c]) => c && !c.archived);
  return `<div class="pxaddto"><span class="lbl">Dans quelle séance ?</span>
    <button class="crow" data-pxaddnew="${pxEsc(id)}"><b>+ Nouvelle séance</b><span class="meta">Ouvre l'éditeur avec cet exercice</span></button>
    ${mine.map(([cid, c]) => `<button class="crow" data-pxaddcust="${cid}|${pxEsc(id)}"><b>${esc(c.name)}</b><span class="meta">${(c.ex || []).length} exercice${(c.ex || []).length > 1 ? "s" : ""}</span></button>`).join("")}</div>`;
}
async function pxTranslate(id){
  const x = PX_DB.map[id]; if(!x || PX.trBusy) return;
  PX.trBusy = id; render();
  try{
    const sample = await window.claude.use("sample"); if(!sample) throw new Error("IA indisponible");
    const r = await sample.json(`Traduis en français ces consignes d'un exercice de musculation nommé « ${x.n} ». Réponds uniquement par un tableau JSON de chaînes, une par étape, dans le même ordre, avec un français simple et précis, en tutoyant.\n\n${JSON.stringify(x.ins)}`, { modelTier: "quick" });
    if(Array.isArray(r) && r.length) PX.tr[id] = r.map(String).slice(0, 12);
  }catch(e){ PX.msg = "Traduction impossible pour le moment." }
  PX.trBusy = ""; render();
}
(async () => { try{ const s = window.claude && window.claude.use ? await window.claude.use("sample") : null; PX.canAI = !!s && !window.WA_CONFIG }catch(e){ PX.canAI = false } })();

/* photos : un fichier par photo sur le web, regroupées par lots dans la version Claude (limite de fichiers) */
const PX_CHUNK = 60, pxChunks = {};
async function pxPhoto(n){ if(window.WA_CONFIG) return "ex/" + n + ".webp"; const c = Math.floor((n - 1) / PX_CHUNK);
  if(!pxChunks[c]) pxChunks[c] = fetch("ex/p" + c + ".json").then(r => r.ok ? r.json() : {}).catch(() => ({})); const m = await pxChunks[c]; return m[n] || "" }
function pxFillPhotos(){ document.querySelectorAll("img[data-pxph]:not([src])").forEach(img => { pxPhoto(+img.dataset.pxph).then(u => { if(u) img.src = u; else img.remove() }) }) }
