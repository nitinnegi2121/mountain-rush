// Selectable runners. All share assets/runner.glb and differ by the gear they wear.
const RUNNERS=['Explorer','Caped ranger','Mountaineer','Ninja'];
let gear,accent;const legs=[];
// open face: fitted headband with a gold plate, flowing scarf, shoulder guards, two swords and a sash
const tails=[];
function ninja(){
 const g=()=>new THREE.Group(),head=g(),back=g(),waist=g(),left=g(),right=g();
 const cloth=new THREE.MeshLambertMaterial({color:0x1b1e2b}),gold=new THREE.MeshPhongMaterial({color:0xffc83d,emissive:0x4a3300,shininess:80});
 accent=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
 const part=(geo,m,sx,sy,sz,x,y,z,p)=>{const o=new THREE.Mesh(geo,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
 const band=new THREE.CylinderGeometry(.5,.5,1,32,1,true);
 part(band,accent,1.03,.11,1.01,0,.69,0,head);part(G.box,gold,.3,.13,.04,0,.69,.51,head);
 part(band,accent,.68,.17,.62,0,.02,0,head); // scarf round the neck
 // two streamers made of short links, so they ripple
 for(const s of[-1,1]){let p=head;for(let i=0;i<4;i++){const j=g();j.position.set(i?0:s*.13,i?0:.04,i?-.24:-.32);p.add(j);part(G.box,accent,.17-i*.025,.04,.26,0,0,-.12,j);tails.push([j,i,s]);p=j}}
 for(const s of[-1,1]){const k=g();k.position.set(0,.05,-.36);k.rotation.z=s*.65;back.add(k);
  part(G.box,cloth,.1,1.15,.09,0,0,0,k);part(G.box,gold,.2,.05,.13,0,.58,0,k);part(G.box,accent,.08,.34,.08,0,.77,0,k)}
 for(const p of[left,right]){part(G.sph,cloth,.34,.3,.34,0,0,0,p);part(G.sph,gold,.12,.12,.36,0,.1,0,p)}
 part(band,accent,.78,.13,.66,0,.02,0,waist);part(G.sph,gold,.16,.16,.08,0,.02,.34,waist);
 return[head,back,waist,left,right]}
function wear(){
 if(!hiker)return;
 const head=hiker.getObjectByName('head'),chest=hiker.getObjectByName('chest'),cape=hiker.getObjectByName('Rogue_Cape');
 if(!gear){const g=()=>new THREE.Group();gear=[null,null,[g(),g()],ninja()];
  const[hat,pack]=gear[2],[band,swords,sash,left,right]=gear[3],arm=s=>hiker.getObjectByName('upperarm'+s),hips=hiker.getObjectByName('hips');
  M('sph',0xd9362f,1.16,.62,1.1,0,.86,0,hat);M('cyl',0xffffff,1.18,.14,1.12,0,.82,0,hat);M('sph',0xffffff,.3,.3,.3,0,1.22,0,hat);
  M('box',0x2f7d4f,.62,.6,.34,0,0,-.42,pack);M('cyl',0xffc83d,.24,.7,.24,0,.38,-.42,pack).rotation.z=Math.PI/2;
  if(head)head.add(hat,band);if(arm('l'))arm('l').add(left);if(arm('r'))arm('r').add(right);if(hips)hips.add(sash);if(chest)chest.add(swords);
  hiker.traverse(o=>{if(o.isMesh&&/Leg/.test(o.name)){o.material=o.material.clone();legs.push(o.material)}});
  if(chest)chest.add(pack)}
 const n=save.runner||0;
 if(cape)cape.visible=n==1;
 const dark=n==3;
 for(const m of legs)m.color.setHex(dark?0x4a4f63:0xffffff);
 if(dark){accent.color.setHex(COL[save.outfit]);jacket.color.setHex(0x454a5c);for(const m of tints)m.color.setHex(0x454a5c)}
 gear.forEach((set,i)=>set&&set.forEach(o=>o.visible=i==n))}