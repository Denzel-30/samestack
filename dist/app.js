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
let quiet=matchMedia('(prefers-reduced-motion:reduce)').matches, active=-1;
const desktop=matchMedia('(min-width:781px) and (min-height:561px)');
const serviceRows=all('.services article'),stackArea=$('#services'),pin=$('.stage');
// One panel per service. Switching cross-fades the panels, staggers the new one's rows in,
// resizes the frame to fit, then plays that panel's looping demo.
const flow=$('.flow'),paneBox=$('.panes'),panes=all('.pane'),stops=[.17,.5,.83];
const inPane=(i,sel)=>[...panes[i].querySelectorAll(sel)];
const loops=[
 // 01: each source drops a request into the queue.
 ()=>{const chips=inPane(0,'.inbox span'),rows=inPane(0,'.queue li'),n=panes[0].querySelector('.count');
  const tl=gsap.timeline({repeat:-1,repeatDelay:.4}).set(rows,{autoAlpha:0,y:-14}).call(()=>n.textContent=0);
  rows.forEach((r,k)=>tl.call(()=>chips[k].classList.add('hit'),null,'+=.35').call(()=>n.textContent=k+1,null,'+=.25')
   .to(r,{autoAlpha:1,y:0,duration:.55,ease:'power3.out'},'<').call(()=>chips[k].classList.remove('hit'),null,'+=.3'));
  return tl.to(rows,{autoAlpha:0,y:10,duration:.4,stagger:.06,ease:'power2.in'},'+=2.2')},
 // 02: the trigger fires and each step completes in order.
 ()=>{const trig=panes[1].querySelector('.trigger'),steps=inPane(1,'.chain li'),ticks=inPane(1,'.chain i');
  const tl=gsap.timeline({repeat:-1,repeatDelay:.3}).set(ticks,{scale:0}).call(()=>steps.forEach(x=>x.classList.remove('run')))
   .call(()=>trig.classList.add('hit'),null,'+=.3').call(()=>trig.classList.remove('hit'),null,'+=.6');
  steps.forEach((x,k)=>tl.call(()=>{steps.forEach(y=>y.classList.toggle('run',y===x))},null,'+=.15').to(ticks[k],{scale:1,duration:.4,ease:'back.out(2.6)'},'+=.35'));
  return tl.call(()=>steps[3].classList.remove('run'),null,'+=.6').to(ticks,{scale:0,duration:.25,stagger:.05},'+=1.6')},
 // 03: a manager clicks Approve on the custom screen.
 ()=>{const main=panes[2].querySelector('.main'),cur=main.querySelector('.cursor'),req=main.querySelector('.req'),btn=req.querySelector('.ok'),n=panes[2].querySelector('.count');
  const at=()=>({x:btn.offsetLeft+btn.offsetWidth*.6,y:btn.offsetTop+btn.offsetHeight*.55});
  return gsap.timeline({repeat:-1,repeatDelay:.3}).call(()=>{req.classList.remove('done');n.textContent=2})
   .set(cur,{x:()=>main.offsetWidth*.35,y:()=>main.offsetHeight+10,autoAlpha:0})
   .to(cur,{autoAlpha:1,duration:.3},'+=.4').to(cur,{x:()=>at().x,y:()=>at().y,duration:1.1,ease:'power2.inOut'})
   .to(btn,{scale:.93,duration:.12}).to(cur,{scale:.85,duration:.12},'<').call(()=>{req.classList.add('done');n.textContent=1})
   .to([btn,cur],{scale:1,duration:.3,ease:'back.out(3)'})
   .to(cur,{autoAlpha:0,x:'+=40',y:'+=30',duration:.5},'+=.5').to({}, {duration:2})},
];
let loop,wait,inView=true;
// Stop any demo and put every panel back in its finished state.
function resetDemos(){
 loop?.kill();wait?.kill();loop=wait=null;
 flow.querySelectorAll('.queue li,.cursor,.chain i,.btns .ok').forEach(x=>gsap.set(x,{clearProps:'all'}));
 flow.querySelectorAll('.hit,.run,.done').forEach(x=>x.classList.remove('hit','run','done'));
 flow.querySelectorAll('.count').forEach((x,k)=>x.textContent=k?2:3);
}
function startLoop(i,delay){
 resetDemos();
 if(quiet)return;
 const tl=loop=loops[i]().pause();
 wait=gsap.delayedCall(delay,()=>inView&&tl.play());
}
new IntersectionObserver(([e])=>{inView=e.isIntersecting;if(loop&&!wait?.isActive())inView?loop.play():loop.pause()}).observe(flow);
function fitPanes(i,t){gsap.to(paneBox,{height:panes[i].offsetHeight,duration:t,ease:'power3.inOut',overwrite:true})}
new ResizeObserver(()=>active>=0&&fitPanes(active,0)).observe(flow);
function showPane(i,prev){
 const next=panes[i],old=panes[prev];
 panes.forEach(p=>p.classList.toggle('on',p===next||p===old));
 gsap.killTweensOf([...panes,...flow.querySelectorAll('.it')]);
 panes.forEach(p=>{if(p!==next&&p!==old)gsap.set(p,{autoAlpha:0})});
 resetDemos();
 if(quiet||!window.initialized||!old){panes.forEach(p=>{p.classList.toggle('on',p===next);gsap.set(p,{autoAlpha:p===next?1:0,y:0})});gsap.set(flow.querySelectorAll('.it'),{clearProps:'all'});fitPanes(i,0);startLoop(i,.6);return}
 const dir=i>prev?1:-1;
 gsap.to(old,{autoAlpha:0,y:-18*dir,duration:.35,ease:'power2.in',onComplete:()=>old.classList.remove('on')});
 fitPanes(i,.55);
 gsap.fromTo(next,{autoAlpha:0,y:22*dir},{autoAlpha:1,y:0,duration:.55,delay:.2,ease:'power3.out'});
 gsap.fromTo(next.querySelectorAll('.it'),{opacity:0,y:14},{opacity:1,y:0,duration:.5,delay:.3,stagger:.08,ease:'power3.out'});
 startLoop(i,1.1);
}
function selectLayer(i){
 if(active===i)return;
 const prev=active;active=i;showPane(i,prev);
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
   const target=stackArea.getBoundingClientRect().top+scrollY+(stackArea.offsetHeight-pin.offsetHeight)*stops[i];
   window.scrollTo({top:target,behavior:'smooth'})
 }else{
   selectLayer(i);
 }
});
const flows=[
 [['gmail','Gmail','New lead email','Inquiry received from Alex at Northline.','“Quote for 40 seats”'],['hubspot','HubSpot','Create contact','Alex added to the sales pipeline.','Deal · $18,400'],['slack','Slack','Notify sales','Lead assigned to Maya in #sales.','#sales · @Maya']],
 [['gmail','Gmail','Invoice received','Invoice 1042 found in the billing inbox.','INV-1042 · $3,400'],['googledrive','Google Drive','Save attachment','Invoice 1042 saved to the review folder.','Finance / To review'],['slack','Slack','Request approval','Finance notified. Awaiting manager approval.','@Jordan · Approve?']],
 [['hubspot','HubSpot','Deal closed','Northline marked as a new client.','Northline · Won'],['notion','Notion','Create workspace','Northline project created from the onboarding template.','Onboarding template'],['gmail','Gmail','Draft welcome email','Welcome email drafted for review.','Draft ready']]
],manual=['8 min','12 min','25 min'];
// Isometric "workflow city": one tower per app, joined by roads a data packet drives along.
const U=30,IC=Math.cos(Math.PI/6)*U,IS=U/2,P=(x,y,z=0)=>[(x-y)*IC,(x+y)*IS-z*U];
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' '),poly=(a,c)=>'<polygon class="'+c+'" points="'+pts(a)+'"/>';
const face=(o,a,b)=>'matrix('+[a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],o[0],o[1]].map(n=>+n.toFixed(2)).join(' ')+')';
function box(x,y,z,w,d,h,c,stripes){
 const left=face(P(x,y+d,z),P(x+1,y+d,z),P(x,y+d,z+1)),right=face(P(x+w,y+d,z),P(x+w,y+d-1,z),P(x+w,y+d,z+1));
 let win='';if(stripes)for(const [m,n] of [[left,w],[right,d]])for(let k=.25;k<n-.15;k+=.3)win+='<rect transform="'+m+'" x="'+k.toFixed(2)+'" y=".3" width=".12" height="'+(h-.6).toFixed(2)+'" class="win"/>';
 return poly([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],c+' l')+poly([P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)],c+' r')+poly([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],c+' t')+win
}
const sites=[[0,3],[3,0],[6,-3]],roads=[[[0,3],[3,3],[3,0]],[[3,0],[6,0],[6,-3]]],heights=[1.7,2.5,3.3];
const decor=[['tree',-1.7,4.6],['tree',7.4,1.6],['tree',7.5,-4.6],['tree',2.2,-4.7],['tree',-2,1.2],['tree',4.6,4.6],
 ['block',-.2,-4.9,1.6,1,.9],['block',6.4,2.4,1.3,1.3,1.3],['block',-2.2,-1,.9,.9,.5],['block',1.3,.3,.8,.8,.6],['block',3.3,-4.8,.8,1.3,.7]];
