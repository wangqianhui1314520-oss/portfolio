"""Additional TEM 3 QA suites. Call via probe.py --suites visual,stress,..."""
import json, math, os, subprocess, time
from probe import SIZES, CASES, STATE, dist, frames, memory, must, shorturl, ROOT

def read(page):
    return page.evaluate(STATE)

def clock():
    return round(time.monotonic()*1000)

def wait_scene(page,number,timeout=4500):
    page.wait_for_function('x=>Number(document.querySelector("#t3-stage")?.dataset.scene)===x',arg=number,timeout=timeout)

def step(page,number,settle=240):
    page.evaluate("""n=>{
       const l=document.querySelector('#openingLaunch'),t=document.querySelector('#t3-track'),s=document.querySelector('#t3-stage');
       const y=(t.offsetHeight-s.offsetHeight)/4*n;
       l.scrollTo({top:y,behavior:'instant'});
    }""",number)
    wait_scene(page,number)
    if settle:page.wait_for_timeout(settle)

def phase(page,number,timeout=6000):
    page.locator(f'[data-t3-go="{number}"]').first.click(timeout=timeout)
    wait_scene(page,number,timeout)

def bounds(page):
    return page.evaluate("""() => {
      const s=+document.querySelector('#t3-stage').dataset.scene;
      const extra=s===0?'#launchTitle,.t3-role,.t3-intro .t3-cta,.t3-intro a,#t3-core':s===4?'.t3-lab h2,.t3-lab .t3-cta,.t3-lab #startOpening':('[data-t3-item="'+s+'"]');
      const cuts=[],covered=[];
      for (const el of document.querySelectorAll('.t3-controls button,.t3-controls select,'+extra)){
        if(!el.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue;
        const b=el.getBoundingClientRect(),id=el.id||el.className||el.dataset.t3Item||el.tagName;
        const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
        if (b.left< -2||b.right>innerWidth+2||b.top< -2||b.bottom>innerHeight+2)
          cuts.push([id,...[b.x,b.y,b.width,b.height].map(Math.round)]);
        if(el.matches('a,button,select')&&!el.disabled&&(!hit||!el.contains(hit)))
          covered.push([id,hit?.tagName,hit?.className]);
      }
      return {cuts,covered};
    }""")

def visual(run):
    for w,h in SIZES:
        tag=f'visual-{w}x{h}'
        with run.test(tag,w,h) as (page,cdp,r):
            page.wait_for_timeout(1450)
            r['frames']=[]
            for n in [0,1,2,3,4]:
                if n:step(page,n,550 if n in (1,4) else 285)
                snap=read(page);snap.update(bounds(page))
                if n in (0,1,4) or w in (1440,390,320):
                    snap['screen']=run.save(page,tag+'-'+str(n))
                r['frames'].append(snap)
            page.locator('.t3-creator').scroll_into_view_if_needed()
            r['creator']=page.locator('.t3-creator').bounding_box()
            if w in (320,390,1440):r['creatorShot']=run.save(page,tag+'-creator')
            page.locator('.t3-creator [data-t3-go="0"]').click()
            wait_scene(page,0)
            must(all(not s['cuts'] and not s['covered'] and not s['bodyOverflow'] and not s['launchOverflow'] and not s['missing'] for s in r['frames']),'clipped, obscured, missing or overflowing; see frames')

