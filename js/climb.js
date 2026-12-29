// Jump just before a train or wagon in your lane to climb on to its roof.
const ROOF=3.2;
const zMin=o=>o.g.position.z+Math.min(...o.boxes.map(b=>b[0])),zMax=o=>o.g.position.z+Math.max(...o.boxes.map(b=>b[1]));
const climbable=o=>(o.type=='wagon'||o.type=='train')&&o.lane==P.lane;
function climbTry(){
 const v=Math.min(38,15+run.d/90)*(run.boost>0?1.6:1),o=obs.find(o=>climbable(o)&&zMax(o)<0&&-zMax(o)<v*o.k*.6);
 if(!o)return false;
 run.ride=o;run.onRoof=false;run.chase=run.intro=0;P.slide=0;tone(330,.3,'square',.05,880);return true}
// after the jump physics each frame: hold the runner on the roof until the train has passed
function climbStep(dt){
 let o=run.ride;
 if(o&&(!obs.includes(o)||o.lane!=P.lane||zMin(o)>.3)){
  o=run.ride=P.y>=ROOF-.3&&obs.find(n=>climbable(n)&&zMin(n)<=.3&&zMax(n)>0)||null}
 run.floor=o?ROOF:0;
 if(!o)return;
 if(P.y<ROOF){P.y=run.onRoof?ROOF:Math.min(ROOF,P.y+20*dt);P.vy=0}
 if(P.y>=ROOF)run.onRoof=true}