import asyncio, os, sys, base64
from playwright.async_api import async_playwright
SVG="/home/claude/brand/out/svg"; PNG="/home/claude/brand/out/png"; os.makedirs(PNG,exist_ok=True)
F="/home/claude/brand/fonts"
css=f"""@font-face{{font-family:Anton;src:url(file://{F}/Anton-Regular.woff2)}}@font-face{{font-family:'Zen Kaku Gothic New';font-weight:500;src:url(file://{F}/ZenKakuGothicNew-Medium.woff2)}}html,body{{margin:0;background:transparent}}svg{{display:block}}"""
async def main(names):
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page()
        for n in names:
            s=open(f"{SVG}/{n}").read()
            import re; m=re.search(r'viewBox="0 0 (\d+\.?\d*) (\d+\.?\d*)"',s); w,h=int(float(m[1])),int(float(m[2]))
            await pg.set_viewport_size({"width":w,"height":h})
            await pg.set_content(f"<style>{css}</style>{s}"); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(150)
            await pg.screenshot(path=f"{PNG}/{n[:-4]}.png",omit_background=True,clip={"x":0,"y":0,"width":w,"height":h})
        await b.close()
asyncio.run(main(sys.argv[1:] or sorted(os.listdir(SVG))))