def pages(run):
    """Every localized project/article plus primary archive, about, and poetry."""
    for locale in ('zh','en'):
        files=sorted((ROOT/'docs'/locale).glob('**/index.html'))
        routes=['/'+f.parent.relative_to(ROOT/'docs').as_posix()+'/' for f in files]
        for touch in [False,True]:
            sizes=[(w,h) for w,h in SIZES if (w<=768)==touch]
            with run.test('pages-'+locale+'-'+('phone' if touch else 'desktop'),*sizes[0],route=routes[0]) as (page,cdp,r):
                r['scans']=[];r['issues']=[]
                for index,route in enumerate(routes):
                    if index:run.goto(page,route)
                    for w,h in sizes:
                        page.set_viewport_size({'width':w,'height':h})
                        page.wait_for_timeout(65)
                        status=page.evaluate("""() => {
                          const title=document.querySelector('#launchTitle,main h1,h1');
                          return [Math.max(0,document.documentElement.scrollWidth-innerWidth),
                            Math.max(0,(document.querySelector('#openingLaunch')?.scrollWidth||0)-innerWidth),title?.innerText.trim().slice(0,45),
                            [...document.images].filter(i=>i.src&&i.complete&&!i.naturalWidth).length];
                        }""")
                        r['scans'].append([route,w,h,*status])
                        problem=status[0]>1 or status[1]>1 or not status[2] or status[3]
                        if problem:r['issues'].append(r['scans'][-1])
                        if (problem and len(r['issues'])<10) or (w in (390,1440) and route in (f'/{locale}/', f'/{locale}/about/', f'/{locale}/work/', *[f'/{locale}/work/{q}/' for q in CASES])):
                            page.wait_for_timeout(300)
                            run.save(page,'page-'+route.strip('/').replace('/','-')+'-'+str(w))
                    run.write()
                must(not r['issues'],'route/size/title/overflow problems; see issues')

def stress(run):
    with run.test('stress') as (p,cdp,r):
        p.locator('#t3-core').click()
        wait_scene(p,1)
        p.wait_for_timeout(850)
        r['pre']=memory(cdp,True)
        r['verified']=0
        r['snapshots']=[]
        timings=[]
        p.evaluate('window.__qa.start(8000)')
        for i in range(run.opts.cycles):
            dest=(i+1)%3+1
            t=clock();phase(p,dest)
            timings.append(clock()-t)
            r['verified']+=1
            if r['verified']%20==0:
                r['snapshots'].append([r['verified'],read(p),memory(cdp,False)])
                run.write()
        r['switch_ms']=dist(timings)
        r['raf']=frames(p)
        p.wait_for_timeout(900)
        r['post']=memory(cdp,True)
        r['categoryTiming']=p.evaluate('__qa.timing()')
        step(p,2)
        xy=p.locator('[data-t3-item="2"]').bounding_box()
        p.mouse.move(xy['x']+xy['width']/2,xy['y']+xy['height']/2)
        p.evaluate('window.__qa.start(4000)')
        start=time.monotonic();r['wheels']=0
        while time.monotonic()-start<4:
            p.mouse.wheel(0,760 if r['wheels']%6<3 else -760)
            p.wait_for_timeout(32)
            r['wheels']+=1
        p.wait_for_function('()=>__qa.done')
        r['wheelRAF']=frames(p)
        r['wheelEnd']=read(p)
        step(p,2)
        r['spammed']=0
        for j in range(16):
            b=p.locator('[data-t3-step="'+('1' if j%2==0 else '-1')+'"]').bounding_box()
            p.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2)
            p.wait_for_timeout(36)
            r['spammed']+=1
        p.wait_for_timeout(600)
        r['reversalEnd']=read(p)
        step(p,1)
        for width,height in SIZES+list(reversed(SIZES)):
            p.set_viewport_size({'width':width,'height':height})
            p.wait_for_timeout(45)
        p.set_viewport_size({'width':1440,'height':900})
        p.wait_for_timeout(400)
        r['resizes']=len(SIZES)*2+1
        r['resizeEnd']=read(p)
        step(p,2)
        p.locator('[data-t3-step="1"]').click()
        wait_scene(p,3)
        p.locator('[data-t3-step="-1"]').click()
        wait_scene(p,2)
        must(p.evaluate('__qa.maxVideos')<=1,'simultaneous videos')

def touch(run):
    with run.test('touch',390,844) as (p,cdp,r):
        p.wait_for_timeout(800)
        r['moves']=[]
        for d in (1,1,1,1,-1,-1,-1,-1):
            x=166;y=685 if d>0 else 146
            def send(kind,points):
                cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
            pre=read(p)['top']
            send('touchStart',[{'x':x,'y':y}])
            for i in range(1,19):
                send('touchMove',[{'x':x,'y':y-d*i*26}])
                p.wait_for_timeout(17)
            p.wait_for_timeout(95);send('touchEnd',[])
            p.wait_for_timeout(230)
            state=read(p);r['moves'].append([d,pre,state['top'],state['stage']['scene']])
        must(max(z[2] for z in r['moves'])>900 and r['moves'][-1][2]<200,'touch scroll blocked or reversed')
        step(p,0)
        p.locator('[data-t3-enter]').tap()
        wait_scene(p,1)
        p.locator('[data-t3-step="1"]').tap()
        wait_scene(p,2)
        p.wait_for_timeout(600)
        p.locator('[data-t3-item="2"]').tap()
        p.wait_for_url(run.origin+'/zh/work/anyao/')
        p.go_back(wait_until='domcontentloaded')
        wait_scene(p,2)
        r['restored']=read(p)

