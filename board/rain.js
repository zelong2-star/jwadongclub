/* 비 테마 (실험실) — A 빗줄기+물결 / B 어두운 비+번개 / C 유리창 빗방울. 켜진 기기에서만 불러와요. */
(function(){if(window.JWrain)return;
var K='jwrain',S={on:0,st:'A'};try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
function sv(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
var rd=matchMedia('(prefers-reduced-motion:reduce)').matches,cv,cx,W,H,dpr,raf=0,last=0,D=[],R=[],fl=0,nf=0,fe=null;
var NAMES={A:'빗줄기',B:'어두운 비',C:'유리창'};
function rnd(a,b){return a+Math.random()*(b-a)}
function build(){if(cv)return;cv=document.createElement('canvas');cv.id='jwrain';cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:59;pointer-events:none';cx=cv.getContext('2d');document.body.appendChild(cv);fe=document.createElement('div');fe.style.cssText='position:fixed;inset:0;z-index:59;pointer-events:none;background:#fff;opacity:0';document.body.appendChild(fe);addEventListener('resize',size);document.addEventListener('visibilitychange',function(){if(document.hidden)stop();else if(S.on)go()});size()}
function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);seed();if(rd)frame(16)}
function seed(){D=[];R=[];var n=S.st==='C'?Math.min(60,Math.round(W*H/9000)):Math.min(S.st==='B'?130:90,Math.round(W*H/5500));for(var i=0;i<n;i++)D.push(S.st==='C'?{x:rnd(0,W),y:rnd(0,H),r:rnd(2.5,7),v:0,w:rnd(2,9)}:{x:rnd(0,W),y:rnd(-H,H),l:rnd(14,28),v:rnd(620,980),a:rnd(.35,.7)});nf=rnd(5,12)}
function frame(dt){cx.clearRect(0,0,W,H);var s=Math.min(.05,dt/1000);
 if(S.st==='C'){cx.fillStyle='rgba(120,150,190,.14)';cx.fillRect(0,0,W,H);
  D.forEach(function(d){if(d.v){d.y+=d.v*s;d.v*=.985;if(d.v<8)d.v=0;d.tr=(d.tr||0)+d.v*s;if(d.y>H+10){d.y=rnd(-30,0);d.x=rnd(0,W);d.v=0}}else if(Math.random()<.0009*Math.min(3,dt/16)){d.v=rnd(60,150)}
   if(d.v){cx.strokeStyle='rgba(255,255,255,.28)';cx.lineWidth=d.r*.5;cx.beginPath();cx.moveTo(d.x,d.y-Math.min(d.tr,70));cx.lineTo(d.x,d.y);cx.stroke()}
   var g=cx.createRadialGradient(d.x-d.r*.3,d.y-d.r*.3,1,d.x,d.y,d.r*1.3);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(150,185,230,.32)');g.addColorStop(1,'rgba(60,90,140,.32)');cx.fillStyle=g;cx.beginPath();cx.ellipse(d.x,d.y,d.r*.85,d.r*1.15,0,0,6.3);cx.fill()});return}
 if(S.st==='B'){cx.fillStyle='rgba(12,22,42,.5)';cx.fillRect(0,0,W,H)}
 cx.strokeStyle=S.st==='B'?'rgb(190,215,255)':'rgb(70,110,170)';cx.lineWidth=S.st==='B'?1.2:1.4;
 D.forEach(function(d){d.y+=d.v*s;d.x-=d.v*s*.2;if(d.y>H){if(S.st==='A'&&Math.random()<.35&&R.length<12)R.push({x:d.x,y:H-rnd(4,40),r:1,m:rnd(10,18)});d.y=rnd(-40,-5);d.x=rnd(0,W+60)}cx.beginPath();cx.moveTo(d.x,d.y);cx.lineTo(d.x-d.l*.2,d.y+d.l);cx.globalAlpha=d.a;cx.stroke()});cx.globalAlpha=1;
 if(S.st==='A'){cx.strokeStyle='rgba(70,110,170,.5)';cx.lineWidth=1.2;for(var i=R.length-1;i>=0;i--){var r=R[i];r.r+=s*22;cx.globalAlpha=Math.max(0,1-r.r/r.m);cx.beginPath();cx.ellipse(r.x,r.y,r.r,r.r*.35,0,0,6.3);cx.stroke();if(r.r>r.m)R.splice(i,1)}cx.globalAlpha=1}
 if(S.st==='B'&&!rd){nf-=s;if(nf<=0){nf=rnd(6,14);flash()}}}
function flash(){if(!fe)return;try{fe.animate([{opacity:0},{opacity:.55,offset:.08},{opacity:.05,offset:.18},{opacity:.4,offset:.28},{opacity:0}],{duration:650})}catch(e){}}
function loop(t){if(!S.on){return}var dt=last?t-last:16;last=t;frame(dt);raf=requestAnimationFrame(loop)}
function go(){stop();if(rd){frame(16);return}last=0;raf=requestAnimationFrame(loop)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
function apply(){if(S.on){build();cv.style.display='';seed();go()}else{stop();if(cv)cv.style.display='none'}}
function row(after){if(!after||document.getElementById('rnrow'))return;var r=document.createElement('div');r.className='sr';r.id='rnrow';r.style.flexWrap='wrap';
 function dw(){r.innerHTML='<span class="tn">비 테마 (테스트)<small class="mu">화면에 비가 내려요 · 켜면 이 기기 화면에만 보여요</small></span><span class="fl"><button class="b sm'+(S.on?' g':' o')+'" id="rnon">'+(S.on?'끄기':'켜기')+'</button></span>'+(S.on?'<span class="fl" style="flex-basis:100%;flex-wrap:wrap;gap:6px;margin-top:8px">'+['A','B','C'].map(function(k){return'<button class="b sm '+(S.st===k?'g':'o')+'" data-r="'+k+'">'+NAMES[k]+'</button>'}).join('')+'</span>':'');
  r.querySelector('#rnon').onclick=function(){S.on=S.on?0:1;sv();apply();dw()};
  r.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){S.st=b.dataset.r;sv();apply();dw()}})}
 dw();after.parentNode.insertBefore(r,after.nextSibling)}
window.JWrain={row:row,apply:apply,state:function(){return S}};
if(S.on)apply();
})();
