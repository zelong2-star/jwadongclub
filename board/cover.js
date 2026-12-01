/* 기념 사진 표지 만들기 (100·500·1000번째): 사람만 오려내서 제호·큰 숫자·이름 글자 사이에 끼워 넣어요.
   사진은 기기 안에서만 처리돼요(밖으로 나가지 않음). 실패하면 호출한 쪽이 옛 카드로 대신해요. */
(function(){
var IV='#F5F0E5',YE='#FFD400',BASE=(function(){var s=document.currentScript;return s&&s.src?s.src.replace(/[^\/]*$/,''):''})();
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
async function faceLM(cv){try{var fa=await getFaceApi(),r=await fa.detectSingleFace(cv,new fa.TinyFaceDetectorOptions({inputSize:512,scoreThreshold:.4})).withFaceLandmarks(true);return r?r.landmarks.positions:null}catch(e){try{console.warn('face lm',e)}catch(_){}return null}}

async function facePts(img,s,ox,oy){var l=await faceLM(img);return l?l.map(function(p){return{x:p.x*s+ox,y:p.y*s+oy}}):null}
var maskCache=new WeakMap();
async function getMask(img,key,hq){if(hq){try{var e=maskCache.get(key);if(!e){e={p:segHQ(img).then(cleanAlpha),done:0};maskCache.set(key,e);e.p.then(function(){e.done=1},function(){maskCache.delete(key)})}return await e.p}catch(er){try{console.warn('hq 실패, 기본 누끼로',er)}catch(_){}}}return cleanMask(await seg(img))}

function grade(g,W,H){var im=g.getImageData(0,0,W,H),d=im.data;for(var i=0;i<d.length;i+=4){var r=d[i]/255,gg=d[i+1]/255,b=d[i+2]/255,l=.3*r+.59*gg+.11*b;
 r=.5+(r-.5)*1.06+.035;gg=.5+(gg-.5)*1.06+.03;b=.5+(b-.5)*1.06+.02;r=l+(r-l)*.94;gg=l+(gg-l)*.94;b=l+(b-l)*.94;r=r*1.05+.012;b=b*.92;
 var n=(Math.random()+Math.random()-1)*.045;d[i]=Math.max(0,Math.min(255,(r+n)*255));d[i+1]=Math.max(0,Math.min(255,(gg+n)*255));d[i+2]=Math.max(0,Math.min(255,(b+n)*255))}g.putImageData(im,0,0)}
function sp(g,t,x,y,ls,al){g.letterSpacing=ls+'px';g.textAlign=al||'left';g.fillText(t,x,y);g.letterSpacing='0px'}
/* 사진 한 장을 적당한 크기의 캔버스로 (앞 카메라 영상이면 좌우 뒤집어 보이는 그대로) */
function grab(src,mirror,cap){cap=cap||1500;var iw=src.videoWidth||src.naturalWidth||src.width,ih=src.videoHeight||src.naturalHeight||src.height,k=Math.min(1,cap/Math.max(iw,ih)),c=document.createElement('canvas');c.width=Math.round(iw*k);c.height=Math.round(ih*k);
 var g=c.getContext('2d');g.imageSmoothingQuality='high';if(mirror){g.translate(c.width,0);g.scale(-1,1)}
 /* 한 번에 확 줄이면 뭉개지므로 절반씩 줄여 가며 마지막에 목표 크기로 */
 var cur=src,cw=iw,ch=ih;while(cw/2>=c.width&&ch/2>=c.height){var t=document.createElement('canvas');t.width=Math.round(cw/2);t.height=Math.round(ch/2);var tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(cur,0,0,t.width,t.height);cur=t;cw=t.width;ch=t.height}
 g.drawImage(cur,0,0,c.width,c.height);return c}
/* 큰 원본을 인물 크기(tw×th)로 줄이는 함수: 절반씩 줄이기 + 고품질 */
function resizeHQ(src,tw,th){tw=Math.round(tw);th=Math.round(th);var cur=src,cw=src.width,ch=src.height;while(cw/2>=tw&&ch/2>=th){var t=document.createElement('canvas');t.width=Math.round(cw/2);t.height=Math.round(ch/2);var tg=t.getContext('2d');tg.imageSmoothingQuality='high';tg.drawImage(cur,0,0,t.width,t.height);cur=t;cw=t.width;ch=t.height}
 var o=document.createElement('canvas');o.width=tw;o.height=th;var og=o.getContext('2d');og.imageSmoothingQuality='high';og.drawImage(cur,0,0,tw,th);return o}
var STG=null;function stg(n,cv){if(!window.__covDbg)return;STG=STG||{};var c=document.createElement('canvas');c.width=cv.width||cv.naturalWidth;c.height=cv.height||cv.naturalHeight;c.getContext('2d').drawImage(cv,0,0);STG[n]=c;window.__covStages=STG}
var MON=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
/* 수채화 반반 효과(테스트): 사람 사진 절반을 수채화로 */
function wcFx(pc,W,H,mode,cx){var pg=pc.getContext('2d'),im=pg.getImageData(0,0,W,H),S=im.data,k=4,sm=document.createElement('canvas');sm.width=W/k|0;sm.height=H/k|0;sm.getContext('2d').drawImage(pc,0,0,sm.width,sm.height);
 var bc=document.createElement('canvas');bc.width=W;bc.height=H;var bg=bc.getContext('2d');bg.imageSmoothingQuality='high';bg.filter='blur(2px) saturate(1.12) brightness(1.1)';bg.drawImage(sm,0,0,W,H);var P=bg.getImageData(0,0,W,H).data;
 var nw=Math.ceil(W/36),nh=Math.ceil(H/36),nc=document.createElement('canvas');nc.width=nw;nc.height=nh;var ng=nc.getContext('2d'),ni=ng.createImageData(nw,nh),sd=7,j;for(j=0;j<ni.data.length;j+=4){sd=(sd*16807)%2147483647;ni.data[j]=ni.data[j+1]=ni.data[j+2]=sd%256;ni.data[j+3]=255}ng.putImageData(ni,0,0);
 var nb=document.createElement('canvas');nb.width=W;nb.height=H;var nq=nb.getContext('2d');nq.imageSmoothingQuality='high';nq.drawImage(nc,0,0,W,H);var N=nq.getImageData(0,0,W,H).data;
 var L=new Float32Array(W*H),i;for(i=0;i<L.length;i++){j=i*4;L[i]=.3*P[j]+.59*P[j+1]+.11*P[j+2]}
 for(var y=1;y<H-1;y++)for(var x=1;x<W-1;x++){i=y*W+x;j=i*4;if(!S[j+3])continue;
  var d=mode=='d'?(x-cx)+(y-H*.5)*.55:x-cx,t=1/(1+Math.exp(-(d+(N[j]-128)*.5)/7));if(t<.003)continue;
  var e=Math.abs(L[i+1]-L[i-1])+Math.abs(L[i+W]-L[i-W]),f=1-Math.min(.5,e/50),g=1+(N[j]-128)/128*.05;
  for(var q=0;q<3;q++){var o=S[j+q],pv=P[j+q],pq=Math.round(pv/30)*30,p=(pv*.6+pq*.4)*f*g;S[j+q]=o*(1-t)+Math.max(0,Math.min(255,p))*t}}
 pg.putImageData(im,0,0)}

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
function gradeM(g,W,H){var im=g.getImageData(0,0,W,H),d=im.data;
 for(var i=0;i<d.length;i+=4){var n=(Math.random()+Math.random()-1)*.022*255;var v=d[i]+n;v=v<0?0:v>255?255:v;d[i]=d[i+1]=d[i+2]=v}g.putImageData(im,0,0)}

/* 프레임 시안 3종: polaroid(즉석사진) / card(선수카드) / circle(원형 배지) */
async function makeF(src,mirror,no,name,SRC,HQ){
 await fonts();var img=grab(src,mirror),imgF=grab(src,mirror,3200),m=await getMask(img,SRC,HQ),kind=window.__frame||'polaroid';
 var W=1080,H=1440,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),bb=m.bb,bw=bb[2]-bb[0],bh=bb[3]-bb[1],cx=(bb[0]+bb[2])/2;
 var d=new Date(),ds=d.getFullYear()+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+('0'+d.getDate()).slice(-2),ns=String(no),nm=String(name||'').toUpperCase();
 var PF=function(w,sz){return w+' '+sz+'px JWPL, Pretendard, "Noto Sans KR", sans-serif'},BC=function(sz){return 'italic 800 '+sz+'px JWBC, Impact, sans-serif'},HW=function(sz){return '400 '+sz+'px JWDD, Pretendard, sans-serif'};
 var Y='#FFD400',NV='#14295F';
 function person(tw,th,pcx,ptop){var s=Math.min(tw/bw,th/bh),ox=pcx-cx*s,oy=ptop-bb[1]*s,pc=document.createElement('canvas');pc.width=W;pc.height=H;var pg=pc.getContext('2d');pg.imageSmoothingQuality='high';pg.drawImage(resizeHQ(imgF,img.width*s,img.height*s),ox,oy);pg.globalCompositeOperation='destination-in';pg.drawImage(m.c,ox,oy,img.width*s,img.height*s);return {pc:pc,s:s,ox:ox,oy:oy}}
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
 var bb=m.bb,bw=bb[2]-bb[0],bh=bb[3]-bb[1],cx=(bb[0]+bb[2])/2,s=Math.min(W*.95/bw,H*.86/bh);
 var ox=W*.5-cx*s,oy=H*.13-bb[1]*s;if(oy+img.height*s<H)oy=H-img.height*s;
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

async function make(src,mirror,no,name,hq){
 if(window.__covStyle=='S')return makeS(src,mirror,no,name,src,hq);
 if(window.__covStyle=='F')return makeF(src,mirror,no,name,src,hq);
 IV=(window.__covStyle=='M')?'#F4F4F4':'#F5F0E5';await fonts();var SRC=src,HQ=hq,img=grab(src,mirror),imgF=grab(src,mirror,3200),m=await getMask(img,SRC,HQ);stg('1원본',src);stg('2누끼입력(저해상도)',img);
 var W=1080,H=1440,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d'),bb=m.bb,bw=bb[2]-bb[0],bh=bb[3]-bb[1],cx=(bb[0]+bb[2])/2,s=Math.min(W*.95/bw,H*.86/bh),headTop=H*.18;
 var ox=W*.5-cx*s,oy=headTop-bb[1]*s;if(oy+img.height*s<H)oy=H-img.height*s;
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
 stg('3누끼직후',pc);if(window.__covStyle=='V'||window.__fin||window.__covStyle=='M')vFx(pc,W,H);if(window.__covStyle=='M')monoFx(pc,W,H);if(window.__covStyle=='V'||window.__fin||window.__covStyle=='M')detailFx(pc,W,H,await facePts(img,s,ox,oy));stg('4보정후',pc);
 try{var wm=localStorage.getItem('jwcov-wc');if(wm=='v'||wm=='d')wcFx(pc,W,H,wm,W*.5)}catch(e){try{console.warn('wc',e)}catch(_){}}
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

/* 얼굴 가리기: 눈 랜드마크 기준으로 막대/선글라스/모자이크를 원본 위에 먼저 얹는다 (이후 누끼·보정은 그대로) */
async function coverEyes(src,kind){
 var w0=src.naturalWidth||src.width,h0=src.naturalHeight||src.height,k=Math.min(1,3200/Math.max(w0,h0)),W=Math.round(w0*k),H=Math.round(h0*k);
 var c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,W,H);
 var L=await faceLM(c);if(!L||L.length<48)return c;
 function avg(a,b){var x=0,y=0,n=b-a+1;for(var i=a;i<=b;i++){x+=L[i].x;y+=L[i].y}return{x:x/n,y:y/n}}
 var re=avg(36,41),le=avg(42,47),ew=Math.hypot(L[39].x-L[36].x,L[39].y-L[36].y),ew2=Math.hypot(L[45].x-L[42].x,L[45].y-L[42].y),
  ang=Math.atan2(le.y-re.y,le.x-re.x),d=Math.hypot(le.x-re.x,le.y-re.y),mx=(re.x+le.x)/2,my=(re.y+le.y)/2,E=(ew+ew2)/2;
 g.save();g.translate(mx,my);g.rotate(ang);
 if(kind=='bar'){var bw=d+E*2.1,bh=E*1.5;g.fillStyle='#0a0a0a';g.beginPath();g.rect(-bw/2,-bh/2,bw,bh);g.fill()}
 else if(kind.indexOf('sun')==0){var T=+kind.slice(3)||1,cx=d/2,lw=E*1.7,lh=E*1.2;
  function G(y0,y1,a,b,c){var q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(c==null?1:.55,b);if(c)q.addColorStop(1,c);return q}
  function shine(x,w,h,al){g.fillStyle='rgba(255,255,255,'+al+')';g.beginPath();g.moveTo(x-w*.36,-h*.36);g.lineTo(x-w*.1,-h*.36);g.lineTo(x-w*.3,h*.2);g.lineTo(x-w*.44,h*.2);g.closePath();g.fill()}
  g.lineJoin='round';g.lineCap='round';
  if(T==1){ /* 웨이페어러: 굵은 블랙 프레임 */
   var fw=E*.2;function wf(x){g.beginPath();g.moveTo(x-lw*.52,-lh*.5);g.lineTo(x+lw*.52,-lh*.5);g.quadraticCurveTo(x+lw*.56,-lh*.5,x+lw*.55,-lh*.38);g.lineTo(x+lw*.44,lh*.3);g.quadraticCurveTo(x+lw*.4,lh*.56,x+lw*.1,lh*.52);g.lineTo(x-lw*.2,lh*.5);g.quadraticCurveTo(x-lw*.5,lh*.46,x-lw*.52,lh*.2);g.closePath()}
   g.fillStyle='#0b0b0b';g.fillRect(-cx+lw*.35,-lh*.5,d-lw*.7,fw*1.2);[-cx,cx].forEach(function(x){wf(x);g.lineWidth=fw*1.6;g.strokeStyle='#0b0b0b';g.stroke();g.fillStyle=G(-lh*.5,lh*.5,'#1a1c20','#050506');g.fill();shine(x,lw,lh,.18)});
   g.fillStyle='#0b0b0b';g.fillRect(-cx-lw*.62-E*1.1,-lh*.5,E*1.1,fw);g.fillRect(cx+lw*.62,-lh*.5,E*1.1,fw)}
  else if(T==2){ /* 라운드 골드 와이어 */
   var r=E*.98,gold='#C8A24A';g.lineWidth=E*.07;g.strokeStyle=gold;g.beginPath();g.moveTo(-cx+r*.8,-r*.35);g.quadraticCurveTo(0,-r*.75,cx-r*.8,-r*.35);g.stroke();
   g.beginPath();g.moveTo(-cx-r,-r*.2);g.lineTo(-cx-r-E*1.2,-r*.1);g.moveTo(cx+r,-r*.2);g.lineTo(cx+r+E*1.2,-r*.1);g.stroke();
   [-cx,cx].forEach(function(x){g.beginPath();g.arc(x,0,r,0,7);g.fillStyle=G(-r,r,'#15171a','#2a211a');g.fill();g.lineWidth=E*.08;g.strokeStyle=gold;g.stroke();g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.ellipse(x-r*.35,-r*.4,r*.28,r*.14,-.6,0,7);g.fill()})}
  else if(T==3){ /* 에비에이터 */
   var gold='#D4B05A',aw=E*1.95,ah=E*1.55;function av(x,sg){g.beginPath();g.moveTo(x-sg*aw*.5,-ah*.42);g.quadraticCurveTo(x,-ah*.6,x+sg*aw*.52,-ah*.38);g.quadraticCurveTo(x+sg*aw*.56,ah*.2,x+sg*aw*.1,ah*.52);g.quadraticCurveTo(x-sg*aw*.34,ah*.62,x-sg*aw*.5,ah*.1);g.closePath()}
   g.lineWidth=E*.08;g.strokeStyle=gold;g.beginPath();g.moveTo(-cx+aw*.45,-ah*.3);g.quadraticCurveTo(0,-ah*.62,cx-aw*.45,-ah*.3);g.moveTo(-cx+aw*.42,-ah*.12);g.quadraticCurveTo(0,-ah*.38,cx-aw*.42,-ah*.12);g.stroke();
   g.beginPath();g.moveTo(-cx-aw*.5,-ah*.38);g.lineTo(-cx-aw*.5-E*1.1,-ah*.3);g.moveTo(cx+aw*.5,-ah*.38);g.lineTo(cx+aw*.5+E*1.1,-ah*.3);g.stroke();
   [[-cx,1],[cx,-1]].forEach(function(a){av(a[0],a[1]);g.fillStyle=G(-ah*.5,ah*.6,'#2c3a34','#0c1310');g.fill();g.lineWidth=E*.09;g.strokeStyle=gold;g.stroke();g.fillStyle='rgba(255,255,255,.17)';g.beginPath();g.ellipse(a[0]-a[1]*aw*.2,-ah*.18,aw*.16,ah*.1,-.5*a[1],0,7);g.fill()})}
  else if(T==4){ /* 바이저(원피스 쉴드) */
   var bw=d+E*2.5,bh=E*1.45,r=bh*.5;function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
   var gg=g.createLinearGradient(-bw/2,0,bw/2,0);gg.addColorStop(0,'#0d1018');gg.addColorStop(.5,'#1b2336');gg.addColorStop(1,'#0a0c12');rr(-bw/2,-bh*.5,bw,bh,r*.8);g.fillStyle=gg;g.fill();g.lineWidth=E*.05;g.strokeStyle='#050608';g.stroke();
   g.save();rr(-bw/2,-bh*.5,bw,bh,r*.8);g.clip();g.fillStyle='rgba(120,160,255,.22)';g.beginPath();g.moveTo(-bw*.4,-bh*.5);g.lineTo(-bw*.18,-bh*.5);g.lineTo(-bw*.34,bh*.5);g.lineTo(-bw*.5,bh*.5);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-bw/2,-bh*.5,bw,E*.05);g.restore();
   g.fillStyle='#0a0c12';g.beginPath();g.moveTo(-E*.32,bh*.5);g.quadraticCurveTo(0,bh*.22,E*.32,bh*.5);g.closePath();g.fill()}
  else if(T==5){ /* 옐로 프레임 + 미러 렌즈 */
   var yl='#FFD400';function rl(x,sg){g.beginPath();g.moveTo(x-lw*.52,-lh*.46);g.quadraticCurveTo(x,-lh*.62,x+lw*.52,-lh*.4);g.quadraticCurveTo(x+lw*.6,lh*.1,x+lw*.28,lh*.5);g.quadraticCurveTo(x-lw*.1,lh*.62,x-lw*.46,lh*.3);g.quadraticCurveTo(x-lw*.6,-lh*.05,x-lw*.52,-lh*.46);g.closePath()}
   g.lineWidth=E*.16;g.strokeStyle=yl;g.beginPath();g.moveTo(-cx+lw*.4,-lh*.3);g.quadraticCurveTo(0,-lh*.5,cx-lw*.4,-lh*.3);g.stroke();
   g.beginPath();g.moveTo(-cx-lw*.55,-lh*.35);g.lineTo(-cx-lw*.55-E*1.1,-lh*.3);g.moveTo(cx+lw*.55,-lh*.35);g.lineTo(cx+lw*.55+E*1.1,-lh*.3);g.stroke();
   [-cx,cx].forEach(function(x){rl(x);var q=g.createLinearGradient(x-lw*.5,-lh*.5,x+lw*.5,lh*.6);q.addColorStop(0,'#16224a');q.addColorStop(.45,'#3a2a7a');q.addColorStop(.75,'#c2417a');q.addColorStop(1,'#f08a3c');g.fillStyle=q;g.fill();g.lineWidth=E*.13;g.strokeStyle=yl;g.stroke();g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(x-lw*.18,-lh*.28,lw*.2,lh*.08,-.35,0,7);g.fill()})}
  else if(T==6){ /* 캐츠아이 */
   var cw=E*1.62,ch=E*1.2,col='#1a1214';function ce(x,sg){sg=-sg;g.beginPath();g.moveTo(x-sg*cw*.5,-ch*.15);g.quadraticCurveTo(x-sg*cw*.45,-ch*.55,x+sg*cw*.05,-ch*.45);g.quadraticCurveTo(x+sg*cw*.45,-ch*.5,x+sg*cw*.66,-ch*.78);g.quadraticCurveTo(x+sg*cw*.62,ch*.2,x+sg*cw*.2,ch*.5);g.quadraticCurveTo(x-sg*cw*.3,ch*.6,x-sg*cw*.5,-ch*.15);g.closePath()}
   g.lineWidth=E*.16;g.strokeStyle=col;g.beginPath();g.moveTo(-cx+cw*.4,-ch*.3);g.quadraticCurveTo(0,-ch*.55,cx-cw*.4,-ch*.3);g.stroke();
   g.beginPath();g.moveTo(-cx-cw*.62,-ch*.6);g.lineTo(-cx-cw*.62-E*1,-ch*.5);g.moveTo(cx+cw*.62,-ch*.6);g.lineTo(cx+cw*.62+E*1,-ch*.5);g.stroke();
   [[-cx,1],[cx,-1]].forEach(function(a){ce(a[0],a[1]);g.fillStyle=G(-ch*.7,ch*.6,'#241a1e','#08060a');g.fill();g.lineWidth=E*.15;g.strokeStyle='#7a2a3a';g.stroke();g.lineWidth=E*.05;g.strokeStyle='#1a1214';g.stroke();g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.ellipse(a[0]-a[1]*cw*.12,-ch*.18,cw*.14,ch*.08,-.4*a[1],0,7);g.fill()})}
  else if(T==7){ /* 브로우라인 (골드 + 블랙) */
   var bw=E*1.9,bh=E*1.2,gold='#C9A24B';function bl(x){g.beginPath();g.moveTo(x-bw*.5,-bh*.5);g.lineTo(x+bw*.5,-bh*.5);g.lineTo(x+bw*.5,bh*.12);g.quadraticCurveTo(x+bw*.45,bh*.55,x,bh*.55);g.quadraticCurveTo(x-bw*.45,bh*.55,x-bw*.5,bh*.12);g.closePath()}
   g.lineWidth=E*.07;g.strokeStyle=gold;g.beginPath();g.moveTo(-cx+bw*.4,-bh*.1);g.quadraticCurveTo(0,-bh*.4,cx-bw*.4,-bh*.1);g.stroke();
   [-cx,cx].forEach(function(x){bl(x);g.fillStyle=G(-bh*.5,bh*.55,'#16181c','#07080a');g.fill();g.lineWidth=E*.07;g.strokeStyle=gold;g.stroke();g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.ellipse(x-bw*.2,-bh*.1,bw*.14,bh*.08,-.5,0,7);g.fill();
    g.fillStyle='#0b0b0d';g.beginPath();g.moveTo(x-bw*.56,-bh*.62);g.lineTo(x+bw*.56,-bh*.62);g.lineTo(x+bw*.52,-bh*.16);g.lineTo(x-bw*.52,-bh*.16);g.closePath();g.fill()});
   g.fillStyle='#0b0b0d';g.fillRect(-cx+bw*.5,-bh*.62,d-bw,bh*.2);g.lineWidth=E*.08;g.strokeStyle='#0b0b0d';g.beginPath();g.moveTo(-cx-bw*.55,-bh*.45);g.lineTo(-cx-bw*.55-E*1.1,-bh*.4);g.moveTo(cx+bw*.55,-bh*.45);g.lineTo(cx+bw*.55+E*1.1,-bh*.4);g.stroke()}
  else if(T==8){ /* 오버사이즈 라운드 크림 아세테이트 */
   var r=E*1.08,cream='#F1E8D2';g.lineWidth=E*.2;g.strokeStyle=cream;g.beginPath();g.moveTo(-cx+r*.9,-r*.2);g.quadraticCurveTo(0,-r*.6,cx-r*.9,-r*.2);g.stroke();
   g.lineWidth=E*.14;g.beginPath();g.moveTo(-cx-r,-r*.1);g.lineTo(-cx-r-E*1.1,-r*.05);g.moveTo(cx+r,-r*.1);g.lineTo(cx+r+E*1.1,-r*.05);g.stroke();
   [-cx,cx].forEach(function(x){g.beginPath();g.arc(x,0,r,0,7);g.fillStyle=G(-r,r,'#2b231d','#0d0a08');g.fill();g.lineWidth=E*.2;g.strokeStyle=cream;g.stroke();g.lineWidth=E*.02;g.strokeStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(x,0,r+E*.1,0,7);g.stroke();g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.ellipse(x-r*.35,-r*.4,r*.3,r*.13,-.6,0,7);g.fill()})}
  else if(T==9){ /* 헥사곤 골드 + 그라데이션 렌즈 */
   var r=E*1.0,gold='#D8B65E';function hx(x){g.beginPath();for(var i=0;i<6;i++){var an=i/6*6.2832+.5236;g.lineTo(x+Math.cos(an)*r*1.04,Math.sin(an)*r*.95)}g.closePath()}
   g.lineWidth=E*.07;g.strokeStyle=gold;g.beginPath();g.moveTo(-cx+r*.85,-r*.25);g.quadraticCurveTo(0,-r*.6,cx-r*.85,-r*.25);g.stroke();
   g.beginPath();g.moveTo(-cx-r*.95,-r*.4);g.lineTo(-cx-r-E*1.1,-r*.4);g.moveTo(cx+r*.95,-r*.4);g.lineTo(cx+r+E*1.1,-r*.4);g.stroke();
   [-cx,cx].forEach(function(x){hx(x);g.fillStyle=G(-r,r,'#1c1f2a','#4a3524');g.fill();g.lineWidth=E*.08;g.strokeStyle=gold;g.stroke();g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(x-r*.5,-r*.5);g.lineTo(x-r*.2,-r*.62);g.lineTo(x-r*.5,-r*.1);g.closePath();g.fill()})}
  else { /* 무테 + 블루 그라데이션 */
   var rw=E*1.8,rh=E*1.25;function rr(x){var w=rw,h=rh,r=h*.42,x0=x-w/2,y0=-h*.5;g.beginPath();g.moveTo(x0+r,y0);g.arcTo(x0+w,y0,x0+w,y0+h,r);g.arcTo(x0+w,y0+h,x0,y0+h,r);g.arcTo(x0,y0+h,x0,y0,r*1.1);g.arcTo(x0,y0,x0+w,y0,r);g.closePath()}
   g.lineWidth=E*.05;g.strokeStyle='#c9ced8';g.beginPath();g.moveTo(-cx+rw*.5,-rh*.3);g.lineTo(cx-rw*.5,-rh*.3);g.stroke();g.beginPath();g.moveTo(-cx-rw*.5,-rh*.3);g.lineTo(-cx-rw*.5-E*1.1,-rh*.25);g.moveTo(cx+rw*.5,-rh*.3);g.lineTo(cx+rw*.5+E*1.1,-rh*.25);g.stroke();
   [-cx,cx].forEach(function(x){rr(x);g.fillStyle=G(-rh*.5,rh*.5,'#10172e','#3a3a68');g.fill();g.lineWidth=E*.03;g.strokeStyle='rgba(220,225,240,.7)';g.stroke();g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(x-rw*.34,-rh*.4);g.lineTo(x-rw*.1,-rh*.4);g.lineTo(x-rw*.3,rh*.3);g.lineTo(x-rw*.44,rh*.3);g.closePath();g.fill()})}
 }
 else if(kind.indexOf('px')==0){var T=+kind.slice(2)||1,u=(d+E*2.3)/26,cols=26,rows=T==5?9:7;
  var body={1:'#050505',2:'#050505',3:'#F3F0E6',4:'#07050d',5:'#050505'}[T],hl={1:'#fff',2:'#FFD400',3:'#0a0a0a',4:'#33F2FF',5:'#fff'}[T],hl2={4:'#FF3DB8'}[T];
  var x0=-cols*u/2,y0=-rows*u*.45;
  function px(pc_,pr_,col){g.fillStyle=col;g.fillRect(Math.round(x0+pc_*u),Math.round(y0+pr_*u),Math.ceil(u)+1,Math.ceil(u)+1)}
  var Ls=[];for(var r=0;r<rows;r++){var a,b;if(T==5){a=r<2?0:Math.min(r-1,4);b=r<3?10:Math.max(10-(r-2)*(r>4?1:0)-Math.max(0,r-5)*0,10);if(r>=3)b=10-(r-3)*.5|0;if(r>=2)a=Math.min(r-1,5)}else{a=r;b=r<2?10:10-Math.max(0,r-1)*.8|0}Ls.push([a,b])}
  for(var r=0;r<rows;r++){var a=Ls[r][0],b=Ls[r][1];
   for(var cc=a;cc<=b;cc++){px(cc,r,body);px(cols-1-cc,r,body)}
   if(r<2)for(var c2=b;c2<cols-b;c2++)px(c2,r,body)}
  var H=T==5?[[2,3],[2,5],[3,4],[3,6],[4,5],[4,3],[5,4],[3,2]]:[[2,3],[2,5],[3,4],[3,6],[4,5]];
  H.forEach(function(q,i){var col=(T==4&&i%2)?hl2:hl;px(q[1],q[0],col);px(cols-1-q[1],q[0],col)});}
 g.restore();
 if(kind=='mosaic'){var bw2=d+E*2.1,bh2=E*1.9,cell=Math.max(8,Math.round(E*.55)),px=Math.round(bw2/cell)+2,py=Math.round(bh2/cell)+2,sw=px*cell,sh=py*cell;
  var t=document.createElement('canvas');t.width=px;t.height=py;var tg=t.getContext('2d');tg.imageSmoothingEnabled=true;
  g.save();g.translate(mx,my);g.rotate(ang);var m=g.getTransform();g.restore();
  /* 회전 없이 정사각 격자로: 눈 중심 기준 축 정렬 영역 */
  var x0=Math.round(mx-sw/2),y0=Math.round(my-sh/2);tg.drawImage(c,x0,y0,sw,sh,0,0,px,py);g.imageSmoothingEnabled=false;g.drawImage(t,0,0,px,py,x0,y0,sw,sh);g.imageSmoothingEnabled=true}
 return c}
window.JWcover=function(src,mirror,no,name,o){o=o||{};var run=function(){return Promise.resolve(o.cover?coverEyes(src,o.cover):src).then(function(S2){src=S2;return run2()})},run2=function(){applyStyle(o.style||(function(){try{return localStorage.getItem('jwcov-style')}catch(e){}})()||'blue');return make(src,mirror,no,name,o.hq==null?hqOn():o.hq)};var r=q.then(run,run);q=r.catch(function(){});return r};
window.JWcoverHQReady=function(src){var e=maskCache.get(src);return !!(e&&e.done)};
window.JWcoverStyles=['blue','mono','swiss','circle','sports'];
window.JWcoverWarm=function(){fonts().catch(function(){});getSeg().catch(function(){});
 /* 고품질 누끼가 켜져 있으면 카메라 화면을 보는 동안 모델을 미리 받고 한 번 돌려 둠 */
 if(hqOn()){var t=document.createElement('canvas');t.width=t.height=96;var tg=t.getContext('2d');tg.fillStyle='#888';tg.fillRect(0,0,96,96);segHQ(t).catch(function(){})}};
})();