def routes(run):
    for lang in ('zh','en'):
        with run.test('routes-'+lang,route='/'+lang+'/') as (p,cdp,r):
            r['visits']=[]
            for num,tag in enumerate(CASES,1):
                step(p,num,600)
                item=p.locator(f'[data-t3-item="{num}"]')
                expected=f'/{lang}/work/{tag}/'
                must(item.evaluate('e=>new URL(e.href).pathname')==expected,'native link mismatch')
                item.hover()
                p.wait_for_timeout(475)
                before=read(p)
                item.click()
                p.wait_for_url(run.origin+expected,wait_until='domcontentloaded')
                p.locator('main h1').first.wait_for()
                p.wait_for_timeout(350)
                event={'target':shorturl(p.url),'title':p.locator('main h1').first.inner_text(),'before':before['top']}
                r['visits'].append(event)
                p.go_back(wait_until='domcontentloaded')
                wait_scene(p,num)
                p.wait_for_timeout(300)
                event['after']=read(p)['top']
                event['focused']=p.evaluate("document.activeElement?.dataset.t3Item||null")
                must(abs(event['after']-event['before'])<10,'incorrect return position')

def access(run):
    with run.test('reduced',motion='reduce') as (p,cdp,r):
        p.wait_for_timeout(1400)
        r['first']=read(p)
        p.locator('[data-t3-enter]').focus()
        p.keyboard.press('Enter')
        wait_scene(p,1)
        p.locator('[data-t3-step="1"]').focus()
        p.keyboard.press('Space')
        wait_scene(p,2)
        p.locator('[data-t3-item="2"]').focus()
        p.keyboard.press('Enter')
        p.wait_for_url(run.origin+'/zh/work/anyao/')
    with run.test('quality') as (p,cdp,r):
        r['profiles']=[]
        for quality in ['medium','high','ultra','lite','auto']:
            p.locator('#t3-quality').select_option(quality)
            p.wait_for_timeout(1150)
            state=read(p)
            r['profiles'].append([quality,state['stage'],state['canvas']])
            if quality=='lite':
                must(state['stage']['quality']=='lite','Lite choice ignored')
                step(p,1)
                r['poster']=run.save(p,'quality-lite')
                step(p,0)
        r['memory']=memory(cdp,True)
    with run.test('context') as (p,cdp,r):
        p.wait_for_function('()=>document.querySelector("#t3-stage canvas")',timeout=10000)
        p.wait_for_timeout(1100)
        r['pre']=read(p)
        r['forced']=p.evaluate("""()=>{
          for(const el of document.querySelectorAll('#t3-stage canvas')){
            const gl=el.getContext('webgl2')||el.getContext('webgl');
            const f=gl?.getExtension('WEBGL_lose_context');
            if(f){f.loseContext();setTimeout(()=>{try{f.restoreContext()}catch{}},800);return true}
          }return false
        }""")
        must(r['forced'],'lose_context unavailable')
        p.wait_for_timeout(2150)
        r['post']=read(p)
        r['events']=p.evaluate('__qa.gl')
        step(p,1)
        r['gallery']=run.save(p,'after-context')
        if r['post']['stage']['quality']=='lite':
            p.locator('#t3-quality').select_option('medium')
            p.wait_for_function('()=>document.querySelector("#t3-stage canvas")',timeout=8000)
            p.wait_for_timeout(900)
            r['manual_recovery']=read(p)
        p.locator('[data-t3-item="1"]').click()
        p.wait_for_url(run.origin+'/zh/work/yuanmo/')

