"""Green Valley checks: zone transitions, recycling, budgets and memory.
Usage: THREE_DIR=node_modules/three python tests/m2_valley.py
"""
import os, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
N = pathlib.Path(os.environ.get('THREE_DIR', 'node_modules/three'))

def route(r):
    u = r.request.url
    f = (N/'build/three.min.js' if u.endswith('three.min.js') else N/'examples/js/loaders/GLTFLoader.js' if 'GLTFLoader' in u
         else root/'index.html' if u == 'http://game/' else root/u[len('http://game/'):] if u.startswith('http://game/') else None)
    if f is None or not f.is_file(): return r.abort()
    r.fulfill(body=f.read_bytes(), content_type={'.html': 'text/html', '.js': 'application/javascript'}.get(f.suffix, 'model/gltf-binary'))

# two full loops: every boundary twice, segments always dressed and contiguous
RUN = """()=>{let T=1000;reset();show('play');run.next=1e9;const draw=ren.render;
 const calls=[],tris=[],zones=[],geo=[];let gaps=0,wrong=0,k=0,last=-1,prev=-1,pop=0;
 while(run.d<3900){run.safe=99;ren.render=++k%12?()=>{}:draw;const t=(T+=16);loop(t);ren.render=draw;
  if(MODES[run.mode]===MODES.rope&&!run.swing&&run.d%1750>800){run.grabbed=true}
  if(state!='play'){state='play';run.cause=''}
  const z=segs.map(s=>s.position.z).sort((a,b)=>a-b);for(let i=1;i<z.length;i++)if(Math.abs(z[i]-z[i-1]-20)>.01)gaps++;
  for(const s of segs)if(!s.children.length||s.userData.zi!=zoneAt(s.userData.d))wrong++;
  if(run.zi!=last){zones.push(run.zi);last=run.zi}
  const y=peaks[0].position.y;if(prev>-1e8&&k>1)pop=Math.max(pop,Math.abs(y-prev));prev=y;
  if(!(k%12)&&run.zi==0&&run.d%1750>60&&run.d%1750<290){calls.push(ren.info.render.calls);tris.push(ren.info.render.triangles)}
  if(!(k%600))geo.push(ren.info.memory.geometries)}
 const avg=a=>Math.round(a.reduce((x,y)=>x+y)/a.length);
 return{chunks:Object.keys(chunks).length,zones,gaps,wrong,biggestMountainStep:+pop.toFixed(1),valleyCalls:{avg:avg(calls),max:Math.max(...calls)},
  valleyTriangles:{avg:avg(tris),max:Math.max(...tris)},geometries:geo.slice(-4),loadMs:Math.round(warmMs)}}"""

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    errs = []
    for name, w, h in [('desktop', 900, 560), ('portrait', 390, 844)]:
        g = b.new_page(viewport={'width': w, 'height': h})
        g.on('pageerror', lambda e: errs.append(str(e)))
        g.add_init_script("window.requestAnimationFrame=()=>0")
        g.route('**/*', route)
        g.goto('http://game/', timeout=120000)
        g.wait_for_function('!!hiker', timeout=60000, polling=300)
        r = g.evaluate(RUN)
        print(name, r, flush=True)
        assert len(r['zones']) >= 11 and r['zones'] == [i % 5 for i in range(len(r['zones']))], 'zone order'
        assert r['gaps'] == 0 and r['wrong'] == 0, 'segment recycling'
        assert r['valleyCalls']['max'] <= 300, 'draw call budget'
        assert r['valleyTriangles']['max'] < 100000, 'triangle budget'
        g.close()
    assert not errs, errs
    print('Green Valley checks passed')