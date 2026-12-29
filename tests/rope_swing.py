"""Adds a rope swing over a gorge in Cliff Railway. Run once from the project folder."""
import pathlib, re, shutil, sys

ROPE_JS = r"""// Rope swing over a gorge. The gorge runs from GORGE-20 to GORGE+20 metres in every 1750 m loop.
const LOOP=1750,GORGE=870;
COURSE=[['rail',GORGE-20],['rope',40],['rail',LOOP-GORGE-20]];
MODES.rope={police:false,row(){},act(){},build(s){
 for(const d of[-1,1])for(let i=0;i<4;i++)rock(s,pick([0x6b5b4d,0x584a40,0x7a6a58]),5+R()*4,8+R()*8,5+R()*3,d*(14+R()*4),-7,i*5-8)}};
const ropeCentre=d=>Math.max(0,Math.round((d-GORGE)/LOOP))*LOOP+GORGE;
let gorge,rope,bar;
const ropeA=new THREE.Vector3(),ropeB=new THREE.Vector3(),ropeUp=new THREE.Vector3(0,1,0);
function ropeBuild(){
 gorge=new THREE.Group();
 for(const e of[-1,1]){ // cliff faces under both ends of the track, and warning posts
  M('box',0x584a40,11,14,1.5,0,-7.8,e*20.8,gorge);
  for(let i=0;i<7;i++)rock(gorge,pick([0x6b5b4d,0x584a40,0x7a6a58]),3+R()*2,3+R()*5,2,(i-3)*1.9,-4-R()*7,e*19.6);
  for(const x of[-4.3,4.3]){M('box',0xd9362f,.3,1.6,.3,x,.8,e*20.6,gorge);M('box',0xffc83d,.45,.3,.45,x,1.7,e*20.6,gorge)}}
 for(const x of[-5.6,5.6])M('box',0x5a3d28,.6,30.5,.6,x,-2.75,0,gorge).castShadow=false;
 M('box',0x5a3d28,11.8,.6,.6,0,12.4,0,gorge).castShadow=false;
 scene.add(gorge);
 rope=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1,6),new THREE.MeshLambertMaterial({color:0xe0b060,emissive:0x503810}));scene.add(rope);
 bar=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1,8).rotateZ(Math.PI/2),rope.material);scene.add(bar)}
// every frame: place the gorge and stretch the rope from the beam to the runner's hands
function ropeFrame(){
 if(!gorge)ropeBuild();
 const c=ropeCentre(run.d),rel=run.d-c,show=Math.abs(rel)<170;
 gorge.visible=rope.visible=show;bar.visible=false;if(!show)return;
 gorge.position.z=rel;ropeA.set(0,12.2,rel);
 if(run.swing){ // handlebar through both hands
  ropeB.set(hero.position.x,hero.position.y+2.1,0);const l=hiker&&hiker.getObjectByName('handl'),r=hiker&&hiker.getObjectByName('handr');
  if(l&&r){hero.updateMatrixWorld(true);l.getWorldPosition(armNow);r.getWorldPosition(armDir);ropeB.addVectors(armNow,armDir).multiplyScalar(.5);bar.scale.x=Math.abs(armNow.x-armDir.x)+.4}else bar.scale.x=1.6;
  bar.visible=true;bar.position.copy(ropeB)}else if(rel<0)ropeB.set(0,2.8,rel+22);else ropeB.set(0,3,rel);
 ropeB.sub(ropeA);const len=ropeB.length();
 rope.scale.y=len;rope.position.copy(ropeA).addScaledVector(ropeB,.5);rope.quaternion.setFromUnitVectors(ropeUp,ropeB.divideScalar(len))}
// during play: coins, hint, grab and the swing itself
function ropeUpdate(){
 const c=ropeCentre(run.d),rel=run.d-c;run.hint='';run.swing=false;
 if(rel<-140||rel>22)return;
 if(run.ropeAt!==c){run.ropeAt=c;run.grabbed=false;
  for(let i=1;i<10;i++){const p=i/10,d=c-22+44*p;item('coin',1,run.d-d);items[items.length-1].m.position.y=6*Math.sin(Math.PI*p)+1.1}}
 if(rel<-55)return;
 P.lane=1;run.chase=run.intro=0;
 if(rel<-22){run.hint=run.grabbed?'Great grab! +100':'Swipe up for the rope';
  if(!run.grabbed&&rel>-36&&P.vy>0){run.grabbed=true;run.score+=100;tone(660,.3,'triangle',.15,1320)}return}
 const p=(rel+22)/44,arc=6*Math.sin(Math.PI*p);
 run.swing=true;P.y=p<.25?Math.max(arc,P.y):arc;P.vy=0;P.slide=0}
// both arms reach up while hanging; applied after the animation each frame
let armBones;const armDir=new THREE.Vector3(),armNow=new THREE.Vector3(),armQ=new THREE.Quaternion(),armW=new THREE.Quaternion(),armP=new THREE.Quaternion();
function ropeArms(){
 if(!armBones){armBones=[];for(const s of['l','r'])for(const[a,b]of[['upperarm','lowerarm'],['lowerarm','hand']]){const from=hiker.getObjectByName(a+s),to=hiker.getObjectByName(b+s);if(from&&to)armBones.push([from,to,s])}}
 for(const[from,to,s]of armBones){hero.updateMatrixWorld(true);
  from.getWorldPosition(armNow);to.getWorldPosition(armDir).sub(armNow).normalize();
  armNow.set(Math.sign(armNow.x-hero.position.x)*.9,.8,0).normalize();
  armQ.setFromUnitVectors(armDir,armNow);from.getWorldQuaternion(armW);from.parent.getWorldQuaternion(armP);
  from.quaternion.copy(armP.invert().multiply(armQ.multiply(armW)))}}
"""

