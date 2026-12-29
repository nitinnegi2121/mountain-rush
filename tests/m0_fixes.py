"""Tests for the four M0 fixes, using tests/three_stub.js. Usage: python tests/m0_fixes.py [project_dir] [shots_prefix]"""
import sys,pathlib,re
from playwright.sync_api import sync_playwright
here=pathlib.Path(__file__).resolve().parent
root=pathlib.Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parent
shots=sys.argv[2] if len(sys.argv)>2 else None
tally=[0,0]
def check(name,ok):
    tally[0 if ok else 1]+=1
    if not ok:print('FAIL',name)
def route(r):
    u=r.request.url
    if u.endswith('three.min.js'):return r.fulfill(body=(here/'three_stub.js').read_text(),content_type='application/javascript')
    f=root/(u[len('http://game/'):] or 'index.html')
    if not u.startswith('http://game/') or not f.is_file() or f.suffix=='.glb':return r.abort()
    r.fulfill(body=f.read_bytes(),content_type='text/html' if f.suffix=='.html' else 'application/javascript')
def open_page(b,w,h,saved=None):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True);g=c.new_page();g.errs=[];g.on('pageerror',lambda e:g.errs.append(str(e)))
    g.add_init_script("window.requestAnimationFrame=()=>0;"+(f"if(!sessionStorage.s){{localStorage.mr='{saved}';sessionStorage.s=1}}" if saved else ''))
    g.route('**/*',route);g.goto('http://game/');g.evaluate("window.T=1000;window.step=n=>{for(let i=0;i<n;i++)loop(T+=16)};window.go=()=>{reset();show('play');run.next=1e9};0")
    g.wait_for_timeout(600);return g
# scroll only what a finger could scroll, then ask what is really under the option's centre
REACH="""([d,i])=>{const b=document.querySelectorAll('.dd')[d].querySelectorAll('.dd-list button')[i],c=document.querySelector('.card');
 if(/auto|scroll/.test(getComputedStyle(c).overflowY))c.scrollTop+=b.getBoundingClientRect().bottom-c.getBoundingClientRect().bottom+20;
 const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return document.elementFromPoint(x,y)===b&&r.height>=44?[x,y]:null}"""
def menu(b):
    for w,h in[(320,568),(360,640),(390,844),(768,1024),(844,390),(1280,600),(1280,800)]:
      for runner in(0,4):
        g=open_page(b,w,h,'{"v2":1,"runner":%d}'%runner);bad=[]
        for d in range(3):
            top=g.locator('.dd').nth(d).locator(':scope>button')
            if not top.is_visible():continue
            for i in range(g.locator('.dd').nth(d).locator('.dd-list button').count()):
                top.tap();g.wait_for_timeout(300)  # let the open animation finish
                p=g.evaluate(REACH,[d,i])
                if p:g.touchscreen.tap(*p)
                ok=p and g.evaluate("([d,i])=>{const x=document.querySelectorAll('.dd')[d];return !x.classList.contains('open')&&x.previousElementSibling.selectedIndex==i}",[d,i])
                if not ok:bad.append((d,i));g.evaluate("document.querySelectorAll('.dd.open').forEach(x=>x.classList.remove('open'))")
                if d==0:g.evaluate("v=>{const s=document.getElementById('ch');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))}",str(runner))
        check(f'menu {w}x{h} runner {runner}: unreachable {bad}',not bad)
        if shots and runner==4 and (w,h) in[(360,640),(844,390)]:
            g.locator('.dd>button:visible').last.tap();g.wait_for_timeout(600);g.screenshot(path=f'{shots}_{w}x{h}.png')
        check(f'no page errors {g.errs[:1]}',not g.errs);g.context.close()
