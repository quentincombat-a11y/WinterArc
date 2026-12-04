"""3D2Y — génération des éléments de marque (SVG). Tout est original : formes dessinées ici, polices libres (OFL)."""
import json, os, math, random
OUT = "/home/claude/brand/out/svg"; os.makedirs(OUT, exist_ok=True)
G = json.load(open("/home/claude/brand/glyphs.json"))
C = dict(green="#16A765", deep="#087A4B", lime="#35E58A", dark="#06291D", black="#080D0B", paper="#F1F4EF", grey="#9BA69F", ink="#0B120F")
CAP = 1763; WW = G["width"]
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
_F = {"Anton": TTFont("/home/claude/brand/fonts/Anton-Regular.ttf"), "Zen": TTFont("/home/claude/brand/fonts/ZenKakuGothicNew-Medium.ttf")}
def text(t, x, y, size, fill, font="Anton", ls=0, anchor="start", op=1):
    f = _F[font]; gs = f.getGlyphSet(); cm = f.getBestCmap(); k = size / f["head"].unitsPerEm
    adv = [gs[cm.get(ord(c), cm[32])].width * k + ls for c in t]; tw = sum(adv) - ls
    x0 = x - (tw / 2 if anchor == "middle" else tw if anchor == "end" else 0); out = []; cx = x0
    for c, a in zip(t, adv):
        pen = SVGPathPen(gs); gs[cm.get(ord(c), cm[32])].draw(TransformPen(pen, (k, 0, 0, -k, cx, y))); d = pen.getCommands()
        if d: out.append(d)
        cx += a
    return f'<path fill="{fill}" opacity="{op}" d="{" ".join(out)}"/>' 
def save(name, w, h, body, defs="", bg=None):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">' + (f"<defs>{defs}</defs>" if defs else "") + (f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else "") + body + "</svg>"
    open(f"{OUT}/{name}.svg", "w").write(s); return s
# ---------------- filtres ----------------
ROUGH = '<filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>'
BRUSH = '<filter id="brush" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.05" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.004 0.35" numOctaves="2" seed="11" result="s"/><feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.2" result="sa"/><feComposite in="d" in2="sa" operator="in"/></filter>'
GRAIN = '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>'
# ---------------- mot-symbole « 3D2Y » coupé par un trait de sabre ----------------
def wordmark(fill, cutc, x=0, y=0, h=200, cut=True, rough=False, uid="w"):
    s = h / CAP; tw = WW * s
    letters = "".join(f'<path d="{p}"/>' for p in G["parts"])
    # ligne de coupe : de (−5 %, 62 %) à (105 %, 30 %) de la hauteur (en unités police)
    x1, y1, x2, y2 = -300, -CAP * .40, WW + 300, -CAP * .78
    top = f"M{x1},{-CAP-400} L{x2},{-CAP-400} L{x2},{y2} L{x1},{y1} Z"
    bot = f"M{x1},{y1} L{x2},{y2} L{x2},600 L{x1},600 Z"
    f = ' filter="url(#rough)"' if rough else ""
    g = f'<g transform="translate({x},{y + h}) scale({s}) skewX(-9)">'
    if cut:
        g += (f'<clipPath id="{uid}t"><path d="{top}"/></clipPath><clipPath id="{uid}b"><path d="{bot}"/></clipPath>'
              f'<g fill="{fill}"{f}><g clip-path="url(#{uid}t)" transform="translate(28,-14)">{letters}</g><g clip-path="url(#{uid}b)" transform="translate(-28,14)">{letters}</g></g>'
              f'<path d="M{x1+120},{y1-4} L{x2-60},{y2-36} L{x2-40},{y2-22} L{x1+140},{y1+22} Z" fill="{cutc}"/>')
    else: g += f'<g fill="{fill}"{f}>{letters}</g>'
    return g + "</g>", tw * 1.0 + h * .16
