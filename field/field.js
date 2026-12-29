'use strict';
const view=document.querySelector('canvas'), screen2d=view.getContext('2d');
view.width=1600;view.height=720;
let seed=612, ctx;
function rnd(n=1){seed=seed*16807%2147483647;return seed/2147483647*n}
const pick=a=>a[Math.floor(rnd(a.length))];
function layer(w=1600,h=720){
 const c=document.createElement('canvas');c.width=w;c.height=h;ctx=c.getContext('2d');return c;
}
function oval(x,y,w,h,c,a=0){
 ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,Math.PI*2);ctx.fill();
}
function poly(c,...p){
 ctx.fillStyle=c;ctx.beginPath();for(let j=0;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);ctx.fill()
}
function line(c,w,x,y,u,v){
 ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
}
const sky=layer(),blue=ctx.createLinearGradient(0,0,0,470);
blue.addColorStop(0,'#68add9');blue.addColorStop(.54,'#b2d9e9');blue.addColorStop(1,'#fff3ce');
ctx.fillStyle=blue;ctx.fillRect(0,0,1600,720);
// Each cloud reaches at most 3 radii sideways. Leave transparent margins
// around the entire group, including above the mobile skyline.
const cloudPadX=160,cloudPadY=64,cloudSpeed=2;
const clouds=layer(2048,512);
ctx.translate(cloudPadX,cloudPadY);
function drawClouds(c,time){
 const offset=(time*cloudSpeed+cloudPadX)%clouds.width;
 c.drawImage(clouds,-offset,-cloudPadY);
 c.drawImage(clouds,clouds.width-offset,-cloudPadY);
}
function cloud(x,y,r){
 for(let k=0;k<65;k++){
  const dx=rnd(4)-2, size=r*(.12+rnd(.32))*(1.25-Math.abs(dx)*.34);
  const u=x+r*dx,v=y-rnd(r*.42)*(1-Math.abs(dx)/2);
  oval(u,v,size*1.4,size,'#fffbea');
  oval(u+size*.24,v+size*.22,size*1.35,size*.82,'#e8edf0');
  oval(u+size*.36,v+size*.39,size*1.4,size*.55,'#cfdfea88');
 }
 for(let k=0;k<55;k++)oval(x+rnd(r*5)-2.5*r,y+rnd(r*.35),rnd(r*.5),1+rnd(4),'#fffef58a')
}
cloud(1150,188,221);cloud(786,233,95);cloud(300,360,142);cloud(1450,305,115);cloud(610,359,130);
const land=layer();
for(let j=0;j<3;j++)for(let x=0;x<1620;x+=3){
 const y=418+j*20+Math.sin(x/85+j*2)*11+Math.sin(x/32)*4;
 oval(x,y,30,20+rnd(15),['#9eafb0','#829481','#657c5a'][j])
}
for(let i=0;i<59;i++){
 const x=i*28+rnd(23),r=12+rnd(22),y=445+rnd(9)-r*.4;
 oval(x,y,r*1.5,r,pick(['#65734a','#777d45','#566f51']));
 oval(x-r*.34,y-r*.5,r*.98,r*.68,pick(['#a49f4c','#8e9a53','#adb057']));
 const tint=pick(['#c8ac61','#abb562']),phase=rnd(6);for(let j=0;j<75;j++)oval(x+r*Math.sin(j*7+phase),y+r*(.57*Math.sin(j*3)-.53),4,3,tint+'65',j)
}
for(let k=0;k<2000;k++)oval(rnd(1600),460+rnd(13),3+rnd(12),rnd(10),pick(['#748447','#526238','#969a46']));
poly('#ad873b',0,475,1600,457,1600,720,0,720);
for(let k=0;k<4200;k++){
 let y=470+rnd(250);
 oval(rnd(1600),y,rnd(65),1+rnd(5),pick(['#eac66a','#cf9b47','#b67d38','#e6b457','#8d6935']))
}
const layout=new URLSearchParams(location.search).get('path')||'bend';
const original=layout==='original';
if(original){
 poly('#876235',730,471,755,471,395,720,116,720);
 poly('#d5b16b',730,471,749,471,350,720,180,720);
}
// Keep the original random sequence for the trees and surrounding stubble.
let localSeed=85;
function detail(n=1){localSeed=localSeed*16807%2147483647;return n*localSeed/2147483647}
const straw=['#fff0a4','#ffd674','#935725','#e4a441','#774626'];
for(let k=0;k<20000;k++){
 const x=rnd(1600),y=470+rnd(260),s=(y-450)/250;
 const gap=Math.abs(x-(740-1.89*(y-470)))<s*78;
 if(gap&&original)continue;
 const random=gap?detail:rnd;
 line(straw[Math.floor(random(5))],1+s,x,y,x-2-random(s*8),y-2-random(24*s))
}
function bank(kind){
 const across=kind==='across', trail=kind==='bend';
 function point(t){
  const y=468+265*t;
  if(across)return [1630*t-15,560-42*t+3*Math.sin(6*t),14-3*t];
  const width=4+(trail?106:46)*t;
  if(kind==='right')return [1070+485*t+36*Math.sin(5*t),y,width];
  if(trail)return [753-420*t+Math.sin(7*t)*97*t+32*Math.sin(6*t),y,width];
  return [786-630*t-48*Math.sin(3*t),y,width];
 }
 function band(a,b,color){
  ctx.fillStyle=color;ctx.beginPath();
  for(const f of [a,b])for(let j=0;j<=200;j++){
   const t=(f===a?j:200-j)/200,[x,y,w]=point(t);
   const offset=w*(f+.025*Math.sin(150*t)+.04*Math.sin(63*t));
   ctx.lineTo(across?x:x+offset,across?y+offset:y);
  }
  ctx.closePath();ctx.fill()
 }
 band(-.66,.91,'#87602f');band(-.65,.62,'#93903b');band(-.48,.35,trail?'#d9aa60':'#c1a34b');
 band(-.46,-.32,trail?'#e7bc71':'#d4b857');
 for(let j=0;j<4200;j++){
  const t=detail(),[x,y,w]=point(t),side=detail()>.5?1:-1;
  const off=side*w*(.29+detail(.51)),u=across?x:x+off,v=across?y+off:y;
  const h=(across?6:2+t*12)*detail();
  line(['#604c22','#e6c65a','#788036','#ab933d','#cfac48'][Math.floor(detail(5))],1+detail(1.7),u,v,u-h*.52,v-h)
 }
 for(let j=0;j<700;j++){
  const [x,y,w]=point(detail()),off=w*(detail(.61)-.32);
  oval(across?x:x+off,across?y+off:y,1+detail(w*.08),detail(1.3),detail()>.5?'#ffed9866':'#71532244')
 }
}
if(['left','right','across','bend'].includes(layout))bank(layout);
const crowns=[],wood=[];
function branch(x,y,a,len,w,n,parent=null){
 const u=x+Math.sin(a)*len,v=y-Math.cos(a)*len;
 const joint={x,y,u,v,a,len,w,n,parent};
 wood.push(joint);
 if(n){
  for(let j=-1;j<=1;j++)branch(u,v,a+j*(.4+rnd(.35))+.25-rnd(.5),len*(.55+rnd(.32)),w*.55,n-1,joint)
 }else crowns.push({x:u,y:v,p:rnd(6),r:15+rnd(32),joint})
}
for(const [x,l] of [[805,89],[1065,110],[1120,73]]){
 branch(x,467,.08,l,21,3);branch(x,467,-.48,l*.91,15,2)
}
const shade=ctx.createLinearGradient(0,465,0,564);
shade.addColorStop(0,'#3d352c26');shade.addColorStop(1,'#49443600');
for(const x of [805,1058,1120]){
 poly(shade,x-9,465,x+9,465,x+158,518,x+125,520);
 for(let j=0;j<34;j++){
  oval(x+115+j*5,510+Math.sin(j*3)*12+j*.68,32+18*Math.sin(j),6,shade,.15)
 }
}
const glow=layer();
const sun=ctx.createRadialGradient(480,265,0,480,265,680);
sun.addColorStop(0,'#fff6b93b');sun.addColorStop(.55,'#ffdb7319');sun.addColorStop(1,'#ffcc5500');
ctx.fillStyle=sun;ctx.fillRect(0,0,1600,720);
crowns.sort((a,b)=>b.y-a.y);
const foliage=['#213f32','#2e5136','#44632d','#688334','#a3ae42','#d3c44e','#ffe688'];
for(const o of crowns){
 o.img=layer(200,164);o.tips=[];
 for(let j=0;j<600;j++){
  const a=rnd(6.283),d=Math.sqrt(rnd()),x=Math.cos(a)*d,y=Math.sin(a)*d;
  const light=Math.floor(2.55-y*2.8-x*1.15+rnd(2)-(o.y-190)/170);
  if(d>.83&&j%9===0)o.tips.push({x:x*o.r*1.22,y:y*o.r*.91,a,phase:j,l:Math.max(0,Math.min(5,light))});
  oval(100+x*o.r*1.22,82+y*o.r*.91,2+rnd(5),1+rnd(2.8),foliage[Math.min(6,Math.max(0,light))],a+rnd(1.5))
 }
}
// Smooth irregular pressure fronts, travelling from the right.
// Short rise and a longer release leave quiet gaps between gusts.
function hash(i){
 const n=Math.sin(i*127.1+73.9)*43758.5453;
 return n-Math.floor(n)
}
function noise(x){
 const i=Math.floor(x),s=x-i;
 return hash(i)+(hash(i+1)-hash(i))*s*s*(3-2*s)
}
function wind(t,x){
 const q=t+(x-1260)/440;
 const cycle=Math.floor(q/6);
 let force=.065+.12*noise(q*.65);
 for(let i=cycle-1;i<=cycle+1;i++){
  const age=q-6*i-.85-hash(i*9)*1.45;
  const z=age/(age<0?1.05:2.25);
  force+=(.5+.42*hash(i+6))*Math.exp(-z*z)
 }
 return force
}
function drawTrees(t){
 // Rotate each segment about its parent endpoint; the roots never translate.
 for(const b of wood){
  const p=b.parent,x=p?p.tx:b.x,y=p?p.ty:b.y;
  const pressure=wind(t-b.n*.12,b.u);
  const flex=[.042,.023,.009,.0015][b.n];
  b.angle=(p?p.angle:0)-flex*pressure*(.75+.5*noise(t*.95+b.v*.024));
  b.tx=x+b.len*Math.sin(b.a+b.angle);
  b.ty=y-b.len*Math.cos(b.a+b.angle);
  line('#34392c',b.w,x,y,b.tx,b.ty);
  line('#6d6240',b.w*.22,x-b.w*.28,y,b.tx-b.w*.28,b.ty)
 }
 for(const o of crowns){
  const b=o.joint,f=wind(t,b.tx),ripple=noise(t*3.4+o.p*17);
  ctx.save();
  ctx.translate(b.tx,b.ty);
  ctx.rotate(b.angle);
  ctx.transform(1,0,f*(.07+.055*ripple),1,0,0);
  ctx.drawImage(o.img,-100,-82);
  // Small outer leaves turn in the light without moving the whole crown.
  for(const tip of o.tips){
   const turn=noise(t*5+tip.phase+o.p*19)-.5;
   const tilt=tip.a+turn*(.3+f*1.7);
   oval(tip.x-2*f*turn,tip.y,4.6,1.6+turn,foliage[turn*f>.13?tip.l+1:tip.l],tilt)
  }
  ctx.restore()
 }
}
// Release one to three leaves near the peak of a travelling gust.
// Keep the release visible against the sky or a gap in the canopy.
const edges=crowns.filter(o=>o.y<310&&o.tips.length).map(o=>{
 const tip=o.tips.reduce((a,b)=>a.x<b.x?a:b);
 return {o,tip}
}).filter(({o,tip})=>!crowns.some(other=>other!==o&&
 Math.hypot((o.x+tip.x-12-other.x)/1.22,(o.y+tip.y+5-other.y)/.91)<other.r));
