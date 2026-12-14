(function(){
'use strict';
/* ================= helpers ================= */
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const clone=o=>JSON.parse(JSON.stringify(o));
const MONTHS=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const MSHORT=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
const MGEN=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const ymOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
const dstr=d=>ymOf(d)+'-'+pad(d.getDate());
const parseYm=ym=>{const p=ym.split('-');return{y:+p[0],m:+p[1]}};
const dim=ym=>{const o=parseYm(ym);return new Date(o.y,o.m,0).getDate()};
const addMonth=(ym,n)=>{const o=parseYm(ym);return ymOf(new Date(o.y,o.m-1+n,1))};
const addDay=(ds,n)=>{const p=ds.split('-').map(Number);return dstr(new Date(p[0],p[1]-1,p[2]+n))};
const mLabel=ym=>{const o=parseYm(ym);return cap(MONTHS[o.m-1])+' '+o.y};
const dLabel=ds=>{const p=ds.split('-').map(Number);return p[2]+' '+MGEN[p[1]-1]+' '+p[0]};
const nf=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
const fmt=n=>(n==null||!isFinite(n))?'—':nf.format(Math.round(n*10)/10);
const pc=x=>(x==null||!isFinite(x))?'—':Math.round(x*100)+'%';
const num=s=>{const n=parseFloat(String(s).replace(',','.'));return isFinite(n)&&n>0?n:0};
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const nid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function h53(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0,ch;i<str.length;i++){ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
const pinHash=p=>h53('akpi:'+p);
let tt;function toast(m){const el=$('#toast');if(!el)return;el.textContent=m;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),2400)}

/* ================= themes ================= */
const SKINS=[
 {id:'auto',n:'Как в системе',p:null},
 {id:'light',n:'Светлая',d:0,p:['#f2f4f7','#ffffff','#e8ecf1','#14181f','#5a6573','#d8dee6','#0b6fb8','#ffffff','#157a42','#9a6200','#c4343a']},
 {id:'dark',n:'Тёмная',d:1,p:['#0f1318','#181e26','#222a35','#e8ecf1','#9aa5b3','#2b3441','#4aa3e8','#07131f','#46c985','#eab64f','#f27379']},
 {id:'allo',n:'Алло',d:0,p:['#f5f5f3','#ffffff','#ebebe7','#1d1d1b','#66665f','#dcdcd5','#d9520a','#ffffff','#23863a','#9a6200','#c92d2d']},
 {id:'ocean',n:'Океан',d:0,p:['#eaf3f8','#ffffff','#dbe9f1','#0e2330','#4d6677','#c6dbe7','#0a7ea4','#ffffff','#12775a','#9a6200','#c43838']},
 {id:'forest',n:'Лес',d:1,p:['#0e1612','#16211b','#1f2d25','#e3efe7','#94ab9d','#28392f','#a3d65c','#10200a','#4fc98a','#e6b94a','#ee7068']},
 {id:'sunset',n:'Закат',d:1,p:['#1b1216','#261a1f','#32232a','#f6e9e6','#b99da0','#44303a','#ff8a5b','#2b0f05','#62d19a','#f2c25c','#ff6b7a']},
 {id:'sakura',n:'Сакура',d:0,p:['#fbf1f4','#ffffff','#f5e1e8','#2a1820','#7a5b67','#ecd3dc','#c2386b','#ffffff','#1f7d52','#9a6200','#c8323a']},
 {id:'graphite',n:'Графит',d:1,p:['#121212','#1c1c1e','#26262a','#ececec','#9a9a9f','#333338','#e5e5ea','#111111','#5fcf8f','#e5b955','#f06a6a']},
 {id:'lavender',n:'Лаванда',d:0,p:['#f1effa','#ffffff','#e4e0f5','#1b1830','#5f5a82','#d5cfec','#5b4bd6','#ffffff','#1f7a4d','#9a6200','#c4343a']},
 {id:'mint',n:'Мята',d:0,p:['#ecf7f3','#ffffff','#d9eee6','#0f2a22','#47685c','#c4e2d6','#0f8f6b','#ffffff','#13803f','#9a6200','#c43838']},
 {id:'sand',n:'Песок',d:0,p:['#f0ebe0','#fffdf8','#e8e0cf','#2a2418','#75684f','#dcd2bb','#8a5a14','#ffffff','#2f7d3a','#8f5f00','#bd3a2e']},
 {id:'neon',n:'Неон',d:1,p:['#08080f','#11111c','#1a1a2a','#eef0ff','#8f93b8','#25253d','#19f0c4','#02110d','#39ff88','#ffd23f','#ff3d6e']},
 {id:'coffee',n:'Кофе',d:1,p:['#17110d','#211812','#2c2018','#f0e6dc','#b09c8b','#3b2d22','#d9a066','#1e1209','#7ccf8e','#e9bf55','#ea7468']},
 {id:'midnight',n:'Полночь',d:1,p:['#0a1020','#121a30','#1a2442','#e6ecfb','#93a3c9','#243158','#6ea8ff','#08142b','#4fd29a','#f0c25a','#ff7380']}
];
const TOK=['bg','surface','surface-2','fg','muted','line','accent','on-accent','good','warn','bad'];
(function(){const st=document.createElement('style');st.id='skins';
 st.textContent=SKINS.filter(s=>s.p).map(s=>':root[data-skin="'+s.id+'"]{color-scheme:'+(s.d?'dark':'light')+';'+TOK.map((t,i)=>'--'+t+':'+s.p[i]).join(';')+'}').join('\n');
 document.body.appendChild(st)})();
function applySkin(id){const root=document.documentElement;if(!id||id==='auto')root.removeAttribute('data-skin');else root.setAttribute('data-skin',id)}

/* ================= state ================= */
const DEF_KPIS=[
 {id:'nastroyki',name:'Настройки',group:'Сервисы',kind:'sum'},
 {id:'mnp',name:'МНП',group:'Телеком',kind:'sum'},
 {id:'nkp',name:'НКП',group:'Телеком',kind:'sum'},
 {id:'lifecell',name:'Lifecell',group:'Телеком',kind:'sum'},
 {id:'kyivstar',name:'Київстар',group:'Телеком',kind:'sum'},
 {id:'tovary',name:'Товаров в чеке',group:'Чек',kind:'ratio'},
 {id:'arx',name:'Страховка Арх',group:'Страхование',kind:'sum'},
 {id:'vuso',name:'Страховка ВУСО',group:'Страхование',kind:'sum'}];
const NOW0=new Date();
const S={db:null,dl:null,err:null,loaded:{cfg:false,emps:false,kpis:false,plans:false,entries:false},
 cfg:{},reports:{},rep:null,zones:[],emps:[],kpis:[],plans:{},entries:{},srv:{},srvPlans:{},demo:false,demoData:null,
 unlocked:false,buf:'',lstep:'enter',first:'',lerr:'',remember:true,arm:null,dirty:false,user:null,authReady:false,authBusy:false,
 ui:{zEdit:false,zSel:null,tab:'home',mode:'month',ym:ymOf(NOW0),date:dstr(NOW0),emp:null,eEmp:null,chip:null,set:'staff',planYm:ymOf(NOW0),planScope:'store',pinMsg:''},
 skin:ls.get('akpi-skin')||'auto'};
applySkin(S.skin);
const D=()=>S.demo?S.demoData:S;
const getEmps=()=>D().emps.filter(e=>e.active!==false).slice().sort((a,b)=>(a.order||0)-(b.order||0)||String(a.name).localeCompare(String(b.name),'ru'));
const getKpis=()=>D().kpis.slice().sort((a,b)=>(a.order||0)-(b.order||0));
const storeName=()=>(D().cfg&&D().cfg.storeName)||'Алло';
const allLoaded=()=>Object.keys(S.loaded).every(k=>S.loaded[k]);

/* ================= calculations ================= */
function agg(k,empId,from,to){const E=D().entries;let a=0,b=0;
 for(const id in E){const x=E[id];if(!x||x.d<from||x.d>to)continue;if(empId&&x.e!==empId)continue;const r=x.v;if(!r)continue;a+=+r[k.id]||0;b+=+r[k.id+'__b']||0}
 return{a,b}}
const factOf=(k,empId,from,to)=>{const x=agg(k,empId,from,to);return {f:k.kind==='ratio'?(x.b>0?x.a/x.b:0):x.a,has:x.a>0||x.b>0}};
function planDoc(ym){const P=D().plans;if(P[ym])return P[ym];const ks=Object.keys(P).filter(x=>x<ym).sort();return ks.length?P[ks[ks.length-1]]:{}}
const planRaw=(ym,scope,kid)=>{const p=planDoc(ym);return scope==='store'?(p.store&&p.store[kid]):(p.emp&&p.emp[scope]&&p.emp[scope][kid])};
function getPlan(ym,empId,k){const days=dim(ym);
 const norm=r=>{if(!r)return null;let m=+r.m||0,d=+r.d||0;if(k.kind==='ratio'){const t=m||d;return t>0?{m:t,d:t}:null}
  if(!m&&d)m=d*days;if(!d&&m)d=m/days;return m>0?{m,d}:null};
 if(empId)return norm(planRaw(ym,empId,k.id));
 const s=norm(planRaw(ym,'store',k.id));if(s)return s;
 let m=0,d=0,t=0,c=0;for(const e of getEmps()){const r=norm(planRaw(ym,e.id,k.id));if(r){m+=r.m;d+=r.d;t+=r.m;c++}}
 if(!c)return null;return k.kind==='ratio'?{m:t/c,d:t/c}:{m,d}}
function calc(k,empId,mode,ym,date){
 const now=new Date(),cur=ymOf(now),last=dim(ym);
 const passed=ym===cur?now.getDate():(ym<cur?last:0);
 const P=getPlan(ym,empId,k);const pym=addMonth(ym,-1);
 let from,to,plan;
 if(mode==='day'){from=to=date;plan=P?P.d:null}
 else{from=ym+'-01';to=ym+'-'+pad(passed);plan=P?P.m:null}
 const r=factOf(k,empId,from,to);const fact=r.f;
 const pct=plan>0?fact/plan:null;
 let forecast=null,remaining=null;
 if(k.kind==='ratio'){if(mode==='month')forecast=fact}
 else if(mode==='month'){forecast=passed>0?fact/passed*last:0;remaining=plan>0?Math.max(0,plan-fact):null}
 else remaining=plan>0?Math.max(0,plan-fact):null;
 const fpct=(plan>0&&forecast!=null)?forecast/plan:null;
 const base=mode==='month'?(fpct!=null?fpct:pct):pct;
 let st=base==null?'none':(base>=1?'good':(base>=(mode==='month'?0.8:0.7)?'warn':'bad'));
 if(mode==='month'&&passed===0)st='none';
 let prev=null,hasPrev=false;
 if(mode==='month'&&passed>0){const days=Math.min(passed,dim(pym));const pr=factOf(k,empId,pym+'-01',pym+'-'+pad(days));prev=pr.f;hasPrev=pr.has}
 return{fact,plan,pct,forecast,fpct,remaining,st,prev,hasPrev,has:r.has,passed,last}}
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
function rank(mode,ym,date){const kp=getKpis();
 return getEmps().map(e=>{const cs=kp.map(k=>({k,c:calc(k,e.id,mode,ym,date)}));
  const score=mean(cs.filter(x=>x.c.pct!=null).map(x=>x.c.pct));
  const fscore=mean(cs.filter(x=>x.c.pct!=null).map(x=>x.c.fpct!=null?x.c.fpct:x.c.pct));
  const b=mode==='month'?fscore:score;
  const st=b==null?'none':(b>=1?'good':(b>=(mode==='month'?0.8:0.7)?'warn':'bad'));
  return{e,cs,score,fscore,st}}).sort((a,b)=>(b.score==null?-1:b.score)-(a.score==null?-1:a.score))}
const stName={good:'В плане',warn:'Под угрозой',bad:'Отстаёт',none:'Нет плана'};
const pill=st=>'<span class="pill s-'+st+'">'+stName[st]+'</span>';

/* ================= persistence ================= */
const queues={};
function qWrite(path,fn){const p=(queues[path]||Promise.resolve()).catch(()=>{}).then(fn);queues[path]=p;
 p.catch(e=>toast('Не удалось сохранить'+(e&&e.code?' ('+e.code+')':'')));return p}
const live=()=>!S.demo&&S.db;
function saveCfg(patch){const t=S.demo?S.demoData.cfg:S.cfg;Object.assign(t,patch);if(live()){const body=clone(S.cfg);qWrite('app/config',()=>S.db.doc('app/config').set(body))}}
function saveEmp(e){if(live()){const b=clone(e);delete b.id;qWrite('employees/'+e.id,()=>S.db.doc('employees/'+e.id).set(b))}}
function delEmpDb(id){if(live())qWrite('employees/'+id,()=>S.db.doc('employees/'+id).delete())}
function saveKpi(k){if(live()){const b=clone(k);delete b.id;qWrite('kpis/'+k.id,()=>S.db.doc('kpis/'+k.id).set(b))}}
function saveZone(z){const dd=D();if(S.demo){return}if(live()){const b=clone(z);delete b.id;qWrite('zones/'+z.id,()=>S.db.doc('zones/'+z.id).set(b))}}
function delZoneDb(id){if(live())qWrite('zones/'+id,()=>S.db.doc('zones/'+id).delete())}
function delKpiDb(id){if(live())qWrite('kpis/'+id,()=>S.db.doc('kpis/'+id).delete())}
const planTimers={},planPend={};
function setPlan(ym,scope,kid,f,val){
 const dd=D();let doc=dd.plans[ym]?clone(dd.plans[ym]):clone(planDoc(ym)||{});
 doc.store=doc.store||{};doc.emp=doc.emp||{};
 let tgt;if(scope==='store'){tgt=doc.store[kid]=doc.store[kid]||{}}else{doc.emp[scope]=doc.emp[scope]||{};tgt=doc.emp[scope][kid]=doc.emp[scope][kid]||{}}
 if(val==null)delete tgt[f];else tgt[f]=val;
 dd.plans[ym]=doc;
 if(live()){
  const cell={[f]:val==null?{__delete__:true}:val};
  const patch=scope==='store'?{store:{[kid]:cell}}:{emp:{[scope]:{[kid]:cell}}};
  planPend[ym]=mergeDeep(planPend[ym]||{},patch);
  clearTimeout(planTimers[ym]);planTimers[ym]=setTimeout(()=>{const p=planPend[ym];delete planPend[ym];if(!p)return;
   qWrite('plans/'+ym,async()=>{const ref=S.db.doc('plans/'+ym);
    if(S.srvPlans[ym]){await ref.update(p)}else{await ref.set(clone(S.plans[ym]));S.srvPlans[ym]=1}
    toast('Сохранено')})},500)}}
const pend={},inflight={},eTimers={};
const eKey=(date,emp)=>date+'_'+emp;
function setEntry(date,emp,key,val){
 const dd=D();const id=eKey(date,emp);const doc=dd.entries[id]?clone(dd.entries[id]):{d:date,e:emp,month:date.slice(0,7),v:{}};
 doc.v=doc.v||{};doc.v[key]=val;dd.entries[id]=doc;
 if(live()){(pend[id]=pend[id]||{})[key]=val;clearTimeout(eTimers[id]);eTimers[id]=setTimeout(()=>flushEntry(id),500)}}
function flushEntry(id){const patch=pend[id];if(!patch)return;delete pend[id];
 inflight[id]=mergeDeep(inflight[id]||{},patch);
 qWrite('entries/'+id,async()=>{const ref=S.db.doc('entries/'+id);
  if(S.srv[id]){await ref.update({v:patch})}
  else{const full=clone(S.entries[id]||{d:id.slice(0,10),e:id.slice(11),month:id.slice(0,7),v:patch});await ref.set(full);S.srv[id]=1}
  toast('Сохранено')}).then(()=>{if(!pend[id])delete inflight[id]},()=>{})}
function mergeDeep(a,b){for(const k in b){if(b[k]&&typeof b[k]==='object'){a[k]=mergeDeep(a[k]&&typeof a[k]==='object'?a[k]:{},b[k])}else a[k]=b[k]}return a}
const entryVal=(date,emp,key)=>{const e=D().entries[eKey(date,emp)];return e&&e.v&&e.v[key]||0};


/* ================= Firebase ================= */
const DL={save:async({filename,data})=>{const url=URL.createObjectURL(data);const a=document.createElement('a');a.href=url;a.download=filename;a.rel='noopener';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(url)},1500)}};
let FS=null;
function flat(o,p,out){for(const k in o){const v=o[k],key=p?p+'.'+k:k;
 if(v&&typeof v==='object'&&!Array.isArray(v)){if(v.__delete__)out[key]=firebase.firestore.FieldValue.delete();else flat(v,key,out)}else out[key]=v}return out}
