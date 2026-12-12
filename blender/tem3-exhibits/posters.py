from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
from base64 import b64decode


out=Path('blender/tem3-exhibits')
assets=Path('docs/assets/models/exhibits3')
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='docs'))
Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s'%server.server_port
with sync_playwright() as pw:
    br=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
    p=br.new_page(viewport={'width':1366,'height':910})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda msg:print(msg.type,msg.text[:200]) if msg.type in ('warning','error') else None)
    p.add_init_script("""
    const get=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,attrs) {
        if(type==='webgl2')return get.call(this,type,{...attrs,preserveDrawingBuffer:true});
        return get.call(this,type,attrs);
    }""")
    p.route('**/exhibit-test',lambda r:r.fulfill(content_type='text/html',body="""<!doctype html><html lang="zh"><head>
    <script type="importmap">{"imports":{"three":"/assets/vendor/three-0.161.0/build/three.module.js"}}</script>
    <script type="module" src="/assets/js/tem3-exhibits.js"></script>
    <link rel="stylesheet" href="/assets/css/tem3-exhibits.css"></head><body>
    <button data-exhibit="anyao">a</button><button data-exhibit="observatory">b</button>
    <button data-exhibit="dafeiyu">c</button><button data-exhibit="yuanmo">d</button></body></html>"""))
    p.goto(url+'/exhibit-test')
    p.set_default_timeout(5000)
    for name in ('anyao','yuanmo','dafeiyu','observatory'):
        p.locator('[data-exhibit="'+name+'"]').click()
        p.locator(".tem3-model canvas").wait_for(state="visible")
        p.wait_for_timeout(600)
        print(name,'errors', errors,p.locator('.ex-load').inner_text())
        c=p.locator('.tem3-model canvas')
        c.wait_for(state="visible")
        data=c.evaluate("c=>c.toDataURL('image/webp',0.91)")
        (assets/(name+'.webp')).write_bytes(b64decode(data.split(',')[-1]))
        p.locator('.tem3-model').screenshot(path=str(out/(name+'.png')))
        p.locator('.ex-controls button').nth(0 if name!='anyao' else 1).click()
        p.wait_for_timeout(800)
        p.locator('.tem3-model').screenshot(path=str(out/(name+'-motion.png')))
        p.keyboard.press('Escape')
        p.wait_for_selector('.tem3-model',state='detached')
    p.set_viewport_size({'width':320,'height':568})
    p.locator('[data-exhibit=anyao]').click()
    p.wait_for_timeout(400)
    p.locator('.tem3-model').screenshot(path=str(out/'mobile.png'))
    p.keyboard.press('Escape')
    assert not errors,errors
    br.close()
server.shutdown()
