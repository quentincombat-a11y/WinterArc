/* =====================  VERSION WEB : accueil immersif et parcours illustré  ===================== */
const OBA = { started: (() => { try { return !!JSON.parse(localStorage.getItem("3d2y-onb") || "null") || localStorage.getItem("3d2y-welcome") === "1" } catch (e) { return false } })(), login: false, last: -1, zone: "" };
const OB_STEPS = [["Profil", "sex|h"], ["Objectif", "obj|muscle"], ["Quotidien", "act|debout"], ["Séances", "prog|oui"], ["Mesures", "obj|recompo"], ["Style", "obj|noter"], ["Plan", "obj|forme"]];
const OB_ZL = { epaules: "Épaules", poitrine: "Tour de poitrine", taille: "Tour de taille", hanches: "Hanches", brasG: "Bras gauche", brasD: "Bras droit", cuisseG: "Cuisse gauche", cuisseD: "Cuisse droite" };

function obWelcomeHTML(){
  const S = window.WA_WEB ? window.WA_WEB.status : { mode: "local" };
  return `<div class="obwelcome" role="dialog" aria-label="Bienvenue dans 3D2Y">
    <div class="obw-bg" aria-hidden="true"></div>
    <div class="obw-in">
      <div class="obw-logo"><img src="icons/app-64.png" alt=""><span>3D2Y</span></div>
      <div class="obw-art">${A3.sabres({ cls: "obw-sabres" })}</div>
      <h1 class="obw-title">Discipline.<br><span>Dépassement.</span><br>Progression.</h1>
      <p class="obw-sub">Ton entraînement, ta nutrition et ton corps suivis au même endroit, avec un programme construit pour toi.</p>
      <div class="obw-cta">
        <button class="btn obw-go" data-obstart="1">Créer mon profil</button>
        <button class="btn ghost obw-log" data-oblogin="1">${OBA.login ? "Fermer" : "J'ai déjà un compte"}</button>
        ${OBA.login ? (S.mode === "cloud" ? `<div class="obw-login"><span class="meta">Saisis l'e-mail lié à ton compte : tu recevras un lien de connexion à ouvrir sur cet appareil.</span><div class="row"><input type="email" id="acct-login" placeholder="ton@email.fr" style="flex:1" autocomplete="email"><button class="btn" id="acctLogin" ${acct.busy ? "disabled" : ""}>Recevoir le lien</button></div>${acct.msg ? `<span class="notice">${esc(acct.msg)}</span>` : ""}</div>`
          : `<div class="obw-login"><span class="meta">La sauvegarde en ligne n'est pas disponible sur cette page : impossible de retrouver un compte ici. Tu peux importer une exportation depuis Profil › Réglages après avoir créé ton profil.</span></div>`) : ""}
      </div>
      <p class="obw-legal">Sans inscription : un compte invisible protège tes données. Tu pourras y lier ton e-mail plus tard.</p>
    </div></div>`;
}
/* petites visualisations du parcours */
function obRoutineHTML(d){
  const work = { assis: ["Assis", "#4C6A5D"], debout: ["Debout", "#2FA874"], physique: ["Physique", "#35D995"] }[d.act] || ["Journée", "#4C6A5D"];
  const sport = (+d.dur || 60) / 60, seg = [["Sommeil", 8, "#16302A"], [work[0], 8, work[1]], ["Sport", sport, "#7CF3C1"], ["Temps libre", 24 - 16 - sport, "#22463A"]];
  return `<div class="obviz"><span class="lbl">Ta journée type · indicatif</span><div class="obday">${seg.map(([n, h, c]) => `<i style="flex:${h};background:${c}" title="${n}"></i>`).join("")}</div>
    <div class="oblegend">${seg.map(([n, h, c]) => `<span><i style="background:${c}"></i>${n} ${String(Math.round(h * 10) / 10).replace(".", ",")} h</span>`).join("")}</div>
    <span class="meta">Ton activité hors sport compte autant que tes séances dans ta dépense estimée.</span></div>`;
}
function obWeekHTML(d){
  const n = (d.days || []).length, m = +d.dur || 60;
  return `<div class="obviz obweek"><div class="obring">${(() => { const r = 26, L = 2 * Math.PI * r; return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" class="trk"/><circle cx="32" cy="32" r="${r}" class="val" style="stroke-dasharray:${L.toFixed(1)};stroke-dashoffset:${(L * (1 - Math.min(1, n / 7))).toFixed(1)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle">${n}/7</text></svg>` })()}</div>
    <div><b>${n ? n + " séance" + (n > 1 ? "s" : "") + " · " + (n * m >= 60 ? String(Math.round(n * m / 6) / 10).replace(".", ",") + " h" : n * m + " min") + " par semaine" : "Aucun jour choisi"}</b><span class="meta">Repos entre deux séances du même groupe musculaire : 48 h conseillées.</span></div></div>`;
}
function obThemePreview(t){
  const L = t === "light", A = t === "auto";
  const ph = (light) => `<svg viewBox="0 0 60 100" class="obphone"><rect x="1" y="1" width="58" height="98" rx="10" fill="${light ? "#F2F6F4" : "#080D0B"}" stroke="${light ? "#C9D6D0" : "#1D2B26"}"/><circle cx="17" cy="22" r="9" fill="none" stroke="#35D995" stroke-width="3.5" stroke-dasharray="57" stroke-dashoffset="16" transform="rotate(-90 17 22)"/><rect x="31" y="15" width="22" height="4" rx="2" fill="${light ? "#9BB0A7" : "#2C3E37"}"/><rect x="31" y="23" width="15" height="4" rx="2" fill="${light ? "#C3D2CB" : "#1F2E29"}"/><rect x="7" y="38" width="46" height="18" rx="5" fill="${light ? "#fff" : "#0F1A16"}" stroke="${light ? "#DDE7E2" : "#1A2823"}"/><rect x="7" y="60" width="22" height="18" rx="5" fill="${light ? "#fff" : "#0F1A16"}" stroke="${light ? "#DDE7E2" : "#1A2823"}"/><rect x="31" y="60" width="22" height="18" rx="5" fill="${light ? "#fff" : "#0F1A16"}" stroke="${light ? "#DDE7E2" : "#1A2823"}"/><rect x="12" y="44" width="20" height="3" rx="1.5" fill="#35D995"/><rect x="12" y="66" width="10" height="3" rx="1.5" fill="#60A5FA"/><rect x="36" y="66" width="12" height="3" rx="1.5" fill="#F5B94B"/><rect x="14" y="86" width="32" height="7" rx="3.5" fill="${light ? "#E3ECE8" : "#14211C"}"/></svg>`;
  return A ? `<span class="obphones">${ph(false)}${ph(true)}</span>` : ph(L);
}
function obWidgetsHTML(){
  const box = (x, y, w, h, inner) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="9" fill="#0F1A16" stroke="#1C2C26"/>${inner}</g>`;
  return `<div class="obviz"><span class="lbl">Ton accueil, en widgets</span><svg viewBox="0 0 300 150" class="obwid" role="img" aria-label="Aperçu de l'accueil en widgets">
    ${box(0, 0, 146, 96, `<g transform="translate(40 48)">${[34, 26, 18].map((r, i) => `<circle r="${r}" fill="none" stroke="${["#35D995", "#60A5FA", "#F5B94B"][i]}" stroke-opacity=".2" stroke-width="6"/><circle r="${r}" fill="none" stroke="${["#35D995", "#60A5FA", "#F5B94B"][i]}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * r).toFixed(0)}" stroke-dashoffset="${(2 * Math.PI * r * [.3, .45, .2][i]).toFixed(0)}" transform="rotate(-90)"/>`).join("")}</g><rect x="88" y="30" width="44" height="5" rx="2.5" fill="#2C3E37"/><rect x="88" y="44" width="34" height="5" rx="2.5" fill="#2C3E37"/><rect x="88" y="58" width="40" height="5" rx="2.5" fill="#2C3E37"/>`)}
    ${box(154, 0, 146, 44, `${[...Array(8)].map((_, i) => `<rect x="${12 + i * 16}" y="14" width="10" height="16" rx="2" fill="${i < 5 ? "#A78BFA" : "#22312B"}"/>`).join("")}`)}
    ${box(154, 52, 69, 44, `<text x="10" y="20" fill="#8FA59C" font-size="9">Pas</text><text x="10" y="36" fill="#F5B94B" font-size="14" font-weight="700">7 200</text>`)}
    ${box(231, 52, 69, 44, `<text x="10" y="20" fill="#8FA59C" font-size="9">Poids</text><polyline points="10,36 22,32 34,34 46,28 58,26" fill="none" stroke="#35D995" stroke-width="2"/>`)}
    ${box(0, 104, 300, 46, `<rect x="12" y="12" width="100" height="5" rx="2.5" fill="#2C3E37"/><rect x="12" y="26" width="200" height="6" rx="3" fill="#1A2722"/><rect x="12" y="26" width="140" height="6" rx="3" fill="#35D995"/>`)}
  </svg><span class="meta">Tu choisis les widgets, leur taille et leur place avec « Personnaliser » sur l'accueil.</span></div>`;
}
function obPlanVizHTML(d, t){
  const kc = Math.round((t.kcalMin + t.kcalMax) / 2), pk = t.prot * 4, fk = Math.round(kc * .27), gk = Math.max(0, kc - pk - fk);
  const r = 46, L = 2 * Math.PI * r, seg = [[pk, "#60A5FA", "Protéines", t.prot + " g"], [gk, "#F5B94B", "Glucides", "≈ " + Math.round(gk / 4) + " g"], [fk, "#F472B6", "Lipides", "≈ " + Math.round(fk / 9) + " g"]];
  let off = 0; const arcs = seg.map(([v, c]) => { const len = v / kc * L, s = `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${c}" stroke-width="12" stroke-dasharray="${Math.max(0, len - 3).toFixed(1)} ${L.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 60 60)"/>`; off += len; return s }).join("");
  let proj = "";
  if ((d.obj === "gras" || d.obj === "muscle") && d.goal && d.weight && t.weeks) { const w0 = +d.weight, w1 = +d.goal, n = t.weeks, W = 280, H = 90, P = 10, y = v => P + (Math.max(w0, w1) - v) / (Math.abs(w0 - w1) || 1) * (H - 2 * P);
    proj = `<div class="obviz"><span class="lbl">Projection du poids · estimation</span><svg viewBox="0 0 ${W} ${H + 18}" class="obproj"><line x1="0" x2="${W}" y1="${y(w1)}" y2="${y(w1)}" stroke="#8FA59C" stroke-dasharray="4 4" stroke-width="1"/><path d="M0 ${y(w0)} C ${W * .4} ${y(w0 + (w1 - w0) * .55)}, ${W * .7} ${y(w1)}, ${W} ${y(w1)}" fill="none" stroke="#35D995" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="${y(w0)}" r="4" fill="#35D995"/><circle cx="${W}" cy="${y(w1)}" r="4" fill="#35D995"/><text x="4" y="${H + 14}" fill="#8FA59C" font-size="11">${fmt(w0)} kg · aujourd'hui</text><text x="${W - 4}" y="${H + 14}" fill="#8FA59C" font-size="11" text-anchor="end">${fmt(w1)} kg · ≈ ${n} sem.</text></svg><span class="meta">Courbe théorique au rythme choisi. Ton poids réel fluctuera d'un jour à l'autre.</span></div>` }
  return `<div class="obviz obnut"><svg viewBox="0 0 120 120" class="obdonut" role="img" aria-label="Répartition indicative des calories"><circle cx="60" cy="60" r="${r}" fill="none" stroke="#1A2722" stroke-width="12"/>${arcs}<text x="60" y="58" text-anchor="middle" class="v">${kc.toLocaleString("fr-FR")}</text><text x="60" y="74" text-anchor="middle" class="u">kcal / jour</text></svg>
    <div class="obmac">${seg.map(([v, c, n, g]) => `<div><i style="background:${c}"></i><span>${n}</span><b class="num">${g}</b><span class="meta num">${Math.round(v / kc * 100)} %</span></div>`).join("")}<span class="meta">Protéines : ta cible. Glucides et lipides : répartition indicative (environ 27 % de lipides), à adapter à tes goûts.</span></div></div>${proj}`;
}

(function(){
  const _v = viewOnboarding;
  viewOnboarding = function(){
    const redo = !!(state.profile && state.profile.plan);
    if (!redo && !OBA.started && (!onb.d || onb.step === 0)) return obWelcomeHTML();
    const h = _v(), d = onb.d, st = onb.step;
    try {
      const tp = document.createElement("template"); tp.innerHTML = h; const card = tp.content.querySelector(".obcard"); if (!card) return h;
      card.classList.add("obx"); if (OBA.last !== st) { card.classList.add("ob-in"); OBA.last = st }
      /* progression illustrée */
      const pr = card.querySelector(".obprog"); if (pr) { const nav = document.createElement("div"); nav.className = "obsteps"; nav.innerHTML = OB_STEPS.map(([n, ic], i) => `<span class="${i < st ? "done" : i === st ? "on" : ""}">${A3.pict(ic)}<em>${n}</em></span>`).join(""); pr.before(nav) }
      /* pictogrammes sur les cartes de choix */
      card.querySelectorAll("[data-obset]").forEach(b => { const k = b.dataset.obset, p = A3.pict(k); if (p && !k.startsWith("theme|")) { b.classList.add("obpic"); b.insertAdjacentHTML("afterbegin", `<span class="obico">${p}</span>`) }
        if (k.startsWith("theme|")) { b.classList.add("obtheme"); b.insertAdjacentHTML("afterbegin", obThemePreview(k.split("|")[1])) }
        if (k.startsWith("dur|")) { const m = +k.split("|")[1], r = 9, L = 2 * Math.PI * r; b.classList.add("obpic"); b.insertAdjacentHTML("afterbegin", `<span class="obico"><svg viewBox="0 0 24 24" class="a3-pict"><circle cx="12" cy="12" r="${r}" stroke-opacity=".3"/><circle cx="12" cy="12" r="${r}" stroke-dasharray="${L.toFixed(1)}" stroke-dashoffset="${(L * (1 - m / 90)).toFixed(1)}" transform="rotate(-90 12 12)" stroke-linecap="round"/></svg></span>`) } });
      /* sports en cartes illustrées */
      const sp = card.querySelectorAll('[data-obtog^="sports|"]'); if (sp.length) { sp[0].parentElement.classList.add("obsports"); sp.forEach(b => { const k = b.dataset.obtog.split("|")[1]; b.insertAdjacentHTML("afterbegin", A3.pict(k) || A3.pict("obj|endurance")) }) }
      const h2 = card.querySelector("h2");
      if (st === 0) { const f = card.querySelector(".fgrid"), w = d.weight, hh = d.height;
        const lab = `${hh ? `<text x="192" y="20" text-anchor="end" fill="#7CF3C1" font-size="13" font-weight="700">${esc(String(hh))} cm</text>` : ""}${w ? `<text x="192" y="372" text-anchor="end" fill="#7CF3C1" font-size="13" font-weight="700">${esc(String(w).replace(".", ","))} kg</text>` : ""}`;
        const fig = document.createElement("div"); fig.className = "obhero"; fig.innerHTML = `<div class="obfig">${A3.body({ sex: d.sex, labels: lab })}</div>`;
        if (f) { f.before(fig); fig.appendChild(f) } else if (h2) h2.after(fig) }
      if (st === 2) card.querySelector(".row:last-of-type")?.insertAdjacentHTML("beforebegin", obRoutineHTML(d));
      if (st === 3) card.querySelector(".obdays")?.parentElement.insertAdjacentHTML("afterend", obWeekHTML(d));
      if (st === 4) { const f = card.querySelector(".fgrid"), M = d.meas || {}; const fig = document.createElement("div"); fig.className = "obhero obmeas";
        fig.innerHTML = `<div class="obfig">${A3.body({ sex: d.sex, zones: true, fill: M, sel: OBA.zone, zl: OB_ZL })}</div>`; if (f) { f.before(fig); fig.appendChild(f) }
        fig.insertAdjacentHTML("afterbegin", `<span class="meta obzhelp">Touche une zone de la silhouette pour remplir la mesure correspondante.</span>`) }
      if (st === 5) card.querySelector(".row:last-of-type")?.insertAdjacentHTML("beforebegin", obWidgetsHTML());
      if (st === 6) { const t = planTargets(d); card.querySelector(".wodtarget")?.insertAdjacentHTML("afterend", obPlanVizHTML(d, t)) }
      return tp.innerHTML;
    } catch (e) { console.warn("3D2Y onboarding art", e); return h }
  };
})();
document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-obstart],[data-oblogin],[data-obzone]"); if (!t) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (t.dataset.obstart) { OBA.started = true; try { localStorage.setItem("3d2y-welcome", "1") } catch (x) {} render(); toTop(); return }
  if (t.dataset.oblogin) { OBA.login = !OBA.login; render(); setTimeout(() => { const i = document.getElementById("acct-login"); if (i) i.focus() }, 40); return }
  if (t.dataset.obzone) { const z = t.dataset.obzone, id = "ob-m-" + (z === "epaules" ? "poitrine" : z); OBA.zone = z; readOnb(); render(); setTimeout(() => { const i = document.getElementById(id); if (i) { i.focus(); i.scrollIntoView({ block: "center", behavior: "smooth" }) } }, 40) }
}, true);