function makeDb(){
 const wq=q=>({where:(a,b,c)=>wq(q.where(a,b,c)),onSnapshot:(ok,err)=>q.onSnapshot(ok,err)});
 const wd=r=>({set:d=>r.set(d),update:p=>r.update(flat(p,'',{})),delete:()=>r.delete(),onSnapshot:(ok,err)=>r.onSnapshot(ok,err)});
 return{doc:p=>wd(FS.doc(p)),collection:n=>wq(FS.collection(n))}}
const AUTH_ERR={'auth/invalid-email':'Неверный адрес почты.','auth/missing-password':'Введите пароль.','auth/weak-password':'Пароль слишком короткий: минимум 6 символов.',
 'auth/email-already-in-use':'Такая почта уже зарегистрирована. Нажмите «Войти».','auth/invalid-credential':'Неверная почта или пароль.','auth/wrong-password':'Неверная почта или пароль.',
 'auth/user-not-found':'Такого аккаунта нет. Нажмите «Создать аккаунт».','auth/too-many-requests':'Слишком много попыток. Подождите и повторите.','auth/network-request-failed':'Нет интернета.',
 'auth/operation-not-allowed':'Регистрация отключена. Попросите владельца добавить вашу почту.','auth/admin-restricted-operation':'Регистрация отключена. Попросите владельца добавить вашу почту.'};
const REST_ERR={EMAIL_NOT_FOUND:'Такого аккаунта нет. Нажмите «Создать аккаунт».',INVALID_PASSWORD:'Неверная почта или пароль.',INVALID_LOGIN_CREDENTIALS:'Неверная почта или пароль.',EMAIL_EXISTS:'Такая почта уже зарегистрирована. Нажмите «Войти».',
 INVALID_EMAIL:'Неверный адрес почты.',OPERATION_NOT_ALLOWED:'Вход по почте выключен в Firebase. Напишите разработчику.',USER_DISABLED:'Аккаунт отключён.',TOO_MANY_ATTEMPTS_TRY_LATER:'Слишком много попыток. Подождите и повторите.'};
async function restAuth(kind,email,pass){
 const c=new AbortController();const t=setTimeout(()=>c.abort(),9000);
 try{const r=await fetch('https://identitytoolkit.googleapis.com/v1/'+(kind==='up'?'accounts:signUp':'accounts:signInWithPassword')+'?key='+window.FIREBASE_CONFIG.apiKey,
   {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:pass,returnSecureToken:true}),signal:c.signal});
  clearTimeout(t);const j=await r.json().catch(()=>({}));if(r.ok)return 'ok';const m=String((j.error&&j.error.message)||('HTTP '+r.status));return m.split(' ')[0]}
 catch(e){clearTimeout(t);return 'NO_RESPONSE'}}
const withTimeout=(p,ms)=>{let t;return Promise.race([p,new Promise((_,rej)=>{t=setTimeout(()=>rej({code:'timeout'}),ms)})]).finally(()=>clearTimeout(t))};
async function doAuth(kind){
 const email=($('#lemail')&&$('#lemail').value||'').trim(),pass=$('#lpass')&&$('#lpass').value||'';
 if(!email||!pass){S.lerr='Введите почту и пароль.';render();return}
 S.authBusy=true;S.lerr='';render();
 const A=firebase.auth();const run=k=>k==='up'?A.createUserWithEmailAndPassword(email,pass):A.signInWithEmailAndPassword(email,pass);
 try{await withTimeout(run(kind),12000);return}
 catch(e){
  if(!(e&&e.code==='timeout')){S.lerr=AUTH_ERR[e&&e.code]||('Ошибка входа'+(e&&e.code?' ('+e.code+')':''));S.authBusy=false;render();return}}
 diag('auth','sdk-timeout');
 const r=await restAuth(kind,email,pass);
 if(r!=='ok'){S.authBusy=false;
  S.lerr=r==='NO_RESPONSE'?'Нет связи с сервером входа Google. Отключите VPN и блокировщик рекламы или смените сеть.':(REST_ERR[r]||('Сервер входа ответил: '+r));render();return}
 // сервер принял, но встроенный вход зависает: пробуем без сохранения входа в браузере
 try{await withTimeout(A.setPersistence(firebase.auth.Auth.Persistence.NONE),5000)}catch(e){diag('persist',e&&e.code)}
 try{await withTimeout(run('in'),12000);return}
 catch(e){S.authBusy=false;S.lerr='Сервер принял пароль, но вход не завершился'+(e&&e.code?' ('+e.code+')':'')+'. '+(DIAG.length?'['+DIAG.join(' | ')+']':'');render()}}