def beam(b):
    g=open_page(b,900,560)
    hit=lambda y,slide=0:g.evaluate("([y,s])=>{go();obstacle('beam',1,-.2);P.y=y;P.vy=1;P.slide=s;update(.001);return obs[0].hit===true}",[y,slide])
    for y,s,want in[(0,0,True),(0,.7,False),(.8,0,True),(.8,.7,True),(2.02,0,True),(2.25,0,True),(2.35,0,False),(3.2,0,False),(5,0,False)]:
        check(f'beam y={y} slide={s} hit={want}',hit(y,s)==want)
    run=lambda setup,z:g.evaluate("([s,z])=>{go();obstacle('wagon',1,-2);P.y=3.2;run.ride=obs[0];run.onRoof=true;step(2);eval(s);obstacle('beam',run.beamLane,z);const o=obs[obs.length-1];let y=null;for(let i=0;i<60;i++){step(1);if(o.hit)return{hit:true,y:P.y}}return{hit:false}}",[setup,z])
    check('beam passed while on roof',not run("run.beamLane=1",-1.5)['hit'])
    check('beam passed just after jumping off roof',not run("run.beamLane=1;act('u')",-3)['hit'])
    for lane,key in((0,'l'),(2,'r')):
        check(f'lane change {key} off roof, beam while still high',not run(f"run.beamLane={lane};act('{key}')",-1.6)['hit'])
        r=run(f"run.beamLane={lane};act('{key}')",-6)
        check(f'lane change {key} off roof, beam after dropping into it {r}',r['hit'] and r['y']<2.3)
    check(f'no page errors {g.errs[:1]}',not g.errs);g.context.close()
def jacket(b):
    g=open_page(b,900,700,'{"v2":1,"runner":4,"outfit":2,"wallet":7}')
    g.evaluate("step(3)")
    snap="()=>{const a=[];scene.traverse(o=>o.material&&o.material!==trekJacket&&a.push(o.material.color.h));return a.join()}"
    base=g.evaluate(snap)
    for i,c in[(1,0x1f8a4c),(2,0xd9661a),(3,0x2f6fbf),(0,0x3f5232)]:
        g.locator('.dd>button:visible').last.tap();g.locator('.dd.open .dd-list button').nth(i).tap();g.evaluate("step(1)")
        n=g.evaluate("()=>{let n=0;trek.root.traverse(o=>n+=o.material===trekJacket);return n}")
        check(f'jacket option {i}',g.evaluate("trekJacket.color.h")==c and n==6)
        check(f'jacket option {i} leaves other materials',g.evaluate(snap)==base)
    g.evaluate("save.trek=3;store()");g.reload();g.evaluate("window.T=1000;loop(T)")
    check('jacket restored after reload',g.evaluate("trekJacket.color.h==0x2f6fbf&&document.getElementById('tj').value=='3'&&save.outfit==2"))
    g.context.close()
def coins(b):
    for saved,start in(('{"best":500,"wallet":40,"outfit":1,"sound":false}',40),('{"best":500}',0),(None,0)):
        g=open_page(b,900,700,saved);best=g.evaluate("save.best")
        click=lambda a:g.evaluate("a=>{const x=document.querySelector(`[data-a=${a}]`);x&&x.click()}",a)
        wallet=lambda:g.evaluate("JSON.parse(localStorage.mr||'{}').wallet||0")
        click('go');g.evaluate("run.coins=12");g.evaluate("show('pause')");click('resume');g.evaluate("show('pause')");click('menu');click('menu')
        check(f'quit banks once {saved}',wallet()==start+12 and g.evaluate("save.best")==best)
        click('set');click('menu');click('go');check('restart adds nothing',wallet()==start+12 and g.evaluate("run.coins")==0)
        g.evaluate("run.coins=5;over()");g.evaluate("settle()");click('menu');click('go')
        check('game over then menu banks once',wallet()==start+17)
        g.reload();check('survives reload',g.evaluate("save.wallet")==start+17);g.context.close()
with sync_playwright() as p:
    b=p.chromium.launch()
    for t in(menu,beam,jacket,coins):
        try:t(b)
        except Exception as e:check(f'{t.__name__} could not run: {str(e)[:90]}',False)
print('passed',tally[0],'failed',tally[1])