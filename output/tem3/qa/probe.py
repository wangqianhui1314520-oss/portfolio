"""TEM browser QA. No external URLs or write actions. Run 'python probe.py --help'."""
from pathlib import Path
from contextlib import contextmanager
import argparse, hashlib, json, math, platform, re, subprocess, sys, time, traceback
from datetime import datetime, timezone
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
SIZES=[(1920,1080),(1440,900),(1366,768),(1024,768),(768,1024),(430,932),(390,844),(375,812),(320,568)]
CASES=('yuanmo','anyao','dafeiyu')
SOURCES=('/zh/','/en/','/zh/work/','/zh/about/',*[f'/zh/work/{i}/' for i in CASES])
INSTRUMENT=r"""(() => {
  const qa=window.__qa={paint:{},shifts:[],lcp:null,tasks:[],ev:{},flight:[],maxVideos:0,errors:[],gl:[]};
  performance.setResourceTimingBufferSize(2000);
  function observe(type,record,extra={}) {
    if(PerformanceObserver.supportedEntryTypes.includes(type)){
      const observer=new PerformanceObserver(list=>list.getEntries().forEach(record));
      observer.observe({type,buffered:true,...extra});
    }
  }
  observe('paint',v=>qa.paint[v.name]=Math.round(v.startTime));
  observe('layout-shift',v=>{if (!v.hadRecentInput) qa.shifts.push([v.startTime,v.value])});
  observe('largest-contentful-paint',v=>qa.lcp=[Math.round(v.startTime),v.element?.tagName,v.element?.className||null]);
  observe('longtask',v=>qa.tasks.push([Math.round(v.startTime),Math.round(v.duration)]));
  observe('event',v=>{if (v.interactionId) qa.ev[v.interactionId]=Math.max(qa.ev[v.interactionId]||0,v.duration)},{durationThreshold:16});
  for(const event of ['graphics-request','scene-ready','opening-complete','scene-failed','opening-start','opening-skip']) {
    addEventListener('tem:'+event,()=>qa.flight.push([event,Math.round(performance.now())]));
  }
  document.addEventListener('playing',()=>qa.maxVideos=Math.max(qa.maxVideos,[...document.querySelectorAll('video')].filter(v=>!v.paused&&!v.ended).length),true);
  for(const key of ['webglcontextlost','webglcontextrestored']) document.addEventListener(key,e=>qa.gl.push([key,e.target.id,performance.now()]),true);
  let frames,stop,currentRAF;
  const frame=ts=>{
    frames.push(ts);
    const n=qa.stage?.__t3Frames;
    if(typeof n==='number'&&n!==qa.last){qa.renders.push(ts);qa.last=n;}
    if(ts<stop)currentRAF=requestAnimationFrame(frame);else qa.done=true;
  };
  qa.start=ms=>{cancelAnimationFrame(currentRAF);qa.stage=document.querySelector('#t3-stage');qa.renders=[];qa.last=qa.stage?.__t3Frames;qa.done=false;frames=[];stop=performance.now()+ms;currentRAF=requestAnimationFrame(frame)};
  qa.frames=()=>frames;
  qa.timing=()=>{
    const nav=performance.getEntriesByType('navigation')[0],r=performance.getEntriesByType('resource');
    const interactions=Object.values(qa.ev).sort((a,b)=>b-a);
    let start=null,prev=null,cls=0,value=0;
    for(const [at,v] of qa.shifts) {
      if(start==null||at-start>=5000||at-prev>=1000){start=at;value=0}
      value+=v;prev=at;cls=Math.max(value,cls);
    }
    return {now:Math.round(performance.now()),paint:qa.paint,lcp:qa.lcp,cls:Math.round(cls*1e5)/1e5,dom_ms:Math.round(nav.domContentLoadedEventEnd),
      requests:r.length+1,bytes:r.reduce((s,v)=>s+v.transferSize,nav.transferSize),
      glb:r.filter(e=>e.name.includes('.glb')).map(e=>({path:new URL(e.name).pathname,ms:Math.round(e.duration),end_ms:Math.round(e.responseEnd),bytes:e.transferSize})),
      tasks:qa.tasks,interactions16:interactions.length,interactionCount:performance.interactionCount??null,interactionP98ms:interactions[Math.floor((performance.interactionCount??interactions.length)/50)]??null,
      maxConcurrentVideos:qa.maxVideos,webglEvents:qa.gl,flightEvents:qa.flight};
  };
})();"""
STATE=r"""() => {
 const s=document.querySelector('#t3-stage'),l=document.querySelector('#openingLaunch'),t=document.querySelector('#t3-track');
 const box=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height].map(Math.round)};
 const scene=s?.dataset.scene;
 const a=scene?document.querySelector('[data-t3-item="'+scene+'"]'):null;
 return {vw:innerWidth,vh:innerHeight,bodyOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
    launchOverflow:l?Math.max(0,l.scrollWidth-l.clientWidth):null,top:l?.scrollTop,maxScroll:l?l.scrollHeight-l.clientHeight:null,
    lang:document.documentElement.lang,title:document.querySelector('#launchTitle,main h1')?.textContent.trim().slice(0,100),
    stage:s?{...s.dataset}:null,step:t&&s?(t.offsetHeight-s.offsetHeight)/4:null,
    heading:document.querySelector('#launchTitle,main h1')?box(document.querySelector('#launchTitle,main h1')):null,
    activeBox:a?box(a):null,activeHref:a?.getAttribute('href'),canvas:[...document.querySelectorAll('canvas')].filter(c=>c.clientWidth>0).map(c=>[c.id,c.width,c.height]),
    missing:[...document.images].filter(i=>i.getAttribute('src')&&i.complete&&!i.naturalWidth).map(i=>i.src),
    numLinks:document.querySelectorAll('a[href]').length};
}"""

