"""Export real first-frame posters via Chrome's native WebP capture."""
from pathlib import Path
from base64 import b64decode
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    for name,w,h in [('field',1680,1000),('portrait',720,1450)]:
        page=browser.new_page(viewport=dict(width=w,height=h))
        page.goto("http://127.0.0.1:4505/zh/")
        page.add_style_tag(content='.au-nav,#t3-stage>:not(.t3-sky),.t3-poster,.t3-sky:after{visibility:hidden!important}')
        page.wait_for_function("document.querySelector('#t3-stage[data-ready]')?.__t3Frames>21")
        data=page.context.new_cdp_session(page).send('Page.captureScreenshot',dict(format='webp',quality=90))
        dest=root/'docs/assets/images'/('tem5-'+name+'.webp')
        dest.write_bytes(b64decode(data['data']))
        print(name,dest.stat().st_size)
        page.close()
    browser.close()
