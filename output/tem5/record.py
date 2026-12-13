"""Uncut interaction captures of the built site: Chromium -> ffmpeg, no synthetic frames."""
from pathlib import Path
import math,subprocess,sys
from playwright.sync_api import sync_playwright
out=Path(__file__).resolve().parent
base='http://127.0.0.1:4505/zh/'
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True)
    for name,w,h in [('desktop',1440,900),('mobile',390,844)]:
        if len(sys.argv)>1 and name not in sys.argv[1:]:continue
        touch=name=='mobile'
        ctx=b.new_context(viewport=dict(width=w,height=h),has_touch=touch,is_mobile=touch,device_scale_factor=1,
                          record_video_dir=out/'reels',record_video_size=dict(width=w,height=h),locale='zh-CN')
        p=ctx.new_page()
        p.set_default_timeout(8000)
        p.on('pageerror',lambda e: print('ERROR',e,flush=True))
        p.goto(base)
        p.wait_for_function("document.querySelector('#t3-stage[data-ready]')?.__t3Frames>7")
        pause=p.wait_for_timeout
        def hit(css):
            a=p.locator(css).first
            box=a.bounding_box()
            x,y=box['x']+box['width']/2,box['y']+box['height']/2
            if touch:p.touchscreen.tap(x,y)
            else:p.mouse.click(x,y)
        def sweep(start,end,steps=45):
            for i in range(1,steps+1):
                t=i/steps
                p.mouse.move(w*(start+(end-start)*t),h*(.5+.185*math.sin(t*math.pi*2)))
                pause(14)
        def wheel(d,n):
            for i in range(n):
                p.mouse.wheel(0,round((i+1)*d/n)-round(i*d/n))
                pause(13)
        pause(750)
        if touch:
            p.screenshot(path=out/'mobile-home.png')
            hit('#t3-core');pause(1550)
            p.screenshot(path=out/'mobile-orbit.png')
            hit('[data-slide="1"]');pause(1250)
            hit('[data-slide="1"]');pause(1120)
            hit('.t5-ticks button:nth-child(13)');pause(1720)
        else:
            sweep(.14,.82);sweep(.82,.5,28)
            p.mouse.down()
            p.mouse.move(w*.61,h*.42,steps=30)
            p.mouse.up();pause(620)
            p.mouse.move(w*.87,h*.72,steps=21)
            wheel(855,60);pause(880)
            p.mouse.move(w*.38,h*.48,steps=24);pause(1530)
            p.mouse.move(w*.72,h*.76,steps=16)
            wheel(432,22);pause(780)
            wheel(432,22);pause(750)
            wheel(-432,20);pause(770)
        key=p.locator('.t5-slide[data-front]').get_attribute('data-id')
        hit('.t5-slide[data-front]')
        p.wait_for_url(base+'work/'+key+'/')
        pause(1170)
        if touch:hit('[data-case-close]')
        else:p.keyboard.press('Escape')
        p.wait_for_url(base)
        p.wait_for_function("document.querySelector('#t3-stage[data-ready]')?.__t3Frames>4")
        pause(920)
        hit('[data-all]');pause(1000)
        hit('[data-grid=index]');pause(1200)
        hit('.au-brand');pause(1400)
        p.close();ctx.close()
        src=p.video.path()
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(src),'-an','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(out/(name+'.mp4'))],check=True)
        print(name,key,flush=True)
    b.close()