const falling=[];
let lastLeafTime=0;
function drawLeaves(time){
 const dt=Math.min(.1,time-lastLeafTime);
 if(dt<0)return;
 const cycle=Math.floor(time/6);
 for(let i=cycle-1;i<=cycle;i++){
  for(let k=0;k<(hash(i+7)>.78?3:hash(i+7)>.16?2:1);k++){
   const id=2*i+k;
   const {o,tip}=edges[Math.floor(hash(id+42)*edges.length)];
   const start=6*i+.85+hash(i*9)*1.45+(1260-o.x)/440+.55*k;
   if(start<=lastLeafTime||start>time)continue;
   const b=o.joint;
   const dx=tip.x+wind(time,b.tx)*(.07+.055*noise(time*3.4+o.p*17))*tip.y;
   falling.push({x:b.tx+dx*Math.cos(b.angle)-tip.y*Math.sin(b.angle),
    y:b.ty+dx*Math.sin(b.angle)+tip.y*Math.cos(b.angle),phase:hash(id+31)*6,
    speed:25+hash(id+19)*10,life:1.65+hash(id+88)*.5,start});
  }
 }
 lastLeafTime=time;
 for(let j=falling.length-1;j>=0;j--){
  const l=falling[j],age=time-l.start;
  const swing=age*3.1+l.phase,roll=Math.cos(swing*1.57);
  const drift=wind(time,l.x);
  const step=Math.min(age,dt);
  l.x+=step*(-9-36*drift+17*Math.sin(swing));
  l.y+=step*(1-Math.exp(-4*age))*(l.speed+10*Math.cos(2*swing));
  if(age>=l.life){falling.splice(j,1);continue}
  ctx.save();
  ctx.globalAlpha=.9*Math.min(1,(l.life-age)/.85);
  ctx.translate(l.x,l.y);
  ctx.rotate(.88*Math.sin(swing+.5)-.28);
  oval(0,0,3.5,.65+Math.abs(roll)*.85,roll>0?'#738644':'#425932');
  ctx.restore();
 }
}
function draw(t){
 const c=ctx=screen2d;
 const mobile=view.clientWidth<700;
 c.setTransform(1,0,0,1,0,0);c.drawImage(sky,0,0);
 if(mobile)c.setTransform(1.75,0,0,.77,-817,166);
 drawClouds(c,t);
 c.drawImage(land,0,0);
 drawTrees(t);
 if(!quietMotion())drawLeaves(t);
 c.drawImage(glow,0,0);
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const touchScreen=matchMedia('(pointer: coarse)');
let t=0,last=0,frameId=0,requestedMotion=false;
function quietMotion(){return reduced.matches&&!requestedMotion}
function canAnimate(){
 return !document.hidden&&(!quietMotion()||touchScreen.matches||view.clientWidth<700);
}
function schedule(){
 if(!frameId&&canAnimate()){
  frameId=requestAnimationFrame(frame);
 }
}
function frame(now){
 frameId=0;
 if(!canAnimate())return;
 // A slow breeze without falling leaves until a tap in reduced-motion mode.
 const quiet=quietMotion();
 if(now-last>=(quiet?50:33)){
  t+=Math.min(.08,(now-last)/1000)*(quiet ? .5 : 1);
  if(quiet)lastLeafTime=t;
  draw(t);
  last=now;
 }
 schedule();
}
function enableMotion(){
 requestedMotion=true;
 schedule();
}
function resetMotion(){
 requestedMotion=false;
 schedule();
}
if(reduced.addEventListener)reduced.addEventListener('change',resetMotion);
else reduced.addListener(resetMotion);
document.querySelector('header').addEventListener('click',e=>{
 if(!e.target.closest('a'))enableMotion();
});
document.addEventListener('visibilitychange',schedule);
window.addEventListener('resize',()=>{draw(t);schedule()});
draw(t);
schedule();
const audio=document.querySelector('audio'),track=document.querySelector('#track');
track.volume=.34;
audio.volume=.35;
let birdTimer;
function playBird(){
 birdTimer=undefined;
 if(!document.hidden)audio.play().catch(()=>{});
}
audio.onended=()=>{
 birdTimer=setTimeout(playBird,35000+Math.random()*40000);
};
function startSound(){
 if(document.hidden)return;
 if(track.paused)track.play().catch(()=>{});
 if(audio.paused&&birdTimer===undefined)playBird();
}
// Retry on a user gesture when the browser blocks audible autoplay.
for(const event of ['click','keydown'])document.addEventListener(event,startSound);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){track.pause();audio.pause()}
 else startSound();
});
startSound();

