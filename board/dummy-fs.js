/* 더미 데이터 모드용 가짜 Firestore (메모리). 진짜 서버에는 연결하지 않아요.
   폰 더미 화면은 숨은 태블릿 더미(iframe)와 이 저장소를 같이 써서, 폰에서 한 일이 태블릿에 반영되고 태블릿 데이터가 폰에 보여요. */
const top=(function(){try{if(window.parent&&window.parent!==window&&window.parent.__fsdb)return window.parent}catch(e){}return window})();
const DB=top.__fsdb=top.__fsdb||{docs:new Map(),ls:[],seq:0};
const norm=p=>{p=p.slice();if(p[0]=='c')p[1]='_';return p.join('/')};
function Ref(path,kind){return{__k:kind,path:path.slice(),key:norm(path),id:path[path.length-1]}}
function snapDoc(key,rec){const path=key.split('/');return{id:path[path.length-1],ref:Ref(path,'doc'),exists:()=>!!rec,data:()=>rec?JSON.parse(JSON.stringify(rec)):undefined}}
function colDocs(col){const pre=col.key+'/',n=col.path.length+1,out=[];DB.docs.forEach((v,k)=>{if(k.indexOf(pre)==0&&k.split('/').length==n)out.push([k,v])});return out}
function run(q){const col=q.col||q,out=colDocs(col);let L=out;(q.w||[]).forEach(w=>{L=L.filter(([k,v])=>{const a=v[w[0]],b=w[2];return w[1]=='>='?a>=b:w[1]=='<'?a<b:w[1]=='>'?a>b:w[1]=='<='?a<=b:w[1]=='=='?a===b:true})});(q.o||[]).forEach(o=>{L=L.slice().sort((x,y)=>{const a=x[1][o[0]],b=y[1][o[0]];return(a<b?-1:a>b?1:0)*(o[1]=='desc'?-1:1)})});if(q.l)L=L.slice(0,q.l);return L}
function mkSnap(L,prev){const docs=L.map(([k,v])=>snapDoc(k,v));const ch=[];docs.forEach(d=>{if(!prev||!prev[d.ref.key])ch.push({type:'added',doc:d})});return{size:docs.length,empty:!docs.length,docs,forEach:f=>docs.forEach(f),docChanges:()=>ch}}
function emit(key){DB.ls.slice().forEach(l=>{try{if(l.doc){if(l.doc.key==key){l.cb(snapDoc(key,DB.docs.get(key)))}}else{const col=l.q.col||l.q,pre=col.key+'/';if(key.indexOf(pre)!=0)return;const L=run(l.q),prev=l.prev;l.prev={};L.forEach(([k])=>l.prev[k]=1);l.cb(mkSnap(L,prev))}}catch(e){}})}
function put(path,data,merge){const key=norm(path);const o=merge?Object.assign({},DB.docs.get(key)||{},data):JSON.parse(JSON.stringify(data));DB.docs.set(key,o);setTimeout(()=>emit(key),0)}
export const app={initializeApp:()=>({})};
export const fs={
 getFirestore:()=>({}),
 collection:(db,...p)=>Ref(p,'col'),
 doc:(db,...p)=>Ref(p,'doc'),
 query:(col,...c)=>{const q={col:col.col||col,w:(col.w||[]).slice(),o:(col.o||[]).slice(),l:col.l||0};c.forEach(x=>{if(x.t=='w')q.w.push(x.a);else if(x.t=='o')q.o.push(x.a);else if(x.t=='l')q.l=x.n});return q},
 where:(f,op,v)=>({t:'w',a:[f,op,v]}),orderBy:(f,d)=>({t:'o',a:[f,d||'asc']}),limit:n=>({t:'l',n}),
 setDoc:(ref,data)=>{put(ref.path,data,false);return Promise.resolve()},
 updateDoc:(ref,data)=>{put(ref.path,data,true);return Promise.resolve()},
 addDoc:(col,data)=>{const id='a'+(++DB.seq)+Date.now().toString(36),p=col.path.concat([id]);put(p,data,false);return Promise.resolve(Ref(p,'doc'))},
 deleteDoc:ref=>{DB.docs.delete(ref.key);setTimeout(()=>emit(ref.key),0);return Promise.resolve()},
 getDoc:ref=>Promise.resolve(snapDoc(ref.key,DB.docs.get(ref.key))),
 getDocs:q=>Promise.resolve(mkSnap(run(q))),
 onSnapshot:(r,cb,err)=>{const l=r.__k=='doc'?{doc:r,cb}:{q:r,cb,prev:null};DB.ls.push(l);setTimeout(()=>{try{if(l.doc)cb(snapDoc(l.doc.key,DB.docs.get(l.doc.key)));else{const L=run(l.q);l.prev={};L.forEach(([k])=>l.prev[k]=1);cb(mkSnap(L,null))}}catch(e){}},0);return()=>{const i=DB.ls.indexOf(l);if(i>=0)DB.ls.splice(i,1)}}
};
