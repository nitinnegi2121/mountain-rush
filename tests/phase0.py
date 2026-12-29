"""Phase 0 browser tests. Needs playwright and three@0.128.0.
Usage: THREE_DIR=node_modules/three python tests/phase0.py [other_index.html for a perf baseline]
"""

import os
import sys
import pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
N = pathlib.Path(os.environ.get('THREE_DIR', 'node_modules/three'))
page = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'index.html'


def route(r):
    u = r.request.url

    f = (
        N / 'build/three.min.js'
        if u.endswith('three.min.js')
        else N / 'examples/js/loaders/GLTFLoader.js'
        if 'GLTFLoader' in u
        else page
        if u == 'http://game/'
        else root / u[len('http://game/'):]
        if u.startswith('http://game/')
        else None
    )

    if f is None or not f.is_file():
        return r.abort()

    r.fulfill(
        body=f.read_bytes(),
        content_type=(
            'text/html' if f.suffix == '.html'
            else 'application/javascript' if f.suffix == '.js'
            else 'model/gltf-binary'
        )
    )


PERF = """()=>{
let t=window.T+=1e7;
const calls=[],tris=[];
for(let z=0;z<5;z++){
 reset();
 run.d=z*350+5;
 run.zi=z;
 show('play');
 segs.forEach(s=>window.dress?dress(s,run.d-s.position.z):build(s,z));
 for(let i=0;i<120;i++){
  run.safe=99;
  loop(t+=16);
 }
 ren.render(scene,cam);
 calls.push(ren.info.render.calls);
 tris.push(ren.info.render.triangles);
}
reset();
show('play');
const draw=ren.render;
ren.render=()=>{};
const long=n=>{
 for(let i=0;i<n;i++){
  run.safe=99;
  window.auto&&auto();
  loop(t+=16);
  if(i%200==0)draw.call(ren,scene,cam);
 }
};
long(8000);
const g1=ren.info.memory.geometries;
let t0=performance.now();
long(8000);
const ms=(performance.now()-t0)/8000;
ren.render=draw;
return{
 callsPerZone:calls,
 trisPerZone:tris,
 geometries:[g1,ren.info.memory.geometries],
 msPerUpdate:+ms.toFixed(3)
};
}"""


