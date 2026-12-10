import re, json, shutil, os, glob, hashlib
from PIL import Image
ROOT="/home/claude"; OUT=ROOT+"/web/dist"
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT)
page=open(ROOT+"/winter-arc.html").read()
def rep(a,b,c=1):
    global page
    assert page.count(a)==c,(a[:80],page.count(a)); page=page.replace(a,b)
# modules web dans le périmètre de l'appli
rep("/* ---------- render & events ---------- */", open(ROOT+"/web/src/m9_web.js").read()+"\n"+open(ROOT+"/web/src/m10_onb.js").read()+"\n/* ---------- render & events ---------- */")
# fichiers locaux
page=re.sub(r'/_blob/\$\{([^}]+)\}', r'${blobSrc(\1)}', page)
page=re.sub(r'"/_blob/"\+([\w.]+)', r'blobSrc(\1)', page)
assert "/_blob/" not in page
rep('||"Quentin" }','||"Mon profil" }')
# pas de coach IA dans la version web
rep("</style>",""".obgrid{display:grid;gap:8px}.obgrid.two{grid-template-columns:1fr 1fr}.obgrid.three{grid-template-columns:repeat(3,1fr)}.obgrid.four{grid-template-columns:repeat(4,1fr)}
.obopt{display:grid;gap:2px;text-align:left;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--sunk);color:var(--fg);font:inherit}
.obgrid.two .obopt,.obgrid.three .obopt,.obgrid.four .obopt{text-align:center}
.obopt.on{border-color:var(--accent);background:var(--accent-soft);box-shadow:0 0 0 1px var(--accent) inset}
.obdays{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.obdays button{height:44px;border-radius:10px;border:1px solid var(--line);background:var(--sunk);color:var(--fg);font:inherit;font-weight:700}
.obdays button.on{background:var(--accent);border-color:var(--accent);color:#fff}
.obdots{display:flex;gap:6px;justify-content:center}.obdots i{width:8px;height:8px;border-radius:50%;background:var(--line)}.obdots i.on{background:var(--accent);width:22px;border-radius:4px}.obdots i.done{background:var(--accent);opacity:.5}
.obsess{display:grid;gap:3px;padding:10px 12px;border-radius:12px;background:var(--sunk)}
"""+".coachrow,section:has(>.pmenu>.coachrow){display:none}\n</style>")
head='''<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="theme-color" content="#080D0B"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="3D2Y">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icons/app-180.png"><link rel="icon" href="icons/app-192.png">
<script src="config.js"></script><script src="vendor/supabase-2.118.0.js"></script><script src="kb.js"></script><script src="runtime.js"></script>
</head><body>'''
open(OUT+"/index.html","w").write(head+page+"</body></html>")
shutil.copy(ROOT+"/web/src/runtime.js",OUT+"/runtime.js")
cfg=json.load(open(ROOT+"/web/config.json")) if os.path.exists(ROOT+"/web/config.json") else {"supabaseUrl":"","supabaseKey":""}
open(OUT+"/config.js","w").write("window.WA_CONFIG="+json.dumps(cfg)+";\n")
kb=json.load(open(ROOT+"/kb/kb.json")); kb=kb if isinstance(kb,dict) else {f["id"]:f for f in kb}
open(OUT+"/kb.js","w").write("window.WA_KB="+json.dumps(kb,ensure_ascii=False)+";\n")
for d in ["vendor","data","lib","icons"]: os.makedirs(OUT+"/"+d,exist_ok=True)
shutil.copy(ROOT+"/web/vendor/supabase-2.118.0.js",OUT+"/vendor/"); shutil.copy(ROOT+"/web/vendor/supabase-LICENSE.txt",OUT+"/vendor/")
shutil.copy(ROOT+"/data/ciqual-2025.json",OUT+"/data/"); shutil.copy(ROOT+"/lib/zxing-0.21.3.min.js",OUT+"/lib/")
shutil.copy(ROOT+"/data/exdb.json",OUT+"/data/exdb.json"); shutil.copytree(ROOT+"/ex",OUT+"/ex")
for f in ["lib/three-0.149.0.min.js","lib/meshopt_decoder-0.22.0.js","lib/meshopt_decoder_ref-0.22.0.js","data/atlas-muscles.json","data/atlas-muscles-LICENSE.txt"]: shutil.copy(ROOT+"/"+f,OUT+"/"+f)
for f in glob.glob(ROOT+"/icons/*.webp"): shutil.copy(f,OUT+"/icons/")
# icône d'appli
for n in (32,64,180,192,512): shutil.copy(ROOT+f"/icons/app-{n}.png",OUT+f"/icons/app-{n}.png")
shutil.copy(ROOT+"/brand/out/icons/icon-maskable-512.png",OUT+"/icons/app-maskable-512.png"); shutil.copytree(ROOT+"/fonts",OUT+"/fonts")
json.dump({"name":"3D2Y","short_name":"3D2Y","start_url":"./","scope":"./","display":"standalone","background_color":"#080D0B","theme_color":"#080D0B","lang":"fr",
  "icons":[{"src":"icons/app-192.png","sizes":"192x192","type":"image/png"},{"src":"icons/app-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"icons/app-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},open(OUT+"/manifest.webmanifest","w"),ensure_ascii=False)
files=sorted(os.path.relpath(p,OUT) for p in glob.glob(OUT+"/**/*",recursive=True) if os.path.isfile(p) and not p.startswith(OUT+"/ex/"))
h=hashlib.sha1()
for f in files:
    if f.endswith((".html",".js",".json")): h.update(open(OUT+"/"+f,"rb").read())
ver=h.hexdigest()[:10]
pre=["./","index.html","runtime.js","config.js","kb.js","vendor/supabase-2.118.0.js","manifest.webmanifest","lib/zxing-0.21.3.min.js","data/ciqual-2025.json"]+[f for f in files if f.startswith(("icons/","fonts/"))]
open(OUT+"/sw.js","w").write(f'''const V="wa-{ver}", PRE={json.dumps(pre)};
self.addEventListener("install",e=>{{e.waitUntil(caches.open(V).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))}});
self.addEventListener("activate",e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))}});
self.addEventListener("fetch",e=>{{const u=new URL(e.request.url); if(e.request.method!=="GET"||u.origin!==location.origin) return;
  const html=e.request.mode==="navigate"||/\\.(html|js)$/.test(u.pathname)&&!u.pathname.includes("/vendor/")&&!u.pathname.includes("/lib/");
  if(html){{ e.respondWith(fetch(e.request).then(r=>{{const c=r.clone(); caches.open(V).then(ca=>ca.put(e.request,c)); return r}}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html")))); return }}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{{const c=res.clone(); caches.open(V).then(ca=>ca.put(e.request,c)); return res}})));}});
''')
open(OUT+"/.nojekyll","w").write("")
shutil.copy(ROOT+"/web/supabase.sql",OUT+"/supabase.sql") if os.path.exists(ROOT+"/web/supabase.sql") else None
print("build", ver, len(files), "files", os.path.getsize(OUT+"/index.html"))