async function netProbe(){
 const one=async(n,u,o)=>{const c=new AbortController();const t=setTimeout(()=>c.abort(),6000);try{const r=await fetch(u,Object.assign({signal:c.signal},o||{}));clearTimeout(t);return n+': ответ '+r.status}catch(e){clearTimeout(t);return n+': нет связи'}};
 const k=(window.FIREBASE_CONFIG||{}).apiKey;
 const a=await one('вход','https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+k,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
 const b=await one('данные','https://firestore.googleapis.com/',{mode:'no-cors'});
 return a+'; '+b+'. '+(/нет связи/.test(a)?'Доступ к серверам Google закрыт: отключите VPN, блокировщик рекламы или режим экономии трафика и попробуйте в обычной (не инкогнито) вкладке или на другой сети.':'Связь есть, повторите вход.')+(DIAG.length?' ['+DIAG.join(' | ')+']':'')}
async function resetPass(){const email=($('#lemail')&&$('#lemail').value||'').trim();if(!email){S.lerr='Введите почту, и мы отправим письмо для сброса пароля.';render();return}
 try{await firebase.auth().sendPasswordResetEmail(email);S.lerr='Письмо для сброса пароля отправлено.'}catch(e){S.lerr=AUTH_ERR[e&&e.code]||'Не удалось отправить письмо.'}render()}
let started=false;
const DIAG=[];function diag(w,e){try{DIAG.push(w+': '+((e&&(e.code||e.message))||e));if(DIAG.length>4)DIAG.shift()}catch(x){}}
window.addEventListener('error',e=>diag('js',e.message));window.addEventListener('unhandledrejection',e=>diag('promise',e.reason));
function startAuth(){
 if(!window.firebase||!window.FIREBASE_CONFIG){S.err='nodb';S.authReady=true;render();return}
 try{firebase.initializeApp(window.FIREBASE_CONFIG);FS=firebase.firestore();try{FS.settings({experimentalAutoDetectLongPolling:true,merge:true})}catch(e){diag('settings',e)}}
 catch(e){diag('init',e);S.err='dberr';S.authReady=true;render();return}
 setTimeout(()=>{if(!S.authReady){S.authReady=true;S.lerr='Вход отвечает слишком долго. Проверьте интернет, отключите VPN или блокировщик рекламы и обновите страницу.';render()}},8000);
 firebase.auth().onAuthStateChanged(u=>{S.authReady=true;S.authBusy=false;
  if(u){S.user=u;S.unlocked=true;S.lerr='';if(!started){started=true;initDb(makeDb())}render()}
  else{if(started){location.reload();return}S.user=null;S.unlocked=false;render()}})}

let seeded=false;
function seedIfEmpty(){if(seeded||S.demo||!live())return;seeded=true;
 if(S.cfg.seeded||S.kpis.length||S.emps.length)return;
 DEF_KPIS.forEach((k,i)=>{const o=Object.assign({order:i},k);S.kpis.push(Object.assign({},o));saveKpi(o)});
 [['e-ivan','Іван'],['e-illya','Ілля'],['e-yan','Ян'],['e-artem','Артём']].forEach((p,i)=>{const e={id:p[0],name:p[1],order:i,active:true};S.emps.push(e);saveEmp(e)});
 saveCfg({seeded:true,storeName:'ТТ 2043'})}
/* ================= db init ================= */
async function initDb(db){
 S.dl=DL;
 S.db=db;
 if(!db){S.err='nodb';render();return}
 const timer=setTimeout(()=>{if(!allLoaded()){S.err='slow';rr()}},10000);
 const fail=e=>{clearTimeout(timer);diag('db',e);S.err='dberr';rr()};
 const done=k=>{S.loaded[k]=true;if(allLoaded()){clearTimeout(timer);if(S.err==='slow')S.err=null;seedIfEmpty()}
  if(!S.unlocked||k!=='cfg'||true)rr()};
 db.doc('app/config').onSnapshot(s=>{S.cfg=s.exists?Object.assign({},s.data()):{};done('cfg')},fail);
 db.collection('employees').onSnapshot(q=>{S.emps=q.docs.map(d=>Object.assign({id:d.id},d.data()));done('emps')},fail);
 db.collection('kpis').onSnapshot(q=>{S.kpis=q.docs.map(d=>Object.assign({id:d.id},d.data()));done('kpis')},fail);
 db.collection('plans').onSnapshot(q=>{const m={},sv={};q.docs.forEach(d=>{m[d.id]=d.data();sv[d.id]=1});
  for(const ym in planPend)if(planPend[ym]&&S.plans[ym])m[ym]=clone(S.plans[ym]);
  S.plans=m;S.srvPlans=sv;done('plans')},fail);
 db.collection('reports').where('month','>=',addMonth(ymOf(new Date()),-7)).onSnapshot(q=>{const m={};q.docs.forEach(d=>{m[d.id]=d.data()});S.reports=m;rr()},e=>diag('reports',e));
 db.collection('zones').onSnapshot(q=>{if(zd)return;S.zones=q.docs.map(d=>Object.assign({id:d.id},d.data()));rr()},e=>diag('zones',e));
 const start=addMonth(ymOf(new Date()),-7);
 db.collection('entries').where('month','>=',start).onSnapshot(q=>{const m={},sv={};
  q.docs.forEach(d=>{m[d.id]=d.data();sv[d.id]=1});
  const lay=src=>{for(const id in src)if(src[id]){const doc=m[id]?clone(m[id]):{d:id.slice(0,10),e:id.slice(11),month:id.slice(0,7),v:{}};doc.v=mergeDeep(doc.v||{},src[id]);m[id]=doc}};
  lay(inflight);lay(pend);
  S.entries=m;S.srv=sv;done('entries')},fail)}

/* ================= demo data ================= */
function buildDemo(){
 let seed=11;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const emps=['А','Б','В','Г'].map((n,i)=>({id:'de'+i,name:'Сотрудник '+n,order:i,active:true}));
 const kpis=DEF_KPIS.map((k,i)=>Object.assign({order:i},k));
 const MP={nastroyki:30,mnp:12,nkp:20,lifecell:25,kyivstar:25,tovary:2.4,arx:8,vuso:6};
 const fac=[1.15,0.95,0.75,0.5];
 const plans={};const cur=ymOf(new Date());
 [addMonth(cur,-2),addMonth(cur,-1),cur].forEach(ym=>{const p={store:{},emp:{}};
  kpis.forEach(k=>{if(k.kind==='ratio'){p.store[k.id]={m:MP[k.id]}}else p.store[k.id]={m:Math.round(MP[k.id]*4*0.9)}});
  emps.forEach(e=>{p.emp[e.id]={};kpis.forEach(k=>{p.emp[e.id][k.id]={m:k.kind==='ratio'?MP[k.id]:Math.round(MP[k.id]*0.9)}})});plans[ym]=p});
 const entries={};const today=dstr(new Date());let ds=addMonth(cur,-2)+'-01';
 while(ds<=today){emps.forEach((e,i)=>{const v={};kpis.forEach(k=>{
   if(k.kind==='ratio'){const checks=Math.round(3+rnd()*6);v[k.id]=Math.round(checks*(1.7+rnd()*1.1*fac[i]));v[k.id+'__b']=checks}
   else{const mean0=MP[k.id]*0.9/30*fac[i]*(0.9+rnd()*0.35);v[k.id]=Math.max(0,Math.round(mean0*(0.2+rnd()*1.8)))}});
   entries[ds+'_'+e.id]={d:ds,e:e.id,month:ds.slice(0,7),v}});
  ds=addDay(ds,1)}
 const zones=[{id:'dz0',name:'Касса',x:0,y:0,w:12,h:3,color:5,emps:['de3']},{id:'dz1',name:'Телефоны',x:0,y:4,w:5,h:6,color:0,emps:['de0']},{id:'dz2',name:'Остров',x:6,y:5,w:6,h:3,color:1,emps:['de1','de2']}];
 return{emps,kpis,plans,entries,zones,cfg:{storeName:'Демо'}}}

/* ================= small ui parts ================= */
const ICON={
 home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 enter:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
 people:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c3 .2 5 2.2 5 5.8"/>',
 zones:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>',
 set:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'};
const svgI=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[n]+'</svg>';
function avatar(e,size){const s=size||40;const st='width:'+s+'px;height:'+s+'px;font-size:'+Math.round(s*0.36)+'px';
 if(e.avatar&&/^data:image\//.test(e.avatar))return '<img class="av" style="'+st+'" alt="" src="'+esc(e.avatar)+'">';
 const ini=String(e.name||'?').trim().split(/\s+/).map(w=>w.charAt(0)).join('').slice(0,2).toUpperCase();
 return '<span class="av" style="'+st+'" aria-hidden="true">'+esc(ini)+'</span>'}
function donut(p,st){const r=28,C=2*Math.PI*r,v=Math.max(0,Math.min(1,p==null?0:p));
 const col=st==='none'?'var(--muted)':'var(--'+st+')';
 return '<svg class="donut" viewBox="0 0 72 72" role="img" aria-label="'+(p==null?'нет плана':Math.round(p*100)+'% плана')+'"><circle cx="36" cy="36" r="28" fill="none" stroke="var(--surface-2)" stroke-width="9"/>'+
  (v>0?'<circle cx="36" cy="36" r="28" fill="none" stroke="'+col+'" stroke-width="9" stroke-dasharray="'+(v*C).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 36 36)"/>':'')+
  '<text x="36" y="41" text-anchor="middle">'+(p==null?'—':Math.round(p*100)+'%')+'</text></svg>'}
const seg=(act,val,label,on)=>'<button class="'+(on?'on':'')+'" data-act="'+act+'" data-v="'+val+'">'+label+'</button>';
function monthNav(){return '<div class="nav"><button class="ib" data-act="ym" data-d="-1" aria-label="Предыдущий месяц">‹</button><b>'+mLabel(S.ui.ym)+'</b><button class="ib" data-act="ym" data-d="1" aria-label="Следующий месяц">›</button></div>'}
function dayNav(id){return '<div class="nav"><button class="ib" data-act="day" data-d="-1" aria-label="Предыдущий день">‹</button><input type="date" id="'+id+'" data-ch="'+id+'" value="'+S.ui.date+'" aria-label="Дата"><button class="ib" data-act="day" data-d="1" aria-label="Следующий день">›</button></div>'}
function emptyState(msg,btn){return '<div class="callout"><p>'+msg+'</p>'+btn+'</div>'}
const goSet=(sec,label)=>'<button class="btn" data-act="goset" data-v="'+sec+'">'+label+'</button>';

/* ================= views ================= */
function viewHome(){
 const kp=getKpis(),em=getEmps();
 if(!kp.length||!em.length){return '<div class="card"><h3>Пока пусто</h3>'+emptyState('Добавь сотрудников и показатели в настройках, потом задай планы. Или сначала посмотри, как всё выглядит, на примере.',
  '<div class="row-gap">'+goSet('staff','Открыть настройки')+'<button class="btn ghost" data-act="demo" data-v="1">Посмотреть пример</button></div>')+'</div>'}
 const {mode}=S.ui;const date=S.ui.date;const ym=mode==='day'?date.slice(0,7):S.ui.ym;
 const cs=kp.map(k=>({k,c:calc(k,null,mode,ym,date)}));
 const withPlan=cs.filter(x=>x.c.pct!=null);
 const overall=mean(withPlan.map(x=>x.c.pct));
 const fo=mean(withPlan.map(x=>x.c.fpct!=null?x.c.fpct:x.c.pct));
 const ost=overall==null?'none':((mode==='month'?fo:overall)>=1?'good':((mode==='month'?fo:overall)>=(mode==='month'?0.8:0.7)?'warn':'bad'));
 const anyData=cs.some(x=>x.c.has);
 let h='<div class="card pbar">'+'<div class="seg">'+seg('mode','month','Месяц',mode==='month')+seg('mode','day','День',mode==='day')+'</div>'+(mode==='month'?monthNav():dayNav('homeDate'))+'</div>';
 // hero
 const periodTxt=mode==='day'?dLabel(date):(cs[0].c.passed>0?'день '+cs[0].c.passed+' из '+cs[0].c.last:(ym>ymOf(new Date())?'месяц ещё не начался':'нет данных'));
 h+='<div class="card hero">'+donut(overall,ost)+'<div><h2>Магазин, '+(mode==='day'?'за день':'за месяц')+'</h2><p class="muted">'+periodTxt+'</p>'+
  '<p>'+pill(ost)+(mode==='month'&&fo!=null?' <span class="muted">прогноз к концу месяца '+pc(fo)+'</span>':'')+'</p></div></div>';
 if(!withPlan.length)h+='<div class="note">Планы на этот период не заданы, поэтому проценты и цвета не считаются. '+goSet('plans','Задать планы')+'</div>';
 else if(!anyData)h+='<div class="note">Данных за период пока нет. Внеси продажи на вкладке «Ввод».</div>';
 // kpi cards by group
 const groups=[];cs.forEach(x=>{const g=x.k.group||'Показатели';let o=groups.find(y=>y.g===g);if(!o){o={g,items:[]};groups.push(o)}o.items.push(x)});
 groups.forEach(gr=>{h+='<div class="gh">'+esc(gr.g)+'</div><div class="grid">'+gr.items.map(x=>kpiCard(x.k,x.c,mode)).join('')+'</div>'});
 // rating
 const R=rank(mode,ym,date);
 h+='<div class="card"><h3>Рейтинг сотрудников</h3><div class="rk">'+R.map((r,i)=>rankRow(r,i+1,mode)).join('')+'</div></div>';
 // bars by kpi
 const kid=(S.ui.chip&&kp.find(k=>k.id===S.ui.chip))?S.ui.chip:kp[0].id;const kk=kp.find(k=>k.id===kid);
 const rows=em.map(e=>({e,c:calc(kk,e.id,mode,ym,date)})).sort((a,b)=>b.c.fact-a.c.fact);
 const mx=Math.max(0.0001,...rows.map(r=>Math.max(r.c.fact,r.c.plan||0)))*1.08;
 h+='<div class="card"><h3>По показателю</h3><div class="chips" role="group" aria-label="Показатель">'+kp.map(k=>'<button class="chip'+(k.id===kid?' on':'')+'" data-act="chip" data-v="'+k.id+'">'+esc(k.name)+'</button>').join('')+'</div><div style="margin-top:8px">'+
  rows.map(r=>'<div class="brow"><span>'+esc(r.e.name)+'</span><div class="bar mk s-'+r.c.st+'" style="--c:var(--'+(r.c.st==='none'?'accent':r.c.st)+')"><i style="width:'+Math.min(100,r.c.fact/mx*100).toFixed(1)+'%"></i>'+(r.c.plan>0?'<u style="left:'+Math.min(100,r.c.plan/mx*100).toFixed(1)+'%" title="План"></u>':'')+'</div><span class="v">'+fmt(r.c.fact)+'</span></div>').join('')+
  '</div><small class="muted">Чёрная черта: план сотрудника.</small></div>';
 // pdf
 if(mode==='month')h+='<div class="row-gap"><button class="btn ghost" data-act="pdfStore"'+(S.dl?'':' disabled')+'>Скачать PDF по магазину</button>'+(S.dl?'':'<small>Сохранение файлов здесь недоступно.</small>')+'</div>';
 return h}
function kpiCard(k,c,mode){
 const ratio=k.kind==='ratio';
 let ex='';
 if(c.plan>0&&c.remaining!=null)ex+='<span>Осталось '+fmt(c.remaining)+'</span>';
 if(mode==='month'&&c.forecast!=null&&c.plan>0&&!ratio)ex+='<span>Прогноз '+fmt(c.forecast)+'</span>';
 if(c.hasPrev&&c.prev!=null){const d=c.fact-c.prev;ex+='<span>'+(d>=0?'↑ +':'↓ −')+fmt(Math.abs(d))+' к прошл. мес.</span>'}
 return '<div class="card kc s-'+c.st+'">'+'<div class="nm">'+esc(k.name)+'</div>'+donut(c.pct,c.st)+
  '<div class="vl"><b>'+fmt(c.fact)+'</b>'+(c.plan>0?' из '+fmt(c.plan):'')+'</div>'+pill(c.st)+(ex?'<div class="ex">'+ex+'</div>':'')+'</div>'}
function rankRow(r,place,mode){
 return '<button class="rrow s-'+r.st+'" data-act="emp" data-id="'+r.e.id+'"><span class="pl">'+place+'</span>'+avatar(r.e,40)+
  '<span class="mid"><b>'+esc(r.e.name)+'</b><span class="bar" style="--c:var(--'+(r.st==='none'?'muted':r.st)+')"><i style="width:'+Math.min(100,(r.score||0)*100).toFixed(1)+'%"></i></span></span>'+
  '<span class="rt">'+pc(r.score)+(mode==='month'&&r.fscore!=null?'<small>прогноз '+pc(r.fscore)+'</small>':'<small>'+stName[r.st]+'</small>')+'</span></button>'}

function viewPeople(){
 const em=getEmps(),kp=getKpis();
 if(!em.length||!kp.length)return '<div class="card"><h3>Сотрудники</h3>'+emptyState('Здесь появятся карточки сотрудников.',goSet('staff','Добавить сотрудников'))+'</div>';
 if(S.ui.emp){const e=em.find(x=>x.id===S.ui.emp);if(e)return viewEmp(e);S.ui.emp=null}
 const R=rank('month',S.ui.ym,S.ui.date);
 return '<div class="card pbar"><h3>Сотрудники</h3>'+monthNav()+'</div><div class="card"><div class="rk">'+R.map((r,i)=>rankRow(r,i+1,'month')).join('')+'</div></div>'}
function histSvg(e,ym){const kp=getKpis();const months=[];for(let i=5;i>=0;i--)months.push(addMonth(ym,-i));
 const cur=ymOf(new Date());
 const vals=months.map(m=>{const cs=kp.map(k=>calc(k,e.id,'month',m,''));const arr=cs.filter(c=>c.pct!=null).map(c=>m===cur?(c.fpct!=null?c.fpct:c.pct):c.pct);return arr.length?mean(arr):null});
 const mx=Math.max(1.2,...vals.map(v=>v||0));const W=320,H=150,bw=34,gap=(W-6*bw)/7,top=18,bot=22,ch=H-top-bot;
 let s='<svg class="hist" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Средний процент плана за 6 месяцев">';
 const y100=top+ch-ch*(1/mx);
 s+='<line x1="0" x2="'+W+'" y1="'+y100.toFixed(1)+'" y2="'+y100.toFixed(1)+'" stroke="var(--line)" stroke-dasharray="4 4"/><text x="'+(W-2)+'" y="'+(y100-4).toFixed(1)+'" text-anchor="end">100%</text>';
 vals.forEach((v,i)=>{const x=gap+i*(bw+gap);
  if(v!=null){const hh=Math.max(2,ch*v/mx);const st=v>=1?'good':(v>=0.8?'warn':'bad');
   s+='<rect x="'+x.toFixed(1)+'" y="'+(top+ch-hh).toFixed(1)+'" width="'+bw+'" height="'+hh.toFixed(1)+'" rx="5" fill="var(--'+st+')"/><text class="hv" x="'+(x+bw/2).toFixed(1)+'" y="'+(top+ch-hh-4).toFixed(1)+'" text-anchor="middle">'+Math.round(v*100)+'%</text>'}
  s+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle">'+MSHORT[parseYm(months[i]).m-1]+'</text>'});
 return s+'</svg>'}
function viewEmp(e){
 const ym=S.ui.ym;const kp=getKpis();const cs=kp.map(k=>({k,c:calc(k,e.id,'month',ym,'')}));
 const R=rank('month',ym,'');const place=R.findIndex(r=>r.e.id===e.id)+1;const me=R[place-1];
 const prevM=addMonth(ym,-1);
 const ps=kp.map(k=>calc(k,e.id,'month',prevM,'')).filter(c=>c.pct!=null);const ps2=cs.filter(x=>x.c.pct!=null);
 const cmp=(ps.length&&ps2.length)?(mean(ps2.map(x=>x.c.pct))-mean(ps.map(c=>c.pct))):null;
 let h='<div class="row-gap"><button class="btn ghost" data-act="back">← Все сотрудники</button></div>';
 h+='<div class="card pbar"><div class="ehead">'+avatar(e,56)+'<div><h2>'+esc(e.name)+'</h2><span class="muted">Место '+place+' из '+R.length+' · '+pc(me.score)+' плана</span></div></div>'+monthNav()+'</div>';
 h+='<div class="card"><h3>Показатели</h3>'+cs.map(x=>krow(x.k,x.c)).join('')+'</div>';
 h+=repCard(e);
 h+='<div class="card"><h3>Последние 6 месяцев</h3>'+histSvg(e,ym)+'<p class="muted" style="margin:8px 0 0">'+(cmp==null?'Для сравнения с прошлым месяцем нужны планы и данные за оба месяца.':'К прошлому месяцу: '+(cmp>=0?'+':'−')+Math.abs(Math.round(cmp*100))+' п.п. среднего выполнения плана.')+' Текущий месяц показан по прогнозу.</p></div>';
 h+='<div class="row-gap"><button class="btn" data-act="pdfEmp" data-id="'+e.id+'"'+(S.dl?'':' disabled')+'>Скачать PDF за месяц</button>'+(S.dl?'':'<small>Сохранение файлов здесь недоступно.</small>')+'</div>';
 return h}
function krow(k,c){
 const ratio=k.kind==='ratio';
 return '<div class="krow s-'+c.st+'"><div class="l1"><b>'+esc(k.name)+'</b>'+pill(c.st)+'</div>'+
  '<div class="bar mk" style="--c:var(--'+(c.st==='none'?'muted':c.st)+')"><i style="width:'+Math.min(100,(c.pct||0)*100).toFixed(1)+'%"></i></div>'+
  '<div class="l3"><div><span>Факт / план</span>'+fmt(c.fact)+(c.plan>0?' / '+fmt(c.plan):'')+'</div>'+
  '<div><span>'+(ratio?'Выполнено':'Осталось')+'</span>'+(ratio?pc(c.pct):(c.remaining==null?'—':fmt(c.remaining)))+'</div>'+
  '<div><span>'+(ratio?'Прошл. мес.':'Прогноз')+'</span>'+(ratio?(c.hasPrev?fmt(c.prev):'—'):(c.plan>0&&c.forecast!=null?fmt(c.forecast):'—'))+'</div></div></div>'}

function viewEnter(){
 if(S.rep)return viewImport();
 const em=getEmps(),kp=getKpis();
 if(!em.length||!kp.length)return '<div class="card"><h3>Ввод продаж</h3>'+emptyState('Сначала добавь сотрудников и показатели.',goSet('staff','Открыть настройки'))+'</div>';
 const date=S.ui.date;const ym=date.slice(0,7);
 const eid=em.find(x=>x.id===S.ui.eEmp)?S.ui.eEmp:em[0].id;
 let h='<div class="card pbar"><h3>Ввод за день</h3>'+dayNav('entDate')+'</div>';
 h+='<div class="card"><div class="chips" role="group" aria-label="Сотрудник">'+em.map(e=>'<button class="chip'+(e.id===eid?' on':'')+'" data-act="eEmp" data-id="'+e.id+'">'+esc(e.name)+'</button>').join('')+'</div>';
 h+='<div style="margin-top:8px">'+kp.map(k=>enterRow(k,eid,date,ym)).join('')+'</div></div>';
 if(!S.demo)h+='<div class="card"><h3>Отчёт из файла</h3><p class="muted" style="margin:0 0 10px">Загрузи отчёт по сотрудникам (Excel или CSV). Я найду в нём ТТ '+((storeName().match(/\d+/)||["2043"])[0])+' и заполню цифры.</p><label class="btn" style="display:inline-flex">Выбрать файл<input type="file" accept=".xlsx,.xlsm,.csv,.tsv,.txt" hidden data-ch="repFile"></label></div>';
 h+='<div class="card"><h3>Итого за день по магазину</h3><div class="grid">'+kp.map(k=>{const c=calc(k,null,'day',ym,date);return '<div><small>'+esc(k.name)+'</small><div style="font-weight:600;font-size:18px" class="num-t">'+fmt(c.fact)+(c.plan>0?' <small>из '+fmt(c.plan)+'</small>':'')+'</div></div>'}).join('')+'</div></div>';
 return h}
function enterRow(k,eid,date,ym){
 const c=calc(k,eid,'day',ym,date);const m=calc(k,eid,'month',ym,date);
 if(k.kind==='ratio'){const a=entryVal(date,eid,k.id),b=entryVal(date,eid,k.id+'__b');
  return '<div class="erow"><div class="en"><b>'+esc(k.name)+'</b><small>'+(b>0?'в чеке в среднем '+fmt(a/b):'введи товары и чеки')+(c.plan>0?' · цель '+fmt(c.plan):'')+'</small></div>'+
   '<div class="stp2"><label>Товаров <input class="nm" inputmode="numeric" data-ch="ent" data-k="'+k.id+'" value="'+a+'" style="width:72px;text-align:center"></label><label>Чеков <input class="nm" inputmode="numeric" data-ch="ent" data-k="'+k.id+'__b" value="'+b+'" style="width:72px;text-align:center"></label></div></div>'}
 const v=entryVal(date,eid,k.id);
 return '<div class="erow"><div class="en"><b>'+esc(k.name)+'</b><small>'+(c.plan>0?'план дня '+fmt(c.plan)+' · ':'')+'за месяц '+fmt(m.fact)+(m.plan>0?' из '+fmt(m.plan):'')+'</small></div>'+
  '<div class="stp"><button class="ib" data-act="step" data-k="'+k.id+'" data-d="-1" aria-label="Минус">−</button><input inputmode="numeric" data-ch="ent" data-k="'+k.id+'" value="'+v+'" aria-label="'+esc(k.name)+'"><button class="ib" data-act="step" data-k="'+k.id+'" data-d="1" aria-label="Плюс">+</button></div></div>'}

const SUBS=[['staff','Сотрудники'],['kpis','Показатели'],['plans','Планы'],['look','Оформление'],['access','Доступ']];
function viewSettings(){
 let h='<div class="subs chips" role="tablist">'+SUBS.map(s=>'<button class="chip'+(S.ui.set===s[0]?' on':'')+'" data-act="goset" data-v="'+s[0]+'">'+s[1]+'</button>').join('')+'</div>';
 if(S.demo)h+='<div class="note">Это пример. Изменения здесь не попадают в твою базу. <button class="btn ghost" data-act="demo" data-v="0">Выйти из примера</button></div>';
 return h+({staff:secStaff,kpis:secKpis,plans:secPlans,look:secLook,access:secAccess}[S.ui.set]||secStaff)()}
function secStaff(){
 const all=D().emps.slice().sort((a,b)=>(a.order||0)-(b.order||0));const act=all.filter(e=>e.active!==false),arch=all.filter(e=>e.active===false);
 let h='<div class="card"><h3>Сотрудники</h3>'+(act.length?'':'<p class="muted">Пока никого. Добавь первого ниже.</p>')+
  act.map(e=>'<div class="srow"><label class="avwrap" title="Сменить фото">'+avatar(e,44)+'<input type="file" accept="image/*" hidden data-ch="avatar" data-id="'+e.id+'"></label>'+
   '<input class="grow" value="'+esc(e.name)+'" data-ch="empName" data-id="'+e.id+'" aria-label="Имя сотрудника"><button class="btn ghost" data-act="empArch" data-id="'+e.id+'">Убрать</button></div>').join('')+
  '<div class="srow"><input class="grow" id="newEmp" placeholder="Имя нового сотрудника" aria-label="Имя нового сотрудника"><button class="btn" data-act="addEmp">Добавить</button></div></div>';
 if(arch.length)h+='<div class="card"><h3>Убраны из списка</h3><p class="muted">Их продажи остаются в итогах магазина.</p>'+arch.map(e=>'<div class="srow"><span class="grow">'+esc(e.name)+'</span><button class="btn ghost" data-act="empBack" data-id="'+e.id+'">Вернуть</button></div>').join('')+'</div>';
 return h}
function secKpis(){
 const kp=getKpis();const groups=[...new Set(kp.map(k=>k.group).filter(Boolean))];
 let h='<div class="card"><h3>Показатели</h3><datalist id="grps">'+groups.map(g=>'<option value="'+esc(g)+'">').join('')+'</datalist>'+
  (kp.length?'':'<p class="muted">Пока пусто. Добавь первый показатель ниже.</p>')+
  kp.map((k,i)=>'<div class="krow2"><input value="'+esc(k.name)+'" data-ch="kName" data-id="'+k.id+'" aria-label="Название показателя">'+
   '<input list="grps" value="'+esc(k.group||'')+'" data-ch="kGroup" data-id="'+k.id+'" placeholder="Группа" aria-label="Группа">'+
   '<select data-ch="kKind" data-id="'+k.id+'" aria-label="Тип"><option value="sum"'+(k.kind!=='ratio'?' selected':'')+'>Сумма штук</option><option value="ratio"'+(k.kind==='ratio'?' selected':'')+'>Среднее в чеке</option></select>'+
   '<div class="row-gap"><button class="ib" data-act="kUp" data-id="'+k.id+'" aria-label="Выше"'+(i===0?' disabled':'')+'>↑</button><button class="ib" data-act="kDown" data-id="'+k.id+'" aria-label="Ниже"'+(i===kp.length-1?' disabled':'')+'>↓</button>'+
   '<button class="btn '+(S.arm==='kdel'+k.id?'danger':'ghost')+'" data-act="kDel" data-id="'+k.id+'">'+(S.arm==='kdel'+k.id?'Точно удалить':'Удалить')+'</button></div></div>').join('')+
  '<div class="krow2"><input id="newKName" placeholder="Название, например «Чехлы»" aria-label="Название нового показателя"><input list="grps" id="newKGroup" placeholder="Группа" aria-label="Группа"><select id="newKKind" aria-label="Тип"><option value="sum">Сумма штук</option><option value="ratio">Среднее в чеке</option></select><button class="btn" data-act="addKpi">Добавить</button></div>'+
  '<p class="muted">«Среднее в чеке» считается как товары ÷ чеки. В «Вводе» для него два поля.</p></div>';
 return h}
function secPlans(){
 const ym=S.ui.planYm;const em=getEmps(),kp=getKpis();let scope=S.ui.planScope;if(scope!=='store'&&!em.find(e=>e.id===scope))scope='store';
 const nav='<div class="nav"><button class="ib" data-act="pym" data-d="-1" aria-label="Предыдущий месяц">‹</button><b>'+mLabel(ym)+'</b><button class="ib" data-act="pym" data-d="1" aria-label="Следующий месяц">›</button></div>';
 let h='<div class="card pbar"><h3>Планы</h3>'+nav+'</div><div class="card"><div class="chips" role="group" aria-label="Для кого план"><button class="chip'+(scope==='store'?' on':'')+'" data-act="pscope" data-v="store">Магазин</button>'+em.map(e=>'<button class="chip'+(scope===e.id?' on':'')+'" data-act="pscope" data-v="'+e.id+'">'+esc(e.name)+'</button>').join('')+'</div>';
 h+='<div class="prow" style="margin-top:8px"><small>Показатель</small><small style="text-align:right">В день</small><small style="text-align:right">В месяц</small></div>';
 h+=kp.map(k=>{const r=planRaw(ym,scope,k.id)||{};const auto=scope==='store'?getPlan(ym,null,k):null;const ratio=k.kind==='ratio';
  const ph=(f)=>(scope==='store'&&!r[f]&&auto&&!planRaw(ym,'store',k.id))?'авто '+fmt(f==='m'?auto.m:auto.d):'';
  return '<div class="prow"><span>'+esc(k.name)+(ratio?'<small style="display:block">цель: среднее в чеке</small>':'')+'</span>'+
   (ratio?'<span></span>':'<input inputmode="decimal" data-ch="plan" data-k="'+k.id+'" data-f="d" value="'+(r.d!=null?r.d:'')+'" placeholder="'+(ph('d')||'авто')+'" aria-label="План в день, '+esc(k.name)+'">')+
   '<input inputmode="decimal" data-ch="plan" data-k="'+k.id+'" data-f="m" value="'+(r.m!=null?r.m:(ratio&&r.d!=null?r.d:''))+'" placeholder="'+(ph('m')||'')+'" aria-label="План в месяц, '+esc(k.name)+'"></div>'}).join('');
 h+='<p class="muted">План переносится на следующие месяцы, пока ты его не изменишь. Если «В день» пусто, он считается как месячный план ÷ число дней. У магазина пустой план равен сумме планов сотрудников.</p></div>';
 return h}
function secLook(){
 return '<div class="card"><h3>Оформление</h3><div class="skins">'+SKINS.map(s=>{const p=s.p||SKINS[1].p;const q=s.p?s.p:SKINS[2].p;
  const sw=s.p?[p[0],p[1],p[6],p[8],p[9],p[10]]:[SKINS[1].p[0],SKINS[1].p[1],SKINS[2].p[0],SKINS[2].p[1],SKINS[1].p[6],SKINS[2].p[6]];
  return '<button class="sk'+(S.skin===s.id?' on':'')+'" data-act="skin" data-v="'+s.id+'"><span class="sw">'+sw.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span><span>'+s.n+'</span></button>'}).join('')+'</div><p class="muted">Тема сохраняется на этом устройстве.</p></div>'}
function secAccess(){
 return '<div class="card"><h3>Название магазина</h3><div class="srow"><input class="grow" value="'+esc(storeName())+'" data-ch="storeName" aria-label="Название магазина"></div></div>'+
  '<div class="card"><h3>Аккаунт</h3><p class="muted" style="margin:0 0 10px">'+(S.user?'Вы вошли как '+esc(S.user.email):'')+'</p><p class="muted" style="margin:0">Вход у вас и у директора по своей почте и паролю. Данные общие.</p></div>'+
  '<div class="card"><h3>Прочее</h3><div class="row-gap"><button class="btn ghost" data-act="lock">Выйти из аккаунта</button><button class="btn ghost" data-act="demo" data-v="'+(S.demo?0:1)+'">'+(S.demo?'Выйти из примера':'Посмотреть пример')+'</button></div></div>'}

/* ================= shell & lock ================= */
function viewLock(){
 let title,sub='',body='';
 const demoBtn='<button class="btn ghost" data-act="demo" data-v="1">Посмотреть пример</button>';
 if(S.err==='nodb'){title='Нет связи с сервисом';sub='Не загрузился модуль Firebase. Проверьте интернет и обновите страницу.';body=demoBtn}
 else if(S.err==='dberr'){title='База недоступна';sub='Не получилось подключиться к данным. Обновите страницу позже.'+(DIAG.length?'<br><small>'+esc(DIAG.join(' | '))+'</small>':'');body='<button class="btn" data-act="reload">Обновить</button>'+demoBtn}
 else if(!S.authReady){title='Загрузка…';sub='Подключаемся к входу. Если дольше 10 секунд, обновите страницу.'+(DIAG.length?'<br><small>'+esc(DIAG.join(' | '))+'</small>':'');body=demoBtn}
 else{title='Вход';sub='Войдите по почте и паролю. Данные общие для вас и директора.';
  body='<form class="lf" id="lform" autocomplete="on"><input id="lemail" type="email" inputmode="email" autocomplete="username" placeholder="Почта" aria-label="Почта" autocapitalize="off">'+
   '<input id="lpass" type="password" autocomplete="current-password" placeholder="Пароль" aria-label="Пароль">'+
   '<div class="err" role="status">'+esc(S.lerr)+'</div>'+
   '<button class="btn" type="submit" data-act="signin"'+(S.authBusy?' disabled':'')+'>'+(S.authBusy?'Подождите…':'Войти')+'</button>'+
   '<button class="btn ghost" type="button" data-act="signup"'+(S.authBusy?' disabled':'')+'>Создать аккаунт</button>'+
   '<button class="lnk" type="button" data-act="reset">Забыли пароль?</button></form>'+demoBtn}
 return '<div class="lock"><div class="box"><small class="muted" style="position:fixed;right:10px;bottom:6px;opacity:.6">v7</small><div class="brand"><b>'+esc(storeName())+'</b><small>Показатели</small></div><h1>'+title+'</h1>'+(sub?'<p class="muted" style="margin:0">'+sub+'</p>':'')+body+'</div></div>'}
function shell(inner){
 const t=S.ui.tab;
 const tab=(id,l)=>'<button class="'+(t===id?'on':'')+'" data-act="tab" data-v="'+id+'" aria-current="'+(t===id?'page':'false')+'">'+svgI(id==='set'?'set':id)+'<span>'+l+'</span></button>';
 return '<div class="wrap"><header class="top"><div class="brand"><b>'+esc(storeName())+'</b><small>Показатели</small></div><div class="top-r">'+(S.demo?'<span class="badge">Пример</span>':'')+(S.err==='slow'?'<span class="badge">Нет связи</span>':'')+'<button class="ib" data-act="lock" aria-label="Выйти" title="Выйти">⏻</button></div></header>'+
  '<nav class="tabs" aria-label="Разделы">'+tab('home','Главная')+tab('enter','Ввод')+tab('people','Люди')+tab('zones','Зал')+tab('set','Настройки')+'</nav><main>'+inner+'</main></div>'}
function render(){
 const app=$('#app');if(!app)return;
 let html;
 if(!S.unlocked&&!S.demo)html=viewLock();
 else{const t=S.ui.tab;html=shell(t==='home'?viewHome():t==='enter'?viewEnter():t==='people'?viewPeople():t==='zones'?viewZones():viewSettings())}
 const y=window.scrollY;app.innerHTML=html;if(S._keep){window.scrollTo(0,y)}S._keep=false;S.dirty=false}
function rr(){const a=document.activeElement;if(a&&a.matches&&a.matches('#app input,#app select')){S.dirty=true;return}S._keep=true;render()}
document.addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(S.dirty&&!(a&&a.matches&&a.matches('input,select'))){S._keep=true;render()}},60));

/* ================= actions ================= */
function act(a,t){
 const d=t.dataset;
 switch(a){
  case 'reload':location.reload();return;
  case 'signin':doAuth('in');return;
  case 'signup':doAuth('up');return;
  case 'reset':resetPass();return;
  case 'tab':S.ui.tab=d.v;if(d.v==='people')S.ui.emp=null;render();window.scrollTo(0,0);return;
  case 'mode':S.ui.mode=d.v;render();return;
  case 'ym':S.ui.ym=addMonth(S.ui.ym,+d.d);render();return;
  case 'day':S.ui.date=addDay(S.ui.date,+d.d);S.ui.ym=S.ui.date.slice(0,7);render();return;
  case 'chip':S.ui.chip=d.v;S._keep=true;render();return;
  case 'emp':S.ui.tab='people';S.ui.emp=d.id;render();window.scrollTo(0,0);return;
  case 'back':S.ui.emp=null;render();return;
  case 'eEmp':S.ui.eEmp=d.id;render();return;
  case 'step':{const eid=S.ui.eEmp&&getEmps().find(x=>x.id===S.ui.eEmp)?S.ui.eEmp:getEmps()[0].id;
   const v=Math.max(0,entryVal(S.ui.date,eid,d.k)+(+d.d));setEntry(S.ui.date,eid,d.k,v);S._keep=true;render();return}
  case 'goset':S.ui.tab='set';S.ui.set=d.v;render();window.scrollTo(0,0);return;
  case 'skin':S.skin=d.v;ls.set('akpi-skin',d.v);applySkin(d.v);S._keep=true;render();return;
  case 'demo':if(d.v==='1'){S.demoData=buildDemo();S.demo=true;S.ui.tab='home'}else{S.demo=false;S.demoData=null}render();window.scrollTo(0,0);return;
  case 'lock':if(S.demo){S.demo=false;S.demoData=null;render();return}firebase.auth().signOut();return;
  case 'addEmp':{const el=$('#newEmp');const n=(el.value||'').trim();if(!n){toast('Введите имя');return}
   const dd=D();const e={id:nid('e'),name:n,order:dd.emps.length,active:true};dd.emps.push(e);saveEmp(e);S._keep=true;render();return}
  case 'empArch':case 'empBack':{const e=D().emps.find(x=>x.id===d.id);if(!e)return;e.active=(a==='empBack');saveEmp(e);S._keep=true;render();return}
  case 'addKpi':{const n=($('#newKName').value||'').trim();if(!n){toast('Введите название');return}
   const dd=D();const k={id:nid('k'),name:n,group:($('#newKGroup').value||'').trim()||'Показатели',kind:$('#newKKind').value==='ratio'?'ratio':'sum',order:dd.kpis.length};dd.kpis.push(k);saveKpi(k);S._keep=true;render();return}
  case 'kUp':case 'kDown':{const kp=getKpis();const i=kp.findIndex(k=>k.id===d.id);const j=a==='kUp'?i-1:i+1;if(i<0||j<0||j>=kp.length)return;
   const A=kp[i],B=kp[j];const oa=A.order||0;A.order=j;B.order=i;kp.forEach((k,ix)=>{if(k!==A&&k!==B&&k.order!==ix){k.order=ix;saveKpi(k)}});saveKpi(A);saveKpi(B);S._keep=true;render();return}
  case 'kDel':{const key='kdel'+d.id;if(S.arm!==key){S.arm=key;render();setTimeout(()=>{if(S.arm===key){S.arm=null;rr()}},3000);return}
   S.arm=null;const dd=D();dd.kpis=dd.kpis.filter(k=>k.id!==d.id);if(S.demo)S.demoData=dd;else S.kpis=dd.kpis;delKpiDb(d.id);S._keep=true;render();return}
  case 'pym':S.ui.planYm=addMonth(S.ui.planYm,+d.d);render();return;
  case 'pscope':S.ui.planScope=d.v;render();return;
  case 'repSave':repSave();return;
  case 'repCancel':S.rep=null;render();return;
  case 'zEdit':S.ui.zEdit=!S.ui.zEdit;S.ui.zSel=null;S.arm=null;render();return;
  case 'zAdd':zAdd();return;
  case 'zColor':{const z=getZones().find(q=>q.id===S.ui.zSel);if(!z)return;z.color=+d.v;saveZone(z);S._keep=true;render();return}
  case 'zEmp':{const z=getZones().find(q=>q.id===S.ui.zSel);if(!z)return;const a2=z.emps||(z.emps=[]);const i=a2.indexOf(d.id);if(i<0)a2.push(d.id);else a2.splice(i,1);saveZone(z);S._keep=true;render();return}
  case 'zDel':{const z=getZones().find(q=>q.id===S.ui.zSel);if(!z)return;const key='zdel'+z.id;if(S.arm!==key){S.arm=key;render();setTimeout(()=>{if(S.arm===key){S.arm=null;rr()}},3000);return}
   S.arm=null;const dd=D();dd.zones=(dd.zones||[]).filter(q=>q.id!==z.id);if(!S.demo)S.zones=dd.zones;delZoneDb(z.id);S.ui.zSel=null;S._keep=true;render();return}
  case 'zdim':{const dm=zdims(),zs=getZones();const mxx=zs.reduce((a,z)=>Math.max(a,z.x+z.w),4),myy=zs.reduce((a,z)=>Math.max(a,z.y+z.h),4);
   const cur=d.k==='zc'?dm.cols:dm.rows,min=d.k==='zc'?mxx:myy;const nv=Math.max(min,Math.min(30,cur+(+d.d)));if(nv!==cur){const o={};o[d.k]=nv;saveCfg(o)}S._keep=true;render();return}
  case 'pdfZones':pdfZones();return;
  case 'pdfEmp':pdfEmp(d.id);return;
  case 'pdfStore':pdfStore();return}}
function ch(a,t){
 const d=t.dataset;
 switch(a){
  case 'homeDate':case 'entDate':if(t.value){S.ui.date=t.value;S.ui.ym=t.value.slice(0,7)}render();return;
  case 'ent':{const ee=S.ui.eEmp&&getEmps().find(x=>x.id===S.ui.eEmp)?S.ui.eEmp:getEmps()[0].id;setEntry(S.ui.date,ee,d.k,Math.round(num(t.value)*100)/100);
   clearTimeout(S.rt);S.rt=setTimeout(()=>{S._keep=true;rr()},450);return}
  case 'plan':{const v=String(t.value).trim()===''?null:num(t.value);setPlan(S.ui.planYm,S.ui.planScope,d.k,d.f,v);return}
  case 'empName':{const e=D().emps.find(x=>x.id===d.id);const n=t.value.trim();if(e&&n){e.name=n;saveEmp(e);toast('Сохранено')}return}
  case 'kName':case 'kGroup':case 'kKind':{const k=D().kpis.find(x=>x.id===d.id);if(!k)return;
   if(a==='kName'){const n=t.value.trim();if(!n)return;k.name=n}else if(a==='kGroup')k.group=t.value.trim()||'Показатели';else k.kind=t.value==='ratio'?'ratio':'sum';
   saveKpi(k);toast('Сохранено');return}
  case 'repFile':{const f=t.files&&t.files[0];t.value='';if(f)loadReportFile(f);return}
  case 'repDate':if(S.rep&&t.value)S.rep.date=t.value;return;
  case 'repEmp':if(S.rep)S.rep.empMap[+d.i]=t.value;return;
  case 'repCol':if(S.rep)S.rep.colMap[+d.i]=t.value;return;
  case 'zName':{const z=getZones().find(q=>q.id===d.id);if(!z)return;z.name=t.value.trim()||'Зона';saveZone(z);S._keep=true;render();return}
  case 'storeName':{const n=t.value.trim()||'Алло';saveCfg({storeName:n});toast('Сохранено');return}
  case 'avatar':{const f=t.files&&t.files[0];if(!f)return;const e=D().emps.find(x=>x.id===d.id);if(!e)return;
   const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
     const s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);e.avatar=c.toDataURL('image/jpeg',0.72);saveEmp(e);S._keep=true;render();toast('Фото обновлено')};
     im.onerror=()=>toast('Не удалось прочитать картинку');im.src=fr.result};fr.readAsDataURL(f);return}}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(t&&$('#app')&&$('#app').contains(t)&&!t.disabled)act(t.dataset.act,t)});
document.addEventListener('change',e=>{const t=e.target.closest('[data-ch]');if(t)ch(t.dataset.ch,t)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('input[data-ch]')){e.target.blur()}});
document.addEventListener('submit',e=>{if(e.target&&e.target.id==='lform'){e.preventDefault();doAuth('in')}});