TESTS = {
    'lanes and police': """()=>[0,1,2].map(l=>{
        go();
        while(P.lane>l)act('l');
        while(P.lane<l)act('r');
        step(90);
        return Math.abs(hero.position.x-LX[l])<.05&&Math.abs(cop.position.x-LX[l])<.05
    })""",

    'police chase': """()=>{
        go();step(300);const gone=!cop.visible;
        obstacle('barrier',1,-8);step(90);const came=cop.visible&&run.chase>0&&state=='play';
        step(700);const left=!cop.visible;
        obstacle('barrier',1,-8);step(90);obstacle('barrier',1,-8);step(200);const caught=run.cause=='caught';
        go();obstacle('barrier',1,-8);step(90);run.boost=0;item('boost',1,-4);step(150);const shaken=!cop.visible;
        return{gone,came,left,caught,shaken}
    }""",

    'rope swing': """()=>{
        go();run.d=800;segs.forEach(s=>dress(s,run.d-s.position.z));
        let top=0,police=false,modes=new Set(),ground=0;
        for(let i=0;i<500&&run.d<940;i++){auto();step(1);top=Math.max(top,P.y);modes.add(run.mode);if(run.d>890&&run.d<930){police=police||cop.visible;if(P.y<.5)ground++}}
        return{top:+top.toFixed(1),coins:run.coins,landed:P.y==0,modes:[...modes],police,groundOverGap:ground}
    }""",

    'collisions': """()=>['train','wagon','rock','fall','barrier','beam','log','snow','gap'].map(t=>{
        go();
        run.chase=5;
        obstacle(t,1,t=='train'?-39:-20);
        step(300);
        return t+':'+run.cause
    })""",

    'pause and restart': """()=>{
        go();
        step(30);
        show('pause');
        const d=run.d;
        step(30);
        const frozen=run.d==d;
        show('play');
        obstacle('rock',1,-5);
        step(200);
        const over=state;
        document.querySelector('[data-a=go]').click();
        return[frozen,over,state,obs.length,run.mode]
    }""",

    'zones': """()=>{
        go();
        const seen=new Set();
        let wrong=0;
        for(let i=0;i<9000;i++){
            run.safe=99;
            auto();
            step(1);
            for(const s of segs){
                seen.add(s.userData.zi);
                if(
                    s.userData.zi!=zoneAt(s.userData.d)||
                    Math.abs(s.userData.d-(run.d-s.position.z))>.01||
                    !s.children.length
                )wrong++;
            }
        }
        return{
            zones:[...seen].sort(),
            wrong,
            cached:Object.keys(chunks).length
        }
    }""",

    'rope timing (keyboard and swipe)': """()=>{
        const key=()=>dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowUp'}));
        const swipe=()=>{const c=ren.domElement,e=(t,y)=>c.dispatchEvent(new PointerEvent(t,{clientX:200,clientY:y,bubbles:true}));
            e('pointerdown',300);e('pointermove',260);e('pointerup',260)};
        const attempt=(c,at,press,lane=1)=>{
            go();run.d=c-70;P.lane=lane;let done=false;
            for(let i=0;i<600&&state=='play'&&run.d<c+30;i++){
                if(!done&&at!==null&&run.d-c>=at){press();done=true}
                step(1)}
            return state=='play'&&run.grabbed};
        const out={};
        for(const c of[910,2670]){
            const r={noJump:attempt(c,null,key),early:attempt(c,-55,key),late:attempt(c,-20.5,key),
                leftLane:attempt(c,-31,key,0),rightLane:attempt(c,-31,key,2),
                keyboard:attempt(c,-31,key),swipe:attempt(c,-31,swipe),
                stripeStart:attempt(c,-35.4,key),stripeEnd:attempt(c,-27,key)};
            const ok=[];for(let at=-60;at<-20;at+=.25)if(attempt(c,at,key))ok.push(at);
            const v=Math.min(38,15+c/90);
            r.pressFrom=ok[0];r.pressTo=ok[ok.length-1];
            r.windowSeconds=+((ok[ok.length-1]-ok[0])/v).toFixed(2);
            r.unbroken=ok.every((x,i)=>!i||x-ok[i-1]<.3);
            out[c]=r}
        return out
    }""",

    'rope miss, shield, boost and restart': """()=>{
        const miss=kind=>{go();run.d=860;if(kind)run[kind]=99;run.safe=99;run.chase=5;
            for(let i=0;i<200&&state=='play';i++)step(1);
            const at=+(run.d-910).toFixed(1),started=state=='dying'&&run.cause=='gorge',police=cop.visible;
            step(40);const depth=+hero.position.y.toFixed(1),camZ=+cam.position.z.toFixed(1);
            step(80);return{at,started,police,depth,camZ,over:state=='over',title:document.querySelector('h1').textContent}};
        const r={plain:miss(),shield:miss('shield'),boost:miss('boost')};
        document.querySelector('[data-a=go]').click();step(5);
        r.restart=state=='play'&&run.cause==''&&hero.position.y==0&&hero.position.z==0&&cam.position.z==10.5&&!run.grabbed;
        return r
    }""",

    'pause during swing': """()=>{
        go();run.d=850;for(let i=0;i<300&&!run.swing;i++){auto();step(1)}
        step(20);show('pause');const d=run.d,y=P.y;step(60);const frozen=run.d==d&&P.y==y;
        show('play');for(let i=0;i<300&&run.d<945;i++)step(1);
        return{frozen,landed:state=='play'&&P.y==0&&!run.swing,score:run.score>100}
    }""",

    'gorge alignment and clear run-up': """()=>{
        go();run.next=0;const spans={},bad=new Set();
        for(let i=0;i<30000&&run.d<6250;i++){
            run.safe=99;auto();step(1);
            for(const s of segs)if(s.userData.mode=='rope'){
                const c=ropeCentre(s.userData.d);(spans[c]=spans[c]||new Set()).add(Math.round(s.userData.d-c))}
            for(const o of obs)if(!o.seen){o.seen=1;const at=run.d-o.g.position.z/o.k,r=at-ropeCentre(at);
                if(r>-101&&r<44)bad.add(Math.round(at))}}
        return{segmentOffsets:Object.fromEntries(Object.entries(spans).map(([c,s])=>[c,[...s].sort((a,b)=>a-b)])),
            obstaclesOnRunUp:bad.size,alive:state=='play'}
    }""",

    'mode transition (dummy swim mode)': """()=>{
        let log=[];
        MODES.swim={
            police:false,
            build:MODES.rail.build,
            row:z=>{},
            enter:()=>log.push('in'),
            exit:()=>log.push('out')
        };
        COURSE=[['rail',200],['swim',100],['rail',1e6]];
        go();
        run.next=30;
        let early=0,hidden=false,jump=0,near=0,x=cop.position.z;
        for(let i=0;i<1900;i++){run.chase=9;
            run.safe=99;
            step(1);
            if(run.mode=='swim'&&cop.position.z>=14)hidden=true;
            if(cop.visible&&x<14)jump=Math.max(jump,Math.abs(cop.position.z-x));
            x=cop.position.z;
            for(const o of obs){
                const at=run.d-o.g.position.z/o.k;
                if(!o.seen){
                    o.seen=1;
                    if(Math.abs(at-200)<24||Math.abs(at-300)<24||(at>224&&at<276))near++;
                }
            }
        }
        const r={
            log,
            mode:run.mode,
            hidden,
            back:cop.visible&&Math.abs(cop.position.z-4.5)<.3,
            maxCopStep:+jump.toFixed(2),
            obstaclesInBufferOrDummy:near
        };
        delete MODES.swim;
        COURSE=[['rail',Infinity]];
        return r
    }"""
}


