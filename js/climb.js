// Jump just before a train or wagon in your lane to climb on to its roof.
const ROOF=3.2,LIP=.3,LEAP=.46; // LEAP: seconds a jump takes to reach roof height at normal gravity
const zMin=o=>o.g.position.z+Math.min(...o.boxes.map(b=>b[0])),zMax=o=>o.g.position.z+Math.max(...o.boxes.map(b=>b[1]));
const climbable=o=>(o.type=='wagon'||o.type=='train')&&o.lane==P.lane;
const under=o=>zMin(o)<=LIP&&zMax(o)>=-LIP;
const closing=o=>Math.min(38,15+run.d/90)*(run.boost>0?1.6:1)*o.k; // metres per second towards the runner
function climbTry(){
 if(run.floor)return false; // on a roof, up is an ordinary jump
 if(run.ride)return true;   // already climbing
 const o=obs.filter(o=>climbable(o)&&zMax(o)<0&&-zMax(o)<closing(o)*.6).sort((a,b)=>zMax(b)-zMax(a))[0];
 if(!o)return false;
 run.ride=o;run.onRoof=false;run.from=0;run.chase=run.intro=0;P.slide=0;
 // something low in the way: take off at once so the jump clears it
 if(obs.some(n=>n.kind!='block'&&n.lane==P.lane&&n.g.position.z<.5&&n.g.position.z>zMax(o)))takeOff(-zMax(o));
 return true}
function takeOff(d){run.from=d;tone(330,.3,'square',.05,880)}
// after the jump physics each frame: leap up to the roof, stay on it, and drop off when it ends
function climbStep(dt){
 if(run.swing){run.ride=null;run.floor=0;return}
 let o=run.ride;
 // gone, left the lane, passed, or called off by a slide before take-off
 if(o&&(!obs.includes(o)||o.lane!=P.lane||zMin(o)>LIP||(!run.onRoof&&!run.from&&P.slide>0&&!under(o))))o=null;
 // coming down at roof height over a carriage (next wagon or next lane): land on it
 if(!o&&P.y>=ROOF-.5&&P.vy<=0){o=obs.find(n=>climbable(n)&&under(n))||null;if(o)run.onRoof=false}
 run.ride=o;run.floor=0;
 if(!o)return;
 if(under(o)){ // the roof is beneath the runner
  run.floor=ROOF;
  if(P.y<ROOF){P.y=run.onRoof?ROOF:Math.min(ROOF,P.y+20*dt);P.vy=0}
  if(P.y>=ROOF)run.onRoof=true;
  return}
 // still ahead: keep running, then leap so as to reach roof height just as it arrives
 const d=-zMax(o);
 if(!run.from){if(d>closing(o)*LEAP)return;takeOff(d)}
 const u=Math.min(1,(run.from-d)/Math.max(.01,run.from-LIP));
 P.y=Math.min(ROOF*u*(2-u),P.y+20*dt);P.vy=0}