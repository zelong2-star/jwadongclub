class WinterRally extends HTMLElement {
 connectedCallback(){
 this.style.cssText='position:fixed;right:calc(16px + env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));width:var(--winter-width,clamp(110px,18vw,360px));max-width:90vw;pointer-events:none;z-index:var(--winter-layer,2)'
 this.setAttribute('aria-hidden','true')
 const c=document.createElement('canvas'),g=c.getContext('2d'),im=new Image()
 c.width=1000;c.height=600;c.style='display:block;width:100%'
 this.replaceChildren(c)
 const part=(n,x,y,s=1,a=0,u=209,v=209)=>{
 g.save();g.translate(x,y);g.rotate(a);g.scale(s,s)
 g.drawImage(im,n%3*418,Math.floor(n/3)*418,418,418,-u,-v,418,418);g.restore()}
 const glow=(x,y,r,color)=>{let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,color);f.addColorStop(1,'transparent');g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)}
 const draw=t=>{
 g.clearRect(0,0,1000,600)
 if(1){if(!this._sh){const c=document.createElement('canvas');c.width=1000;c.height=600;const x=c.getContext('2d');x.filter='blur(14px)';x.fillStyle='rgba(0,0,0,.42)';x.beginPath();x.ellipse(500,505,470,70,0,0,7);x.fill();this._sh=c}g.drawImage(this._sh,0,0)}
 if(1){if(!this._gc){const mk=()=>{const c=document.createElement('canvas');c.width=1000;c.height=600;return c},c1=mk(),c2=mk(),a=c1.getContext('2d'),m=c2.getContext('2d'),E={b:12,s:.985,a:1}
 const dr=(x,s)=>{x.save();x.translate(500,399);x.scale(s*2.29,s*2.29);x.drawImage(im,8%3*418,Math.floor(8/3)*418,418,418,-209,-209,418,418);x.restore()}
 dr(a,1);m.filter='blur('+E.b+'px)';dr(m,E.s);m.filter='none';a.globalCompositeOperation='destination-in';a.drawImage(c2,0,0);this._gc=c1}
 g.save();g.globalAlpha=1;g.drawImage(this._gc,0,0);g.restore()}else part(8,500,399,2.29)
 part(7,601,317,.85);part(5,435,475,.53,.045*Math.sin(t*2.4),209,380)
 for(let i=0;i<9;i++){let y=185+i*26;glow(601+Math.sin(i*4)*(y-140)*.34,y,14+7*Math.sin(t*3+i),'#ffdf84')}
 const V={sh:1},K=.5,SX=30,SY=-45,AB=[170,500],AG=[800,520],kid=(a,f,s)=>{if(V.sh){g.save();g.fillStyle='rgba(30,60,110,.30)';g.beginPath();g.ellipse(a[0]+(s>0?SX:-SX)+(s>0?-10:10),a[1]+SY+14,95*K*.9,18*K*.9+4,0,0,7);g.fill();g.restore()}g.save();g.translate(a[0]+(s>0?SX:-SX),a[1]+SY);g.scale(K,K);g.translate(-a[0],-a[1]);f();g.restore()},tp=(a,x,y,s)=>[a[0]+(s>0?SX:-SX)+K*(x-a[0]),a[1]+SY+K*(y-a[1])],B=tp(AB,346,189,1),G=tp(AG,628,212,-1),AR=360
 const hit=p=>{let d=((p+1)%2)-1;return .5+.5*Math.cos(Math.min(1,Math.abs(d)*3.4)*Math.PI)}
 const b=hit(t),h=hit(t+1),Y=330-45*b,H=320+8*h
 kid(AB,()=>part(0,164,Y,.9,0,194,183),1);kid(AG,()=>part(1,796,H,.86,0,146,193),-1)
 part(6,510,430,.77)
 kid(AB,()=>part(3,164,Y,.625,-1.07+1.43*b,71,350),1)
 kid(AG,()=>part(4,796,H,.62,0.58-0.84*h,330,351),-1)
 let p=t%1,right=Math.floor(t)%2===0
 let dx=G[0]-B[0],dy=G[1]-B[1],x=right?B[0]+dx*p:G[0]-dx*p,y=(right?B[1]+dy*p:G[1]-dy*p)-AR*p*(1-p)
 part(2,x,y,.15,Math.atan2((right?dy:-dy)+AR*(2*p-1),right?dx:-dx),318,215)
 for(let i=0;i<22;i++){let x=65+i*137%877+10*Math.sin(t+i),y=(i*73+t*(26+i%5*7))%520;g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(x,y,1+i%3,0,7);g.fill()}
 }
 let last=-100,start=performance.now()
 const mq=matchMedia('(prefers-reduced-motion: reduce)')
 const tick=now=>{if(!this.isConnected)return
 if(now-last>=32){draw(mq.matches ? .45:(now-start)/1240);last=now}
 if(!mq.matches)this.id=requestAnimationFrame(tick)}
 this.restart=()=>{cancelAnimationFrame(this.id);last=-100;tick(performance.now())}
 this.mq=mq;im.onload=()=>{if(this.isConnected){mq.addEventListener('change',this.restart);this.restart()}}
 im.src=this.getAttribute('src')||'parts.webp'
 }
 disconnectedCallback(){cancelAnimationFrame(this.id);this.mq.removeEventListener('change',this.restart)}
}
customElements.define('winter-rally',WinterRally)
