// Orthographic flight rig. Coordinates use the 1536 × 1024 rest pose.
// Each wing has a shoulder, wrist and a flexible outer set of flight feathers.
function buildKingfisher(host) {
 const skin=host.querySelector('img'),canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d',{alpha:true});
 const {sin,cos,PI}=Math, tau=2*PI;
 let ready=false, last=-1;
 const parts={};
 const contours={
  body:'M229 640 Q303 601 429 554 C453 519 515 478 571 464 L556 472 607 457 600 462 656 449 640 461 708 450 691 472 744 458 701 495 764 484 724 514 757 521 738 528 C816 545 831 572 862 604 Q899 645 939 681 L998 758 963 805 902 826 866 815 844 813 827 807 772 797 C666 777 616 743 566 662 Q542 616 421 612 Q316 631 229 640Z',
  distant:'M683 499 L694 451 C694 405 697 384 718 328 L719 356 Q724 320 748 264 L748 289 Q770 216 836 116 Q842 150 816 214 Q874 143 913 70 Q924 96 907 169 Q957 98 979 47 Q1002 122 910 240 Q990 165 1035 90 Q1043 169 958 245 Q1022 197 1070 146 Q1058 245 946 298 Q1023 252 1077 207 Q1065 279 946 332 L980 326 1066 271 Q1003 313 961 330 C895 383 862 430 845 463 L790 534 735 551Z',
  near:'M724 591 C766 552 824 515 851 464 Q885 395 984 323 L1077 263 1062 284 C1141 218 1230 116 1264 47 Q1293 168 1114 285 Q1214 224 1306 150 Q1314 249 1170 325 L1304 260 Q1277 359 1140 409 L1281 353 Q1248 423 1150 448 L1241 434 Q1205 491 1123 498 L1192 500 Q1164 541 1100 545 L1140 554 Q1104 593 1059 588 L1081 603 Q1066 619 1048 619 L1050 624 Q1026 636 999 624 L1006 641 999 654 Q969 661 946 647 L954 672 Q938 686 899 669 L905 688 Q869 684 839 641 L788 625 Q735 632 724 591Z',
  vaneTop:'M894 724L995 754 1012 764 Q1130 807 1166 833 L1107 819 Q1172 847 1206 882 Q1126 869 1037 827 L971 815Z',
  vaneLow:'M879 767L998 826 1103 944 1096 960 Q1059 946 1035 917 L1039 938 Q995 917 970 871 L975 889 954 866 908 840 851 802Z',
  vane:'M881 757L1008 785 Q1114 834 1220 928 Q1178 922 1150 905 L1217 968 Q1162 965 1110 921 L1155 970 Q1124 969 1092 944 L1035 901 972 856 893 796Z'
 };
 const boxes={body:[222,439,802,398],near:[712,40,603,661],distant:[674,37,415,531],vane:[869,746,360,233],vaneTop:[885,712,330,183],vaneLow:[842,758,270,210]};
 function mount(){
  if(ready||!skin.naturalWidth)return;
  for(const [k,d] of Object.entries(contours)){
   const [x,y,w,h]=boxes[k],map=document.createElement('canvas');
   map.width=w;map.height=h;
   const c=map.getContext('2d');
   c.translate(-x,-y);c.clip(new Path2D(d));c.drawImage(skin,0,0);
   parts[k]={map,x,y}
  }
  host.appendChild(canvas);ready=true;
  paint(last<0?0:last,true,lastPhase,lastBoost)
 }
 function draw(key){
  const p=parts[key];ctx.drawImage(p.map,p.x,p.y)
 }
 // Local span runs up along the wing, chord follows the shoulder hinge.
 // Rotate around the body's fore-aft axis, then yaw for the camera.
 const bank=.105,view=.40,cb=cos(bank),sb=sin(bank),cv=cos(view),sv=sin(view);
 function vector(u,v,z,flap){
  const f=u*cv-z*sv,l=u*sv+z*cv;
  const y=v*cos(flap)-l*sin(flap),depth=v*sin(flap)+l*cos(flap);
  const x=f*cv+depth*sv;
  return [x*cb-y*sb,x*sb+y*cb,-f*sv+depth*cv]
 }
 function spar(a,b,w,color){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
 }
 function joint(x,y,r){
  ctx.save();ctx.translate(x,y);
  const g=ctx.createLinearGradient(-r,-r,r,r);
  ['#10171b','#7397a0','#11191d','#050c10','#53777e','#071d26'].forEach((s,i)=>g.addColorStop(i/5,s));
  for(const [radius,fill] of [[r,g],[r*.75,'#031216'],[r*.59,'#00b8b8'],[r*.48,g],[r*.25,'#001618']]){
   ctx.fillStyle=fill;ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.fill()
  }
  ctx.restore()
 }
 function wing(side,phase,amp){
  const near=side===1,ox=near?815:731,oy=near?591:523;
  const key=near?'near':'distant',v1=near?-190:-140;
  const bounds=[145,v1,v1-164,v1-289,-720];
  const depth=[.87,.77,.73,.65],at=[0,0];
  const basis=[];
  for(let i=0;i<4;i++){
   const delay=[0,.21,.39,.54][i];
   const wave=.5*(cos(delay)-cos(phase-delay));
   const recovery=Math.max(0,-sin(phase));
   const stroke=amp*(wave*(1.985+i*.018)+recovery*(i*.073));
   const flap=-side*stroke;
   const U=vector(1,0,-sv/cv,flap),V=vector(0,1,-side*depth[i],flap);
   const sweep=amp*(.44*(.5-.5*cos(phase))-.035*recovery);
   V[0]=V[0]*cos(sweep)-side*V[2]*sin(sweep);
   const v= i===0?0:bounds[i];
   const base=[at[0]-v*V[0],at[1]-v*V[1]];
   at[0]=base[0]+bounds[i+1]*V[0];at[1]=base[1]+bounds[i+1]*V[1];
   basis.push({U,V,base,stroke});
  }
  // A continuous hinge tangent keeps the wrist sealed through the edge-on pose.
  const U=basis[0].U;
  function screen(u,v){
   const i=v>bounds[1]?0:v>bounds[2]?1:v>bounds[3]?2:3;
   const {V,base}=basis[i];
   return [ox+base[0]+U[0]*u+V[0]*v,oy+base[1]+U[1]*u+V[1]*v]
  }
  const stroke=basis[0].stroke,edge=sin(stroke*1.74)**4;
  const bone=near?[[0,0],[108,-130],[178,-196],[260,-294],[351,-410],[419,-546]]:[[0,0],[-11,-130],[29,-242],[92,-364],[177,-492]];
  if(edge>.002){
   ctx.save();ctx.globalAlpha=edge;
   for(let i=bone.length-1;i>0;i--){
    const a=screen(...bone[i-1]),b=screen(...bone[i]);
    const w=Math.max(3,34-i*6)*edge+1;
    spar(a,b,w,'#082732');spar(a,b,.5*w,'#27717a');spar(a,b,1.9,'#6af7ff')
   }
   ctx.restore();
  }
  // The wrist rolls under on recovery. Reverse the depth order at the turn.
  const order=sin(phase)<0?[0,1,2,3]:[3,2,1,0];
  for(const i of order){
   const {V,base}=basis[i],det=U[0]*V[1]-U[1]*V[0];
   if(Math.abs(det)<.002)continue;
   ctx.save();
   ctx.translate(ox+base[0],oy+base[1]);
   ctx.transform(U[0],U[1],V[0],V[1],0,0);
   ctx.beginPath();ctx.rect(-450,bounds[i+1]-1.6,1320,bounds[i]-bounds[i+1]+3.2);ctx.clip();
   ctx.rotate(-bank);ctx.translate(-ox,-oy);
   draw(key);
   ctx.restore();
  }
  if(near){
   const mid=screen(157,-189);
   if(edge>.01){
    ctx.save();ctx.globalAlpha=edge;
    spar([ox,oy],mid,32,'#00212c');spar([ox,oy],mid,19,'#416878');spar([ox,oy],mid,11,'#071720');spar([ox,oy],mid,2,'#39e7eb');
    joint(...mid,17);ctx.restore()
   }
   if(edge>.02){ctx.save();ctx.globalAlpha=edge;joint(ox,oy,24);ctx.restore()}
  }
 }
 function tail(phase,amp){
  const lag=amp*(.175*(cos(phase-.86)-cos(.86))-.19);
  const fan=amp*(.065-.078*cos(phase-.55));
  for(const [k,d] of [['vaneLow',1],['vaneTop',-1],['vane',0]]){
   ctx.save();ctx.translate(907,757);ctx.rotate(lag+d*fan);ctx.translate(-907,-757);draw(k);ctx.restore()
  }
 }
 // phase: wingbeat angle, advanced by time in flight.js so wings never freeze mid-stroke.
 // boost: extra flap strength for the load-in fly-by.
 let lastPhase=0,lastBoost=0;
 function paint(t,force=false,phase=lastPhase,boost=lastBoost){
  if(!ready){last=t;lastPhase=phase;lastBoost=boost;return}
  if(!force&&t===last&&phase===lastPhase&&boost===lastBoost)return;
  last=t;lastPhase=phase;lastBoost=boost;
  const mobile=innerWidth<781;
  const res=mobile?.65:Math.min(1,Math.max(.74,innerWidth/1450));
  if(canvas.width!==Math.round(1536*res)){
   canvas.width=Math.round(1536*res);canvas.height=Math.round(1536*res)
  }
  const amp=Math.max(boost,easeRange(t,.018,.155)*(1-easeRange(t,.80,.96)));
  if(!amp||window.motionOff){skin.style.opacity=1;canvas.style.visibility='hidden';skin.style.visibility='visible';return}
  // The torso rises after the power stroke. The head stays on the flight line.
  const pitch=amp*(.041*sin(phase-.72)-.036);
  const lift=amp*(28*cos(phase-.76)-10);
  ctx.setTransform(res,0,0,res,0,0);ctx.clearRect(0,0,1536,1536);
  ctx.translate(690,665+lift);ctx.rotate(pitch);ctx.translate(-690,-580);
  wing(-1,phase,amp);
  tail(phase,amp);
  draw('body');
  wing(1,phase,amp);
  const mix=Math.max(Math.min(1,boost*4),easeRange(t,.018,.067));
  skin.style.opacity=1-mix;canvas.style.opacity=mix;
  skin.style.visibility=mix===1?'hidden':'visible';canvas.style.visibility='visible';
 }
 if(skin.complete)mount();else skin.addEventListener('load',mount,{once:true});
 return paint
}
