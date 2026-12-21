const flightRange=document.querySelector('.flight-range'),flightStage=document.querySelector('.flight-stage'),hero=document.querySelector('.intro');
// phase: wingbeat angle (time-driven). enter/boost: load-in fly-by. velocity: last scroll speed.
const flightState={position:0,panX:0,panY:0,phase:0,enter:1,boost:0,velocity:0};
const plume=document.getElementById('wake'),ctx=plume.getContext('2d'),bird=document.getElementById('portrait'),aura=document.getElementById('halo');
const copy=hero.querySelector('.lead'),controls=hero.querySelector('.controls'),dust=hero.querySelector('#sparks');
let W,H,small,beakHeight,frameWidth,ratio;
const wingbeat=buildKingfisher(bird);
function easeRange(t,a,b){
 const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k);
}
function measureFlight(){
 W=hero.clientWidth;H=hero.clientHeight;small=innerWidth<=780;
 if(small){
  // Phones: the bird sits in its own band under the call to action, clear of the header and the copy.
  const top=copy.offsetTop+copy.offsetHeight+20,zone=Math.max(180,H-top-50);
  frameWidth=Math.min(W*1.2,zone*1.55);beakHeight=top+frameWidth*2/3*.6;
 }else{frameWidth=Math.min(1.08*W,1.98*H);beakHeight=H*.63}
 ratio=Math.min(1.5,devicePixelRatio);
 plume.width=Math.round(W*ratio);plume.height=Math.round(H*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);
 renderFlight();
}
function resetFlight(){
 flightState.position=flightState.panX=flightState.panY=0;
 measureFlight();
}
function flightPose(t){
 // Rotate about the tip of the beak. Keep it moving forward as the camera pulls back.
 const flight=easeRange(t,.035,1.035),pull=easeRange(t,0,.53),end=easeRange(t,.51,1);
 const wide=small?Math.min(W*.94,H*.84):Math.min(W*.70,H*.95);
 const firstBeat=easeRange(t,.04,.26)*(1-easeRange(t,.26,.425));
 const secondBeat=easeRange(t,.48,.64)*(1-easeRange(t,.64,.80));
 const width=frameWidth+(wide-frameWidth)*pull-wide*.46*end-(small?0:firstBeat*Math.min(.12*H,(frameWidth-wide)*.22));
 const travel=small?.102+.035*pull-.285*easeRange(t,.46,1):(W<=1050?.53:.505)*(1-flight)-.145*flight;
 const arrive=1-flightState.enter;
 const x=W*travel+flightState.panX*(1-pull)+W*.55*arrive*arrive;
 const start=beakHeight;
 const middle=H*(small?.59:.574);
 const y=start+(middle-start)*easeRange(t,0,.44)-H*.015*easeRange(t,.43,.98)+H*.053*easeRange(t,.53,.90)-H*(small?.032:.134)*firstBeat-H*(small?.023:.078)*secondBeat+flightState.panY*(1-pull);
 const angle=(.142*easeRange(t,.09,.67)-.11*end)-.1*arrive;
 return {x,y:y-H*.1*arrive,width,angle}
}
function drawWake(t,pose){
 ctx.clearRect(0,0,W,H);
 let energy=easeRange(t,.16,.48)*(1-easeRange(t,.66,.99));
 if(energy<.001)return;
 const {x,y,width,angle}=pose;
  const phase=flightState.phase;
 const bob=(28*Math.cos(phase-.76)-10)/1536;
 const pitch=.041*Math.sin(phase-.72)-.036;
 const stern=.074+bob+pitch*.16;
 const anchorX=x+width*(.449*Math.cos(angle)-stern*Math.sin(angle)),anchorY=y+width*(.449*Math.sin(angle)+stern*Math.cos(angle));
 const len=Math.min(W*1.12,Math.max(100,W-anchorX+64)),height=H*(small?.10:.156);
 const curve=(u,lane)=>anchorY+height*(.27*Math.sin(5*u+3*t)+.52*Math.sin(2*u)+lane*(.09+.83*u)+.21*Math.cos(lane*6+5*t+u*6)*u)*Math.min(1,u*5);
 ctx.globalCompositeOperation='source-over';
 for(let i=0;i<12;i++){
  let lane=(i-5.5)/5.5,ink=i===4||i===7?'255,98,0':'0,184,184';
  const g=ctx.createLinearGradient(anchorX,0,anchorX+len,0);
  for(let [s,a] of [[0,0],[.14,.12],[.32,.57],[.7,.21],[1,0]])g.addColorStop(s,'rgba('+ink+','+a*energy+')');
  ctx.beginPath();
  for(let j=0;j<=64;j++){const u=j/64;ctx.lineTo(anchorX+len*u,curve(u,lane))}
  ctx.strokeStyle=g;ctx.lineWidth=(i%3===0?1.55:.65)*(small?.7:1);ctx.stroke();
  if(i%3===0){ctx.globalAlpha=.1;ctx.lineWidth=9;ctx.stroke();ctx.globalAlpha=1}
 }
 for(let i=0;i<95;i++){
  const u=(i*.61803399+t*.87)%1,px=anchorX+len*u,py=curve(u,Math.sin(i*57.3))+Math.cos(i*3.72)*height*u*.48;
  ctx.globalAlpha=energy*Math.sin(u*Math.PI)**2*(.58+.42*Math.cos(i*13+t*17));
  ctx.fillStyle=i%7===0?'#ff6200':'#0054a6';
  ctx.fillRect(px,py,1+(i%8)*.65,.65+i%3*.48)
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
}
function renderFlight(){
 const t=flightState.position,pose=flightPose(t),{x,y,width,angle}=pose;
 const fade=1-easeRange(t,.56,.957),lead=1-easeRange(t,0,small?.178:.226);
 bird.style.transform='translate3d('+(x-.149*W)+'px,'+(y-W*2/3*.625)+'px,0) rotate('+angle+'rad) scale('+width/W+')';
 bird.style.opacity=fade*Math.min(1,flightState.enter*2.5);
 wingbeat(t,false,flightState.phase,flightState.boost);
 aura.style.opacity=(1-easeRange(t,.04,.57))*.96;
 dust.style.opacity=1-easeRange(t,0,.48);
 copy.style.opacity=lead;copy.style.transform='translate3d(0,'+((small?28:-58)*(1-lead))+'px,0)';
 copy.querySelector('.actions').inert=lead<.07; // keep the h1 readable to screen readers
 controls.style.opacity=1-easeRange(t,.01,.205);controls.inert=t>.19;
 drawWake(t,pose)
}
new ResizeObserver(measureFlight).observe(hero);
// Wings beat on a clock, faster while the page is scrolling, so a paused scroll
// never freezes the bird mid-stroke and a fast flick never makes it flutter.
gsap.ticker.add((time,dt)=>{
 const t=flightState.position;
 if(window.motionOff||(t<=.018&&!flightState.boost)||t>=.96)return;
 const speed=Math.min(1,Math.abs(flightState.velocity)/2600);
 flightState.velocity*=.9;
 // No idle beat while the wings are still opening, or the bird trembles in place.
 flightState.phase+=Math.min(dt,50)/1000*Math.PI*2*(1.25*easeRange(t,.1,.2)+1.6*speed+.9*flightState.boost);
 renderFlight();
});