/* ================= report import ================= */
const unxml=t=>String(t).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
async function unzip(buf){
 const u=new Uint8Array(buf),dv=new DataView(buf),td=new TextDecoder();let e=u.length-22;
 while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw new Error('Это не файл Excel (.xlsx)');
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={};
 for(let i=0;i<n;i++){if(dv.getUint32(p,true)!==0x02014b50)break;
  const method=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
  files[td.decode(u.subarray(p+46,p+46+nl))]={method,csz,off};p+=46+nl+el+cl}
 const read=async name=>{const f=files[name];if(!f)return null;const ln=dv.getUint16(f.off+26,true),le=dv.getUint16(f.off+28,true),st=f.off+30+ln+le,data=u.subarray(st,st+f.csz);
  if(f.method===0)return td.decode(data);
  if(typeof DecompressionStream==='undefined')throw new Error('Этот браузер не умеет открывать Excel. Обновите браузер или сохраните файл как CSV.');
  const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return td.decode(await new Response(stream).arrayBuffer())};
 return{files,read}}
const colIdx=ref=>{let n=0;for(const ch of ref.replace(/\d/g,''))n=n*26+ch.charCodeAt(0)-64;return n-1};
async function readXlsx(buf){
 const z=await unzip(buf);const ss=[];const sx=await z.read('xl/sharedStrings.xml');
 if(sx)(sx.match(/<si>[\s\S]*?<\/si>|<si\/>/g)||[]).forEach(si=>ss.push(unxml((si.match(/<t[^>]*>[\s\S]*?<\/t>/g)||[]).map(t=>t.replace(/<[^>]+>/g,'')).join(''))));
 const sheet=Object.keys(z.files).filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a,b)=>parseInt(a.replace(/\D/g,''))-parseInt(b.replace(/\D/g,'')))[0];
 if(!sheet)throw new Error('В файле нет листа с данными');
 const x=await z.read(sheet);const rows=[];
 (x.match(/<row\b[^>]*?(?:\/>|>[\s\S]*?<\/row>)/g)||[]).forEach(r=>{const rn=+((r.match(/\sr="(\d+)"/)||[0,rows.length+1])[1]);const arr=[];
  (r.match(/<c\b[^>]*?(?:\/>|>[\s\S]*?<\/c>)/g)||[]).forEach(c=>{const ref=(c.match(/\sr="([A-Z]+\d+)"/)||[])[1];if(!ref)return;const t=(c.match(/\st="(\w+)"/)||[])[1];const v=(c.match(/<v>([\s\S]*?)<\/v>/)||[])[1];let val=null;
   if(t==='s'&&v!=null)val=ss[+v];else if(t==='inlineStr')val=unxml((c.match(/<t[^>]*>([\s\S]*?)<\/t>/)||[0,''])[1]);else if((t==='str'||t==='e')&&v!=null)val=unxml(v);else if(v!=null&&v!=='')val=+v;
   arr[colIdx(ref)]=val});rows[rn-1]=arr});
 return Array.from(rows,r=>Array.from(r||[],c=>c===undefined?null:c))}