# ---------------- symbole « La Coupe » : anneau de pinceau ouvert + trait de sabre montant ----------------
def symbol(blade, ring1, ring2, x=0, y=0, size=512, uid="s", dots=True):
    k = size / 512
    d = f'''<linearGradient id="{uid}g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="{ring1}"/><stop offset="1" stop-color="{ring2}"/></linearGradient>
<mask id="{uid}m"><rect x="-50" y="-50" width="612" height="612" fill="#fff"/><path d="M256,256 L520,-40 L560,150 Z" fill="#000"/></mask>'''
    ring = f'<path fill-rule="evenodd" fill="url(#{uid}g)" mask="url(#{uid}m)" d="M256,58 a198,198 0 1,0 0.1,0 Z M270,98 a158,158 0 1,1 -0.1,0 Z"/>'
    tail = f'<path fill="url(#{uid}g)" d="M402,120 C430,150 452,192 456,236 C444,200 424,168 398,146 Z" opacity=".9"/>'
    bladeP = f'<path fill="{blade}" d="M78,446 C190,352 318,222 442,70 L462,58 L452,80 C330,232 204,362 92,454 Z"/>'
    edge = f'<path fill="{ring2}" d="M96,440 C206,350 330,224 448,74 L452,80 C334,230 210,358 100,446 Z" opacity=".85"/>'
    sp = f'<circle cx="470" cy="46" r="7" fill="{blade}"/><circle cx="486" cy="70" r="4" fill="{ring2}"/><circle cx="452" cy="36" r="3" fill="{ring2}"/>' if dots else ""
    return f'<g transform="translate({x},{y}) scale({k})"><defs>{d}</defs><g class="b3-ring">{ring}{tail}</g><g class="b3-blade">{bladeP}{edge}{sp}</g></g>'
# ---------------- katana ----------------
def katana(blade, edge, wrap, guard, uid="k"):
    diam = "".join(f'<path d="M{40+i*26},-13 l13,13 l-13,13 l-13,-13 Z" fill="{wrap}"/>' for i in range(8))
    return (f'<path d="M262,-15 Q640,-36 1004,-72 L1010,-66 Q660,-8 262,13 Z" fill="{blade}"/>'
            f'<path d="M262,9 Q660,-12 1006,-69 L1010,-66 Q660,-8 262,13 Z" fill="{edge}"/>'
            f'<rect x="246" y="-16" width="18" height="32" rx="3" fill="{guard}"/><ellipse cx="240" cy="0" rx="9" ry="40" fill="{guard}"/>'
            f'<rect x="22" y="-15" width="214" height="30" rx="7" fill="#0F1A15"/>{diam}<rect x="10" y="-17" width="16" height="34" rx="5" fill="{guard}"/>')
