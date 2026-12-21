const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const menu=$('.menu'),nav=$('nav');
function toggleMenu(open){
 nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);
 menu.innerHTML=icon(open?'x':'menu')
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
nav.onclick=()=>toggleMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
all('.start').forEach(b=>b.onclick=()=>toggleMenu(false));
gsap.registerPlugin(ScrollTrigger);
let quiet=matchMedia('(prefers-reduced-motion:reduce)').matches, active=-1;
const desktop=matchMedia('(min-width:781px) and (min-height:561px)');
const serviceRows=all('.services article'),stackArea=$('#services'),pin=$('.stage');
// One panel per service. Switching cross-fades the panels, staggers the new one's rows in,
// resizes the frame to fit, then plays that panel's looping demo.
const flow=$('.flow'),paneBox=$('.panes'),panes=all('.pane'),stops=[.17,.5,.83];
const inPane=(i,sel)=>[...panes[i].querySelectorAll(sel)];
const loops=[
 // 01: each raw request comes to the front, is scanned, its key details light up, then it becomes a ticket.
 ()=>{const srcs=inPane(0,'.src'),marks=inPane(0,'mark'),rows=inPane(0,'.tickets li'),n=panes[0].querySelector('.count');
  const order=[2,1,0],front=k=>srcs.forEach((s,j)=>s.dataset.pos=(order.indexOf(j)-k+3)%3);
  const tl=gsap.timeline({repeat:-1,repeatDelay:.2}).set(rows,{clipPath:'inset(-14px 100% -14px -14px)',x:-18,visibility:'hidden'})
   .call(()=>{n.textContent=0;marks.forEach(m=>m.classList.remove('lit'));srcs.forEach(s=>s.classList.add('wip'));front(0)});
  rows.forEach((r,k)=>{const s=srcs[order[k]];
   tl.call(()=>front(k),null,k?'+=.1':'+=.3').call(()=>s.classList.add('scan'),null,'+=.6');
   s.querySelectorAll('mark').forEach((m,j)=>tl.call(()=>m.classList.add('lit'),null,j?'+=.18':'+=.35'));
   tl.call(()=>s.classList.remove('scan'),null,'+=.3').set(r,{visibility:'visible'},'<').to(r,{clipPath:'inset(-14px -14px -14px -14px)',x:0,duration:.6,ease:'power3.out'},'<')
    .from(r.querySelectorAll('.av,.due'),{scale:0,duration:.4,stagger:.08,ease:'back.out(3)'},'<.15').call(()=>n.textContent=k+1,null,'<');});
  return tl.call(()=>srcs.forEach(s=>s.classList.remove('wip')),null,'+=.2').to(rows,{clipPath:'inset(-14px -14px -14px 100%)',x:12,duration:.45,stagger:.06,ease:'power2.in'},'+=2.2').set(rows,{visibility:'hidden'})},
 // 02: the inquiry relays through each app; every hop writes a log line while the clock counts up against doing it by hand.
 ()=>{const p=panes[1],trig=p.querySelector('.trigger'),nodes=inPane(1,'.relay span'),rows=inPane(1,'.log li'),ticks=inPane(1,'.log .icon'),texts=inPane(1,'.log span'),
   fill=p.querySelector('.relayline i'),baton=p.querySelector('.baton'),fast=p.querySelector('.vs .fast'),clock=p.querySelector('.clock'),at=k=>12.5+25*k+'%',
   times=rows.map(r=>parseFloat(r.querySelector('time').textContent.slice(1))),t={v:0},show=()=>{clock.textContent=t.v.toFixed(1)+' s';gsap.set(fast,{scaleX:t.v/times[3]})};
  const tl=gsap.timeline({repeat:-1,repeatDelay:.2}).set(ticks,{scale:0}).set(fill,{scaleX:0}).set(baton,{left:at(0),autoAlpha:0,scale:.4}).set(t,{v:0,onComplete:show})
   .call(()=>{nodes.concat(rows).forEach(x=>{x.classList.remove('hit');x.classList.add('wait')});show()})
   .set(texts,{clipPath:'inset(0 0% 0 0)'})
   .call(()=>trig.classList.add('hit'),null,'+=.2').to(baton,{autoAlpha:1,scale:1,duration:.35,ease:'back.out(2)'},'+=.25').call(()=>trig.classList.remove('hit'),null,'<');
  nodes.forEach((x,k)=>{
   const d=k?.6:.3;
   if(k)tl.to(baton,{left:at(k),duration:d,ease:'power2.inOut'},'+=.3').to(fill,{scaleX:k/3,duration:d,ease:'power2.inOut'},'<');
   tl.to(t,{v:times[k],duration:d,ease:'none',onUpdate:show},'<')
    .call(()=>{nodes.forEach(y=>y.classList.toggle('hit',y===x));x.classList.remove('wait');rows[k].classList.remove('wait')})
    .fromTo(texts[k],{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.5,ease:'power2.out'})
    .to(ticks[k],{scale:1,duration:.4,ease:'back.out(2.6)'},'<.1')});
  return tl.call(()=>nodes[3].classList.remove('hit'),null,'+=.5').to(baton,{autoAlpha:0,scale:.4,duration:.3},'<')
   .to(fast,{scaleY:2.2,duration:.2,yoyo:true,repeat:1,ease:'power1.inOut'},'<')
   .to(texts,{clipPath:'inset(0 100% 0 0)',duration:.35,stagger:.04,ease:'power1.in'},'+=2.6').to(ticks,{scale:0,duration:.3,stagger:.04,ease:'power2.in'},'<')
   .to(fill,{scaleX:0,duration:.5,ease:'power2.inOut'},'<')},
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
 flow.querySelectorAll('.tickets li,.tickets .av,.tickets .due,.cursor,.log .icon,.log span,.relayline i,.baton,.vs i,.btns .ok').forEach(x=>gsap.set(x,{clearProps:'all'}));
 flow.querySelectorAll('.hit,.run,.done,.lit,.scan,.wip,.wait').forEach(x=>x.classList.remove('hit','run','done','lit','scan','wip','wait'));
 flow.querySelectorAll('.src').forEach((x,k)=>x.dataset.pos=2-k);
 flow.querySelector('.clock').textContent='1.2 s';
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
 {manual:'20 min',hops:9,steps:[['gmail','Gmail','New lead email','Inquiry received from Alex at Northline.','“Quote for 40 seats”'],['search','Enrichment','Enrich company','Northline matched: 220 staff, West region.','220 staff · West'],['hubspot','HubSpot','Create contact','Alex added to the sales pipeline.','Deal · $18,400'],['git-branch','Rule','Route by territory','West territory, so the lead goes to Maya.','West → Maya'],['googlecalendar','Google Calendar','Book intro call','Intro call booked for Thursday at 10:00.','Thu · 10:00'],['slack','Slack','Notify sales','Maya pinged in #sales with the full brief.','#sales · @Maya']]},
 {manual:'25 min',hops:8,steps:[['gmail','Gmail','Invoice received','Invoice 1042 found in the billing inbox.','INV-1042 · $3,400'],['scan-line','Reader','Extract details','Vendor, total and PO number read from the PDF.','PO-7781 matched'],['googledrive','Google Drive','Save attachment','Invoice saved to Finance / To review.','Finance / To review'],['googlesheets','Google Sheets','Log in tracker','Row 214 added to the invoice tracker.','Row 214'],['slack','Slack','Request approval','Jordan approved it straight from Slack.','@Jordan · Approved'],['quickbooks','QuickBooks','Schedule payment','Payment scheduled for January 14.','Due Jan 14']]},
 {manual:'45 min',hops:10,steps:[['hubspot','HubSpot','Deal closed','Northline marked as a new client.','Northline · Won'],['file-text','Contract','Send for signature','Contract signed by Alex.','Signed · Alex'],['notion','Notion','Create workspace','Northline project created from the onboarding template.','Onboarding template'],['googlecalendar','Google Calendar','Book kickoff','Kickoff booked for Monday at 9:30.','Mon · 9:30'],['slack','Slack','Open client channel','#client-northline created and the team invited.','#client-northline'],['gmail','Gmail','Send welcome email','Welcome email sent with the kickoff invite.','Sent to Alex']]}
];
// Isometric board: one raised key per app. Each run opens with the tangle of manual copy-paste
// between apps, clears it, then drives a packet down one clean route.
const U=30,IC=Math.cos(Math.PI/6)*U,IS=U/2,P=(x,y,z=0)=>[(x-y)*IC,(x+y)*IS-z*U];
const pts=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' '),poly=(a,c)=>'<polygon class="'+c+'" points="'+pts(a)+'"/>';
const face=(o,a,b)=>'matrix('+[a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],o[0],o[1]].map(n=>+n.toFixed(2)).join(' ')+')';
const ln=(a,b)=>'<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>';
function box(x,y,z,w,d,h,c){
 return poly([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],c+' l')+poly([P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)],c+' r')+poly([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],c+' t')
}
const GAP=3.4,sites=[[0,2],[1,2],[1,1],[2,1],[2,0],[3,0]].map(([x,y])=>[x*GAP,y*GAP]),KEY=1,plate=[-1.6,-1.6,13.4,10];
const tangle=[[0,2],[0,3],[1,4],[2,5],[0,5],[1,3],[2,4],[1,5],[3,5],[0,4]];
const decor=[['tree',-.8,-.8],['tree',1.9,-.5],['tree',11,3.6],['tree',11,7.4],['tree',6.4,7.6],['tree',-.8,3.2],
 ['cube',.2,.4,1.4,1.4,1.1],['cube',8.8,5.8,1.2,1.2,.6],['cube',11,-1.2,.8,.8,.4],['cube',2.8,7.6,.9,.6,.35]];