function readCsv(text){
 text=text.replace(/^﻿/,'');const first=text.split(/\r?\n/)[0]||'';const dl=(first.match(/;/g)||[]).length>=(first.match(/,/g)||[]).length&&first.includes(';')?';':(first.includes('\t')?'\t':',');
 const rows=[];let row=[],cur='',q=false;
 for(let i=0;i<text.length;i++){const ch=text[i];
  if(q){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
  else if(ch==='"')q=true;else if(ch===dl){row.push(cur);cur=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}else cur+=ch}
 if(cur!==''||row.length){row.push(cur);rows.push(row)}
 return rows.map(r=>r.map(c=>{c=c.trim();return /^-?\d+([.,]\d+)?$/.test(c)?parseFloat(c.replace(',','.')):(c===''?null:c)}))}
const normName=t=>String(t||'').toLowerCase().replace(/ё/g,'е').replace(/[іїі]/g,'и').replace(/ы/g,'и').replace(/є/g,'е').replace(/[^a-zа-я]/g,'');
function lev(a,b){const m=[];for(let i=0;i<=a.length;i++){m[i]=[i];for(let j=1;j<=b.length;j++)m[i][j]=i?0:j}
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length]}
function guessEmp(fileName){const parts=String(fileName).trim().split(/\s+/);const em=getEmps();
 const keys=[parts[1],parts[0]].filter(Boolean).map(normName);
 for(const k of keys){const hit=em.filter(e=>normName(e.name)===k);if(hit.length===1)return hit[0].id}
 for(const k of keys){const hit=em.filter(e=>{const n=normName(e.name);return n.length>=3&&k.length>=3&&lev(n,k)<=1});if(hit.length===1)return hit[0].id}
 return ''}