function cityScene(i){
 const f=flows[i],plate=[-2.4,-5.4,10.6,10.8];let road='',lines='',items=[];
 items.push(...decor.map(([k,x,y,w,d,h])=>k==='tree'?[x+y,'<g class="tree"><ellipse class="shade" cx="'+P(x,y)[0]+'" cy="'+P(x,y)[1]+'" rx="'+(.5*IC).toFixed(1)+'" ry="'+(.5*IS).toFixed(1)+'"/><line x1="'+P(x,y)[0]+'" y1="'+P(x,y)[1]+'" x2="'+P(x,y,.55)[0]+'" y2="'+P(x,y,.55)[1]+'"/><circle cx="'+P(x,y,.95)[0]+'" cy="'+P(x,y,.95)[1].toFixed(1)+'" r="'+(.42*U).toFixed(1)+'"/></g>']:[x+w/2+y+d/2,'<g class="block">'+box(x,y,0,w,d,h,'bk',1)+'</g>']));
 sites.forEach(([x,y],j)=>{const h=heights[j],z=.2+h,tp=P(x-.7,y-.7,z);
  items.push([x+y+.5,'<g class="site" data-j="'+j+'">'+box(x-1.1,y-1.1,0,2.2,2.2,.2,'pad')+'<g class="tower">'+box(x-.7,y-.7,.2,1.4,1.4,h,'tw',1)+
   '<g transform="'+face(tp,P(x+.3,y-.7,z),P(x-.7,y+.3,z))+'"><use href="#i-'+f[j][0]+'" class="logo" x=".3" y=".3" width=".8" height=".8"/></g>'+
   '<ellipse class="ring" cx="'+P(x,y,z)[0]+'" cy="'+P(x,y,z)[1].toFixed(1)+'" rx="'+(.9*IC).toFixed(1)+'" ry="'+(.9*IS).toFixed(1)+'"/></g></g>'])});
 for(const r of roads){
  for(let k=1;k<r.length;k++){const [a,b]=[r[k-1],r[k]],x0=Math.min(a[0],b[0])-.45,y0=Math.min(a[1],b[1])-.45;
   road+=poly([P(x0,y0),P(Math.max(a[0],b[0])+.45,y0),P(Math.max(a[0],b[0])+.45,Math.max(a[1],b[1])+.45),P(x0,Math.max(a[1],b[1])+.45)],'road')}
  lines+='<polyline class="dash" points="'+pts(r.map(p=>P(...p)))+'"/><polyline class="sig" pathLength="1" points="'+pts(r.map(p=>P(...p)))+'"/>'}
 const ln=(a,b)=>'<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>';let grid='';
 for(let k=1;k<plate[2];k++)grid+=ln(P(plate[0]+k,plate[1]),P(plate[0]+k,plate[1]+plate[3]));
 for(let k=1;k<plate[3];k++)grid+=ln(P(plate[0],plate[1]+k),P(plate[0]+plate[2],plate[1]+k));
 const [l]=P(plate[0],plate[1]+plate[3]),[r]=P(plate[0]+plate[2],plate[1]),top=Math.min(P(plate[0],plate[1])[1],...sites.map(([x,y],j)=>P(x,y,.2+heights[j])[1]-112))-10,bot=P(plate[0]+plate[2],plate[1]+plate[3],-.5)[1]+30;
 const vb=[l-10,top,r-l+20,bot-top];
 const svg='<svg viewBox="'+vb.join(' ')+'" aria-hidden="true"><g class="world"><g class="cloud"><ellipse cx="'+P(7,-6,4)[0]+'" cy="'+P(7,-6,4)[1]+'" rx="46" ry="13"/><ellipse cx="'+(P(7,-6,4)[0]+24)+'" cy="'+(P(7,-6,4)[1]-10)+'" rx="28" ry="14"/></g>'+
  box(plate[0],plate[1],-.5,plate[2],plate[3],.5,'plate')+'<g class="gridlines">'+grid+'</g>'+road+lines+
  items.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')+'<g class="packet">'+box(-.28,-.28,0,.56,.56,.42,'pk')+'</g>'+
  '<g class="cloud c2"><ellipse cx="'+P(-2,4,5)[0]+'" cy="'+P(-2,4,5)[1]+'" rx="38" ry="11"/><ellipse cx="'+(P(-2,4,5)[0]-18)+'" cy="'+(P(-2,4,5)[1]-8)+'" rx="22" ry="12"/></g></g></svg>';
 const tags=f.map(([,app,action,,out],j)=>{const [x,y]=sites[j],p=P(x,y,.2+heights[j]);
  return '<li class="tag" style="left:'+((p[0]-vb[0])/vb[2]*100).toFixed(2)+'%;top:'+((p[1]-vb[1])/vb[3]*100).toFixed(2)+'%"><small>0'+(j+1)+' · '+app+'</small><strong>'+action+'</strong><span class="out">'+out+'</span></li>'}).join('');
 return svg+'<ol class="tags">'+tags+'</ol>'
}
// The demo cycles through all three workflows while it is on screen.
let current=0,tl,amb,demoPaused=false,demoSeen=false;const choices=all('#choices button'),prog=all('#choices .prog'),run=$('#run'),log=$('.readout'),count=$('#count'),city=$('.city');
const step=j=>{city.querySelectorAll('.site')[j].classList.add('done');city.querySelectorAll('.tag')[j].classList.add('done');log.textContent=flows[current][j][3];count.textContent='0'+(j+1)+' / 03'};
const at=(r,t)=>{const segs=r.slice(1).map((b,k)=>[r[k],b,Math.abs(b[0]-r[k][0])+Math.abs(b[1]-r[k][1])]),L=segs.reduce((s,x)=>s+x[2],0);let d=1+t*(L-2.1); // start and stop at the pad edges, not inside the towers
 for(const [a,b,n] of segs){if(d<=n||b===r.at(-1)){const u=Math.min(1,d/n);return P(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)}d-=n}};