const pinBase=j=>P(sites[j][0]-.75,sites[j][1]-.75,.12+KEY),pinTop=j=>P(sites[j][0]-.75,sites[j][1]-.75,.12+KEY+.95);
const keyTop=j=>P(...sites[j],.12+KEY);
function cityScene(i){
 const f=flows[i].steps,items=[];let roads='',grid='';
 for(const [k,x,y,w,d,h] of decor)items.push(k==='tree'?[x+y,'<g class="tree" data-d="'+(x+y)+'"><ellipse class="shade" cx="'+P(x,y)[0].toFixed(1)+'" cy="'+P(x,y)[1].toFixed(1)+'" rx="'+(.38*IC).toFixed(1)+'" ry="'+(.38*IS).toFixed(1)+'"/>'+ln(P(x,y),P(x,y,.45))+'<circle cx="'+P(x,y,.75)[0].toFixed(1)+'" cy="'+P(x,y,.75)[1].toFixed(1)+'" r="'+(.32*U).toFixed(1)+'"/></g>']:[x+w/2+y+d/2,'<g class="cube" data-d="'+(x+w/2+y+d/2)+'">'+box(x,y,0,w,d,h,'bk')+'</g>']);
 sites.forEach(([x,y],j)=>{const z=.12+KEY,o=P(x-.75,y-.75,z);
  items.push([x+y+.4,'<g class="site" data-j="'+j+'" data-d="'+(x+y+.4)+'">'+box(x-.95,y-.95,0,1.9,1.9,.12,'pad')+'<g class="key">'+box(x-.75,y-.75,.12,1.5,1.5,KEY,'tw')+
   '<g transform="'+face(o,P(x+.25,y-.75,z),P(x-.75,y+.25,z))+'"><use href="#i-'+f[j][0]+'" class="logo" x=".4" y=".4" width=".7" height=".7"/></g>'+
   '<ellipse class="ring" cx="'+P(x,y,z)[0].toFixed(1)+'" cy="'+P(x,y,z)[1].toFixed(1)+'" rx="'+(1*IC).toFixed(1)+'" ry="'+(1*IS).toFixed(1)+'"/></g></g>'])});
 for(let j=1;j<sites.length;j++){const [a,b]=[sites[j-1],sites[j]],x0=Math.min(a[0],b[0])-.4,y0=Math.min(a[1],b[1])-.4,x1=Math.max(a[0],b[0])+.4,y1=Math.max(a[1],b[1])+.4;
  roads+=poly([P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1)],'road')}
 const route=pts(sites.map(p=>P(...p)));
 for(let k=1;k<plate[2];k++)grid+=ln(P(plate[0]+k,plate[1]),P(plate[0]+k,plate[1]+plate[3]));
 for(let k=1;k<plate[3];k++)grid+=ln(P(plate[0],plate[1]+k),P(plate[0]+plate[2],plate[1]+k));
 const arcs=tangle.map(([a,b])=>{const A=keyTop(a),B=keyTop(b),lift=46+Math.abs(b-a)*16;return '<path class="arc" pathLength="1" d="M'+A[0].toFixed(1)+' '+A[1].toFixed(1)+'Q'+((A[0]+B[0])/2).toFixed(1)+' '+(Math.min(A[1],B[1])-lift).toFixed(1)+' '+B[0].toFixed(1)+' '+B[1].toFixed(1)+'"/>'}).join('');
 const [l]=P(plate[0],plate[1]+plate[3]),[r]=P(plate[0]+plate[2],plate[1]),t=Math.min(P(plate[0],plate[1])[1],...sites.map((_,j)=>pinTop(j)[1]-52))-8,b=P(plate[0]+plate[2],plate[1]+plate[3],-.5)[1]+16;
 const vb=[l-12,t,r-l+24,b-t];
 const pct=p=>'left:'+((p[0]-vb[0])/vb[2]*100).toFixed(2)+'%;top:'+((p[1]-vb[1])/vb[3]*100).toFixed(2)+'%';
 const svg='<div class="board"><svg viewBox="'+vb.map(n=>n.toFixed(1)).join(' ')+'" aria-hidden="true"><g class="world">'+
  box(plate[0],plate[1],-.5,plate[2],plate[3],.5,'plate')+'<g class="gridlines">'+grid+'</g><g class="roads">'+roads+'<polyline class="dash" points="'+route+'"/><polyline class="sig" pathLength="1" points="'+route+'"/></g>'+
  items.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('')+'<g class="packet"><g class="pkbody">'+box(-.28,-.28,0,.56,.56,.42,'pk')+'</g></g><g class="pin"><line class="stem"/><circle class="pindot" r="3.5"/></g><g class="arcs">'+arcs+'</g></g></svg>'+
  '<div class="bubble"></div></div>';
 const tags=f.map(([ic,app,action,,out],j)=>'<li class="tag" data-at="'+pct(pinTop(j))+'"><i>'+icon(ic)+'</i><div><small>0'+(j+1)+' · '+app+'</small><strong>'+action+'</strong></div><span class="out">'+out+'</span></li>').join('');
 return svg+'<ol class="tags">'+tags+'</ol>'
}
// The demo cycles through all three workflows while it is on screen.
let current=0,tl,amb,demoPaused=false,demoSeen=false;const choices=all('#choices button'),run=$('#run'),log=$('.readout'),count=$('#count'),city=$('.city'),track=$('.consolehead .track i');
function step(j){
 const tags=city.querySelectorAll('.tag');city.querySelector('.site[data-j="'+j+'"]').classList.add('done');
 tags.forEach((t,k)=>{t.classList.toggle('on',k===j);if(k<=j)t.classList.add('done')});
 log.textContent=flows[current].steps[j][3];count.textContent='0'+(j+1)+' / 06';
 const b=city.querySelector('.bubble'),[r0,r1]=pinBase(j),[t0,t1]=pinTop(j);b.textContent=flows[current].steps[j][4];b.setAttribute('style',tags[j].dataset.at);
 city.querySelector('.stem').setAttribute('x1',r0);city.querySelector('.stem').setAttribute('y1',r1);city.querySelector('.stem').setAttribute('x2',t0);city.querySelector('.stem').setAttribute('y2',t1);
 city.querySelector('.pindot').setAttribute('cx',r0);city.querySelector('.pindot').setAttribute('cy',r1);
}
// Packet rides segment k from one pad edge to the next, re-slotted in paint order so nearer keys hide it.
function placePacket(pk,k,u){
 const [a,b]=[sites[k],sites[k+1]],f=(.98+u*(GAP-1.96))/GAP,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,[sx,sy]=P(x,y);
 gsap.set(pk,{x:sx,y:sy-Math.sin(u*Math.PI)*3});
 const after=[...pk.parentNode.querySelectorAll(':scope>[data-d]')].find(n=>+n.dataset.d>x+y+.25)||pk.parentNode.querySelector('.pin');
 if(pk.nextSibling!==after)pk.parentNode.insertBefore(pk,after);
}
let chooseId=0;
function choose(i,instant){
 const id=++chooseId,world=city.querySelector('.world');tl?.kill();
 choices.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 if(world&&!instant&&!quiet){amb?.revert();gsap.to(city.querySelectorAll('.world,.bubble'),{autoAlpha:0,y:18,duration:.32,ease:'power2.in'});gsap.to(city.querySelectorAll('.tag'),{autoAlpha:0,x:-10,duration:.25,stagger:.02});gsap.delayedCall(.36,()=>id===chooseId&&build(i));return}
 build(i)
}
function build(i){
 amb?.revert();current=i;
 $('#saved').innerHTML='<span>By hand ~'+flows[i].manual+'</span><span>'+flows[i].hops+' copy-pastes</span><span>Automated in seconds</span>';
 city.innerHTML=cityScene(i);run.hidden=quiet;
 const $c=s=>city.querySelectorAll(s),sig=city.querySelector('.sig'),pk=city.querySelector('.packet'),bubble=city.querySelector('.bubble'),pin=city.querySelector('.pin'),body=city.querySelector('.pkbody');
 const keyOf=j=>city.querySelector('.site[data-j="'+j+'"] .key'),keys=sites.map((_,j)=>keyOf(j));
 gsap.set(pk,{autoAlpha:0});gsap.set(track,{scaleX:0});
 if(quiet){sites.forEach((_,j)=>step(j));$c('.tag').forEach(t=>t.classList.remove('on'));gsap.set(sig,{strokeDashoffset:0});gsap.set($c('.arc'),{autoAlpha:0});gsap.set([bubble,pin],{autoAlpha:0});gsap.set(track,{scaleX:1});return}
 log.textContent='Waiting for a trigger…';count.textContent='00 / 06';
 gsap.set($c('.arc'),{strokeDashoffset:1});gsap.set(city.querySelector('.roads'),{autoAlpha:.15});gsap.set([bubble,pin],{autoAlpha:0});
 amb=gsap.context(()=>{
  gsap.from(city.querySelector('.world'),{y:24,autoAlpha:0,duration:.6,ease:'power3.out'});
  gsap.from(keys,{y:-46,autoAlpha:0,duration:.75,ease:'bounce.out',stagger:.08,delay:.15});
  gsap.from($c('.tree,.cube'),{scale:0,transformOrigin:'50% 100%',duration:.5,ease:'back.out(2)',stagger:.03,delay:.35});
  gsap.from($c('.tag'),{autoAlpha:0,x:14,duration:.45,stagger:.05,ease:'power2.out'});
  gsap.to(city.querySelector('.world'),{y:-5,duration:3.4,ease:'sine.inOut',repeat:-1,yoyo:true});
 });
 // 1) the manual tangle, 2) it clears, 3) one route runs step by step.
 tl=gsap.timeline({paused:true,onComplete:()=>choose((i+1)%3)})
  .call(()=>{log.textContent='By hand: '+flows[i].hops+' copy-pastes between 6 apps.'},null,.9)
  .to($c('.arc'),{strokeDashoffset:0,duration:.6,ease:'power1.inOut',stagger:.09},.9)
  .to(keys,{x:'random(-2,2)',duration:.06,repeat:5,yoyo:true,ease:'none'},'-=.5').set(keys,{x:0})
  .to($c('.arc'),{strokeDashoffset:-1,duration:.55,stagger:.04,ease:'power2.in'},'+=.6').set($c('.arc'),{autoAlpha:0})
  .call(()=>{log.textContent='SameStack turns it into one route.'})
  .to(city.querySelector('.roads'),{autoAlpha:1,duration:.5},'<');
 sites.forEach((_,j)=>{
  const key=keys[j],ring=key.querySelector('.ring');
  // Keycap press: down, light up, spring back; then the pin and data bubble pop.
  tl.to(key,{y:5,duration:.12,ease:'power2.in'},j?'>':'+=.3').call(()=>step(j)).to(key,{y:0,duration:.5,ease:'elastic.out(1,.45)'})
   .fromTo(ring,{scale:.4,opacity:.9,transformOrigin:'50% 50%'},{scale:1.8,opacity:0,duration:.8,ease:'power2.out'},'<')
   .fromTo(pin,{autoAlpha:0},{autoAlpha:1,duration:.2},'<')
   .fromTo(bubble,{autoAlpha:0,scale:.7,y:6},{autoAlpha:1,scale:1,y:0,duration:.35,ease:'back.out(2.2)'},'<');
  if(j<sites.length-1){const o={u:0};
   tl.call(()=>placePacket(pk,j,0),null,'-=.15').set(pk,{autoAlpha:1},'<').fromTo(body,{scale:0,transformOrigin:'50% 100%'},{scale:1,duration:.2,ease:'back.out(3)'},'<')
    .to(o,{u:1,duration:.8,ease:'power1.inOut',onUpdate:()=>placePacket(pk,j,o.u)},'<')
    .to(sig,{strokeDashoffset:1-(j+1)/5,duration:.8,ease:'power1.inOut'},'<')
    .to(body,{scale:0,duration:.15,ease:'power2.in'},'-=.12').set(pk,{autoAlpha:0})}
 });
 // Finale: a wave across the keys and a glow along the route.
 tl.call(()=>{$c('.tag').forEach(t=>t.classList.remove('on'));log.textContent='Done. 6 apps, one flow, no copy-paste.'},null,'+=.5')
  .to([bubble,pin],{autoAlpha:0,duration:.25},'<')
  .to(keys,{y:-8,duration:.22,yoyo:true,repeat:1,ease:'sine.inOut',stagger:.07},'<')
  .fromTo(sig,{opacity:1},{opacity:.45,duration:.3,yoyo:true,repeat:3},'<')
  .to({},{duration:1.6});
 tl.fromTo(track,{scaleX:0},{scaleX:1,ease:'none',duration:tl.duration()},0);
 sync()
}
function sync(){
 run.innerHTML=icon(demoPaused?'play':'pause')+(demoPaused?'Play':'Pause');
 if(tl)demoPaused||!demoSeen?tl.pause():tl.play()
}
choices.forEach((b,i)=>b.onclick=()=>choose(i));
run.onclick=()=>{demoPaused=!demoPaused;sync()};
new IntersectionObserver(([e])=>{demoSeen=e.isIntersecting;sync()},{threshold:.35}).observe($('.console'));
choose(0,true);
$('.watch').onclick=()=>{demoPaused=false;setTimeout(()=>choose(current,true),550)};
all('details').forEach(d=>d.addEventListener('toggle',()=>{
 if(d.open&&!quiet)Motion.animate(d.querySelector('p'),{opacity:[0,1],y:[-7,0]},{duration:.32})
}));
// How it works: three small scenes that each loop one idea.
const svgEl='<svg viewBox="0 0 320 200" aria-hidden="true">',
 nodeSvg=(x,y,ic,c='')=>'<g class="pnode '+c+'" transform="translate('+x+' '+y+')"><rect x="-13" y="-13" width="26" height="26" rx="7"/><use href="#i-'+ic+'" x="-7" y="-7" width="14" height="14"/></g>',
 pill=(x,y,t,c)=>{const w=t.length*6.1+16;return '<g class="ppill '+c+'" transform="translate('+x+' '+y+')"><rect x="'+(-w/2)+'" y="-9" width="'+w+'" height="18" rx="9"/><text y="3.3" text-anchor="middle">'+t+'</text></g>'};