def toggles(run):
    with run.test('classic-toggle') as (p,cdp,r):
        r['cycles']=0
        for i in range(3):
            p.locator('#t3-mode').click()
            p.locator('#t3-classic .au-hero').wait_for(state='visible')
            p.locator('[data-scene-step="1"]').click()
            p.wait_for_function('()=>document.querySelector(".au-hero").dataset.scene!=="gate"')
            p.locator('[data-scene-step="-1"]').click()
            p.wait_for_function('()=>document.querySelector(".au-hero").dataset.scene==="gate"')
            p.locator('#t3-mode').click()
            p.locator('#t3-home').wait_for(state='visible')
            wait_scene(p,0)
            must(p.is_visible('#launchTitle'),'classic mode not reversible')
            r['cycles']+=1
        sound=p.locator('[data-ambient]').first
        if sound.is_visible():
            sound.click()
            p.wait_for_timeout(270)
            r['sound']=sound.get_attribute('aria-pressed')
            sound.click()
            r['mute']=sound.get_attribute('aria-pressed')
        step(p,2)
        p.mouse.move(920,440)
        p.mouse.down()
        p.mouse.move(539,446,steps=14)
        p.mouse.up()
        wait_scene(p,3)
        p.mouse.move(520,460)
        p.mouse.down()
        p.mouse.move(905,458,steps=14)
        p.mouse.up()
        wait_scene(p,2)
        p.wait_for_timeout(560)
        r['drag']=read(p)
        point=p.evaluate("""()=>{
          for(let i=innerWidth-4;i>innerWidth*.66;i-=12){
            for(let j=innerHeight*.35;j<innerHeight*.75;j+=22){
              if(document.elementFromPoint(i,j)?.closest('[data-t3-item="3"]'))return [i,j];
            }
          }return null;
        }""")
        must(point,'adjacent card inaccessible')
        p.mouse.click(*point)
        wait_scene(p,3)
        p.wait_for_timeout(660)
        r['side']=read(p)

def exhibits(run):
    for project in (*CASES,'observatory'):
        path=f'/zh/work/{project}/' if project in CASES else '/zh/'
        with run.test('exhibit-'+project,route=path) as (p,cdp,r):
            if project=='observatory':step(p,4,650)
            trigger=p.locator(f'[data-exhibit="{project}"]').first
            r['cycles']=0
            for i in range(2):
                trigger.click()
                p.locator('dialog.tem3-model[open] .ex-canvas canvas').wait_for(state='visible',timeout=12000)
                buttons=p.locator('.ex-controls button')
                buttons.nth(0).click();buttons.nth(1).click()
                p.wait_for_timeout(565)
                if not i:r['model']=run.save(p,'exhibit-'+project)
                buttons.nth(2).click()
                if i:p.keyboard.press('Escape')
                else:p.locator('.ex-close').click()
                p.locator('dialog.tem3-model').wait_for(state='detached')
                r['cycles']+=1
                must(p.evaluate('!document.querySelector("#openingLaunch")||!document.querySelector("#openingLaunch").hidden'),'dialog Escape launched universe')
            if project=='observatory':
                p.locator('[data-t3-step="-1"]').click();wait_scene(p,3)

def win_vram(browser):
    if os.name!='nt':return None
    session=browser.new_browser_cdp_session()
    try:pids=[int(p['id']) for p in session.send('SystemInfo.getProcessInfo')['processInfo'] if p['type'].lower()=='gpu']
    finally:session.detach()
    if not pids:return None
    args='|'.join(str(i) for i in pids)
    command=f"""Get-CimInstance -ClassName Win32_PerfFormattedData_GPUPerformanceCounters_GPUProcessMemory |Where-Object {{$_.Name -match '^pid_({args})_'}}|Select-Object Name,DedicatedUsage,SharedUsage,TotalCommitted|ConvertTo-Json -Compress"""
    try:
        child=subprocess.Popen(['powershell.exe','-NoProfile','-NonInteractive','-Command',command],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,creationflags=subprocess.CREATE_NO_WINDOW)
        return child
    except OSError:return None

