import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {cluster} from './cluster';
gsap.registerPlugin(ScrollTrigger);
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const menu=$('.menu');
document.body.classList.add('interactive');
function toggleMenu(open){
 menu.setAttribute('aria-expanded',open);
 menu.textContent=open?'Close':'Menu';
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
$('#primary').onclick=()=>toggleMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggleMenu(false);menu.focus()}});
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), desktop=matchMedia('(min-width: 760px)');
let paused=reduced.matches, step=0;
const stages=all('.stages article'),links=all('.controls a');
function activate(i){
 step=i;
 stages.forEach((s,j)=>{s.classList.toggle('current',j===i);links[j].setAttribute('aria-current',j===i?'step':'false')});
 $('#replay .state span').textContent=stages[i].dataset.state;
 $('#replay').dataset.step=i;
}
activate(0);
function track(){
 const pivot=desktop.matches?innerHeight*.49:Math.min(innerHeight*.68,$('.monitor').offsetHeight+innerHeight*.21);
 const distances=stages.map(el=>{const r=el.getBoundingClientRect();return Math.max(r.top-pivot,pivot-r.bottom,0)});
 const i=distances.indexOf(Math.min(...distances));if(step!==i)activate(i)
}
ScrollTrigger.create({trigger:'#recovery',start:'top bottom',end:'bottom top',onUpdate:track,onRefresh:track});
links.forEach((a,i)=>a.addEventListener('click',()=>activate(i)));

// Use a static image on reduced-motion devices. The lightweight mobile version shares the story state.
let scene,host,failed=false,clock=0,prev=0,frame=0;
const mouse={x:0,y:0};
const views=all('.viewport'), visible=new Set();
function updateMotion(){
 document.body.classList.toggle('paused',paused);
 all('.motion').forEach(el=>{el.hidden=reduced.matches;el.textContent=paused?'Play motion':'Pause motion'});
 all('.still').forEach(img=>img.src=paused?'cluster-static.svg':'cluster.svg');
 if(!paused)wake()
}
function mount(){
 if(!desktop.matches||reduced.matches||failed){scene?.canvas.remove();host=null;return}
 if(!scene){
  try{scene=cluster();scene.canvas.addEventListener('webglcontextlost',()=>{failed=true;scene.canvas.remove();host=null})}
  catch{failed=true;return}
 }
 wake()
}
function wake(){if(!frame&&scene&&visible.size&&!document.hidden&&desktop.matches&&!reduced.matches&&!failed)frame=requestAnimationFrame(loop)}
function loop(now){
 frame=0;
 if(!visible.size||!desktop.matches||reduced.matches||failed||document.hidden)return;
 if(now-prev<31&&!paused){wake();return}
 if(!paused)clock+=Math.min(.07,(now-prev)/1000);
 prev=now;
 const active=visible.has(views[1])&&(!visible.has(views[0])||views[0].getBoundingClientRect().bottom<innerHeight*.42)?views[1]:views[0];
 if(host!==active){host=active;mouse.x=mouse.y=0;host.append(scene.canvas);scene.resize(host)}
 scene.paint(clock,host===views[1]?step:0,mouse,paused);
 if(!paused)wake()
}
const io=new IntersectionObserver(entries=>{
 entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));wake()
});
views.forEach(el=>{
 io.observe(el);
 el.addEventListener('pointermove',e=>{
  if(paused||e.pointerType!=='mouse')return;
  const r=el.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=1-2*(e.clientY-r.top)/r.height
 });
 el.addEventListener('pointerleave',()=>{mouse.x=mouse.y=0})
});
all('.motion').forEach(button=>button.onclick=()=>{paused=!paused;updateMotion()});
desktop.onchange=mount;
reduced.onchange=()=>{paused=reduced.matches;updateMotion();mount()};
document.addEventListener('visibilitychange',wake);
window.addEventListener('resize',()=>{if(host)scene.resize(host);wake()});
window.addEventListener('scroll',()=>{if(paused)wake()},{passive:true});
updateMotion();mount();

