// Green Valley scenery. Everything static is merged per 20 m segment by dress() and cached like the other zones.
// Course distances repeat every 1750 m; Green Valley is the first 350 m of each loop.
const GV_PERIOD=240,gvTau=Math.PI*2;
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
let gvMat,gvLib,gvMid=[],gvFar,gvHemi,gvConverted={};

// Which segments need a special version at a zone boundary. '' means an ordinary segment.
function valleyEdge(d,zi){
 const r=Math.round(d/10)*10,m=((r%1750)+1750)%1750;
 if(zi==0){if(m>=300&&m<=350)return'e'+(m-350);if(r>=1750&&m<=50)return's'+m}
 else if(zi==1&&m>=350&&m<=410)return'snow';
 else if(zi==4&&m>=1690)return'ice';
 return''}

function gvPaint(g,c,shade=.1){g=g.index?g.toNonIndexed():g;const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);
 for(let i=0;i<n;i+=3){const s=1-shade/2+shade*R();for(let j=0;j<3;j++)a.set([k.r*s,k.g*s,k.b*s],(i+j)*3)}
 g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
function gvGeo(pos,col){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
function gvPut(s,g,x,y,z,sc,ry,cast){const m=new THREE.Mesh(g,gvMat);m.position.set(x,y,z);if(sc)m.scale.setScalar(sc);m.rotation.y=ry||0;m.castShadow=!!cast;m.receiveShadow=true;s.add(m);return m}

// low-poly plant and rock library, built once
function gvKit(){if(gvLib)return;
 const trunk=(h,r=.2)=>gvPaint(new THREE.CylinderGeometry(r*.6,r,h,5,1,true).translate(0,h/2,0),0x6b4a2b),
  tier=(r,h,y,c,tw)=>gvPaint(jag(new THREE.ConeGeometry(r,h,7,1),.09,y*3+r).rotateY(tw).translate(0,y,0),c),
  blob=(r,x,y,z,c,d=0)=>gvPaint(jag(new THREE.IcosahedronGeometry(r,d),.13,x*5+y).translate(x,y,z),c,.14),
  pine=(greens,w,h,n,snow)=>[trunk(1.1),...Array.from({length:n},(_,i)=>tier(w*(1-i*.62/n),h*(1-i*.08),1.45+i*h*.48,snow&&i>=n-2?0xeef4fb:greens[i%greens.length],i*.9))];
 gvLib={
  pine:[pine([0x1f5c3a,0x28693f,0x327a47],1.35,1.6,3),pine([0x18503a,0x1f5c3a],1.0,1.9,4),pine([0x3b7a3c,0x4a8c42],1.6,1.45,3)],
  snowPine:[pine([0x1f5c3a,0x28693f],1.35,1.6,3,true),pine([0x18503a],1.0,1.9,4,true),pine([0x2f6b45],1.6,1.45,3,true)],
  leaf:[[trunk(1.9,.24),blob(1.15,0,2.45,0,0x4f9636,1),blob(.82,.75,2.15,.3,0x62a83a),blob(.75,-.7,2.8,-.2,0x79bb45),blob(.6,.1,3.35,.1,0x8cc850)],
   [trunk(2.4,.2),blob(.95,0,3.0,0,0x6aa832,1),blob(.7,.45,3.75,.1,0x86bc3c),blob(.62,-.55,2.6,.25,0x4f8f30)],
   [trunk(1.4,.26),blob(1.0,.45,1.95,0,0x3f8a3c,1),blob(.95,-.6,1.8,.1,0x4d9a40),blob(.72,0,2.55,-.3,0x66ad48)]],
  bush:[[blob(.55,0,.3,0,0x4f9636),blob(.4,.45,.2,.15,0x66ad48)],[blob(.45,0,.25,0,0x3f7f34),blob(.34,-.4,.18,-.1,0x79bb45)]],
  rock:[[gvPaint(jag(new THREE.DodecahedronGeometry(.6,0),.3,2).scale(1,.65,1).translate(0,.2,0),0x8d8a80,.18)],[gvPaint(jag(new THREE.IcosahedronGeometry(.55,0),.35,7).scale(1.25,.55,.9).translate(0,.15,0),0x9a9284,.18)]],
  tuft:[[0,0,.55,0x6fb23c],[.16,.06,.4,0x8fca49],[-.13,.1,.46,0x55992f]].reduce((l,[x,z,h,c])=>(l[0].push(gvPaint(new THREE.ConeGeometry(.08,h,3,1,true).translate(x,h/2,z),c)),l),[[]]),
  bloom:[0xffd23f,0xfff4e0,0xf0705a,0xb48ae0].map(c=>[[0,0],[.3,.18],[-.24,-.16]].map(([x,z])=>gvPaint(new THREE.OctahedronGeometry(.11).translate(x,.2,z),c,0)))}}
const gvPlant=(s,parts,x,y,z,sc,cast)=>{const ry=R()*gvTau;for(const g of parts)gvPut(s,g,x,y,z,sc,ry,cast)};

// The stream on the left meanders with a 20 m period so that any two segments join.
const gvStream=z=>10.4+.8*Math.sin(gvTau*z/20);
function gvHeight(x,z,d,a,fall){
 const w=gvTau*z/20;
 let h=-.4+sm(d>0?13:16,50,x)*(7.5+2.4*Math.sin(x*.21+w)+1.4*Math.sin(x*.47-w*2))+sm(7,13,x)*.3*Math.sin(x*.9+w);
 if(d<0){const c=gvStream(z),off=Math.abs(x-c);if(off<2.55)h=off<1.9?-1.6:-.55;
  if(fall){const bump=1-sm(5,9.8,Math.abs(z));h=Math.max(h,-.4+sm(20,26,x)*9*bump);if(Math.abs(z)<=2&&x>c+1.7&&x<13.5)h=-1.15}}
 return h+(-.4-h)*a} // a: how far this spot has turned to snow (flat, like the Snow Pass ground)

function gvTerrain(s,d,snowAt,snowColor,fall){
 const dirt=new THREE.Color(0x8e714c),g1=new THREE.Color(0x5c9c38),g2=new THREE.Color(0x3b7a30),g3=new THREE.Color(0x2b5e3a),sand=new THREE.Color(0xa8986c),bed=new THREE.Color(0x56766a),snow=new THREE.Color(snowColor),c=new THREE.Color(),pos=[],col=[];
 const columns=z=>{const s0=gvStream(z);return d>0?[4.1,5.2,6.4,8,10,13,16,20,24,29,35,42,49,56]:[4.1,5.2,6.4,s0-2.55,s0-1.75,s0+1.75,s0+2.55,13.5,16,20,24,29,35,42,49,56]};
 const v=(x,z)=>{const a=snowAt(z),y=gvHeight(x,z,d,a,fall),w=gvTau*z/20;
  c.copy(g1).lerp(g2,.5+.5*Math.sin(x*.62+w)*Math.cos(x*.27-w*2)).lerp(g3,sm(1.5,8,y));
  if(x<6)c.lerp(dirt,1-sm(4.6,6,x));
  if(d<0&&y<-.5)c.copy(y<-1?bed:sand);
  c.multiplyScalar(.95+.1*Math.abs(Math.sin(x*12.9+w*3)));c.lerp(snow,sm(.15,.85,a+.18*Math.sin(x*1.7+w*2)*a*(1-a)*4));
  return[[d*x,y,z],[c.r,c.g,c.b]]};
 for(let z=-10;z<10;z+=2){const A=columns(z),B=columns(z+2);
  for(let i=0;i<A.length-1;i++){const a=v(A[i],z),b=v(A[i+1],z),e=v(B[i+1],z+2),f=v(B[i],z+2);
   for(const q of d>0?[a,f,e,a,e,b]:[a,e,f,a,b,e]){pos.push(...q[0]);col.push(...q[1])}}}
 gvPut(s,gvGeo(pos,col),0,0,0)}

// flat water ribbons using the scrolling water material that the waterfall pool already uses
function gvWater(s,pts){const pos=[],uv=[];
 for(let i=0;i<pts.length-1;i++){const[a,b]=pts[i],[c,e]=pts[i+1];for(const[p,u,v]of[[a,0,i],[c,0,i+1],[e,1,i+1],[a,0,i],[e,1,i+1],[b,1,i]]){pos.push(...p);uv.push(u,v/(pts.length-1))}}
 const m=new THREE.Mesh(quad(pos,uv),water);m.material.side=THREE.DoubleSide;m.receiveShadow=true;s.add(m)}

// Turn plain coloured parts (rails, sleepers, posts, boulders) into the one shared material, to save draw calls.
function gvMerge(t){t.traverse(o=>{const m=o.material;if(!o.isMesh||!m.isMeshLambertMaterial||m.map||m.vertexColors||m.transparent||m.emissive.getHex()||m.hasOwnProperty('onBeforeCompile'))return;
 const k=o.geometry.uuid+m.color.getHex();o.geometry=gvConverted[k]||(gvConverted[k]=gvPaint(o.geometry.clone(),m.color.getHex(),0));o.material=gvMat})}

function valleyBuild(s,sig,v,edge){
 gvKit();kit();
 const kind=edge[0],off=+edge.slice(1)||0,
  snowAt=z=>kind=='e'?sm(-50,-2,off-z):kind=='s'?1-sm(2,50,off-z):0,
  snowColor=kind=='s'?0xcfe6f5:0xeef4fb,fall=v==6&&!kind;
 // track, exactly as before
 for(const x of[...LX.flatMap(x=>[x-.6,x+.6])])M('box',0xb8c0c8,.1,.14,20,x,.02,0,s);
 for(const x of[-5.8,-4.6])M('box',0xb8c0c8,.1,.14,20,x,-.3,0,s);
 M('box',0x77706a,8.2,.6,20,0,-.45,0,s);
 for(let i=0;i<10;i++)M('box',0x5a3d28,7.4,.12,.7,0,-.1,i*2-9,s);
 if(sig){M('cyl',0x444444,.14,4,.14,4.6,1.8,0,s);M('box',0x111111,.45,1,.3,4.6,3.8,0,s);M('sph',0,.26,.26,.2,4.6,4,.2,s).material=lampR;M('sph',0,.26,.26,.2,4.6,3.6,.2,s).material=lampG}
 for(const d of[-1,1]){
  const f=fall&&d<0,ground=(x,z)=>gvHeight(x,z,d,snowAt(z),f),
   place=(list,x,z,sc,cast)=>gvPlant(s,list,d*x,ground(x,z)-.1,z,sc,cast),
   clear=(x,z)=>!(d<0&&Math.abs(x-gvStream(z))<3.1)&&!(f&&x>8&&x<30&&Math.abs(z)<7.5);
  gvTerrain(s,d,snowAt,snowColor,f);
  // forest: two clusters close by, one on the middle slopes, one high up
  const centres=[[d<0?14:8,19],[d<0?16:13,24],[24,36],[36,50]];
  centres.forEach(([x0,x1],c)=>{if(v==1&&d<0&&c<2)return; // keep the view to the waterfall open
   const cx=x0+R()*(x1-x0),cz=R()*14-7,species=(c+v+(d>0?1:0))%3==0?'leaf':'pine',main=R()*3|0,n=c<2?(c==1&&v%3==0?2:4):4;
   for(let i=0;i<n;i++){const z=Math.max(-10,Math.min(10,cz+R()*7-3.5)),x=Math.max(d<0?13.6:6.8,cx+R()*5-2.5);if(!clear(x,z))continue;
    const snowy=snowAt(z)>.45,type=snowy?'snowPine':species,k=R()<.7?main:R()*3|0;
    place(gvLib[type][k],x,z,(c>1?.7:.85)+R()*.5,x<17)}});
  const a=snowAt(0);
  for(let i=0;i<3;i++){const x=d<0?13.5+R()*5:6.6+R()*7,z=R()*18-9;if(clear(x,z)&&a<.4)place(gvLib.bush[i%2],x,z,.8+R()*.7,true)}
  for(let i=0;i<18;i++){const x=4.7+R()*(d<0?2.6:6),z=R()*19.4-9.7;if(snowAt(z)<.3)place(gvLib.tuft[0],x,z,.7+R()*.8)}
  for(let i=0;i<5;i++){const x=4.9+R()*(d<0?2.4:5),z=R()*19-9.5;if(snowAt(z)<.3)place(gvLib.bloom[(i+v)%4],x,z,.8+R()*.4)}
  for(let i=0;i<5;i++){const z=R()*19-9.5,x=d<0?gvStream(z)+(i%2?2.1:-2.1):6+R()*14;if(!(f&&Math.abs(z)<3))place(gvLib.rock[i%2],x,z,.45+R()*.8,x<14)}
  if(d<0){const pts=[];for(let z=-10;z<=10;z+=2){const c=gvStream(z),half=1.95*(1-sm(.2,.8,snowAt(z)));pts.push([[-(c+half),-.88,z],[-(c-half),-.88,z]])}
   if(snowAt(0)<.8)gvWater(s,pts);
   if(f){gvWater(s,[[[-13.6,-.36,-1.7],[-13.6,-.36,1.7]],[[-12,-.7,-1.5],[-12,-.7,1.5]],[[-gvStream(0),-.86,-1.3],[-gvStream(0),-.86,1.3]]]);
    waterfall(s,-1,0x66745c);for(const z of[-7.5,7.5]){place(gvLib.pine[1],25,z,1.3);place(gvLib.pine[0],22,z*.8,1)}}}}
 gvMerge(s)}

// Snow Pass and High Altitude ground is only 24 m wide. Next to the valley it gets the same width as the valley.
function valleyApron(s,edge){const c=edge=='snow'?0xeef4fb:0xcfe6f5;for(const d of[-1,1])M('box',c,32,2,20,d*40,-1.4,0,s).castShadow=false} // shares the box geometry

// ---- mountains ----
function gvRange(pos,col,n,at,rows,colors,light){
 const C=colors.map(c=>new THREE.Color(c)),a=new THREE.Vector3(),b=new THREE.Vector3(),e=new THREE.Vector3(),c=new THREE.Color();
 for(let i=0;i<n;i++)for(let j=0;j<rows-1;j++){const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
  for(const tri of(i+j)%2?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]){
   let s=1;if(light){a.fromArray(q[tri[1]]).sub(e.fromArray(q[tri[0]]));b.fromArray(q[tri[2]]).sub(e);s=.9+.2*Math.abs(a.cross(b).normalize().x)}
   for(const k of tri){c.copy(C[k<2?j:j+1]).multiplyScalar(s);pos.push(...q[k]);col.push(c.r,c.g,c.b)}}}}
