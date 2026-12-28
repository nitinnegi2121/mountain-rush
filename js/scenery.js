// Scenery and rolling stock. Everything here is built once, merged by bake() and reused.
const pickV=(a,v)=>a[v%a.length];
function jag(g,amt,seed){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+amt*Math.sin(x*12.9+y*78.2+z*37.7+seed);p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g}
function kit(){if(G.r1)return;
 G.r1=jag(new THREE.DodecahedronGeometry(.5,0),.3,1);G.r2=jag(new THREE.IcosahedronGeometry(.5,1),.22,4);G.r3=jag(new THREE.IcosahedronGeometry(.5,0),.35,9);
 G.arch=new THREE.TorusGeometry(6.6,.2,5,20,Math.PI);G.roof=new THREE.ConeGeometry(.5,1,4).rotateY(Math.PI/4)}
function rock(s,c,sx,sy,sz,x,y,z){const m=M(pick(['r1','r2','r3']),c,sx,sy,sz,x,y,z,s);m.rotation.set(R()*.5,R()*6,R()*.4);return m}
function tree(s,x,z,snow){const t=R()*3|0,h=2+R()*3;M('cyl',0x6b4a2b,.3,1.2,.3,x,.1,z,s);
 if(t==2&&!snow){for(let i=0;i<3;i++)rock(s,pick([0x4f8f3a,0x6a9c38]),1.4+R(),1.3+R(),1.4+R(),x+R()-.5,1.4+i*.4,z+R()-.5);return}
 const n=t==1?4:3,w=t==1?2.8:2;for(let i=0;i<n;i++)M('cone',snow&&i>=n-2?0xeef4fb:pick([0x1f5e3a,0x2c6e3f]),w*(1-i/(n+1)),h*.45,w*(1-i/(n+1)),x,.8+i*h*.2,z,s).rotation.y=R()*6}
function house(s,x,z,d){const t=R()*3|0,c=pick([0xf2e3c6,0xc96f4a,0xe8e8e0,0x9fb6c4]),h=t==1?4:2.4,w=t==2?3.8:3;
 M('box',c,w,h,3,x,h/2-.4,z,s);
 if(t==2){M('box',0x6e6660,w+.3,.3,3.3,x,h-.3,z,s);M('box',0x6e6660,.5,.9,.5,x,h+.1,z+1,s)}
 let tie=[x,h+.5,z+1];if(t!=2){const rh=M('roof',pick([0x8e2f28,0x2f5d7a,0x3d6b47]),w*1.4,1.5+R(),4.2,x,h+.4,z,s).scale.y;tie=[x,h+.4+rh/2,z]}
 const f=x-d*w/2;M('box',0x4a2e1c,.1,1.3,.8,f,.25,z,s);for(const dz of[-1,1])for(let y=.9;y<h-.6;y+=1.6)M('box',0x2b4a5e,.1,.6,.6,f,y,z+dz,s);
 if(t==1){M('box',0x8a6a45,.7,.14,3.2,f-d*.35,1.7,z,s);for(let i=-1.5;i<=1.5;i+=.75)M('box',0x8a6a45,.08,.6,.08,f-d*.65,2,z+i,s)}
 return tie}
