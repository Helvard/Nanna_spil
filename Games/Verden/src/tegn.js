// Byggeklodserne til tegningerne: streger, huse, personer og bil. Alt tegnes i kode, uden billedfiler.
// Der tegnes på det lærred, der sidst er valgt med pen(g).
import { animal, muddy, HELPERS } from '../../Mudderdyr/src/art.js';
import { face, gem } from '../../Kalaha/src/art.js';
import { DECO, THEMES, rng, drawRoads } from '../../Mudderdyr/src/ground.js';

const TAU=Math.PI*2, INK='#4a3428';
let c=null;
function pen(g){c=g;g.lineJoin=g.lineCap='round'}
function shade(hex,f){const n=parseInt(hex.slice(1),16);const q=[n>>16,(n>>8)&255,n&255].map(v=>Math.round(f<0?v*(1+f):v+(255-v)*f));return '#'+q.map(v=>v.toString(16).padStart(2,'0')).join('')}
const paint=(fill,stroke,lw=2.5)=>{if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
const el=(x,y,rx,ry,f,s,lw,rot=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);paint(f,s,lw)};
const rr=(x,y,w,h,r,f,s,lw)=>{c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,lw)};
const poly=(p,f,s,lw)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();paint(f,s,lw)};
const line=(p,s,lw=2.5)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));paint(null,s,lw)};
const path=(d,f,s,lw)=>{const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=lw||2.5;c.stroke(p)}};
const at=(x,y,s,fn,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);fn();c.restore()};
const clip=(mk,fn)=>{c.save();c.beginPath();mk();c.clip();fn();c.restore()};
const shadow=(x,y,rx,ry)=>el(x,y,rx,ry,'rgba(40,55,20,.2)');

// ---------- ting (hjerte, hjul, skilt) ----------
function heart(x,y,s,f='#ff5f74',st='#a8283c'){c.beginPath();c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.8,y-s*1.1,x,y-s*.35);c.bezierCurveTo(x+s*.8,y-s*1.1,x+s*1.5,y-s*.1,x,y+s*.9);paint(f,st,2.5);el(x-s*.5,y-s*.35,s*.2,s*.13,'rgba(255,255,255,.75)',null,0,-.6)}
function wheel(){el(0,0,24,24,'#55505c','#2e2a34',3);for(let i=0;i<12;i++){const a=i/12*TAU;line([[Math.cos(a)*18,Math.sin(a)*18],[Math.cos(a)*22,Math.sin(a)*22]],'#2e2a34',4)}el(0,0,13,13,'#e6e9f0','#2e2a34',2.5);for(let i=0;i<5;i++){const a=i/5*TAU-.3;el(Math.cos(a)*7.5,Math.sin(a)*7.5,2,2,'#8e94a6')}el(0,0,3.4,3.4,'#8e94a6');c.beginPath();c.arc(0,0,20,-2.6,-1.7);paint(null,'rgba(255,255,255,.35)',3)}
function sign(x,y,fn,s=.8){line([[x-20,y-31],[x-20,y-24]],INK,2.5);line([[x+20,y-31],[x+20,y-24]],INK,2.5);rr(x-31,y-26,62,54,11,'#c48a52','#6e452a',2.8);rr(x-25,y-20,50,42,7,'#fffaee','#a8794a',1.8);at(x,y+1,s,fn)}

// ---------- huse ----------
function windowBox(x,y,w,h,fl){rr(x,y,w,h,7,'#bfe6f7','#6e4a34',3);clip(()=>c.roundRect(x,y,w,h,7),()=>{poly([[x+4,y+h],[x+w*.5,y],[x+w*.75,y],[x+w*.3,y+h]],'rgba(255,255,255,.5)')});line([[x+w/2,y+1],[x+w/2,y+h-1]],'#6e4a34',2.5);
  if(fl){rr(x-4,y+h-3,w+8,10,4,'#c48a52','#6e452a',2.2);fl.forEach((k,i)=>{const fx=x+3+i*(w-6)/(fl.length-1);el(fx,y+h-6,4.6,4.6,k,shade(k,-.35),1.4);el(fx,y+h-6,1.6,1.6,'#fff')})}}