# =============== LOGOS ===============
def logos():
    defs = ROUGH + BRUSH
    # A — typographique manga
    wm, tw = wordmark(C["paper"], C["lime"], 120, 150, 260, rough=True, uid="a")
    speed = "".join(f'<rect x="{30+random.Random(i).randint(0,60)}" y="{190+i*30}" width="{random.Random(i*7).randint(80,200)}" height="5" rx="2" fill="{C["green"]}" opacity=".7"/>' for i in range(7))
    swoosh = f'<path filter="url(#brush)" fill="{C["green"]}" d="M110,450 C420,410 760,396 1150,420 L1160,456 C760,446 420,452 104,486 Z"/>'
    save("logo-A-typographique", 1300, 560, speed + swoosh + wm, defs, C["black"])
    # B — deux sabres croisés
    k = katana(C["paper"], C["lime"], C["green"], "#C9D1CB")
    sw = f'<g transform="translate(650,300) scale(.78) rotate(-28) translate(-520,0)">{k}</g><g transform="translate(650,300) scale(.78) scale(-1,1) rotate(-28) translate(-520,0)">{k}</g>'
    wm, tw = wordmark(C["paper"], C["lime"], 0, 0, 170, uid="b")
    save("logo-B-deux-sabres", 1300, 600, sw + f'<rect x="330" y="215" width="640" height="190" fill="{C["black"]}" opacity=".88" rx="6"/>' + f'<g transform="translate({650-tw/2},220)">{wm}</g>', "", C["black"])
    # C — emblème + mot-symbole (logo principal retenu)
    for theme, bg, txt, blade in [("sombre", C["black"], C["paper"], C["paper"]), ("clair", C["paper"], C["black"], C["black"])]:
        sym = symbol(blade, C["deep"], C["lime"] if theme == "sombre" else C["green"], 40, 40, 320, uid="c" + theme)
        wm, tw = wordmark(txt, C["green"], 400, 110, 180, uid="cw" + theme)
        save(f"logo-principal-{theme}", 1300, 400, sym + wm, "", bg)
        save(f"logo-principal-{theme}-transparent", 1300, 400, sym + wm)
        # empilé
        sym2 = symbol(blade, C["deep"], C["lime"] if theme == "sombre" else C["green"], 210, 40, 380, uid="e" + theme)
        wm2, tw2 = wordmark(txt, C["green"], 0, 0, 150, uid="ew" + theme)
        save(f"logo-empile-{theme}", 800, 680, sym2 + f'<g transform="translate({400-tw2/2},460)">{wm2}</g>', "", bg)
        # mot-symbole seul (variante minimaliste)
        wm3, tw3 = wordmark(txt, C["green"], 40, 40, 200, uid="mw" + theme)
        save(f"mot-symbole-{theme}", int(tw3 + 80), 280, wm3, "", bg)
        save(f"symbole-{theme}", 512, 512, symbol(blade, C["deep"], C["lime"] if theme == "sombre" else C["green"], 0, 0, 512, uid="sy" + theme), "", bg)
        save(f"symbole-{theme}-transparent", 512, 512, symbol(blade, C["deep"], C["lime"] if theme == "sombre" else C["green"], 0, 0, 512, uid="st" + theme))
    # D — épique
    lines = "".join(f'<path d="M650,330 L{650+math.cos(a)*900},{330+math.sin(a)*900} L{650+math.cos(a+.012)*900},{330+math.sin(a+.012)*900} Z" fill="{C["green"] if i%3==0 else C["paper"]}" opacity="{.35 if i%3==0 else .08}"/>' for i, a in enumerate([j*math.pi/30 for j in range(60)]))
    stroke = f'<path filter="url(#brush)" fill="{C["green"]}" d="M60,420 C300,250 700,180 1240,140 L1260,240 C760,260 380,330 90,520 Z"/><path filter="url(#brush)" fill="{C["deep"]}" d="M140,500 C420,380 760,330 1200,300 L1210,340 C780,370 430,420 150,540 Z" opacity=".9"/>'
    wm, tw = wordmark(C["paper"], C["lime"], 0, 0, 300, rough=True, uid="d")
    drops = "".join(f'<circle cx="{random.Random(i).randint(100,1200)}" cy="{random.Random(i+50).randint(80,600)}" r="{random.Random(i+9).randint(2,9)}" fill="{C["lime"]}" opacity=".8"/>' for i in range(26))
    save("logo-D-epique", 1300, 660, lines + stroke + drops + f'<g transform="translate({650-tw/2},170)">{wm}</g>', defs, C["black"])
# =============== ICÔNES ===============
def icons():
    bgd = f'<radialGradient id="ib" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#0E3D2A"/><stop offset=".6" stop-color="{C["dark"]}"/><stop offset="1" stop-color="{C["black"]}"/></radialGradient>'
    base = f'<rect width="1024" height="1024" fill="url(#ib)"/>'
    save("icone-symbole", 1024, 1024, base + symbol(C["paper"], C["deep"], C["lime"], 152, 152, 720, uid="i1"), bgd)
    save("icone-symbole-maskable", 1024, 1024, base + symbol(C["paper"], C["deep"], C["lime"], 232, 232, 560, uid="i2", dots=False), bgd)
    # monogramme
    wm, tw = wordmark(C["paper"], C["lime"], 0, 0, 300, uid="im")
    save("icone-monogramme", 1024, 1024, base + f'<g transform="translate({512-tw/2},362)">{wm}</g>', bgd)
    # deux sabres
    k = katana(C["paper"], C["lime"], C["green"], "#C9D1CB")
    save("icone-sabres", 1024, 1024, base + f'<g transform="translate(512,512) scale(.72) rotate(-45) translate(-520,0)">{k}</g><g transform="translate(512,512) scale(.72) scale(-1,1) rotate(-45) translate(-520,0)">{k}</g>', bgd)
    # pinceau
    save("icone-pinceau", 1024, 1024, base + f'<path filter="url(#brush)" fill="{C["green"]}" d="M190,700 C330,470 560,330 860,250 L880,330 C600,420 400,560 260,780 Z"/><path fill="{C["paper"]}" d="M220,760 C380,560 600,400 860,300 L868,316 C610,420 392,574 232,772 Z"/>', bgd + BRUSH)