const pIcons=['mail','user-check','file-text','calendar','send'];
const mapNodes=[[36,150],[100,62],[168,128],[226,52],[286,140]];
// Scene 2 in isometric: a conveyor through three test gates, a branch to a "held" tray.
const TU=18,TC=Math.cos(Math.PI/6)*TU,Q=(x,y,z=0)=>[74+(x-y)*TC,58+(x+y)*TU/2-z*TU];
const qb=(x,y,z,w,d,h,c)=>poly([Q(x,y+d,z),Q(x+w,y+d,z),Q(x+w,y+d,z+h),Q(x,y+d,z+h)],c+' l')+poly([Q(x+w,y,z),Q(x+w,y+d,z),Q(x+w,y+d,z+h),Q(x+w,y,z+h)],c+' r')+poly([Q(x,y,z+h),Q(x+w,y,z+h),Q(x+w,y+d,z+h),Q(x,y+d,z+h)],c+' t');
const GATES=[2.2,4.6,7],BR=8.1,PASS=[10.2,0],HELD=[BR,3.4],BELTZ=.22;
const qline=(a,b,c)=>'<line class="'+c+'" x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b[0].toFixed(1)+'" y2="'+b[1].toFixed(1)+'"/>';
function testScene(){
 const post=(gx,y)=>qb(gx-.15,y,0,.3,.3,1.75,'post');
 const cases=['Normal','Missing info','Duplicate'].map(t=>{const w=t.length*6.1+16,[lx,ly]=Q(0,0,2.15);
  return ['<g class="tcase"><g class="cube">'+qb(-.3,-.3,BELTZ,.6,.6,.55,'cb')+'</g></g>','<g class="tlabel"><rect x="'+(lx-w/2).toFixed(1)+'" y="'+(ly-9).toFixed(1)+'" width="'+w.toFixed(1)+'" height="18" rx="9"/><text x="'+lx.toFixed(1)+'" y="'+(ly+3.5).toFixed(1)+'" text-anchor="middle">'+t+'</text></g>']});
 const tag=(p,t,c)=>'<text class="traytag '+c+'" x="'+Q(...p,1.3)[0].toFixed(1)+'" y="'+Q(...p,1.3)[1].toFixed(1)+'" text-anchor="middle">'+t+'</text>';
 return svgEl+'<g class="iso">'+GATES.map(g=>'<g class="gate back" data-g="'+g+'">'+post(g,-.95)+'</g>').join('')+
  qb(-.4,-.5,0,10,1,BELTZ,'belt')+qb(BR-.5,.5,0,1,2.3,BELTZ,'belt')+qline(Q(-.4,0,BELTZ),Q(9.6,0,BELTZ),'beltline')+qline(Q(BR,.5,BELTZ),Q(BR,2.8,BELTZ),'beltline')+
  qb(PASS[0]-.9,PASS[1]-.9,0,1.8,1.8,.3,'tray ok')+qb(HELD[0]-.9,HELD[1]-.6,0,1.8,1.8,.3,'tray held')+
  '<g class="cases">'+cases.map(x=>x[0]).join('')+'</g>'+GATES.map((g,k)=>'<g class="gate" data-k="'+k+'">'+post(g,.65)+qb(g-.15,-.95,1.75,.3,1.9,.24,'beam')+'</g>').join('')+
  '<g class="front"></g>'+tag([PASS[0]+.6,PASS[1]-.6],'Passed 0','ok')+tag([HELD[0]-.2,HELD[1]+1.6],'Held 0','held')+'<g class="tlabels">'+cases.map(x=>x[1]).join('')+'</g>'+
  '</g><text class="ptally" x="160" y="190" text-anchor="middle">0 of 3 cases run</text></svg>';
}
// Cases are drawn at the origin and moved in screen space; on the branch they move above the gates.
const putCase=(el,x,y,z=0)=>{const [a,b]=Q(x,y,z),[a0,b0]=Q(0,0);gsap.set([el,el.label],{x:a-a0,y:b-b0})};
const setLabel=(lab,t)=>{const tx=lab.querySelector('text'),r=lab.querySelector('rect'),w=t.length*6.1+16;tx.textContent=t;r.setAttribute('width',w);r.setAttribute('x',+tx.getAttribute('x')-w/2)};
const linkLabels=s=>{const l=s.querySelectorAll('.tlabel');s.querySelectorAll('.tcase').forEach((el,k)=>el.label=l[k])};
const restSpots=[[PASS[0]-.4,PASS[1]+.35,.08],[PASS[0]+.4,PASS[1]-.35,.08],[HELD[0],HELD[1],.08]];
function testStatic(s){
 linkLabels(s);const c=s.querySelectorAll('.tcase'),front=s.querySelector('.front');
 c.forEach((el,k)=>{putCase(el,...restSpots[k]);gsap.set(el.label,{autoAlpha:0});gsap.set(el,{autoAlpha:1})});
 c[2].classList.add('held');c[2].label.classList.add('held');front.append(c[2]);
 s.querySelector('.traytag.ok').textContent='Passed 2';s.querySelector('.traytag.held').textContent='Held 1';
 s.querySelector('.ptally').textContent='2 passed · 1 held for review';
}
function testLoop(s){
 linkLabels(s);const c=[...s.querySelectorAll('.tcase')],gates=[...s.querySelectorAll('.gate[data-k]')],front=s.querySelector('.front'),cases=s.querySelector('.cases'),
  tally=s.querySelector('.ptally'),ok=s.querySelector('.traytag.ok'),held=s.querySelector('.traytag.held');
 const flash=(k,cls)=>()=>{gates[k].classList.add(cls)},clear=k=>()=>gates[k].classList.remove('pass','catch');
 const ride=(tl,el,o,to,dur)=>tl.to(o,{x:to,duration:dur,ease:'none',onUpdate:()=>putCase(el,o.x,o.y,o.z)});
 const tl=gsap.timeline({repeat:-1,paused:true}).call(()=>{c.forEach(el=>{cases.append(el);(el.classList.remove('held'),el.label.classList.remove('held'));setLabel(el.label,el.dataset.t||el.label.querySelector('text').textContent)});
   c.forEach(el=>el.dataset.t??=el.label.querySelector('text').textContent);gates.forEach(g=>g.classList.remove('pass','catch'));tally.textContent='0 of 3 cases run';ok.textContent='Passed 0';held.textContent='Held 0'})
  .set(c,{autoAlpha:0}).set(c.map(el=>el.label),{autoAlpha:0});
 c.forEach((el,k)=>{
  const o={x:-.2,y:0,z:1.6};
  tl.call(()=>putCase(el,o.x,o.y,o.z)).set([el,el.label],{autoAlpha:1}).to(o,{z:0,duration:.35,ease:'bounce.out',onUpdate:()=>putCase(el,o.x,o.y,o.z)});
  let x=-.2;
  GATES.forEach((g,gi)=>{
   ride(tl,el,o,g,(g-x)*.16);x=g;
   if(k===1&&gi===1){tl.call(flash(gi,'catch')).to({},{duration:.45}).call(()=>{gates[gi].classList.remove('catch');gates[gi].classList.add('pass');setLabel(el.label,'Asked for PO ✓')}).to({},{duration:.35}).call(clear(gi))}
   else if(k===2&&gi===2){tl.call(flash(gi,'catch')).call(()=>{(el.classList.add('held'),el.label.classList.add('held'));setLabel(el.label,'Duplicate · held')}).to({},{duration:.5})}
   else tl.call(flash(gi,'pass')).to({},{duration:.18}).call(clear(gi));
  });
  if(k<2){ride(tl,el,o,restSpots[k][0],(restSpots[k][0]-x)*.16);tl.to(o,{y:restSpots[k][1],z:.08,duration:.25,onUpdate:()=>putCase(el,o.x,o.y,o.z)})
    .to(el.label,{autoAlpha:0,duration:.25}).call(()=>{ok.textContent='Passed '+(k+1);tally.textContent=(k+1)+' of 3 · passed'})}
  else{ride(tl,el,o,BR,(BR-x)*.16).call(()=>{front.append(el);clear(2)()})
    .to(o,{y:HELD[1],z:.08,duration:.75,ease:'none',onUpdate:()=>putCase(el,o.x,o.y,o.z)})
    .to(el.label,{autoAlpha:0,duration:.25}).call(()=>{held.textContent='Held 1';tally.textContent='2 passed · 1 held for review'})}
 });
 tl.to({},{duration:1.8}).to([...c,...c.map(el=>el.label)],{autoAlpha:0,duration:.35});
 tl.belt=gsap.fromTo(s.querySelectorAll('.beltline'),{strokeDashoffset:0},{strokeDashoffset:-14,duration:.6,ease:'none',repeat:-1,paused:true});
 return tl
}
function processScenes(){
 const sc=all('.phase .pscene');
 sc[0].innerHTML=svgEl+'<g transform="translate(0 12)"><path class="messy" d="M36 150C62 40 150 196 100 62C72 8 214 62 168 128C140 188 256 168 226 52C214 6 306 46 286 140"/>'+
  '<circle class="pring" cx="168" cy="128" r="19"/>'+mapNodes.map(([x,y],k)=>nodeSvg(x,y,pIcons[k],k===2?'person':'')).join('')+
  pill(100,34,'waits 2 days','stall')+pill(226,24,'waits 4 hours','stall')+pill(168,160,'needs a person','who')+'<circle class="tracer" r="4.5"/></g></svg>';
 sc[1].innerHTML=testScene();
 sc[2].innerHTML=svgEl+'<rect class="ppanel" x="34" y="20" width="252" height="160" rx="14"/><text class="ptitle" x="52" y="46">Lead routing</text><text class="pstate" x="52" y="62">Paused</text>'+
  '<g class="toggle" transform="translate(234 34)"><rect width="36" height="20" rx="10"/><circle cx="10" cy="10" r="7"/></g>'+
  '<line class="mini" x1="58" y1="100" x2="262" y2="100"/>'+[58,109,160,211,262].map(x=>'<circle class="mdot" cx="'+x+'" cy="100" r="4"/>').join('')+
  [0,1,2].map(()=>'<circle class="pulse" cx="58" cy="100" r="3.5"/>').join('')+
  '<text class="plabel" x="52" y="140">Runs today</text><text class="pcount" x="52" y="164">0</text>'+
  '<g class="team"><circle cx="230" cy="156" r="10"/><text x="230" y="159" text-anchor="middle">MA</text><circle cx="247" cy="156" r="10"/><text x="247" y="159" text-anchor="middle">JL</text></g><text class="plabel" x="262" y="140" text-anchor="end">Owned by your team</text>'+
  '<path class="pcursor" d="M0 0L0 15L4 11L7 18L10 17L7 10L12 10Z"/></svg>';
}
processScenes();
// Final (static) state, used for reduced motion and as the end of each loop.
function processStatic(){
 const sc=all('.phase .pscene');
 gsap.set(sc[0].querySelectorAll('.ppill'),{autoAlpha:1,scale:1});gsap.set(sc[0].querySelector('.tracer'),{autoAlpha:0});
 testStatic(sc[1]);
 sc[2].classList.add('is-live');sc[2].querySelector('.pstate').textContent='Live';sc[2].querySelector('.pcount').textContent='27';gsap.set(sc[2].querySelector('.toggle circle'),{attr:{cx:26}});gsap.set(sc[2].querySelector('.pcursor'),{autoAlpha:0});gsap.set(sc[2].querySelectorAll('.pulse'),{autoAlpha:0});
}
function processLoops(){
 const sc=all('.phase .pscene'),loops=[];
 // 1: a tracer wanders the current process and stalls where work waits.
 {const s=sc[0],path=s.querySelector('.messy'),dot=s.querySelector('.tracer'),pills=s.querySelectorAll('.ppill'),ring=s.querySelector('.pring'),L=path.getTotalLength();
  const at=[0,0,0,0,0],best=[1/0,1/0,1/0,1/0,1/0];for(let l=0;l<=L;l+=3){const p=path.getPointAtLength(l);mapNodes.forEach(([x,y],k)=>{const d=Math.hypot(p.x-x,p.y-y);if(d<best[k]){best[k]=d;at[k]=l}})}
  const o={l:0},move=()=>{const p=path.getPointAtLength(o.l);gsap.set(dot,{attr:{cx:p.x,cy:p.y}})};
  const tl=gsap.timeline({repeat:-1,paused:true}).set(pills,{autoAlpha:0,scale:.6,transformOrigin:'50% 50%'}).set(o,{l:0,onComplete:move}).set(ring,{opacity:0}).to(dot,{autoAlpha:1,duration:.2});
  [[1,0],[2,2],[3,1],[4,-1]].forEach(([k,p])=>{tl.to(o,{l:at[k],duration:1.1,ease:'sine.inOut',onUpdate:move});
   if(p>=0)tl.to(pills[p],{autoAlpha:1,scale:1,duration:.35,ease:'back.out(2.4)'}).to(p===2?ring:pills[p],p===2?{opacity:1,scale:1.15,transformOrigin:'50% 50%',duration:.4,yoyo:true,repeat:1}:{scale:1.08,duration:.25,yoyo:true,repeat:1},'<').to({},{duration:.5})});
  tl.to({},{duration:1.4}).to([dot,...pills],{autoAlpha:0,duration:.35});loops.push(tl)}
 // 2: cases ride the test line; the duplicate is caught and held.
 loops.push(testLoop(sc[1]));
 // 3: your team flips it live and runs tick up.
 {const s=sc[2],cur=s.querySelector('.pcursor'),knob=s.querySelector('.toggle circle'),state=s.querySelector('.pstate'),n=s.querySelector('.pcount'),pulses=s.querySelectorAll('.pulse'),k={v:0};
  const tl=gsap.timeline({repeat:-1,paused:true}).call(()=>{s.classList.remove('is-live');state.textContent='Paused';n.textContent='0'}).set(knob,{attr:{cx:10}}).set(pulses,{autoAlpha:0,attr:{cx:58}}).set(k,{v:0}).set(cur,{x:150,y:178,autoAlpha:1})
   .to(cur,{x:248,y:42,duration:.9,ease:'power2.inOut'},'+=.3').to(cur,{scale:.82,duration:.1,yoyo:true,repeat:1,transformOrigin:'0 0'})
   .call(()=>{s.classList.add('is-live');state.textContent='Live'}).to(knob,{attr:{cx:26},duration:.25,ease:'power2.out'},'<')
   .to(cur,{x:300,y:200,autoAlpha:0,duration:.6,ease:'power2.in'},'+=.2')
   .to(pulses,{autoAlpha:1,duration:.1,stagger:.45},'<').to(pulses,{attr:{cx:262},duration:1.3,ease:'none',stagger:{each:.45,repeat:2}},'<')
   .to(k,{v:27,duration:3.2,ease:'power1.out',onUpdate:()=>n.textContent=Math.round(k.v)},'<')
   .to(pulses,{autoAlpha:0,duration:.2}).to({},{duration:1.4});loops.push(tl)}
 return loops
}
let pLoops=[],pObs;
function processSetup(){
 pLoops.forEach(t=>{t.kill();t.belt?.kill()});pObs?.disconnect();processScenes();
 if(quiet){processStatic();return}
 pLoops=processLoops();
 pObs=new IntersectionObserver(es=>es.forEach(e=>{const t=pLoops[[...all('.phase .pscene')].indexOf(e.target)];e.isIntersecting?(t.play(),t.belt?.play()):(t.pause(),t.belt?.pause())}),{threshold:.3});
 all('.phase .pscene').forEach(el=>pObs.observe(el));
}
const sparks=$('#sparks');
for(let i=0;i<34;i++){let el=document.createElement('i');el.style.left=20+Math.random()*67+'%';el.style.top=14+Math.random()*72+'%';sparks.append(el)}
let animations;
function setup(){
 animations?.revert();
 document.documentElement.classList.toggle('quiet',quiet);window.motionOff=quiet;
 if(active>=0)startLoop(active,.4);
 choose(current,true);
 $('#motion').innerHTML=icon(quiet?'play':'pause');$('#motion').setAttribute('aria-label',quiet?'Enable animations':'Pause animations');
 sparks.hidden=quiet;
 resetFlight();
 processSetup();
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
  // The route between phases fills as you scroll; each marker lights when reached.
  const marks=all('.phase .mark b'),rails=all('.phase .rail i'),flat=matchMedia('(max-width:900px)').matches,ptl=gsap.timeline({scrollTrigger:{trigger:'.phases',start:'top 75%',end:flat?'bottom 70%':'top 25%',scrub:.6}});
  marks.forEach((m,k)=>{ptl.to(m,{backgroundColor:'#003D43',color:'#FFF5E8',borderColor:'#003D43',duration:.15});if(rails[k])ptl.fromTo(rails[k],flat?{scaleY:0}:{scaleX:0},flat?{scaleY:1,duration:1,ease:'none'}:{scaleX:1,duration:1,ease:'none'})});
  gsap.from('.phase',{opacity:0,y:40,stagger:.12,duration:.8,ease:'power3.out',scrollTrigger:{trigger:'.phases',start:'top 82%'}});
 });
 ScrollTrigger.refresh()
}
setup();
// Load-in: the bird glides in from the right and settles, and the hero copy rises. Runs once the loader has gone.
function intro(){
 if(quiet)return;
 if(scrollY<40)gsap.fromTo(flightState,{enter:0},{enter:1,duration:1.6,ease:'power3.out',onUpdate:renderFlight});
 Motion.animate('.lead > *',{opacity:[0,1],y:[22,0]},{duration:.76,ease:[.16,1,.3,1],delay:Motion.stagger(.085)});
}
if(!quiet){gsap.set('.lead > *',{opacity:0});if(scrollY<40){flightState.enter=0;renderFlight()}}
// Loader: once the page has loaded and the mark has fully stacked in (about 1.1s from first paint), fade it out
// and play the hero intro. Slow connections keep looping until load.
{const loader=$('#loader');let gone=false;
 const leave=()=>{if(gone)return;gone=true;
  if(!loader)return intro();
  gsap.delayedCall(Math.max(0,1.1-performance.now()/1000),()=>{
   gsap.set(loader,{animation:'none',opacity:1});gsap.to(loader,{opacity:0,duration:.45,ease:'power2.out',onComplete:()=>loader.remove()});gsap.delayedCall(.15,intro)})};
 document.readyState==='complete'?leave():addEventListener('load',leave,{once:true})}
$('#motion').onclick=()=>{quiet=!quiet;setup()};
desktop.addEventListener('change',setup);
if(!quiet){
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
