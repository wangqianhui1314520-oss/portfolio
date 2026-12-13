"""Live interactions in the built homepage. Start the docs server on 4505 first."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,traceback
out=Path(__file__).resolve().parent
origin='http://127.0.0.1:4505/'
report={}
sizes=[(1920,1080),(1440,900),(1366,768),(1024,768),(768,1024),(430,932),(390,844),(375,812),(320,568),(844,390)]

def run(name,w,h,lang,action,touch=False,**opts):
    r=report[name]={'fail':[],'events':[],'ok':False}
    p=b.new_page(viewport=dict(width=w,height=h),has_touch=touch,is_mobile=touch,**opts)
    p.set_default_timeout(6000)
    p.on('pageerror',lambda e:r['fail'].append(str(e)[:250]))
    p.on('response',lambda res:r['fail'].append([res.status,res.url]) if res.status>=400 else None)
    p.on('console',lambda m:r['fail'].append(m.text[:300]) if m.type=='error' else None)
    base=origin+lang+'/'
    def tap(css):
        l=p.locator(css).first
        l.wait_for()
        x,y,ok=l.evaluate("""a=>{const r=a.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return [x,y,a.contains(document.elementFromPoint(x,y))]}""")
        assert ok,(css,x,y)
        if touch:p.touchscreen.tap(x,y)
        else:p.mouse.click(x,y)
    def snap(label):
        p.screenshot(path=str(out/(name+'-'+label+'.png')))
    try:
        p.goto(base)
        action(p,r,base,tap,snap)
        assert not r['fail'],r['fail']
        r['ok']=True
    except Exception:
        r['error']=traceback.format_exc()[-1300:]
        print(name,r['error'],flush=True)
        snap('failed')
    finally:
        print(name,r['ok'],len(r['events']),r['fail'][:2],flush=True)
        (out/'qa.json').write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf8')
        p.close()

def sample(p):
    return p.evaluate("""async () => {
      const e=document.querySelector('#t3-stage'),t=performance.now(),n=e.__t3Frames;
      await new Promise(done=>setTimeout(done,1350));
      return {tier:e.dataset.quality,fps:+(1000*(e.__t3Frames-n)/(performance.now()-t)).toFixed(1)}
    }""")
def ready(p):
    p.wait_for_function("document.querySelector('#t3-stage[data-ready]')?.__t3Frames>6",timeout=12000)
def front(p):
    return p.locator('#t5-orbit [data-front]').get_attribute('data-id')
def explore(p,r,base,tap,snap):
    ready(p)
    w,h=p.viewport_size.values()
    touch=w<500
    pause=p.wait_for_timeout
    r['hero']=sample(p);snap('home')
    ids=p.locator('[data-t4-id]').evaluate_all('a=>a.map(e=>e.dataset.t4Id)')
    assert len(set(ids))==14
    if not touch:
        p.mouse.move(w*.51,h*.48)
        p.mouse.down()
        p.mouse.move(w*.65,h*.5,steps=14);p.mouse.up()
        pause(280)
        assert p.locator('#openingLaunch').evaluate('e=>e.scrollTop')==0
        p.mouse.move(w*.1,h*.6,steps=15)
        p.mouse.wheel(0,int(h*.43));pause(440);snap('cross')
        p.mouse.wheel(0,-h);pause(620)
        assert p.locator('#t3-stage').get_attribute('data-scene')=='core'
    tap('#t3-core');pause(970)
    assert front(p)==ids[0]
    if not touch:p.mouse.move(w*.06,h*.45)
    r['gallery']=sample(p);snap('orbit')
    tap('[data-slide="1"]');pause(790)
    assert front(p)==ids[1]
    if not touch:
        p.keyboard.press('ArrowRight');pause(710)
        assert front(p)==ids[2]
        p.mouse.move(w*.55,h*.53)
        p.mouse.down();p.mouse.move(w*.15,h*.53,steps=16);p.mouse.up();pause(600)
        assert front(p)==ids[3],front(p)
    ticks=p.locator('.t5-ticks button')
    for i,key in enumerate(ids):
        tap('.t5-ticks button:nth-child('+str(i+1)+')')
        pause(1190 if i==0 else 730)
        assert front(p)==key,(i,key,front(p))
        mark=p.locator('.t5-slide[data-front]')
        assert mark.get_attribute('href')==base+'work/'+key+'/'
        assert mark.locator('img').evaluate('e=>e.naturalWidth>0'),key
        assert mark.evaluate('e=>e.querySelector("strong").scrollHeight<e.clientHeight*.8'),key
        if i in [0,1,2,6,11,12,13]:snap(key)
        r['events'].append(key)
    tap('.t5-ticks button:nth-child(2)');pause(1510)
    key=front(p)
    assert key=='anyao',key
    tap('.t5-slide[data-front]')
    p.wait_for_url(base+'work/'+key+'/');pause(460)
    if touch:tap('[data-case-close]')
    else:p.keyboard.press('Escape')
    p.wait_for_url(base);ready(p);pause(380)
    r['back']=[front(p),p.evaluate('document.activeElement.dataset.id')]
    assert r['back']==[key,key],r['back']
    tap('[data-all]');pause(480)
    assert p.locator('[data-t4-id]:visible').count()==14
    assert p.locator('#works').evaluate('e=>Math.abs(e.getBoundingClientRect().top-document.querySelector(".au-nav").offsetHeight)<3')
    before=p.evaluate("document.querySelector('#t3-stage').__t3Frames");pause(490)
    after=p.evaluate("document.querySelector('#t3-stage').__t3Frames")
    assert before==after
    r['paused']=[before,after];snap('all')
    tap('[data-grid=index]');pause(320);snap('index')
    for i in range(60):
        key,n=[('echo',2),('nexus',4),('forge',7),('lumen',1),('all',14)][i%5]
        tap('[data-filter='+key+']');assert p.locator('[data-t4-id]:visible').count()==n
    r['filter_changes']=60
    tap('[data-filter=nexus]');pause(300)
    tap('[data-t4-id=anyao]');p.wait_for_url(base+'work/anyao/');pause(430)
    p.go_back(wait_until='domcontentloaded');pause(550)
    assert p.locator('[data-t4-id]:visible').count()==4
    assert p.evaluate("document.activeElement.dataset.t4Id")=='anyao'
    tap('.au-brand');ready(p);pause(400)
    assert p.locator('#t3-stage').get_attribute('data-scene')=='core'
    for i in range(48):
        p.mouse.wheel(0,550 if i%12<6 else -550)
        pause(32)
    pause(520)
    r['wheels']=48
    assert p.locator('#t3-stage canvas').count()==1
    assert p.locator('.exhibition-preview').count()<=1
    tap('[data-all]');pause(500)
    tap('[data-filter=echo]');pause(450)
    tap('#t5-resume');pause(550)
    assert front(p)=='poetry'
    tap('.au-tools [data-language-switch]')
    p.wait_for_url(origin+('zh/' if touch else 'en/'))
    ready(p);pause(380)
    assert front(p)=='poetry'
    if not touch:
        tap('.t4-config summary')
        for setting in ['ultra','medium','lite','auto']:
            p.locator('#t3-quality').select_option(setting)
            pause(600)
            assert p.locator('#t3-stage canvas').count()==int(setting!='lite')
        tap('.t4-config summary')
    r['language_return']=True

def all_links(p,r,base,tap,snap):
    # Open every project via a native click and verify return position & focus.
    ready(p);tap('[data-all]');p.wait_for_timeout(360)
    for i,card in enumerate(p.locator('[data-t4-id]').all()):
        key=card.get_attribute('data-t4-id')
        card.evaluate("a=>a.scrollIntoView({block:'center',behavior:'instant'})")
        p.wait_for_timeout(230)
        before=p.locator('#openingLaunch').evaluate("e=>e.scrollTop")
        tap('[data-t4-id="'+key+'"]')
        p.wait_for_url(base+'work/'+key+'/')
        # The browser captures pointer hit testing for the 360 ms cross-document transition.
        p.wait_for_timeout(530)
        if i%2: p.go_back(wait_until='domcontentloaded')
        else: tap('[data-case-close]')
        p.wait_for_url(base+'#works')
        p.wait_for_timeout(470)
        y=p.locator('#openingLaunch').evaluate("e=>e.scrollTop")
        selected=p.evaluate('document.activeElement?.dataset.t4Id')
        r['events'].append([key,before,y,selected])
        assert abs(before-y)<5 and selected==key,(key,before,y,selected)
    assert len(r['events'])==14

def layout(p,r,base,tap,snap):
    ready(p)
    for w,h in sizes:
        p.set_viewport_size(dict(width=w,height=h))
        p.evaluate("document.getElementById('openingLaunch').scrollTop=0")
        p.wait_for_timeout(370)
        bad=p.evaluate("""()=>{let bad=[];let rect=s=>document.querySelector(s).getBoundingClientRect();
        if(rect('.t5-intro').right>=rect('.t5-all').left)bad.push('intro');
        if(rect('#openingLaunch').width<document.querySelector('#openingLaunch').scrollWidth-1)bad.push('overflow');
        if(document.elementFromPoint(innerWidth/2,innerHeight/2)?.id!=='t3-core')bad.push('no core');
        return bad}""")
        if w in [320,844,768]:snap(str(w))
        r['events'].append([w,h,bad])
    assert not any(e[2] for e in r['events']),r['events']

def simple(p,r,base,tap,snap):
    p.wait_for_timeout(650)
    assert p.locator('#t3-stage canvas').count()==0
    assert p.locator('.t3-poster').evaluate('e=>e.naturalWidth>0')
    snap('home');tap('#t3-core');p.wait_for_timeout(340)
    assert p.locator('#works').evaluate('e=>e.getBoundingClientRect().top<100')
    assert p.locator('[data-t4-id]:visible').count()==14

def plain(p,r,base,tap,snap):
    assert p.locator('[data-t4-id]:visible').count()==14
    assert p.locator('.t3-poster').evaluate('e=>e.naturalWidth>0')
    snap('home')
def launch(name,*args,**kw):
    if len(sys.argv)==1 or name in sys.argv[1:]:run(name,*args,**kw)
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True)
    if len(sys.argv)>1 and (out/'qa.json').is_file():report=json.loads((out/'qa.json').read_text(encoding='utf8'))
    launch('desktop',1440,900,'zh',explore)
    launch('touch',390,844,'en',explore,True)
    launch('links-zh',1440,900,'zh',all_links)
    launch('links-en',390,844,'en',all_links,True)
    launch('zh',1440,900,'zh',layout)
    launch('en',1440,900,'en',layout)
    launch('reduced',390,844,'zh',simple,True,reduced_motion='reduce')
    launch('static',1366,768,'zh',plain,java_script_enabled=False)
    b.close()
    sys.exit(0 if all(x['ok'] for x in report.values()) else 1)
