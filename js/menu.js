// 3D menu: tilting cards, raised buttons, and a slowly orbiting view of the runner on a podium.
document.head.insertAdjacentHTML('beforeend',`<style>
#ui{perspective:900px}
.card{transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transform-style:preserve-3d;transition:transform .15s ease-out;animation:rise .5s ease-out;
 background:linear-gradient(155deg,var(--card) 55%,color-mix(in srgb,var(--card),#7fb2d9 35%));box-shadow:0 2px 0 #fff8 inset,0 10px 0 #0003,0 28px 45px #0007}
.home .card{--turn:8deg;transform:rotateX(var(--rx,0deg)) rotateY(calc(var(--ry,0deg) + var(--turn)))}
.card h1{text-shadow:0 1px 0 #bbb,0 2px 0 #aaa,0 3px 0 #999,0 7px 10px #0005}
button,select{box-shadow:0 6px 0 #0b1a2a,0 10px 14px #0005;margin-top:12px;transition:transform .1s,box-shadow .1s}
button.go{background:linear-gradient(#f4564a,var(--hot));box-shadow:0 7px 0 #8e1f1a,0 14px 20px #0006}
button:hover,select:hover{transform:translateY(-2px)}
button:active{transform:translateY(5px);box-shadow:0 1px 0 #0b1a2a}
@media(min-height:620px){.card{overflow:visible}.card h1,.card button,.card select{translate:0 0 28px}}
@keyframes rise{from{opacity:0;translate:0 40px}}
@media(prefers-reduced-motion:reduce){.card{animation:none;transform:none!important}}
</style>`);
addEventListener('pointermove',e=>{const s=document.documentElement.style;if(e.pointerType=='touch')return;
 s.setProperty('--ry',(e.clientX/innerWidth-.5)*12+'deg');s.setProperty('--rx',(.5-e.clientY/innerHeight)*10+'deg')});
let fx;
function menuFx(now){
 if(!fx){const light=new THREE.PointLight(0xfff1dd,0,10),stage=new THREE.Group(),
   ring=new THREE.Mesh(new THREE.TorusGeometry(1.15,.06,8,48),new THREE.MeshBasicMaterial({color:0xffc83d}));
  M('cyl',0x17324a,2.3,.12,2.3,0,.03,0,stage);ring.rotation.x=Math.PI/2;ring.position.y=.11;stage.add(ring);
  light.position.set(1.4,2.8,2.6);scene.add(light,stage);fx={light,stage,ring}}
 const t=now/1000,home=state=='menu'||state=='set',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 for(const[j,i,s]of tails){j.rotation.x=(i?0:-.25)+Math.sin(t*8-i*1.2+s)*.22;j.rotation.y=i?0:s*.25}
 fx.stage.visible=home;fx.light.intensity=home?.75:0;if(!home)return;
 const tall=cam.aspect<.8,x=tall?0:-1.5;
 if(!calm){hero.rotation.y=Math.PI+Math.sin(t*.6)*.5;cam.position.x=x+Math.sin(t*.35)*.45;cam.position.y=2.6+Math.sin(t*.5)*.15;
  fx.ring.scale.setScalar(1+Math.sin(t*3)*.04)}
 cam.lookAt(x,tall?-.2:1.3,0)}
// centred, styled replacements for the native dropdown lists (the hidden selects still hold the values)
document.head.insertAdjacentHTML('beforeend',`<style>
.card select{display:none}
.dd{position:relative;transform-style:preserve-3d}
.dd>button{background:linear-gradient(#2b5276,#17324a)}
.dd-list{display:none;margin-top:12px;padding:6px;border-radius:14px;background:var(--card);border:2px solid #ffc83d;box-shadow:0 16px 30px #0008}
select[hidden]+.dd{display:none}
.card{max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));overscroll-behavior:contain;touch-action:pan-y}
.card:has(.dd.open){overflow-y:auto}
.card button{min-height:44px}
.dd.open .dd-list{display:block;animation:rise .2s ease-out}
.card .dd-list button{margin:2px 0;translate:none;box-shadow:none;background:transparent;color:var(--ink);text-align:center}
.card .dd-list button:hover{background:#7fb2d955}
.card .dd-list button[aria-selected=true]{background:linear-gradient(#ffd866,#ffb81f);color:#17324a}
</style>`);
function dress3d(){
 for(const sel of document.querySelectorAll('#ui select:not([data-dd])')){
  sel.dataset.dd=1;const box=document.createElement('div');box.className='dd';
  const top=document.createElement('button'),list=document.createElement('div');list.className='dd-list';
  const label=()=>top.textContent=sel.options[sel.selectedIndex].text+'  ▾';
  [...sel.options].forEach(o=>{const b=document.createElement('button');b.textContent=o.text.split(': ').pop();b.setAttribute('aria-selected',o.selected);
   b.onclick=()=>{sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));for(const x of list.children)x.setAttribute('aria-selected',x==b);label();box.classList.remove('open')};list.append(b)});
  top.onclick=()=>{const open=!box.classList.contains('open');document.querySelectorAll('.dd.open').forEach(d=>d.classList.remove('open'));box.classList.toggle('open',open);if(open)list.scrollIntoView({block:'nearest'})};
  label();box.append(top,list);sel.after(box)}}
new MutationObserver(dress3d).observe(document.getElementById('ui'),{childList:true,subtree:true});