// Shared materials that move in the vertex shader, so animation costs no CPU work and no new geometry.
const clock={get value(){return performance.now()/1000%3600}};
function moving(m,code){m.onBeforeCompile=s=>{s.uniforms.time=clock;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code)};m.customProgramCacheKey=()=>code;return m}
let flagMat;
function quad(pos,uv,col){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
const FLAGS=[0x2b6fd6,0xffffff,0xd9362f,0x2f9e55,0xffc83d]; // traditional order
// Prayer flags: a sagging cord from a to b with small cloths hanging under it. uv.y is the sway weight.
function flagLine(s,a,b){
 if(!flagMat){flagMat=moving(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),'float w=uv.y*.07;transformed.x+=sin(time*2.3+position.x*2.1+position.z*1.7)*w;transformed.z+=sin(time*1.9+position.x*1.3+position.z*2.4)*w;');
  FLAGS.forEach((c,i)=>{const k=new THREE.Color(c),x=.15,h=-.36;G['flag'+i]=quad([-x,0,0,-x,h,0,x,h,0,-x,0,0,x,h,0,x,0,0],[0,0,0,1,1,1,0,0,1,1,1,0],Array(6).fill([k.r,k.g,k.b]).flat())})}
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],flat=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx),sag=flat*.05,
  at=t=>[a[0]+dx*t,a[1]+dy*t-4*sag*t*(1-t),a[2]+dz*t];
 for(let i=0;i<6;i++){const p=at(i/6),q=at((i+1)/6),run=Math.hypot(q[0]-p[0],q[2]-p[2]);
  const m=M('box',0x4a4038,Math.hypot(run,q[1]-p[1])+.02,.025,.025,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,s);m.rotation.set(0,yaw,Math.atan2(q[1]-p[1],run));m.castShadow=false}
 const n=Math.floor(flat/.42);
 for(let i=1;i<n;i++){const t=i/n,p=at(t),m=M('flag0',0,1,1,1,p[0],p[1],p[2],s);m.geometry=G['flag'+i%5];m.material=flagMat;m.castShadow=false;
  m.rotation.set(0,yaw,Math.atan2(dy-4*sag*(1-2*t),flat))}}
// A side pole beyond the platform roof and passing train, strung to the rooftops. Nothing is over the lanes.
function prayerFlags(s,d,roofs,v){const x=d*6.6,z=(v%2?8.8:8.2),top=5.3+(v%3)*.25;
 M('cyl',0x6b4a2b,.16,top+.4,.16,x,(top-.4)/2,z,s);M('sph',0xffc83d,.24,.3,.24,x,top+.1,z,s);
 for(const r of roofs)flagLine(s,[x,top,z],r)}
function stall(s,x,z){const c=pick([0xd9362f,0x2b6fd6,0x2f9e55,0xffc83d]);M('box',0x8a6a45,1.8,.9,2.2,x,.05,z,s);
 for(const a of[-.8,.8])for(const b of[-1,1])M('cyl',0x6b4a2b,.1,2.4,.1,x+a,.8,z+b,s);
 for(let i=0;i<6;i++)M('box',i%2?0xffffff:c,2.2,.1,.42,x,2,z-1.05+i*.42,s);
 for(let i=0;i<6;i++)rock(s,pick([0xffc83d,0xd9362f,0x6a9c38]),.35,.3,.35,x+R()-.5,.65,z+R()*1.6-.8)}
function platform(s){M('box',0x9a8f85,2.5,.5,19,5.8,0,0,s);M('box',0xffc83d,.15,.02,19,4.65,.26,0,s);
 for(const z of[-6,0,6])M('cyl',0x3a3a3a,.15,3,.15,6.6,1.7,z,s);M('box',0x8e2f28,2.6,.18,15,6.4,3.3,0,s);
 M('box',0x8a6a45,.6,.5,2,6.5,.6,-3,s);M('box',0xffc83d,.12,.8,2.6,6.6,2.3,3,s)}
// Waterfall: one water ribbon from stream to pool, on a rock face shaped from the same profile so it cannot float.
// [distance from track, height, half width of the water]
const FALL=[[22.6,8.75,.7],[20.7,8.5,.9],[20,7.9,1],[19.5,6.2,1.15],[19.2,4.6,1.35],[18.1,4.35,1.6],[17.6,4,1.55],[17.1,2.2,1.7],[16.6,.7,1.95],[16.1,-.3,2.3]];
let fallMat,foamMat;
function sheet(rows,cols,at,flip){const pos=[],uv=[],col=[];
 for(let i=0;i<rows-1;i++)for(let j=0;j<cols-1;j++){const q=[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]];
  for(const t of[0,3]){const tri=q.slice(t,t+3);if(flip)tri.reverse();for(const[r,c]of tri){const v=at(r,c);pos.push(...v.p);uv.push(...v.uv);if(v.c)col.push(...v.c)}}}
 return quad(pos,uv,col.length?col:null)}
