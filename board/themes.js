/* 시간대 자동 · 계절 테마 (실험실) — 화면 위에 색 안개와 입자를 얹어요. 켜진 기기에서만 불러와요. */
(function(){if(window.JWth)return;
var K='jwth',S={tm:0,se:'off'};try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){}
function sv(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
var rd=matchMedia('(prefers-reduced-motion:reduce)').matches;
var TM=[{h:[6,11],nm:'아침',c:'linear-gradient(rgba(190,225,255,.16),rgba(255,235,190,.14))',bl:'multiply'},
 {h:[11,17],nm:'낮',c:'',bl:''},
 {h:[17,21],nm:'모임 시간',c:'linear-gradient(rgba(255,170,60,.10),rgba(255,140,40,.20))',bl:'multiply'},
 {h:[21,30],nm:'밤',c:'linear-gradient(rgba(15,25,80,.26),rgba(10,15,60,.34))',bl:'multiply'}];
var SE={seol:{nm:'설날',c:'rgba(190,25,45,.09)',n:10,d:[6,10],sh:'<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#f5c542"/><circle cx="8" cy="8" r="3" fill="#b3202f"/></svg>'},
 sak:{nm:'벚꽃',c:'rgba(245,150,185,.10)',n:18,d:[6,12],sh:'<svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 1C9 4 12 5 13 7C10 8 9 10 7 13C5 10 4 8 1 7C2 5 5 4 7 1Z" fill="#f7a8c4"/></svg>'},
 sum:{nm:'한여름',c:'rgba(60,190,230,.09)',n:14,d:[2.5,5],sh:'<svg width="8" height="12" viewBox="0 0 8 12"><path d="M4 0C6 4 8 6 8 8A4 4 0 0 1 0 8C0 6 2 4 4 0Z" fill="#6fd0ee" opacity=".8"/></svg>'},
 fall:{nm:'단풍',c:'rgba(230,110,30,.10)',n:16,d:[6,11],sh:'<svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 1L10 5L15 5L11 8L13 13L8 10L3 13L5 8L1 5L6 5Z" fill="#d9531e"/></svg>'}};
function autoSe(){var m=new Date().getMonth()+1;return m<=2?'seol':m==4?'sak':(m==7||m==8)?'sum':(m==10||m==11)?'fall':''}
var tEl,sEl,pEl,cur='';
function mk(id,z,css){var e=document.getElementById(id);if(!e){e=document.createElement('div');e.id=id;e.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:'+z+';'+css;document.body.appendChild(e)}return e}
function slot(){var h=new Date().getHours()+new Date().getMinutes()/60;for(var i=0;i<TM.length;i++){var t=TM[i];if(h>=t.h[0]&&h<t.h[1])return t}return TM[3]}
function seKey(){return S.se==='auto'?autoSe():(SE[S.se]?S.se:'')}
function apply(){
 var t=S.tm?slot():null;
 if(t&&t.c){tEl=mk('jwth-t',57,'transition:background 1.5s');tEl.style.background=t.c;tEl.style.mixBlendMode=t.bl;tEl.style.display=''}else if(tEl||document.getElementById('jwth-t')){mk('jwth-t',57,'').style.display='none'}
 var k=seKey(),o=SE[k];
 if(o){sEl=mk('jwth-s',57,'');sEl.style.background=o.c;sEl.style.display='';pEl=mk('jwth-p',58,'overflow:hidden');pEl.style.display='';if(cur!==k){cur=k;pEl.innerHTML='';if(!rd)for(var i=0;i<o.n;i++){var s=document.createElement('span');s.style.cssText='position:absolute;top:-24px;left:'+Math.random()*100+'%;animation:jwthf '+(o.d[0]+Math.random()*(o.d[1]-o.d[0]))+'s linear '+(-Math.random()*10)+'s infinite;--dx:'+(Math.random()*80-20)+'px;--r:'+(Math.random()*360)+'deg';s.innerHTML=o.sh;pEl.appendChild(s)}}}
 else{cur='';['jwth-s','jwth-p'].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display='none'})}
 if(!document.getElementById('jwth-css')){var st=document.createElement('style');st.id='jwth-css';st.textContent='@keyframes jwthf{to{transform:translate(var(--dx),'+(innerHeight+60)+'px) rotate(var(--r))}}';document.head.appendChild(st)}
}
function row(after){if(!after||document.getElementById('throw'))return;var r=document.createElement('div');r.className='sr';r.id='throw';r.style.flexWrap='wrap';
 function dw(){var t=slot(),k=autoSe();r.innerHTML='<span class="tn">시간대 · 계절 테마 (테스트)<small class="mu">화면에 색과 분위기를 얹어요 · 켜면 이 기기 화면에만 보여요</small></span><span class="fl"><button class="b sm'+(S.tm?' g':' o')+'" id="thtm">시간대 자동 '+(S.tm?'끄기':'켜기')+'</button></span>'
  +(S.tm?'<small class="mu" style="flex-basis:100%;margin-top:4px">지금은 「'+t.nm+'」 분위기예요</small>':'')
  +'<span class="fl" style="flex-basis:100%;flex-wrap:wrap;gap:6px;margin-top:8px"><span class="mu" style="align-self:center">계절</span>'+[['off','끄기'],['auto','자동'],['seol','설날'],['sak','벚꽃'],['sum','한여름'],['fall','단풍']].map(function(a){return'<button class="b sm '+(S.se===a[0]?'g':'o')+'" data-s="'+a[0]+'">'+a[1]+'</button>'}).join('')+'</span>'
  +(S.se==='auto'?'<small class="mu" style="flex-basis:100%;margin-top:4px">'+(k?'이번 달은 「'+SE[k].nm+'」 테마예요':'이번 달은 해당 계절 테마가 없어요 (설날 1~2월 · 벚꽃 4월 · 한여름 7~8월 · 단풍 10~11월)')+'</small>':'');
  r.querySelector('#thtm').onclick=function(){S.tm=S.tm?0:1;sv();apply();dw()};
  r.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){S.se=b.dataset.s;sv();apply();dw()}})}
 dw();after.parentNode.insertBefore(r,after.nextSibling)}
window.JWth={row:row,apply:apply};
setInterval(function(){if(S.tm||S.se==='auto')apply()},60000);
apply();
})();
