/* 기념 사진 표지 만들기 (100·500·1000번째): 사람만 오려내서 제호·큰 숫자·이름 글자 사이에 끼워 넣어요.
   사진은 기기 안에서만 처리돼요(밖으로 나가지 않음). 실패하면 호출한 쪽이 옛 카드로 대신해요. */
(function(){
var IV='#F5F0E5',YE='#FFD400',BASE=(function(){var s=document.currentScript;return s&&s.src?s.src.replace(/[^\/]*$/,''):''})();var VQ=(function(){var s=document.currentScript;var m=s&&s.src?/\?.*$/.exec(s.src):null;return m?m[0]:''})();
function loadScript(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=function(){no(new Error('load '+u))};document.head.appendChild(s)})}
var fontsP=null;
var fontsDP=null;
function ldf(defs){return Promise.all(defs.map(function(d){var f=new FontFace(d[3]||'JWBC','url('+BASE+d[2]+')',Object.assign({style:d[0],weight:d[1]},d[4]||{}));return f.load().then(function(x){document.fonts.add(x)})}))}
/* 파랑(D) 스타일 글꼴(도현·동해독도)은 스타일이 정해진 뒤에 따로 받음 (미리 받아 둔 기본 글꼴 캐시와 분리) */
function fonts(){var base=fontsP||(fontsP=ldf([['normal','600','fonts/bc600.woff2'],['italic','600','fonts/bc600i.woff2'],['italic','800','fonts/bc800i.woff2'],['normal','400 600','fonts/pl6.woff2','JWPL',{unicodeRange:'U+AC00-D7A3,U+1100-11FF,U+3130-318F'}],['normal','700','fonts/pl7.woff2','JWPL',{unicodeRange:'U+AC00-D7A3,U+1100-11FF,U+3130-318F'}],['normal','800 900','fonts/pl8.woff2','JWPL',{unicodeRange:'U+AC00-D7A3,U+1100-11FF,U+3130-318F'}]]).then(function(){return Promise.all(['800 40px JWPL, Pretendard','700 40px JWPL, Pretendard','600 40px JWPL, Pretendard'].map(function(f){return document.fonts.load(f,'출석회원번째홍길동')}))}));
 if(window.__covStyle!='D'&&window.__covStyle!='F')return base;if(!fontsDP)fontsDP=ldf([['normal','400','fonts/dh.woff2','JWDH'],['normal','400','fonts/dd.woff2','JWDD'],['normal','900','fonts/pf9.woff2','JWPF'],['italic','900','fonts/pf9i.woff2','JWPF']]).catch(function(e){fontsDP=null;throw e});return Promise.all([base,fontsDP])}
var ssP=null;
function getSeg(){if(ssP)return ssP;ssP=(async function(){if(typeof SelfieSegmentation==='undefined')await loadScript(BASE+'face/seg/selfie_segmentation.js');
 var ss=new SelfieSegmentation({locateFile:function(f){return BASE+'face/seg/'+f}});ss.setOptions({modelSelection:0});await ss.initialize();return ss})();ssP.catch(function(){ssP=null});return ssP}