function fallKit(){if(fallMat)return;
 fallMat=new THREE.MeshLambertMaterial({map:flow,vertexColors:true,emissive:0x143c50});
 foamMat=moving(new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x6f8088}),'transformed.y+=sin(time*7.+position.x*5.+position.z*4.)*.09;');
 const top=FALL.length-1,P=[...FALL].reverse(),N=P.length; // rows run upwards from the pool
 const deep=new THREE.Color(0x3d9cc4),pale=new THREE.Color(0x9bd8ec),white=new THREE.Color(0xf4fbff);
 for(const d of[-1,1]){
  G['water'+d]=sheet(N,7,(i,j)=>{const[x,y,w]=P[i],u=j/6,side=u*2-1,z=side*w*(1+.08*Math.sin(i*2.3+j*4.1)),
    c=i<=1||i==3||i==4||i==N-3?white:(j+(i>>1))%3==0?pale:deep;
    return{p:[d*(x-.2*(1-side*side)),y,z],uv:[u,y/28+(22.6-x)/28],c:[c.r,c.g,c.b]}},d<0);
  // rock face: tucked just behind the water, bulging forward beside it, falling away at the ends
  const R2=[[17,-3],...P.map(q=>[q[0],q[1]]),[24.5,9.1],[28,2]],half=[2.3,...P.map(q=>q[2]),.7,.7],Zs=[-9.5,-7.4,-5.6,-4.2,-3,-2.2,-1.5,-.7,0,.7,1.5,2.2,3,4.2,5.6,7.4,9.5];
  G['cliff'+d]=sheet(R2.length,Zs.length,(i,j)=>{const[x,y]=R2[i],z=Zs[j],out=Math.abs(z)-half[i]-.3,n=Math.sin(i*12.9+j*78.2)*.5+Math.sin(i*4.7-j*9.1)*.5;
    let px=x+.35,py=y-.12;if(out>0){px+=.1-Math.min(1.3,out*1.1)+n*.75+Math.max(0,Math.abs(z)-4.5)*.95;py+=n*.45;if(py>0)py*=1-Math.max(0,Math.abs(z)-3.5)*.1}
    return{p:[d*px,py,z],uv:[z/6,y/6]}},d<0)}
 const ring=[...Array(14)].map((_,i)=>{const a=-i/14*Math.PI*2,k=1+.18*Math.sin(i*2.7);return[Math.cos(a)*2.6*k,Math.sin(a)*4*k]}),pos=[],uv=[];
 ring.forEach((a,i)=>{const b=ring[(i+1)%14];for(const[x,z]of[[0,0],a,b]){pos.push(x,0,z);uv.push(x/6+.5,z/9+.5)}});G.pool=quad(pos,uv)}
function custom(s,key,m){const x=M('box',0,1,1,1,0,0,0,s);x.geometry=G[key];x.material=m;x.castShadow=false;return x}
function waterfall(s,d,c){
 fallKit();custom(s,'cliff'+d,mat(c));custom(s,'water'+d,fallMat);custom(s,'pool',water).position.set(d*15,-.32,0);
 // loose boulders break up the outline of the face
 for(const z of[-1,1]){rock(s,c,3.2,3+R(),3,d*(21.5+R()),7.2,z*(4+R()));rock(s,c,2.4,2+R()*2,2.6,d*(17.6+R()),.2,z*(4.4+R()));rock(s,c,3,4,3.4,d*(21+R()*2),1.5,z*(7.5+R()))}
 // foam where the water lands, on the ledge and in the pool
 const foam=(x,y,z,w,h)=>{const m=rock(s,c,w,h,w,d*x,y,z);m.material=foamMat;m.castShadow=false};
 for(let i=0;i<14;i++)foam(15.3+R()*1.1,-.22+R()*.15,(i/13-.5)*4.6,.45+R()*.55,.25+R()*.3);
 for(let i=0;i<6;i++)foam(18.7+R()*.4,4.45,(i/5-.5)*2.4,.3+R()*.3,.2+R()*.2);
 for(let i=0;i<10;i++)foam(15.2+R()*1.4,.2+R()*1.1,R()*4-2,.08+R()*.12,.08+R()*.12);
 for(let i=0;i<9;i++){const a=i/8*4-2;rock(s,c,.7+R(),.5+R()*.5,.7+R(),d*(15+2.9*Math.cos(a*1.3+Math.PI)),-.28,a*2.6+(R()-.5))}}
