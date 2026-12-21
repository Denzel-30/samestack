(()=>{
const canvas=document.querySelector('#stack'),c=canvas.getContext('2d'),bird=new Image();
bird.src='bird.svg';
const {sin,cos,PI}=Math,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),lerp=(a,b,t)=>a+(b-a)*t;
let angle,tilt,scale,dx,dy,sy,cy,st,ct,tick=0;
function project(x,y,z){return [dx+scale*(x*cy-z*sy),dy+scale*((x*sy+z*cy)*st-y*ct)]}
function contour(y,r=1){
 let a=[],k=.19;
 for(let i=0;i<4;i++){
 let x=i===0||i===3?r-k:k-r,z=i<2?r-k:k-r;
 for(let j=0;j<=18;j++){let u=PI*.5*(i+j/18);a.push(project(x+k*cos(u),y,z+k*sin(u)))}
 }
 return a
}
function path(a){c.beginPath();a.forEach(p=>c.lineTo(...p));c.closePath()}
function line(a,color,w){path(a);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function fill(a,color){path(a);c.fillStyle=color;c.fill()}
function grad(x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
const colors=[
['#002f39','#057479','#00454e','#002932','#00626c','#00a8af','#00454e'],
['#398f9588','#efffffcc','#97e0dd99','#ffffffaa','#4bc8ceaa','#c7f7f8cc','#258e9999'],
['#001634','#0054a6','#048cc8','#00317a','#001d4b','#0177a4','#003261']];
function plate(i,y,a,x){
 sy=sin(a);cy=cos(a);dx=400+x;let h=i===1?.108:.15,base=contour(y-h),top=contour(y+h),mid=contour(y),w=scale*(Math.abs(sy)+Math.abs(cy)-.075);
 let palette=colors[i],g=grad(dx-w,0,dx+w,0,palette);
 fill(base,g);line(base,'#003d43aa',3);
 for(let j=0;j<top.length;j++){
  let n=(j+1)%top.length,A=top[j],B=top[n],D=base[j],E=base[n];if(B[0]>A[0])continue;
  let poly=[A,B,E,D];fill(poly,g);line(poly,g,1);
  let count=Math.ceil((A[0]-B[0])/4);
  if(i!==1)for(let k=0;k<count;k++){
   let t=k/count,u=lerp(A[0],B[0],t),v=lerp(A[1],B[1],t);
   c.fillStyle='#00162955';c.fillRect(u,v,1.4,D[1]-A[1]);c.fillStyle='#bcffff44';c.fillRect(u+1.4,v,1,D[1]-A[1])
  }
  let slope=(B[1]-A[1])/(B[0]-A[0]||1),v=(D[1]-A[1])/(1+slope*slope);
  fill(poly,grad(A[0],A[1],A[0]-slope*v,A[1]+v,['#ffffffaa','#ffffff00','#00233444','#00edff77','#ffffff99']))
 }
 line(base,'#abffff',1.7);line(contour(y-h+.022),'#00edff99',3);
 if(i===1){c.shadowBlur=14;c.shadowColor='#ff6200';line(mid,'#ff6200',5);line(mid,'#ffebb6',1.5);c.shadowBlur=0}
 let center=project(0,y+h,0)[1];
 fill(top,grad(dx-w,center-100,dx+w,center+100,i===0?['#01838a','#004650','#00323d','#003c46','#04656f']:palette));
 c.save();path(top);c.clip();
 let glint=dx+sin(tick*.00055+a)*w;
 c.fillStyle=grad(glint-125,center-65,glint+125,center+65,['#ffffff00','#ffffff05','#ffffff29','#ffffff0c','#ffffff00']);c.fillRect(0,0,800,800);
 let O=project(0,y+h,0),X=project(1,y+h,0),Z=project(0,y+h,1);
 c.transform(X[0]-O[0],X[1]-O[1],Z[0]-O[0],Z[1]-O[1],...O);
 if(i===0&&bird.naturalWidth){c.rotate(-.74);c.drawImage(bird,-.42,-.42,.84,.84)}
 else {c.strokeStyle=i===1?'#00747688':'#91ffff88';c.lineWidth=.008;for(let k=-3;k<=3;k++){
 c.beginPath();c.moveTo(-1,k*.16);c.lineTo(-.48,k*.16);c.lineTo(-.28,k*.09);c.lineTo(.28,k*.09);c.lineTo(.48,k*.16);c.lineTo(1,k*.16);c.stroke()
 }}
 c.restore();
 line(top,grad(dx-w,0,dx+w,0,['#fff','#75dfed','#fff','#00748e','#fff','#7fffff','#fff']),3);
 line(contour(y+h,.97),'#ffffff55',1.4);
}

let live=false,frame=0,last=0;
function draw(now){
 frame=live?requestAnimationFrame(draw):0;
 if(!live||now-last<30)return;
 last=now;
 let w=canvas.clientWidth,h=canvas.clientHeight,size=Math.min(w,h),r=Math.min(2,devicePixelRatio);
 if(canvas.width!==Math.floor(w*r)||canvas.height!==Math.floor(h*r)){
 canvas.width=w*r;canvas.height=h*r;
 }
 const p=window.layerState?.v||0;
 tick=window.motionOff?0:now;
 let s=sin(p*PI*.5),entry=window.layerState?.entrance||0;
 tilt=.55-.24*s;st=sin(tilt);ct=cos(tilt);
 scale=222-31*s-47*entry;dy=400+sin(tick*.00135)*6;
 c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);
 c.translate((w-size)*.5,(h-size)*.5);c.scale(size/800,size/800);
 for(let i=2;i>=0;i--){
 let d=1-i;
 plate(i,d*(.62+.45*s+.46*entry),.785+(i===0?-.66*s:PI*p)+d*.45*s+.05*sin(tick*.00043)+entry*(i+1)*.68,d*68*s)
 }
 document.querySelector('#still').hidden=true
}
new IntersectionObserver(([e])=>{live=e.isIntersecting;if(live&&!frame)frame=requestAnimationFrame(draw)}).observe(canvas)
})();
