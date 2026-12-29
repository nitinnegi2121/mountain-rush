"""M1 climbing tests (stand-in Three.js). Usage: python tests/m1_climb.py [project_dir]"""
import sys,pathlib
here=pathlib.Path(__file__).resolve().parent
ns={'__file__':str(here/'m0_fixes.py')};exec((here/'m0_fixes.py').read_text().split("with sync_playwright() as p:\n    b=p")[0],ns)
if len(sys.argv)>1:ns['root']=pathlib.Path(sys.argv[1]).resolve()
check,tally=ns['check'],ns['tally']
# trace one approach: press at `gap` metres, then record height and distance to the roof every frame
TRACE="""([type,gap,dist,extra])=>{go();run.d=dist;const k=type=='train'?1.3:1,len=type=='train'?6.6:3.2;
 obstacle(type,1,-(gap+len));const o=obs[0];act('u');const t=[];
 for(let i=0;i<150&&state=='play';i++){if(extra&&i==extra[0])act(extra[1]);step(1);t.push([P.y,-zMax(o),o.hit?1:0,run.floor])}
 return{t,state,cause:run.cause,y:P.y,v:Math.min(38,15+dist/90)*k}}"""
def main(b):
    g=ns['open_page'](b,900,560)
    trace=lambda *a:g.evaluate(TRACE,[a[0],a[1],a[2] if len(a)>2 else 0,a[3] if len(a)>3 else None])
    for type in('wagon','train'):
        for dist in(0,2100):
            v=trace(type,5,dist)['v']
            for s in(.58,.45,.3,.15):
                r=trace(type,v*s,dist);t=r['t'];tag=f'{type} d={dist} press {s}s'
                check(f'{tag}: survives and lands',r['state']=='play' and any(f[3]==3.2 for f in t) and r['y']==0)
                early=[f[0] for f in t if f[1]>v*.25]
                check(f'{tag}: not at roof height early ({max(early or [0]):.2f})',max(early or [0])<2.8)
                rise=max(b_[0]-a[0] for a,b_ in zip(t,t[1:]))
                check(f'{tag}: no teleport (max rise {rise:.2f})',rise<=.33)
    on="obstacle('wagon',1,-2);P.y=3.2;run.ride=obs[0];run.onRoof=true;step(2);"
    js=lambda body:g.evaluate("()=>{go();"+body+"}")
    check('roof jump lands on roof',js(on+"obs[0].g.position.z=2;act('u');let top=0;for(let i=0;i<8;i++){step(1);top=Math.max(top,P.y);obs[0].g.position.z=0}for(let i=0;i<60;i++){obs[0].g.position.z=0;step(1)}return top>4&&P.y==3.2&&run.floor==3.2"))
    check('roof slide stays on roof',js(on+"act('d');let low=9;for(let i=0;i<20;i++){obs[0].g.position.z=0;step(1);low=Math.min(low,P.y)}return low==3.2"))
    check('end of roof: smooth fall',js(on+"let p=P.y,worst=0;for(let i=0;i<80;i++){step(1);worst=Math.max(worst,p-P.y);p=P.y}return P.y==0&&worst<.5&&state=='play'"))
    check('hop to wagon in next lane',js("obstacle('wagon',0,-2);"+on+"act('l');for(let i=0;i<6;i++)step(1);return run.floor==3.2&&P.y==3.2&&state=='play'"))
    check('jump to the next wagon',js(on+"obstacle('wagon',1,-15);for(let i=0;i<8;i++)step(1);act('u');const n=obs[1];let got=false;for(let i=0;i<90;i++){step(1);got=got||(run.ride===n&&run.floor==3.2)}return got&&state=='play'&&!n.hit"))
    check('next wagon is not ridden before it arrives',js(on+"obstacle('wagon',1,-15);act('u');for(let i=0;i<6;i++){step(1);if(run.ride===obs[1]&&zMax(obs[1])<-.6)return false}return true"))
    r=trace('wagon',8.5,0,[1,'l']);check('lane change before take-off cancels',r['state']=='play' and max(f[0] for f in r['t'])==0)
    r=trace('wagon',8.5,0,[1,'d']);check('slide before take-off cancels',max(f[0] for f in r['t'])==0)
    r=trace('wagon',6,0,[6,'l']);check('lane change mid-climb drops safely',r['state']=='play' and r['y']==0)
    check('second press while climbing is ignored',js("obstacle('wagon',1,-11.5);act('u');const o=run.ride;act('u');step(3);act('u');return run.ride===o&&P.vy<=0"))
    check('press out of range is a normal jump',js("obstacle('wagon',1,-30);act('u');return!run.ride&&P.vy==11"))
    check('climbing calls off the chase',js("run.chase=8;obstacle('wagon',1,-10);act('u');step(60);return run.chase<=0&&state=='play'"))
    check('roof coins collected',js(on+"item('coin',1,-4);items[0].m.position.y=4.2;for(let i=0;i<30;i++)step(1);return run.coins==1"))
    for type in('barrier','log','gap'):
        check(f'{type} in front of a wagon is cleared',js(f"obstacle('{type}',1,-1.5);obstacle('wagon',1,-11.8);act('u');step(150);return state=='play'&&!obs.some(o=>o.hit)"))
    check('boost on approach',js("run.boost=5;obstacle('wagon',1,-14);act('u');step(150);return state=='play'&&P.y==0"))
    check('pause holds the climb',js("obstacle('wagon',1,-9);act('u');step(10);show('pause');const y=P.y;step(30);const same=y==P.y;show('play');step(120);return same&&state=='play'"))
    check(f'no page errors {g.errs[:1]}',not g.errs)
with ns['sync_playwright']() as p:
    b=p.chromium.launch()
    try:main(b)
    except Exception as e:check(f'could not run: {str(e)[:150]}',False)
print('passed',tally[0],'failed',tally[1])