function choose(i){
 tl?.kill();amb?.revert();current=i;
 choices.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));gsap.set(prog,{scaleX:0});
 $('#saved').innerHTML='<span>By hand ~'+manual[i]+'</span><span>Automated 4 s</span>';
 city.innerHTML=cityScene(i);run.hidden=quiet;
 const sigs=city.querySelectorAll('.sig'),pk=city.querySelector('.packet');
 gsap.set(pk,{autoAlpha:0});
 if(quiet){[0,1,2].forEach(step);gsap.set(sigs,{strokeDashoffset:0});return}
 log.textContent='Waiting for a trigger…';count.textContent='00 / 03';
 amb=gsap.context(()=>{
  gsap.from(city.querySelectorAll('.tower'),{scaleY:0,transformOrigin:'50% 100%',duration:.8,ease:'power3.out',stagger:.12});
  gsap.from(city.querySelectorAll('.block,.tree'),{y:-14,opacity:0,duration:.6,ease:'power2.out',stagger:.025});
  gsap.to(city.querySelector('.world'),{y:-6,duration:3.2,ease:'sine.inOut',repeat:-1,yoyo:true});
  gsap.to(city.querySelectorAll('.cloud'),{x:i=>i?-26:30,duration:9,ease:'sine.inOut',repeat:-1,yoyo:true});
 });
 tl=gsap.timeline({paused:true,onComplete:()=>choose((i+1)%3)}).to({},{duration:1.1});
 [0,1,2].forEach(j=>{
  const ring=city.querySelectorAll('.ring')[j],tw=city.querySelectorAll('.tower')[j];
  tl.call(()=>step(j)).fromTo(tw,{y:0},{y:-5,duration:.18,yoyo:true,repeat:1,ease:'power2.out'})
   .fromTo(ring,{scale:.4,opacity:.9,transformOrigin:'50% 50%'},{scale:1.6,opacity:0,duration:.9,ease:'power2.out'},'<');
  if(j<2){const o={t:0};
   tl.set(pk,{autoAlpha:1},'-=.5').to(o,{t:1,duration:1.3,ease:'power1.inOut',onUpdate:()=>{const [x,y]=at(roads[j],o.t);gsap.set(pk,{x,y})}},'<')
    .fromTo(sigs[j],{strokeDashoffset:1},{strokeDashoffset:0,duration:1.3,ease:'power1.inOut'},'<').set(pk,{autoAlpha:0})}
 });
 tl.to({},{duration:2.6}).to(prog[i],{scaleX:1,ease:'none',duration:tl.duration()},0);
 sync()
}
function sync(){
 run.innerHTML=icon(demoPaused?'play':'pause')+(demoPaused?'Play':'Pause');
 if(tl)demoPaused||!demoSeen?tl.pause():tl.play()
}
choices.forEach((b,i)=>b.onclick=()=>choose(i));
run.onclick=()=>{demoPaused=!demoPaused;sync()};
new IntersectionObserver(([e])=>{demoSeen=e.isIntersecting;sync()},{threshold:.35}).observe($('.console'));
choose(0);
$('.watch').onclick=()=>{demoPaused=false;setTimeout(()=>choose(current),550)};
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
 document.documentElement.classList.toggle('quiet',quiet);window.motionOff=quiet;
 if(active>=0)startLoop(active,.4);
 choose(current);
 $('#motion').innerHTML=icon(quiet?'play':'pause');$('#motion').setAttribute('aria-label',quiet?'Enable animations':'Pause animations');
 sparks.hidden=quiet;
 resetFlight();
 if(!quiet)animations=gsap.context(()=>{
  gsap.fromTo('#sparks i',{opacity:0},{opacity:'random(.25,.9)',x:'random(22,90)',y:'random(-65,10)',repeat:-1,yoyo:true,duration:'random(1.5,3.3)',stagger:{each:.08,from:'random'}});
  gsap.fromTo(flightState,{position:0},{position:1,ease:'none',onUpdate:renderFlight,scrollTrigger:{
    trigger:'.flight-range',start:'top top',end:()=>'+='+(flightRange.offsetHeight-flightStage.offsetHeight+hero.offsetHeight*.66),
    scrub:.85,invalidateOnRefresh:true,onRefresh:renderFlight,onUpdate:self=>{flightState.velocity=self.getVelocity()}
  }});
  gsap.from(flow,{opacity:0,y:60,scale:.97,ease:'power3.out',scrollTrigger:{trigger:flow,start:'top 92%',end:'top 45%',scrub:.6}});
  if(desktop.matches){
   // Pinned on desktop: each third of the scroll shows one service.
   ScrollTrigger.create({trigger:stackArea,start:'top top',end:()=>'+='+(stackArea.offsetHeight-pin.offsetHeight),onUpdate:self=>selectLayer(Math.min(2,Math.floor(self.progress*3)))});
  }
  all('.wire svg').forEach((svg,i)=>{
   gsap.from(svg.querySelectorAll('path'),{opacity:0,y:26,stagger:.018,duration:.65,scrollTrigger:{trigger:svg,start:'top 95%',end:'bottom 75%',scrub:.5}});
   gsap.to(svg,{rotation:i===2?360:0,y:i===2?0:-8,repeat:-1,yoyo:i!==2,ease:i===2?'none':'sine.inOut',duration:i===2?42:3+i})
  })
 });
 ScrollTrigger.refresh()
}
setup();
// Load-in: the bird glides in from the right and settles. No wingbeat at hero zoom.
if(!quiet&&scrollY<40)gsap.fromTo(flightState,{enter:0},{enter:1,duration:1.6,ease:'power3.out',onUpdate:renderFlight});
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