def must(condition,reason):
    if not condition: raise AssertionError(reason)

def dist(values):
    if not values:return None
    a=sorted(values)
    return {k:round(a[max(0,math.ceil(len(a)*p)-1)],2) for k,p in [('p50',.5),('p95',.95),('max',1)]}

def frames(page):
    arr=page.evaluate('window.__qa.frames()')
    renders=page.evaluate('window.__qa.renders')
    if len(arr)<2:return {'delivered':len(arr),'fps':None}
    return {'delivered':len(arr),'elapsed_ms':round(arr[-1]-arr[0]),'fps':round((len(arr)-1)*1000/(arr[-1]-arr[0]),2),
            'renderFPS':round(sum(t>arr[0] for t in renders)*1000/(arr[-1]-arr[0]),2) if renders else None,
            'renderInterval_ms':dist([b-a for a,b in zip(renders,renders[1:])]),
            'interval_ms':dist([b-a for a,b in zip(arr,arr[1:])])}

def shorturl(u):
    return urlsplit(u).path

def memory(cdp,gc=False):
    if gc: cdp.send('HeapProfiler.collectGarbage')
    return {**cdp.send('Memory.getDOMCounters'),**cdp.send('Runtime.getHeapUsage')}

def device(browser):
    meta={'version':browser.version,'os':platform.platform(),'python':platform.python_version()}
    try:
        gpu=browser.new_browser_cdp_session().send('SystemInfo.getInfo')['gpu']
        meta.update(gpu=gpu['devices'],renderer=gpu.get('auxAttributes',{}).get('glRenderer'),webgl2=gpu['featureStatus'].get('webgl2'))
    except Exception as e:meta['gpuError']=str(e)
    if sys.platform=='win32':
        import winreg
        with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE,r'HARDWARE\DESCRIPTION\System\CentralProcessor\0') as h:
            meta['cpu']=winreg.QueryValueEx(h,'ProcessorNameString')[0]
    return meta

