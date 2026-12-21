import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const el=document.getElementById('stack'),still=document.getElementById('still');
const gl=el.getContext('webgl2',{antialias:true,alpha:true});
if(!gl){
 import('./fallback.js');
}else init();
function init(){
 const renderer=new T.WebGLRenderer({canvas:el,context:gl,alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,100),group=new T.Group();
 scene.add(group);
 const plates=[];
 const topMap=new T.TextureLoader().load('bird.svg',()=>dirty=true);
 const vertexShader=`
 varying vec3 P;
 varying vec3 N;
 varying vec3 V;
 void main(){
  P=position;
  N=normalize(normalMatrix*normal);
  vec4 mv=modelViewMatrix*vec4(position,1.);
  V=-mv.xyz;
  gl_Position=projectionMatrix*mv;
 }`;
 const fragmentShader=`
 uniform float time,idx,focus;
 uniform vec3 color;
 uniform sampler2D bird;
 varying vec3 P;
 varying vec3 N;
 varying vec3 V;
 float box(vec2 p, float r) {
   vec2 q=abs(p)-vec2(1.50-r);
   return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
 }
 float line(float x,float w){return 1.-smoothstep(w,w+0.006,abs(x));}
 void main(){
   vec3 n=normalize(N),v=normalize(V),ref=reflect(-v,n);
   float d=abs(box(P.xz,.17)),fr=pow(1.-max(0.,dot(n,v)),2.5);
   float rib=(.5+.5*cos((P.x+P.z)*157.));
   float side=1.-smoothstep(.142,.173,abs(P.y));
   float glint=pow(max(0.,sin(ref.x*6.+ref.z*3.+ref.y*2.+time*.32)),8.);
   float strip=pow(max(0.,cos((P.x-P.z)*2.4+time*.6)),14.);
   vec3 cyan=vec3(.09,1.,.95);
   vec3 col=color*(.32+.27*glint+.1*ref.y+.23*(P.x+P.z)*.5)+vec3(.008,.014,.02);
   col+=vec3(.26,.38,.41)*fr;
   col+=color*exp(-d*6.)*.7+vec3(.4,.57,.65)*exp(-d*55.);
   col+=side*(.13+rib*.35)*color+side*glint*vec3(.38,.45,.5);
   col*=1.-side*rib*.42;
   col+=side*color*(.23+.55*strip)*exp(-abs(P.y+.11)*26.);
   col+=vec3(.36,.7,.75)*line(abs(P.y)-.123,.002);
   col+=vec3(.55,.78,.9)*strip*exp(-d*7.);
   col+=vec3(.3,.5,.52)*line(d-.084,.002);
   col+=vec3(.14,.27,.28)*line(d-.117,.002);
   col+=focus*color*exp(-d*5.)*.28;
   if(idx==1.){
    float z=abs(P.y);
    vec3 hot=vec3(1.,.32,.05);
    col+=side*(hot*(.32*exp(-z*11.)+line(z,.012))+.34*line(z,.005));
   }
   if(P.y>.168){
     float wire=abs(fract(P.x*5.)-.5);
     float grid=abs(fract(P.z*5.)-.5);
     col+=vec3(.13,.44,.46)*line(length(vec2(wire,grid)),.041);
     if(idx==0.){
      vec2 uv=mat2(.707,-.707,.707,.707)*P.xz;
      uv.y=-uv.y;
      uv=uv/1.21+.5;
      if(max(abs(uv.x-.5),abs(uv.y-.5))<.5)col=mix(col,vec3(.78,1.,1.),texture2D(bird,uv).a);
     }else{
      vec2 p=abs(P.xz);
      float circuit=line(fract((p.x+.5*max(.0,p.y-.46))*5.)-.5,.02)*step(.39,p.y);
      col+=color*(circuit+.6*line(max(p.x,p.y)-.39,.008));
      col+=vec3(.2,.78,.82)*circuit*exp(-abs(p.y-mod(time*.7,1.8))*26.);
     }
   }
   gl_FragColor=vec4(col,1.);
 }`;
 let dirty=true;
 const geom=new RoundedBoxGeometry(3,.35,3,9,.17);
 for(let i=0;i<3;i++){
  let mesh=new T.Mesh(geom,new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{
    color:{value:new T.Vector3(...[[.015,.5,.52],[.06,.51,.62],[.024,.3,.79]][i])},
    time:{value:0},focus:{value:0},idx:{value:i},bird:{value:topMap}
  }}));
  group.add(mesh);plates.push(mesh);
 }
 const points=[];
 for(let i=0;i<210;i++){
  let a=Math.random()*6.283,r=2.14+Math.random()*.75;
  points.push(Math.cos(a)*r,Math.sin(i)*.06,Math.sin(a)*r)
 }
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({color:0x6afdf8,size:.016,transparent:true,opacity:.56}));
 group.add(dust);
 let live=false,raf=0,prev=-1,last=0,x=0,y=0;
 function resize(){
   const W=el.clientWidth,H=el.clientHeight;
   renderer.setPixelRatio(Math.min(1.65,devicePixelRatio));renderer.setSize(W,H,false);
   camera.aspect=W/H;camera.updateProjectionMatrix();dirty=true
 }
 new ResizeObserver(resize).observe(el);resize();
 new IntersectionObserver(([e])=>{live=e.isIntersecting;if(live&&!raf)raf=requestAnimationFrame(draw)},{rootMargin:'100px'}).observe(el);
 el.onpointermove=e=>{let r=el.getBoundingClientRect();x=(e.clientX-r.left)/r.width-.5;y=(e.clientY-r.top)/r.height-.5};
 el.onpointerleave=()=>x=y=0;
 function draw(ms){
   raf=live?requestAnimationFrame(draw):0;
   const p=window.layerState?.v||0,off=window.motionOff;
   if(!live||(ms-last<24&&p===prev)||(off&&!dirty&&prev===p))return;
   last=ms;prev=p;dirty=false;
   let entry=window.layerState?.entrance||0,t=off?0:ms*.001,angle=.58-.24*Math.sin(p*Math.PI/2),distance=(9.9+entry*2.3)/Math.min(1,camera.aspect);
   camera.position.set(0,Math.sin(angle)*distance,Math.cos(angle)*distance);
   camera.lookAt(0,0,0);
   group.rotation.x+=((off?0:y*.23)-group.rotation.x)*.09;
   group.rotation.y+=((off?0:x*.34)-group.rotation.y)*.09;
   group.position.y=Math.sin(t*1.22)*.048;
   dust.rotation.y=t*.07+p;
   plates.forEach((mesh,i)=>{
    let d=1-i,s=Math.sin(p*Math.PI*.5),f=Math.cos(p*Math.PI*.5);
    mesh.position.y=d*(.76+.53*s+entry*.55)+(i===1?0:.08*f);
    mesh.position.x=d*.45*s;
    mesh.rotation.y=.7854+(i===0?-.66*s:Math.PI*p)+.48*d*s+entry*(i+1)*.68+.075*Math.sin(t*.46);
    mesh.material.uniforms.focus.value=Math.max(0,1-Math.abs(p-i));
    mesh.material.uniforms.time.value=t;
   });
   renderer.render(scene,camera);still.hidden=true
 }
 el.addEventListener('webglcontextlost',()=>{still.hidden=false});
}
