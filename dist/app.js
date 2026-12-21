const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const menu=$('.menu'),nav=$('nav'),modal=$('dialog');
function toggleMenu(open){
 nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);
 menu.innerHTML=icon(open?'x':'menu')
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
nav.onclick=()=>toggleMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
all('.start').forEach(b=>b.onclick=()=>{toggleMenu(false);modal.showModal()});
$('#close').onclick=()=>modal.close();
$('form').onsubmit=e=>{
 e.preventDefault();let a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['SameStack — Project brief\n\nTask: '+$('textarea').value+'\nTools: '+$('input').value+'\nFrequency: '+$('select').value],{type:'text/plain'}));
 a.download='SameStack-project-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
gsap.registerPlugin(ScrollTrigger);
let quiet=matchMedia('(prefers-reduced-motion:reduce)').matches, progress=0, active=-1;
const desktop=matchMedia('(min-width:781px) and (min-height:561px)');
const serviceRows=all('.services article'),stackArea=$('#services'),pin=$('.stage');
function selectLayer(i){
 if(active===i)return;
 active=i;
 serviceRows.forEach((row,j)=>{
  let b=row.querySelector('button'),d=row.querySelector('div');
  b.setAttribute('aria-expanded',j===i);b.setAttribute('aria-disabled',j===i);d.setAttribute('aria-hidden',j!==i);
  gsap.to(d,{height:j===i?'auto':0,duration:quiet||!window.initialized?0:.4,ease:'power2.inOut',overwrite:true})
 });
 $('#num').textContent='0'+(i+1)+' / 03';$('.bars i').style.transform='translateX('+100*i+'%)';
}
selectLayer(0);window.initialized=true;
serviceRows.forEach((row,i)=>row.querySelector('button').onclick=()=>{
 if(i===active)return;
 if(desktop.matches&&!quiet){
   const target=stackArea.getBoundingClientRect().top+scrollY+(stackArea.offsetHeight-pin.offsetHeight)*[.02,.5,.985][i];
   window.scrollTo({top:target,behavior:'smooth'})
 }else{
   selectLayer(i);gsap.to(window.layerState,{v:i,duration:quiet?0:.9,ease:'power3.inOut',overwrite:true});
 }
});
window.layerState={v:0,entrance:0};
const flows=[
 [['gmail','Gmail','New lead email','Inquiry received from Alex at Northline.'],['hubspot','HubSpot','Create contact','Alex added to the sales pipeline.'],['slack','Slack','Notify sales','Lead assigned to Maya in #sales.']],
 [['gmail','Gmail','Invoice received','Invoice 1042 found in the billing inbox.'],['googledrive','Google Drive','Save attachment','Invoice 1042 saved to the review folder.'],['slack','Slack','Request approval','Finance notified. Awaiting manager approval.']],
 [['hubspot','HubSpot','Deal closed','Northline marked as a new client.'],['notion','Notion','Create workspace','Northline project created from the onboarding template.'],['gmail','Gmail','Draft welcome email','Welcome email drafted for review.']]
];
let current=0,tl;const choices=all('#choices button'),run=$('#run'),log=$('.readout');
function choose(i){
 tl?.kill();current=i;run.disabled=false;run.innerHTML=icon('play')+'Run demo';log.textContent='Ready to simulate.';$('#count').textContent='00 / 03';
 choices.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 $('.nodes').innerHTML=flows[i].map(([img,app,action],j)=>'<div class="node"><i>'+icon(img)+'</i><small>'+app+'</small><strong>'+action+'</strong>'+(j===2?'':'<b class="signal"></b>')+'</div>').join('');
 if(!quiet)Motion.animate('.node i',{opacity:[0,1],y:[12,0]},{duration:.38,delay:Motion.stagger(.075)});
}
choices.forEach((b,i)=>b.onclick=()=>choose(i));choose(0);
run.onclick=()=>{
 const nodes=all('.node');nodes.forEach(n=>n.classList.remove('done'));
 gsap.set('.signal',{clearProps:'transform'});
 run.disabled=true;run.textContent='Running…';
 tl=gsap.timeline({onComplete:()=>{run.disabled=false;run.innerHTML=icon('rotate-ccw')+'Replay demo'}});
 nodes.forEach((n,j)=>{
  tl.call(()=>{n.classList.add('done');log.textContent=flows[current][j][3];$('#count').textContent='0'+(j+1)+' / 03'});
  tl.fromTo(n.querySelector('i'),{scale:quiet?1:.89},{scale:1,ease:'back.out(2)',duration:.35});
  if(j<2)tl.to(n.querySelector('.signal'),{scale:1,duration:quiet?0:.78,delay:quiet?.85:.29,ease:'power2.inOut'})
 })
};
$('.watch').onclick=()=>{if(!run.disabled)setTimeout(()=>{if(!run.disabled)run.click()},550)};
all('details').forEach(d=>d.addEventListener('toggle',()=>{
 if(d.open&&!quiet)Motion.animate(d.querySelector('p'),{opacity:[0,1],y:[-7,0]},{duration:.32})
}));
function diagrams(){
 // A contour map, an assembly of planes, and an orbital network.
 all('.wire').forEach((w,k)=>{
  let svg='<svg viewBox="0 0 300 200" fill="none" aria-hidden="true">',pi=Math.PI;
  const line=(d,col='#003d43',opacity=.65,width=.9)=>svg+='<path d="'+d+'" stroke="'+col+'" opacity="'+opacity+'" stroke-width="'+width+'"/>';
  const point=(x,y,r=4)=>svg+='<circle cx="'+x+'" cy="'+y+'" fill="#ff6200" r="'+r+'"/>';
  for(let i=0;i<26;i++){
   let d='',t=i/25;
   for(let j=0;j<=80;j++){
    let u=j/80,x,y;
    if(k===0){x=8+u*212+76*t;y=102+83*t-56*u-62*Math.exp(-((u-.7+.34*t)**2)*25)+12*Math.sin(t*6+u*6)}
    if(k===1){let f=j/20,g=Math.floor(f)%4;let a=[0,1,0,-1],v=f%1;x=150+112*((1-v)*a[g]+v*a[(g+1)%4]);y=61+80*t+49*((1-v)*a[(g+1)%4]+v*a[(g+2)%4])}
    if(k===2){let a=u*2*pi,b=t*pi;x=150+85*Math.cos(a)*Math.cos(b)-26*Math.sin(a)*Math.sin(b);y=100+85*Math.cos(a)*Math.sin(b)+26*Math.sin(a)*Math.cos(b)}
    d+=(j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)
   }
   line(d,i===9?'#ff6200':'#007f82',i===9?1:.22+.56*t,i===9?1.7:.85)
  }
  if(k===0){line('M114 106V26','#003d43');point(114,26);point(114,106,2)}
  if(k===1){line('M150 110V190M38 61V141M262 61V141','#00b8b8');point(150,139)}
  if(k===2){point(150,100,8);point(231,73,4)}
  w.innerHTML=svg+'</svg>'
 })
}
diagrams();
const sparks=$('#sparks');
for(let i=0;i<34;i++){let el=document.createElement('i');el.style.left=20+Math.random()*67+'%';el.style.top=14+Math.random()*72+'%';sparks.append(el)}
let animations;
function setup(){
 animations?.revert();
 window.layerState.entrance=0;document.documentElement.classList.toggle('quiet',quiet);window.motionOff=quiet;
 $('#motion').innerHTML=icon(quiet?'play':'pause');$('#motion').setAttribute('aria-label',quiet?'Enable animations':'Pause animations');
 sparks.hidden=quiet;
 resetFlight();
 if(!quiet)animations=gsap.context(()=>{
  gsap.fromTo('#sparks i',{opacity:0},{opacity:'random(.25,.9)',x:'random(22,90)',y:'random(-65,10)',repeat:-1,yoyo:true,duration:'random(1.5,3.3)',stagger:{each:.08,from:'random'}});
  gsap.fromTo(flightState,{position:0},{position:1,ease:'none',onUpdate:renderFlight,scrollTrigger:{
    trigger:'.flight-range',start:'top top',end:()=>'+='+(flightRange.offsetHeight-flightStage.offsetHeight+hero.offsetHeight*.66),
    scrub:.36,invalidateOnRefresh:true,onRefresh:renderFlight
  }});
  gsap.fromTo(window.layerState,{entrance:1},{entrance:0,ease:'none',scrollTrigger:{trigger:'.model',start:'top bottom',end:'center 56%',scrub:.55}});
  if(desktop.matches){
   ScrollTrigger.create({trigger:stackArea,start:'top top',end:()=>'+='+(stackArea.offsetHeight-pin.offsetHeight),onUpdate:self=>{
    progress=self.progress*2;selectLayer(Math.round(progress));
    gsap.to(window.layerState,{v:progress,duration:.42,overwrite:true,ease:'power2.out'})
   }});
  }
  all('.wire svg').forEach((svg,i)=>{
   gsap.from(svg.querySelectorAll('path'),{opacity:0,y:26,stagger:.018,duration:.65,scrollTrigger:{trigger:svg,start:'top 95%',end:'bottom 75%',scrub:.5}});
   gsap.to(svg,{rotation:i===2?360:0,y:i===2?0:-8,repeat:-1,yoyo:i!==2,ease:i===2?'none':'sine.inOut',duration:i===2?42:3+i})
  })
 });
 ScrollTrigger.refresh()
}
setup();
$('#motion').onclick=()=>{quiet=!quiet;setup()};
desktop.addEventListener('change',setup);
if(!quiet){
 Motion.animate('.lead > *',{opacity:[0,1],y:[22,0]},{duration:.76,ease:[.16,1,.3,1],delay:Motion.stagger(.085)});
 Motion.inView('.reveal, .brands',el=>{
  if(!quiet)Motion.animate(el,{opacity:[0,1],y:[28,0]},{duration:.68,ease:[.16,1,.3,1]})
 });
}
Motion.hover('.btn',el=>{
 if(quiet)return;const arrow=el.querySelector('svg');if(!arrow)return;
 Motion.animate(arrow,{x:2,y:-2},{type:'spring',stiffness:270,damping:14});
 return ()=>Motion.animate(arrow,{x:0,y:0},{duration:.2})
});
document.addEventListener('pointermove',e=>{
 if(quiet||e.pointerType!=='mouse'||scrollY>innerHeight||flightState.position>.3)return;
 gsap.to(flightState,{panX:20*(e.clientX/innerWidth-.5),panY:16*(e.clientY/innerHeight-.5),overwrite:'auto',duration:1,onUpdate:renderFlight})
});
