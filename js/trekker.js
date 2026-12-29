// "Trekker": the adventure backpacker, built from simple shapes and animated with the same pose() as the officer.
RUNNERS.push('Trekker');
const TREKKER=RUNNERS.length-1;
const baseWear=wear,baseArms=ropeArms;
wear=function(){if(!save.v2){save.runner=TREKKER;save.v2=1;store()}baseWear()}; // selected once for existing players
ropeArms=on=>baseArms(on&&save.runner!=TREKKER); // the Trekker raises its own arms
let trek;
const TREK_JACKETS=[['Original',0x3f5232],['Forest Green',0x1f8a4c],['Mountain Orange',0xd9661a],['Himalayan Blue',0x2f6fbf]];
const trekJacket=new THREE.MeshLambertMaterial({color:TREK_JACKETS[0][1]});
function makeTrekker(){
 const root=new THREE.Group(),g=(p,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);return o};
 const skin=0xf0a868,hair=0x3d241a,green=0x3f5232,red=0xe0462a,orange=0xf0861f,teal=0x2a8a96,pants=0x4a3f3a,dark=0x262224,white=0xfff6e8;
 const logo=(x,y,z,s,p)=>{M('cone',white,.13*s,.11*s,.015,x-.035*s,y,z,p);M('cone',white,.1*s,.08*s,.016,x+.045*s,y-.012*s,z,p)};
 // torso: jacket, shirt, belt, hood
 M('limb',green,.68,.72,.44,0,1.43,0,root);M('sph',green,.7,.34,.45,0,1.72,0,root);
 M('box',0xe8dcc0,.17,.56,.03,0,1.45,-.205,root);for(const x of[-.11,.11])M('box',red,.045,.58,.035,x,1.45,-.21,root);
 M('cyl',red,.53,.11,.36,0,1.08,0,root);M('box',dark,.52,.08,.37,0,1.01,0,root);M('box',0xc9ced4,.11,.09,.03,0,1.01,-.19,root);
 M('box',pants,.46,.2,.32,0,.95,0,root);M('box',0x7a4a26,.16,.22,.1,.28,.92,-.1,root);
 M('sph',red,.62,.27,.46,0,1.8,.1,root);
 // scarf with its hanging end
 M('sph',teal,.5,.2,.45,0,1.87,-.02,root);M('box',teal,.17,.46,.05,.12,1.58,-.25,root).rotation.z=.07;logo(.135,1.5,-.285,1,root);
 for(let i=0;i<4;i++)M('box',teal,.025,.09,.03,.055+i*.046,1.31,-.25,root);
 // backpack, flap, side pockets and bedroll
 for(const x of[-.22,.22])M('box',orange,.07,.6,.47,x,1.52,0,root);M('box',dark,.45,.05,.03,0,1.6,-.24,root);
 M('box',orange,.5,.56,.26,0,1.39,.33,root);M('box',0x6b4426,.52,.2,.28,0,1.18,.33,root);M('box',0xd9761a,.46,.17,.05,0,1.55,.47,root);logo(0,1.55,.505,1.5,root);
 for(const x of[-.14,.14]){M('box',dark,.05,.42,.02,x,1.33,.475,root);M('box',0xc9ced4,.08,.06,.025,x,1.37,.49,root)}
 for(const x of[-.3,.3])M('box',0x7a4a26,.12,.3,.2,x,1.3,.32,root);
 M('cyl',teal,.23,.66,.23,0,1.77,.36,root).rotation.z=Math.PI/2;for(const x of[-.2,.2])M('cyl',orange,.245,.07,.245,x,1.77,.36,root).rotation.z=Math.PI/2;
 // head and face
 const head=g(root,0,2.14,0);M('limb',skin,.19,.16,.19,0,-.25,0,head);M('sph',skin,.58,.6,.54,0,0,0,head);
 for(const x of[-.11,.11]){M('sph',white,.13,.12,.05,x,0,-.255,head);M('sph',0x3a1f10,.078,.09,.035,x,-.005,-.278,head);M('sph',white,.024,.024,.012,x+.018,.022,-.298,head);
  M('box',hair,.16,.045,.04,x,.098,-.27,head).rotation.z=x>0?.2:-.2;M('sph',skin,.1,.15,.08,x*2.75,-.02,0,head)}
 M('sph',0xe8965a,.075,.085,.08,0,-.075,-.275,head);M('box',0x9a4a35,.12,.022,.02,0,-.165,-.248,head).rotation.z=.08;
 // headband and tousled hair
 M('cyl',red,.6,.1,.565,0,.165,0,head);logo(0,.168,-.29,1.2,head);
 M('sph',hair,.62,.34,.58,0,.27,.03,head);M('sph',hair,.56,.42,.34,0,.06,.15,head);
 [[-.2,.36,-.14,.5],[-.05,.42,-.17,.2],[.11,.41,-.15,-.4],[.22,.33,-.05,-.9],[-.24,.3,.05,.9],[0,.45,.04,-.2],[.13,.41,.13,-.6],[-.13,.41,.14,.6]].forEach(([x,y,z,r])=>{M('cone',hair,.21,.28,.21,x,y,z,head).rotation.set(z*1.2,0,r)});
 // legs: cargo trousers and orange boots
 const legs=[-.15,.15].map(x=>{const a=g(root,x,.95,0),b=g(a,0,-.42,0);M('limb',pants,.29,.45,.3,0,-.21,0,a);M('sph',pants,.23,.23,.23,0,0,0,b);M('limb',pants,.24,.4,.26,0,-.18,0,b);
  M('box',0x564a44,.08,.2,.2,x*.85,-.28,0,a);M('box',orange,.022,.12,.02,x*1.13,-.26,-.04,a);M('cyl',dark,.21,.09,.21,0,-.34,0,b);
  M('box',orange,.23,.17,.3,0,-.42,-.02,b);M('sph',orange,.23,.16,.2,0,-.44,-.17,b);M('box',dark,.24,.07,.42,0,-.5,-.06,b);M('box',0xd8d4cf,.245,.025,.425,0,-.475,-.06,b);return{a,b}});
 // arms: rolled sleeves and fingerless gloves
 const arms=[-.39,.39].map(x=>{const a=g(root,x,1.72,0),b=g(a,0,-.39,0);M('sph',green,.25,.25,.25,0,0,0,a);M('limb',green,.23,.4,.23,0,-.19,0,a);logo(x>0?.11:-.11,-.14,-.07,.9,a);
  M('cyl',red,.22,.13,.22,0,-.02,0,b);M('limb',skin,.15,.3,.15,0,-.21,0,b);M('sph',dark,.19,.22,.19,0,-.4,0,b);return{a,b}});
 root.traverse(o=>{if(o.material===mat(green))o.material=trekJacket});
 hero.add(root);return{root,legs,arms}}
function trekFrame(){
 const on=save.runner==TREKKER;if(!on&&!trek)return;
 if(!trek)trek=makeTrekker();
 trek.root.visible=on;trekJacket.color.setHex((TREK_JACKETS[save.trek]||TREK_JACKETS[0])[1]);if(hiker)hiker.visible=!on;body.visible=!on&&!hiker;
 if(!on||state=='pause')return;
 const hang=run.swing||run.cause=='gorge',air=P.y>(run.floor||0)+.05,still=state=='menu'||state=='set';
 trek.root.rotation.x=hang||still?0:body.rotation.x;trek.root.position.y=hang||still?0:body.position.y;
 pose(trek,P.t,air,P.slide>0);
 trek.arms.forEach((a,i)=>{const s=i?1:-1;a.a.scale.y=hang?1.4:1;a.a.rotation.z=hang?s*2.7:still?s*.12:0;a.b.rotation.z=hang?s*1.3:0;
  if(hang||still||state!='play')a.a.rotation.x=a.b.rotation.x=0});
 trek.legs.forEach((l,i)=>{if(hang){l.a.rotation.x=i?-.1:.35;l.b.rotation.x=-.6}else if(still||state!='play')l.a.rotation.x=l.b.rotation.x=0})}