function parseReport(rows){
 const hi=rows.findIndex(r=>r.some(c=>/^(співробітник|сотрудник)/i.test(String(c==null?'':c).trim())));
 if(hi<0)throw new Error('Не нашёл колонку «Співробітник». Это точно отчёт по сотрудникам?');
 const H=rows[hi];const ec=H.findIndex(c=>/^(співробітник|сотрудник)/i.test(String(c==null?'':c).trim()));
 let tc=H.findIndex(c=>/^тт$/i.test(String(c==null?'':c).trim()));if(tc<0)tc=0;
 const code=parseInt((storeName().match(/\d+/)||['2043'])[0],10);
 const cols=[];for(let i=ec+1;i<H.length;i++)if(H[i]!=null&&String(H[i]).trim()!=='')cols.push(i);
 const emps=[];let total=null;
 for(let r=hi+1;r<rows.length;r++){const row=rows[r];const tt=String(row[tc]==null?'':row[tc]);const dg=tt.replace(/\D/g,'');if(!dg||parseInt(dg,10)!==code)continue;
  const vals=cols.map(i=>typeof row[i]==='number'?row[i]:(row[i]==null?null:parseFloat(String(row[i]).replace(',','.'))));
  if(/total|итог|всього|разом/i.test(tt))total=vals;else if(row[ec])emps.push({name:String(row[ec]).trim(),vals})}
 return{headers:cols.map(i=>String(H[i]).trim()),emps,total,code}}
const hKey=h=>'h'+h53(h);
const fv=(h,v)=>v==null?'—':(/%/.test(h)?Math.round(v*1000)/10+'%':(Number.isInteger(v)?nf.format(v):nf.format(Math.round(v*100)/100)));
async function loadReportFile(f){
 try{const ext=(f.name.split('.').pop()||'').toLowerCase();let rows;
  if(ext==='csv'||ext==='txt'||ext==='tsv')rows=readCsv(await f.text());
  else if(ext==='xlsx'||ext==='xlsm')rows=await readXlsx(await f.arrayBuffer());
  else{toast('Пока читаю только Excel (.xlsx) и CSV');return}
  const pr=parseReport(rows);
  const saved=(S.cfg&&S.cfg.repMap)||{},savedE=(S.cfg&&S.cfg.repEmp)||{};const kp=getKpis().filter(k=>k.kind!=='ratio');
  const colMap=pr.headers.map(h=>{const k=saved[hKey(h)];return kp.find(x=>x.id===k)?k:''});
  const empMap=pr.emps.map(e=>{const k=savedE[normName(e.name)];return getEmps().find(x=>x.id===k)?k:guessEmp(e.name)});
  S.rep=Object.assign(pr,{file:f.name,date:S.ui.date,colMap,empMap});
  S.ui.tab='enter';render();window.scrollTo(0,0)}
 catch(e){toast(e&&e.message?e.message:'Не получилось прочитать файл')}}
