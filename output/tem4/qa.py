"""Real Chromium QA. Use only with the local preview: python -B output/tem4/qa.py."""
import json,sys,traceback,time
from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import urlsplit
OUT=Path(__file__).resolve().parent
sys.path.insert(0,str(OUT.parent/'tem3/qa'))
from probe import INSTRUMENT,device,frames,sync_playwright,SIZES
ORIGIN='http://127.0.0.1:4404'
def save():
    (OUT/'results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
def pic(p,name):
    p.screenshot(path=str(OUT/(name+'.png')),timeout=10000)
def wrap(b,name,func,lang='zh',w=1440,h=900,touch=False,motion='no-preference',start=''):
    rec=report['tests'][name]={'size':[w,h],'touch':touch,'events':[],'fail':[],'errors':[],'console':[]}
    ctx=b.new_context(viewport=dict(width=w,height=h),device_scale_factor=1,has_touch=touch,is_mobile=touch,locale='zh-CN' if lang=='zh' else 'en-US',reduced_motion=motion)
    p=ctx.new_page()
    p.set_default_timeout(5800)
    p.add_init_script(INSTRUMENT)
    p.on('pageerror',lambda e:rec['errors'].append(str(e)[:200]))
    p.on('response',lambda r:rec['fail'].append([r.status,r.url]) if r.status>=400 else None)
    p.on('console',lambda m:rec['console'].append(m.text[:300]) if m.type=='error' else None)
    url=ORIGIN+'/'+lang+'/'
    try:
        assert p.goto(url+start,timeout=18000,wait_until='domcontentloaded').ok
        p.wait_for_function("document.fonts.status==='loaded'")
        func(p,rec,lang,url,touch)
        rec['ok']=not (rec['fail'] or rec['errors'] or rec['console'])
    except Exception:
        rec['ok']=False
        rec['exception']=traceback.format_exc()[-1540:]
        rec['failed_at']=p.url
        print(rec['exception'],flush=True)
        try:pic(p,'fail-'+name)
        except Exception:pass
    finally:
        ctx.close()
        print(name,rec['ok'],len(rec['events']),rec['fail'][:2],rec['errors'][:2],rec['console'][:2],flush=True)
        save()
def hit(p,css,touch=False):
    l=p.locator(css).first
    if css in ('.au-menu','.au-tools [data-language-switch]','[data-jump=lab]'):
        # Use real coordinates: locator.click/tap scrolls the sticky header's ancestor before pointerdown.
        box=l.bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        assert l.evaluate('(el,pt) => el.contains(document.elementFromPoint(...pt))',[x,y]), css
        if touch:p.touchscreen.tap(x,y)
        else:p.mouse.click(x,y)
    elif touch:l.tap()
    else:l.click()
def focused(p):return p.evaluate('document.activeElement?.dataset.t4Id||null')
def y(p):return p.locator('#openingLaunch').evaluate('e=>e.scrollTop')
def ids(p):return p.locator('[data-t4-id]:visible').evaluate_all('a=>a.map(e=>e.dataset.t4Id)')
def home(p,r,lang,url,t):
    assert len(set(ids(p)))==14
    p.wait_for_function("document.querySelector('#t3-stage[data-ready]')?.__t3Frames>6",timeout=16000)
    r['sampled_ms']=p.evaluate('Math.round(performance.now())')
    p.evaluate('__qa.start(1350)')
    p.wait_for_function('__qa.done')
    r['idle']=frames(p)
    r['first']=p.evaluate('__qa.timing()')
    r['renderer']=p.locator('#t3-stage').evaluate("s=>({...s.dataset})")
    pic(p,'home-'+lang)
    if not t:
        box=p.locator('#t3-core').bounding_box();cx=box['x']+box['width']/2;cy=box['y']+box['height']/2
        p.mouse.move(cx,cy);p.mouse.down();p.mouse.move(cx+55,cy-5,steps=8);p.mouse.up()
        p.wait_for_timeout(320);assert y(p)<2, 'drag must not click'
    hit(p,'[data-all]',t)
    p.wait_for_timeout(1030)
    before=p.evaluate("document.querySelector('#t3-stage').__t3Frames")
    p.wait_for_timeout(490)
    after=p.evaluate("document.querySelector('#t3-stage').__t3Frames")
    r['paused']=[before,after,y(p)]
    assert before==after and y(p)>240
    pic(p,'gallery-'+lang)
    for key,n in [('forge',7),('lumen',1),('echo',2),('nexus',4),('all',14)]:
        hit(p,'[data-filter='+key+']',t)
        r['events'].append([key,len(ids(p))])
        assert len(ids(p))==n
    hit(p,'[data-grid=index]',t)
    p.wait_for_timeout(440)
    pic(p,'index-'+lang)
    if not t:
        assert p.locator('[data-t4-id]').last.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight')
    hit(p,'[data-filter=nexus]',t)
    hit(p,'[data-t4-id=anyao]',t)
    p.wait_for_url(url+'work/anyao/')
    p.wait_for_timeout(450)
    length=p.evaluate("history.length")
    pic(p,'case-'+lang)
    if t:hit(p,'[data-case-step=next]',True)
    else:p.keyboard.press('ArrowRight')
    p.wait_for_url(url+'work/dafeiyu/')
    assert p.evaluate("history.length")==length
    if t:hit(p,'[data-case-close]',True)
    else:p.keyboard.press('Escape')
    p.wait_for_url(url+'#works')
    p.wait_for_timeout(530)
    r['back']=[ids(p),focused(p),p.locator('#t4-gallery').get_attribute('data-layout'),y(p)]
    assert len(ids(p))==4 and focused(p)=='anyao' and r['back'][2]=='index',r['back']
    hit(p,'.au-tools [data-language-switch]',t)
    p.wait_for_url(ORIGIN+('/zh/' if lang=='en' else '/en/')+'#works')
    p.wait_for_timeout(450)
    assert len(ids(p))==4 and p.locator('#t4-gallery').get_attribute('data-layout')=='index'
    if t:hit(p,'.au-menu',True)
    hit(p,'[data-jump=lab]',t)
    p.wait_for_timeout(950)
    assert abs(p.locator('#lab').evaluate('e=>e.getBoundingClientRect().top')-p.locator('.au-nav').evaluate('e=>e.offsetHeight'))<3
    hit(p,'#t3-mode',t);p.wait_for_timeout(310)
    assert p.locator('#t3-classic').is_visible()
    hit(p,'#t4-back',t);p.wait_for_timeout(250)
    assert p.locator('#t3-home').is_visible()
def all_cases(p,r,lang,url,t):
    order=ids(p)
    assert len(set(order))==14
    for i,key in enumerate(order):
        item=p.locator('[data-t4-id="'+key+'"]')
        item.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        p.wait_for_timeout(180)
        before=y(p)
        if t:item.tap()
        else:item.click()
        p.wait_for_url(url+'work/'+key+'/',wait_until='domcontentloaded')
        p.locator("main h1").first.wait_for()
        assert p.locator('[data-case-step=next]').first.get_attribute('href')=='/'+lang+'/work/'+order[(i+1)%len(order)]+'/'
        p.wait_for_timeout(230)
        trans=p.evaluate("document.documentElement.dataset.transitionStatus")
        if i%2==0:hit(p,'[data-case-close]',t)
        else:p.go_back(wait_until='domcontentloaded')
        p.wait_for_url(url)
        p.wait_for_timeout(430)
        evt=[key,before,y(p),focused(p),trans]
        r['events'].append(evt)
        assert abs(before-y(p))<10 and focused(p)==key,evt
def layouts(p,r,lang,url,t):
    for w,h in SIZES:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(150)
        result=p.evaluate("""()=>{
          const a=document.querySelector('#openingLaunch'), all=[...a.querySelectorAll('a,button,summary,.t4-role,.t4-seq,#launchTitle,.t4-config,.t4-art')];
          const bad=[];
          for (const el of all) {
            if (!el.getClientRects().length||el.closest('[hidden]')||!el.checkVisibility())continue;
            const b=el.getBoundingClientRect();
            if(b.left< -2||b.right>innerWidth+2)bad.push([el.className,b.left,b.right]);
          }
          const box=sel=>a.querySelector(sel).getBoundingClientRect();
          return [a.scrollWidth-innerWidth,box('#works').top-box('.t4-cta').bottom,bad];
        }""")
        r['events'].append([w,h,result])
        if w==320:pic(p,'small-'+lang)
    assert all(a<=1 and gap>=0 and not bad for w,h,(a,gap,bad) in r['events']),r['events']
def stress(p,r,lang,url,t):
    hit(p,'[data-all]');p.wait_for_timeout(900)
    counts=dict(forge=7,nexus=4,echo=2,lumen=1,all=14)
    keys=list(counts)
    for i in range(100):
        key=keys[i%5]
        hit(p,'[data-filter='+key+']')
        assert len(ids(p))==counts[key]
        r['events'].append(key)
    for i in range(40):
        p.mouse.wheel(0,360 if i%8<4 else -360)
        p.wait_for_timeout(40)
    r['timing']=p.evaluate("__qa.timing()")
    assert len(ids(p))==14
    p.locator('[data-t4-id=yuanmo]').hover()
    p.wait_for_function("document.querySelector('.t4-card video.is-ready')")
    p.mouse.move(0,0)
    p.wait_for_timeout(260)
    assert p.locator('.t4-card video').count()==0
def fallback(p,r,lang,url,t):
    p.wait_for_timeout(830)
    assert p.locator('#t3-stage canvas').count()==0
    hit(p,'#t3-core')
    hit(p,'[data-filter=echo]')
    hit(p,'[data-t4-id=poetry]')
    p.wait_for_url(url+'work/poetry/')
    p.go_back()
    p.wait_for_timeout(320)
    assert focused(p)=='poetry'
def archive(p,r,lang,url,t):
    p.wait_for_timeout(500)
    visible=p.locator('[data-browse] [data-project-id]:visible')
    assert visible.count()==14,visible.count()
    visible.first.click()
    p.wait_for_url(url+'work/yuanmo/')
    hit(p,'[data-case-close]')
    p.wait_for_url(url+'work/')
    p.wait_for_timeout(510)
    assert visible.count()==14
def model(p,r,lang,url,t):
    for key in ('observatory','yuanmo','anyao','dafeiyu','esp32-learn','poetry'):
        if key!='observatory':
            if not (OUT.parents[1]/'docs/assets/models/exhibits3'/(key+'-high.glb')).exists():continue
            p.goto(url+'work/'+key+'/',wait_until='domcontentloaded')
        hit(p,'[data-exhibit="'+key+'"]',t)
        p.locator('dialog.tem3-model[open] .ex-canvas canvas').wait_for(timeout=15000)
        btn=p.locator('.ex-controls button')
        btn.nth(0).click();btn.nth(1).click()
        p.wait_for_timeout(620)
        assert 'true' in btn.evaluate_all("a=>a.map(e=>e.getAttribute('aria-pressed'))")
        pic(p,'3D-'+key)
        btn.nth(2).click();hit(p,'.ex-close')
        p.locator('dialog.tem3-model').wait_for(state='detached')
        r['events'].append(key)
def run(b,name,f,*a,**kw):
    if len(sys.argv)==1 or name in sys.argv[1:]:wrap(b,name,f,*a,**kw)
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True)
    report={'datetime':datetime.now(timezone.utc).isoformat(),'url':ORIGIN,'device':device(b),'tests':{}}
    if len(sys.argv)>1 and (OUT/'results.json').is_file():
        report['tests']=json.loads((OUT/'results.json').read_text(encoding='utf-8'))['tests']
    run(b,'desktop',home)
    run(b,'mobile',home,'en',390,844,True)
    run(b,'layout-zh',layouts)
    run(b,'layout-en',layouts,'en')
    run(b,'reduced',fallback,motion='reduce')
    run(b,'archive',archive,start='work/')
    run(b,'stress',stress)
    run(b,'cases-zh',all_cases)
    run(b,'cases-en',all_cases,'en',390,844,True)
    run(b,'models',model)
    b.close()
    sys.exit(0 if all(r['ok'] for r in report['tests'].values()) else 1)
