// Rope swing over a gorge. The gorge runs from GORGE-20 to GORGE+20 metres in every 1750 m loop.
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
