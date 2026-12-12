"""Record a real interaction in the local preview, not an offline animation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from subprocess import run
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True)
    for name,w,h in [('desktop',1280,800),('mobile',390,844)]:
        capture=root/'reel'
        ctx=b.new_context(viewport=dict(width=w,height=h),record_video_dir=capture,record_video_size=dict(width=w,height=h),device_scale_factor=1,has_touch=name=='mobile')
        p=ctx.new_page()
        p.set_default_timeout(7000)
        p.on('pageerror',lambda e:print('ERROR',e))
        p.goto('http://127.0.0.1:4391/zh/')
        p.wait_for_function("document.querySelector('#t3-stage')?.__t3Frames > 15")
        pause=p.wait_for_timeout
        def hit(css):
            p.locator(css).first.click()
        pause(650)
        if name=='desktop': p.mouse.move(w*.74,h*.47,steps=37)
        hit('#t3-core')
        pause(1430)
        if name=='desktop':
            p.mouse.move(w*.53,h*.45,steps=12)
            pause(1500)
        for scene in (2,3,4):
            hit('[data-t3-step="1"]')
            p.wait_for_function('n=>+document.querySelector("#t3-stage").dataset.scene===n',arg=scene)
            pause(1150)
        if name=='desktop':
            hit('[data-exhibit=observatory]')
            p.locator('.ex-controls button').first.wait_for()
            hit('.ex-controls button')
            pause(1700)
            hit('.ex-close')
        pause(450)
        for scene in (3,2,1,0):
            hit('[data-t3-step="-1"]')
            pause(700)
        pause(500)
        p.close()
        ctx.close()
        path=p.video.path()
        run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(path),'-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(root/(name+'.mp4'))],check=True)
        print(name,path)
    b.close()