# =============== ÉLÉMENTS GRAPHIQUES ===============
def elements():
    save("element-katana", 1040, 180, f'<g transform="translate(10,100)">{katana(C["paper"], C["lime"], C["green"], "#C9D1CB")}</g>', "", C["black"])
    save("element-katana-transparent", 1040, 180, f'<g transform="translate(10,100)">{katana(C["paper"], C["lime"], C["green"], "#C9D1CB")}</g>')
    save("element-trace-de-coupe", 1000, 500, f'<path fill="url(#tc)" d="M40,430 C260,180 600,60 980,40 C640,110 330,250 70,460 Z"/><path fill="{C["paper"]}" d="M90,420 C320,200 620,90 960,52 C640,100 360,230 104,432 Z" opacity=".9"/>', f'<linearGradient id="tc" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="{C["deep"]}" stop-opacity="0"/><stop offset=".5" stop-color="{C["green"]}"/><stop offset="1" stop-color="{C["lime"]}"/></linearGradient>')
    for i, (d, col) in enumerate([("M40,160 C300,90 700,80 980,120 L990,190 C700,170 330,180 50,240 Z", C["green"]), ("M30,220 C200,120 520,60 980,70 L985,130 C560,140 260,190 50,280 Z", C["deep"]), ("M60,120 C340,170 640,170 960,110 L970,180 C640,250 330,250 70,200 Z", C["lime"])]):
        save(f"element-coup-de-pinceau-{i+1}", 1040, 320, f'<path filter="url(#brush)" fill="{col}" d="{d}"/>', BRUSH)
    burst = "".join(f'<path d="M500,500 L{500+math.cos(a)*(470 if i%2 else 300)},{500+math.sin(a)*(470 if i%2 else 300)} L{500+math.cos(a+.05)*60},{500+math.sin(a+.05)*60} Z" fill="{C["lime"] if i%2 else C["green"]}" opacity="{.9 if i%2 else .6}"/>' for i, a in enumerate([j*math.pi/18 for j in range(36)]))
    save("element-eclat-energie", 1000, 1000, f'<circle cx="500" cy="500" r="80" fill="{C["lime"]}" filter="url(#gl)"/>' + burst, '<filter id="gl"><feGaussianBlur stdDeviation="30"/></filter>')
    save("element-brume", 1600, 600, "".join(f'<ellipse cx="{200+i*260}" cy="{330+(i%2)*60}" rx="{380}" ry="{90}" fill="{C["grey"]}" opacity=".22"/>' for i in range(6)), '', None)
    open(f"{OUT}/element-brume.svg").read()
    mist_f = '<filter id="mb" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>'
    save("element-brume", 1600, 600, f'<g filter="url(#mb)">' + "".join(f'<ellipse cx="{200+i*260}" cy="{330+(i%2)*60}" rx="380" ry="90" fill="{C["grey"]}" opacity=".3"/>' for i in range(6)) + "</g>", mist_f)
    mts = f'<path fill="{C["dark"]}" d="M0,520 L180,300 L280,380 L470,170 L620,330 L760,240 L980,420 L1180,220 L1360,380 L1600,260 L1600,900 L0,900 Z"/><path fill="#0B3A28" d="M0,640 L240,460 L420,560 L640,380 L860,560 L1080,430 L1300,580 L1600,470 L1600,900 L0,900 Z"/><path fill="{C["black"]}" d="M0,760 L300,600 L560,720 L820,610 L1120,740 L1400,640 L1600,700 L1600,900 L0,900 Z"/><path fill="{C["paper"]}" opacity=".85" d="M470,170 L430,215 L455,210 L470,226 L488,206 L510,214 Z"/>'
    save("element-montagnes", 1600, 900, mts, "", None)
    save("element-texture-encre", 1200, 1200, f'<rect width="1200" height="1200" fill="{C["black"]}"/><rect width="1200" height="1200" filter="url(#tx)"/>', f'<filter id="tx"><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="5" seed="9"/><feColorMatrix values="0 0 0 0 0.03  0 0 0 0 0.16  0 0 0 0 0.11  0 0 0 1.4 -0.45"/></filter>')
    wave = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{C["green"]}" stroke-width="3" opacity=".5"/>' for x in range(0, 401, 80) for y in (40, 80, 120, 160) for r in (36, 24, 12) if (y // 40) % 2 == 0 or True)
    sg = ""
    for j in range(22):
        for i in range(-1, 12):
            x = i * 80 + (j % 2) * 40; y = j * 20
            sg += "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{C["black"]}" stroke="{C["green"]}" stroke-width="2.5"/>' for r in (38, 28, 18, 8))
    save("element-motif-vagues", 800, 400, sg, "", C["black"])
    sl = "".join(f'<rect x="{random.Random(i).randint(-200,900)}" y="{i*14}" width="{random.Random(i+3).randint(200,700)}" height="{random.Random(i+5).choice([2,3,4,6])}" fill="{C["paper"] if i%4 else C["lime"]}" opacity="{random.Random(i+8).choice([.15,.3,.5])}"/>' for i in range(42))
    save("element-traits-de-vitesse", 1200, 600, sl, "", C["black"])
    save("element-eclair", 400, 800, f'<path fill="{C["lime"]}" d="M240,20 L90,420 L200,420 L120,780 L330,300 L215,300 L300,20 Z"/><path fill="{C["paper"]}" d="M250,60 L132,400 L222,400 L168,640 L296,330 L198,330 L270,60 Z" opacity=".7"/>')
    # silhouettes d'entraînement (pictogrammes)
    def fig(name, limbs, head):
        b = "".join(f'<path d="{d}" stroke="{C["paper"]}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' for d, w in limbs)
        save(name, 600, 600, f'<circle cx="{head[0]}" cy="{head[1]}" r="38" fill="{C["paper"]}"/>' + b + f'<path d="M40,560 L560,560" stroke="{C["green"]}" stroke-width="10" stroke-linecap="round"/>', "", C["black"])
    fig("silhouette-souleve-de-terre", [("M250,250 L390,300", 62), ("M390,300 L350,420 L370,540", 50), ("M390,300 L410,420 L420,540", 44), ("M258,262 L262,440", 30), ("M120,450 L420,450", 14)], (215, 215))
    save("silhouette-souleve-de-terre", 600, 600, open(f"{OUT}/silhouette-souleve-de-terre.svg").read().split(">",1)[1].rsplit("</svg>",1)[0].replace('<rect width="600" height="600" fill="#080D0B"/>','<rect width="600" height="600" fill="#080D0B"/>')+f'<circle cx="160" cy="470" r="70" fill="{C["green"]}"/><circle cx="160" cy="470" r="14" fill="{C["black"]}"/>', "", None)
    fig("silhouette-course", [("M330,170 L300,320", 60), ("M300,320 L400,400 L470,520", 48), ("M300,320 L240,420 L140,450", 48), ("M325,200 L410,250 L470,190", 30), ("M320,200 L240,260 L200,330", 30)], (345, 110))
    fig("silhouette-traction", [("M300,200 L300,380", 62), ("M300,380 L270,500", 48), ("M300,380 L340,500", 48), ("M290,215 L220,140 L210,60", 32), ("M310,215 L380,140 L390,60", 32), ("M120,56 L480,56", 16)], (300, 150))
    fig("silhouette-sabre-bois", [("M300,200 L290,360", 62), ("M290,360 L210,470 L190,550", 50), ("M290,360 L380,450 L420,550", 50), ("M300,220 L360,180 L400,120", 32), ("M298,220 L380,170 L410,120", 26), ("M400,120 L520,-20", 14)], (300, 140))