class Run:
    def __init__(self,opts,browser):
        self.opts=opts
        self.browser=browser
        self.origin=f'http://127.0.0.1:{opts.port}'
        self.out=HERE/opts.run
        self.out.mkdir(exist_ok=True)
        self.file=self.out/'report.json'
        self.report={'begin':datetime.now(timezone.utc).isoformat(),'origin':self.origin,
                     'device':device(browser),'options':vars(opts),'tests':[], 'external':[]}
        self.report['notes']=['Cold contexts, DPR 1, Chrome headless, loopback, no CPU throttle. Touch emulation is not a phone.',
            'Desktop and emulated phone rAF counts are browser callback rates, not GPU presentation rates. Long tasks: >=50 ms.',
            'renderFPS tracks changes to stage.__t3Frames per animation callback; browser-side model redraws, not GPU presentation.',
            'LCP and CLS are page-local provisional readings up to the indicated observation time. Interaction P98 uses entries >=16ms only; null means below threshold or no evidence, not field INP.',
            'Runtime.getHeapUsage + Memory.getDOMCounters are process snapshots; not VRAM usage. GLB timing measures resource fetch only.']
    def write(self):
        self.report['end']=datetime.now(timezone.utc).isoformat()
        self.file.write_text(json.dumps(self.report,ensure_ascii=False,indent=2),encoding='utf-8')
    def save(self,page,name):
        path=self.out/(name+'.png')
        page.screenshot(path=str(path),timeout=12000)
        return path.name
    def goto(self,page,route='/zh/'):
        response=page.goto(self.origin+route,wait_until='domcontentloaded',timeout=30000)
        must(response and response.ok,'navigation failed '+route)
        if route in ('/zh/','/en/','/'):
            page.locator('#openingLaunch').wait_for(state='visible')
        page.evaluate('() => document.fonts.ready.then(()=>true)')
    @contextmanager
    def test(self,name,width=1440,height=900,route='/zh/',touch=None,motion='no-preference',weak=False):
        if touch is None:touch=width<=768
        record={'name':name,'size':[width,height],'touch':touch,'motion':motion,'url':route,'ok':False,'console':[],'errors':[],'network':[]}
        self.report['tests'].append(record)
        ctx=self.browser.new_context(viewport={'width':width,'height':height},is_mobile=touch,has_touch=touch,device_scale_factor=1,reduced_motion=motion,service_workers='block')
        page=ctx.new_page()
        page.set_default_timeout(6000)
        page.set_default_navigation_timeout(16000)
        page.add_init_script(INSTRUMENT)
        page.on('pageerror',lambda e:record['errors'].append(str(e)))
        page.on('console',lambda msg:record['console'].append([msg.type,msg.text[:490]]) if msg.type=='error' or msg.type=='warning' and len(record['console'])<25 else None)
        page.on('response',lambda res:record['network'].append([res.status,shorturl(res.url)]) if res.status>=400 else None)
        page.on('requestfailed',lambda req:record['network'].append([req.failure,shorturl(req.url)]) if req.failure!='net::ERR_ABORTED' else None)
        page.on('request',lambda req:self.report['external'].append([name,req.url.split('?')[0][:150]]) if req.url.startswith('http') and not req.url.startswith(self.origin+'/') else None)
        cdp=ctx.new_cdp_session(page)
        try:
            if weak:
                net={'offline':False,'latency':150,'downloadThroughput':200000,'uploadThroughput':90000}
                cdp.send('Network.enable')
                cdp.send('Network.emulateNetworkConditions',net)
                record['networkConditions']=net
            self.goto(page,route)
            yield page,cdp,record
            record['ok']=not record['errors'] and not record['network'] and not any(e[0]=='error' for e in record['console'])
        except Exception as e:
            record['error']=str(e)[:1000]
            record['trace']=traceback.format_exc()[:1400]
            try: record['failureScreenshot']=self.save(page,name+'-error')
            except Exception: pass
        finally:
            try:
                record['lastState']=page.evaluate(STATE)
                record['lastTiming']=page.evaluate('__qa.timing()')
            except Exception: pass
            ctx.close()
            self.write()
            print('PASS' if record['ok'] else 'FAIL',name,record.get('error','')[:170],flush=True)
    def first(self,w,h,weak=False):
        tag=('weak' if weak else 'first')+'-'+str(w)
        with self.test(tag,w,h,weak=weak) as (page,cdp,rec):
            page.locator('#launchTitle').wait_for(state='visible',timeout=18000)
            rec['headingSeen_ms']=round(page.evaluate('performance.now()'))
            page.wait_for_timeout(6000 if weak else 2200)
            rec['initial']=page.evaluate('__qa.timing()')
            rec['view']=page.evaluate(STATE)
            rec['memory']=memory(cdp)
            rec['still']=self.save(page,tag)
            page.evaluate('window.__qa.start(2500)')
            page.wait_for_function('()=>__qa.done',timeout=12500)
            rec['idleRAF']=frames(page)
            must(not rec['view']['bodyOverflow'] and not rec['view']['launchOverflow'],'horizontal overflow')
            if weak:
                link=page.locator('#openingLaunch a[href="/zh/work/"]:visible').first
                rec['nativeLink']=link.get_attribute('href')
                must(rec['nativeLink']=='/zh/work/','archive link missing')
            else:
                page.mouse.move(.7*w,.48*h)
                page.evaluate('window.__qa.start(3500)')
                start=time.monotonic()
                moves=0
                while time.monotonic()-start<3.5:
                    t=time.monotonic()-start
                    page.mouse.move(w*(.7+.18*math.cos(4*t)),h*(.45+.24*math.sin(4*t)))
                    moves+=1
                page.wait_for_function('()=>__qa.done')
                rec['moves']=moves
                rec['pointerRAF']=frames(page)
    def menu(self):
        with self.test('menu-language',390,844) as (page,cdp,rec):
            menu=page.locator('#openingLaunch .au-menu')
            rec['cycles']=0
            for i in range(6):
                menu.tap()
                page.wait_for_function('()=>document.querySelector(".au-menu").getAttribute("aria-expanded")==="true"')
                page.locator('#auSections').wait_for(state='visible')
                if i==0:rec['opened']=self.save(page,'menu-open')
                if i%2:page.keyboard.press('Escape')
                else:menu.tap()
                page.wait_for_function('()=>document.querySelector(".au-menu").getAttribute("aria-expanded")==="false"')
                must(page.is_visible('#openingLaunch'),'Escape unexpectedly started universe')
                rec['cycles']+=1
            rec['menuTiming']=page.evaluate('__qa.timing()')
            rec['routes']=[]
            for path in ['/en/','/zh/']*2:
                switch=page.locator('#openingLaunch [data-language-switch]:visible').first
                switch.tap()
                page.wait_for_url(self.origin+path,wait_until='domcontentloaded')
                page.locator('#launchTitle').wait_for()
                rec['routes'].append([shorturl(page.url),page.evaluate('document.documentElement.lang')])
    def flight(self):
        with self.test('universe') as (page,cdp,rec):
            rec['sessions']=[]
            for i in range(2):
                if i:self.goto(page,'/zh/')
                if page.locator('#t3-stage').count():
                    from exercise import step
                    step(page,4,600)
                page.locator('#startOpening').click(timeout=10000)
                page.wait_for_function('()=>__qa.flight.some(([name])=>name==="opening-start")',timeout=8000)
                if i==0:
                    page.wait_for_function('()=>__qa.flight.some(([name])=>name==="scene-ready"||name==="scene-failed")',timeout=28000)
                    page.wait_for_timeout(900)
                if page.is_visible('#skipOpening'):page.locator('#skipOpening').click(timeout=7000)
                page.wait_for_function('()=>document.body.dataset.opening==="complete"',timeout=13000)
                entry={'result':page.evaluate('document.body.dataset.openingResult'),'events':page.evaluate('__qa.flight'),'memory':memory(cdp)}
                rec['sessions'].append(entry)
                if i==0:entry['preview']=self.save(page,'voyage')
                must(entry['result'] not in ('graphics-timeout','graphics-fallback'),str(entry['result']))
                self.goto(page,'/zh/work/')
                page.locator('main h1').first.wait_for()
                entry['exit']='direct archive navigation'
    def baseline(self):
        with self.test('before-gallery') as (page,cdp,rec):
            page.locator('[data-scene-step="1"]').click()
            page.wait_for_function('()=>document.querySelector(".au-hero").dataset.scene!=="gate"')
            page.locator('[data-scene-step="-1"]').click()
            page.wait_for_function('()=>document.querySelector(".au-hero").dataset.scene==="gate"')
            page.locator('[data-orbit-mode="orbit"]').click()
            rec['start']=memory(cdp,True)
            rec['verified']=0
            for i in range(100):
                tag=CASES[(i+1)%3]
                page.locator('[data-orbit-project="'+tag+'"]').click()
                page.wait_for_function('id=>document.querySelector("[data-orbit-project="+id+"]").getAttribute("aria-pressed")==="true"',arg=tag)
                rec['verified']+=1
            rec['end']=memory(cdp,True)
            rec['orbit']=self.save(page,'before-orbit')
            rec['galleryTiming']=page.evaluate('__qa.timing()')
            page.locator('[data-orbit-link]').click()
            page.wait_for_url(self.origin+'/zh/work/anyao/')
            page.locator('main h1').first.wait_for()

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--port',type=int,choices=(4391,4392),default=4391)
    parser.add_argument('--run',required=True,type=str)
    parser.add_argument('--suites',default='first,menu,weak')
    parser.add_argument('--soak',type=int,default=60)
    parser.add_argument('--cycles',type=int,default=100)
    opts=parser.parse_args()
    must(re.fullmatch('[a-zA-Z0-9_-]+',opts.run),'invalid report folder')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True)
        run=Run(opts,browser)
        try:
            for suite in opts.suites.split(','):
                if suite=='first':
                    for w,h in [(1440,900),(390,844)]: run.first(w,h)
                elif suite=='menu':run.menu()
                elif suite=='weak':run.first(390,844,True)
                elif suite=='before':run.baseline()
                elif suite=='flight':run.flight()
                else:
                    import exercise
                    getattr(exercise,suite)(run)
        finally:
            run.write()
            browser.close()
    print(run.file)
    bad=[t['name'] for t in run.report['tests'] if not t['ok']]
    print('Failed:',bad)
    return int(bool(bad))

if __name__=='__main__':sys.exit(main())