function build(s,zi,tunnel,sig,v){
 kit();const snow=zi==1||zi==4;
 for(const x of LX)for(const d of[-.6,.6])M('box',0xb8c0c8,.1,.14,20,x+d,.02,0,s);
 M('box',0x77706a,8.2,.6,20,0,-.45,0,s);
 for(let i=0;i<10;i++)M('box',0x5a3d28,7.4,.12,.7,0,-.1,i*2-9,s);
 for(const d of[-1,1]){
  if(zi==2&&d==1){for(let z=-8;z<10;z+=4){M('box',0x6b4a2b,.25,1.4,.25,4.3,.4,z,s);M('box',0x6b4a2b,.4,16,.4,3.8,-8,z,s)}M('box',0x8a6a45,.15,.15,20,4.3,1,0,s);continue}
  M('box',Z[zi].g,20,2,20,d*14,-1.4,0,s);
  if(zi==2){for(let i=0;i<8;i++){const c=pick([0x6b5b4d,0x584a40,0x7a6a58]);rock(s,c,4+R()*3,4+R()*13,3+R()*4,-10.5-R()*3,R()*3,i*2.6-9+R()*2);
    if(R()<.6)rock(s,c,1+R()*2,.8+R()*2,1+R()*2,-5.5-R()*2,-.2,R()*20-10);if(R()<.3)rock(s,0x4f6b34,1.2,.9,1.2,-8,3+R()*4,R()*20-10)}continue}
  const fall=zi<2&&(v==2&&d>0||v==6&&d<0);if(fall)waterfall(s,d,snow?0x8b95a5:0x5f6a58);
  // ground patches and small clutter
  for(let i=0;i<5;i++){const x=d*(7+R()*9),z=R()*18-9;
   if(snow)rock(s,pick([0xffffff,0xdbe8f5]),2+R()*4,.6+R(),2+R()*3,x,-.4,z);else rock(s,pick([0x6a9c38,0x3f7a30,0x8a8378]),.5+R(),.4+R()*.6,.5+R(),x,-.25,z)}
  if(snow){for(let i=0;i<4;i++)rock(s,0xf7fbff,1.2+R(),.5+R()*.4,3+R()*3,d*(5+R()*.6),-.4,i*5-8)}
  if(zi<2){const cx=d*(9+R()*7),cz=R()*10-5;for(let i=0;i<(fall?2:3+v%3);i++)tree(s,fall?d*(8+R()*3):cx+R()*7-3,fall?(i?8:-8):cz+R()*12-6,snow)}
  else if(zi==4){for(let c=0;c<2;c++){const x=d*(8+R()*9),z=R()*16-8;for(let i=0;i<4;i++){const m=rock(s,pick([0x9fd4ee,0xd5f0fb,0x74b4da]),.7+R(),1.5+R()*4,.7+R(),x+R()*2-1,.5,z+R()*2-1);m.rotation.set(R()*.6-.3,R()*6,R()*.8-.4)}}
   for(let i=0;i<2;i++)rock(s,0x8b95a5,2+R()*2,1+R()*2,2+R()*2,d*(12+R()*7),0,R()*18-9)}
  else{const off=d>0?1.5:0,roofs=[house(s,d*(8.6+off+R()*2),-5+R(),d)];if((v+d)%3)roofs.push(house(s,d*(9+off+R()*5),5+R(),d));else stall(s,d*(8+off),5);
   prayerFlags(s,d,roofs,v);
   if(v%2)tree(s,d*(15+R()*4),R()*16-8);for(let i=0;i<6;i++)M('box',0x8a6a45,.12,.8,.12,d*7.4,.1,i*1.1-3,s)}
 }
 if(zi==3){
  const stop=v==1||v==5;if(stop)platform(s);for(let i=0;i<2;i++){const h=human(pickV(FLAGS.slice(2),v+i),0x333344);h.g.position.set(stop?5.4+R():7+R(),stop?.25:-.4,R()*14-7);h.g.rotation.y=R()*6;h.g.scale.setScalar(.8+R()*.15);s.add(h.g)}}
 if(sig){M('cyl',0x444444,.14,4,.14,4.6,1.8,0,s);M('box',0x111111,.45,1,.3,4.6,3.8,0,s);M('sph',0,.26,.26,.2,4.6,4,.2,s).material=lampR;M('sph',0,.26,.26,.2,4.6,3.6,.2,s).material=lampG}
 if(zi==2){for(let z=-10;z<10;z+=2.5)M('box',0x3a3a3a,.08,3+Math.abs(z)/3,.08,4.4,1.5,z,s);M('box',0x3a3a3a,.14,.14,20,4.4,4.6,0,s)}
 if(tunnel){const m=new THREE.Mesh(vault,vaultMat);m.rotation.x=Math.PI/2;s.add(m);for(const z of[-7,0,7])M('arch',0x8d8680,1,1,1,0,0,z,s);for(const x of[-5.5,5.5])for(const z of[-5,5])M('sph',0,.3,.3,.7,x,3.6,z,s).material=glow}
 else if(zi==4&&v==3){for(const d of[-5.2,5.2])for(let i=0;i<4;i++)rock(s,0x5d6470,3,8,4,d*1.1,2,i*3-4.5);M('box',0x5d5a60,12.4,1.6,12,0,7,0,s);M('box',0xffffff,12.6,.4,12.2,0,8,0,s)}
}
// A coach is built once per livery, within the original 2 x 6.4 footprint, then cloned.
const coaches={};
function coach(g,c,z,engine,freight){const key=[c,engine,freight].join();
 if(!coaches[key]){const t=new THREE.Group(),L=6.4;
  M('box',c,2,2,L,0,1.75,0,t);M('cyl',freight?0x4a4038:0xc9ced4,2.02,L,.8,0,2.75,0,t).rotation.x=Math.PI/2;
  M('box',0x222222,1.8,.35,L,0,.65,0,t);
  for(const d of[-1.75,1.75]){M('box',0x2c2c2c,1.9,.2,1.7,0,.5,d,t);for(const e of[-.45,.45])for(const x of[-.85,.85]){M('cyl',0x333333,.7,.18,.7,x,.36,d+e,t).rotation.z=Math.PI/2;M('cyl',0x9a9a9a,.25,.2,.25,x,.36,d+e,t).rotation.z=Math.PI/2}}
  for(const x of[-1.01,1.01]){
   if(freight){for(let i=-3;i<=3;i++)M('box',0x3d2a20,.04,1.9,.1,x,1.75,i*.85,t);M('box',0x5a4636,.06,1.7,1.5,x*1.01,1.65,0,t);M('box',0x222222,.08,.08,2.6,x*1.02,2.55,0,t)}
   else{M('box',0xf2e3c6,.04,.8,L-.1,x,2.05,0,t);M('box',0xffc83d,.04,.12,L-.1,x,1.35,0,t);for(let i=-2;i<=2;i++){M('box',0x9aa4ad,.05,.66,.7,x*1.005,2.05,i*.9,t);M('box',0x14222e,.06,.54,.58,x*1.01,2.05,i*.9,t)}
    for(const d of[-2.75,2.75]){M('box',0x7d2a22,.06,1.6,.6,x*1.01,1.65,d,t);M('box',0x14222e,.08,.45,.35,x*1.01,2.1,d,t);M('box',0x333333,.1,.1,.7,x*1.02,.75,d,t)}}}
  for(const d of[-2,0,2])M('box',freight?0x3d2a20:0x8d949b,.9,.14,1,0,3.17,d,t);
  if(engine){const f=L/2;M('box',0xffc83d,2.03,.55,.1,0,1.2,f,t);for(const x of[-.5,.5]){M('box',0x14222e,.8,.7,.06,x,2.2,f+.03,t);M('sph',0,.28,.28,.12,x*1.3,1.2,f+.08,t).material=glow;M('cyl',0x222222,.22,.2,.22,x*1.5,.65,f+.1,t).rotation.x=Math.PI/2}
   M('box',0xb3261e,2.1,.3,.25,0,.65,f+.1,t);M('cyl',0x222222,.45,.45,.45,0,3.35,f-1,t)}
  coaches[key]=bake(t)}
 for(const m of coaches[key]){const x=m.clone();x.position.z=z;g.add(x)}}