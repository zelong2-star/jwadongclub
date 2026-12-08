/* 비 테마 (실험실) — A 빗줄기+물결 / B 어두운 비+번개 / C 유리창 빗방울. 켜진 기기에서만 불러와요. */
(function(){if(window.JWrain)return;
var K='jwrain',S={on:0,st:'S',snd:1,lv:2,auto:0,au:0},WS='',RD=null;try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
var PR={S:{nm:'봄비',n:44,v:[360,540],l:[10,16],a:[.4,.7],sl:.1,tint:'rgba(150,190,150,.07)',col:'rgb(70,125,105)',w:1.3,rip:1,fl:0,rp:7,snd:{lo:1500,hi:10000,g:.3,bed:.45,cr:28,ca:.55,lw:0,pl:0,th:0}},
 J:{nm:'장맛비',n:190,v:[950,1450],l:[22,40],a:[.4,.8],sl:.26,tint:'rgba(15,25,45,.42)',col:'rgb(185,208,245)',w:1.5,rip:1,fl:1,rp:14,snd:{lo:250,hi:9000,g:.7,bed:1,cr:170,ca:.9,lw:.5,pl:0,th:1}}};
if(!PR[S.st])S.st='S';if(!(S.lv>=1&&S.lv<=3))S.lv=2;
var LV={1:{sp:.62,an:.45,nm:'약'},2:{sp:1,an:1,nm:'중'},3:{sp:1.45,an:1.8,nm:'강'}};
function sv(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
var rd=matchMedia('(prefers-reduced-motion:reduce)').matches,cv,cx,W,H,dpr,raf=0,last=0,D=[],R=[],fl=0,nf=0,fe=null;
var NAMES={S:'봄비',J:'장맛비'};
function rnd(a,b){return a+Math.random()*(b-a)}

/* 빗소리(합성): 가는 빗소리 노이즈 + 잔 물방울 — 앱 소리 설정을 따라요 */
var AC,MG,NS,dtm=0;
function sOK(){try{return !!S.on&&!!S.snd&&(typeof ST==='undefined'||!!ST.snd)&&!document.hidden}catch(e){return false}}
function vol(){try{var v=(typeof ST!=='undefined'&&ST.vr!=null)?ST.vr:60;return Math.max(0,Math.min(1.5,v/60))}catch(e){return 1}}
function sStart(){if(!sOK()||NS)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();
 var go=function(){if(!sOK()||NS)return;var q=P().snd,sr=AC.sampleRate,L=sr*8,bf=AC.createBuffer(2,L,sr);for(var c=0;c<2;c++){var d=bf.getChannelData(c),lw=0,ph=Math.random()*6.28;for(var i=0;i<L;i++){var w=Math.random()*2-1;lw=lw*.985+w*.015;var m=1+.14*Math.sin(2*Math.PI*i/L*3+ph)+.09*Math.sin(2*Math.PI*i/L*7+ph*2);d[i]=(w*q.bed+lw*q.lw*14)*m*.5}
  var nc=Math.round(q.cr*8);for(var k=0;k<nc;k++){var p0=Math.floor(Math.random()*(L-400)),len=40+Math.floor(Math.random()*160),am=q.ca*Math.pow(Math.random(),2.2)*1.6,pv=0;for(var z=0;z<len;z++){var x=Math.random()*2-1;pv=x-pv*.5;d[p0+z]+=pv*am*Math.exp(-z/(len*.3))}}
  for(var k=0;k<q.pl*8;k++){var p0=Math.floor(Math.random()*(L-2500)),len=900,f0=260+Math.random()*340,am=.5*(.4+Math.random()*.6);for(var z=0;z<len;z++){var tt=z/sr;d[p0+z]+=Math.sin(2*Math.PI*f0*(1+.5*Math.exp(-tt*30))*tt)*Math.exp(-tt*55)*am}}
  var ss=0;for(var i=0;i<L;i++)ss+=d[i]*d[i];var gk=.2/Math.sqrt(ss/L);for(var i=0;i<L;i++)d[i]=Math.tanh(d[i]*gk*1.2)*.9;}
  var n=AC.createBufferSource();n.buffer=bf;n.loop=true;var hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=q.lo;var lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=q.hi;
  MG=AC.createGain();MG.gain.value=0;n.connect(hp);hp.connect(lp);lp.connect(MG);MG.connect(AC.destination);n.start();NS=n;MG.gain.setTargetAtTime(q.g*vol(),AC.currentTime,.6)};
 if(AC.state==='suspended'){AC.resume().then(go).catch(function(){});var once=function(){document.removeEventListener('pointerdown',once,true);try{AC.resume().then(go)}catch(e){}};document.addEventListener('pointerdown',once,true)}else go()}catch(e){}}
function sDrops(){clearTimeout(dtm);if(!NS||!sOK())return;var q=P().snd;try{var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';var f=q.dlo+Math.random()*(q.dhi-q.dlo);o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.3,t+.02);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(q.da*vol()*(.3+Math.random()*.7),t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.04);o.connect(g);g.connect(MG);o.start(t);o.stop(t+.06)}catch(e){}dtm=setTimeout(sDrops,1000/q.dr*(.5+Math.random()))}
function thunder(){if(!NS||!sOK())return;try{var t=AC.currentTime,L=Math.floor(AC.sampleRate*3.4),bf=AC.createBuffer(1,L,AC.sampleRate),d=bf.getChannelData(0),y=0;for(var i=0;i<L;i++){var tt=i/AC.sampleRate;y=y*.985+(Math.random()*2-1)*.015;d[i]=y*3*(1-Math.exp(-tt*6))*Math.exp(-tt/1.0)*(1+.5*Math.sin(tt*9)*Math.exp(-tt/1.4))}var n=AC.createBufferSource();n.buffer=bf;var g=AC.createGain();g.gain.value=.9*vol();var lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;n.connect(lp);lp.connect(g);g.connect(AC.destination);n.start(t)}catch(e){}}
function sStop(){clearTimeout(dtm);var n=NS,g=MG;NS=null;if(n&&g){try{g.gain.setTargetAtTime(0,AC.currentTime,.25);setTimeout(function(){try{n.stop()}catch(e){}},1200)}catch(e){}}}
function sSync(){if(sOK())sStart();else sStop()}
document.addEventListener('visibilitychange',sSync);
function build(){if(cv)return;cv=document.createElement('canvas');cv.id='jwrain';cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:59;pointer-events:none';cx=cv.getContext('2d');document.body.appendChild(cv);fe=document.createElement('div');fe.style.cssText='position:fixed;inset:0;z-index:59;pointer-events:none;background:#fff;opacity:0';document.body.appendChild(fe);addEventListener('resize',size);document.addEventListener('visibilitychange',function(){if(document.hidden)stop();else if(S.on)go()});size()}
function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);seed();if(rd)frame(16)}
function P(){return PR[S.st]||PR.S}
function seed(){D=[];R=[];var p=P(),k=Math.min(1.6,W*H/(390*780)),n=Math.round(p.n*k);for(var i=0;i<n;i++)D.push({x:rnd(0,W+80),y:rnd(-H,H),l:rnd(p.l[0],p.l[1])*Math.sqrt(LV[S.lv].sp),v:rnd(p.v[0],p.v[1])*LV[S.lv].sp,a:rnd(p.a[0],p.a[1])});nf=rnd(5,12)}
function frame(dt){cx.clearRect(0,0,W,H);var s=Math.min(.05,dt/1000),p=P(),sl=p.sl*LV[S.lv].an;
 cx.fillStyle=p.tint;cx.fillRect(0,0,W,H);
 cx.strokeStyle=p.col;cx.lineWidth=p.w;
 D.forEach(function(d){d.y+=d.v*s;d.x-=d.v*s*sl;if(d.y>H){if(p.rip&&Math.random()<(S.st==='J'?.3:.25)&&R.length<p.rp)R.push({x:d.x,y:H-rnd(4,60),r:1,m:rnd(8,S.st==='J'?22:15)});d.y=rnd(-40,-5);d.x=rnd(0,W+80)}cx.beginPath();cx.moveTo(d.x,d.y);cx.lineTo(d.x-d.l*sl,d.y+d.l);cx.globalAlpha=d.a;cx.stroke()});cx.globalAlpha=1;
 cx.strokeStyle=p.col;cx.lineWidth=1.2;for(var i=R.length-1;i>=0;i--){var r=R[i];r.r+=s*22;cx.globalAlpha=Math.max(0,.7*(1-r.r/r.m));cx.beginPath();cx.ellipse(r.x,r.y,r.r,r.r*.35,0,0,6.3);cx.stroke();if(r.r>r.m)R.splice(i,1)}cx.globalAlpha=1;
 if(p.fl&&!rd){nf-=s;if(nf<=0){nf=rnd(8,18);flash();if(p.snd.th)setTimeout(thunder,rnd(500,1800))}}}
function flash(){if(!fe)return;try{fe.animate([{opacity:0},{opacity:.55,offset:.08},{opacity:.05,offset:.18},{opacity:.4,offset:.28},{opacity:0}],{duration:650})}catch(e){}}
function loop(t){if(!S.on){return}var dt=last?t-last:16;last=t;frame(dt);raf=requestAnimationFrame(loop)}
function go(){stop();if(rd){frame(16);return}last=0;raf=requestAnimationFrame(loop)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
function apply(){if(S.on){build();cv.style.display='';seed();go()}else{stop();if(cv)cv.style.display='none'}sSync()}
function row(after){if(!after||document.getElementById('rnrow'))return;var r=document.createElement('div');r.className='sr';r.id='rnrow';r.style.flexWrap='wrap';
 function dw(){r.innerHTML='<span class="tn">비 테마 (테스트)<small class="mu">화면에 비가 내려요 · 켜면 이 기기 화면에만 보여요</small></span><span class="fl"><button class="b sm'+(S.on?' g':' o')+'" id="rnon">'+(S.on?'끄기':'켜기')+'</button><button class="b sm'+(S.auto?' g':' o')+'" id="rnau" style="margin-left:6px">비 오면 자동</button></span>'+(S.auto&&WS?'<small class="mu" style="flex-basis:100%;margin-top:4px">'+WS+'</small>':'')+(S.on?'<span class="fl" style="flex-basis:100%;flex-wrap:wrap;gap:6px;margin-top:8px">'+['S','J'].map(function(k){return'<button class="b sm '+(S.st===k?'g':'o')+'" data-r="'+k+'">'+NAMES[k]+'</button>'}).join('')+'<span style="width:8px"></span>'+[1,2,3].map(function(k){return'<button class="b sm '+(S.lv===k?'g':'o')+'" data-l="'+k+'">'+LV[k].nm+'</button>'}).join('')+'<span style="width:8px"></span><button class="b sm '+(S.snd?'g':'o')+'" id="rnsn">빗소리</button></span>':'');
  RD=dw;r.querySelector('#rnon').onclick=function(){S.on=S.on?0:1;S.au=0;sv();apply();dw()};r.querySelector('#rnau').onclick=function(){S.auto=S.auto?0:1;if(!S.auto&&S.au){S.au=0;S.on=0;apply()}if(!S.auto)WS='';sv();dw();wxLoop()};
  r.querySelectorAll('[data-l]').forEach(function(b){b.onclick=function(){S.lv=+b.dataset.l;sv();seed();dw()}});var sn=r.querySelector('#rnsn');if(sn)sn.onclick=function(){S.snd=S.snd?0:1;sv();sSync();dw()};r.querySelectorAll('[data-r]').forEach(function(b){b.onclick=function(){S.st=b.dataset.r;sv();sStop();apply();dw()}})}
 dw();after.parentNode.insertBefore(r,after.nextSibling)}

/* 비 오면 자동: 좌동(부산) 현재 강수량을 Open-Meteo에서 확인 — 인터넷 연결 필요. 자동으로 켠 것만 자동으로 꺼요. */
var WT=0,WB=0;
function wx(){if(!S.auto||document.hidden||WB)return;if(navigator.onLine===false){WS='인터넷에 연결되면 확인해요';RD&&RD();return}WB=1;
 fetch('https://api.open-meteo.com/v1/forecast?latitude=35.17&longitude=129.18&current=precipitation,rain&timezone=Asia%2FSeoul',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){WB=0;var c=j.current||{},mm=Math.max(+c.precipitation||0,+c.rain||0),on=mm>=0.1;
  if(on){var lv=mm<1?1:mm<4?2:3,st=mm>=2.5?'J':'S';if(!S.on||S.au){var ch=!S.on||S.lv!==lv||S.st!==st;S.on=1;S.au=1;S.lv=lv;S.st=st;sv();if(ch){apply()}}WS='지금 비 와요 ('+mm.toFixed(1)+'mm/h)'+(S.au?' · 자동으로 켜졌어요':'')}
  else{if(S.on&&S.au){S.on=0;S.au=0;sv();apply();WS='비가 그쳐서 껐어요'}else WS='지금 비 안 와요'}
  RD&&RD()}).catch(function(){WB=0;WS='날씨를 확인하지 못했어요'})}
function wxLoop(){clearInterval(WT);if(S.auto){wx();WT=setInterval(wx,600000)}}
document.addEventListener('visibilitychange',function(){if(!document.hidden)wx()});addEventListener('online',wx);
window.JWrain={row:row,apply:apply,state:function(){return S},vol:function(){try{if(MG&&NS)MG.gain.setTargetAtTime(P().snd.g*vol(),AC.currentTime,.1)}catch(e){}}};
if(S.on)apply();
wxLoop();
})();