def soak(run):
    with run.test('soak') as (p,cdp,r):
        for n in [1,2,3,4,0]:step(p,n,475)
        p.wait_for_timeout(1000)
        r['memory_note']='Forced GC snapshots. GPU process dedicated/shared bytes from Windows GPUProcessMemory, async; includes Chrome compositor, not isolated WebGL allocations.'
        r['observations']=[]
        p.evaluate('ms=>__qa.start(ms)',run.opts.soak*1000)
        t0=time.monotonic();steps=[0,1,2,3,4,3,2,1];index=0;queries=[]
        deadline=t0
        while True:
            elapsed=time.monotonic()-t0
            if time.monotonic()>=deadline or elapsed>=run.opts.soak:
                snap={'elapsed_s':round(elapsed,2),'memory':memory(cdp,True),'state':read(p)}
                r['observations'].append(snap)
                if len(r['observations'])==1 or elapsed>=run.opts.soak or len(r['observations'])==4:
                    queries.append((win_vram(run.browser),snap))
                run.write();deadline+=max(5,run.opts.soak/6)
            if elapsed>=run.opts.soak:break
            index+=1
            step(p,steps[index%8],560)
        r['steps']=index
        r['raf']=frames(p)
        for child,snap in queries:
            if not child:continue
            try:
                data=child.communicate(timeout=20)[0]
                if data:snap['gpu']=json.loads(data.decode('utf-8-sig'))
            except Exception as e:snap['gpuError']=str(e)
        must(p.evaluate('__qa.maxVideos')<=1,'concurrent playback')

def degraded(run):
    with run.test('bad-mesh') as (p,cdp,r):
        # Isolate malformed 3D payload without creating an HTTP error.
        p.route('**/models/tem3/core*.glb*',lambda route:route.fulfill(status=200,body=b'not a mesh',content_type='model/gltf-binary'))
        p.reload(wait_until='domcontentloaded')
        p.wait_for_function('()=>document.querySelector("#t3-stage").dataset.missing==="core"',timeout=8000)
        p.wait_for_timeout(450)
        r['poster']=p.locator('[data-poster="core"]').evaluate('e=>[e.naturalWidth,getComputedStyle(e).opacity]')
        must(r['poster'][0]>0 and float(r['poster'][1])>.5,'poster unloaded or hidden')
        r['still']=run.save(p,'bad-mesh')
        p.locator('[data-t3-enter]').click()
        wait_scene(p,1)
        step(p,2)
        p.locator('[data-t3-item="2"]').click()
        p.wait_for_url(run.origin+'/zh/work/anyao/')
    with run.test('no-webgl',390,844) as (p,cdp,r):
        p.add_init_script("""(()=>{
          const get=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(kind,...args){
            return kind.startsWith('webgl')?null:get.call(this,kind,...args);
          }
        })()""")
        p.reload(wait_until='domcontentloaded')
        p.wait_for_timeout(1550)
        r['poster']=read(p)
        must(r['poster']['stage']['quality']=='lite','graphics unavailable but not Lite')
        p.locator('[data-t3-enter]').tap()
        wait_scene(p,1)
        step(p,3)
        p.locator('[data-t3-item="3"]').tap()
        p.wait_for_url(run.origin+'/zh/work/dafeiyu/')
    with run.test('visibility') as (p,cdp,r):
        p.wait_for_timeout(1100)
        def frames_drawn():return p.evaluate('document.querySelector("#t3-stage").__t3Frames')
        r['active']=frames_drawn()
        p.evaluate('()=>{const el=document.querySelector("#openingLaunch");el.scrollTop=el.scrollHeight}')
        p.wait_for_timeout(600)
        r['offscreen']=frames_drawn()
        p.wait_for_timeout(1200)
        r['still']=frames_drawn()
        step(p,0,700)
        r['resumed']=frames_drawn()
        must(r['still']==r['offscreen'] and r['resumed']>r['still'],'not suspending or not resuming')

def endurance(run):
    """Longer soak without an ever-growing per-frame timing array."""
    with run.test('endurance') as (p,cdp,r):
        r['observations']=[]
        r['notes']='Fixed eight-stop scroll cycle; samples only at the same state after a forced GC. No rAF timing arrays collected.'
        r['steps']=0
        started=time.monotonic()
        due=0
        while True:
            for i in [1,2,3,4,3,2,1,0]:
                step(p,i,530)
                r['steps']+=1
            elapsed=time.monotonic()-started
            if elapsed>=due or elapsed>=run.opts.soak:
                r['observations'].append({'s':round(elapsed,2),'memory':memory(cdp,True),'stage':read(p)['stage']})
                run.write();due+=30
            if elapsed>=run.opts.soak:break
        must(p.evaluate('__qa.maxVideos')<=1,'concurrent playback')