function gvMountains(){
 // middle ridges: forested, fogged, and scrolling with the track (two tiles that repeat every 240 m)
 const pos=[],col=[],step=GV_PERIOD/30;
 for(const d of[-1,1]){
  const at=(i,j)=>{const z=-GV_PERIOD+i*step,t=gvTau*z/GV_PERIOD,h=13+4.5*Math.sin(t*3+d)+3.5*Math.sin(t*7+d*2)+2.5*Math.sin(t*13),
    x=[50,60,69,86][j]+(j?3*Math.sin(t*9+j*2+d)+2*Math.sin(t*5-j):0),y=[-6,4+h*.45+2*Math.sin(t*11),7+h,-6][j];return[d*x,y,z]};
  gvRange(pos,col,30,at,4,[0x3c8440,0x3a7446,0x61808a,0x55727c])}
 const mid=gvGeo(pos,col);
 for(let k=0;k<2;k++){const m=new THREE.Mesh(mid,gvMat);scene.add(m);gvMid.push(m)}
 // far snow range: held still like the sky, pale blue haze, no fog
 const far=[],fc=[],jagged=(i,s)=>.55+.2*Math.sin(i*1.9+s)+.17*Math.sin(i*4.3+s*2)+(i%2?.12:-.06);
 const layer=(n,at)=>gvRange(far,fc,n,at,4,[0x6293b5,0x54819f,0x7b9fbd,0xf0f7ff],true);
 for(const d of[-1,1])layer(34,(i,j)=>{const z=40-i*11,h=52*jagged(i,d*3);return[d*([100,112,122,130][j]+5*Math.sin(i*2.7+j)),[-20,h*.4,h*.68+2*Math.sin(i*5),h][j],z]});
 layer(30,(i,j)=>{const x=-165+i*11,h=58*jagged(i,1)*(1-.3*Math.exp(-x*x/900));return[x+4*Math.sin(i*3.1+j),[-20,h*.38,h*.66+3*Math.sin(i*4),h][j],-318-j*6]});
 gvFar=new THREE.Mesh(gvGeo(far,fc),new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));scene.add(gvFar)}