with sync_playwright() as p:
    b = p.chromium.launch(
        args=[
            '--use-gl=swiftshader',
            '--enable-webgl',
            '--ignore-gpu-blocklist'
        ]
    )

    g = b.new_page(viewport={'width': 900, 'height': 560})
    errs = []

    g.on('pageerror', lambda e: errs.append(str(e)))

    g.add_init_script(
        "window.requestAnimationFrame=()=>0;"
        "let z=7;"
        "Math.random=()=>(z=(z*16807)%2147483647)/2147483647"
    )

    g.route('**/*', route)
    g.goto('http://game/')

    # Diagnostic wait: print browser errors if initialisation fails.
    try:
        g.wait_for_function(
            '!!hiker',
            timeout=60000,
            polling=300
        )
    except Exception:
        print("\nPAGE ERRORS:", errs)
        print("\nPAGE URL:", g.url)
        print("\nTHREE TYPE:", g.evaluate("typeof THREE"))
        print("\nHIKER TYPE:", g.evaluate("typeof hiker"))
        raise

    g.evaluate(
        "()=>{"
        "window.T=1000;"
        "window.step=n=>{"
        "const d=ren.render;"
        "ren.render=()=>{};"
        "for(let i=0;i<n;i++)loop(T+=16);"
        "ren.render=d"
        "};"
        "window.go=()=>{reset();show('play');run.next=1e9};"
        "window.auto=()=>{"
        "if(typeof ropeCentre!='function'||state!='play')return;"
        "const r=run.d-ropeCentre(run.d);"
        "if(r>-33&&r<-28&&P.y<=0){while(P.lane<1)act('r');while(P.lane>1)act('l');act('u')}}"
        "}"
    )

    if len(sys.argv) == 1:
        for n, js in TESTS.items():
            print(n, g.evaluate(js), flush=True)

    print(
        'load-time scenery build ms',
        g.evaluate(
            "()=>window.warmMs?Math.round(window.warmMs):'n/a'"
        )
    )

    print('perf', g.evaluate(PERF))

    print(
        'first-time segment build ms (worst, village)',
        g.evaluate(
            "()=>{"
            "if(!window.dress)return 'n/a';"
            "reset();"
            "let worst=0;"
            "for(let i=0;i<24;i++){"
            "const a=performance.now();"
            "dress(segs[i%12],1060+i);"
            "worst=Math.max(worst,performance.now()-a)"
            "}"
            "return +worst.toFixed(1)"
            "}"
        )
    )

    g.evaluate(
        "()=>{"
        "reset();"
        "run.d=1055;"
        "run.zi=3;"
        "show('play');"
        "segs.forEach(s=>window.dress?dress(s,run.d-s.position.z):build(s,3));"
        "run.safe=99;"
        "loop(window.T+=1e7);"
        "document.getElementById('hud').hidden=true;"
        "ren.render(scene,cam)"
        "}"
    )

    g.screenshot(
        path='/tmp/village_%s.png' % (
            'before' if len(sys.argv) > 1 else 'after'
        )
    )

    print('errors', errs)