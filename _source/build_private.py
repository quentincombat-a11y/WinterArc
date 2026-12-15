import os,shutil
W="/home/claude"
p=open(W+"/work/private.html").read()
js="\n".join(open(W+"/plus/"+f).read() for f in ["p1_core.js","p2_sessions.js","p3_sports.js","p4_routines.js","p5_plans.js","p5b_plans2.js","p6_nutri.js","p7_ui.js","p10_coach.js","p9_safety.js","p11_brand.js","p12_transfer.js","p13_drinks.js","p14_home.js","p15_layout.js","p16_hang.js","p17_misc.js","p18_refonte.js","p19_phase2.js","p20_widgets.js","p21_art.js","p22_nutri.js","p23_muscu.js","p24_ds.js","p26_bilan.js","p27_machines.js","p28_sporthub.js","p25_nav.js"])
css=open(W+"/plus/p8.css").read()+"\n"+open(W+"/plus/p11_brand.css").read()+"\n"+open(W+"/plus/p18.css").read()+"\n"+open(W+"/plus/p20.css").read()+"\n"+open(W+"/plus/p21.css").read()+"\n"+open(W+"/plus/p22.css").read()+"\n"+open(W+"/plus/p23.css").read()+"\n"+open(W+"/plus/p24_ds.css").read()+"\n"+open(W+"/plus/p25.css").read()+"\n"+open(W+"/plus/p26.css").read()+"\n"+open(W+"/plus/p27.css").read()+"\n"+open(W+"/plus/p28.css").read()
M="/* ---------- render & events ---------- */"
assert p.count(M)==1
p=p.replace(M,js+"\n"+M)
i=p.index("</style>"); p=p[:i]+css+p[i:]
for a,b in [('aria-label="Valider la série ${i+1}">✓</button>`}).join("");','aria-label="Valider la série ${i+1}">✓</button>${typeof rfAdvRow==="function"?rfAdvRow(ex,i,st):""}`}).join("");'),('<img src="icons/i-dumbbell.webp" alt="">Entraînement</button>','<img src="icons/i-dumbbell.webp" alt="">Sport</button>'),('if(+i<n-1&&+rest>0) startTimer(+rest,"Repos");','/* repos : lancé à la main (bouton Repos) */'),("list=q?list.filter(x=>norm(x.n+\" \"+x.mus+\" \"+x.eq).includes(q)):list.filter(x=>mus.includes(x.mus));","list=q?list.filter(x=>norm(x.n+\" \"+x.mus+\" \"+x.eq).includes(q)):(mus.length?list.filter(x=>mus.includes(x.mus)):list);"),("p.ex.forEach(se=>{ entries.push({id:se.id,html:renderEx(se,false)}); pushAfter(se.id) });","(p.amrap?[]:p.ex).forEach(se=>{ entries.push({id:se.id,html:renderEx(se,false)}); pushAfter(se.id) });"),("${isW?amrapHTML(type,k,s):type?","${isW?amrapHTML(type,k,s)+(typeof pxsComboHTML===\"function\"?pxsComboHTML(body,k,s):\"\"):type?"),('<button class="btn ghost" data-export="csv">Résumé quotidien (CSV)</button></div>','<button class="btn ghost" data-export="csv">Résumé quotidien (CSV)</button></div>${typeof pxTransferHTML==="function"?pxTransferHTML():""}'),("<title>Winter Arc</title>","<title>3D2Y</title>"),('<img src="icons/app-64.png" alt="">Winter Arc</h1>','<img src="icons/app-64.png" alt="">3D2Y</h1>')]:
    assert p.count(a)==1,a; p=p.replace(a,b)
open(W+"/winter-arc.html","w").write(p)
print("private",len(p))