function viewImport(){
 const R=S.rep,em=getEmps(),kp=getKpis().filter(k=>k.kind!=='ratio');
 let h='<div class="card pbar"><h3>Отчёт из файла</h3><p class="muted" style="margin:6px 0 0">'+esc(R.file)+'</p></div>';
 if(!R.emps.length)return h+'<div class="card"><p>В файле нет строк ТТ '+R.code+'. Проверь, тот ли это файл.</p><button class="btn ghost" data-act="repCancel">Закрыть</button></div>';
 h+='<div class="card"><h3>За какой день</h3><div class="srow"><input type="date" class="grow" data-ch="repDate" value="'+R.date+'" aria-label="Дата отчёта"></div><p class="muted" style="margin:6px 0 0">Цифры за этот день заменят то, что уже введено по выбранным показателям.</p></div>';
 h+='<div class="card"><h3>Кто есть кто</h3><p class="muted" style="margin:0 0 6px">Нашёл в файле '+R.emps.length+' чел. по ТТ '+R.code+'.</p>'+R.emps.map((e,i)=>
  '<div class="srow"><span class="grow">'+esc(e.name)+'</span><select data-ch="repEmp" data-i="'+i+'" aria-label="Сотрудник для '+esc(e.name)+'"><option value="">Не загружать</option>'+em.map(x=>'<option value="'+esc(x.id)+'"'+(R.empMap[i]===x.id?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></div>').join('')+'</div>';
 h+='<div class="card"><h3>Куда занести колонки</h3><p class="muted" style="margin:0 0 6px">Несколько колонок можно отправить в один показатель, они сложатся. Остальные останутся в карточке сотрудника как справка.</p>'+
  R.headers.map((c,i)=>'<div class="srow"><div class="grow"><b>'+esc(c)+'</b><small style="display:block" class="muted">итог ТТ: '+fv(c,R.total?R.total[i]:null)+'</small></div><select data-ch="repCol" data-i="'+i+'" aria-label="Показатель для '+esc(c)+'"><option value="">Справка</option>'+kp.map(k=>'<option value="'+esc(k.id)+'"'+(R.colMap[i]===k.id?' selected':'')+'>'+esc(k.name)+'</option>').join('')+'</select></div>').join('')+'</div>';
 h+='<div class="row-gap"><button class="btn" data-act="repSave">Сохранить в приложение</button><button class="btn ghost" data-act="repCancel">Отмена</button></div>';
 return h}
function repSave(){
 const R=S.rep;if(!R)return;const dd=D();const date=R.date;let n=0;
 const mapC={};R.colMap.forEach((k,i)=>{if(k){(mapC[k]=mapC[k]||[]).push(i)}});
 R.emps.forEach((e,ri)=>{const eid=R.empMap[ri];if(!eid)return;
  for(const k in mapC){let sum=0;mapC[k].forEach(i=>{sum+=+e.vals[i]||0});setEntry(date,eid,k,Math.round(sum*100)/100)}
  saveReport(date,eid,R.headers,e.vals);n++});
 if(R.total)saveReport(date,'_store',R.headers,R.total);
 const cm=Object.assign({},(S.cfg&&S.cfg.repMap)||{}),em=Object.assign({},(S.cfg&&S.cfg.repEmp)||{});
 R.headers.forEach((h,i)=>{if(R.colMap[i])cm[hKey(h)]=R.colMap[i];else delete cm[hKey(h)]});
 R.emps.forEach((e,i)=>{if(R.empMap[i])em[normName(e.name)]=R.empMap[i]});
 saveCfg({repMap:cm,repEmp:em});
 S.ui.date=date;S.ui.ym=date.slice(0,7);S.rep=null;S._keep=true;render();toast('Загружено: '+n+' сотр.')}
function saveReport(date,eid,headers,vals){const id=date+'_'+eid,doc={d:date,e:eid,month:date.slice(0,7),h:headers.slice(),c:vals.map(v=>v==null?null:v)};
 D().reports=D().reports||{};D().reports[id]=doc;if(live())qWrite('reports/'+id,()=>S.db.doc('reports/'+id).set(clone(doc)))}
function repCard(e){
 const R=D().reports||{};let best=null;for(const id in R){const r=R[id];if(r&&r.e===e.id&&(!best||r.d>best.d))best=r}
 if(!best)return '';
 return '<div class="card"><h3>Из отчёта за '+dLabel(best.d)+'</h3><div class="grid">'+best.h.map((h,i)=>'<div><small>'+esc(h)+'</small><div style="font-weight:600" class="num-t">'+fv(h,best.c[i])+'</div></div>').join('')+'</div></div>'}

/* ================= zones (constructor) ================= */
const ZPAL=['#d9520a','#0b6fb8','#23863a','#8a4bd6','#c2386b','#0a9aa4','#b8860b','#6b7480'];
const ZU=60;
const getZones=()=>(D().zones||[]).slice().sort((a,b)=>(a.y-b.y)||(a.x-b.x));
const zdims=()=>{const c=D().cfg||{};return{cols:Math.max(4,Math.min(30,+c.zc||12)),rows:Math.max(4,Math.min(30,+c.zr||16))}};
const zEmpName=id=>{const e=getEmps().find(x=>x.id===id);return e?e.name:null};
const zNames=z=>(z.emps||[]).map(zEmpName).filter(Boolean);
const zCol=z=>ZPAL[(+z.color||0)%ZPAL.length];
function zoneSvgInner(edit){
 const d=zdims(),W=d.cols*ZU,H=d.rows*ZU;let s='';
 if(edit){for(let i=1;i<d.cols;i++)s+='<line x1="'+i*ZU+'" x2="'+i*ZU+'" y1="0" y2="'+H+'" stroke="var(--line)" stroke-width="1.5"/>';
  for(let j=1;j<d.rows;j++)s+='<line y1="'+j*ZU+'" y2="'+j*ZU+'" x1="0" x2="'+W+'" stroke="var(--line)" stroke-width="1.5"/>'}
 getZones().forEach(z=>{
  const x=z.x*ZU,y=z.y*ZU,w=z.w*ZU,h=z.h*ZU,col=zCol(z),sel=edit&&S.ui.zSel===z.id,nm=z.name||'Зона';
  const fs=Math.max(20,Math.min(30,(w-16)/Math.max(5,nm.length)*1.9)),f2=Math.round(fs*0.85);
  s+='<g data-z="'+esc(z.id)+'"><clipPath id="zc'+esc(z.id)+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="10"/></clipPath>'+
   '<rect x="'+(x+2)+'" y="'+(y+2)+'" width="'+(w-4)+'" height="'+(h-4)+'" rx="10" fill="'+col+'" fill-opacity="'+(sel?'.38':'.24')+'" stroke="'+col+'" stroke-width="'+(sel?6:3)+'"/>'+
   '<g clip-path="url(#zc'+esc(z.id)+')"><text x="'+(x+12)+'" y="'+(y+fs+8)+'" font-size="'+fs+'" font-weight="700" fill="var(--fg)">'+esc(nm)+'</text>'+
   zNames(z).map((n,i)=>'<text x="'+(x+12)+'" y="'+(y+fs+8+(i+1)*(f2+8))+'" font-size="'+f2+'" fill="var(--fg)">'+esc(n)+'</text>').join('')+'</g>'+
   (sel?'<circle data-h="1" cx="'+(x+w-16)+'" cy="'+(y+h-16)+'" r="30" fill="transparent"/><circle data-h="1" cx="'+(x+w-16)+'" cy="'+(y+h-16)+'" r="14" fill="'+col+'" stroke="var(--surface)" stroke-width="3"/>':'')+'</g>'});
 return s}
function zoneSvg(edit){const d=zdims();
 return '<svg id="zsvg" class="zplan'+(edit?' edit':'')+'" viewBox="0 0 '+d.cols*ZU+' '+d.rows*ZU+'" role="img" aria-label="План зала">'+zoneSvgInner(edit)+'</svg>'}
function viewZones(){
 const zs=getZones(),em=getEmps(),edit=!!S.ui.zEdit;
 let h='<div class="card pbar"><h3>Зал</h3><div class="row-gap"><button class="btn'+(edit?'':' ghost')+'" data-act="zEdit">'+(edit?'Готово':'Редактировать')+'</button>'+(zs.length?'<button class="btn ghost" data-act="pdfZones">PDF</button>':'')+'</div></div>';
 if(!zs.length&&!edit)return h+'<div class="card">'+emptyState('Здесь будет план зала с зонами ответственности: кто за какой участок отвечает.','<button class="btn" data-act="zEdit">Создать зоны</button>')+'</div>';
 h+='<div class="card">'+zoneSvg(edit)+(edit?'<p class="muted" style="margin:8px 0 0">Тяни зону пальцем, чтобы переместить. Потяни за кружок в углу выбранной зоны, чтобы изменить размер.</p>':'')+'</div>';
 if(edit){
  const d=zdims();const mx=zs.reduce((a,z)=>Math.max(a,z.x+z.w),4),my=zs.reduce((a,z)=>Math.max(a,z.y+z.h),4);
  const stp=(k,v,mn,mx2,l)=>'<div class="zst"><span>'+l+'</span><button class="ib" data-act="zdim" data-k="'+k+'" data-d="-1"'+(v<=mn?' disabled':'')+' aria-label="Меньше">−</button><b>'+v+'</b><button class="ib" data-act="zdim" data-k="'+k+'" data-d="1"'+(v>=mx2?' disabled':'')+' aria-label="Больше">+</button></div>';
  h+='<div class="card"><div class="row-gap"><button class="btn" data-act="zAdd">+ Добавить зону</button></div><div class="zsts">'+stp('zc',d.cols,mx,30,'Ширина зала')+stp('zr',d.rows,my,30,'Длина зала')+'</div></div>';
  const z=zs.find(q=>q.id===S.ui.zSel);
  if(z){h+='<div class="card"><h3>Зона</h3><div class="srow"><input class="grow" value="'+esc(z.name||'')+'" data-ch="zName" data-id="'+esc(z.id)+'" placeholder="Название, например «Центральный остров»" aria-label="Название зоны"></div>'+
   '<p class="muted" style="margin:8px 0 6px">Цвет</p><div class="zsw">'+ZPAL.map((c,i)=>'<button class="zc'+((+z.color||0)===i?' on':'')+'" style="background:'+c+'" data-act="zColor" data-v="'+i+'" aria-label="Цвет '+(i+1)+'"></button>').join('')+'</div>'+
   '<p class="muted" style="margin:12px 0 6px">Кто отвечает</p><div class="chips">'+(em.length?em.map(e=>'<button class="chip'+((z.emps||[]).includes(e.id)?' on':'')+'" data-act="zEmp" data-id="'+esc(e.id)+'">'+esc(e.name)+'</button>').join(''):'<span class="muted">Сначала добавь сотрудников в настройках.</span>')+'</div>'+
   '<div class="row-gap" style="margin-top:14px"><button class="btn '+(S.arm==='zdel'+z.id?'danger':'ghost')+'" data-act="zDel">'+(S.arm==='zdel'+z.id?'Точно удалить':'Удалить зону')+'</button></div></div>'}
  else if(zs.length)h+='<div class="note">Нажми на зону на плане, чтобы изменить название, цвет и сотрудников.</div>'}
 else{
  h+='<div class="card"><h3>Кто где</h3>'+zs.map(z=>'<div class="srow"><i class="zdot" style="background:'+zCol(z)+'"></i><div class="grow"><b>'+esc(z.name||'Зона')+'</b>'+
    '<div class="chips" style="margin-top:6px">'+((z.emps||[]).map(id=>em.find(e=>e.id===id)).filter(Boolean).map(e=>'<button class="chip" data-act="emp" data-id="'+esc(e.id)+'">'+esc(e.name)+'</button>').join('')||'<span class="muted">Никто не назначен</span>')+'</div></div></div>').join('');
  const used=new Set();zs.forEach(z=>(z.emps||[]).forEach(i=>used.add(i)));const free=em.filter(e=>!used.has(e.id));
  if(free.length)h+='<p class="muted" style="margin:12px 0 0">Без зоны: '+free.map(e=>esc(e.name)).join(', ')+'</p>';
  h+='</div>'}
 return h}
let zd=null;
function zpt(svg,ev){const r=svg.getBoundingClientRect(),vb=svg.viewBox.baseVal;return{x:(ev.clientX-r.left)*vb.width/r.width,y:(ev.clientY-r.top)*vb.height/r.height}}
document.addEventListener('pointerdown',e=>{
 const svg=e.target.closest&&e.target.closest('svg.zplan.edit');if(!svg)return;
 const g=e.target.closest('[data-z]');
 if(!g){if(S.ui.zSel){S.ui.zSel=null;S.arm=null;S._keep=true;render()}return}
 const z=getZones().find(q=>q.id===g.dataset.z);if(!z)return;
 const handle=!!e.target.closest('[data-h]')&&S.ui.zSel===z.id;
 S.ui.zSel=z.id;const p=zpt(svg,e);
 zd={z,svg,mode:handle?'size':'move',sx:p.x,sy:p.y,ox:z.x,oy:z.y,ow:z.w,oh:z.h,moved:false,id:e.pointerId};
 try{svg.setPointerCapture(e.pointerId)}catch(_){}
 e.preventDefault();svg.innerHTML=zoneSvgInner(true)});
document.addEventListener('pointermove',e=>{
 if(!zd||e.pointerId!==zd.id)return;const d=zdims(),p=zpt(zd.svg,e);
 const dx=Math.round((p.x-zd.sx)/ZU),dy=Math.round((p.y-zd.sy)/ZU),z=zd.z;let ch=false;
 if(zd.mode==='move'){const nx=Math.max(0,Math.min(d.cols-z.w,zd.ox+dx)),ny=Math.max(0,Math.min(d.rows-z.h,zd.oy+dy));if(nx!==z.x||ny!==z.y){z.x=nx;z.y=ny;ch=true}}
 else{const nw=Math.max(1,Math.min(d.cols-z.x,zd.ow+dx)),nh=Math.max(1,Math.min(d.rows-z.y,zd.oh+dy));if(nw!==z.w||nh!==z.h){z.w=nw;z.h=nh;ch=true}}
 if(ch){zd.moved=true;zd.svg.innerHTML=zoneSvgInner(true)}});
function zEnd(e){if(!zd||e.pointerId!==zd.id)return;const z=zd.z,m=zd.moved;zd=null;if(m)saveZone(z);S.arm=null;S._keep=true;render()}
document.addEventListener('pointerup',zEnd);document.addEventListener('pointercancel',zEnd);
function zAdd(){const dd=D(),d=zdims();dd.zones=dd.zones||[];const w=Math.min(4,d.cols),h=Math.min(3,d.rows);let px=0,py=0,found=false;
 const hit=(x,y)=>dd.zones.some(z=>x<z.x+z.w&&x+w>z.x&&y<z.y+z.h&&y+h>z.y);
 for(let y=0;y<=d.rows-h&&!found;y++)for(let x=0;x<=d.cols-w&&!found;x++)if(!hit(x,y)){px=x;py=y;found=true}
 const z={id:nid('z'),name:'Зона '+(dd.zones.length+1),x:px,y:py,w,h,color:dd.zones.length%ZPAL.length,emps:[]};
 dd.zones.push(z);if(!S.demo)S.zones=dd.zones;saveZone(z);S.ui.zSel=z.id;S._keep=true;render()}
async function pdfZones(){
 await fontsReady();const zs=getZones(),d=zdims();
 const c=pdfFrame('Зоны ответственности','Расстановка на '+dLabel(dstr(new Date())),(g,W,H)=>{
  const n=zs.length,listH=64*(n+2)+60,availH=Math.max(500,Math.min(1000,H-310-listH-120));
  const cell=Math.min(1100/d.cols,availH/d.rows),pw=cell*d.cols,ph=cell*d.rows,ox=70+(1100-pw)/2,oy=310;
  g.fillStyle='#f2f4f7';g.fillRect(ox,oy,pw,ph);g.strokeStyle='#d8dee6';g.lineWidth=2;g.strokeRect(ox,oy,pw,ph);
  zs.forEach(z=>{const x=ox+z.x*cell,y=oy+z.y*cell,w=z.w*cell,h=z.h*cell,col=zCol(z);
   g.fillStyle=col+'38';g.fillRect(x,y,w,h);g.strokeStyle=col;g.lineWidth=4;g.strokeRect(x+2,y+2,w-4,h-4);
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.textAlign='left';g.textBaseline='alphabetic';
   const fs=Math.max(16,Math.min(34,cell*0.42));g.fillStyle='#14181f';g.font=F(700,fs);g.fillText(z.name||'Зона',x+10,y+fs+6);
   g.font=F(500,Math.round(fs*0.85));zNames(z).forEach((nm,i)=>g.fillText(nm,x+10,y+fs+6+(i+1)*(fs*0.85+8)));g.restore()});
  const rows=zs.map(z=>[{t:z.name||'Зона',b:1,c:zCol(z)},{t:zNames(z).join(', ')||'—'}]);
  let y=drawTable(g,70,oy+ph+50,[{t:'Зона',w:380},{t:'Сотрудники',w:720}],rows);
  const used=new Set();zs.forEach(z=>(z.emps||[]).forEach(i=>used.add(i)));const free=getEmps().filter(e=>!used.has(e.id));
  if(free.length){g.fillStyle='#6b7480';g.font=F(500,24);g.textAlign='left';g.fillText('Без зоны: '+free.map(e=>e.name).join(', '),70,y+40)}});
 savePdf(c,'Зоны ответственности '+dstr(new Date())+'.pdf')}

/* ================= PDF ================= */
const F=(w,s)=>w+' '+s+'px Onest, Arial, sans-serif';
const GREEN='#127a3c',AMB='#9a6200',RED='#c0292f';
const stCol=st=>st==='good'?GREEN:st==='warn'?AMB:st==='bad'?RED:'#6b7480';
function fit(g,t,w){t=String(t);if(g.measureText(t).width<=w)return t;while(t.length>1&&g.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'}
function drawTable(g,x,y,cols,rows){const rh=64;const tw=cols.reduce((s,c)=>s+c.w,0);
 g.fillStyle='#edf0f4';g.fillRect(x,y,tw,rh-8);g.fillStyle='#4a5360';g.font=F(600,22);g.textBaseline='middle';
 let cx=x;cols.forEach(c=>{g.textAlign=c.al==='r'?'right':'left';g.fillText(c.t,c.al==='r'?cx+c.w-14:cx+14,y+(rh-8)/2);cx+=c.w});y+=rh;
 rows.forEach(r=>{cx=x;cols.forEach((c,i)=>{const cell=r[i];g.fillStyle=cell.c||'#14181f';g.font=F(cell.b?700:500,26);g.textAlign=c.al==='r'?'right':'left';
   g.fillText(fit(g,cell.t,c.w-28),c.al==='r'?cx+c.w-14:cx+14,y+rh/2-4);cx+=c.w});
  g.strokeStyle='#e1e5ea';g.lineWidth=2;g.beginPath();g.moveTo(x,y+rh-4);g.lineTo(x+tw,y+rh-4);g.stroke();y+=rh});
 return y}
function pdfFrame(title,sub,draw){
 const W=1240,H=1754,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.textBaseline='alphabetic';g.textAlign='left';
 g.fillStyle='#14181f';g.font=F(700,40);g.fillText(storeName()+' · показатели',70,100);
 g.fillStyle='#6b7480';g.font=F(500,24);g.fillText(sub,70,142);
 g.textAlign='right';g.fillText('Сформировано '+dLabel(dstr(new Date())),W-70,100);g.textAlign='left';
 g.strokeStyle='#14181f';g.lineWidth=3;g.beginPath();g.moveTo(70,172);g.lineTo(W-70,172);g.stroke();
 g.fillStyle='#14181f';g.font=F(700,56);g.fillText(title,70,262);
 draw(g,W,H);return c}
function toPdfBlob(c){const url=c.toDataURL('image/jpeg',0.92);const bin=atob(url.split(',')[1]);const jpg=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)jpg[i]=bin.charCodeAt(i);
 const enc=new TextEncoder();const parts=[];let off=0;const offs=[];const push=u=>{parts.push(u);off+=u.length};const s=t=>push(enc.encode(t));
 s('%PDF-1.4\n');offs[1]=off;s('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
 offs[2]=off;s('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
 offs[3]=off;s('3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n');
 offs[4]=off;s('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+c.width+' /Height '+c.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');push(jpg);s('\nendstream\nendobj\n');
 const ct='q 595 0 0 842 0 0 cm /Im0 Do Q';offs[5]=off;s('5 0 obj\n<< /Length '+ct.length+' >>\nstream\n'+ct+'\nendstream\nendobj\n');
 const xo=off;let x='xref\n0 6\n0000000000 65535 f \n';for(let i=1;i<=5;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
 s(x+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xo+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}
async function savePdf(c,name){
 if(!S.dl){toast('Сохранение файлов здесь недоступно');return}
 try{await S.dl.save({filename:name,data:toPdfBlob(c)});toast('Файл сохранён')}
 catch(e){if(e&&e.code==='declined')return;toast(e&&e.code==='host_unavailable'?'Откройте приложение в браузере или на компьютере, чтобы сохранить файл':'Не удалось сохранить файл')}}
async function fontsReady(){try{await Promise.all([document.fonts.load('700 30px Onest'),document.fonts.load('500 26px Onest'),document.fonts.load('600 22px Onest')])}catch(e){}}
const COLS=[{t:'Показатель',w:340},{t:'План',w:130,al:'r'},{t:'Факт',w:130,al:'r'},{t:'Выполнено',w:150,al:'r'},{t:'Осталось',w:130,al:'r'},{t:'Прогноз',w:130,al:'r'},{t:'Прошл. мес.',w:90,al:'r'}];
function kpiRows(cs){return cs.map(x=>{const c=x.c,ra=x.k.kind==='ratio';return[{t:x.k.name,b:1},{t:c.plan>0?fmt(c.plan):'—'},{t:fmt(c.fact)},{t:pc(c.pct),c:stCol(c.st),b:1},{t:ra?'—':(c.remaining==null?'—':fmt(c.remaining))},{t:ra?'—':(c.plan>0&&c.forecast!=null?fmt(c.forecast):'—')},{t:c.hasPrev?fmt(c.prev):'—'}]})}
async function pdfEmp(id){
 const e=getEmps().find(x=>x.id===id);if(!e)return;await fontsReady();
 const ym=S.ui.ym;const kp=getKpis();const cs=kp.map(k=>({k,c:calc(k,e.id,'month',ym,'')}));
 const R=rank('month',ym,'');const place=R.findIndex(r=>r.e.id===e.id)+1;const me=R[place-1];
 const c=pdfFrame(e.name,'Отчёт за '+mLabel(ym).toLowerCase()+(ym===ymOf(new Date())?', на '+dLabel(dstr(new Date())):''),(g,W,H)=>{
  const y=drawTable(g,70,310,COLS,kpiRows(cs));
  g.textAlign='left';g.fillStyle='#14181f';g.font=F(700,30);g.fillText('Итого',70,y+70);
  g.font=F(500,28);g.fillStyle='#14181f';
  g.fillText('Среднее выполнение плана: '+pc(me.score)+(me.fscore!=null?'  ·  прогноз к концу месяца: '+pc(me.fscore):''),70,y+120);
  g.fillText('Место в рейтинге магазина: '+place+' из '+R.length,70,y+166);
  g.font=F(500,22);g.fillStyle='#6b7480';
  g.fillText('Цвет процента: зелёный — прогноз 100% и выше, жёлтый — 80–99%, красный — ниже 80%.',70,H-110);
  g.fillText('Осталось и прогноз считаются по календарным дням. «Прошл. мес.» — тот же период прошлого месяца.',70,H-76)});
 savePdf(c,'Показатели '+e.name+' '+ym+'.pdf')}
async function pdfStore(){
 await fontsReady();const ym=S.ui.ym;const kp=getKpis();const cs=kp.map(k=>({k,c:calc(k,null,'month',ym,'')}));const R=rank('month',ym,'');
 const c=pdfFrame('Магазин','Сводка за '+mLabel(ym).toLowerCase()+(ym===ymOf(new Date())?', на '+dLabel(dstr(new Date())):''),(g,W,H)=>{
  let y=drawTable(g,70,310,COLS,kpiRows(cs));
  g.textAlign='left';g.fillStyle='#14181f';g.font=F(700,34);g.fillText('Рейтинг сотрудников',70,y+80);
  const cols2=[{t:'№',w:90},{t:'Сотрудник',w:560},{t:'Выполнение плана',w:230,al:'r'},{t:'Прогноз',w:220,al:'r'}];
  const rows=R.map((r,i)=>[{t:String(i+1),b:1},{t:r.e.name,b:1},{t:pc(r.score),c:stCol(r.st),b:1},{t:pc(r.fscore)}]);
  drawTable(g,70,y+110,cols2,rows);
  g.font=F(500,22);g.fillStyle='#6b7480';g.textAlign='left';g.fillText('Цвет процента: зелёный — прогноз 100% и выше, жёлтый — 80–99%, красный — ниже 80%.',70,H-76)});
 savePdf(c,'Показатели магазина '+ym+'.pdf')}

/* ================= boot ================= */
render();
startAuth();
if('serviceWorker' in navigator){navigator.serviceWorker.getRegistrations().then(r=>r.forEach(x=>x.unregister())).catch(()=>{});if(window.caches)caches.keys().then(k=>k.forEach(n=>caches.delete(n))).catch(()=>{})}
})();