// Small explanatory figures use fixed viewboxes, leaving the project text available offline.
const svg=(body,v='0 0 400 106')=>'<svg aria-hidden="true" viewBox="'+v+'" fill="none" stroke="currentColor" stroke-width="1.6">'+body+'</svg>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const dot=(x,y,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="currentColor"/>';
const flow=d=>'<path d="'+d+'" opacity=".28"/><path class="travel" d="'+d+'"/>';
const rect=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="#122826"/>';
const projects=[
 repeat(8,i=>{let y=11+12*i;return flow('M28 53H60C112 53 114 '+y+' 162 '+y+' H238C298 '+y+' 286 53 344 53H372')+rect(176,y-4,46,8)})+dot(28,53,7)+dot(372,53,7),
 repeat(9,i=>'<g class="cost" style="--delay:'+i*.12+'s">'+rect(23+i*40,16+i*4,25,78-i*4)+'</g>')+flow('M20 22L103 27 181 43 263 64 375 74')+dot(375,74,6),
 repeat(3,i=>flow('M95 '+(19+34*i)+' C175 '+(19+34*i)+' 217 53 310 53')+rect(28,7+34*i,67,24)+dot(45,19+i*34))+rect(310,31,64,44)+dot(342,53,8),
 flow('M8 62H55L78 36 96 62H138L153 74 173 18 201 92 227 38 245 62H285L310 31 329 62H392')+repeat(3,i=>dot([78,173,310][i],[36,18,31][i])),
 repeat(13,i=>rect(15+i*29,39,22,28))+'<path class="scanner" d="M12 18v70" stroke-width="4"/>'+flow('M15 81H385'),
 flow('M20 53H380')+repeat(7,i=>{const x=40+i*53,y=i%2?70:8;return '<path d="M'+x+' 53V'+(y+14)+'"/>'+rect(x-19,y,38,27)+dot(x,53,3)})
];
const captions=['One queue → eight parallel jobs','Capacity matched to demand','Services moving between clusters','Signals across production','Container image scan','Seven review environments'];
all('#work article').forEach((el,i)=>{
 const art=document.createElement('figure');art.innerHTML=svg(projects[i])+'<figcaption>'+captions[i]+'</figcaption>';el.querySelector('h3').before(art)
});
const labels=['Ingress','Cloud','Delivery','Telemetry','Data','Security','Runtime','Cost'];
const info=['Traefik · Linkerd · TLS','EKS · AKS · Terraform','GitLab CI · Argo CD · Helm','Grafana · Prometheus · OpenTelemetry','PostgreSQL · Kafka · Redis','Key Vault · IAM · Trivy','Docker · Linux · Node.js','VPC · compute · storage'];
const buttons=all('.mapbuttons button'),skills=all('.skills > div');
function select(i){
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 skills.forEach((el,j)=>el.classList.toggle('picked',i===j));
 const target=skills[i].querySelector('a');
 $('.map-detail').innerHTML='<span>'+info[i]+'</span><a href="'+target.getAttribute('href')+'">Related experience ↘</a>';
}
buttons.forEach((b,i)=>b.onclick=()=>select(i));select(0);$('.map').classList.add('ready');
$('.mapbuttons').insertAdjacentHTML('beforeend',svg(repeat(4,i=>flow('M100 '+(35+i*65)+' H300'))+flow('M200 35V230'),'0 0 400 265').replace('<svg ','<svg preserveAspectRatio="none" '));
$('#network').innerHTML=svg(repeat(10,i=>{const x=195+155*Math.cos(i*.628),y=100+77*Math.sin(i*.628);return flow('M195 100L'+x+' '+y)+dot(x,y,5)})+dot(195,100,12),'0 0 400 200');
all('.career article').forEach(el=>ScrollTrigger.create({trigger:el,start:'top 70%',end:'bottom 30%',toggleClass:'active'}));
all('.cert-list li,.honors').forEach(el=>{
 el.addEventListener('pointermove',e=>{
  if(paused||e.pointerType!=='mouse')return;
  const r=el.getBoundingClientRect();gsap.to(el,{rotationY:8*((e.clientX-r.left)/r.width-.5),rotationX:10*(.5-(e.clientY-r.top)/r.height),transformPerspective:650,duration:.25,overwrite:true})
 });
 el.onpointerleave=()=>gsap.to(el,{rotationY:0,rotationX:0,duration:paused?0:.35,overwrite:true})
});
all('details').forEach(d=>d.addEventListener('toggle',()=>ScrollTrigger.refresh()));
const watch=new IntersectionObserver(items=>items.forEach(e=>e.target.classList.toggle('inview',e.isIntersecting)));
all('figure,.mapbuttons,#network').forEach(el=>watch.observe(el));
document.fonts.ready.then(()=>ScrollTrigger.refresh());
