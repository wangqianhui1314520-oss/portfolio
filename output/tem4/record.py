"""Capture the actual local preview in Chrome. Requires Python Playwright, Chrome and ffmpeg."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from subprocess import run
import sys

out = Path(__file__).resolve().parent
url = 'http://127.0.0.1:4404/zh/'
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True)
    for name, w, h in [('desktop',1280,800),('mobile',390,844)]:
        if len(sys.argv)>1 and name not in sys.argv[1:]:
            continue
        mobile = name == 'mobile'
        ctx = b.new_context(viewport=dict(width=w,height=h), record_video_dir=out/'reel',
                            record_video_size=dict(width=w,height=h), device_scale_factor=1,
                            has_touch=mobile, is_mobile=mobile, locale='zh-CN')
        p = ctx.new_page()
        p.set_default_timeout(11000)
        p.on('pageerror', lambda e: print('ERROR',e))
        pause = p.wait_for_timeout
        def hit(css):
            el=p.locator(css).first
            if mobile: el.tap()
            else: el.click()
        def exhibit(key):
            hit('[data-t4-id="'+key+'"]')
            p.wait_for_url(url+'work/'+key+'/')
            pause(1100)
            hit('[data-exhibit="'+key+'"]')
            p.locator('dialog.tem3-model[open] .ex-canvas canvas').wait_for()
            pause(1100)
            for i in [0,1]:
                btn=p.locator('.ex-controls button').nth(i)
                if mobile: btn.tap()
                else: btn.click()
                pause(1050)
            pause(900)
            hit('.ex-close')
            pause(430)
            hit('[data-case-close]')
            p.wait_for_url(url+'#works')
            pause(950)
        p.goto(url)
        p.wait_for_function("document.querySelector('#t3-stage[data-ready]')?.__t3Frames > 12")
        pause(1100)
        if mobile:
            p.screenshot(path=out/'mobile-zh.png')
        else:
            box=p.locator('#t3-core').bounding_box()
            x,y=box['x']+box['width']/2,box['y']+box['height']/2
            p.mouse.move(x,y)
            p.mouse.down()
            p.mouse.move(x+95,y+12,steps=30)
            p.mouse.move(x-38,y-12,steps=36)
            p.mouse.up()
            pause(580)
        hit('[data-all]')
        pause(1160)
        if not mobile:
            p.locator('[data-t4-id=yuanmo]').hover()
            pause(1700)
            exhibit('anyao')
        hit('[data-grid=index]')
        pause(1050)
        hit('[data-filter=nexus]' if mobile else '[data-filter=echo]')
        pause(810)
        hit('[data-grid=grid]')
        pause(740)
        if mobile:
            p.locator('[data-t4-id=esp32-learn]').evaluate('e=>e.scrollIntoView({block:"center",behavior:"smooth"})')
            pause(1050)
        exhibit('esp32-learn' if mobile else 'poetry')
        hit('[data-filter=all]')
        pause(1000)
        p.close()
        ctx.close()
        path=p.video.path()
        run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(path),'-an','-c:v','libx264',
             '-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(out/(name+'.mp4'))],check=True)
        print(name,path,flush=True)
    b.close()
