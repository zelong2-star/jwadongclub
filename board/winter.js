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
 part(8,500,399,2.29)
 part(7,601,317,.85);part(5,435,384,.53)
 for(let i=0;i<9;i++){let y=185+i*26;glow(601+Math.sin(i*4)*(y-140)*.34,y,14+7*Math.sin(t*3+i),'#ffdf84')}
 const hit=p=>{let d=((p+1)%2)-1;return .5+.5*Math.cos(Math.min(1,Math.abs(d)*3.4)*Math.PI)}
 const b=hit(t),h=hit(t+1),Y=330-45*b,H=320+8*h
 part(0,164,Y,.9,0,194,183);part(1,796,H,.86,0,146,193)
 part(6,510,430,.77)
 part(3,164,Y,.625,-1.07+1.43*b,71,350)
 part(4,796,H,.62,1.04-1.30*h,330,351)
 let p=t%1,right=Math.floor(t)%2===0
 let x=right?346+282*p:628-282*p,y=(right?189+23*p:212-23*p)-530*p*(1-p)
 part(2,x,y,.195,Math.atan2((right?23:-23)+530*(2*p-1),right?282:-282),318,215)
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
