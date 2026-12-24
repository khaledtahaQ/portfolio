import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// A shared orthographic scene moves between the hero and the incident walkthrough.
export function cluster(){
 const renderer = new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 const canvas=renderer.domElement;
 canvas.setAttribute('aria-hidden','true');
 const world=new T.Scene(), camera=new T.OrthographicCamera(-4,4,4,-4,.1,100);
 const unit=new T.Group();world.add(unit);
 const color=new T.Color(), neon=new T.MeshBasicMaterial({color:0x61ffce});
 const dim=new T.MeshBasicMaterial({color:0x217765});
 const shell=new T.MeshStandardMaterial({color:0x364854,metalness:.48,roughness:.36});
 const graphite=new T.MeshStandardMaterial({color:0x18272e,roughness:.48,metalness:.4});
 const black=new T.MeshBasicMaterial({color:0x041013});
 const trim=new T.MeshStandardMaterial({color:0x84a4ac,metalness:.6,roughness:.3});
 const cache=new Map();
 function box(parent,w,h,d,x,y,z,material,r=.02){
   const key=[w,h,d,r].join();
   if(!cache.has(key))cache.set(key,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d));
   const obj=new T.Mesh(cache.get(key),material);obj.position.set(x,y,z);parent.add(obj);return obj;
 }
 function light(hex,x,y,z,intensity){
  const sun=new T.DirectionalLight(hex,intensity);sun.position.set(x,y,z);world.add(sun)
 }
 world.add(new T.HemisphereLight(0xcbeaff,0x354858,1.38));
 light(0xe5faff,-3,6,5,2.1);light(0x71ffd7,0,2,-5,2.6);light(0x9ec4ff,6,3,-2,1.1);
 const lamp=new T.PointLight(0x51ffd0,17,9);lamp.position.set(-2,3,2);world.add(lamp);
 function texture(size,paint){
  const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t
 }
 const haze=texture(128,(ctx,n)=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffffff77');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,n,n)
 });
 const glows=[];
 function halo(parent,x,y,z,w,h,opacity){
   const mat=new T.SpriteMaterial({map:haze,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
   const sprite=new T.Sprite(mat);sprite.position.set(x,y,z);sprite.scale.set(w,h,1);parent.add(sprite);glows.push(mat);return sprite
 }
 function plane(parent,size,y,material){
   const m=new T.Mesh(new T.PlaneGeometry(size,size),material);m.rotation.x=-Math.PI/2;m.position.y=y;parent.add(m);return m
 }
 const lidMap=texture(1024,(ctx,n)=>{
  ctx.strokeStyle='#9cc3c539';ctx.lineWidth=1.5;
  for(let i=32;i<n;i+=32){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,n);ctx.moveTo(0,i);ctx.lineTo(n,i);ctx.stroke()}
  ctx.translate(512,512);
  for(let k=0;k<4;k++){
   ctx.strokeStyle='#9edacc70';ctx.lineWidth=3;
   ctx.beginPath();ctx.moveTo(-464,-346);ctx.lineTo(-464,-464);ctx.lineTo(-346,-464);ctx.stroke();
   for(let j=0;j<7;j++){ctx.beginPath();ctx.moveTo(-320+j*33,-462);ctx.lineTo(-320+j*33,-376);ctx.lineTo(-230+j*33,-286);ctx.stroke()}
   ctx.rotate(Math.PI/2)
  }
  ctx.fillStyle='#061217';ctx.beginPath();ctx.arc(0,0,282,0,7);ctx.fill();
  for(let i=0;i<120;i++){ctx.fillStyle=i%5?'#5ea997':'#bdeee2';ctx.fillRect(-2,-308,4,i%5?10:21);ctx.rotate(Math.PI/60)}
 });
 const pulse=texture(512,(ctx,n)=>{
   ctx.translate(256,256);ctx.strokeStyle='white';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,0,226,0,7);ctx.stroke();
   ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=14;ctx.shadowColor='white';ctx.shadowBlur=22;
   ctx.beginPath();ctx.moveTo(-180,0);for(const [x,y] of [[-96,0],[-60,-58],[-9,100],[44,-98],[86,0],[180,0]])ctx.lineTo(x,y);ctx.stroke()
 });
 const stamp=new T.MeshBasicMaterial({map:pulse,transparent:true,depthWrite:false});
 const platters=[];
 for(let i=0;i<3;i++){
  const group=new T.Group();unit.add(group);platters.push(group);
  box(group,4,.59,4,0,0,0,shell,.14);
  box(group,3.98,.11,3.98,0,-.238,0,neon,.05);
  box(group,3.85,.13,3.85,0,-.325,0,graphite,.055);
  box(group,3.94,.06,3.94,0,.273,0,trim,.03);
  box(group,3.89,.063,3.89,0,.287,0,graphite,.03);
  plane(group,3.74,.321,new T.MeshBasicMaterial({map:lidMap,transparent:true,depthWrite:false}));
  if(i===2)plane(group,2.19,.33,stamp);
  else plane(group,1.97,.335,dim);
  for(let k=0;k<2;k++){
   const panel=new T.Group();panel.rotation.y=k*Math.PI/2;group.add(panel);
   box(panel,3.57,.304,.032,0,.025,2,black);
   const vents=new T.InstancedMesh(new T.BoxGeometry(.03,.192,.018),shell,38);
   for(let j=0;j<38;j++)vents.setMatrixAt(j,new T.Matrix4().makeTranslation(-.57+j*.053,.026,2.024));
   panel.add(vents);
   for(let j=0;j<3;j++)box(panel,.14,.062,.025,-1.55+j*.25,.025,2.03,neon);
   box(panel,.115,.115,.015,1.61,.024,2.024,dim);
   halo(panel,-1.31,.026,2.085,1.45,.49,.5);
   halo(panel,0,-.25,2.065,4.6,.59,.32)
  }
 }
 box(unit,4.68,.125,4.68,0,-1.95,0,graphite,.06);
 box(unit,4.59,.046,4.59,0,-2.015,0,dim,.02);
 const routes=[],orb=new T.SphereGeometry(.055,10,8);
 for(let k=0;k<4;k++){
  const path=new T.Group();unit.add(path);path.rotation.y=k*Math.PI/2;
  for(let j=0;j<3;j++){
   const pts=[[1.9,-1.3+j*.44],[2.65,-1.3+j*.44],[3.1,-.85+j*.44],[3.1,1.45+j*.31],[3.55,1.9+j*.31]].map(([x,z])=>new T.Vector3(x,-1.905,z));
   const line=new T.BufferGeometry().setFromPoints(pts);path.add(new T.Line(line,new T.LineBasicMaterial({color:0x397d78,transparent:true,opacity:.64})));
   const dot=new T.Mesh(orb,neon);dot.position.copy(pts[4]);path.add(dot);
   const moving=new T.Group();moving.add(new T.Mesh(orb,neon));halo(moving,0,0,0,.55,.55,.9);path.add(moving);
   const curve=new T.CurvePath();pts.slice(1).forEach((p,i)=>curve.add(new T.LineCurve3(pts[i],p)));
   routes.push({moving,curve,delay:.39*j+.11*k});
  }
 }
 const mint=new T.Color('#65ffcf'),red=new T.Color('#ff615d'),amber=new T.Color('#ffbd61');
 let yaw=.74,pitch=.54,spread=1.17,last=0;
 function resize(host){
  const {clientWidth:w,clientHeight:h}=host;
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));
  renderer.setSize(w,h,false);
  const half=Math.max(4.44,3.56*w/h);
  camera.left=-half;camera.right=half;camera.top=half*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix()
 }
 function paint(t,step,mouse,still){
   const dt=Math.min(.09,t-last);last=t;
   const a=still?1:1-Math.exp(-dt*5);
   yaw+=(.72+mouse.x*.38+Math.sin(t*.42)*.072+(step===2?.35:0)-yaw)*a;
   pitch+=(.56+mouse.y*.17-pitch)*a;
   camera.position.set(Math.sin(yaw)*10,Math.tan(pitch)*10,Math.cos(yaw)*10);
   camera.lookAt(0,-.22,0);
   spread+=((step===1?1.52:step===2?1.65:1.18)-spread)*a;
   platters.forEach((g,i)=>{g.position.y=(i-1)*spread+.09*Math.sin(t*1.36+i*.69);g.rotation.y=step===2&&i===2?.1:0});
   color.copy(step===1?red:step===2||step===3?amber:mint);
   neon.color.lerp(color,a);dim.color.copy(neon.color).multiplyScalar(.23);
   stamp.color.copy(neon.color);lamp.color.copy(neon.color);glows.forEach(m=>m.color.copy(neon.color));
   routes.forEach(({moving,delay,curve})=>{moving.visible=step!==1&&step!==2;moving.position.copy(curve.getPoint((t*.39+delay)%1))});
   renderer.render(world,camera)
 }
 return {canvas,resize,paint}
}
