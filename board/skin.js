/* 좌동클럽 피부 보정 (서버·유료 API 없이 브라우저에서만 동작)
   window.JWskin(canvas, pts68, preset) -> 보정된 새 캔버스 (얼굴 영역만 처리)
   방식: 얼굴 점 68개 + 피부색 판별로 피부 마스크 → 주파수 분리(가이디드 필터) → 주름·모공 완화
        → 닷지&번(다크서클·그늘·번들거림) → 붉은기·톤 균일화 → 눈/눈썹/입술 선택적 샤프닝 */
(function(){
var PR={
 natural:  {mid:.50,hi:.92,spot:.35,dd:.30,shine:.30,red:.35,tone:.30,sharp:.20},
 beauty:   {mid:.78,hi:.78,spot:.65,dd:.55,shine:.50,red:.55,tone:.50,sharp:.24},
 celebrity:{mid:.93,hi:.62,spot:.90,dd:.80,shine:.70,red:.75,tone:.70,sharp:.30}
};
function box(src,dst,w,h,r,tmp){var x,y,a,b,o,pre=new Float64Array(Math.max(w,h)+1);
 for(y=0;y<h;y++){o=y*w;pre[0]=0;for(x=0;x<w;x++)pre[x+1]=pre[x]+src[o+x];for(x=0;x<w;x++){a=x-r<0?0:x-r;b=x+r>w-1?w-1:x+r;tmp[o+x]=(pre[b+1]-pre[a])/(b-a+1)}}
 for(x=0;x<w;x++){pre[0]=0;for(y=0;y<h;y++)pre[y+1]=pre[y]+tmp[y*w+x];for(y=0;y<h;y++){a=y-r<0?0:y-r;b=y+r>h-1?h-1:y+r;dst[y*w+x]=(pre[b+1]-pre[a])/(b-a+1)}}}
/* 가이디드 필터: I=안내(밝기), p=대상 */
function gf(I,p,w,h,r,eps){var N=w*h,i,t=new Float32Array(N),mI=new Float32Array(N),mP=new Float32Array(N),cIp=new Float32Array(N),vI=new Float32Array(N),tmp=new Float32Array(N);
 box(I,mI,w,h,r,t);box(p,mP,w,h,r,t);
 for(i=0;i<N;i++)tmp[i]=I[i]*p[i];box(tmp,cIp,w,h,r,t);
 for(i=0;i<N;i++)tmp[i]=I[i]*I[i];box(tmp,vI,w,h,r,t);
 var A=new Float32Array(N),B=new Float32Array(N);
 for(i=0;i<N;i++){var a=(cIp[i]-mI[i]*mP[i])/(vI[i]-mI[i]*mI[i]+eps);A[i]=a;B[i]=mP[i]-a*mI[i]}
 var mA=mI,mB=mP;box(A,mA,w,h,r,t);box(B,mB,w,h,r,t);
 var out=new Float32Array(N);for(i=0;i<N;i++)out[i]=mA[i]*I[i]+mB[i];return out}
function down(a,w,h,f){var nw=Math.ceil(w/f),nh=Math.ceil(h/f),o=new Float32Array(nw*nh),x,y,i,j;for(y=0;y<nh;y++)for(x=0;x<nw;x++){var s=0,n=0;for(j=0;j<f;j++){var yy=y*f+j;if(yy>=h)break;for(i=0;i<f;i++){var xx=x*f+i;if(xx>=w)break;s+=a[yy*w+xx];n++}}o[y*nw+x]=s/n}return o}
function up(a,nw,nh,w,h,f){var o=new Float32Array(w*h),x,y;for(y=0;y<h;y++){var fy=(y+.5)/f-.5,y0=Math.floor(fy),ty=fy-y0,ya=y0<0?0:y0>nh-1?nh-1:y0,yb=y0+1>nh-1?nh-1:y0+1;for(x=0;x<w;x++){var fx=(x+.5)/f-.5,x0=Math.floor(fx),tx=fx-x0,xa=x0<0?0:x0>nw-1?nw-1:x0,xb=x0+1>nw-1?nw-1:x0+1;o[y*w+x]=(a[ya*nw+xa]*(1-tx)+a[ya*nw+xb]*tx)*(1-ty)+(a[yb*nw+xa]*(1-tx)+a[yb*nw+xb]*tx)*ty}}return o}
function gfs(I,p,w,h,r,eps,f){if(f<=1)return gf(I,p,w,h,r,eps);var nw=Math.ceil(w/f),nh=Math.ceil(h/f),I2=down(I,w,h,f),p2=I===p?I2:down(p,w,h,f);return up(gf(I2,p2,nw,nh,Math.max(1,Math.round(r/f)),eps),nw,nh,w,h,f)}
function sstep(a,b,x){var t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
function cl(x,a,b){return x<a?a:x>b?b:x}
function med(arr,lo,hi){var H=new Uint32Array(hi-lo+1),n=0,i;for(i=0;i<arr.length;i++){var v=Math.round(arr[i])-lo;if(v>=0&&v<H.length){H[v]++;n++}}var c=0;for(i=0;i<H.length;i++){c+=H[i];if(c>=n/2)return i+lo}return (lo+hi)/2}

 function prep(src,pts){
 if(!pts||pts.length<68)return null;
 var W=src.width,H=src.height,px=pts,fw=Math.hypot(px[16].x-px[0].x,px[16].y-px[0].y);if(fw<60)return null;
 var browY=0,i,j;for(i=17;i<27;i++)browY+=px[i].y;browY/=10;var fh=Math.max(10,px[8].y-browY),ext=fh*.55;
 /* 처리 영역(잘라내기) */
 var x0=Math.max(0,Math.floor(px[0].x-fw*.18)),x1=Math.min(W,Math.ceil(px[16].x+fw*.18)),y0=Math.max(0,Math.floor(browY-ext-fh*.1)),y1=Math.min(H,Math.ceil(px[8].y+fh*.25));
 var w=x1-x0,h=y1-y0,N=w*h;if(w<40||h<40)return null;
 var cc=document.createElement('canvas');cc.width=w;cc.height=h;var cg=cc.getContext('2d',{willReadFrequently:true});cg.drawImage(src,x0,y0,w,h,0,0,w,h);
 var im=cg.getImageData(0,0,w,h),d=im.data;
 var Y=new Float32Array(N),Cb=new Float32Array(N),Cr=new Float32Array(N);
 for(i=0;i<N;i++){var r=d[i*4],g=d[i*4+1],b=d[i*4+2];Y[i]=.299*r+.587*g+.114*b;Cb[i]=128-.168736*r-.331264*g+.5*b;Cr[i]=128+.5*r-.418688*g-.081312*b}
 var L=function(k){return{x:px[k].x-x0,y:px[k].y-y0}};
 /* 1) 마스크: 얼굴 윤곽 + 이마 − (눈·눈썹·입술·콧구멍) */
 var mc=document.createElement('canvas');mc.width=w;mc.height=h;var mg=mc.getContext('2d');mg.fillStyle='#000';mg.fillRect(0,0,w,h);
 mg.fillStyle='#fff';mg.beginPath();var p0=L(0);mg.moveTo(p0.x,p0.y);for(i=1;i<=16;i++){var q=L(i);mg.lineTo(q.x,q.y)}
 for(i=26;i>=17;i--){var q2=L(i);mg.lineTo(q2.x,q2.y-ext*(.55+.45*Math.sin((i-17)/9*Math.PI)))}mg.closePath();mg.fill();
 mg.fillStyle='#000';mg.strokeStyle='#000';mg.lineJoin='round';
 function poly(a,bb,s){var cx=0,cy=0,n=bb-a+1;for(var k=a;k<=bb;k++){cx+=px[k].x-x0;cy+=px[k].y-y0}cx/=n;cy/=n;mg.beginPath();for(var k2=a;k2<=bb;k2++){var X=px[k2].x-x0,Yy=px[k2].y-y0;X=cx+(X-cx)*s[0];Yy=cy+(Yy-cy)*s[1];if(k2==a)mg.moveTo(X,Yy);else mg.lineTo(X,Yy)}mg.closePath();mg.fill()}
 poly(36,41,[1.55,2.0]);poly(42,47,[1.55,2.0]);poly(48,59,[1.18,1.35]);
 mg.lineWidth=Math.max(3,fw*.075);mg.lineCap='round';
 [[17,21],[22,26]].forEach(function(r2){mg.beginPath();for(var k=r2[0];k<=r2[1];k++){var X=px[k].x-x0,Yy=px[k].y-y0;if(k==r2[0])mg.moveTo(X,Yy);else mg.lineTo(X,Yy)}mg.stroke()});
 var nx=0,ny=0;for(i=31;i<=35;i++){nx+=px[i].x-x0;ny+=px[i].y-y0}nx/=5;ny/=5;var nw=Math.hypot(px[35].x-px[31].x,px[35].y-px[31].y);mg.beginPath();mg.ellipse(nx,ny+nw*.05,nw*.62,nw*.3,0,0,7);mg.fill();
 var md=mg.getImageData(0,0,w,h).data,M=new Float32Array(N);for(i=0;i<N;i++)M[i]=md[i*4]/255;
 /* 2) 피부색 판별(사람마다 다른 피부색 기준) */
 var sb=[],sr=[];for(i=0;i<N;i+=7)if(M[i]>.98){sb.push(Cb[i]);sr.push(Cr[i])}
 if(sb.length<200)return null;var mb=med(sb,60,150),mr=med(sr,110,190);
 var G=new Float32Array(N);for(i=0;i<N;i++){var db=(Cb[i]-mb)/11,dr=(Cr[i]-mr)/13,dd=Math.sqrt(db*db+dr*dr),gate=1-sstep(1.0,1.9,dd),yy=sstep(40,62,Y[i])*(1-sstep(243,253,Y[i]));M[i]=M[i]*gate*yy}
 /* 가장자리 부드럽게 */
 var t0=new Float32Array(N),M2=new Float32Array(N),fr=Math.max(1,Math.round(fw*.010));box(M,M2,w,h,fr,t0);box(M2,M,w,h,fr,t0);
 /* 3) 주파수 분리 */
 var r1=Math.max(1,Math.round(fw*.0055)),r2=Math.max(2,Math.round(fw*.018)),r3=Math.max(3,Math.round(fw*.055));
 var Y1=gf(Y,Y,w,h,r1,14*14),Y2=gfs(Y,Y,w,h,r2,20*20,2),Y3=gfs(Y,Y,w,h,r3,28*28,4);
 /* 번들거림·그늘·잡티 */
 var cheekY=0,cn=0;[3,4,12,13].forEach(function(k){var X=Math.round(px[k].x-x0),Yy=Math.round(px[k].y-y0);if(X>=0&&X<w&&Yy>=0&&Yy<h){cheekY+=Y3[Yy*w+X];cn++}});cheekY=cn?cheekY/cn:128;
 /* 눈 밑 영역 */
 var ez=new Float32Array(N);[[36,39,41],[42,45,47]].forEach(function(e){var a=L(e[0]),b=L(e[1]),ew=Math.hypot(b.x-a.x,b.y-a.y),cx=(a.x+b.x)/2,cy=0;for(var k=36;k<=47;k++){}
  var lo=e[0]==36?[40,41]:[46,47];cy=(px[lo[0]].y+px[lo[1]].y)/2-y0+ew*.28;var sx=ew*.62,sy=ew*.26;
  var ya=Math.max(0,Math.floor(cy-sy*3)),yb=Math.min(h-1,Math.ceil(cy+sy*3)),xa=Math.max(0,Math.floor(cx-sx*3)),xb=Math.min(w-1,Math.ceil(cx+sx*3));
  for(var yy=ya;yy<=yb;yy++)for(var xx=xa;xx<=xb;xx++){var v=Math.exp(-(((xx-cx)/sx)*((xx-cx)/sx)+((yy-cy)/sy)*((yy-cy)/sy))/2);if(v>ez[yy*w+xx])ez[yy*w+xx]=v}});
 var Cs=gfs(Y,Cr,w,h,r2,18*18,2),Cl=gfs(Y,Cr,w,h,r3,30*30,4),Bs=gfs(Y,Cb,w,h,r2,18*18,2),Bl=gfs(Y,Cb,w,h,r3,30*30,4);
 return{src:src,W:W,H:H,x0:x0,y0:y0,w:w,h:h,N:N,fw:fw,Y:Y,Cb:Cb,Cr:Cr,M:M,Y1:Y1,Y2:Y2,Y3:Y3,ez:ez,cheekY:cheekY,mr:mr,Cs:Cs,Cl:Cl,Bs:Bs,Bl:Bl,cc:cc,cg:cg,im:im,d:d,t0:t0,k:pts[0].x+','+pts[8].y}}
 function apply(A,preset){var P=PR[preset]||PR.beauty,src=A.src,W=A.W,H=A.H,x0=A.x0,y0=A.y0,w=A.w,h=A.h,N=A.N,fw=A.fw,Y=A.Y,Cb=A.Cb,Cr=A.Cr,M=A.M,Y1=A.Y1,Y2=A.Y2,Y3=A.Y3,ez=A.ez,cheekY=A.cheekY,mr=A.mr,Cs=A.Cs,Cl=A.Cl,Bs=A.Bs,Bl=A.Bl,cc=A.cc,cg=A.cg,im=A.im,d=A.d,t0=A.t0,i;
 var Yr=new Float32Array(N);
 for(i=0;i<N;i++){var y=Y[i],fine=y-Y1[i],midb=Y1[i]-Y2[i],dev=Y2[i]-Y3[i],v=Y2[i]+midb*(1-P.mid)+fine*P.hi;
  /* 잡티(작고 어두운 점) */
  if(midb<-3)v+=P.spot*cl(-midb-3,0,18)*.7;
  /* 주름 그늘·다크서클: 큰 구조는 두고 작은 어두운 골만 들어올림 */
  if(dev<0)v+=P.dd*cl(-dev,0,24)*.85;else if(dev>5)v-=P.shine*cl(dev-5,0,26)*.8;
  /* 눈 밑 다크서클 */
  if(ez[i]>0.02){var lift=cl(cheekY-Y3[i],0,34);v+=P.dd*.85*ez[i]*lift*.75}
  Yr[i]=v}
 var Cr2=new Float32Array(N),Cb2=new Float32Array(N);
 for(i=0;i<N;i++){var cr=Cr[i]+(Cs[i]-Cr[i])*(.55+.4*P.tone);cr=cr+(Cl[i]-cr)*P.tone*.8;var ex=cr-(mr+3);if(ex>0)cr-=P.red*ex*.8;Cr2[i]=cr;
  var cb=Cb[i]+(Bs[i]-Cb[i])*(.5+.4*P.tone);cb=cb+(Bl[i]-cb)*P.tone*.6;Cb2[i]=cb}
 /* 4) 합성 + 선택적 샤프닝 */
 var Yb=new Float32Array(N),Ysrc=new Float32Array(N);
 for(i=0;i<N;i++){var m=M[i];Ysrc[i]=Y[i]+(Yr[i]-Y[i])*m}
 box(Ysrc,Yb,w,h,Math.max(1,Math.round(fw*.004)),t0);
 for(i=0;i<N;i++){var m=M[i],yv=Ysrc[i],sh=P.sharp*(.45+.9*(1-m));yv+=(yv-Yb[i])*sh;
  var cr=Cr[i]+(Cr2[i]-Cr[i])*m,cb=Cb[i]+(Cb2[i]-Cb[i])*m;
  var R=yv+1.402*(cr-128),Gc=yv-.344136*(cb-128)-.714136*(cr-128),B=yv+1.772*(cb-128);
  d[i*4]=R<0?0:R>255?255:R;d[i*4+1]=Gc<0?0:Gc>255?255:Gc;d[i*4+2]=B<0?0:B>255?255:B}
 cg.putImageData(im,0,0);
 var out=document.createElement('canvas');out.width=W;out.height=H;var og=out.getContext('2d');og.drawImage(src,0,0);og.drawImage(cc,x0,y0);
 out.__skinMask=M;return out}
 var CACHE=new WeakMap();
window.JWskin=function(src,pts,preset){var A=CACHE.get(src);if(!A||(pts&&A.k!==pts[0].x+','+pts[8].y)){A=prep(src,pts);if(A)CACHE.set(src,A)}return A?apply(A,preset):src};
window.JWskinPresets=['natural','beauty','celebrity'];
})();