async function seg(cv){var ss=await getSeg();return await new Promise(function(ok,no){var t=setTimeout(function(){no(new Error('seg timeout'))},20000);ss.onResults(function(r){clearTimeout(t);ok(r.segmentationMask)});ss.send({image:cv}).catch(no)})}
function cleanMask(m){var w=m.width,h=m.height,c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');g.drawImage(m,0,0);
 var d=g.getImageData(0,0,w,h).data,a=new Uint8Array(w*h),i;for(i=0;i<w*h;i++)a[i]=d[i*4]>140?1:0;
 var sx=-1,sy=-1,x,y;for(y=h-1;y>h*.6&&sx<0;y-=4)for(x=Math.floor(w*.4);x<w*.6;x+=4)if(a[y*w+x]){sx=x;sy=y;break}
 if(sx<0)throw new Error('no person');
 var keep=new Uint8Array(w*h),st=[sy*w+sx];keep[st[0]]=1;while(st.length){var p=st.pop();x=p%w;y=(p/w)|0;
  if(x>0&&a[p-1]&&!keep[p-1]){keep[p-1]=1;st.push(p-1)}if(x<w-1&&a[p+1]&&!keep[p+1]){keep[p+1]=1;st.push(p+1)}
  if(y>0&&a[p-w]&&!keep[p-w]){keep[p-w]=1;st.push(p-w)}if(y<h-1&&a[p+w]&&!keep[p+w]){keep[p+w]=1;st.push(p+w)}}
 var o=document.createElement('canvas');o.width=w;o.height=h;var og=o.getContext('2d'),id=og.createImageData(w,h),x0=w,x1=0,y0=h,y1=0,n=0;
 for(i=0;i<w*h;i++){id.data[i*4+3]=keep[i]?255:0;if(keep[i]){n++;x=i%w;y=(i/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(n<w*h*.04)throw new Error('person too small');
 og.putImageData(id,0,0);
 var e=document.createElement('canvas');e.width=w;e.height=h;var eg=e.getContext('2d');eg.drawImage(o,0,0);eg.globalCompositeOperation='destination-in';var R=Math.max(3,Math.round(w/190));for(var k=0;k<16;k++){var an=k/16*6.2832;eg.drawImage(o,Math.cos(an)*R,Math.sin(an)*R)}
 var s=document.createElement('canvas');s.width=w;s.height=h;var sg=s.getContext('2d');sg.filter='blur(2px)';sg.drawImage(e,0,0);
 return{c:s,bb:[x0,y0,x1,y1],d:s}}
/* 고품질 누끼 (IS-Net 512, 브라우저 안에서 실행, 연속 투명도 Soft Alpha) */
var hqP=null;
function hqOn(){try{return window.__hq!=null?!!window.__hq:localStorage.getItem('jwcov-hq')!='0'}catch(e){return true}}
function getHQ(){if(hqP)return hqP;hqP=(async function(){if(!window.JWbg)await loadScript(BASE+'face/bgr/bundle.js');return window.JWbg})();hqP.catch(function(){hqP=null});return hqP}
async function segHQ(cv){var f=await getHQ(),m=await f(cv,new URL(BASE+'face/bgr/',location.href).href,768),c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;var g=c.getContext('2d');g.drawImage(cv,0,0);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);return c}
/* 연속 알파 유지 + 사람 덩어리만 남김(배경 쪽 잔여물 제거) */
function cleanAlpha(c){var w=c.width,h=c.height,g=c.getContext('2d'),im=g.getImageData(0,0,w,h),d=im.data,a=new Uint8Array(w*h),i,x,y;
 for(i=0;i<w*h;i++)a[i]=d[i*4+3]>128?1:0;
 var sx=-1,sy=-1;for(y=h-1;y>h*.6&&sx<0;y-=4)for(x=Math.floor(w*.4);x<w*.6;x+=4)if(a[y*w+x]){sx=x;sy=y;break}
 if(sx<0)throw new Error('no person');
 var keep=new Uint8Array(w*h),st=[sy*w+sx];keep[st[0]]=1;while(st.length){var p=st.pop();x=p%w;y=(p/w)|0;
  if(x>0&&a[p-1]&&!keep[p-1]){keep[p-1]=1;st.push(p-1)}if(x<w-1&&a[p+1]&&!keep[p+1]){keep[p+1]=1;st.push(p+1)}
  if(y>0&&a[p-w]&&!keep[p-w]){keep[p-w]=1;st.push(p-w)}if(y<h-1&&a[p+w]&&!keep[p+w]){keep[p+w]=1;st.push(p+w)}}
 /* 사람 영역을 조금 넓힌 허용 구역(머리카락 잔털 포함)을 만들어 그 밖의 반투명 잔여물은 지움 */
 var kc=document.createElement('canvas');kc.width=w;kc.height=h;var kg=kc.getContext('2d'),kd=kg.createImageData(w,h);for(i=0;i<w*h;i++)kd.data[i*4+3]=keep[i]?255:0;kg.putImageData(kd,0,0);
 var zc=document.createElement('canvas');zc.width=w;zc.height=h;var zg=zc.getContext('2d'),R=Math.max(6,Math.round(w/90));for(var k=0;k<16;k++){var an=k/16*6.2832;zg.drawImage(kc,Math.cos(an)*R,Math.sin(an)*R)}
 var zd=zg.getImageData(0,0,w,h).data,x0=w,x1=0,y0=h,y1=0,n=0;
 /* 몸통 안쪽 구멍(옷 무늬 때문에 반투명해진 곳)은 불투명하게 메움: 가장자리에서 닿는 바깥만 투명 유지 */
 var out=new Uint8Array(w*h),st2=[];for(x=0;x<w;x++){st2.push(x)}for(y=0;y<h;y++){st2.push(y*w,y*w+w-1)}
 while(st2.length){var p2=st2.pop();if(out[p2]||keep[p2])continue;out[p2]=1;x=p2%w;y=(p2/w)|0;if(x>0)st2.push(p2-1);if(x<w-1)st2.push(p2+1);if(y>0)st2.push(p2-w);if(y<h-1)st2.push(p2+w)}
 for(i=0;i<w*h;i++){if(!out[i]&&!keep[i])d[i*4+3]=255}
 var bc=document.createElement('canvas');bc.width=w;bc.height=h;var bg2=bc.getContext('2d');bg2.filter='blur(9px)';bg2.drawImage(kc,0,0);var bdd=bg2.getImageData(0,0,w,h).data;
 for(i=0;i<w*h;i++){if(bdd[i*4+3]>245)d[i*4+3]=255}
 /* 바깥 영역에서 충분히 먼 안쪽은 전부 불투명 (옷 무늬 때문에 군데군데 비치는 곳 제거) */
 var oc=document.createElement('canvas');oc.width=w;oc.height=h;var og2=oc.getContext('2d'),od=og2.createImageData(w,h);for(i=0;i<w*h;i++)od.data[i*4+3]=out[i]?255:0;og2.putImageData(od,0,0);
 var oc2=document.createElement('canvas');oc2.width=w;oc2.height=h;var og3=oc2.getContext('2d');og3.filter='blur(12px)';og3.drawImage(oc,0,0);var odd=og3.getImageData(0,0,w,h).data;
 for(i=0;i<w*h;i++){if(keep[i]&&odd[i*4+3]<8)d[i*4+3]=255}
 for(i=0;i<w*h;i++){var al=d[i*4+3];if(al&&al<=128&&!keep[i]){var t=(al/255-.38)/.36;t=t<0?0:t>1?1:t;d[i*4+3]=Math.round(t*t*(3-2*t)*255)}/* 약한 반투명(벽·배경이 비치는 곳)은 거의 지우고 */
  if(!zd[i*4+3])d[i*4+3]=0;if(keep[i]){n++;x=i%w;y=(i/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(n<w*h*.04)throw new Error('person too small');
 g.putImageData(im,0,0);return{c:c,bb:[x0,y0,x1,y1],d:c}}
/* 얼굴 랜드마크(앱에 이미 있는 face-api 68점): 눈·눈썹·입술만 골라 선명하게 하는 데 사용. 실패하면 null → 기존 방식 */
var faceP=null;
function getFaceApi(){if(faceP)return faceP;faceP=(async function(){if(typeof faceapi==='undefined')await loadScript(BASE+'face/face-api.js');
 if(!faceapi.nets.tinyFaceDetector.isLoaded)await faceapi.nets.tinyFaceDetector.loadFromUri(BASE+'face/');if(!faceapi.nets.faceLandmark68TinyNet.isLoaded)await faceapi.nets.faceLandmark68TinyNet.loadFromUri(BASE+'face/');return faceapi})();faceP.catch(function(){faceP=null});return faceP}
function PG(p,t){try{window.__covProg&&window.__covProg(p,t)}catch(_){}}
var FLM=new WeakMap();async function faceLM(cv){if(cv&&cv.__lm)return cv.__lm;if(cv&&FLM.has(cv))return FLM.get(cv);var R=await faceLM0(cv);try{if(cv&&R)FLM.set(cv,R)}catch(_){}return R}
async function faceLM0(cv){PG(66,'얼굴 다듬는 중');try{var fa=await getFaceApi(),r=await fa.detectSingleFace(cv,new fa.TinyFaceDetectorOptions({inputSize:512,scoreThreshold:.4})).withFaceLandmarks(true);return r?r.landmarks.positions:null}catch(e){try{console.warn('face lm',e)}catch(_){}return null}}

async function facePts(img,s,ox,oy){var l=await faceLM(img);return l?l.map(function(p){return{x:p.x*s+ox,y:p.y*s+oy}}):null}
var maskCache=new WeakMap();
async function getMask0(img,key,hq){if(hq){try{var e=maskCache.get(key);if(!e){e={p:segHQ(img).then(cleanAlpha),done:0};maskCache.set(key,e);e.p.then(function(){e.done=1},function(){maskCache.delete(key)})}return await e.p}catch(er){try{console.warn('hq 실패, 기본 누끼로',er)}catch(_){}}}return cleanMask(await seg(img))}

function grade(g,W,H){var im=g.getImageData(0,0,W,H),d=im.data;for(var i=0;i<d.length;i+=4){var r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,l=.3*r+.59*gg+.11*b;
 r=.5+(r-.5)*1.06+.035;gg=.5+(gg-.5)*1.06+.03;b=.5+(b-.5)*1.06+.02;r=l+(r-l)*.94;gg=l+(gg-l)*.94;b=l+(b-l)*.94;r=r*1.05+.012;b=b*.92;
 var n=(Math.random()+Math.random()-1)*.045;d[i]=Math.max(0,Math.min(255,(r+n)*255));d[i+1]=Math.max(0,Math.min(255,(gg+n)*255));d[i+2]=Math.max(0,Math.min(255,(b+n)*255))}g.putImageData(im,0,0)}
function sp(g,t,x,y,ls,al){g.letterSpacing=ls+'px';g.textAlign=al||'left';g.fillText(t,x,y);g.letterSpacing='0px'}
/* 사진 한 장을 적당한 크기의 캔버스로 (앞 카메라 영상이면 좌우 뒤집어 보이는 그대로) */
function grab(src,mirror,cap){cap=cap||1500;var iw=src.videoWidth||src.naturalWidth||src.width,ih=src.videoHeight||src.naturalHeight||src.height,k=Math.min(1,cap/Math.max(iw,ih)),c=document.createElement('canvas');c.width=Math.round(iw*k);c.height=Math.round(ih*k);
 var g=c.getContext('2d');g.imageSmoothingQuality='high';if(mirror){g.translate(c.width,0);g.scale(-1,1)}
 /* 한 번에 확 줄이면 뭉개지므로 절반씩 줄여 가며 마지막에 목표 크기로 */
 var cur=src,cw=iw,ch=ih;while(cw/2>=c.width&&ch/2>=c.height){var t=document.createElement('canvas');t.width=Math.round(cw/2);t.height=Math.round(ch/2);var tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(cur,0,0,t.width,t.height);cur=t;cw=t.width;ch=t.height}
 g.drawImage(cur,0,0,c.width,c.height);if(src.__lm){var kk=c.width/iw;c.__lm=src.__lm.map(function(p){return{x:mirror?c.width-p.x*kk:p.x*kk,y:p.y*kk}})}return c}
/* 큰 원본을 인물 크기(tw×th)로 줄이는 함수: 절반씩 줄이기 + 고품질 */
function resizeHQ(src,tw,th){tw=Math.round(tw);th=Math.round(th);var cur=src,cw=src.width,ch=src.height;while(cw/2>=tw&&ch/2>=th){var t=document.createElement('canvas');t.width=Math.round(cw/2);t.height=Math.round(ch/2);var tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(cur,0,0,t.width,t.height);cur=t;cw=t.width;ch=t.height}
 var o=document.createElement('canvas');o.width=tw;o.height=th;var og=o.getContext('2d');og.imageSmoothingQuality='high';og.drawImage(cur,0,0,tw,th);return o}
var STG=null;function stg(n,cv){if(!window.__covDbg)return;STG=STG||{};var c=document.createElement('canvas');c.width=cv.width||cv.naturalWidth;c.height=cv.height||cv.naturalHeight;c.getContext('2d').drawImage(cv,0,0);STG[n]=c;window.__covStages=STG}
var MON=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];

function tornPaper(g,mk,ox,oy,iw,ih,W,H){var T=window.__tpv==5?[[.22,[247,245,238]]]:window.__tpv==6?[[.36,[22,18,15,0]],[.2,[247,245,238]]]:window.__tpv==7?[[.4,[247,245,238]]]:window.__tpv==4?[[3,[247,245,238]],[2.1,[24,66,150,0]]]:window.__tpv==2?[[1,[196,160,112]]]:window.__tpv==3?[[2,[196,160,112]],[1,[247,245,238]]]:[[window.__tpv==1?1.15:1,[247,245,238]]];if(window.__fin)T=[[.62,[232,219,192],-8,5],[.4,[244,236,216],6,-4],[.21,[251,248,238],0,0]];else if(window.__covStyle=='V')T=[[.64,[222,203,172],-9,6],[.42,[238,228,207],7,-4],[.22,[249,245,235],0,0]];T.forEach(function(q){tpLayer(g,mk,ox,oy,iw,ih,W,H,q[0],q[1],q[2],q[3])})}
function tpLayer(g,mk,ox,oy,iw,ih,W,H,Rm,col,dx,dy){
 function cv(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
 var sil=cv(W,H),sg=sil.getContext('2d');sg.drawImage(mk,ox+(dx||0),oy+(dy||0),iw,ih);
 var big=cv(W,H),bg=big.getContext('2d'),R=Math.round(W/24*Rm);
 for(var k=0;k<24;k++){var an=k/24*6.2832;bg.drawImage(sil,Math.cos(an)*R,Math.sin(an)*R)}
 for(var k2=0;k2<12;k2++){var a2=k2/12*6.2832+.26;bg.drawImage(sil,Math.cos(a2)*R*.55,Math.sin(a2)*R*.55)}
 var bl=cv(W,H),bk=bl.getContext('2d');bk.filter='blur('+Math.round(W/70)+'px)';bk.drawImage(big,0,0);
 function nz(div){var sc=cv(Math.ceil(W/div),Math.ceil(H/div)),x=sc.getContext('2d'),id=x.createImageData(sc.width,sc.height);
  for(var i=0;i<id.data.length;i+=4){var v=Math.random()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}
  x.putImageData(id,0,0);var o=cv(W,H),og=o.getContext('2d');og.imageSmoothingQuality='high';og.drawImage(sc,0,0,W,H);return og.getImageData(0,0,W,H).data}
 var n1=nz(26),n2=nz(9),n3=nz(3),ba=bk.getImageData(0,0,W,H).data;
 var out=cv(W,H),og2=out.getContext('2d'),od=og2.createImageData(W,H),d=od.data,N=W*H;
 for(var i=0;i<N;i++){var a=ba[i*4+3],j=i*4;
  var NM=window.__tpn||1,v=a+((n1[j]-128)*.55+(n2[j]-128)*.32+(n3[j]-128)*.16)*NM;
  if(v>128){var edge=v<150?(v-128)/22:1;
   var g1=(n3[j+1]-128)*.12+(n2[j+2]-128)*.06;
   d[j]=col[0]+g1;d[j+1]=col[1]+g1;d[j+2]=col[2]+g1;d[j+3]=Math.round(255*(.35+.65*edge))}}
 og2.putImageData(od,0,0);
 /* 종이 섬유 */
 og2.globalCompositeOperation='source-atop';
 for(var f=0;f<(col[3]===0?0:2600);f++){var fx=Math.random()*W,fy=Math.random()*H,fl=6+Math.random()*26,fa=Math.random()*6.28;
  og2.strokeStyle=Math.random()<.5?'rgba(170,150,120,'+(.05+Math.random()*.08)+')':'rgba(255,255,255,'+(.25+Math.random()*.3)+')';
  og2.lineWidth=.6+Math.random()*.9;og2.beginPath();og2.moveTo(fx,fy);og2.quadraticCurveTo(fx+Math.cos(fa+.6)*fl*.5,fy+Math.sin(fa+.6)*fl*.5,fx+Math.cos(fa)*fl,fy+Math.sin(fa)*fl);og2.stroke()}
 og2.globalCompositeOperation='source-over';
 g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=22;g.shadowOffsetY=8;g.drawImage(out,0,0);g.restore();
}
function covBg(g,W,H,st){
 var P={E:['#f3ecd8','#f3ecd8'],D:window.__cg==2?['#163f9a','#3a86e6']:window.__cg==3?['#0a1b44','#1f4fae']:['#2a68bd','#3a7bd0'],A:['#0b2a6f','#1c58d6'],B:['#b3120f','#ff4b1f'],C:['#0a0b0f','#1b1f2b']}[st],gr=g.createLinearGradient(0,0,W*.4,H);gr.addColorStop(0,P[1]);gr.addColorStop(1,P[0]);g.fillStyle=gr;g.fillRect(0,0,W,H);if(st=='D'&&window.__cg==2){var gl=g.createRadialGradient(W*.5,H*.45,20,W*.5,H*.45,W*.75);gl.addColorStop(0,'rgba(140,200,255,.35)');gl.addColorStop(1,'rgba(140,200,255,0)');g.fillStyle=gl;g.fillRect(0,0,W,H)}
 g.save();


 if(st=='E'){var rr=function(a,b){return a+Math.random()*(b-a)};
  /* 종이 + 하프톤 */ g.fillStyle='rgba(0,0,0,.07)';for(var y=0;y<H;y+=16)for(var x=((y/16)%2)*8;x<W;x+=16){g.beginPath();g.arc(x,y,2.2,0,7);g.fill()}
  function panel(pts,col,rays){g.save();g.beginPath();pts.forEach(function(q,i){i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.fillStyle=col;g.fill();g.clip();
   var cx=0,cy=0;pts.forEach(function(q){cx+=q[0]/pts.length;cy+=q[1]/pts.length});
   if(rays){g.strokeStyle='rgba(255,255,255,.55)';for(var k=0;k<46;k++){var a=k/46*6.2832+rr(-.04,.04),w=rr(1,4);g.lineWidth=w;g.beginPath();g.moveTo(cx+Math.cos(a)*W*.22,cy+Math.sin(a)*W*.22);g.lineTo(cx+Math.cos(a)*W*1.2,cy+Math.sin(a)*W*1.2);g.stroke()}}
   g.fillStyle='rgba(0,0,0,.16)';for(var yy=0;yy<H;yy+=14)for(var xx=((yy/14)%2)*7;xx<W;xx+=14){g.beginPath();g.arc(xx,yy,2.6,0,7);g.fill()}
   g.restore();g.lineWidth=9;g.lineJoin='miter';g.strokeStyle='#15110d';g.beginPath();pts.forEach(function(q,i){i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.closePath();g.stroke()}
  panel([[30,150],[W*.46,128],[W*.44,H*.3],[26,H*.33]],'#ffd400',false);
  panel([[W*.5,120],[W-28,146],[W-34,H*.34],[W*.52,H*.3]],'#e8321e',false);
  panel([[26,H*.4],[W-24,H*.37],[W-30,H*.86],[34,H*.9]],'#2a68bd',true);
  panel([[30,H*.93],[W*.5,H*.915],[W*.5,H-24],[26,H-24]],'#ffd400',false);
  /* 컷 밖으로 튀어나온 찢긴 조각 */ g.fillStyle='#fffaf0';g.strokeStyle='#15110d';g.lineWidth=4;
  [[.1,.37,.9],[.9,.35,1.2],[.06,.9,1.0],[.93,.88,.8]].forEach(function(t){var x=W*t[0],y=H*t[1],z=t[2]*46;g.beginPath();g.moveTo(x,y-z);g.lineTo(x+z*.9,y+z*.3);g.lineTo(x+z*.2,y+z);g.lineTo(x-z*.8,y+z*.5);g.closePath();g.fill();g.stroke()});
  /* 효과음 */ g.save();g.translate(W*.87,H*.62);g.rotate(.14);g.fillStyle='#fff';g.strokeStyle='#15110d';g.lineWidth=7;g.beginPath();for(var b=0;b<24;b++){var ra=b%2?64:112,an=b/24*6.2832;g.lineTo(Math.cos(an)*ra*1.05,Math.sin(an)*ra*.8)}g.closePath();g.fill();g.stroke();
  g.font='italic 800 70px JWBC, Impact, sans-serif';g.textAlign='center';g.fillStyle='#e8321e';g.lineWidth=8;g.strokeStyle='#15110d';g.strokeText('POW!',0,24);g.fillText('POW!',0,24);g.restore()}
 if(st=='D'){g.save();g.strokeStyle='#fff';g.fillStyle='#fff';g.lineCap='round';g.lineJoin='round';
  var T0=function(x,y,r,fn){g.save();g.translate(x,y);g.rotate(r*Math.PI/180);fn();g.restore()};
  var line=function(x1,y1,x2,y2,w){g.lineWidth=w||5;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
  var sparkle=function(x,y,r){g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r*.7,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r*.7,y);g.quadraticCurveTo(x,y,x,y-r);g.fill()};
  var heart=function(x,y,r){g.beginPath();g.moveTo(x,y+r*.9);g.bezierCurveTo(x-r*1.6,y-r*.2,x-r*.7,y-r*1.2,x,y-r*.4);g.bezierCurveTo(x+r*.7,y-r*1.2,x+r*1.6,y-r*.2,x,y+r*.9);g.lineWidth=5;g.stroke()};
  var drop=function(x,y,r){g.beginPath();g.moveTo(x,y-r*1.4);g.quadraticCurveTo(x+r,y,x,y+r*.7);g.quadraticCurveTo(x-r,y,x,y-r*1.4);g.lineWidth=4;g.stroke()};
  var PAL={1:{line:'#fff',body:null,acc:null,str:'rgba(255,255,255,.8)',lw:5,dbl:1},2:{line:'#fff',body:'rgba(255,255,255,.16)',acc:'#ffd400',str:'rgba(255,255,255,.78)',lw:5},3:{line:'#15110d',body:'#fff',acc:'#ffd400',str:'rgba(21,17,13,.75)',lw:6,sh:1}};
  var drawShuttle=function(P){var N=12,rimY=-78,rimR=50;g.lineWidth=P.lw*.6;g.strokeStyle=P.line;
    for(var i=0;i<N;i++){var t=(i+.5)/N*2-1,x1=t*17,x2=t*rimR;g.beginPath();g.moveTo(x1-3,24);g.lineTo(x2-5,rimY);g.lineTo(x2+5,rimY);g.lineTo(x1+3,24);g.closePath();if(P.body){g.fillStyle=P.body;g.fill()}g.stroke()}
    g.lineWidth=P.lw;g.beginPath();g.ellipse(0,rimY,rimR+5,11,0,0,7);if(P.body){g.fillStyle=P.body;g.fill()}g.stroke();
    g.lineWidth=P.lw*.7;g.beginPath();g.ellipse(0,-34,34,7,0,0,Math.PI);g.stroke();
    g.lineWidth=P.lw;g.beginPath();g.moveTo(-22,22);g.quadraticCurveTo(-26,60,0,64);g.quadraticCurveTo(26,60,22,22);g.quadraticCurveTo(0,32,-22,22);g.closePath();if(P.acc){g.fillStyle=P.acc;g.fill()}g.stroke()};
  var drawRacket=function(P){var cy=-84,rx=54,ry=70;
    g.save();g.beginPath();g.ellipse(0,cy,rx-6,ry-6,0,0,7);g.clip();if(P.sh){g.shadowColor='transparent'}g.fillStyle=P.body&&P.sh?'rgba(255,255,255,.55)':'rgba(0,0,0,0)';g.fillRect(-rx,cy-ry,2*rx,2*ry);g.strokeStyle=P.str;g.lineWidth=1.8;
    for(var i=-5;i<=5;i++){g.beginPath();g.moveTo(i*10,cy-ry);g.lineTo(i*10,cy+ry);g.stroke()}for(var k=-7;k<=7;k++){g.beginPath();g.moveTo(-rx,cy+k*10);g.lineTo(rx,cy+k*10);g.stroke()}g.restore();
    if(P.sh){g.strokeStyle='#15110d';g.lineWidth=17;g.beginPath();g.ellipse(0,cy,rx,ry,0,0,7);g.stroke();g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.ellipse(0,cy,rx,ry,0,0,7);g.stroke()}
    else{g.strokeStyle=P.line;g.lineWidth=9;g.beginPath();g.ellipse(0,cy,rx,ry,0,0,7);g.stroke();if(!P.dbl){g.strokeStyle='#2a68bd';g.lineWidth=2.5;g.beginPath();g.ellipse(0,cy,rx,ry,0,0,7);g.stroke()}}
    g.strokeStyle=P.line;g.lineWidth=P.lw+2;g.beginPath();g.moveTo(-24,cy+ry-8);g.quadraticCurveTo(-14,cy+ry+14,-5,cy+ry+46);g.moveTo(24,cy+ry-8);g.quadraticCurveTo(14,cy+ry+14,5,cy+ry+46);g.stroke();
    g.lineWidth=P.lw+3;g.beginPath();g.moveTo(0,cy+ry+22);g.lineTo(0,cy+ry+82);g.stroke();
    var gy=cy+ry+70;g.lineWidth=P.lw;g.beginPath();g.moveTo(-11,gy);g.lineTo(11,gy);g.lineTo(13,gy+104);g.quadraticCurveTo(0,gy+116,-13,gy+104);g.closePath();if(P.acc){g.fillStyle=P.acc;g.fill()}g.stroke();
    g.strokeStyle=P.sh?'rgba(21,17,13,.6)':(P.acc?'rgba(21,17,13,.5)':P.line);g.lineWidth=3;for(var w=0;w<6;w++){g.beginPath();g.moveTo(-12,gy+12+w*16);g.lineTo(12,gy+22+w*16);g.stroke()}};
  var drawNet=function(P){var w=220,h=120;g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.strokeStyle=P.str;g.lineWidth=2;
    for(var x=14;x<w;x+=18){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(var y=14;y<h;y+=18){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}g.restore();
    if(P.body&&P.sh){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,0,w,h)}
    g.strokeStyle=P.line;g.lineWidth=P.lw+2;g.beginPath();g.moveTo(0,-4);g.lineTo(0,h+34);g.moveTo(w,-4);g.lineTo(w,h+34);g.stroke();
    g.lineWidth=P.lw+8;g.beginPath();g.moveTo(-4,0);g.lineTo(w+4,0);g.stroke();
    if(P.acc){g.strokeStyle=P.acc;g.lineWidth=P.lw;g.beginPath();g.moveTo(4,0);g.lineTo(w-4,0);g.stroke()}};
  var PAL2={4:{line:'#fff',acc:null,lw:5},5:{line:'#fff',acc:'#ffd400',lw:5},6:{line:'#fff',acc:'#ffd400',lw:5,solid:1}};
  var mShuttle=function(P){g.strokeStyle=P.line;g.fillStyle=P.line;g.lineWidth=P.lw;
    if(P.solid){g.beginPath();g.moveTo(-18,20);g.lineTo(-52,-62);g.quadraticCurveTo(0,-84,52,-62);g.lineTo(18,20);g.closePath();g.fill()}
    else{g.beginPath();g.moveTo(-14,18);g.lineTo(-48,-60);g.moveTo(0,16);g.lineTo(0,-66);g.moveTo(14,18);g.lineTo(48,-60);g.stroke();g.beginPath();g.moveTo(-48,-60);g.quadraticCurveTo(0,-82,48,-60);g.stroke()}
    g.beginPath();g.arc(0,34,19,0,7);if(P.acc){g.fillStyle=P.acc;g.fill()}else if(P.solid){g.fill()}g.stroke()};
  var mRacket=function(P){g.strokeStyle=P.line;g.lineWidth=P.solid?11:P.lw;g.beginPath();g.ellipse(0,-70,44,58,0,0,7);g.stroke();
    if(!P.solid){g.lineWidth=2.5;g.beginPath();g.moveTo(-14,-124);g.lineTo(-14,-16);g.moveTo(14,-124);g.lineTo(14,-16);g.moveTo(-40,-92);g.lineTo(40,-92);g.moveTo(-40,-48);g.lineTo(40,-48);g.stroke()}
    g.lineWidth=P.lw+1;g.lineCap='round';g.beginPath();g.moveTo(0,-12);g.lineTo(0,70);g.stroke();
    g.strokeStyle=P.acc||P.line;g.lineWidth=P.lw+7;g.beginPath();g.moveTo(0,70);g.lineTo(0,126);g.stroke()};
  var mNet=function(P){var w=200,h=96;g.strokeStyle=P.line;g.lineWidth=2.5;
    for(var x=w/6;x<w;x+=w/6){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(var y=h/3;y<h;y+=h/3){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
    g.lineWidth=P.lw+1;g.beginPath();g.moveTo(0,-6);g.lineTo(0,h+30);g.moveTo(w,-6);g.lineTo(w,h+30);g.stroke();
    g.strokeStyle=P.acc||P.line;g.lineWidth=P.lw+5;g.beginPath();g.moveTo(-3,0);g.lineTo(w+3,0);g.stroke()};
  var dItem=function(fn,x,y,sc,rot,P){var rr=function(){return (Math.random()-.5)*2};
    for(var pass=0;pass<(P.dbl?2:1);pass++){g.save();g.translate(x+(pass?rr()*2.5:0),y+(pass?rr()*2.5:0));g.rotate((rot+(pass?rr()*.8:0))*Math.PI/180);g.scale(sc,sc);if(P.sh){g.shadowColor='rgba(8,20,64,.6)';g.shadowOffsetX=8;g.shadowOffsetY=9;g.shadowBlur=0}g.globalAlpha=pass?.7:1;fn(P);g.restore()}};
  var crown=function(x,y,sc){T0(x,y,0,function(){g.scale(sc,sc);g.lineWidth=6;g.beginPath();g.moveTo(-34,22);g.lineTo(-40,-18);g.lineTo(-16,2);g.lineTo(0,-28);g.lineTo(16,2);g.lineTo(40,-18);g.lineTo(34,22);g.closePath();g.stroke()})};
  var bolt=function(x,y,sc,rot){T0(x,y,rot,function(){g.scale(sc,sc);g.lineWidth=5;g.beginPath();g.moveTo(10,-40);g.lineTo(-14,4);g.lineTo(2,6);g.lineTo(-10,44);g.lineTo(22,-8);g.lineTo(4,-10);g.closePath();g.stroke()})};
  var word=function(t,x,y,sz,rot){T0(x,y,rot,function(){g.font=sz+'px JWDD, "Noto Sans KR", sans-serif';g.textAlign='center';g.fillText(t,0,0)})};
  if(window.__fin){
   var rn=function(k){return (Math.random()-.5)*k};
   var pen=function(pts,lw,al){g.lineWidth=lw;g.globalAlpha=al==null?.95:al;g.beginPath();g.moveTo(pts[0][0]+rn(1.2),pts[0][1]+rn(1.2));for(var i=1;i<pts.length;i++){var p0=pts[i-1],q=pts[i];g.quadraticCurveTo((p0[0]+q[0])/2+rn(2.4),(p0[1]+q[1])/2+rn(2.4),q[0]+rn(1.2),q[1]+rn(1.2))}g.stroke()};
   var ell=function(cx,cy,rx,ry,a0,a1,n){var o=[];for(var i=0;i<=n;i++){var a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return o};
   var place=function(x,y,sc,rot,fn){g.save();g.translate(x,y);g.rotate(rot*Math.PI/180);g.scale(sc,sc);fn();g.restore()};
   var shuttleP=function(){var rimY=-58,rx=44,ry=9;
     pen(ell(0,rimY,rx,ry,0,6.4,26),4.2);                         /* 상단 림 */
     for(var i=0;i<9;i++){var t=i/8*2-1;pen([[t*15,26],[t*28,-12],[t*rx*.98,rimY+Math.sqrt(Math.max(0,1-t*t*.96))*ry*(t<0?-.2:.2)]],3.4)}  /* 깃털 */
     pen(ell(0,-12,31,6,.1,3.04,12),2.6,.8);pen(ell(0,10,21,5,.1,3.04,12),2.6,.8);   /* 깃털 실 */
     pen(ell(0,28,17,17,-.2,3.35,16),4.4)};                       /* 코르크 */
   var racketP=function(){var cy=-100,rx=43,ry=57;
     pen(ell(0,cy,rx,ry,0,6.5,40),4.6);pen(ell(0,cy,rx-7,ry-7,0,6.5,36),1.8,.75);          /* 프레임 */
     g.save();g.beginPath();g.ellipse(0,cy,rx-8,ry-8,0,0,7);g.clip();
     for(var i=-4;i<=4;i++)pen([[i*9.5,cy-ry],[i*9.5,cy+ry]],1.5,.8);for(var k=-6;k<=6;k++)pen([[-rx,cy+k*8.8],[rx,cy+k*8.8]],1.5,.8);g.restore();   /* 스트링 */
     pen([[-22,cy+ry-16],[-9,-26],[0,-6]],4);pen([[22,cy+ry-16],[9,-26],[0,-6]],4);            /* 쓰로트 */
     pen([[0,-6],[0,64]],5);                                                                      /* 샤프트 */
     pen([[-7,60],[-8,138],[0,146],[8,138],[7,60]],4.4);                                           /* 그립 */
     for(var w=0;w<5;w++)pen([[-7,72+w*14],[7,80+w*14]],2.2,.8)};                                  /* 그립 테이프 */
   place(120,640,1.2,-28,shuttleP);place(945,690,1.12,20,racketP);
   for(var i=0;i<3;i++)pen([[44,520+i*24],[100,508+i*24]],3.6,.9);                                   /* 셔틀콕 속도선 */
   for(var i2=0;i2<3;i2++)pen([[1010,560+i2*24],[960,574+i2*24]],3.6,.9);                           /* 라켓 속도선 */
   g.save();g.setLineDash([2,16]);pen([[78,690],[60,740],[70,790]],4.4,.9);g.restore();             /* 셔틀콕 궤적 */
   /* 배경 낙서 선: 양옆 속도선 + 호 */
   for(var a1=0;a1<5;a1++){var yy=H*(.40+a1*.05)+rn(8);pen([[W*.06,yy],[W*.06+90+rn(40),yy+rn(8)]],3.4,.85)}
   for(var a2=0;a2<4;a2++){var y2=H*(.56+a2*.05)+rn(8);pen([[W*.94,y2],[W*.94-90-rn(40),y2+rn(8)]],3.4,.85)}
   pen(ell(W*.5,H*.45,W*.55,W*.55,3.62,4.8,30),3.6,.8);pen(ell(W*.5,H*.45,W*.55,W*.55,-.4,.7,26),3.6,.8);
   /* 네트 (펜 선) */
   (function(){var nx=44,ny=930,w=190,h=84;pen([[nx,ny-6],[nx+1,ny+h+34]],4.6);pen([[nx+w,ny-6],[nx+w-1,ny+h+34]],4.6);pen([[nx-4,ny],[nx+w+4,ny+rn(3)]],6);
     for(var i=1;i<8;i++)pen([[nx+i*w/8,ny],[nx+i*w/8+rn(2),ny+h]],1.6,.85);for(var k=1;k<4;k++)pen([[nx,ny+k*h/4],[nx+w,ny+k*h/4+rn(2)]],1.6,.85);pen([[nx,ny+h],[nx+w,ny+h]],2.4,.85)})();
   word('스매시!',150,820,80,-9);word('파이팅!',930,450,74,6);g.globalAlpha=1}
  else{
  g.globalAlpha=.95;
  /* 셔틀콕 궤적 */ g.save();g.setLineDash([2,20]);g.lineWidth=6;g.beginPath();g.moveTo(170,640);g.quadraticCurveTo(540,150,900,610);g.stroke();g.restore();
    var arc=function(cx,cy,r,a0,a1,w){g.lineWidth=w;g.beginPath();for(var t=0;t<=24;t++){var a=a0+(a1-a0)*t/24,rr=r+(Math.random()-.5)*5;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}g.stroke()};
  arc(W*.5,H*.45,W*.52,3.55,4.85,6);arc(W*.5,H*.45,W*.58,3.75,4.7,3);arc(W*.5,H*.45,W*.52,-.45,.75,6);arc(W*.5,H*.45,W*.58,-.25,.55,3);
  for(var i=0;i<7;i++){var yy=H*(.38+i*.034);line(W*.07,yy,W*.07+110+Math.random()*30,yy+(Math.random()-.5)*10,4)}
  for(var i2=0;i2<6;i2++){var y2=H*(.5+i2*.034);line(W*.93,y2,W*.93-110-Math.random()*30,y2+(Math.random()-.5)*10,4)}
  if(window.__dd){var mm=window.__dd>=4;var PP=mm?PAL2[window.__dd]:PAL[window.__dd];dItem(mm?mShuttle:drawShuttle,205,660,mm?1.25:1.3,-30,PP);dItem(mm?mRacket:drawRacket,915,700,mm?1.3:1.35,22,PP);dItem(mm?mNet:drawNet,60,880,mm?1:.95,-3,PP)}
  bolt(850,560,1.2,12);
  [[.14,.2],[.9,.18],[.1,.1]].forEach(function(q){sparkle(W*q[0],H*q[1],q[0]<.2?18:24)});
  word('스매시!',150,800,84,-9);word('파이팅!',925,450,76,7);word('클리어~',155,470,62,-5);
  heart(990,860,17);heart(1010,1075,14);
  drop(215,545,9);drop(240,590,7);drop(840,330,9);drop(860,372,7);
  sparkle(60,720,24);sparkle(1000,300,26);sparkle(80,1110,20);sparkle(960,1180,20);sparkle(210,1050,16);sparkle(870,820,16);
  crown(930,90,1.0);
  }
  g.font='22px sans-serif';g.restore()}
 if(st=='A'){g.fillStyle='rgba(255,255,255,.10)';for(var y=0;y<H;y+=26)for(var x=((y/26)%2)*13;x<W;x+=26){var r=Math.max(0,5.5-y/H*4.2);g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  g.globalAlpha=.16;g.fillStyle='#fff';for(var i=0;i<5;i++){g.beginPath();g.moveTo(W*(.1+i*.2),0);g.lineTo(W*(.16+i*.2),0);g.lineTo(W*(.0+i*.2),H);g.lineTo(W*(-.06+i*.2),H);g.fill()}}
 if(st=='B'){g.translate(W/2,H*.5);for(var k=0;k<28;k++){g.rotate(Math.PI*2/28);g.fillStyle=k%2?'rgba(255,214,0,.20)':'rgba(255,255,255,.05)';g.beginPath();g.moveTo(0,0);g.lineTo(H,-70);g.lineTo(H,70);g.fill()}g.setTransform(1,0,0,1,0,0);
  g.fillStyle='rgba(0,0,0,.14)';for(var y2=0;y2<H;y2+=22)for(var x2=((y2/22)%2)*11;x2<W;x2+=22){g.beginPath();g.arc(x2,y2,2.2,0,7);g.fill()}}
 if(st=='C'){g.fillStyle='#FFD400';g.globalAlpha=.95;g.beginPath();g.moveTo(W*.55,0);g.lineTo(W*.78,0);g.lineTo(W*.38,H);g.lineTo(W*.15,H);g.fill();
  g.globalAlpha=.22;g.fillStyle='#fff';g.beginPath();g.moveTo(W*.8,0);g.lineTo(W*.84,0);g.lineTo(W*.44,H);g.lineTo(W*.40,H);g.fill();
  g.globalAlpha=.07;g.strokeStyle='#fff';g.lineWidth=2;for(var j=0;j<H;j+=34){g.beginPath();g.moveTo(0,j);g.lineTo(W,j);g.stroke()}}
 g.restore()}
function covGrade(g,W,H,st){var t=document.createElement('canvas');t.width=W;t.height=H;var tg=t.getContext('2d');tg.drawImage(g.canvas,0,0);g.clearRect(0,0,W,H);
 g.filter=st=='C'?'contrast(1.18) saturate(1.1) brightness(1.02)':(st=='D'&&window.__cg==2)?'contrast(1.07) saturate(1.06) brightness(1.05) sepia(.06)':(st=='D'&&window.__cg==3)?'contrast(1.14) saturate(.95) brightness(1.0) hue-rotate(-3deg)':'contrast(1.14) saturate(1.22) brightness(1.03)';g.drawImage(t,0,0);g.filter='none';
 var d=g.getImageData(0,0,W,H),a=d.data;for(var i=0;i<a.length;i+=4){var n=(Math.random()-.5)*14;a[i]+=n;a[i+1]+=n;a[i+2]+=n}g.putImageData(d,0,0)}

function vFx(pc,W,H){var g=pc.getContext('2d'),im=g.getImageData(0,0,W,H),d=im.data,N=W*H;
 function bl(src,px){var t=document.createElement('canvas');t.width=W;t.height=H;var tg=t.getContext('2d');tg.filter='blur('+px+'px)';tg.drawImage(src,0,0);return tg.getImageData(0,0,W,H).data}
 /* 피부 영역 (부드러운 가중치) */
 var sk=document.createElement('canvas');sk.width=W;sk.height=H;var sg=sk.getContext('2d'),si=sg.createImageData(W,H),sd=si.data,i;
 for(i=0;i<N;i++){var r=d[i*4],gg=d[i*4+1],b=d[i*4+2],a=d[i*4+3];var cb=128-.1687*r-.3313*gg+.5*b,cr=128+.5*r-.4187*gg-.0813*b,y=.299*r+.587*gg+.114*b;
  var on=a>250&&cb>=77&&cb<=127&&cr>=133&&cr<=173&&y>60&&y<235&&r>g_(gg);sd[i*4]=sd[i*4+1]=sd[i*4+2]=255;sd[i*4+3]=on?255:0}
 function g_(x){return x}
 sg.putImageData(si,0,0);var ska=bl(sk,9);
 var lo1=bl(pc,4),lo2=bl(pc,16);
 var kx=W*.34,ky=H*.30,sig=W*.5;
 for(i=0;i<N;i++){var j=i*4,a2=d[j+3];if(!a2)continue;var w=ska[j+3]/255;
  var x=i%W,yy=(i/W)|0;
  for(var c=0;c<3;c++){var o=d[j+c],l1=lo1[j+c],l2=lo2[j+c];
   var nl=l1+(l2-l1)*.32*w;var v=nl+(o-l1);          /* 저주파만 정리, 질감(고주파)은 유지 */
   var dx=x-kx,dy=yy-ky,key=Math.exp(-(dx*dx+dy*dy)/(2*sig*sig));   /* 키 라이트 */
   v=v*(.90+.24*key);v=v+(255-v)*(window.__fin?.012:.035)*(1-v/255);                         /* 필 라이트: 그림자 살짝 들어올림 */
   d[j+c]=v<0?0:v>255?255:v}}
 g.putImageData(im,0,0);
 /* 림 라이트 */
 var rm=document.createElement('canvas');rm.width=W;rm.height=H;var rg=rm.getContext('2d');rg.drawImage(pc,0,0);rg.globalCompositeOperation='source-in';rg.fillStyle='rgb(255,226,176)';rg.fillRect(0,0,W,H);
 rg.globalCompositeOperation='destination-out';rg.drawImage(pc,-10,5);
 var rb=document.createElement('canvas');rb.width=W;rb.height=H;var rbg=rb.getContext('2d');rbg.filter='blur(3px)';rbg.drawImage(rm,0,0);
 g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=.55;g.drawImage(rb,0,0);g.restore()}
function gradeV(g,W,H){var im=g.getImageData(0,0,W,H),d=im.data;
 for(var i=0;i<d.length;i+=4){var r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,l=.3*r+.59*gg+.11*b;
  r=l+(r-l)*.86;gg=l+(gg-l)*.86;b=l+(b-l)*.86;                      /* 채도 살짝 낮춤 */
  r=.045+r*.93;gg=.04+gg*.93;b=.04+b*.92;                          /* 블랙 리프트 (바랜 필름) */
  var sh=Math.max(0,1-l*2.6);r-=.008*sh;gg+=.012*sh;b+=.01*sh;     /* 그림자: 약한 청록기 */
  var hi=Math.max(0,l-.55);r+=hi*.07;gg+=hi*.035;b-=hi*.05;         /* 하이라이트: 따뜻하게 */
  r=r/(1+.10*r)*1.10;gg=gg/(1+.10*gg)*1.10;b=b/(1+.10*b)*1.10;      /* 하이라이트 롤오프 */
  var n=(Math.random()+Math.random()-1)*.022;
  d[i]=Math.max(0,Math.min(255,(r+n)*255));d[i+1]=Math.max(0,Math.min(255,(gg+n)*255));d[i+2]=Math.max(0,Math.min(255,(b+n)*255))}g.putImageData(im,0,0)}

function gradeR(g,W,H,m){var im=g.getImageData(0,0,W,H),d=im.data,gr=m==1?.03:m==2?.022:.04;
 for(var i=0;i<d.length;i+=4){var r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,l=.3*r+.59*gg+.11*b;
  r=l+(r-l)*.88;gg=l+(gg-l)*.88;b=l+(b-l)*.88;
  r=.05+r*.92;gg=.045+gg*.92;b=.05+b*.9;                       /* 바랜 블랙 */
  var hi=Math.max(0,l-.5);r+=hi*.08;gg+=hi*.04;b-=hi*.04;       /* 하이라이트 따뜻하게 */
  r=r/(1+.08*r)*1.08;gg=gg/(1+.08*gg)*1.08;b=b/(1+.08*b)*1.08;
  var n=(Math.random()+Math.random()-1)*gr;
  d[i]=Math.max(0,Math.min(255,(r+n)*255));d[i+1]=Math.max(0,Math.min(255,(gg+n)*255));d[i+2]=Math.max(0,Math.min(255,(b+n)*255))}g.putImageData(im,0,0);
 if(m==2){var pt=document.createElement('canvas');pt.width=pt.height=9;var q=pt.getContext('2d');q.fillStyle='#000';q.beginPath();q.arc(4.5,4.5,2.1,0,7);q.fill();
  g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.16;g.fillStyle=g.createPattern(pt,'repeat');g.fillRect(0,0,W,H);g.restore();
  g.save();g.globalAlpha=.5;g.globalCompositeOperation='screen';g.fillStyle='rgba(255,226,170,.10)';g.fillRect(0,0,W,H);g.restore()}
 if(m==3){g.save();g.globalCompositeOperation='source-over';
  for(var k=0;k<420;k++){g.fillStyle='rgba(255,246,225,'+(Math.random()*.55)+')';var sz=Math.random()*2.4+.4;g.beginPath();g.arc(Math.random()*W,Math.random()*H,sz,0,7);g.fill()}
  for(var k2=0;k2<14;k2++){g.strokeStyle='rgba(255,246,225,'+(.12+Math.random()*.2)+')';g.lineWidth=1+Math.random()*1.2;var x=Math.random()*W,y=Math.random()*H;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*14,y+60+Math.random()*180);g.stroke()}
  g.restore();
  var f=26;g.save();g.fillStyle='#efe6d2';g.fillRect(0,0,W,f);g.fillRect(0,H-f,W,f);g.fillRect(0,0,f,H);g.fillRect(W-f,0,f,H);
  g.strokeStyle='rgba(60,40,20,.25)';g.lineWidth=2;g.strokeRect(f,f,W-2*f,H-2*f);g.restore()}
}

function gradeF(g,W,H){var im=g.getImageData(0,0,W,H),d=im.data;
 for(var i=0;i<d.length;i+=4){var r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,l=.3*r+.59*gg+.11*b;
  r=l+(r-l)*1.06;gg=l+(gg-l)*1.06;b=l+(b-l)*1.06;                 /* 채도: 살짝 살림 */
  r=.5+(r-.5)*1.1;gg=.5+(gg-.5)*1.1;b=.5+(b-.5)*1.1;               /* 대비: 선명하게 */
  r+=.012;b-=.012;                                                 /* 아주 약한 따뜻함 */
  r=.012+r*.99;gg=.012+gg*.99;b=.012+b*.99;
  var n=(Math.random()+Math.random()-1)*.02;
  d[i]=Math.max(0,Math.min(255,(r+n)*255));d[i+1]=Math.max(0,Math.min(255,(gg+n)*255));d[i+2]=Math.max(0,Math.min(255,(b+n)*255))}g.putImageData(im,0,0)}

function monoFx(pc,W,H){var g=pc.getContext('2d'),im=g.getImageData(0,0,W,H),d=im.data,N=W*H,i;
 var kx=W*.30,ky=H*.30,sg=W*.40;
 for(i=0;i<N;i++){var j=i*4;if(!d[j+3])continue;var x=i%W,y=(i/W)|0;
  var l=(.299*d[j]+.587*d[j+1]+.114*d[j+2])/255;
  l=l<.5?.5*Math.pow(2*l,1.32):1-.5*Math.pow(2*(1-l),1.18);                 /* 깊은 블랙 + 부드러운 하이라이트 */
  var dx=x-kx,dy=y-ky,key=Math.exp(-(dx*dx+dy*dy)/(2*sg*sg));
  var side=x>W*.5?1-.30*Math.min(1,(x-W*.5)/(W*.35)):1;                        /* 렘브란트: 반대쪽 뺨은 어둡게 */
  l=l*(.66+.62*key)*side;l=Math.max(0,Math.min(1,l));
  var v=l*255;d[j]=d[j+1]=d[j+2]=v}
 g.putImageData(im,0,0);
 /* 선명도: 눈빛·피부결 또렷하게 (언샤프) */
 var t=document.createElement('canvas');t.width=W;t.height=H;var tg=t.getContext('2d');tg.filter='blur(3px)';tg.drawImage(pc,0,0);var bd=tg.getImageData(0,0,W,H).data;
 im=g.getImageData(0,0,W,H);d=im.data;
 for(i=0;i<N;i++){var jj=i*4;if(d[jj+3]<250)continue;var dv=(d[jj]-bd[jj])*.25,nv=d[jj]+dv;nv=nv<0?0:nv>255?255:nv;d[jj]=d[jj+1]=d[jj+2]=nv}
 g.putImageData(im,0,0)}

/* High Contrast Monochrome 프리셋: 채널 혼합 + 톤 커브 + 국소 대비 + 얼굴 기준 키라이트 + 림라이트. 피부는 질감 유지(고주파 보존), 저주파 얼룩만 살짝 정리 */
var MP=[
 {n:'GQ 클래식',mix:[.34,.50,.16],sg:1.35,hg:1.20,lift:.01,cl:.40,cr:18,fine:.24,amb:.46,ks:.58,dir:-1,side:.40,rim:.26,rd:1,even:.14},
 {n:'NIKE 하드',mix:[.55,.36,.09],sg:1.65,hg:1.38,lift:0,cl:.85,cr:26,fine:.34,amb:.30,ks:.45,dir:1,side:.52,rim:.50,rd:-1,even:.08},
 {n:'실버 하이키',mix:[.28,.58,.14],sg:.92,hg:1.10,lift:.09,cl:.28,cr:20,fine:.20,amb:.76,ks:.95,dir:-1,side:.16,rim:.14,rd:1,even:.24},
 {n:'누아르 로우키',mix:[.46,.44,.10],sg:1.85,hg:1.40,lift:0,cl:.55,cr:22,fine:.28,amb:.12,ks:.40,dir:-1,side:.72,rim:.58,rd:1,even:.06}];
async function monoFxP(pc,W,H,P,fp){var g=pc.getContext('2d'),im=g.getImageData(0,0,W,H),d=im.data,N=W*H,i;
 var fcx=W*.5,fcy=H*.36,fw=W*.34;if(fp&&fp.length>=17){var sx=0,sy=0;fp.forEach(function(q){sx+=q.x;sy+=q.y});fcx=sx/fp.length;fcy=sy/fp.length;fw=Math.hypot(fp[16].x-fp[0].x,fp[16].y-fp[0].y)||fw}
 var L=new Float32Array(N),SK=new Uint8Array(N),A=new Uint8Array(N),m=P.mix;
 for(i=0;i<N;i++){var j=i*4,a=d[j+3];A[i]=a;if(!a)continue;var r=d[j],gg=d[j+1],b=d[j+2];L[i]=(m[0]*r+m[1]*gg+m[2]*b)/255;
  var cb=128-.1687*r-.3313*gg+.5*b,cr=128+.5*r-.4187*gg-.0813*b;SK[i]=(cb>=77&&cb<=127&&cr>=133&&cr<=173)?1:0}
 function blurL(arr,px){var c=document.createElement('canvas');c.width=W;c.height=H;var cg=c.getContext('2d'),ci=cg.createImageData(W,H),cd=ci.data;for(var k=0;k<N;k++){var v=Math.max(0,Math.min(255,arr[k]*255));cd[k*4]=cd[k*4+1]=cd[k*4+2]=v;cd[k*4+3]=255}cg.putImageData(ci,0,0);var t=document.createElement('canvas');t.width=W;t.height=H;var tg=t.getContext('2d');tg.filter='blur('+px+'px)';tg.drawImage(c,0,0);var bd=tg.getImageData(0,0,W,H).data,o=new Float32Array(N);for(var k2=0;k2<N;k2++)o[k2]=bd[k2*4]/255;return o}
 var B1=blurL(L,P.cr),B2=blurL(L,Math.max(28,W*.05)),Bf=blurL(L,2.2);
 /* 알파 → 림라이트용 가장자리 */
 var ac=document.createElement('canvas');ac.width=W;ac.height=H;var ag=ac.getContext('2d'),ai=ag.createImageData(W,H),ad=ai.data;for(i=0;i<N;i++){ad[i*4]=ad[i*4+1]=ad[i*4+2]=A[i];ad[i*4+3]=255}ag.putImageData(ai,0,0);
 var at=document.createElement('canvas');at.width=W;at.height=H;var atg=at.getContext('2d');atg.filter='blur('+Math.round(W*.012)+'px)';atg.drawImage(ac,0,0);var AB=atg.getImageData(0,0,W,H).data;
 var kx=fcx+P.dir*fw*.55,ky=fcy-fw*.40,sg=fw*P.ks;
 for(i=0;i<N;i++){if(!A[i])continue;var x=i%W,y=(i/W)|0,l=L[i];
  /* 저주파 얼룩 정리(피부만, 질감은 그대로) */
  if(SK[i])l+= (B2[i]-B1[i])*P.even;
  /* 국소 대비: 중간톤 위주 + 미세 디테일 */
  var mid=1-Math.pow(2*l-1,2);l+=(l-B1[i])*P.cl*(.35+.65*mid)+(l-Bf[i])*P.fine;
  l=Math.max(0,Math.min(1,l));
  /* 톤 커브: 깊은 블랙 + 부드러운 하이라이트 */
  l=l<.5?.5*Math.pow(2*l,P.sg):1-.5*Math.pow(2*(1-l),P.hg);l+=P.lift*(1-l);
  /* 방향성 키라이트: 얼굴 중심 기준, 반대쪽 뺨은 어둡게 */
  var dx=x-kx,dy=y-ky,key=Math.exp(-(dx*dx+dy*dy)/(2*sg*sg)),rel=(x-fcx)/(fw*.7)*(-P.dir),side=rel>0?1-P.side*Math.min(1,rel):1;
  l=l*(P.amb+(1-P.amb)*key*1.25)*side;
  /* 림 라이트: 가장자리 안쪽 얇은 띠, 빛 반대쪽 가장자리에 */
  var e=(A[i]-AB[i*4])/255;if(e>0){var wd=Math.max(0,Math.min(1,(x-fcx)/(fw*.9)*P.rd+.25));l+=e*P.rim*wd*1.6}
  l=Math.max(0,Math.min(1,l));var v=l*255;d[i*4]=d[i*4+1]=d[i*4+2]=v}
 g.putImageData(im,0,0)}
function gradeM(g,W,H){var im=g.getImageData(0,0,W,H),d=im.data;
 for(var i=0;i<d.length;i+=4){var n=(Math.random()+Math.random()-1)*.022*255;var v=d[i]+n;v=v<0?0:v>255?255:v;d[i]=d[i+1]=d[i+2]=v}g.putImageData(im,0,0)}

/* 프레임 시안 3종: polaroid(즉석사진) / card(선수카드) / circle(원형 배지) */
/* 머리 중심 x: 마스크 윗부분(머리·머리카락) 평균 위치. 셀카에서 한쪽 팔·어깨 때문에 몸통 중심이 얼굴과 어긋나는 것을 막음 */
function headCx(m,bb){try{var c=m.c,g=c.getContext('2d'),y0=Math.max(0,Math.round(bb[1])),h=Math.max(4,Math.min(c.height-y0,Math.round((bb[3]-bb[1])*.22))),d=g.getImageData(0,y0,c.width,h).data,sx=0,n=0,x,y;
 for(y=0;y<h;y++)for(x=0;x<c.width;x++){if(d[(y*c.width+x)*4+3]>128){sx+=x;n++}}if(n>20)return sx/n}catch(e){}return (bb[0]+bb[2])/2}
async function makeF(src,mirror,no,name,SRC,HQ){
 await fonts();var img=grab(src,mirror),imgF=grab(src,mirror,3200),m=await getMask(img,SRC,HQ),kind=window.__frame||'polaroid';
 var W=1080,H=1440,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),bb=m.bb,bw=bb[2]-bb[0],bh=bb[3]-bb[1],cx=headCx(m,bb);
 var d=new Date(),ds=d.getFullYear()+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+('0'+d.getDate()).slice(-2),ns=String(no),nm=String(name||'').toUpperCase();
 var PF=function(w,sz){return w+' '+sz+'px JWPL, Pretendard, "Noto Sans KR", sans-serif'},BC=function(sz){return 'italic 800 '+sz+'px JWBC, Impact, sans-serif'},HW=function(sz){return '400 '+sz+'px JWDD, Pretendard, sans-serif'};
 var Y='#FFD400',NV='#14295F';
 function person(tw,th,pcx,ptop){var s=Math.max(Math.min(tw/bw,th/bh),th/bh),ox=pcx-cx*s,oy=ptop-bb[1]*s,pc=document.createElement('canvas');EYEG={img:img,s:s,ox:ox,oy:oy};pc.width=W;pc.height=H;var pg=pc.getContext('2d');pg.imageSmoothingQuality='high';pg.drawImage(resizeHQ(imgF,img.width*s,img.height*s),ox,oy);pg.globalCompositeOperation='destination-in';pg.drawImage(m.c,ox,oy,img.width*s,img.height*s);return {pc:pc,s:s,ox:ox,oy:oy}}
 function fit(txt,font,maxW,sz){g.font=font(sz);while(g.measureText(txt).width>maxW&&sz>24){sz-=2;g.font=font(sz)}return sz}
 function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
 if(kind=='polaroid'){
  g.fillStyle=Y;g.fillRect(0,0,W,H);
  g.fillStyle=NV;g.font=PF(800,64);g.textAlign='left';g.letterSpacing='-2px';g.fillText('JWADONG',60,120);g.letterSpacing='4px';g.font=PF(600,22);g.fillText('BADMINTON CLUB · SPECIAL MEMBER ISSUE',62,160);g.letterSpacing='0px';
  g.save();g.translate(W/2,H*.53);g.rotate(-.05);
  g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=40;g.shadowOffsetY=18;g.fillStyle='#fff';g.fillRect(-380,-560,760,1040);g.shadowColor='transparent';
  /* 사진 칸: 원본 사진(배경 포함)을 얼굴 중심으로 잘라 넣음 */
  var side=Math.min(bw*1.45,img.width,img.height*.95),sx=Math.max(0,Math.min(img.width-side,cx-side/2)),sy=Math.max(0,Math.min(img.height-side,bb[1]-side*.12)),k=imgF.width/img.width;
  g.save();g.beginPath();g.rect(-340,-520,680,680);g.clip();g.imageSmoothingQuality='high';g.drawImage(resizeHQ(imgF,imgF.width*(680/(side*k)),imgF.height*(680/(side*k))),-sx*k*(680/(side*k))-340,-sy*k*(680/(side*k))-520);g.restore();
  g.fillStyle=NV;g.textAlign='center';g.font=HW(54);g.fillText(ns+'번째 출석회원',0,250);var f=fit(nm,function(z){return HW(z)},640,120);g.font=HW(f);g.fillText(nm,0,375);g.font=PF(600,24);g.letterSpacing='3px';g.fillStyle='#777';g.fillText(ds,0,430);g.letterSpacing='0px';
  /* 테이프 */
  g.fillStyle='rgba(255,240,150,.78)';g.save();g.translate(-250,-570);g.rotate(-.35);g.fillRect(-70,-20,140,40);g.restore();g.save();g.translate(250,-570);g.rotate(.3);g.fillRect(-70,-20,140,40);g.restore();
  g.restore();
  /* 스티커 */
  g.save();g.translate(880,300);g.rotate(.12);g.fillStyle=NV;g.beginPath();g.arc(0,0,150,0,7);g.fill();g.fillStyle='#fff';g.textAlign='center';var nf=fit(ns,function(z){return BC(z)},200,150);g.font=BC(nf);g.fillText(ns,-6,nf*.28);g.font=PF(800,34);g.fillText('TH',0,nf*.28+48);g.restore();
 }
 else if(kind=='card'){
  var bgd=g.createLinearGradient(0,0,W,H);bgd.addColorStop(0,'#0E1B3D');bgd.addColorStop(1,'#050A1A');g.fillStyle=bgd;g.fillRect(0,0,W,H);
  var X=110,Y0=90,CW=860,CH=1260;
  g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=50;g.shadowOffsetY=20;rr(X,Y0,CW,CH,46);g.fillStyle='#E9B730';g.fill();g.restore();
  rr(X+14,Y0+14,CW-28,CH-28,36);g.fillStyle='#FFE27A';g.fill();rr(X+30,Y0+30,CW-60,CH-60,28);var cg=g.createLinearGradient(0,Y0,0,Y0+CH);cg.addColorStop(0,'#FFD400');cg.addColorStop(.62,'#FFB000');cg.addColorStop(1,'#F28A00');g.fillStyle=cg;g.fill();
  g.save();rr(X+30,Y0+30,CW-60,CH-60,28);g.clip();
  g.fillStyle='rgba(255,255,255,.18)';for(var i=-3;i<12;i++){g.beginPath();g.moveTo(X+i*110,Y0+CH);g.lineTo(X+i*110+90,Y0+CH);g.lineTo(X+i*110+90+500,Y0);g.lineTo(X+i*110+500,Y0);g.fill()}
  var P=person(CW-120,CH*.66,W/2,Y0+250);vFx(P.pc,W,H);detailFx(P.pc,W,H,null);g.drawImage(P.pc,0,0);
  /* 하단 네임 플레이트 */
  g.fillStyle='#0E1B3D';g.fillRect(X+30,Y0+CH-300,CW-60,270);g.fillStyle='#FFD400';g.fillRect(X+30,Y0+CH-300,CW-60,8);
  g.fillStyle='#fff';g.textAlign='left';var f2=fit(nm,function(z){return PF(800,z)},CW-200,110);g.font=PF(800,f2);g.fillText(nm,X+70,Y0+CH-170);
  g.fillStyle='#FFD400';g.font=PF(700,34);g.fillText(ns+'번째 출석회원',X+70,Y0+CH-105);g.fillStyle='#9FB0D8';g.font=PF(600,24);g.letterSpacing='3px';g.fillText('JWADONG BADMINTON CLUB · '+ds,X+70,Y0+CH-62);g.letterSpacing='0px';
  g.restore();
  /* 등번호 배지 */
  g.fillStyle='#0E1B3D';g.beginPath();g.arc(X+150,Y0+160,100,0,7);g.fill();g.lineWidth=8;g.strokeStyle='#FFD400';g.stroke();g.fillStyle='#fff';g.textAlign='center';var nf2=fit(ns,function(z){return BC(z)},130,100);g.font=BC(nf2);g.fillText(ns,X+150,Y0+160+nf2*.3);
  g.fillStyle='#0E1B3D';g.font=PF(800,40);g.textAlign='right';g.letterSpacing='-1px';g.fillText('JWADONG',X+CW-70,Y0+130);g.letterSpacing='0px';
 }
 else if(kind=='fashion'){
  g.fillStyle='#E8DFD6';g.fillRect(0,0,W,H);
  var PFS=function(z){return '900 '+z+'px JWPF, "Playfair Display", Georgia, serif'},PFI=function(z){return 'italic 900 '+z+'px JWPF, Georgia, serif'};
  g.fillStyle='#111';g.textAlign='center';var fm=fit('JWADONG',PFS,W-70,330);g.font=PFS(fm);g.letterSpacing='-6px';g.fillText('JWADONG',W/2,150+fm*.78);g.letterSpacing='0px';
  var PF2=person(W*.98,H*.9,W/2+30,H*.2);vFx(PF2.pc,W,H);detailFx(PF2.pc,W,H,null);g.drawImage(PF2.pc,0,0);
  g.textAlign='left';g.fillStyle='#111';g.font=PF(600,22);g.letterSpacing='5px';g.fillText('BADMINTON CLUB',56,70);g.textAlign='right';g.fillText(ds,W-56,70);g.letterSpacing='0px';g.fillStyle='#111';g.fillRect(56,90,W-112,2);
  g.textAlign='center';g.fillStyle='#111';g.font=PF(700,24);g.letterSpacing='6px';g.fillText('THE 100TH MEMBER ISSUE · 출석회원 특별호',W/2,132);g.letterSpacing='0px';
  g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=18;var fn2=fit(ns,PFI,520,360);g.font=PFI(fn2);g.textAlign='left';g.fillStyle='#B3123A';g.shadowColor='transparent';g.fillText(ns,50,H-90);
  g.fillStyle='#111';g.fillRect(W-520,H-210,520-40+40,170);g.fillStyle='#fff';g.textAlign='right';var f6=fit(nm,function(z){return PF(800,z)},420,86);g.font=PF(800,f6);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=14;g.fillText(nm,W-56,H-110);g.shadowColor='transparent';g.fillStyle='#FFD400';g.font=PF(700,32);g.fillText(ns+'번째 출석회원',W-56,H-62);
 }
 else if(kind=='sports'){
  g.fillStyle='#0B0B0B';g.fillRect(0,0,W,H);
  g.fillStyle='#FFD400';g.beginPath();g.moveTo(0,340);g.lineTo(W,160);g.lineTo(W,560);g.lineTo(0,760);g.closePath();g.fill();
  var fs3=fit('JWADONG',BC,W-80,300);
  var PS=person(W*.95,H*.86,W*.58,H*.14);vFx(PS.pc,W,H);detailFx(PS.pc,W,H,null);window.__tpn=.9;try{tornPaper(g,m.c,PS.ox,PS.oy,img.width*PS.s,img.height*PS.s,W,H)}catch(e){try{console.warn('tp',e)}catch(_){}}g.drawImage(PS.pc,0,0);
  g.fillStyle='#fff';g.textAlign='left';g.font=BC(fs3);g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=16;g.fillText('JWADONG',40,60+fs3*.78);g.restore();
  g.fillStyle='#fff';g.font=BC(104);g.textAlign='left';g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=14;g.fillText('SPECIAL',48,830);g.fillText('MEMBER',48,930);g.fillStyle='#FFD400';g.fillText('ISSUE',48,1030);g.restore();
  g.fillStyle='rgba(0,0,0,.82)';g.fillRect(0,H-250,W,250);g.fillStyle='#FFD400';g.fillRect(0,H-250,W,8);
  var f7=fit(ns,BC,420,230);g.fillStyle='#FFD400';g.textAlign='left';g.font=BC(f7);var nw=g.measureText(ns).width;g.fillText(ns,40,H-34);g.fillStyle='#FFD400';var ths=Math.round(f7*.5);g.font=BC(ths);g.fillText('th',40+nw+10,H-34);
  g.textAlign='right';var f8=fit(nm,function(z){return PF(800,z)},420,96);g.font=PF(800,f8);g.fillStyle='#FFD400';g.fillText(nm,W-50,H-120);g.fillStyle='#fff';g.font=PF(700,34);g.fillText(ns+'번째 출석회원',W-50,H-70);g.fillStyle='#aaa';g.font=PF(600,24);g.fillText(ds,W-50,H-30);
 }
 else if(kind=='border'){
  g.fillStyle='#F7F3EA';g.fillRect(0,0,W,H);
  var PFS2=function(z){return '900 '+z+'px JWPF, Georgia, serif'};
  var BX=36;g.fillStyle='#D61F26';g.fillRect(0,0,W,BX);g.fillRect(0,H-BX,W,BX);g.fillRect(0,0,BX,H);g.fillRect(W-BX,0,BX,H);
  g.fillStyle='#D61F26';var mw=W-300,mh=190;g.fillRect(150,0,mw,mh);g.fillStyle='#fff';g.textAlign='center';var f9=fit('JWADONG',PFS2,mw-60,170);g.font=PFS2(f9);g.fillText('JWADONG',W/2,mh*.5+f9*.32);
  g.font=PF(700,22);g.letterSpacing='6px';g.fillStyle='#111';g.fillText('BADMINTON CLUB · '+ds,W/2,mh+44);g.letterSpacing='0px';
  var PB=person(W*.9,H*.82,W/2,H*.2);vFx(PB.pc,W,H);detailFx(PB.pc,W,H,null);g.drawImage(PB.pc,0,0);
  g.save();g.translate(W-230,H-420);g.fillStyle='#FFD400';g.beginPath();for(var q=0;q<24;q++){var rr2=q%2?120:160,an=q/24*6.2832;g.lineTo(Math.cos(an)*rr2,Math.sin(an)*rr2)}g.closePath();g.fill();g.fillStyle='#D61F26';g.textAlign='center';var f10=fit(ns,BC,170,120);g.font=BC(f10);g.fillText(ns,0,f10*.28);g.font=PF(800,30);g.fillText('TH',0,f10*.28+40);g.restore();
  g.fillStyle='#F7F3EA';g.fillRect(BX,H-250,600,250-BX);g.fillStyle='#111';g.textAlign='left';g.fillRect(BX+34,H-210,6,150);var f11=fit(nm,function(z){return PF(800,z)},520,100);g.font=PF(800,f11);g.fillText(nm,BX+60,H-125);g.font=PF(700,36);g.fillStyle='#D61F26';g.fillText(ns+'번째 출석회원',BX+60,H-70);
 }

 else{
  g.fillStyle='#F4F2ED';g.fillRect(0,0,W,H);
  g.fillStyle=NV;g.textAlign='center';g.font=PF(800,150);g.letterSpacing='-6px';var f3=fit('JWADONG',function(z){return PF(800,z)},W-100,150);g.font=PF(800,f3);g.fillText('JWADONG',W/2,190);g.letterSpacing='0px';g.font=PF(700,28);g.letterSpacing='10px';g.fillText('BADMINTON CLUB',W/2+5,245);g.letterSpacing='0px';
  var CX=W/2,CY=690,R=350;
  g.fillStyle=NV;g.beginPath();g.arc(CX,CY,R+26,0,7);g.fill();g.fillStyle=Y;g.beginPath();g.arc(CX,CY,R,0,7);g.fill();
  var P2=person(R*1.95,R*2.5,CX,CY-R-60);vFx(P2.pc,W,H);detailFx(P2.pc,W,H,null);
  g.save();g.beginPath();g.arc(CX,CY,R+26,0,7);g.rect(0,0,W,CY);g.clip();g.drawImage(P2.pc,0,0);g.restore();
  g.fillStyle=NV;g.textAlign='center';g.font=PF(700,30);g.letterSpacing='8px';g.fillText('SPECIAL MEMBER ISSUE',W/2,1150);g.letterSpacing='0px';
  var f4=fit(ns,function(z){return BC(z)},420,250);g.textAlign='right';g.font=BC(f4);g.fillText(ns,W/2+50,1380);
  g.textAlign='left';g.font=PF(700,46);g.fillText('번째',W/2+80,1290);var f5=fit(nm,function(z){return PF(800,z)},400,64);g.font=PF(800,f5);g.fillText(nm,W/2+80,1350);g.fillStyle='#777';g.font=PF(600,24);g.fillText(ds,W/2+80,1390)
 }
 stg('5최종',c);return c}

/* SWISS EDITION: 스위스 타이포 · 오프화이트 · 블랙/레드 */
/* 디테일 강화: 얼굴 미세질감(언샤프) + 국소 대비. 눈·눈썹·입술·머리카락(피부색이 아닌 곳)은 더 또렷하게, 피부는 자연스럽게 */
function detailFx(pc,W,H,P){var g=pc.getContext('2d'),im=g.getImageData(0,0,W,H),d=im.data,N=W*H,i;
 function bl(src,px){var t=document.createElement('canvas');t.width=W;t.height=H;var tg=t.getContext('2d');tg.filter='blur('+px+'px)';tg.drawImage(src,0,0);return tg.getImageData(0,0,W,H).data}
 var sk=document.createElement('canvas');sk.width=W;sk.height=H;var sg=sk.getContext('2d'),si=sg.createImageData(W,H),sd=si.data;
 for(i=0;i<N;i++){var r=d[i*4],gg=d[i*4+1],b=d[i*4+2],cb=128-.1687*r-.3313*gg+.5*b,cr=128+.5*r-.4187*gg-.0813*b,y=.299*r+.587*gg+.114*b;
  var on=d[i*4+3]>250&&cb>=77&&cb<=127&&cr>=133&&cr<=165&&y>60&&y<235;sd[i*4]=sd[i*4+1]=sd[i*4+2]=255;sd[i*4+3]=on?255:0}
 sg.putImageData(si,0,0);var ska=bl(sk,6),b1=bl(pc,1.2),b2=bl(pc,16),fm=null;
 if(P&&P.length>=68){var fc=document.createElement('canvas');fc.width=W;fc.height=H;var fg=fc.getContext('2d'),eyeW=Math.hypot(P[45].x-P[36].x,P[45].y-P[36].y)/3;fg.fillStyle=fg.strokeStyle='#fff';fg.lineJoin=fg.lineCap='round';
  function poly(a,b,lw){fg.beginPath();for(var k=a;k<=b;k++){k==a?fg.moveTo(P[k].x,P[k].y):fg.lineTo(P[k].x,P[k].y)}fg.closePath();fg.lineWidth=lw;fg.fill();fg.stroke()}
  function line(a,b,lw){fg.beginPath();for(var k=a;k<=b;k++){k==a?fg.moveTo(P[k].x,P[k].y):fg.lineTo(P[k].x,P[k].y)}fg.lineWidth=lw;fg.stroke()}
  poly(36,41,eyeW*.45);poly(42,47,eyeW*.45);line(17,21,eyeW*.42);line(22,26,eyeW*.42);poly(48,59,eyeW*.35);   /* 눈·눈썹·입술 */
  fm=bl(fc,Math.max(2,eyeW*.12))}
 for(i=0;i<N;i++){var j=i*4;if(d[j+3]<250||b1[j+3]<245)continue;
  var L=.299*d[j]+.587*d[j+1]+.114*d[j+2],L1=.299*b1[j]+.587*b1[j+1]+.114*b1[j+2],L2=.299*b2[j]+.587*b2[j+1]+.114*b2[j+2],w=ska[j+3]/255;
  var fine=L-L1;fine=fine>28?28:fine<-28?-28:fine;var loc=L1-L2;loc=loc>40?40:loc<-40?-40:loc;
  var fw=fm?fm[j+3]/255:0,add=fine*((.80-.42*w)*(fm?(.55+.9*fw):1))+loc*(.20+.25*fw);                           /* 피부 .38 · 눈/입술/머리 .80 */
  for(var c=0;c<3;c++){var v=d[j+c]+add;d[j+c]=v<0?0:v>255?255:v}}
 g.putImageData(im,0,0)}

async function makeS(src,mirror,no,name,SRC,HQ){
 await fonts();var img=grab(src,mirror),imgF=grab(src,mirror,3200),m=await getMask(img,SRC,HQ);stg('1원본',src);stg('2누끼입력(저해상도)',img);
 var W=1080,H=1440,M=56,RED='#FFD400',INK='#111',BG='#F4F2ED',c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');
 if(window.__pal){BG=window.__pal.bg;INK=window.__pal.ink;RED=window.__pal.acc}
 var bb=m.bb,bw=bb[2]-bb[0],bh=bb[3]-bb[1],cx=headCx(m,bb),s=Math.max(Math.min(W*.95/bw,H*.86/bh),(H-H*.13)/(img.height-bb[1]));
 var ox=W*.5-cx*s,oy=H*.13-bb[1]*s;if(oy+img.height*s<H)oy=H-img.height*s;EYEG={img:img,s:s,ox:ox,oy:oy};
 g.fillStyle=BG;g.fillRect(0,0,W,H);
 var F=function(w,sz){return w+' '+sz+'px JWPL, Pretendard, "Helvetica Neue", Helvetica, Arial, "Noto Sans KR", sans-serif'};
 var d=new Date(),ds=d.getFullYear()+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+('0'+d.getDate()).slice(-2);
 /* 그리드: 상단 룰 + 정보행 */
 g.fillStyle=INK;g.fillRect(M,52,W-2*M,2);
 g.textBaseline='alphabetic';g.font=F(600,22);g.textAlign='left';g.letterSpacing='3px';g.fillText('BADMINTON CLUB',M,88);
 g.textAlign='center';g.fillText('SPECIAL MEMBER ISSUE',W/2,88);g.textAlign='right';g.fillText(ds,W-M,88);g.letterSpacing='0px';
 g.fillStyle=RED;g.fillRect(M,104,28,28);
 /* 제호: 종이 조각 위, 인물 뒤에 그림 */
 function mast(){ var fs=300;g.fillStyle=INK;g.textAlign='left';g.letterSpacing='-0.045em';g.font=F(800,fs);
 while(g.measureText('JWADONG').width>W-2*M+8&&fs>60){fs-=4;g.font=F(800,fs)}
 g.fillText('JWADONG',M-6,150+fs*.72);g.letterSpacing='0px';
}
 /* 인물 (누끼 깨끗, 그림자 없음) */
 var pc=document.createElement('canvas');pc.width=W;pc.height=H;var pg=pc.getContext('2d');pg.imageSmoothingQuality='high';pg.drawImage(resizeHQ(imgF,img.width*s,img.height*s),ox,oy);
 pg.globalCompositeOperation='destination-in';pg.drawImage(m.c,ox,oy,img.width*s,img.height*s);stg('3누끼직후',pc);
 vFx(pc,W,H);detailFx(pc,W,H,await facePts(img,s,ox,oy));stg('4보정후',pc);
 /* 누끼 경계: 블러+임계값으로 매끈하게 다듬고 얇은 블랙 테두리 */
 var sm=document.createElement('canvas');sm.width=W;sm.height=H;var sg=sm.getContext('2d');sg.filter='blur(7px)';sg.drawImage(pc,0,0);sg.filter='none';
 var sd=sg.getImageData(0,0,W,H),q=sd.data;for(var k=0;k<q.length;k+=4){q[k]=q[k+1]=q[k+2]=0;q[k+3]=q[k+3]>150?255:0}sg.putImageData(sd,0,0);
 var sil=document.createElement('canvas');sil.width=W;sil.height=H;var ig=sil.getContext('2d'),R=7;
 for(var a=0;a<24;a++){ig.drawImage(sm,Math.cos(a*Math.PI/12)*R,Math.sin(a*Math.PI/12)*R)}ig.drawImage(sm,0,0);
 ig.globalCompositeOperation='source-in';ig.fillStyle=INK;ig.fillRect(0,0,W,H);
 pg.globalCompositeOperation='destination-in';pg.drawImage(sm,0,0);
 window.__tpn=.9;var tpOk=0;try{tornPaper(g,m.c,ox,oy,img.width*s,img.height*s,W,H);tpOk=1}catch(e){try{console.warn('tp',e)}catch(_){}}
 if(!tpOk)g.drawImage(sil,0,0);mast();g.drawImage(pc,0,0);
 /* 인물 위치에 따라 정보 칼럼 쪽 결정 */
 var md=m.c.getContext('2d').getImageData(0,0,m.c.width,m.c.height).data,L=0,R=0,y0=Math.max(0,Math.floor((H*.6-oy)/s)),y1=Math.min(m.c.height,Math.floor((H*.95-oy)/s));
 for(var y=y0;y<y1;y+=8){for(var x=0;x<m.c.width;x+=8){var px=ox+x*s;if(md[(y*m.c.width+x)*4+3]>128){if(px<W*.34)L++;else if(px>W*.66)R++}}}
 var left=L<=R,ns=String(no),colW=300,CX=left?M:W-M-colW,AL='left',TX=CX;
 /* 하단 정보 칼럼: 가는 룰 + 이름/설명 */
 var by=H-60;g.fillStyle=BG;g.fillRect(left?0:CX-30,by-350,left?CX+colW+30:W,H);g.fillStyle=INK;
 g.fillRect(CX,by-330,colW,2);
 g.fillRect(left?CX+colW+14:CX-16,by-330,2,330);
 g.textAlign='left';g.font=F(600,22);g.letterSpacing='3px';g.fillText('ATTENDANCE',TX,by-296);g.letterSpacing='0px';
 g.font=F(700,40);g.fillText(ns+'번째 출석회원',TX,by-240);
 var nm=String(name||'').toUpperCase(),nf=96;g.font=F(800,nf);while(g.measureText(nm).width>colW&&nf>30){nf-=3;g.font=F(800,nf)}
 g.fillStyle=INK;g.fillText(nm,TX,by-150+ (96-nf)*.0);
 g.fillStyle=RED;g.fillRect(TX,by-110,64,6);
 g.fillStyle=INK;g.font=F(500,22);g.letterSpacing='2px';g.fillText("TODAY'S STAR",TX,by-64);g.fillText(ds,TX,by-30);g.letterSpacing='0px';
 /* 대형 순번 (레드) */
 var nsz=480;g.font=F(800,nsz);g.letterSpacing='-0.06em';var tw=g.measureText('100').width,mw=W-2*M-colW-40;
 var w=g.measureText(ns).width;nsz=Math.round(nsz*Math.min(1,mw/Math.max(w,tw)));if(ns.length<3)nsz=Math.min(nsz,Math.round(480*mw/tw));g.font=F(800,nsz);
 g.fillStyle=window.__pal?window.__pal.num:RED;g.textAlign=left?'right':'left';g.fillText(ns,left?W-M+8:M-8,by+nsz*.04-10);g.letterSpacing='0px';
 stg('5최종',c);return c}

async function getMask(a,b,c){PG(15,'인물 오려내는 중');var r=await getMask0(a,b,c);PG(55,'배경 꾸미는 중');return r}
async function make(src,mirror,no,name,hq){
 if(window.__covStyle=='S')return makeS(src,mirror,no,name,src,hq);
 if(window.__covStyle=='F')return makeF(src,mirror,no,name,src,hq);
 IV=(window.__covStyle=='M')?'#F4F4F4':'#F5F0E5';await fonts();var SRC=src,HQ=hq,img=grab(src,mirror),imgF=grab(src,mirror,3200),m=await getMask(img,SRC,HQ);stg('1원본',src);stg('2누끼입력(저해상도)',img);
 var W=1080,H=1440,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),bb=m.bb,bw=bb[2]-bb[0],bh=bb[3]-bb[1],cx=headCx(m,bb),headTop=H*.18,s=Math.max(Math.min(W*.95/bw,H*.86/bh),(H-headTop)/(img.height-bb[1]));
 var ox=W*.5-cx*s,oy=headTop-bb[1]*s;if(oy+img.height*s<H)oy=H-img.height*s;EYEG={img:img,s:s,ox:ox,oy:oy};
 var bgS=Math.max(W/img.width,H/img.height)*1.35;g.save();g.filter=(window.__covStyle=='M'?'grayscale(1) blur(50px) brightness(.5) contrast(1.1)':window.__covStyle=='V'?'blur(48px) brightness(.9) saturate(.45)':'blur(28px) brightness(.88) saturate(.92)');g.drawImage(img,W/2-(cx*bgS),H*.1-bb[1]*bgS*.6,img.width*bgS,img.height*bgS);g.restore();
 g.fillStyle='rgba(18,16,14,.25)';g.fillRect(0,0,W,H);
 if(window.__covStyle=='M'){var mg=g.createRadialGradient(W*.42,H*.38,H*.04,W*.5,H*.5,H*.8);mg.addColorStop(0,'rgba(120,120,120,.30)');mg.addColorStop(1,'rgba(6,6,6,.78)');g.fillStyle=mg;g.fillRect(0,0,W,H)}
 if(window.__covStyle=='V'){var rgd=g.createRadialGradient(W*.5,H*.42,H*.05,W*.5,H*.5,H*.75);rgd.addColorStop(0,'rgba(176,144,108,.55)');rgd.addColorStop(1,'rgba(52,38,28,.62)');g.fillStyle=rgd;g.fillRect(0,0,W,H)}
 if(window.__covStyle&&window.__covStyle!='V'&&window.__covStyle!='M')covBg(g,W,H,window.__covStyle);
 /* 뒤: 제호 */
 var BC=function(sz,it,wt){return (it?'italic ':'')+wt+' '+sz+'px JWBC, Impact, sans-serif'};
 var mast=function(){ g.fillStyle=IV;g.textAlign='center';g.textBaseline='alphabetic';var fs=600;g.font=BC(fs,1,800);while(g.measureText('JWADONG').width>W-60&&fs>60){fs-=6;g.font=BC(fs,1,800)}
 g.save();g.translate(W/2,H*.275);g.scale(1,1.2);if(window.__covStyle=='E'){g.lineWidth=11;g.strokeStyle='#15110d';g.lineJoin='round';g.strokeText('JWADONG',0,0)}g.fillText('JWADONG',0,0);g.restore();};
 /* 가운데: 사람 */
 var pc=document.createElement('canvas');pc.width=W;pc.height=H;var pg=pc.getContext('2d');pg.imageSmoothingQuality='high';pg.drawImage(resizeHQ(imgF,img.width*s,img.height*s),ox,oy);
 pg.globalCompositeOperation='destination-in';pg.drawImage(m.c,ox,oy,img.width*s,img.height*s);
 stg('3누끼직후',pc);var MPi=window.__monoP&&window.__covStyle=='M'?MP[window.__monoP-1]:null,FPt=null;if(MPi){FPt=await facePts(img,s,ox,oy);await monoFxP(pc,W,H,MPi,FPt)}else{if(window.__covStyle=='V'||window.__fin||window.__covStyle=='M')vFx(pc,W,H);if(window.__covStyle=='M')monoFx(pc,W,H)}if(window.__covStyle=='V'||window.__fin||window.__covStyle=='M')detailFx(pc,W,H,FPt||await facePts(img,s,ox,oy));stg('4보정후',pc);
 try{if(window.__covStyle!='M'&&(window.__fin||window.__covStyle=='V'||localStorage.getItem('jwcov-tp')=='1'&&(window.__covStyle!='D'||window.__tpv)))tornPaper(g,m.c,ox,oy,img.width*s,img.height*s,W,H)}catch(e){try{console.warn('tp',e)}catch(_){}}
 mast();
 g.save();if(window.__covStyle!='M'){g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=36;g.shadowOffsetY=6}g.drawImage(pc,0,0);g.restore();
 if(window.__covStyle=='M')gradeM(g,W,H);else if(window.__covStyle=='V')gradeV(g,W,H);else if(window.__fin)gradeF(g,W,H);else if(window.__covStyle=='D'&&window.__rt)gradeR(g,W,H,window.__rt);else if(window.__covStyle)covGrade(g,W,H,window.__covStyle);else grade(g,W,H);var vg=g.createRadialGradient(W/2,H*.45,H*.3,W/2,H*.5,H*.8);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 /* 앞: 글자 */
 var d=new Date();g.fillStyle=window.__covStyle=='E'?'#15110d':IV;g.font=BC(28,0,600);sp(g,'BADMINTON CLUB · '+MON[d.getMonth()]+' '+d.getFullYear(),W/2+6,62,12,'center');
 g.strokeStyle=window.__covStyle=='E'?'#15110d':IV;g.lineWidth=2;g.beginPath();g.moveTo(60,50);g.lineTo(140,50);g.moveTo(W-140,50);g.lineTo(W-60,50);g.stroke();
 var md=m.c.getContext('2d').getImageData(0,0,m.c.width,m.c.height).data,L=0,R=0,y0=Math.max(0,Math.floor((H*.45-oy)/s)),y1=Math.min(m.c.height,Math.floor((H*.75-oy)/s));
 for(var y=y0;y<y1;y+=8){for(var x=0;x<m.c.width;x+=8){var px=ox+x*s;if(md[(y*m.c.width+x)*4+3]>128){if(px<W*.34)L++;else if(px>W*.66)R++}}}
 var left=L<=R,X=left?56:W-56,AL=left?'left':'right',y100=H*.7,NX=left?W-56:56,NA=left?'right':'left',ns=String(no);
 /* 큰 숫자 (이름 뒤): 자릿수가 달라도 폭은 같게 */
 g.save();g.fillStyle=YE;var nf=400;g.font=BC(nf,1,800);var w3=(function(){g.font=BC(400,1,800);return g.measureText('100').width})();g.font=BC(400,1,800);nf=Math.round(400*w3/g.measureText(ns).width);if(nf>400)nf=400;
 g.font=BC(nf,1,800);g.textAlign=NA;g.fillText(ns,NX-(NA=='right'?58:-58),H-80);g.font=BC(Math.round(nf*.22),1,800);var nw=(g.font=BC(nf,1,800),g.measureText(ns).width);g.font=BC(Math.round(nf*.22),1,800);if(NA=='left'){g.textAlign='left';g.fillText('th',NX+58+nw+8,H-80-nf*.62)}else g.fillText('th',NX,H-80-nf*.62);g.restore();
 /* 왼쪽(또는 사람 없는 쪽) 문구 */
 g.fillStyle=IV;g.textAlign=AL;g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=14;g.font=((window.__covStyle=='D')?'400 92px JWDH, Pretendard, sans-serif':'800 64px JWPL, Pretendard, sans-serif');g.fillText(ns+'번째',X,y100+86);g.fillStyle=IV;g.font=((window.__covStyle=='D')?'400 106px JWDH, Pretendard, sans-serif':'800 76px JWPL, Pretendard, sans-serif');g.fillText('출석회원',X,y100+170);g.restore();
 g.fillStyle=YE;g.fillRect(left?X:X-90,y100+198,90,6);
 g.fillStyle=IV;g.font=BC(28,0,600);['SPECIAL','MEMBER','ISSUE'].forEach(function(t,i){sp(g,t,X,y100+250+i*38,12,AL)});
 /* 이름 (숫자 위) */
 var nm=String(name||'').toUpperCase(),f2=84;g.fillStyle=IV;var NF=(window.__covStyle=='D')?'400 %s JWDH, Pretendard, sans-serif':'700 %s JWPL, Pretendard, sans-serif';if((window.__covStyle=='D'))f2=104;g.font=NF.replace('%s',f2+'px');g.letterSpacing=(window.__covStyle=='D')?'2px':'8px';while(g.measureText(nm).width>W*.46&&f2>36){f2-=4;g.font=NF.replace('%s',f2+'px')}
 g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=10;g.textAlign=NA;g.fillText(nm,NX,H-146);g.restore();g.letterSpacing='0px';
 g.fillStyle=YE;g.fillRect(left?NX-110:NX,H-124,110,5);
 g.fillStyle=IV;if((window.__covStyle=='D')){g.save();g.translate(NX,H-52);g.rotate(-.05);g.font='64px JWDD, Pretendard, sans-serif';g.textAlign=NA;g.fillText('오늘의 주인공!',0,0);g.restore()}else{g.font=BC(54,1,600);g.textAlign=NA;g.fillText("Today's Star",NX,H-62)}
 stg('5최종',c);return c}
/* 카드 스타일: blue(파랑 만화) / mono(흑백) / swiss(스위스) */
var STY={blue:{__covStyle:'D',__fin:1,__rt:1,__cg:1,__tpn:.9},mono:{__covStyle:'M'},swiss:{__covStyle:'S'},polaroid:{__covStyle:'F',__frame:'polaroid'},card:{__covStyle:'F',__frame:'card'},circle:{__covStyle:'F',__frame:'circle'},fashion:{__covStyle:'F',__frame:'fashion'},sports:{__covStyle:'F',__frame:'sports'},border:{__covStyle:'F',__frame:'border'},yellow:{__covStyle:'S',__pal:{bg:'#FFD400',ink:'#14295F',acc:'#14295F',num:'#FFFDF5'}}};
function applyStyle(n){['__covStyle','__fin','__rt','__cg','__tpn','__tpv','__dd','__pal','__frame'].forEach(function(k){window[k]=undefined});var d=STY[n]||STY.blue;for(var k in d)window[k]=d[k]}
var q=Promise.resolve();
/* 만드는 중에 스타일 전역값이 섞이지 않게 한 번에 하나씩 */

/* 얼굴 가림: 완성된 표지 위에 얹는 별도 오버레이 (보정·필터 없음) */
var EYEG=null,DWI=null;
async function eyeGeo(){try{if(!EYEG)return null;var L=await faceLM(EYEG.img);if(!L||L.length<48)return null;
 var P=L.map(function(p){return{x:p.x*EYEG.s+EYEG.ox,y:p.y*EYEG.s+EYEG.oy}});
 function av(a,b){var x=0,y=0,n=b-a+1;for(var i=a;i<=b;i++){x+=P[i].x;y+=P[i].y}return{x:x/n,y:y/n}}
 var a=av(36,41),b=av(42,47);if(a.x>b.x){var t=a;a=b;b=t}
 var e1=Math.hypot(P[39].x-P[36].x,P[39].y-P[36].y),e2=Math.hypot(P[45].x-P[42].x,P[45].y-P[42].y);
 return{mx:(a.x+b.x)/2,my:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y),E:(e1+e2)/2,ang:Math.atan2(b.y-a.y,b.x-a.x)}}catch(e){return null}}
window.JWcoverOverlayReady=function(){if(DWI)return Promise.resolve();return new Promise(function(ok){var im=new Image();im.onload=function(){DWI=im;ok()};im.onerror=function(){ok()};im.src=BASE+'img/dwi.png'})};
/* kind: 'px' | 'bar', o:{geo,dx,dy,sc,rot,col:'k'|'w'} — 새 캔버스를 돌려줌(원본 canvas는 그대로) */
window.JWcoverOverlay=function(base,kind,o){o=o||{};var W=base.width,H=base.height,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');g.drawImage(base,0,0);
 if(kind!='px'&&kind!='bar')return c;
 var e=o.geo||{mx:W*.5,my:H*.34,d:W*.2,E:W*.08,ang:0};
 g.save();g.translate(e.mx+(o.dx||0),e.my+(o.dy||0));g.rotate(e.ang+(o.rot||0));var k=o.sc||1;g.scale(k,k);
 if(kind=='px'&&DWI){var gw=e.d*2.3,gh=gw*DWI.height/DWI.width;g.imageSmoothingEnabled=false;g.drawImage(DWI,-gw/2,-gh*.34,gw,gh)}
 else{var bw=e.d+e.E*2.6,bh=e.E*1.25;g.fillStyle=o.col=='w'?'#FFFFFF':'#000000';g.fillRect(-bw/2,-bh/2,bw,bh)}
 g.restore();return c};
var SKC=new WeakMap();
/* 피부 보정(BEAUTY 고정): 원본 사진 한 번만 보정해 두고 스타일을 바꿔도 재사용 */
function skinSrc(src,mirror){if(window.__noSkin)return Promise.resolve(null);if(SKC.has(src))return SKC.get(src);
 var p=(async function(){try{PG(10,'피부 보정 중');if(!window.JWskin)await loadScript(BASE+'skin.js'+VQ);var cv=grab(src,mirror,1600),fa=await getFaceApi(),r=await fa.detectSingleFace(cv,new fa.TinyFaceDetectorOptions({inputSize:512,scoreThreshold:.4})).withFaceLandmarks(true);if(!r)return null;var o2=window.JWskin(cv,r.landmarks.positions,'beauty');try{if(o2&&o2!==cv)o2.__lm=r.landmarks.positions.map(function(p){return{x:p.x,y:p.y}})}catch(_){}return o2}catch(e){try{console.warn('skin',e)}catch(_){}return null}})();
 SKC.set(src,p);return p}
window.JWcover=function(src,mirror,no,name,o){o=o||{};var run=function(){PG(6,'준비 중');applyStyle(o.style||(function(){try{return localStorage.getItem('jwcov-style')}catch(e){}})()||'blue');EYEG=null;return skinSrc(src,mirror).then(function(s2){return make(s2||src,s2?false:mirror,no,name,o.hq==null?hqOn():o.hq)}).then(function(c){PG(90,'마무리 중');return eyeGeo().then(function(g){if(g)c.__eye=g;PG(100,'완성');return c})})};var r=q.then(run,run);q=r.catch(function(){});return r};
window.JWcoverHQReady=function(src){var e=maskCache.get(src);return !!(e&&e.done)};
/* 사진 없는 기념 카드(기념 입장권): 사진을 못 찍었거나 안 찍었을 때 글자만으로 만든 카드 (1080×1440) */
window.JWcoverText=async function(no,name,o){o=o||{};try{await fonts()}catch(e){}
 var W=1080,H=1440,K=2.25,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),INK='#141414',d=o.date?new Date(o.date):new Date();
 var ds=d.getFullYear()+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+('0'+d.getDate()).slice(-2);
 g.fillStyle='#FFD400';g.fillRect(0,0,W,H);
 /* 티켓 찢는 선 */
 g.fillStyle='#F5F0E5';[0,W].forEach(function(x){g.beginPath();g.arc(x,410*K,22*K,0,7);g.fill()});
 g.strokeStyle=INK;g.lineWidth=3*K;g.lineCap='round';g.setLineDash([3*K,9*K]);g.beginPath();g.moveTo(26*K,410*K);g.lineTo(W-26*K,410*K);g.stroke();g.setLineDash([]);
 function sp(t,x,y,ls,al){/* 글자 사이를 벌려 쓰기 */var w=0,i;for(i=0;i<t.length;i++)w+=g.measureText(t[i]).width+(i<t.length-1?ls:0);var sx=al=='c'?x-w/2:al=='r'?x-w:x;g.textAlign='left';for(i=0;i<t.length;i++){g.fillText(t[i],sx,y);sx+=g.measureText(t[i]).width+ls}return w}
 function fit(txt,font,max){var f=font[1];g.font=font[0].replace('%',f);var w=g.measureText(txt).width;if(w>max)f=Math.floor(f*max/w);return f}
 g.fillStyle=INK;g.textBaseline='alphabetic';
 /* 맨 위 클럽 이름 */
 g.font='600 '+Math.round(23*K)+'px JWBC, Impact, sans-serif';sp('JWADONG BADMINTON CLUB',W/2,Math.round(42*K),6.2*K,'c');
 /* 제목 */
 g.font='800 '+Math.round(64*K)+'px JWPL, Pretendard, sans-serif';sp('기념 입장권',W/2,Math.round(124*K),2*K,'c');
 g.fillRect(30*K,158*K,(480-60)*K,3*K);
 g.font='700 '+Math.round(18*K)+'px JWPL, Pretendard, sans-serif';g.textAlign='left';g.fillText('출석 번호',30*K,Math.round(193*K));
 /* 큰 번호 + th */
 var num=String(no),nf=190*K,th=62*K;g.font='italic 800 '+Math.round(nf)+'px JWBC, Impact, sans-serif';var nw=0,i;for(i=0;i<num.length;i++)nw+=g.measureText(num[i]).width-8*K;g.font='italic 800 '+Math.round(th)+'px JWBC, Impact, sans-serif';var tw=g.measureText('th').width+6*K;
 var maxW=(480-52)*K,sc=1;if(nw+tw>maxW)sc=maxW/(nw+tw);nf*=sc;th*=sc;
 g.font='italic 800 '+Math.round(nf)+'px JWBC, Impact, sans-serif';var x=26*K;for(i=0;i<num.length;i++){g.fillText(num[i],x,Math.round(196*K+nf*.8));x+=g.measureText(num[i]).width-8*K*sc}
 g.font='italic 800 '+Math.round(th)+'px JWBC, Impact, sans-serif';g.fillText('th',x+6*K*sc-4*K+18,Math.round(196*K+nf*.8-nf*.56+th*.02));
 g.font='800 '+Math.round(26*K)+'px JWPL, Pretendard, sans-serif';g.textAlign='right';g.fillText(num+'번째 출석회원',(480-30)*K,Math.round(384*K)); /* 교환 상품 원형 도장: 번호 오른쪽 빈 곳 */
 if(o.prize){var reE=x+6*K*sc-4*K+18+(g.font='italic 800 '+Math.round(th)+'px JWBC, Impact, sans-serif',g.measureText('th').width),av=(W-50)-(reE+24),R=Math.min(150,av/2);if(R>=60){var s9=R/150,cx9=(reE+24+(W-50))/2,cy9=620;g.save();g.translate(cx9,cy9);g.rotate(.26);
  g.beginPath();g.arc(0,0,R-2,0,7);g.fillStyle=INK;g.fill();g.beginPath();g.arc(0,0,R-16*s9,0,7);g.strokeStyle='#FFD400';g.lineWidth=5*s9;g.stroke();
  var wd=String(o.prize).split(/\s+/).slice(0,3),n9=wd.length,fs9=(n9>2?46:56)*s9,mx=1.45*R,k9;for(k9=0;k9<wd.length;k9++){g.font='800 '+fs9+'px JWPL, Pretendard, sans-serif';var w9=g.measureText(wd[k9]).width;if(w9>mx)fs9=Math.floor(fs9*mx/w9)}
  var lf=26*s9,lh=fs9*1.14,tot=lf*1.5+n9*lh,y0=-tot/2;g.textAlign='center';g.fillStyle='#FFD400';g.font='800 '+lf+'px JWPL, Pretendard, sans-serif';g.fillText('교환 상품',0,y0+lf);
  g.fillStyle='#fff';g.font='800 '+fs9+'px JWPL, Pretendard, sans-serif';for(k9=0;k9<n9;k9++)g.fillText(wd[k9],0,y0+lf*1.5+fs9*.85+k9*lh);g.restore()}}

 /* 아래 칸: 회원 · 날짜 */
 g.font='700 '+Math.round(18*K)+'px JWPL, Pretendard, sans-serif';g.textAlign='left';g.fillText('회원',30*K,Math.round(459*K));g.textAlign='right';g.fillText('날짜',(480-30)*K,Math.round(459*K));
 var nm=String(name||'').replace(/\s+/g,' ').trim(),nmax=(260)*K,fs=fit(nm,['800 %px JWPL, Pretendard, sans-serif',Math.round(58*K)],nmax);g.font='800 '+fs+'px JWPL, Pretendard, sans-serif';g.textAlign='left';g.fillText(nm,30*K,Math.round(466*K+58*K*.8));var nmw=g.measureText(nm).width;
 g.font='700 '+Math.round(fs*.45)+'px JWPL, Pretendard, sans-serif';g.fillText(' 님',30*K+nmw,Math.round(466*K+58*K*.8));
 g.font='italic 800 '+Math.round(26*K)+'px JWBC, Impact, sans-serif';g.textAlign='right';g.fillText(ds,(480-30)*K,Math.round(500*K));
 /* 바코드 (번호·이름마다 달라요) */
 var seed=0,key=num+nm;for(i=0;i<key.length;i++)seed=(seed*31+key.charCodeAt(i))>>>0;var bx=30*K,end=(480-30)*K;while(bx<end){seed=(seed*1664525+1013904223)>>>0;var bw=((seed>>>24)%3+1)*3.4,gp=((seed>>>20)%3+1)*3.2;if(bx+bw>end)break;g.fillRect(bx,560*K,bw,48*K);bx+=bw+gp}
 if(o.test){g.save();g.translate(1003,132);g.scale(.8,.8);g.rotate(-.21);g.globalAlpha=.88;g.strokeStyle='#E42828';g.fillStyle='#E42828';g.lineWidth=5;g.setLineDash([14,8]);g.beginPath();g.arc(0,0,82,0,7);g.stroke();g.setLineDash([]);g.lineWidth=3;g.beginPath();g.arc(0,0,66,0,7);g.stroke();g.textAlign='center';
  g.font='900 20px JWPL, sans-serif';g.fillText('★ ★ ★',0,-30);g.font='900 46px JWBC, Impact, sans-serif';g.fillText('TEST',0,18);g.font='800 19px JWPL, sans-serif';g.fillText('시범 운영 중',0,48);g.restore()}
 return c};
window.JWcoverStyles=['blue','mono','swiss','circle','sports'];
window.JWcoverWarm=function(){/* 찍기 전에 모델·폰트·보정 파일을 미리 준비하고 한 번씩 돌려 둠 (찍는 도중 끊기지 않게). 끝나면 resolve */
 if(window.__warmP)return window.__warmP;
 var tc=document.createElement('canvas');tc.width=96;tc.height=128;var tg=tc.getContext('2d');tg.fillStyle='#8a7';tg.fillRect(0,0,96,128);
 var nap=function(ms){return new Promise(function(ok){setTimeout(ok,ms)})},sf=function(f){try{return Promise.resolve(f()).catch(function(){})}catch(e){return Promise.resolve()}};
 window.__warmP=(async function(){await nap(250);
  await sf(function(){return window.JWskin?0:loadScript(BASE+'skin.js'+VQ)});await sf(function(){return window.JWcoverOverlayReady&&window.JWcoverOverlayReady()});await nap(30);
  await sf(fonts);await nap(30);
  await sf(function(){return seg(tc)});await nap(30);
  await sf(async function(){var fa=await getFaceApi();await fa.detectSingleFace(tc,new fa.TinyFaceDetectorOptions({inputSize:128,scoreThreshold:.4})).withFaceLandmarks(true)});
  window.__warmDone=1})();
 return window.__warmP;
 };
})();
