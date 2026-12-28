// Traversal modes. Only 'rail' exists; an unregistered mode in COURSE falls back to it.
// Hooks: build(group,zone,tunnel,signal), row(z), act(input), enter(), exit(), police (does the officer follow?)
const MODE_NAMES=['rail','swim','raft','rope','forest','snow'];
const MODES={rail:{police:true}};
let COURSE=[['rail',Infinity]];           // [mode, metres], repeats
function modeAt(d){
 const total=COURSE.reduce((t,c)=>t+c[1],0);let x=total===Infinity?d:((d%total)+total)%total;
 for(const[m,len]of COURSE){if(x<len)return MODES[m]?m:'rail';x-=len}
 return 'rail'}
const nearBoundary=(d,r)=>modeAt(d-r)!==modeAt(d+r);   // keep obstacles away from switches
function setMode(name){if(run.mode===name)return;MODES[run.mode].exit?.();run.mode=name;MODES[name].enter?.()}