function walls(x,y,w,h,col,ink){rr(x,y,w,h,[4,4,9,9],col,ink,3);clip(()=>c.roundRect(x,y,w,h,[4,4,9,9]),()=>{c.fillStyle='rgba(120,80,40,.13)';c.fillRect(x,y,w,16);c.fillRect(x,y+h-9,w,9)});rr(x,y,w,h,[4,4,9,9],null,ink,3)}
function roof(d,col,ink,x,y,w,h){const p=new Path2D(d);c.fillStyle=col;c.fill(p);c.save();c.clip(p);
  for(let r=0;r<h/17;r++)for(let i=-1;i<w/24+1;i++){c.beginPath();c.arc(x+i*24+(r%2)*12,y+r*17+3,12,.12*Math.PI,.88*Math.PI);paint(null,shade(col,-.2),2.2)}
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(40,20,20,.1)');c.fillStyle=g;c.fillRect(x-20,y-20,w+40,h+40);c.restore();c.strokeStyle=ink;c.lineWidth=3;c.stroke(p)}
function awning(x,y,w,h,n,a,b,ink){const s=w/n;for(let i=0;i<n;i++){c.beginPath();c.moveTo(x+i*s,y);c.lineTo(x+(i+1)*s,y);c.lineTo(x+(i+1)*s,y+h);c.arc(x+(i+.5)*s,y+h,s/2,0,Math.PI);c.closePath();paint(i%2?b:a,ink,2)}line([[x,y],[x+w,y]],ink,3.5)}
function garage(x,b){shadow(x+98,b-1,104,13);
  // tårn med hjul
  walls(x+112,b-150,66,80,'#ffe2ab','#7d4f2c');
  roof(`M${x+102} ${b-140} Q${x+106} ${b-176} ${x+145} ${b-194} Q${x+184} ${b-176} ${x+188} ${b-140} Q${x+145} ${b-132} ${x+102} ${b-140}Z`,'#e98a55','#8a4322',x+102,b-194,88,62);
  walls(x+10,b-80,172,80,'#ffe2ab','#7d4f2c');
  // port
  rr(x+24,b-60,82,60,[10,10,2,2],'#54475a','#3a2f3e',3);clip(()=>c.roundRect(x+25,b-59,80,59,9),()=>{for(let i=0;i<3;i++)rr(x+22,b-62+i*8,86,8,2,i%2?'#d9e2ea':'#eef3f7','#8794a3',1.5);rr(x+34,b-18,24,18,3,'#e2495b','#7d2230',2);line([[x+36,b-9],[x+56,b-9]],'#7d2230',1.6);at(x+90,b-11,.46,wheel)});
  rr(x+24,b-60,82,60,[10,10,2,2],null,'#3a2f3e',3);
  windowBox(x+124,b-52,42,30);
  roof(`M${x} ${b-76} Q${x+4} ${b-120} ${x+24} ${b-130} L${x+168} ${b-130} Q${x+188} ${b-120} ${x+192} ${b-76} Q${x+96} ${b-67} ${x} ${b-76}Z`,'#e98a55','#8a4322',x,b-130,192,64);
  sign(x+66,b-99,()=>at(0,0,.8,wheel),.9);
  
}

// ---------- personer ----------
// Set forfra, bagfra eller fra siden. p: { dir: 'ned'|'op'|'venstre'|'højre', step: -1|0|1, mood: ''|'blink'|'glad', wave, mud }
function person(o,p={}){
  const {dir='ned',step=0,mood='',wave=false,mud=false}=p,sk=o.skin,si=shade(sk,-.5),hi=shade(o.hair,-.45);
  if(dir==='venstre'){c.save();c.scale(-1,1);person(o,{...p,dir:'højre'});c.restore();return}
  const side=dir==='højre',up=dir==='op',dx=side?8:0;
  if(o.back&&!up)o.back(hi,side);
  // ben: går hun til siden, svinger de frem og tilbage. Ellers løftes de skiftevis
  for(const s of[-1,1]){
    const fx=side?s*4+s*step*9:s*9, fy=side?(s*step>0?-2:0):(s*step>0?-6:0);
    rr(fx-(side?4:s*1)-4,26,10,13+fy,4,o.legs,shade(o.legs,-.45),2);
    el(fx+(side?2:0),40+fy,8,5,mud?'#6f4a2d':o.shoe||'#7a5230',INK,2.2);
  }
  const arm=(s,up)=>{const q=up?[[s*13,15],[s*25,3]]:side?[[2,15],[2-s*step*13,27-Math.abs(step)*2]]:[[s*14,15],[s*21,27-(s*step<0?5:0)]];line(q,shade(o.top,-.45),10.5);line(q,o.top,6);el(q[1][0],q[1][1],5,5,sk,si,2)};
  if(side)arm(-1,false);
  path(side?'M-10 10 Q0 6 11 10 L15 33 Q0 38 -14 33Z':'M-13 10 Q0 6 13 10 L18 33 Q0 38 -18 33Z',o.top,shade(o.top,-.45),2.5);
  if(o.front&&!up&&!side)o.front();
  if(mud)for(const[x,y,r]of[[-9,29,5],[7,25,4],[1,32,5]])el(x,y,r,r*.8,'#7a5233');
  if(side)arm(1,wave);else{arm(-1,mood==='glad');arm(1,wave||mood==='glad')}
  if(side)el(-7,-7,5,6,sk,si,2.2);else for(const s of[-1,1])el(s*25,-8,5,6,sk,si,2.2);
  el(0,-10,25,22,sk,si,2.5);
  if(up){el(0,-12,26,23,o.hair,hi,2.5);if(o.back)o.back(hi,false,true);if(o.after)o.after(true);return}
  o.hairFn(hi);
  for(const s of side?[-.45,1]:[-1,1]){const x=s*10+dx;
    if(mood==='blink')line([[x-4,-7],[x+4,-7]],INK,2.4);
    else if(mood==='glad'){c.beginPath();c.arc(x,-5,4.6,1.1*Math.PI,1.9*Math.PI);paint(null,INK,2.6)}
    else{el(x,-7,4.4,5.2,'#2b1d18');el(x+1.4,-9,1.7,1.7,'#fff')}
  }
  for(const s of side?[1]:[-1,1])el(s*17,0,4.6,3.1,'rgba(255,100,110,.42)');
  c.beginPath();if(mood==='glad'||wave){c.arc(dx,-1,6.5,0,Math.PI);c.closePath();paint('#8c2f39',INK,2)}else{c.arc(dx,-3,6.5,.15*Math.PI,.85*Math.PI);paint(null,INK,2)}
  if(o.after)o.after(false,side);
}
// Sådan ser Nanna ud. Ret farverne her: skin = hud, hair = hår, top = trøje, legs = bukser, shoe = sko.
const NANNA={skin:'#ffd3b0',hair:'#c98a4b',top:'#ff7fa5',legs:'#6f7fe0',shoe:'#e2495b',band:'#ffd95c'};
const PEOPLE={
  nanna:{...NANNA,
    back(k,side,up){for(const s of side?[-1]:[-1,1])path(`M${s*20} -20 Q${s*42} -24 ${s*38} 2 Q${s*36} 14 ${s*28} 12 Q${s*30} -2 ${s*18} -8Z`,this.hair,k)},
    hairFn(k){path('M-26 -7 Q-33 -35 0 -36 Q33 -35 26 -7 Q22 -18 12 -23 Q-4 -13 -20 -18 Q-24 -14 -26 -7Z',this.hair,k);el(-8,-29,8,3.2,'rgba(255,255,255,.35)',null,0,-.25)},
    after(up,side){for(const s of side?[-1]:[-1,1])el(s*24,-17,4.5,4.5,this.band,shade(this.band,-.4),1.6)},
    front(){heart(0,19,5,'#fff',null)}},
  dreng:{skin:'#ffbf8f',hair:'#f3cf7a',top:'#6fb84e',legs:'#c9a066',hairFn(k){path('M-26 -10 Q-25 -21 -16 -21 Q0 -14 18 -21 Q26 -20 26 -9 Q34 -20 24 -26 L-24 -26 Q-33 -20 -26 -10Z','#f3cf7a',k,2)},front(){rr(-10,8,20,7,3.5,'#fff','#9aa88a',1.8)},
   after(up){path('M-28 -19 Q-26 -44 2 -43 Q24 -46 36 -28 Q30 -31 24 -28 Q29 -24 28 -19 Q0 -28 -28 -19Z','#9ccb45','#4f7324');el(-9,-34,8,3.2,'rgba(255,255,255,.35)',null,0,-.35)}},
};

// ---------- bilen (set fra oven, fronten mod højre) ----------
function car(p){const k=shade(p,-.52),l=shade(p,.42);
  for(const x of[-31,31])for(const s of[-1,1]){rr(x-12,s*33-7,24,14,5.5,'#4d4856','#2a2630',2.5)}
  rr(-54,-32,108,64,25,p,k,3);
  clip(()=>c.roundRect(-52.5,-30.5,105,61,24),()=>{c.fillStyle='rgba(255,255,255,.2)';c.fillRect(-60,-32,120,14);c.fillStyle='rgba(20,30,70,.14)';c.fillRect(-60,20,120,14)});
  for(const s of[-1,1]){el(48,s*19,5,7.5,'#fff3b0','#a07a28',2.2);rr(-54,s*19-6,6,12,3,'#ff6b6b','#96303a',2)}
  line([[41,-9],[41,9]],k,2);line([[44.5,-7],[44.5,7]],k,2);
  // ruder + tag
  rr(-37,-25,64,50,17,'#3f5674',k,2.6);
  path('M12 -22 Q27 -19 27 0 Q27 19 12 22 L10 18 L10 -18Z','#bfe8fa',null);path('M14 -14 L22 -10 L20 6 L12 8Z','rgba(255,255,255,.55)');
  path('M-27 -20 Q-35 -14 -35 0 Q-35 14 -27 20Z','#9fd0ea',null);
  rr(-27,-21.5,38,43,11,l,k,2.4);el(-12,-13,11,3.6,'rgba(255,255,255,.65)');
  heart(-8,3,7.5,'#fff',null);
  for(const s of[-1,1])el(20,s*33.5,4.5,3.4,p,k,2);
}
const deco=(n,x,y,i=0,s=1)=>{c.save();c.translate(x,y);c.scale(s,s);DECO[n].draw(c,i);c.restore()};

// ---------- stederne ----------
const block=(x,y,s,t,k,rot=0)=>at(x,y,s,()=>{rr(-17,-17,34,34,7,k,shade(k,-.5),2.8);rr(-12.5,-12.5,25,25,4,'rgba(255,255,255,.88)');c.fillStyle=shade(k,-.35);c.font='900 23px "DejaVu Sans", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,0,1.5)},rot);
const apple=(x,y,s)=>at(x,y,s,()=>{path('M0 -7 C-6 -13 -15 -9 -14 2 C-13 12 -6 16 0 12 C6 16 13 12 14 2 C15 -9 6 -13 0 -7Z','#ef4b55','#8c1c30',2.4);line([[0,-7],[2,-14]],'#6b4a30',3);el(7,-13,5,2.8,'#7cc05a','#3f7a35',1.4,-.4);el(-6,-1,3,4,'rgba(255,255,255,.55)')});
function regne(x,b){shadow(x,b,108,13);
  for(const s of[-1,1]){walls(x+s*62-20,b-104,40,104,'#ffe9c4','#7d4f2c');roof(`M${x+s*62-28} ${b-98} Q${x+s*62-18} ${b-128} ${x+s*62} ${b-152} Q${x+s*62+18} ${b-128} ${x+s*62+28} ${b-98} Q${x+s*62} ${b-90} ${x+s*62-28} ${b-98}Z`,'#ef6a5a','#8c2a24',x+s*62-28,b-152,56,56);line([[x+s*62,b-152],[x+s*62,b-172]],'#6e452a',3);poly([[x+s*62,b-172],[x+s*62+20,b-166],[x+s*62,b-159]],'#ffd95c','#a8781e',2);el(x+s*62,b-72,8,10,'#bfe6f7','#7d4f2c',2.4)}
  walls(x-46,b-74,92,74,'#fff3da','#7d4f2c');for(let i=0;i<4;i++)rr(x-46+i*25,b-86,17,17,3,'#fff3da','#7d4f2c',2.8);
  rr(x-20,b-46,40,46,[20,20,2,2],'#a9693f','#5e3520',3);line([[x,b-44],[x,b-3]],'#5e3520',2);el(x+6,b-20,2.4,2.4,'#ffd95c');
  block(x-26,b-58,.62,'1','#ff8a5c');block(x,b-62,.62,'2','#5cb8ee');block(x+26,b-58,.62,'3','#7cc05a')}
function home(x,b){shadow(x,b,84,12);walls(x-62,b-72,124,72,'#fff1e4','#8a4a5a');rr(x-17,b-48,34,48,[17,17,2,2],'#ff86a8','#9c3a5c',3);heart(x,b-32,6,'#fff',null);el(x+10,b-16,2.2,2.2,'#ffd95c');windowBox(x-52,b-52,27,26,['#ff8fa3','#ffd95c','#ffffff']);windowBox(x+25,b-52,27,26,['#ffffff','#ff8fa3','#ffd95c']);rr(x+28,b-138,16,34,3,'#e8b08a','#8a4a5a',2.6);
  roof(`M${x-76} ${b-66} Q${x-60} ${b-118} ${x} ${b-136} Q${x+60} ${b-118} ${x+76} ${b-66} Q${x} ${b-56} ${x-76} ${b-66}Z`,'#f58fb0','#9c3a5c',x-76,b-136,152,76);el(x,b-94,15,15,'#fffaee','#9c3a5c',2.8);heart(x,b-94,8);}
function stave(x,b){shadow(x,b,92,13);walls(x-64,b-78,128,78,'#fff6e2','#3f5f8a');rr(x-19,b-50,38,50,[19,19,2,2],'#7a8cf0','#38458f',3);el(x+10,b-20,2.4,2.4,'#ffd95c');windowBox(x-54,b-54,27,26);windowBox(x+27,b-54,27,26);
  path(`M${x} ${b-76} L${x-88} ${b-60} L${x-80} ${b-126} Q${x-36} ${b-150} ${x} ${b-124} Q${x+36} ${b-150} ${x+80} ${b-126} L${x+88} ${b-60}Z`,'#5a7fe0','#2f4691',3.2);
  path(`M${x} ${b-82} Q${x-40} ${b-94} ${x-78} ${b-70} L${x-72} ${b-128} Q${x-36} ${b-146} ${x} ${b-120}Z`,'#fffdf4','#2f4691',2.4);path(`M${x} ${b-82} Q${x+40} ${b-94} ${x+78} ${b-70} L${x+72} ${b-128} Q${x+36} ${b-146} ${x} ${b-120}Z`,'#fffdf4','#2f4691',2.4);
  c.font='900 32px "DejaVu Sans", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ef5a6a';c.fillText('A',x-38,b-108);c.fillStyle='#3f9a4e';c.fillText('a',x+38,b-108)}
function tent(x,b){shadow(x,b,84,12);const n=8,w=132;for(let i=0;i<n;i++){const a=x-w/2+i*w/n;rr(a,b-66,w/n,66,0,i%2?'#fff6fb':'#c79bf2')}rr(x-w/2,b-66,w,66,[2,2,8,8],null,'#5f3f8f',3);
  path(`M${x-22} ${b} Q${x-16} ${b-44} ${x} ${b-58} Q${x+16} ${b-44} ${x+22} ${b}Z`,'#4d3862','#5f3f8f',3);
  const p=new Path2D(`M${x-80} ${b-60} Q${x-26} ${b-84} ${x} ${b-138} Q${x+26} ${b-84} ${x+80} ${b-60}Z`);c.fillStyle='#fff6fb';c.fill(p);c.save();c.clip(p);for(let i=-2;i<3;i++)poly([[x,b-140],[x+i*36-9,b-56],[x+i*36+9,b-56]],'#b27ce8');c.restore();c.strokeStyle='#5f3f8f';c.lineWidth=3;c.stroke(p);awning(x-80,b-62,160,8,10,'#ffd95c','#ff9cc2','#8f4a7a');
  line([[x,b-138],[x,b-154]],'#5f3f8f',3);poly([[x,b-155],[x+20,b-149],[x,b-143]],'#ff5f74','#8c1c30',2)}
// Dyreræs: startporten med en pokal på, en racerbil under og en stabel dæk
function raes(x,b){shadow(x,b,62,11);
  for(const s of[-1,1]){line([[x+s*44,b],[x+s*44,b-86]],'#4a3428',11);line([[x+s*44,b],[x+s*44,b-86]],'#fff6e0',6.5)}
  rr(x-54,b-100,108,30,7,'#fff','#4a3428',3);clip(()=>c.roundRect(x-52.5,b-98.5,105,27,6),()=>{for(let i=0;i<10;i++)for(let j=0;j<3;j++)if((i+j)%2)rr(x-53+i*10.6,b-99+j*9.4,10.6,9.4,0,'#3a3444')});rr(x-54,b-100,108,30,7,null,'#4a3428',3);
  const k='#a8741a',y=b-110;for(const s of[-1,1]){c.beginPath();c.ellipse(x+s*14,y-14,7,8,0,0,TAU);paint(null,k,6);paint(null,'#ffd23e',2.6)}
  rr(x-4,y,8,9,2,'#e0a52a',k,2);rr(x-13,y+7,26,8,3,'#8a5a3a','#4a3428',2.2);path(`M${x-15} ${y-26} L${x+15} ${y-26} Q${x+15} ${y+3} ${x} ${y+3} Q${x-15} ${y+3} ${x-15} ${y-26}Z`,'#ffd23e',k,2.6);el(x-7,y-16,2.6,6,'rgba(255,255,255,.7)');
  at(x-2,b-28,.64,()=>car('#ff6f9c'));
  for(const[dx,dy]of[[0,0],[0,-11],[0,-22]])rr(x+27+dx,b-13+dy,26,12,5,'#4d4856','#2a2630',2.2)}
const pyr=(x,y,s)=>{poly([[x,y-s],[x+s,y],[x-s,y]],'#f2c46d','#8a5a24',3);poly([[x,y-s],[x+s,y],[x+s*.3,y]],'#d59b48');poly([[x,y-s],[x+s,y],[x-s,y]],null,'#8a5a24',3);for(let i=1;i<4;i++)line([[x-s*i/4+3,y-s+s*i/4],[x+s*i/4-3,y-s+s*i/4]],'rgba(140,85,30,.35)',2)};
const card=(x,y,rot,back)=>at(x,y,1,()=>{rr(-19,-24,42,54,7,'rgba(60,40,70,.22)');rr(-21,-27,42,54,7,back?'#5cb8ee':'#fffdf6','#4a3a6a',2.8);if(back){rr(-16,-22,32,44,4,null,'rgba(255,255,255,.8)',2.2);c.fillStyle='#fff';c.font='900 27px "DejaVu Sans", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,2)}else at(0,3,.52,()=>dyr('cat'))},rot);

const dyr=(t,mood)=>{animal(c,t);for(const s of[-1,1]){if(mood==='glad'){c.beginPath();c.arc(s*11,-9,5,1.1*Math.PI,1.9*Math.PI);paint(null,INK,2.8)}else{el(s*11,-11,4.8,5.4,'#2b1d18');el(s*11+1.5,-13,1.8,1.8,'#fff')}}};

// Alt, der står fast i verdenen. y = hvor det rører jorden: det afgør, hvem der står forrest.
// box = det felt, tegningen fylder [x, y, bredde, højde].
export const TING=[
  {id:'regne',y:222,box:[70,40,192,190],tegn(){regne(166,222)}},
  {id:'raes',y:222,box:[278,78,118,154],tegn(){raes(336,222)}},
  {id:'hjem',y:222,box:[396,60,168,168],tegn(){home(480,222)}},
  {id:'stave',y:222,box:[678,66,230,166],tegn(){stave(796,222);block(700,206,.95,'N','#b48cf0',-.08);block(890,208,.95,'B','#ff9f6b',.06);block(888,177,.85,'S','#5cc48a',-.1)}},
  {id:'mudder',y:392,box:[26,300,188,100],tegn(){
    for(const x of[36,204]){line([[x,392],[x,308]],'#6b4a30',9);line([[x,392],[x,308]],'#b98a5a',5)}
    c.beginPath();c.moveTo(36,314);c.quadraticCurveTo(120,332,204,314);paint(null,'#6b4a30',2.5);
    path('M58 319 L70 321 L78 326 L88 324 L100 327 L106 340 L95 344 L93 364 L63 361 L64 341 L52 336Z','#ff9cc2','#a83f6d',2.4);
    path('M116 324 L148 324 L150 360 L136 360 L132 340 L128 360 L114 360Z','#7bbdf0','#2f6898',2.4);
    path('M164 322 L188 318 L190 352 L166 356Z','#fff8d8','#a8894a',2.4);heart(177,336,6,'#ff5f74',null);
    for(const x of[70,92,120,144,168,184])rr(x-2,316+4*Math.sin((x-36)/168*3.1),4,9,1.5,'#ffd95c','#8a6a1e',1)}},
  {id:'koere',y:440,box:[270,264,200,212],tegn(){c.save();c.translate(364-98*.86,0);c.scale(.86,.86);garage(0,440/.86);c.restore();
    at(424,444,.62,()=>{at(4,8,1,()=>rr(-54,-36,108,72,25,'rgba(40,55,20,.2)'));car('#4a9ae8')})}},
  {id:'vende',y:440,box:[508,270,196,190],tegn(){tent(606,436);card(540,418,-.1);card(672,418,.1);card(640,428,-.04,true)}},
  {id:'kalaha',y:420,box:[714,306,250,160],tegn(){shadow(836,420,100,12);pyr(898,414,60);pyr(826,420,104);rr(810,388,32,32,[16,16,0,0],'#5e3a1c','#8a5a24',2.5);
    at(884,432,1,()=>{shadow(0,14,50,7);rr(-48,-15,96,29,14,'#c47a35','#5e3218',3);for(let i=0;i<4;i++)for(const y of[-6,6])el(-24+i*16,y,6.4,4.9,'#6b3a1a');for(const s of[-1,1])el(s*39,0,4.8,10,'#6b3a1a')});
    [[860,426],[876,426],[892,438],[908,426],[860,438]].forEach(([x,y],i)=>c.drawImage(gem(4,i),x-6,y-7,12,12))}},
  {id:'aebletrae',y:204,box:[14,122,80,92],tegn(){at(54,176,1,()=>{deco('tree',0,28,0,1.05);for(const[x,y]of[[-12,-8],[10,-14],[2,2]])apple(x,y,.42)})}},
];
const plante=(n,x,y,s=1,i=0)=>{const r=(n==='tree'?[-36,-68,72,78]:n==='palm'?[-44,-92,100,104]:[-28,-32,56,44]).map((v)=>v*s);
  TING.push({id:n,y,box:[x+r[0],y+r[1],r[2],r[3]],tegn(){deco(n,x,y,i,s)}})};
for(const[x,y,s]of[[28,70,1],[640,80,1],[936,78,1],[606,200,.8],[478,414,.85]])plante('tree',x,y,s);
for(const[x,y,s]of[[30,236,1],[22,520,.9],[484,532,.9],[938,524,.9]])plante('bush',x,y,s);
plante('palm',930,436,1.05);plante('palm',936,474,.7);plante('mushroom',268,530,.9,1);
TING.sort((a,b)=>a.y-b.y);

// ---------- jorden ----------
const skygge=(g)=>/^rgba\((30, 40|40, 55), 20/.test(g.fillStyle);   // farven i shadow() og i Mudderdyrs pynt
const kurve=(...p)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(i-1,0)],b=p[i],d=p[i+1],e=p[Math.min(i+2,p.length-1)];for(let t=0;t<1;t+=.05)o.push([0,1].map((q)=>.5*((2*b[q])+(d[q]-a[q])*t+(2*a[q]-5*b[q]+4*d[q]-e[q])*t*t+(3*b[q]-a[q]-3*d[q]+e[q])*t*t*t)))}o.push(p[p.length-1]);return o};
const VEJE=[kurve([110,252],[260,262],[400,250],[560,252],[700,262],[860,250]),kurve([70,480],[240,486],[400,478],[560,482],[720,486],[890,478]),kurve([238,262],[250,330],[232,400],[240,486]),kurve([724,260],[712,330],[732,400],[720,486])];
// (x0, y0, w, h) er hele skærmen i verdenens egne mål. Er skærmen højere eller bredere end verdenen, fortsætter græsset.
export function jord(g,x0,y0,w,h){
  pen(g);const th=THEMES.meadow,R=rng(23);
  c.fillStyle=th.base;c.fillRect(x0,y0,w,h);
  for(let i=0;i<70;i++){c.globalAlpha=.6;el(-300+R()*1560,-200+R()*940,40+R()*90,22+R()*45,th.blot[i%2])}c.globalAlpha=1;
  const plet=(x,y,rx,ry,k)=>{c.globalAlpha=.35;el(x,y,rx+12,ry+9,k);c.globalAlpha=1;el(x,y,rx,ry,k)};
  plet(850,385,128,92,'#f6e3ae');plet(118,392,118,78,'#8fc66a');plet(166,150,150,84,'#b9e283');plet(796,150,150,84,'#cfe8f7');plet(610,385,98,76,'#fbd3e4');
  drawRoads(c,VEJE,th,.86);
  for(let i=0;i<46;i++){const p=VEJE[i%4],q=p[Math.floor(R()*p.length)];el(q[0]+(R()-.5)*34,q[1]+(R()-.5)*34,1.6+R()*2.4,1.2+R()*1.6,th.edge)}
  for(const[x,y]of[[300,130],[400,110],[570,110],[340,320],[480,330],[180,310],[790,300],[660,310],[30,320],[930,300],[420,524],[640,524]])deco('tuft',x,y);
  [[655,140,3],[590,140,2],[330,305,3],[470,300,0],[640,300,1],[180,335,4],[300,440,2],[340,524,0],[540,524,3],[800,524,1],[100,526,2],[20,290,1],[770,320,3]].forEach(([x,y,n])=>deco('flower',x,y,n));
  // uden for verdenen: træer og blomster i kanten
  const ude=[];for(let i=0;i<60;i++){const x=-280+R()*1520,y=-140+R()*860,n=['tree','bush','flower','tuft'][i%4];if(x>-45&&x<1005&&y>-6&&y<(n==='tree'?628:575))continue;ude.push([n,x,y,i])}
  ude.sort((a,b)=>a[2]-b[2]).forEach((d)=>deco(...d));
  // tingenes skygger ligger i jorden, så de bliver liggende, når et hus hopper
  const P=CanvasRenderingContext2D.prototype,fjern=['stroke','fillRect','fillText','drawImage'];
  g.fill=function(...a){if(skygge(this))P.fill.apply(this,a)};for(const f of fjern)g[f]=()=>{};
  for(const t of TING)t.tegn();
  delete g.fill;for(const f of fjern)delete g[f];
  el(120,424,82,29,'#a07a4e');el(120,424,75,25,'#6f4a2d','#56361f',2.5);el(92,415,24,6,'rgba(255,225,180,.28)');el(156,432,14,4,'rgba(255,225,180,.22)');
}

// ---------- billeder, der bruges igen og igen ----------
// uden = uden skygger, for dem har jorden allerede.
export function billede(scale,[x,y,w,h],tegn,uden=false){
  const k=document.createElement('canvas');k.width=Math.ceil(w*scale);k.height=Math.ceil(h*scale);
  const g=k.getContext('2d');g.scale(scale,scale);g.translate(-x,-y);
  if(uden)g.fill=function(...a){if(!skygge(this))CanvasRenderingContext2D.prototype.fill.apply(this,a)};
  pen(g);tegn();k.box=[x,y,w,h];return k;
}
// Figurerne tegnes med (0,0) mellem fødderne
export const FELT=[-34,-76,68,84];
export const FIGUR={
  person:(hvem,p)=>()=>at(0,-44*.72,.72,()=>person(PEOPLE[hvem],p)),
  dyr:(t,mood)=>()=>at(0,-28,.66,()=>dyr(t,mood)),
  // Mudderet tegnes "oven på" dyret, så det skal have sit eget lærred
  mudder:(t,lag)=>()=>{const o=document.createElement('canvas');o.width=o.height=480;const g=o.getContext('2d');g.scale(4,4);g.translate(60,60);g.lineJoin=g.lineCap='round';muddy(g,t,lag);c.drawImage(o,-48,-30-48,96,96);el(0,2,26,6,'#6f4a2d')},
  froe:()=>()=>at(0,-26,.62,()=>HELPERS.frog(c)),
  kat:(mood)=>()=>at(0,-38,1,()=>{path('M-17 36 Q-20 8 0 8 Q20 8 17 36 Q0 41 -17 36Z','#f7ac66',INK,2.5);path('M-11 14 Q0 24 11 14 L13 20 Q0 31 -13 20Z','#2fa7a0',INK,2);c.drawImage(face(3,'kat',mood==='glad'?'happy':'open'),-26,-30,52,52)}),
};
export const SMAAT={
  skygge:[[-18,-8,36,16],()=>shadow(0,0,15,5.5)],
  hjerte:[[-12,-12,24,24],()=>heart(0,0,8)],
  stjerne:[[-12,-12,24,24],()=>{c.beginPath();for(let i=0;i<10;i++){const a=-1.57+i*Math.PI/5,r=i%2?4.5:10;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();paint('#ffd95c','#b98a1e',2)}],
  roeg:[[-12,-12,24,24],()=>el(0,0,9,8,'rgba(255,255,255,.8)')],
  mudder:[[-6,-6,12,12],()=>el(0,0,4.5,4,'#7a5233','#56361f',1.4)],
  aeble:[[-12,-14,24,26],()=>apple(0,1,.6)],
  sommerfugl0:[[-18,-14,36,28],()=>sommerfugl(1)],
  sommerfugl1:[[-18,-14,36,28],()=>sommerfugl(.45)],
  // boble over hovedet: enten controllerens knap eller mellemrumstasten
  knap:[[-32,-50,64,54],()=>{boble();el(0,-22,14,13,'#8c1c30');el(0,-27,14,13,'#ef4b55','#8c1c30',2.6);el(-5,-32,4.5,2.6,'rgba(255,255,255,.65)')}],
  mellemrum:[[-32,-50,64,54],()=>{boble();rr(-20,-33,40,18,5,'#b9ae9c',INK,2);rr(-20,-36,40,17,5,'#fff',INK,2);line([[-8,-28],[-8,-25],[8,-25],[8,-28]],INK,2.2)}],
  pind:[[-32,-50,64,54],()=>{boble();el(0,-16,16,6,'#55505c','#2e2a34',2.4);line([[0,-17],[7,-32]],'#2e2a34',6);el(8,-35,7,7,'#ef4b55','#8c1c30',2.4)}],
  pile:[[-32,-50,64,54],()=>{boble();for(const[x,y,r]of[[0,-36,0],[-14,-21,-1.57],[0,-21,3.14],[14,-21,1.57]])at(x,y,1,()=>{rr(-6.5,-6.5,13,13,3.5,'#fff',INK,1.8);poly([[0,-3.2],[3.4,2.4],[-3.4,2.4]],INK)},r)}],
};
const boble=()=>path('M-26 -36 Q-26 -48 -14 -48 L14 -48 Q26 -48 26 -36 L26 -18 Q26 -7 14 -7 L6 -7 L0 1 L-6 -7 L-14 -7 Q-26 -7 -26 -18Z','#fffaf0','#c9a06a',2.8);
const sommerfugl=(k)=>{for(const s of[-1,1]){el(s*7*k,-3,6.5*k,7.5,'#b48cf0','#5f429c',1.8,s*.5*k);el(s*5*k,6,4.5*k,5,'#d6bcff','#5f429c',1.6,s*.3*k)}line([[0,-6],[0,8]],INK,3)};