page, test, script = pathlib.Path('index.html'), pathlib.Path('tests/phase0.py'), pathlib.Path('js/rope.js')
if not page.is_file() or not test.is_file():
    sys.exit('Run this from the project folder (needs index.html and tests/phase0.py).')

def load(path):
    text = path.read_bytes().decode('utf-8')
    return text.replace('\r\n', '\n'), '\r\n' in text

def change(text, old, new):
    found = text.count(old)
    if found != 1:
        sys.exit(f'Expected 1 match for {old!r}, found {found}. Nothing changed.')
    return text.replace(old, new)

html, html_crlf = load(page)
if 'js/rope.js' in html:
    sys.exit('The rope swing is already applied. Nothing changed.')
if 'run.chase' not in html:
    sys.exit('Run police_chase.py first. Nothing changed.')
tests, test_crlf = load(test)

tag = '<script src="js/scenery.js"></script>'
html = change(html, tag, tag + '\n<script src="js/rope.js"></script>')
html = change(html, "const sl=P.slide>0;hero.position.y=P.y;", "ropeUpdate();const sl=P.slide>0;hero.position.y=P.y;")
html = change(html, "cam.lookAt(hero.position.x*.5,1.6,-7);", "cam.lookAt(hero.position.x*.5,1.6,-7);ropeFrame();")
html = change(html, "mixer.update(dt)}", "mixer.update(dt);if(run.swing&&!dead)ropeArms()}")
html = change(html, "[run.banner>0?Z[zi].n:'',", "[run.hint,run.banner>0?Z[zi].n:'',")
# no oncoming train that would be seen rolling over the gorge
html = change(html, "if(train)t='wagon';", "if(train||modeAt(run.d+190)=='rope')t='wagon';")
# a hidden officer stays hidden when a police-free section starts
html = change(html, "cop.visible=cop.position.z<14;", "cop.visible=cop.visible&&cop.position.z<14;")

new_test = '''    'rope swing': """()=>{
        go();run.d=760;segs.forEach(s=>dress(s,run.d-s.position.z));
        let top=0,police=false,modes=new Set(),ground=0;
        for(let i=0;i<500&&run.d<900;i++){step(1);top=Math.max(top,P.y);modes.add(run.mode);if(run.d>850&&run.d<890){police=police||cop.visible;if(P.y<.5)ground++}}
        return{top:+top.toFixed(1),coins:run.coins,landed:P.y==0,modes:[...modes],police,groundOverGap:ground}
    }""",

'''
mark = re.search(r"^[ \t]*'collisions':", tests, flags=re.M)
if not mark:
    sys.exit("Could not find the 'collisions' test. Nothing changed.")
tests = tests[:mark.start()] + new_test + tests[mark.start():]

shutil.copy(page, 'index.before-rope.html')
script.write_bytes((ROPE_JS.replace('\n', '\r\n') if html_crlf else ROPE_JS).encode('utf-8'))
for path, text, crlf in ((page, html, html_crlf), (test, tests, test_crlf)):
    path.write_bytes((text.replace('\n', '\r\n') if crlf else text).encode('utf-8'))
print('Done. Added js/rope.js, updated index.html and tests/phase0.py. Backup: index.before-rope.html')