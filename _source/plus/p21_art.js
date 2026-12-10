/* =====================================================================
   3D2Y — DIRECTION ARTISTIQUE (décembre 2026)
   Illustrations originales dessinées en SVG pour 3D2Y (aucune image
   externe, aucun élément d'une œuvre existante). Purement visuel :
   ne lit ni n'écrit aucune donnée.
   ===================================================================== */
const A3 = {};
A3.rm = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches } catch (e) { return false } })();
let a3n = 0; const a3id = p => p + (++a3n);

/* ---------- Trois sabres : composition originale ---------- */
A3.sabres = function(o){
  o = o || {}; const u = a3id("sb"), anim = !A3.rm && o.anim !== false;
  /* une lame : pointe en haut (y = 0), poignée en bas (y = 372) ; trois gardes et trois tressages différents */
  const tsuba = [
    `<ellipse cx="0" cy="266" rx="24" ry="7.5" fill="url(#${u}gd)" stroke="#0B3B27" stroke-width="1.2"/><ellipse cx="0" cy="266" rx="13" ry="3.6" fill="none" stroke="#7CF3C1" stroke-opacity=".55" stroke-width=".9"/>`,
    `<path d="M-22 262 L-14 258 L14 258 L22 262 L22 270 L14 274 L-14 274 L-22 270 Z" fill="url(#${u}gd)" stroke="#0B3B27" stroke-width="1.2"/><path d="M-15 266 H15" stroke="#7CF3C1" stroke-opacity=".5" stroke-width=".9"/>`,
    `<path d="M0 257 C10 257 14 261 24 262 C26 266 26 266 24 270 C14 271 10 275 0 275 C-10 275 -14 271 -24 270 C-26 266 -26 266 -24 262 C-14 261 -10 257 0 257 Z" fill="url(#${u}gd)" stroke="#0B3B27" stroke-width="1.2"/><circle cx="0" cy="266" r="3" fill="#7CF3C1" fill-opacity=".6"/>`];
  const wrap = ["#0E5A3A", "#16221D", "#2A3833"];
  const blade = (i) => `<g>
      <path d="M0 0 C4 5 8.5 16 10 30 C11 110 11 190 10.5 252 L-4 252 C-4.5 190 -4.5 110 -4 34 C-3.5 18 -2 7 0 0 Z" fill="url(#${u}bl)"/>
      <path d="M0 0 C4 5 8.5 16 10 30 C11 110 11 190 10.5 252 L7 252 C7.4 190 7.4 110 6.6 32 C5.5 18 3 7 0 0 Z" fill="#E9FFF6" fill-opacity=".5"/><path d="M-3.6 33 L9.6 28" stroke="#DDEDE6" stroke-opacity=".7" stroke-width=".8"/>
      <path d="M3 40 C6.5 100 8.2 170 8 248" fill="none" stroke="#7CF3C1" stroke-width=".9" stroke-opacity=".75" stroke-dasharray="7 3 2 3"/>
      <path d="M0 0 C4 5 8.5 16 10 30 C11 110 11 190 10.5 252 L-4 252 C-4.5 190 -4.5 110 -4 34 C-3.5 18 -2 7 0 0 Z" fill="url(#${u}sh)" style="mix-blend-mode:screen"/>
      <rect x="-5.5" y="250" width="16" height="9" rx="1.5" fill="#1F8F5F"/><rect x="-5.5" y="250" width="16" height="3" rx="1" fill="#8BF5C8" fill-opacity=".5"/>
      ${tsuba[i]}
      <rect x="-5" y="274" width="14" height="86" rx="5" fill="${wrap[i]}"/>
      <rect x="-5" y="274" width="14" height="86" rx="5" fill="url(#${u}tk)" opacity=".9"/>
      <rect x="-6" y="356" width="16" height="12" rx="4" fill="url(#${u}gd)"/>
      ${i === 1 ? `<path d="M2 368 C-6 384 8 392 -2 404" fill="none" stroke="#35D995" stroke-width="2" stroke-linecap="round" opacity=".8"/>` : ""}
    </g>`;
  const pos = [[-38, 0], [38, 1], [0, 2]];
  const swords = pos.map(([a, i]) => `<g transform="translate(200 214) rotate(${a}) translate(-3 -200)">${blade(i)}</g>`);
  const sparks = [[118, 92, 1.6], [290, 118, 1.2], [96, 262, 1.1], [312, 250, 1.8], [200, 46, 1.3], [256, 74, .9], [140, 318, 1], [262, 330, 1.4]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7CF3C1"${anim ? `><animate attributeName="opacity" values=".15;1;.15" dur="${2.4 + i * .35}s" repeatCount="indefinite"/></circle>` : ` opacity=".7"/>`}`).join("");
  return `<svg class="a3-sabres ${o.cls || ""}" viewBox="0 0 400 420" role="img" aria-label="Illustration 3D2Y : trois sabres croisés">
  <defs>
    <radialGradient id="${u}gl" cx="50%" cy="48%" r="50%"><stop offset="0" stop-color="#35D995" stop-opacity=".55"/><stop offset=".45" stop-color="#0E7A4E" stop-opacity=".22"/><stop offset="1" stop-color="#04120C" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}bl" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#1B2622"/><stop offset=".35" stop-color="#8FA59C"/><stop offset=".6" stop-color="#DDEDE6"/><stop offset=".8" stop-color="#5EE3AE"/><stop offset="1" stop-color="#14231D"/></linearGradient>
    <linearGradient id="${u}sh" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#E8FFF4" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>${anim ? `<animateTransform attributeName="gradientTransform" type="translate" values="0 -60;0 420;0 420" keyTimes="0;.55;1" dur="4.2s" repeatCount="indefinite"/>` : ""}</linearGradient>
    <linearGradient id="${u}gd" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6FE9B6"/><stop offset=".5" stop-color="#1A7A50"/><stop offset="1" stop-color="#0A2E1E"/></linearGradient>
    <pattern id="${u}tk" width="14" height="10" patternUnits="userSpaceOnUse" x="-5" y="274"><path d="M0 0 L7 5 L14 0 M0 10 L7 5 L14 10" stroke="#7CF3C1" stroke-opacity=".55" stroke-width="1.3" fill="none"/><path d="M7 2.5 L10 5 L7 7.5 L4 5 Z" fill="#04120C" fill-opacity=".55"/></pattern>
    <radialGradient id="${u}mi" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#35D995" stop-opacity=".35"/><stop offset="1" stop-color="#35D995" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="200" cy="214" r="190" fill="url(#${u}gl)"${anim ? `><animate attributeName="r" values="182;196;182" dur="5s" repeatCount="indefinite"/></circle>` : `/>`}
  <circle cx="200" cy="214" r="150" fill="none" stroke="#35D995" stroke-opacity=".12" stroke-width="10"/>
  <circle cx="200" cy="214" r="150" fill="none" stroke="#35D995" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * 150).toFixed(1)}" stroke-dashoffset="${(2 * Math.PI * 150 * .28).toFixed(1)}" transform="rotate(-90 200 214)" opacity=".85"${anim ? `><animate attributeName="stroke-dashoffset" from="${(2 * Math.PI * 150).toFixed(1)}" to="${(2 * Math.PI * 150 * .28).toFixed(1)}" dur="1.6s" fill="freeze" calcMode="spline" keySplines=".2 .7 .2 1"/></circle>` : `/>`}
  <g stroke="#35D995" stroke-opacity=".18" stroke-width="1">${[...Array(14)].map((_, i) => { const a = i / 14 * Math.PI * 2, r1 = 162, r2 = 176 + (i % 3) * 8; return `<line x1="${(200 + Math.cos(a) * r1).toFixed(1)}" y1="${(214 + Math.sin(a) * r1).toFixed(1)}" x2="${(200 + Math.cos(a) * r2).toFixed(1)}" y2="${(214 + Math.sin(a) * r2).toFixed(1)}"/>` }).join("")}</g>
  <ellipse cx="200" cy="398" rx="150" ry="16" fill="url(#${u}mi)"/>
  ${swords[2]}${swords[0]}${swords[1]}
  <circle cx="200" cy="214" r="7" fill="#04120C" stroke="#35D995" stroke-width="2"/>
  ${sparks}
</svg>`;
};

/* ---------- Silhouette (profil physique, mensurations) ---------- */
A3.body = function(o){
  o = o || {}; const f = o.sex === "f", fill = o.fill || {}, u = a3id("bd"), sel = o.sel || "";
  const sh = f ? 34 : 40, hp = f ? 36 : 31, wa = f ? 24 : 27;
  const torso = `M${100 - sh} 82 C${100 - sh - 4} 86 ${100 - sh - 2} 120 ${100 - wa - 6} 140 C${100 - wa} 156 ${100 - wa} 170 ${100 - hp} 192 L${100 + hp} 192 C${100 + wa} 170 ${100 + wa} 156 ${100 + wa + 6} 140 C${100 + sh + 2} 120 ${100 + sh + 4} 86 ${100 + sh} 82 C${100 + 16} 74 ${100 - 16} 74 ${100 - sh} 82 Z`;
  const Z = { poitrine: `<rect x="${100 - sh + 6}" y="96" width="${(sh - 6) * 2}" height="22" rx="10"/>`, taille: `<rect x="${100 - wa - 4}" y="140" width="${(wa + 4) * 2}" height="18" rx="9"/>`, hanches: `<rect x="${100 - hp - 2}" y="172" width="${(hp + 2) * 2}" height="22" rx="11"/>`,
    brasG: `<rect x="${100 - sh - 20}" y="96" width="16" height="44" rx="8" transform="rotate(8 ${100 - sh - 12} 118)"/>`, brasD: `<rect x="${100 + sh + 4}" y="96" width="16" height="44" rx="8" transform="rotate(-8 ${100 + sh + 12} 118)"/>`,
    cuisseG: `<rect x="${100 - hp + 2}" y="198" width="${hp - 4}" height="52" rx="12"/>`, cuisseD: `<rect x="102" y="198" width="${hp - 4}" height="52" rx="12"/>` };
  const zones = o.zones ? Object.entries(Z).map(([k, s]) => `<g class="a3-zone${fill[k] ? " on" : ""}${sel === k ? " sel" : ""}" data-obzone="${k}" role="button" tabindex="0" aria-label="${o.zl && o.zl[k] || k}">${s}</g>`).join("") : "";
  return `<svg class="a3-body ${o.cls || ""}" viewBox="0 0 200 380" role="img" aria-label="Silhouette">
  <defs><linearGradient id="${u}g" x1="0" x2="1"><stop offset="0" stop-color="#0E3826"/><stop offset=".5" stop-color="#17573A"/><stop offset="1" stop-color="#0B2C1E"/></linearGradient>
  <radialGradient id="${u}h" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#35D995" stop-opacity=".28"/><stop offset="1" stop-color="#35D995" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="100" cy="190" rx="98" ry="190" fill="url(#${u}h)"/>
  <g fill="url(#${u}g)" stroke="#35D995" stroke-opacity=".55" stroke-width="1.4" stroke-linejoin="round">
    <circle cx="100" cy="40" r="22"/><path d="M92 60 h16 v16 h-16 z"/>
    <path d="${torso}"/>
    <path d="M${100 - sh} 84 C${100 - sh - 14} 92 ${100 - sh - 18} 130 ${100 - sh - 20} 168 C${100 - sh - 21} 186 ${100 - sh - 18} 204 ${100 - sh - 14} 214 L${100 - sh - 6} 214 C${100 - sh - 6} 196 ${100 - sh - 6} 170 ${100 - sh + 2} 124 Z"/>
    <path d="M${100 + sh} 84 C${100 + sh + 14} 92 ${100 + sh + 18} 130 ${100 + sh + 20} 168 C${100 + sh + 21} 186 ${100 + sh + 18} 204 ${100 + sh + 14} 214 L${100 + sh + 6} 214 C${100 + sh + 6} 196 ${100 + sh + 6} 170 ${100 + sh - 2} 124 Z"/>
    <path d="M${100 - hp} 190 C${100 - hp - 2} 240 ${100 - hp + 4} 300 ${100 - hp + 10} 356 L${100 - hp + 26} 356 C${100 - 6} 300 ${100 - 4} 240 98 196 Z"/>
    <path d="M${100 + hp} 190 C${100 + hp + 2} 240 ${100 + hp - 4} 300 ${100 + hp - 10} 356 L${100 + hp - 26} 356 C${100 + 6} 300 ${100 + 4} 240 102 196 Z"/>
  </g>
  <g stroke="#7CF3C1" stroke-opacity=".28" fill="none" stroke-width="1"><path d="M100 84 V186"/><path d="M${100 - sh + 8} 104 Q${100 - 10} 116 100 108 Q${100 + 10} 116 ${100 + sh - 8} 104"/><path d="M${100 - 12} 132 h24 M${100 - 12} 148 h24 M${100 - 12} 164 h24"/></g>
  ${zones}
  ${o.labels ? `<g class="a3-lbl">${o.labels}</g>` : ""}
</svg>`;
};

/* ---------- Pictogrammes au trait (24 × 24) ---------- */
const A3_P = {
  /* objectifs */
  "obj|gras": `<path d="M8 4h8M9 4c-2 4-2 7 0 9-2 2-2 5 0 7M15 4c2 4 2 7 0 9 2 2 2 5 0 7"/><path d="M19 9v8m-2.5-2.5L19 17l2.5-2.5"/>`,
  "obj|muscle": `<path d="M4 15c0-4 2-8 5-9l2 2-1.5 2.5L12 12c2-2 5-2 7 0 1.5 1.5 1.5 5-1 6.5-3 2-9 2-12 .5C5 20 4 18 4 15Z"/>`,
  "obj|recompo": `<path d="M12 4v16M6 20h12M5 8h14"/><path d="M5 8l-2.5 6a2.5 2.5 0 0 0 5 0L5 8Zm14 0-2.5 6a2.5 2.5 0 0 0 5 0L19 8Z"/>`,
  "obj|forme": `<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/><path d="M5.5 12h3l1.5-2.5 2 5 1.5-2.5h5"/>`,
  "obj|endurance": `<circle cx="15" cy="4.5" r="2"/><path d="M10 21l2.5-5.5L10 12l3-4 3 3h3M12.5 15.5 16 17v4M6 11l3-3h4"/>`,
  "obj|noter": `<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>`,
  /* quotidien */
  "act|assis": `<path d="M7 4v9h9v7M7 13v7M16 13l-2-6H9"/><circle cx="11" cy="3.5" r="1.6"/>`,
  "act|debout": `<circle cx="12" cy="4" r="2"/><path d="M12 6.5v7m0 0-3 7m3-7 3 7M8 10l4-2 4 2"/>`,
  "act|physique": `<rect x="4" y="11" width="10" height="9" rx="1"/><path d="M4 14h10"/><circle cx="18" cy="5" r="2"/><path d="M18 7.5V13l-2 4M18 13l2 4M14 9l4 1 3-2"/>`,
  "level|debutant": `<rect x="4" y="15" width="4" height="5" rx="1" class="f"/><rect x="10" y="10" width="4" height="10" rx="1"/><rect x="16" y="5" width="4" height="15" rx="1"/>`,
  "level|inter": `<rect x="4" y="15" width="4" height="5" rx="1" class="f"/><rect x="10" y="10" width="4" height="10" rx="1" class="f"/><rect x="16" y="5" width="4" height="15" rx="1"/>`,
  "level|confirme": `<rect x="4" y="15" width="4" height="5" rx="1" class="f"/><rect x="10" y="10" width="4" height="10" rx="1" class="f"/><rect x="16" y="5" width="4" height="15" rx="1" class="f"/>`,
  /* matériel */
  "equip|salle": `<path d="M2 12h20M5 8v8M8 6.5v11M16 6.5v11M19 8v8"/><path d="M4 21V3M20 21V3" stroke-opacity=".45"/>`,
  "equip|halteres": `<path d="M8 12h8M5 9v6M8 7.5v9M16 7.5v9M19 9v6"/>`,
  "equip|pdc": `<circle cx="12" cy="4" r="2"/><path d="M4 9h16M12 9v6l-3 6m3-6 3 6"/>`,
  "prog|oui": `<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9h16M9 3v4M15 3v4M8.5 14.5l2 2 4-4"/>`,
  "prog|non": `<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9h16M9 3v4M15 3v4M12 12v5M9.5 14.5h5"/>`,
  "sex|h": `<circle cx="10" cy="14" r="5"/><path d="M14 10l5-5M15 5h4v4"/>`,
  "sex|f": `<circle cx="12" cy="9" r="5"/><path d="M12 14v7M9 18h6"/>`,
  "pace|doux": `<path d="M3 17c3 0 4-2 6-2s3 2 6 2 4-2 6-2" /><circle cx="6" cy="9" r="1.4" class="f"/>`,
  "pace|modere": `<path d="M3 17c3 0 4-4 6-4s3 4 6 4 4-4 6-4"/><circle cx="6" cy="8" r="1.4" class="f"/><circle cx="10" cy="8" r="1.4" class="f"/>`,
  "pace|soutenu": `<path d="M3 18c3 0 4-7 6-7s3 7 6 7 4-7 6-7"/><circle cx="6" cy="6" r="1.4" class="f"/><circle cx="10" cy="6" r="1.4" class="f"/><circle cx="14" cy="6" r="1.4" class="f"/>`,
  /* sports */
  padel: `<path d="M12 2.5c3.6 0 6 2.6 6 6 0 3.3-2.5 6.2-6 6.2S6 11.8 6 8.5c0-3.4 2.4-6 6-6Z"/><path d="M10.6 14.6 10 21.5h4l-.6-6.9"/><circle cx="10" cy="7" r=".6" class="f"/><circle cx="14" cy="7" r=".6" class="f"/><circle cx="12" cy="9.5" r=".6" class="f"/><circle cx="10" cy="11" r=".6" class="f"/><circle cx="14" cy="11" r=".6" class="f"/>`,
  tennis: `<circle cx="12" cy="12" r="8.5"/><path d="M5.5 6.5c3 2.5 3 8.5 0 11M18.5 6.5c-3 2.5-3 8.5 0 11"/>`,
  foot: `<circle cx="12" cy="12" r="8.5"/><path d="m12 8 3.2 2.3-1.2 3.7h-4L8.8 10.3Z"/><path d="M12 8V3.6M15.2 10.3l4-1.3M14 14l2.6 3.5M10 14l-2.6 3.5M8.8 10.3l-4-1.3"/>`,
  basket: `<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17M6 6c2.5 2 3.5 4 3.5 6S8.5 16 6 18M18 6c-2.5 2-3.5 4-3.5 6s1 4 3.5 6"/>`,
  volley: `<circle cx="12" cy="12" r="8.5"/><path d="M12 12c0-4 1.5-6.5 4-8M12 12c-3.5 2-6.5 2-9 1M12 12c3.5 2 5 4.5 5 7.5"/>`,
  hand: `<circle cx="12" cy="12" r="8.5"/><path d="M4 9.5c5 1 11 1 16 0M4 14.5c5-1 11-1 16 0M12 3.5c-2 5-2 12 0 17"/>`,
  rugby: `<ellipse cx="12" cy="12" rx="9.5" ry="5.5" transform="rotate(-35 12 12)"/><path d="M8.5 15.5 15.5 8.5M10 12.6l1.4 1.4M11.6 11l1.4 1.4M13.2 9.4l1.4 1.4"/>`,
  badminton: `<circle cx="7" cy="17" r="3"/><path d="M9 15 19 5M8 14.2 14 3.5M9.8 16 20.5 10M11.5 12l5-5"/>`,
  squash: `<path d="M14.5 3c3.3 0 5.5 2.4 5.5 5.6 0 4-3 6.4-5.5 6.4S9 12.6 9 8.6C9 5.4 11.2 3 14.5 3Z"/><path d="M11 13.5 4 20.5"/><circle cx="6" cy="6" r="1.8"/>`,
  pingpong: `<circle cx="10" cy="10" r="6.5"/><path d="M14.6 14.6 20 20"/><circle cx="19" cy="5" r="1.8"/>`,
  boxe: `<path d="M7 11V7.5A4.5 4.5 0 0 1 11.5 3h1A5.5 5.5 0 0 1 18 8.5V14a4 4 0 0 1-4 4H9a2 2 0 0 1-2-2v-1.5"/><path d="M7 11c-2 0-3 1-3 2.5S5 16 7 16M8 18v3h7v-3M11 8h4"/>`,
  combat: `<path d="M4 20l6-6M14 10l6-6M10 14l-2.5-1 3.5-3.5 1 2.5M14 10l2.5 1-3.5 3.5-1-2.5"/><path d="M3 15l6 6M15 3l6 6"/>`,
  judo: `<path d="M3 10h18v4H3z"/><path d="M10 14l-3 7M14 14l3 7M10.5 10.5l1.5-2 1.5 2-1.5 2Z"/>`,
  escalade: `<path d="M3 21 10 6l3 5 2-3 6 13Z"/><circle cx="9" cy="14" r="1" class="f"/><circle cx="12.5" cy="17" r="1" class="f"/><circle cx="15" cy="13" r="1" class="f"/>`,
  rando: `<path d="M2 20 9 8l4 6 3-4 6 10Z"/><path d="M9 20c1-3 3-3 3-5s2-2 3-4" stroke-dasharray="1.5 2"/><path d="M15 4v5M15 4h3l-1 1.2 1 1.3h-3"/>`,
  ski: `<path d="M3 19 21 8M3 15.5 21 4.5" /><path d="M8 4v15M16 6v15" stroke-opacity=".55"/><circle cx="20.5" cy="8" r=".8" class="f"/>`,
  yoga: `<circle cx="12" cy="4.5" r="2"/><path d="M12 7v6M7 9l5 2 5-2M4 19c3 0 5-3 8-3s5 3 8 3M8 16l4-3 4 3"/>`,
  danse: `<circle cx="13" cy="4" r="2"/><path d="M13 6.5 11 13l3 3-1 5M11 13l-4 2M12 8l-4-3M13 8l5-2"/><path d="M18 14v5"/><circle cx="17" cy="19.5" r="1.4" class="f"/>`,
  crossfit: `<path d="M9 7a3 3 0 0 1 6 0"/><path d="M8.5 7h7l1.8 3a6.5 6.5 0 1 1-10.6 0Z"/><path d="M10 15h4"/>`,
  pilates: `<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="6"/><path d="M3.5 12h2.5M18 12h2.5"/>`,
  roller: `<path d="M6 3h5v8l7 3v3H5V3"/><path d="M5 9h6"/><circle cx="7" cy="20" r="1.8"/><circle cx="12" cy="20" r="1.8"/><circle cx="17" cy="20" r="1.8"/>`,
  surf: `<path d="M2 16c2.5 0 3.5-2 6-2s3.5 2 6 2 3.5-2 6-2M2 20c2.5 0 3.5-2 6-2s3.5 2 6 2 3.5-2 6-2"/><path d="M12 13c-3-3-3-7 1-10 4 3 4 7 1 10Z"/>`,
  vtt: `<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-7h6l2 7M10 9l3 7h5M14 6h3"/>`,
  equitation: `<path d="M6 20c-2-6-2-11 2-14 2.5-2 5.5-2 8 0 4 3 4 8 2 14"/><path d="M9 20c-1-4-1-8 1-10M15 20c1-4 1-8-1-10"/><circle cx="7.5" cy="13" r=".7" class="f"/><circle cx="16.5" cy="13" r=".7" class="f"/>`,
  golf: `<path d="M9 20V3l8 3.5L9 10"/><ellipse cx="11" cy="20" rx="7" ry="1.6"/><circle cx="16" cy="17" r="1.2" class="f"/>`
};
A3.pict = (k, cls) => A3_P[k] ? `<svg class="a3-pict ${cls || ""}" viewBox="0 0 24 24" aria-hidden="true">${A3_P[k]}</svg>` : "";

/* ---------- Illustrations d'état vide (CSS, une seule image partagée) ---------- */
(function(){
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><defs><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#35D995" stop-opacity=".25"/><stop offset="1" stop-color="#35D995" stop-opacity="0"/></radialGradient></defs><ellipse cx="60" cy="40" rx="56" ry="38" fill="url(#g)"/><circle cx="60" cy="40" r="26" fill="none" stroke="#35D995" stroke-opacity=".25" stroke-width="4"/><circle cx="60" cy="40" r="26" fill="none" stroke="#35D995" stroke-width="4" stroke-linecap="round" stroke-dasharray="163" stroke-dashoffset="120" transform="rotate(-90 60 40)"/><g stroke-linecap="round"><path d="M40 62 78 16" stroke="#9FB8AD" stroke-width="2.6"/><path d="M80 62 42 16" stroke="#9FB8AD" stroke-width="2.6"/><path d="M60 66V12" stroke="#CFE7DC" stroke-width="2.6"/><path d="M36 58l8 2M84 58l-8 2M55 60h10" stroke="#35D995" stroke-width="3"/></g></svg>`;
  const st = document.createElement("style");
  st.textContent = `.rf-empty,p.empty,.w3-emptyw,.a3-empty{background:url("data:image/svg+xml,${encodeURIComponent(svg)}") center 4px/96px 64px no-repeat;padding-top:74px!important;text-align:center;display:block}`;
  (document.head || document.documentElement).appendChild(st);
})();

/* ---------- écran de lancement : les trois sabres derrière le logo ---------- */
(function(){ const s = document.getElementById("b3-splash"); if (!s) return; const d = document.createElement("div"); d.className = "a3-splashart"; d.innerHTML = A3.sabres({ anim: true }); s.insertBefore(d, s.firstChild) })();
window.A3 = A3;
