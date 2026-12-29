// Rope swing over a gorge. The gorge is 40 m wide and centred near GORGE metres in every 1750 m loop.
// Track segments sit on a 20 m grid and 1750 is not a multiple of 20, so every second gorge is 10 m further on
// and the course repeats after two loops.
const LOOP=1750,GORGE=910;
const ropeCentre=d=>{const k=Math.max(0,Math.round((d-GORGE)/LOOP));return GORGE+k*LOOP+k%2*10};
COURSE=[['rail',GORGE-20],['rope',40],['rail',LOOP-30],['rope',40],['rail',LOOP-GORGE-30]];
// metres from the gorge centre: the hands meet the rope between GRAB and EDGE
const GRAB=-22,EDGE=-20;
// no new obstacles on the run-up, so a jump over one cannot spoil the jump for the rope
const ropeClear=d=>{const r=d-ropeCentre(d);return r>-100&&r<45};
MODES.rope={police:false,row(){},act(){},build(s){
 for(const d of[-1,1])for(let i=0;i<4;i++)rock(s,pick([0x6b5b4d,0x584a40,0x7a6a58]),5+R()*4,8+R()*8,5+R()*3,d*(14+R()*4),-7,i*5-8)}};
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
 for(let i=0;i<4;i++)M('box',0xffc83d,2.1,.05,1.1,0,0,28+i*2.3,gorge).castShadow=false; // take-off stripes
 scene.add(gorge);
 rope=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,1,6),new THREE.MeshLambertMaterial({color:0xe0b060,emissive:0x503810}));scene.add(rope);
 bar=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1,8).rotateZ(Math.PI/2),rope.material);scene.add(bar)}
// after a miss the runner drops past the near cliff and the camera leans out over the edge to follow
function ropeFall(dt){
 run.fallT+=dt;run.vy-=25*dt;bubble.visible=cop.visible=false;
 hero.position.y=Math.max(-17,hero.position.y+run.vy*dt);hero.position.z=Math.max(-10,hero.position.z-8*dt)}
const fallLook=new THREE.Vector3();
function ropeCamera(){
 const k=Math.min(1,run.fallT*3);cam.position.y+=(6-cam.position.y)*k;cam.position.z+=(2-cam.position.z)*k;
 fallLook.set(hero.position.x*.5,1.6,-7).lerp(hero.position,k);cam.lookAt(fallLook)}
// every frame: place the gorge and stretch the rope from the beam to the runner's hands
function ropeFrame(){
 if(!gorge)ropeBuild();
 const c=ropeCentre(run.d),rel=run.d-c,show=Math.abs(rel)<170;
 gorge.visible=rope.visible=show;bar.visible=false;if(!show)return;
 if(run.cause=='gorge')ropeCamera();
 gorge.position.z=rel;ropeA.set(0,12.2,rel);
 if(run.swing){ // handlebar through both hands
  ropeB.set(hero.position.x,hero.position.y+2.1,0);const l=hiker&&hiker.getObjectByName('handl'),r=hiker&&hiker.getObjectByName('handr');
  if(l&&r){hero.updateMatrixWorld(true);l.getWorldPosition(armNow);r.getWorldPosition(armDir);ropeB.addVectors(armNow,armDir).multiplyScalar(.5);bar.scale.x=Math.abs(armNow.x-armDir.x)+.4}else bar.scale.x=1.6;
  bar.visible=true;bar.position.copy(ropeB)}else if(rel<0)ropeB.set(0,3.2,rel-GRAB);else ropeB.set(0,3,rel);
 ropeB.sub(ropeA);const len=ropeB.length();
 rope.scale.y=len;rope.position.copy(ropeA).addScaledVector(ropeB,.5);rope.quaternion.setFromUnitVectors(ropeUp,ropeB.divideScalar(len))}
// during play: coins, hint, grab, miss and the swing itself. Returns true when the runner has just missed.
function ropeUpdate(){
 const c=ropeCentre(run.d),rel=run.d-c,prev=run.ropeRel??rel;run.ropeRel=rel;run.hint='';run.swing=false;
 if(rel<-140||rel>22)return;
 if(run.ropeAt!==c){run.ropeAt=c;run.grabbed=false;
  for(let i=1;i<10;i++){const p=i/10,d=c-22+44*p;item('coin',1,run.d-d);items[items.length-1].m.position.y=6*Math.sin(Math.PI*p)+1.1}}
 if(rel>=-100)run.chase=run.intro=0;
 if(!run.grabbed){
  // the grab needs a jump: at least 1 m up, in the centre lane, while crossing the last 2 m of track
  if(rel>=GRAB&&prev<EDGE&&P.y>=1&&P.lane==1&&Math.abs(hero.position.x)<1.2){run.grabbed=true;run.score+=100;tone(660,.3,'triangle',.15,1320)}
  else if(rel>=EDGE){
   state='dying';run.die=1.4;run.cause='gorge';run.vy=P.vy;run.fallT=0;cop.visible=false;$('pw').textContent='';tone(500,1,'sawtooth',.1,60);return true}
  else{run.hint=P.lane!=1?'Rope ahead: move to the centre':rel>-35&&rel<-24?'JUMP!':'Rope ahead: jump on the yellow stripes';return}}
 P.lane=1;if(rel<0)run.hint='Great grab! +100';
 const p=Math.max(0,(rel-GRAB)/44),arc=6*Math.sin(Math.PI*p);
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