// ---- once at start, then every frame ----
// merge a decorative group into one mesh per material without changing how it looks
function gvFlatten(g,shadows){const p=g.position.clone();g.position.set(0,0,0);const parts=bake(g);g.clear();for(const m of parts){m.receiveShadow=shadows;g.add(m)}g.position.copy(p)}
function valleyInit(){
 gvMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.FrontSide});
 gvKit();kit();gvMountains();
 gvHemi=scene.children.find(o=>o.isHemisphereLight);
 for(const p of peaks)p.userData.y=p.position.y;
 clouds.forEach(c=>gvFlatten(c,false));gvFlatten(passing,true)}
const gvA=new THREE.Color(),gvB=new THREE.Color(),gvBlend=(out,from,to,k)=>out.copy(gvA.set(from)).lerp(gvB.set(to),k);
// 1 inside Green Valley, 0 outside, with a 100 m cross-over at each end
function valleyWeight(d){const m=((d%1750)+1750)%1750,inside=m<350?Math.min(d<1750?1e9:m,350-m):-Math.min(m-350,1750-m);return sm(-50,50,inside)}
function valleyFrame(){
 const w=valleyWeight(Math.max(0,run.d)),m=((run.d%GV_PERIOD)+GV_PERIOD)%GV_PERIOD,sink=(1-w)*(1-w);
 gvMid.forEach((o,k)=>{o.visible=w>0;o.position.set(0,-60*sink,m-k*GV_PERIOD)});
 gvFar.visible=w>0;gvFar.position.y=-85*sink;
 for(const p of peaks){p.visible=w<1;p.position.y=p.userData.y-110*w*w}
 // warm sunlight in the valley; the other zones keep their original light
 gvBlend(sun.color,0xfff0d0,0xffdca4,w);sun.intensity=.8+.04*w;
 gvBlend(gvHemi.color,0xdfefff,0xd6e9ff,w);gvBlend(gvHemi.groundColor,0x556644,0x7d8c4c,w);gvHemi.intensity=.75-.12*w}