# =============== ILLUSTRATIONS DE MARQUE ===============
def visuals():
    defs = BRUSH + ROUGH + '<filter id="mb" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="50"/></filter>' + f'<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{C["black"]}"/><stop offset=".7" stop-color="#0A2219"/><stop offset="1" stop-color="{C["dark"]}"/></linearGradient>'
    mts = open(f"{OUT}/element-montagnes.svg").read(); mts = mts[mts.index('<path'):mts.rindex('</svg>')]
    # visuel promotionnel 1600×900
    wm, tw = wordmark(C["paper"], C["lime"], 0, 0, 220, rough=True, uid="pv")
    body = (f'<rect width="1600" height="900" fill="url(#sky)"/><g opacity=".9">{mts}</g>'
            f'<g filter="url(#mb)"><ellipse cx="500" cy="640" rx="700" ry="90" fill="{C["grey"]}" opacity=".25"/><ellipse cx="1200" cy="720" rx="600" ry="80" fill="{C["grey"]}" opacity=".2"/></g>'
            f'<path filter="url(#brush)" fill="{C["green"]}" d="M120,520 C520,330 1000,220 1520,160 L1540,240 C1020,290 560,390 150,600 Z" opacity=".95"/>'
            f'<path fill="{C["paper"]}" d="M150,560 C560,370 1020,260 1530,196 L1534,206 C1024,276 568,384 158,574 Z"/>'
            f'<g transform="translate({800-tw/2},250)">{wm}</g>'
            + text("DISCIPLINE. PROGRESSION. DÉPASSEMENT.",800,640,44,C["paper"],ls=10,anchor="middle")
            + text("Deux ans pour devenir meilleur.",800,700,30,C["grey"],"Zen",anchor="middle"))
    save("visuel-promotionnel", 1600, 900, body, defs)
    # écran de lancement (portrait iPhone)
    sym = symbol(C["paper"], C["deep"], C["lime"], 325, 980, 640, uid="ls")
    wm2, tw2 = wordmark(C["paper"], C["green"], 0, 0, 200, uid="lw")
    body = (f'<rect width="1290" height="2796" fill="{C["black"]}"/><g transform="translate(-155,1900) scale(1)">{mts}</g>'
            f'<g filter="url(#mb)"><ellipse cx="645" cy="1300" rx="520" ry="420" fill="{C["dark"]}"/></g>{sym}'
            f'<g transform="translate({645-tw2/2},1720)">{wm2}</g>'
            + text("DISCIPLINE. PROGRESSION. DÉPASSEMENT.",645,2060,46,C["grey"],ls=12,anchor="middle"))
    save("ecran-de-lancement", 1290, 2796, body, defs)
    save("fond-de-lancement", 1290, 2796, f'<rect width="1290" height="2796" fill="{C["black"]}"/><g transform="translate(-155,1900)">{mts}</g><g filter="url(#mb)"><ellipse cx="645" cy="1300" rx="520" ry="420" fill="{C["dark"]}"/></g>', defs)
    # signature
    wm3, tw3 = wordmark(C["paper"], C["green"], 0, 0, 90, uid="sg")
    save("signature", 1300, 160, f'{symbol(C["paper"], C["deep"], C["lime"], 20, 20, 120, uid="sgs", dots=False)}<g transform="translate(160,30)">{wm3}</g><rect x="{160+tw3+30}" y="40" width="3" height="80" fill="{C["green"]}"/>'+text("DISCIPLINE. PROGRESSION. DÉPASSEMENT.",160+tw3+60,96,34,C["grey"],ls=5), "", C["black"])
logos(); icons(); elements(); visuals()
print(sorted(os.listdir(OUT)))
# =============== SVG inline de l'écran de lancement (intégré à l'appli) ===============
def splash_inline():
    sym = symbol(C["paper"], C["deep"], C["lime"], 170, 40, 260, uid="spx")
    # séparer les calques pour l'animation : anneau / lame
    wm, tw = wordmark(C["paper"], C["green"], 0, 0, 92, uid="spw")
    svg = (f'<svg class="b3-svg" viewBox="0 0 600 460" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
           f'<g class="b3-sym">{sym}</g><g class="b3-word"><g transform="translate({300-tw/2},336)">{wm}</g></g></svg>')
    open("/home/claude/brand/out/splash-inline.svg", "w").write(svg); return svg
splash_inline()
