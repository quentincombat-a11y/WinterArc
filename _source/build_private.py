import os,shutil
W="/home/claude"
p=open(W+"/work/private.html").read()
js="\n".join(open(W+"/plus/"+f).read() for f in ["p1_core.js","p2_sessions.js","p3_sports.js","p4_routines.js","p5_plans.js","p5b_plans2.js","p6_nutri.js","p7_ui.js","p10_coach.js","p9_safety.js"])
css=open(W+"/plus/p8.css").read()
M="/* ---------- render & events ---------- */"
assert p.count(M)==1
p=p.replace(M,js+"\n"+M)
i=p.index("</style>"); p=p[:i]+css+p[i:]
open(W+"/winter-arc.html","w").write(p)
print("private",len(p))
