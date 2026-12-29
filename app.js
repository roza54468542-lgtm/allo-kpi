const APP_VER='v70';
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
let tt;function toast(m){if(typeof TGA!=='undefined'&&TGA&&TGA.sentAt&&Date.now()-TGA.sentAt<1500&&/сохран/i.test(m)){m='Файл отправлен в чат с ботом';TGA.sentAt=0}const el=$('#toast');if(!el)return;el.textContent=m;el.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('on'),2400)}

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
 {id:'servpct',name:'Сервисы, %',group:'Сервисы',kind:'pct'},
 {id:'servuah',name:'Сервисы, грн',group:'Сервисы',kind:'sum',unit:'грн'},
 {id:'arx',name:'Страховка Арх',group:'Страхование',kind:'sum'},
 {id:'vuso',name:'Страховка ВУСО',group:'Страхование',kind:'sum'}];
const NOW0=new Date();
const S={db:null,dl:null,err:null,loaded:{cfg:false,emps:false,kpis:false,plans:false,entries:false},
 cfg:{},reports:{},rep:null,zones:[],notes:[],sched:{},schS:{},tasks:[],tdone:{},botu:[],emps:[],kpis:[],plans:{},entries:{},srv:{},srvPlans:{},demo:false,demoData:null,
 unlocked:false,buf:'',lstep:'enter',first:'',lerr:'',remember:true,arm:null,dirty:false,user:null,authReady:false,authBusy:false,
 ui:{zEdit:false,zSel:null,tab:'home',mode:'month',ym:ymOf(NOW0),date:dstr(NOW0),emp:null,eEmp:null,chip:null,set:null,planYm:ymOf(NOW0),planScope:'store',pinMsg:''},
 skin:ls.get('akpi-skin')||'auto'};
applySkin(S.skin);
const D=()=>S.demo?S.demoData:S;
const getEmps=()=>D().emps.filter(e=>e.active!==false).slice().sort((a,b)=>(a.order||0)-(b.order||0)||String(a.name).localeCompare(String(b.name),'ru'));
const getKpis=()=>D().kpis.slice().sort((a,b)=>(a.order||0)-(b.order||0));
const storeName=()=>(D().cfg&&D().cfg.storeName)||'Алло';
const allLoaded=()=>Object.keys(S.loaded).every(k=>S.loaded[k]);

/* ================= calculations ================= */
function agg(k,empId,from,to){const E=D().entries;let a=0,b=0;
 if(k.cum){const last={};for(const id in E){const x=E[id];if(!x||!x.v||x.d<from||x.d>to)continue;if(empId&&x.e!==empId)continue;if(!(k.id in x.v)&&!((k.id+'__b') in x.v))continue;const L=last[x.e];if(!L||x.d>L.d)last[x.e]={d:x.d,a:+x.v[k.id]||0,b:+x.v[k.id+'__b']||0}}
  for(const e in last){a+=last[e].a;b+=last[e].b}return{a,b}}
 for(const id in E){const x=E[id];if(!x||x.d<from||x.d>to)continue;if(empId&&x.e!==empId)continue;const r=x.v;if(!r)continue;a+=+r[k.id]||0;b+=+r[k.id+'__b']||0}
 return{a,b}}
const isR=k=>k.kind==='ratio'||k.kind==='pct';
const fmtK=(k,v)=>v==null?'—':(k.kind==='pct'?fmt(v)+'%':fmt(v));
const factOf=(k,empId,from,to)=>{const x=agg(k,empId,from,to);return {f:k.kind==='pct'?(x.b>0?100*x.a/x.b:0):isR(k)?(x.b>0?x.a/x.b:0):x.a,has:x.a>0||x.b>0}};
function planDoc(ym){const P=D().plans;if(P[ym])return P[ym];const ks=Object.keys(P).filter(x=>x<ym).sort();return ks.length?P[ks[ks.length-1]]:{}}
const planRaw=(ym,scope,kid)=>{const p=planDoc(ym);return scope==='store'?(p.store&&p.store[kid]):(p.emp&&p.emp[scope]&&p.emp[scope][kid])};
function getPlan(ym,empId,k){const days=dim(ym);
 const norm=r=>{if(!r)return null;let m=+r.m||0,d=+r.d||0;if(isR(k)){const t=m||d;return t>0?{m:t,d:t}:null}
  if(!m&&d)m=d*days;if(!d&&m)d=m/days;return m>0?{m,d}:null};
 if(empId)return norm(planRaw(ym,empId,k.id));
 const s=norm(planRaw(ym,'store',k.id));if(s)return s;
 let m=0,d=0,t=0,c=0;for(const e of getEmps()){const r=norm(planRaw(ym,e.id,k.id));if(r){m+=r.m;d+=r.d;t+=r.m;c++}}
 if(!c)return null;return isR(k)?{m:t/c,d:t/c}:{m,d}}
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
 if(isR(k)){if(mode==='month')forecast=fact}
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
/* мини-приложение в Telegram: вход без пароля, файлы бот присылает в чат */
const TGA=(()=>{try{const w=window.Telegram&&window.Telegram.WebApp;return w&&w.initData?w:null}catch(e){return null}})(),TG_SRV='https://allo-kpi.netlify.app/mini/';
async function tgPost(path,o){const f=new FormData();f.append('d',TGA.initData);for(const k in o||{})f.append(k,o[k]);const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);try{const r=await fetch(TG_SRV+path,{method:'POST',body:f,signal:c.signal}),j=await r.json().catch(()=>({}));return Object.assign(j,{st:r.status,ok:r.ok})}catch(e){return{st:0}}finally{clearTimeout(t)}}
if(TGA)DL.save=async({filename,data})=>{if(data.size>45e5){toast('Файл слишком большой для чата');throw{code:'declined'}}toast('Отправляю в чат…');const r=await tgPost('file',{name:filename,file:data});if(!r.ok){toast(r.st===401?'Закрой приложение и открой его из бота заново':'Не удалось отправить файл в чат');throw{code:'declined'}}TGA.sentAt=Date.now()};
const TG_ERR={401:'Telegram не подтвердил вход. Закрой приложение и открой его из бота заново.',403:'Доступ ещё не подтверждён. Нажми «Старт» в боте, потом подтверди себя в приложении: Настройки → Бот в Telegram. Или войди по почте.',0:'Нет связи с сервером бота. Проверь интернет или войди по почте.'};
let tgTry=false;
async function tgLogin(){tgTry=true;const r=await tgPost('auth');if(r.name)S.tgName=r.name;
 if(!r.ok){S.lerr=TG_ERR[r.st]||'Сервер бота не ответил. Попробуй ещё раз или войди по почте.';S.authReady=true;render();return}
 const A=firebase.auth(),go=()=>withTimeout(A.signInWithEmailAndPassword(r.email,r.pass),12000);
 try{await go()}catch(e){try{await withTimeout(A.setPersistence(firebase.auth.Auth.Persistence.NONE),5000);await go()}catch(x){S.lerr='Вход не завершился. Закрой приложение и открой ещё раз.';S.authReady=true;render()}}}
async function tgCheck(u){if(!/^tg-/.test(u.email||''))return;const r=await tgPost('auth');if(r.name){S.tgName=r.name;if(S.ui.tab==='set')rr()}if(r.st===403)firebase.auth().signOut()}
/* Telegram на компьютере открывает узкое окно: разворачиваем, чтобы был вид как в браузере */
const TGPC=!!TGA&&!/^(android|android_x|ios)$/.test(TGA.platform||''),tgCanFull=()=>{try{return TGPC&&TGA.isVersionAtLeast('8.0')}catch(e){return false}};
let tgAuto=false;
function tgFull(on){try{on?TGA.requestFullscreen():TGA.exitFullscreen()}catch(e){toast('Telegram не дал развернуть окно. Обнови Telegram.')}}
function tgFullStart(){if(!tgCanFull())return;let no=false;try{no=localStorage.getItem('tg_win')==='1'}catch(e){}
 TGA.onEvent('fullscreenChanged',()=>{tgAuto=false;rr()});TGA.onEvent('fullscreenFailed',()=>{if(tgAuto)tgAuto=false;else toast('Telegram не дал развернуть окно. Обнови Telegram.')});
 if(!no&&!TGA.isFullscreen){tgAuto=true;tgFull(true)}}
function tgStart(){if(!TGA)return;const t=f=>{try{f()}catch(e){}};t(()=>TGA.ready());t(()=>TGA.expand());t(()=>TGA.disableVerticalSwipes());t(tgFullStart);
 const back=()=>{const x=document.querySelector('.cpov [data-v="x"],.cpov [data-cp="x"]')||document.querySelector('.setback');if(x)return x.click();if(S.ui.qa){S.ui.qa=null;return render()}const b=document.querySelector('.tabs [data-v="home"]');if(b)b.click()};t(()=>TGA.BackButton.onClick(back));
 let on=null,bg='';const upd=()=>{const v=!!document.querySelector('.cpov')||(S.unlocked&&(S.ui.tab!=='home'||!!S.ui.qa));if(v!==on){on=v;t(()=>v?TGA.BackButton.show():TGA.BackButton.hide())}
  const m=getComputedStyle(document.body).backgroundColor.match(/\d+/g);if(m){const h='#'+m.slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join('');if(h!==bg){bg=h;t(()=>TGA.setHeaderColor(h));t(()=>TGA.setBackgroundColor(h));t(()=>TGA.setBottomBarColor(h))}}};
 let q=0;new MutationObserver(()=>{if(!q)q=requestAnimationFrame(()=>{q=0;upd()})}).observe(document.body,{childList:true,subtree:true});upd()}
S.dl=DL;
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
 setTimeout(()=>{if(!S.authReady){S.authReady=true;S.lerr='Вход отвечает слишком долго. Проверьте интернет, отключите VPN или блокировщик рекламы и обновите страницу.';render()}},TGA?45000:8000);
 firebase.auth().onAuthStateChanged(u=>{if(TGA&&!u&&!started&&!tgTry){tgLogin();return}S.authReady=true;S.authBusy=false;
  if(u){S.user=u;S.unlocked=true;S.lerr='';if(!started){started=true;initDb(makeDb());if(TGA&&!tgTry)tgCheck(u)}render()}
  else{if(started){location.reload();return}S.user=null;S.unlocked=false;render()}})}

function ensureSvc(){if(S.demo||!live()||(S.cfg&&S.cfg.svcSeeded2)||!S.kpis.length)return;
 const q=S.kpis.find(x=>x.id==='servqty');if(q){S.kpis=S.kpis.filter(x=>x.id!=='servqty');delKpiDb(q.id)}
 if(!S.kpis.some(x=>x.id==='servuah')){const k={id:'servuah',name:'Сервисы, грн',group:'Сервисы',kind:'sum',unit:'грн',order:S.kpis.length};S.kpis.push(k);saveKpi(k)}saveCfg({svcSeeded2:true})}
function ensurePct(){if(S.demo||!live()||(S.cfg&&S.cfg.pctSeeded)||!S.kpis.length)return;if(!S.kpis.some(k=>k.id==='servpct')){const k={id:'servpct',name:'Сервисы, %',group:'Сервисы',kind:'pct',order:S.kpis.length};S.kpis.push(k);saveKpi(k)}saveCfg({pctSeeded:true})}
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
 const done=k=>{S.loaded[k]=true;if(allLoaded()){clearTimeout(timer);if(S.err==='slow')S.err=null;seedIfEmpty();ensurePct();ensureSvc()}
  if(!S.unlocked||k!=='cfg'||true)rr()};
 db.doc('app/config').onSnapshot(s=>{S.cfg=s.exists?Object.assign({},s.data()):{};done('cfg')},fail);
 db.collection('employees').onSnapshot(q=>{S.emps=q.docs.map(d=>Object.assign({id:d.id},d.data()));done('emps')},fail);
 db.collection('kpis').onSnapshot(q=>{S.kpis=q.docs.map(d=>Object.assign({id:d.id},d.data()));done('kpis')},fail);
 db.collection('plans').onSnapshot(q=>{const m={},sv={};q.docs.forEach(d=>{m[d.id]=d.data();sv[d.id]=1});
  for(const ym in planPend)if(planPend[ym]&&S.plans[ym])m[ym]=clone(S.plans[ym]);
  S.plans=m;S.srvPlans=sv;done('plans')},fail);
 db.collection('reports').where('month','>=',addMonth(ymOf(new Date()),-7)).onSnapshot(q=>{const m={};q.docs.forEach(d=>{m[d.id]=d.data()});S.reports=m;rr()},e=>diag('reports',e));
 db.collection('zones').onSnapshot(q=>{if(zd)return;S.zones=q.docs.map(d=>Object.assign({id:d.id},d.data()));if(S.ui.tab==='zones'&&$('#zsvg')&&!S.dirty){zRefresh();zFull()}else rr()},e=>diag('zones',e));
 db.collection('sched').onSnapshot(q=>{const m={},sv={};q.docs.forEach(d=>{m[d.id]=d.data();sv[d.id]=1});S.sched=m;S.schS=sv;if(S.ui.tab==='home'||(S.ui.tab==='set'&&['sched','walk'].includes(S.ui.set)))rr()},e=>diag('sched',e));
 const tkr=()=>{if(!S.ui.tkE&&(S.ui.tab==='home'||(S.ui.tab==='set'&&['tasks','bot'].includes(S.ui.set))))rr()};
 db.collection('tasks').onSnapshot(q=>{S.tasks=q.docs.map(d=>Object.assign({id:d.id},d.data()));tkr()},e=>diag('tasks',e));
 {const t=dstr(new Date());db.doc('tdone/'+t).onSnapshot(s=>{if(s.exists)S.tdone[t]=Object.assign({},s.data());else delete S.tdone[t];tkr()},e=>diag('tdone',e))}
 db.collection('botusers').onSnapshot(q=>{S.botu=q.docs.map(d=>Object.assign({id:d.id},d.data()));tkr()},e=>diag('bot',e));
 db.collection('notes').onSnapshot(q=>{S.notes=q.docs.map(d=>Object.assign({id:d.id},d.data()));if(S.ui.tab==='set'&&S.ui.set==='walk')rr();},e=>diag('notes',e));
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
 const MP={nastroyki:30,mnp:12,nkp:20,lifecell:25,kyivstar:25,tovary:2.4,servpct:55,servuah:15000,arx:8,vuso:6};
 const fac=[1.15,0.95,0.75,0.5];
 const plans={};const cur=ymOf(new Date());
 [addMonth(cur,-2),addMonth(cur,-1),cur].forEach(ym=>{const p={store:{},emp:{}};
  kpis.forEach(k=>{if(isR(k)){p.store[k.id]={m:MP[k.id]}}else p.store[k.id]={m:Math.round(MP[k.id]*4*0.9)}});
  emps.forEach(e=>{p.emp[e.id]={};kpis.forEach(k=>{p.emp[e.id][k.id]={m:isR(k)?MP[k.id]:Math.round(MP[k.id]*0.9)}})});plans[ym]=p});
 const entries={};const today=dstr(new Date());let ds=addMonth(cur,-2)+'-01';
 while(ds<=today){emps.forEach((e,i)=>{const v={};kpis.forEach(k=>{
   if(k.kind==='pct'){const checks=Math.round(4+rnd()*8);v[k.id]=Math.round(checks*(0.3+rnd()*0.45*fac[i]));v[k.id+'__b']=checks}
   else if(isR(k)){const checks=Math.round(3+rnd()*6);v[k.id]=Math.round(checks*(1.7+rnd()*1.1*fac[i]));v[k.id+'__b']=checks}
   else{const mean0=MP[k.id]*0.9/30*fac[i]*(0.9+rnd()*0.35);v[k.id]=Math.max(0,Math.round(mean0*(0.2+rnd()*1.8)));if(k.unit)v[k.id]=Math.round(v[k.id]/10)*10}});
   entries[ds+'_'+e.id]={d:ds,e:e.id,month:ds.slice(0,7),v}});
  ds=addDay(ds,1)}
 const WHO={'Іван':'de0','Артем':'de1','Ілля':'de2','Ян':'de3'};const scene=PLAN_SCENE.map(ps=>({id:zid(ps.k),pk:ps.k,kind:'obj',t:ps.t,name:ps.name,pts:areaPts(ps.r),emp:'',fill:ps.fill}));
 const zones=scene.concat(PLAN_AREAS.map(pa=>({id:zaid(pa.k),pk:pa.k,kind:'zone',name:pa.name,pts:areaPts(pa.r),emp:WHO[pa.who]})).concat(PLAN_ZONES.map(pz=>({id:zid(pz.k),pk:pz.k,kind:'obj',t:'furn',name:pz.name,pts:pz.pts.slice(),emp:''}))));
 emps.forEach((e,i)=>{e.zcol=i});
 return{emps,kpis,plans,entries,zones,notes:[],sched:{},tasks:[],tdone:{},cfg:{storeName:'Демо'}}}

/* ================= small ui parts ================= */
const ICON={
 contest:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6M10 17h4"/>',
 home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 enter:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
 people:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c3 .2 5 2.2 5 5.8"/>',
 zones:'<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/>',
 kpi:'<path d="M5 20V11M12 20V4M19 20v-6"/>',plan:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9"/>',look:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M12 3.5a8.5 8.5 0 0 1 0 17z"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 bell:'<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5h4"/>',
 send:'<path d="M20.5 4L3.5 11l5.5 2.2L17 7.5l-5.6 7.2 5.8 4.3z"/>',
 photo:'<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.4"/>',
 plan2:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4M8 14h3M14 14h2M8 17h3"/>',
 check:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12.5l3 3 5-6.5"/>',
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
 h+=tkHome()+scHome();
 if(!withPlan.length)h+='<div class="note">Планы на этот период не заданы, поэтому проценты и цвета не считаются. '+goSet('plans','Задать планы')+'</div>';
 else if(!anyData)h+='<div class="note">Данных за период пока нет. Внеси продажи кнопкой «+» или в Настройки → Ввод данных.</div>';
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
 h+=trendCard(kk,em,ym);
 // pdf
 if(mode==='month')h+='<div class="row-gap"><button class="btn ghost" data-act="pdfStore"'+(S.dl?'':' disabled')+'>Скачать PDF по магазину</button>'+(S.dl?'':'<small>Сохранение файлов здесь недоступно.</small>')+'</div>';
 return h}
function trendCard(kk,em,ym){
 const ratio=isR(kk),last=dim(ym),now=new Date(),cur=ymOf(now),to=ym===cur?now.getDate():(ym<cur?last:0);
 const tm=S.ui.tmode==='emp'?'emp':'store';
 const mk=(eid)=>{const pts=[];for(let d=1;d<=to;d++){const ds=ym+'-'+pad(d);const r=ratio?factOf(kk,eid,ds,ds):factOf(kk,eid,ym+'-01',ds);if(ratio){if(r.has)pts.push([d,r.f])}else pts.push([d,r.f])}return pts};
 const series=tm==='emp'?em.map(e=>({n:e.name,c:empColor(e.id),p:mk(e.id)})):[{n:'Магазин',c:'var(--accent)',p:mk(null)}];
 let plan=null;if(tm==='emp'){const ps=em.map(e=>getPlan(ym,e.id,kk)).filter(Boolean);if(ps.length)plan=ps.reduce((a,q)=>a+q.m,0)/ps.length}else{const P=getPlan(ym,null,kk);plan=P?P.m:null}
 let tgt=[];if(plan>0){if(ratio)tgt=[[1,plan],[last,plan]];else tgt=[[1,plan/last],[last,plan]]}
 let fc=null;const sp=series[0].p;if(!ratio&&tm==='store'&&to>0&&to<last&&sp.length){const v=sp[sp.length-1][1];fc=[[to,v],[last,v/to*last]]}
 const all=[].concat(...series.map(x=>x.p),tgt,fc||[]);
 let h='<div class="card"><h3>Динамика месяца</h3><div class="seg" role="group" aria-label="Что показывать"><button class="chip'+(tm==='store'?' on':'')+'" data-act="tmode" data-v="store">Магазин</button><button class="chip'+(tm==='emp'?' on':'')+'" data-act="tmode" data-v="emp">Сотрудники</button></div>';
 if(!all.length||to<1)return h+'<p class="muted" style="margin:10px 0 0">Данных за этот месяц пока нет.</p></div>';
 const W=640,H=260,L=56,R=14,T=14,B=32;let ymax=Math.max(0.0001,...all.map(q=>q[1]))*1.1,ymin=0;
 if(ratio){const mn=Math.min(...all.map(q=>q[1]));ymin=Math.max(0,mn-(ymax-mn)*0.25);if(ymax-ymin<0.0001)ymax=ymin+1}
 const X=d=>L+(d-1)/Math.max(1,last-1)*(W-L-R),Y=v=>T+(1-(v-ymin)/(ymax-ymin))*(H-T-B);
 const path=a=>a.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('');
 let g='';for(let i=0;i<=4;i++){const v=ymin+(ymax-ymin)*i/4,y=Y(v);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="var(--line)" stroke-width="1"/><text x="'+(L-6)+'" y="'+(y+4).toFixed(1)+'" text-anchor="end" font-size="15" fill="var(--muted)">'+fmt(v)+'</text>'}
 const step=last>28?5:(last>20?3:2);for(let d=1;d<=last;d+=1){if(d===1||d%step===0||d===last)g+='<text x="'+X(d).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="15" fill="var(--muted)">'+d+'</text>'}
 if(ym===cur)g+='<line x1="'+X(to).toFixed(1)+'" x2="'+X(to).toFixed(1)+'" y1="'+T+'" y2="'+(H-B)+'" stroke="var(--line)" stroke-dasharray="2 3"/>';
 if(tgt.length)g+='<path d="'+path(tgt)+'" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="6 5"><title>'+(ratio?'Цель':'План: темп')+'</title></path>';
 if(fc)g+='<path d="'+path(fc)+'" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"><title>Прогноз на конец месяца: '+fmt(fc[1][1])+'</title></path>';
 series.forEach(x=>{if(!x.p.length)return;g+='<path d="'+path(x.p)+'" fill="none" stroke="'+x.c+'" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';
  x.p.forEach(q=>{g+='<circle cx="'+X(q[0]).toFixed(1)+'" cy="'+Y(q[1]).toFixed(1)+'" r="'+(x.p.length>16?2:3)+'" fill="'+x.c+'"><title>'+esc(x.n)+', '+q[0]+'-е: '+fmt(q[1])+'</title></circle>'})});
 h+='<svg class="trend" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Динамика показателя '+esc(kk.name)+' по дням" style="width:100%;height:auto;margin-top:8px">'+g+'</svg>';
 const leg=[];if(tm==='emp')series.forEach(x=>leg.push('<span><i style="background:'+x.c+'"></i>'+esc(x.n)+'</span>'));
 else{leg.push('<span><i style="background:var(--accent)"></i>'+(ratio?'По дням':'Накопительно')+'</span>');if(tgt.length)leg.push('<span><i class="dash"></i>'+(ratio?'Цель':(tm==='emp'?'Средний план':'Темп по плану'))+'</span>');if(fc)leg.push('<span><i class="dot"></i>Прогноз</span>')}
 return h+'<div class="tleg">'+leg.join('')+'</div></div>'}
function kpiCard(k,c,mode){
 const ratio=isR(k);
 let ex='';
 if(c.plan>0&&c.remaining!=null)ex+='<span>Осталось '+fmt(c.remaining)+'</span>';
 if(mode==='month'&&c.forecast!=null&&c.plan>0&&!ratio)ex+='<span>Прогноз '+fmt(c.forecast)+'</span>';
 if(c.hasPrev&&c.prev!=null){const d=c.fact-c.prev;ex+='<span>'+(d>=0?'↑ +':'↓ −')+fmt(Math.abs(d))+' к прошл. мес.</span>'}
 return '<div class="card kc s-'+c.st+'">'+'<div class="nm">'+esc(k.name)+'</div>'+donut(c.pct,c.st)+
  '<div class="vl"><b>'+fmtK(k,c.fact)+'</b>'+(c.plan>0?' из '+fmtK(k,c.plan):'')+'</div>'+pill(c.st)+(ex?'<div class="ex">'+ex+'</div>':'')+'</div>'}
function rankRow(r,place,mode){
 return '<button class="rrow s-'+r.st+'" data-act="emp" data-id="'+r.e.id+'"><span class="pl">'+place+'</span>'+avatar(r.e,40)+
  '<span class="mid"><b>'+esc(r.e.name)+'</b><span class="bar" style="--c:var(--'+(r.st==='none'?'muted':r.st)+')"><i style="width:'+Math.min(100,(r.score||0)*100).toFixed(1)+'%"></i></span></span>'+
  '<span class="rt">'+pc(r.score)+(mode==='month'&&r.fscore!=null?'<small>прогноз '+pc(r.fscore)+'</small>':'<small>'+stName[r.st]+'</small>')+'</span></button>'}

function viewPeople(){
 const em=getEmps(),kp=getKpis();
 if(!em.length||!kp.length)return '<div class="card"><h3>Сотрудники</h3>'+emptyState('Здесь появятся карточки сотрудников.',goSet('staff','Добавить сотрудников'))+'</div>';
 if(S.ui.emp){const e=em.find(x=>x.id===S.ui.emp);if(e)return viewEmp(e);S.ui.emp=null}
 const ym=S.ui.ym;let tk=kp.filter(k=>/телеком/i.test(k.group||'')&&!isR(k));if(!tk.length)tk=kp.filter(k=>!isR(k));
 const rows=em.map(e=>{const v=tk.map(k=>calc(k,e.id,'month',ym,'').fact);return{e,v,t:v.reduce((a,x)=>a+x,0)}}).sort((a,b)=>b.t-a.t);
 const tot=tk.map((k,i)=>rows.reduce((a,r)=>a+r.v[i],0)),all=tot.reduce((a,x)=>a+x,0),mx=Math.max(1,...rows.map(r=>r.t));
 const cols='minmax(58px,1.4fr) '+tk.map(()=>'minmax(32px,1fr)').join(' ')+' minmax(40px,1fr)';
 const mw=58+tk.length*32+40+(tk.length+2)*3+8;
 const sh=n=>esc(n).replace(/Водафон/g,'ВФ').replace(/Київстар/g,'КС').replace(/Лайфселл|Lifecell/gi,'LC').replace(/\s+/,'<br>');
 const head='<div class="stg stgh" style="grid-template-columns:'+cols+';min-width:'+mw+'px"><span>Сотрудник</span>'+tk.map(k=>'<span class="n h">'+sh(k.name)+'</span>').join('')+'<span class="n">Всего</span></div>';
 const body=rows.map((r,i)=>'<button class="stg stgr" data-act="emp" data-id="'+r.e.id+'" style="grid-template-columns:'+cols+';min-width:'+mw+'px"><span class="nm">'+avatar(r.e,28)+'<span>'+esc(r.e.name)+'</span></span>'+r.v.map(x=>'<span class="n'+(x?'':' z')+'">'+fmt(x)+'</span>').join('')+'<b class="n">'+fmt(r.t)+'</b><i class="stb" style="width:'+(r.t/mx*100).toFixed(1)+'%"></i></button>').join('');
 const foot='<div class="stg stgf" style="grid-template-columns:'+cols+';min-width:'+mw+'px"><span>Магазин</span>'+tot.map(x=>'<span class="n">'+fmt(x)+'</span>').join('')+'<b class="n">'+fmt(all)+'</b></div>';
 const sk=['servpct','servuah'].map(id=>kp.find(k=>k.id===id)).filter(Boolean);let svc='';
 if(sk.length){const scols='minmax(58px,1.4fr) '+sk.map(()=>'minmax(52px,1fr)').join(' ');
  const sv=em.map(e=>({e,v:sk.map(k=>calc(k,e.id,'month',ym,'').fact)})).sort((a,b)=>(b.v[sk.length-1]||0)-(a.v[sk.length-1]||0));
  const lab=k=>k.kind==='pct'?'Доля от вала':'Сумма, ₴';const fv=(k,x)=>k.kind==='pct'?fmt(x)+'%':fmt(x);
  const sTot=sk.map(k=>calc(k,null,'month',ym,'').fact);
  svc='<div class="card"><h3>Сервисы за месяц</h3><div class="stwrap"><div class="stg stgh" style="grid-template-columns:'+scols+'"><span>Сотрудник</span>'+sk.map(k=>'<span class="n h">'+lab(k)+'</span>').join('')+'</div>'+
   sv.map(r=>'<button class="stg stgr" data-act="emp" data-id="'+r.e.id+'" style="grid-template-columns:'+scols+'"><span class="nm"><span>'+esc(r.e.name)+'</span></span>'+r.v.map((x,i)=>'<span class="n'+(x?'':' z')+'">'+fv(sk[i],x)+'</span>').join('')+'</button>').join('')+
   '<div class="stg stgf" style="grid-template-columns:'+scols+'"><span>Магазин</span>'+sTot.map((x,i)=>'<span class="n">'+fv(sk[i],x)+'</span>').join('')+'</div></div></div>'}
 return '<div class="card pbar"><h3>Статистика</h3>'+monthNav()+'</div><div class="card"><h3>Подключено за месяц</h3><p class="muted" style="margin:0 0 8px;font-size:13px">Тарифы и телеком по сотрудникам. Нажми на строку, чтобы открыть карточку.</p><div class="stwrap">'+head+body+foot+'</div></div>'+svc}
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
 const ratio=isR(k);
 return '<div class="krow s-'+c.st+'"><div class="l1"><b>'+esc(k.name)+'</b>'+pill(c.st)+'</div>'+
  '<div class="bar mk" style="--c:var(--'+(c.st==='none'?'muted':c.st)+')"><i style="width:'+Math.min(100,(c.pct||0)*100).toFixed(1)+'%"></i></div>'+
  '<div class="l3"><div><span>Факт / план</span>'+fmtK(k,c.fact)+(c.plan>0?' / '+fmtK(k,c.plan):'')+'</div>'+
  '<div><span>'+(ratio?'Выполнено':'Осталось')+'</span>'+(ratio?pc(c.pct):(c.remaining==null?'—':fmt(c.remaining)))+'</div>'+
  '<div><span>'+(ratio?'Прошл. мес.':'Прогноз')+'</span>'+(ratio?(c.hasPrev?fmtK(k,c.prev):'—'):(c.plan>0&&c.forecast!=null?fmt(c.forecast):'—'))+'</div></div></div>'}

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
 h+='<div class="card"><h3>Итого за день по магазину</h3><div class="grid">'+kp.map(k=>{const c=calc(k,null,'day',ym,date);return '<div><small>'+esc(k.name)+'</small><div style="font-weight:600;font-size:18px" class="num-t">'+fmtK(k,c.fact)+(c.plan>0?' <small>из '+fmtK(k,c.plan)+'</small>':'')+'</div></div>'}).join('')+'</div></div>';
 return h}
function enterRow(k,eid,date,ym){
 const c=calc(k,eid,'day',ym,date);const m=calc(k,eid,'month',ym,date);
 if(k.kind==='pct'){const a=entryVal(date,eid,k.id),b=entryVal(date,eid,k.id+'__b');
  return '<div class="erow"><div class="en"><b>'+esc(k.name)+'</b><small>'+(b>0?fmt(100*a/b)+'% от чеков':'введи сколько продано и сколько было чеков')+(c.plan>0?' · цель '+fmt(c.plan)+'%':'')+'</small></div>'+
   '<div class="stp2"><label>Продано <input class="nm" inputmode="decimal" data-ch="ent" data-k="'+k.id+'" value="'+a+'" style="width:72px;text-align:center"></label><label>Чеков <input class="nm" inputmode="decimal" data-ch="ent" data-k="'+k.id+'__b" value="'+b+'" style="width:72px;text-align:center"></label></div></div>'}
 if(isR(k)){const a=entryVal(date,eid,k.id),b=entryVal(date,eid,k.id+'__b');
  return '<div class="erow"><div class="en"><b>'+esc(k.name)+'</b><small>'+(b>0?'в чеке в среднем '+fmt(a/b):'введи товары и чеки')+(c.plan>0?' · цель '+fmt(c.plan):'')+'</small></div>'+
   '<div class="stp2"><label>Товаров <input class="nm" inputmode="numeric" data-ch="ent" data-k="'+k.id+'" value="'+a+'" style="width:72px;text-align:center"></label><label>Чеков <input class="nm" inputmode="numeric" data-ch="ent" data-k="'+k.id+'__b" value="'+b+'" style="width:72px;text-align:center"></label></div></div>'}
 const v=entryVal(date,eid,k.id);
 return '<div class="erow"><div class="en"><b>'+esc(k.name)+'</b><small>'+(c.plan>0?'план дня '+fmt(c.plan)+' · ':'')+'за месяц '+fmt(m.fact)+(m.plan>0?' из '+fmt(m.plan):'')+'</small></div>'+
  '<div class="stp"><button class="ib" data-act="step" data-k="'+k.id+'" data-d="-1" aria-label="Минус">−</button><input inputmode="numeric" data-ch="ent" data-k="'+k.id+'" value="'+v+'" aria-label="'+esc(k.name)+'"><button class="ib" data-act="step" data-k="'+k.id+'" data-d="1" aria-label="Плюс">+</button></div></div>'}

const SETS=[['entry','Ввод данных','Продажи за день и загрузка отчёта','enter'],['walk','Чек-лист зон','Утренний обход и замечания','check'],['sched','График','Смены, часы, автографик','plan2'],['tasks','Дела и напоминания','Обязательные дела на день','bell'],['bot','Бот в Telegram','Кому открыт доступ','send'],['staff','Сотрудники','Состав, фото, архив','people'],['kpis','Показатели','Названия, группы, тип','kpi'],['plans','Планы','На месяц и на день','plan'],['look','Оформление','Тема и внешний вид','look'],['access','Доступ','Аккаунт и выход','lock']];
function viewSettings(){
 const wide=!!(window.matchMedia&&window.matchMedia('(min-width:900px)').matches);
 let cur=S.ui.set;if(!SETS.find(x=>x[0]===cur))cur=wide?'entry':null;
 const menu='<nav class="setmenu" aria-label="Настройки">'+SETS.map(x=>'<button class="setrow'+(cur===x[0]?' on':'')+'" data-act="goset" data-v="'+x[0]+'"><span class="mi">'+svgI(x[3])+'</span><span class="mt"><b>'+x[1]+'</b><small>'+x[2]+'</small></span><span class="chev" aria-hidden="true">›</span></button>').join('')+'<p class="muted setver">Показатели · версия '+APP_VER+'</p></nav>';
 let main='';
 if(cur){const T=SETS.find(x=>x[0]===cur);main='<section class="setmain"><button class="setback" data-act="goset" data-v="">‹ Настройки</button><h2 class="seth">'+T[1]+'</h2>'+({entry:viewEnter,walk:secWalk,sched:secSched,tasks:secTasks,bot:secBot,staff:secStaff,kpis:secKpis,plans:secPlans,look:secLook,access:secAccess}[cur])()+'</section>'}
 return (S.demo?'<div class="note">Это пример. Изменения здесь не попадают в твою базу. <button class="btn ghost" data-act="demo" data-v="0">Выйти из примера</button></div>':'')+'<div class="setgrid'+(cur?' open':'')+'">'+menu+main+'</div>'}
/* ================= утренний обход (чек-лист зон) ================= */
const WK_TPL=['Протереть пыль','Выставить товар','Поправить ценники','Навести порядок','Пополнить товар','Убрать лишнее'];
const wkToday=()=>dstr(new Date());
function wkVisible(){const t=wkToday();return(D().notes||[]).filter(n=>n&&(!n.done||n.doneD===t)).slice().sort((a,b)=>(a.t||0)-(b.t||0))}
const wkNm=n=>{if(n.title)return n.title;if(!n.zone)return '';const z=wkZone(n);if(z)return zNamed(z);return n.zname==='Новая зона'?'':(n.zname||'')};
const wkZone=n=>n.zone?getZones().find(z=>z.id===n.zone):null;
function wkOwner(n){const z=wkZone(n);return z?zOwner(z):''}
function wkGroups(){const em=getEmps(),v=wkVisible(),known={};em.forEach(e=>{known[e.id]=1});
 const g=em.map(e=>({id:e.id,name:e.name,col:empColor(e.id),list:v.filter(n=>wkOwner(n)===e.id)}));
 g.push({id:'',name:'Общие',col:ZNONE,list:v.filter(n=>!known[wkOwner(n)])});return g}
const wkAge=n=>Math.max(0,Math.round((new Date(wkToday()+'T12:00:00')-new Date((n.d||wkToday())+'T12:00:00'))/864e5));
const wkWho=()=>{try{return localStorage.getItem('allo_walker')||''}catch(e){return ''}};
function saveNote(n){if(S.demo)return;if(live()){const b=clone(n);delete b.id;qWrite('notes/'+n.id,()=>S.db.doc('notes/'+n.id).set(b))}}
function delNoteDb(id){if(S.demo)return;if(live())qWrite('notes/'+id,()=>S.db.doc('notes/'+id).delete())}
function wkMap(){const zs=getZones().filter(ownable);
 if(!zs.length)return '<p class="muted" style="margin:0">Зон пока нет. Сначала расставь их во вкладке «Зал».</p>';
 const sel=S.ui.nZone,cnt={};wkVisible().filter(n=>!n.done).forEach(n=>{cnt[n.zone]=(cnt[n.zone]||0)+1});
 let h='<svg id="wksvg" class="wkmap" viewBox="0 0 '+PLAN.w+' '+PLAN.h+'" role="group" aria-label="Планограмма. Нажми на зону, чтобы записать замечание"><rect width="'+PLAN.w+'" height="'+PLAN.h+'" fill="#fff"/><image href="'+PLAN.src+'" x="0" y="0" width="'+PLAN.w+'" height="'+PLAN.h+'" pointer-events="none"/>';
 zs.slice().sort((a,b)=>(zRank(a)-zRank(b))||(zArea(b)-zArea(a))).forEach(z=>{const col=empColor(zOwner(z)),on=sel===z.id,zn=isZone(z);
  h+='<path data-act="nPick" data-id="'+esc(z.id)+'" d="'+zD(z)+'" fill="'+col+'" fill-opacity="'+(on?.6:(zn?.12:.3))+'" stroke="'+(on?'#14181f':col)+'" stroke-width="'+(on?11:4)+'" stroke-linejoin="round"><title>'+esc(z.name||'Зона')+'</title></path>'});
 zs.forEach(z=>{const c=cnt[z.id];if(!c)return;const p=labelPt(z);h+='<g pointer-events="none"><circle cx="'+p[0]+'" cy="'+p[1]+'" r="34" fill="#c4343a" stroke="#fff" stroke-width="6"/><text x="'+p[0]+'" y="'+p[1]+'" text-anchor="middle" dominant-baseline="central" font-size="38" font-weight="700" fill="#fff" font-family="Onest,Arial,sans-serif">'+c+'</text></g>'});
 return h+'</svg>'}
function wkSelInfo(){const s=S.ui.nZone;if(!s)return '<p class="muted" style="margin:0 0 8px">Нажми на зону на планограмме. Или запиши общее замечание ниже.</p>';
 if(s==='*')return '<p style="margin:0 0 8px">Выбрано: <b>Общее по залу</b></p>';
 const z=getZones().find(q=>q.id===s);if(!z)return '';const o=zOwnerName(z);
 return '<p style="margin:0 0 8px">Выбрано: <b data-zn="'+esc(z.id)+'">'+esc(z.name||'Зона')+'</b> · '+(o?'отвечает <b>'+esc(o)+'</b>':'<span class="muted">ответственный не назначен, будет в «Общих»</span>')+'</p>'+zNameUI(z)}
// Правка одного замечания: своё название (только для него) и текст.
function wkEditUI(n){const e=S.ui.nEd,z=wkZone(n);
 return '<div class="wked"><label><span>Название в этом замечании</span><input id="nEdT" maxlength="40" autocomplete="off" value="'+esc(e.title)+'" placeholder="'+esc(z&&zNamed(z)?zNamed(z):'Без названия')+'"></label><label><span>Что сделать</span><input id="nEdX" autocomplete="off" enterkeyhint="done" value="'+esc(e.text)+'"></label><div class="row-gap"><button class="btn" data-act="nEdOk">Сохранить</button><button class="btn ghost" data-act="nEdNo">Отмена</button></div></div>'}
function wkEdSave(){const e=S.ui.nEd;if(!e)return;const n=(D().notes||[]).find(x=>x.id===e.id);if(!n){S.ui.nEd=null;S._keep=true;render();return}
 const tx=e.text.trim(),ti=e.title.trim(),z=wkZone(n),own=z?zNamed(z):(n.zone?wkNm(Object.assign({},n,{title:''})):'');if(!tx){toast('Напиши, что нужно сделать');return}
 n.text=tx;if(ti&&ti!==own)n.title=ti;else delete n.title;saveNote(n);S.ui.nEd=null;S._keep=true;render();toast('Сохранено')}
function secWalk(){
 const groups=wkGroups().filter(g=>g.list.length),open=wkVisible().filter(n=>!n.done).length;
 let h='<div class="card"><h3>Утренний обход</h3><p class="muted" style="margin:0 0 10px">Пройди по залу и записывай замечания по зонам. Каждое попадёт к тому, кто отвечает за зону. Невыполненное переносится на следующий день.</p>'+
  '<div class="srow"><input class="grow" id="nWho" list="nwho" value="'+esc(wkWho())+'" data-ch="nWho" placeholder="Кто обходил, например Антон" aria-label="Кто обходил"><datalist id="nwho">'+getEmps().map(e=>'<option value="'+esc(e.name)+'">').join('')+'</datalist></div></div>'+
  '<div class="card"><h3>Выбери зону</h3>'+wkMap()+'</div>'+
  '<div class="card"><h3>Замечание</h3>'+wkSelInfo()+'<div class="chips" style="margin-bottom:8px">'+WK_TPL.map((t,i)=>'<button class="chip" data-act="nTpl" data-v="'+i+'">'+esc(t)+'</button>').join('')+'<button class="chip'+(S.ui.nZone==='*'?' on':'')+'" data-act="nPick" data-id="*">Общее по залу</button></div>'+
  '<div class="srow"><input class="grow" id="nTxt" value="'+esc(S.ui.nTxt||'')+'" placeholder="Что сделать, например: выставить наушники" aria-label="Текст замечания"><button class="btn" data-act="nAdd">Добавить</button></div></div>'+
  '<div class="card"><h3>Список на сегодня'+(open?' · '+open:'')+'</h3>';
 if(!groups.length)h+='<p class="muted" style="margin:0">Замечаний пока нет.</p>';
 groups.forEach(g=>{h+='<div class="wkg" style="--c:'+g.col+'"><div class="wkgh"><i class="zdot" style="background:'+g.col+'"></i><b>'+esc(g.name)+'</b>'+(scOffTxt(g.id)?'<span class="wkoff">'+scOffTxt(g.id)+'</span>':'')+'<span class="muted">'+g.list.filter(n=>!n.done).length+'</span></div>'+
  g.list.map(n=>{const a=wkAge(n);if(S.ui.nEd&&S.ui.nEd.id===n.id)return wkEditUI(n);return '<div class="wki'+(n.done?' done':'')+'"><button class="wkc" data-act="nDone" data-id="'+esc(n.id)+'" aria-pressed="'+(n.done?'true':'false')+'" aria-label="Отметить как сделанное">'+(n.done?'✓':'')+'</button><button class="wkt" data-act="nEdit" data-id="'+esc(n.id)+'" title="Изменить">'+(n.zone||n.title?'<b'+(n.title?'':' data-znp="'+esc(n.zone)+'"')+'>'+esc(wkNm(n)?wkNm(n)+': ':'')+'</b>':'')+esc(n.text)+(a>0&&!n.done?' <small class="wkage">висит '+a+' дн.</small>':'')+'<svg class="wkpen" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg></button>'+(n.done?'':npBtn(n))+'<button class="ib" data-act="nDel" data-id="'+esc(n.id)+'" aria-label="Удалить замечание">×</button></div>'}).join('')+'</div>'});
 h+='<div class="row-gap" style="margin-top:12px"><button class="btn" data-act="nPdf">Скачать PDF</button><button class="btn ghost" data-act="nJpg">Скачать картинкой JPEG</button></div></div>';
 return h}
function wkAdd(){const txt=String(S.ui.nTxt||'').trim();
 if(!txt){toast('Напиши, что нужно сделать');return}
 const s=S.ui.nZone;if(!s){toast('Выбери зону на планограмме или «Общее по залу»');return}
 const z=s==='*'?null:getZones().find(q=>q.id===s);if(s!=='*'&&!z){toast('Эта зона больше не существует');return}
 const n={id:nid('n'),zone:z?z.id:'',zname:z?(z.name||'Зона'):'Общее',text:txt,d:wkToday(),t:Date.now(),done:false};
 const dd=D();dd.notes=dd.notes||[];dd.notes.push(n);if(!S.demo)S.notes=dd.notes;saveNote(n);S.ui.nTxt='';S._keep=true;render();toast('Добавлено')}
function wkWrap(g,t,w){const out=[];let line='';String(t).split(/\s+/).forEach(wd=>{const x=line?line+' '+wd:wd;if(line&&g.measureText(x).width>w){out.push(line);line=wd}else line=x});if(line)out.push(line);return out}
function wkBlocks(g,w){const out=[];
 wkGroups().forEach(gr=>{const items=gr.list.filter(n=>!n.done);if(!items.length)return;
  {const of=scOffTxt(gr.id);out.push({k:'h',t:gr.name+(of?' ('+of+')':''),col:gr.col,h:92})}
  items.forEach(n=>{g.font=F(500,31);const a=wkAge(n),txt=(wkNm(n)?wkNm(n)+': ':'')+n.text+(a>0?'  (висит '+a+' дн.)':'');const ls=wkWrap(g,txt,w);out.push({k:'i',ls,h:ls.length*42+24})});
  out.push({k:'s',h:30})});return out}
function wkDraw(g,bl,x,y){bl.forEach(b=>{
  if(b.k==='h'){g.fillStyle=b.col;g.beginPath();g.arc(x+18,y+34,13,0,7);g.fill();g.fillStyle='#14181f';g.font=F(700,42);g.textAlign='left';g.fillText(b.t,x+48,y+48);g.strokeStyle='#d8dee6';g.lineWidth=2;g.beginPath();g.moveTo(x,y+70);g.lineTo(1240-70,y+70);g.stroke()}
  else if(b.k==='i'){g.strokeStyle='#14181f';g.lineWidth=3;g.strokeRect(x+4,y+6,30,30);g.fillStyle='#14181f';g.font=F(500,31);g.textAlign='left';b.ls.forEach((l,i)=>g.fillText(l,x+58,y+32+i*42))}
  y+=b.h})}
function wkPaginate(bl,cap){const pages=[[]];let used=0;bl.forEach((b,i)=>{const nx=bl[i+1];const need=b.h+(b.k==='h'&&nx?nx.h:0);if(used+need>cap&&used>0){pages.push([]);used=0}pages[pages.length-1].push(b);used+=b.h});return pages}
async function wkRender(tall){await fontsReady();
 const m=document.createElement('canvas').getContext('2d');m.font=F(500,31);const bl=wkBlocks(m,1240-70-70-58);
 const who=wkWho(),sub='Утренний обход · '+dLabel(wkToday())+(who?' · обходил: '+who:'');
 const top=330,tot=bl.reduce((s,b)=>s+b.h,0);
 if(tall){return[pdfFrame('Замечания по зонам',sub,(g)=>{wkDraw(g,bl,70,top)},Math.max(900,top+tot+100))]}
 return wkPaginate(bl,1754-top-100).map(p=>pdfFrame('Замечания по зонам',sub,(g)=>{wkDraw(g,p,70,top)}))}
async function wkPdf(){if(!wkVisible().some(n=>!n.done)){toast('Нет невыполненных замечаний');return}
 const cs=await wkRender(false);savePdf(cs,'Обход зон '+wkToday()+'.pdf')}
async function wkJpg(){if(!wkVisible().some(n=>!n.done)){toast('Нет невыполненных замечаний');return}
 const c=(await wkRender(true))[0];
 c.toBlob(async b=>{if(!b){toast('Не удалось собрать картинку');return}if(!S.dl){toast('Сохранение файлов здесь недоступно');return}
  try{await S.dl.save({filename:'Обход зон '+wkToday()+'.jpg',data:b});toast('Картинка сохранена')}catch(e){if(e&&e.code==='declined')return;toast('Не удалось сохранить файл')}},'image/jpeg',0.92)}
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='nTxt')S.ui.nTxt=t.value;if(t&&S.ui.nEd){if(t.id==='nEdT')S.ui.nEd.title=t.value;if(t.id==='nEdX')S.ui.nEd.text=t.value}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&/^nEd[TX]$/.test(e.target.id||'')){e.preventDefault();wkEdSave()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='nTxt'){e.preventDefault();S.ui.nTxt=e.target.value;wkAdd()}});
function secStaff(){
 const all=D().emps.slice().sort((a,b)=>(a.order||0)-(b.order||0));const act=all.filter(e=>e.active!==false),arch=all.filter(e=>e.active===false);
 let h='<div class="card"><h3>Сотрудники</h3>'+(act.length?'':'<p class="muted">Пока никого. Добавь первого ниже.</p>')+
  act.map(e=>'<div class="srow"><label class="avwrap" title="Сменить фото">'+avatar(e,44)+'<input type="file" accept="image/*" hidden data-ch="avatar" data-id="'+e.id+'"></label>'+
   '<input class="grow" value="'+esc(e.name)+'" data-ch="empName" data-id="'+e.id+'" aria-label="Имя сотрудника"><button class="btn ghost" data-act="empArch" data-id="'+e.id+'">Убрать</button></div>').join('')+
  '<div class="srow"><input class="grow" id="newEmp" placeholder="Имя нового сотрудника" aria-label="Имя нового сотрудника"><button class="btn" data-act="addEmp">Добавить</button></div></div>';
 if(arch.length)h+='<div class="card"><h3>Убраны из списка</h3><p class="muted">Их продажи остаются в итогах магазина.</p>'+arch.map(e=>'<div class="srow"><span class="grow">'+esc(e.name)+'</span><button class="btn ghost" data-act="empBack" data-id="'+e.id+'">Вернуть</button></div>').join('')+'</div>';
 return h}
const MG={nkp:{re:/нкп|nkp/i,n:'НКП'},mnp:{re:/мнп|mnp/i,n:'МНП'}};
const mgMembers=g=>getKpis().filter(k=>k.kind==='sum'&&MG[g].re.test(k.name));
function mergeOps(){const dd=D();let moved=0;
 ['nkp','mnp'].forEach(g=>{const mem=mgMembers(g);if(mem.length<2)return;const tg=mem.find(m=>m.id===g)||mem[0],ids=mem.map(m=>m.id),others=ids.filter(i=>i!==tg.id);
  Object.values(dd.entries||{}).forEach(en=>{const v=en.v||{};if(!others.some(i=>v[i]))return;const sum=ids.reduce((t,i)=>t+(+v[i]||0),0);setEntry(en.d,en.e,tg.id,Math.round(sum*100)/100);others.forEach(i=>{if(v[i])setEntry(en.d,en.e,i,0)});moved++});
  Object.keys(dd.plans||{}).forEach(ym=>{const pl=dd.plans[ym]||{};const sc=[['store',pl.store||{}]].concat(Object.keys(pl.emp||{}).map(e=>[e,pl.emp[e]||{}]));
   sc.forEach(([scope,o])=>{if(!others.some(i=>o[i]))return;['m','d'].forEach(f=>{const sum=ids.reduce((t,i)=>t+(+(o[i]&&o[i][f])||0),0);setPlan(ym,scope,tg.id,f,sum>0?sum:null)})})});
  const C=(S.cfg&&S.cfg.contests)||null;if(C){const nc=clone(C);Object.keys(nc).forEach(ym=>(nc[ym].cats||[]).forEach(c=>{if(ids.includes(c.kpi))c.kpi=tg.id}));saveCfg({contests:nc})}
  dd.kpis=dd.kpis.filter(k=>!others.includes(k.id));others.forEach(delKpiDb);const t2=dd.kpis.find(k=>k.id===tg.id);t2.name=MG[g].n;saveKpi(t2)});
 if(S.demo)S.demoData=dd;else S.kpis=dd.kpis;return moved}
function secKpis(){
 const kp=getKpis();const groups=[...new Set(kp.map(k=>k.group).filter(Boolean))];
 let h=((mgMembers('nkp').length>1||mgMembers('mnp').length>1)?'<div class="card"><h3>Объединить операторов</h3><p class="muted" style="margin:0 0 8px">Сейчас НКП и МНП разбиты по операторам ('+[].concat(mgMembers('nkp'),mgMembers('mnp')).map(k=>esc(k.name)).join(', ')+'). Кнопка сложит цифры и планы в один «НКП» и один «МНП», а лишние показатели удалит. Вернуть разбивку потом нельзя.</p><button class="btn '+(S.arm==='kmerge'?'danger':'ghost')+'" data-act="kMerge">'+(S.arm==='kmerge'?'Точно объединить':'Объединить в НКП и МНП')+'</button></div>':'')+'<div class="card"><h3>Показатели</h3><datalist id="grps">'+groups.map(g=>'<option value="'+esc(g)+'">').join('')+'</datalist>'+
  (kp.length?'':'<p class="muted">Пока пусто. Добавь первый показатель ниже.</p>')+
  kp.map((k,i)=>'<div class="krow2"><input value="'+esc(k.name)+'" data-ch="kName" data-id="'+k.id+'" aria-label="Название показателя">'+
   '<input list="grps" value="'+esc(k.group||'')+'" data-ch="kGroup" data-id="'+k.id+'" placeholder="Группа" aria-label="Группа">'+
   '<select data-ch="kKind" data-id="'+k.id+'" aria-label="Тип"><option value="sum"'+(k.kind==='sum'||!k.kind?' selected':'')+'>Сумма штук</option><option value="ratio"'+(k.kind==='ratio'?' selected':'')+'>Среднее в чеке</option><option value="pct"'+(k.kind==='pct'?' selected':'')+'>Процент от чеков</option></select>'+
   '<div class="row-gap"><button class="ib" data-act="kUp" data-id="'+k.id+'" aria-label="Выше"'+(i===0?' disabled':'')+'>↑</button><button class="ib" data-act="kDown" data-id="'+k.id+'" aria-label="Ниже"'+(i===kp.length-1?' disabled':'')+'>↓</button>'+
   '<button class="btn '+(S.arm==='kdel'+k.id?'danger':'ghost')+'" data-act="kDel" data-id="'+k.id+'">'+(S.arm==='kdel'+k.id?'Точно удалить':'Удалить')+'</button></div></div>').join('')+
  '<div class="krow2"><input id="newKName" placeholder="Название, например «Чехлы»" aria-label="Название нового показателя"><input list="grps" id="newKGroup" placeholder="Группа" aria-label="Группа"><select id="newKKind" aria-label="Тип"><option value="sum">Сумма штук</option><option value="ratio">Среднее в чеке</option><option value="pct">Процент от чеков</option></select><button class="btn" data-act="addKpi">Добавить</button></div>'+
  '<p class="muted">«Среднее в чеке» считается как товары ÷ чеки. «Процент от чеков» считается как проданное ÷ чеки × 100, например доля чеков с сервисом. В «Вводе» для обоих два поля.</p></div>';
 return h}
function secPlans(){
 const ym=S.ui.planYm;const em=getEmps(),kp=getKpis();let scope=S.ui.planScope;if(scope!=='store'&&!em.find(e=>e.id===scope))scope='store';
 const nav='<div class="nav"><button class="ib" data-act="pym" data-d="-1" aria-label="Предыдущий месяц">‹</button><b>'+mLabel(ym)+'</b><button class="ib" data-act="pym" data-d="1" aria-label="Следующий месяц">›</button></div>';
 let h='<div class="card pbar"><h3>Планы</h3>'+nav+'</div><div class="card"><div class="chips" role="group" aria-label="Для кого план"><button class="chip'+(scope==='store'?' on':'')+'" data-act="pscope" data-v="store">Магазин</button>'+em.map(e=>'<button class="chip'+(scope===e.id?' on':'')+'" data-act="pscope" data-v="'+e.id+'">'+esc(e.name)+'</button>').join('')+'</div>';
 h+='<div class="prow" style="margin-top:8px"><small>Показатель</small><small style="text-align:right">В день</small><small style="text-align:right">В месяц</small></div>';
 h+=kp.map(k=>{const r=planRaw(ym,scope,k.id)||{};const auto=scope==='store'?getPlan(ym,null,k):null;const ratio=isR(k);
  const ph=(f)=>(scope==='store'&&!r[f]&&auto&&!planRaw(ym,'store',k.id))?'авто '+fmt(f==='m'?auto.m:auto.d):'';
  return '<div class="prow"><span>'+esc(k.name)+(ratio?'<small style="display:block">'+(k.kind==='pct'?'цель: % от чеков':'цель: среднее в чеке')+'</small>':'')+'</span>'+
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
  '<div class="card"><h3>Аккаунт</h3><p class="muted" style="margin:0 0 10px">'+(S.user?(/^tg-/.test(S.user.email||'')?'Вы вошли через Telegram'+(S.tgName?': '+esc(S.tgName):''):'Вы вошли как '+esc(S.user.email)):'')+'</p><p class="muted" style="margin:0">Вход у вас и у директора по своей почте и паролю. Данные общие.</p></div>'+
  '<div class="card"><h3>Прочее</h3><div class="row-gap"><button class="btn ghost" data-act="lock">Выйти из аккаунта</button><button class="btn ghost" data-act="demo" data-v="'+(S.demo?0:1)+'">'+(S.demo?'Выйти из примера':'Посмотреть пример')+'</button></div></div>'}

/* ================= shell & lock ================= */
function viewLock(){
 let title,sub='',body='';
 const demoBtn='<button class="btn ghost" data-act="demo" data-v="1">Посмотреть пример</button>';
 if(S.err==='nodb'){title='Нет связи с сервисом';sub='Не загрузился модуль Firebase. Проверьте интернет и обновите страницу.';body=demoBtn}
 else if(S.err==='dberr'){title='База недоступна';sub='Не получилось подключиться к данным. Обновите страницу позже.'+(DIAG.length?'<br><small>'+esc(DIAG.join(' | '))+'</small>':'');body='<button class="btn" data-act="reload">Обновить</button>'+demoBtn}
 else if(!S.authReady){title='Загрузка…';sub=(TGA?'Вхожу через Telegram, это несколько секунд.':'Подключаемся к входу. Если дольше 10 секунд, обновите страницу.')+(DIAG.length?'<br><small>'+esc(DIAG.join(' | '))+'</small>':'');body=demoBtn}
 else{title='Вход';sub='Войдите по почте и паролю. Данные общие для вас и директора.';
  body='<form class="lf" id="lform" autocomplete="on"><input id="lemail" type="email" inputmode="email" autocomplete="username" placeholder="Почта" aria-label="Почта" autocapitalize="off">'+
   '<input id="lpass" type="password" autocomplete="current-password" placeholder="Пароль" aria-label="Пароль">'+
   '<div class="err" role="status">'+esc(S.lerr)+'</div>'+
   '<button class="btn" type="submit" data-act="signin"'+(S.authBusy?' disabled':'')+'>'+(S.authBusy?'Подождите…':'Войти')+'</button>'+
   '<button class="btn ghost" type="button" data-act="signup"'+(S.authBusy?' disabled':'')+'>Создать аккаунт</button>'+
   '<button class="lnk" type="button" data-act="reset">Забыли пароль?</button>'+(/timeout|слишком долго|не завершился/i.test(S.lerr||'')?'<div class="note" style="margin:10px 0;text-align:left;font-size:14px">Вход завис в браузере телефона. Закрой другие вкладки и окна этого приложения, затем нажми кнопку ниже и войди заново.<br><button class="btn" type="button" data-act="resetAuth" style="margin-top:8px">Сбросить данные входа и обновить</button></div>':'')+'</form>'+demoBtn}
 return '<div class="lock"><div class="box"><small class="muted" style="position:fixed;right:10px;bottom:6px;opacity:.6">'+APP_VER+'</small><div class="brand"><b>'+esc(storeName())+'</b><small>Показатели</small></div><h1>'+title+'</h1>'+(sub?'<p class="muted" style="margin:0">'+sub+'</p>':'')+body+'</div></div>'}
function shell(inner){
 const t=S.ui.tab;
 const tab=(id,l)=>'<button class="'+(t===id?'on':'')+'" data-act="tab" data-v="'+id+'" aria-current="'+(t===id?'page':'false')+'">'+svgI(id==='set'?'set':id)+'<span>'+l+'</span></button>';
 return '<div class="wrap"><header class="top"><div class="brand"><b>'+esc(storeName())+'</b><small>Показатели</small></div><div class="top-r">'+(tgCanFull()?'<button class="ib" data-act="tgFull" aria-label="'+(TGA.isFullscreen?'Свернуть в окно':'На весь экран')+'" title="'+(TGA.isFullscreen?'Свернуть в окно':'На весь экран')+'"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(TGA.isFullscreen?'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5':'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')+'"/></svg></button>':'')+(S.demo?'<span class="badge">Пример</span>':'')+(S.err==='slow'?'<span class="badge">Нет связи</span>':'')+'<button class="ib" data-act="lock" aria-label="Выйти" title="Выйти"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v9M6.3 7.2a8 8 0 1 0 11.4 0"/></svg></button></div></header>'+
  '<nav class="tabs" aria-label="Разделы">'+tab('zones','Зал')+tab('people','Статистика')+tab('home','Главная')+tab('contest','Конкурс')+tab('set','Настройки')+'</nav><main>'+inner+'</main></div>'+((S.ui.tab==='zones'||S.ui.tab==='set'||S.ui.qa)?'':'<button class="fab" data-act="qaOpen" aria-label="Быстро добавить">+</button>')+qaSheet()}
function render(){
 const app=$('#app');if(!app)return;
 let html;
 if(!S.unlocked&&!S.demo)html=viewLock();
 else{const t=S.ui.tab;html=shell(t==='home'?viewHome():t==='people'?viewPeople():t==='zones'?viewZones():t==='contest'?viewContest():viewSettings())}
 const y=window.scrollY;app.innerHTML=html;if(S._keep){window.scrollTo(0,y)}S._keep=false;S.dirty=false;
 try{const key=S.ui.tab+'|'+(S.ui.set||'')+'|'+(S.ui.emp||''),order=['zones','people','home','contest','set'];
  if(S._vk!==undefined&&S._vk!==key&&(S.unlocked||S.demo)&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)){
   const pt=(S._vk||'').split('|')[0],dir=order.indexOf(S.ui.tab)>=order.indexOf(pt)?1:-1,m=app.querySelector('main');
   const sub=pt===S.ui.tab;
   if(m&&m.animate)m.animate(sub?[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}]:[{opacity:0,transform:'translateX('+dir*28+'px)'},{opacity:1,transform:'none'}],{duration:sub?200:260,easing:'cubic-bezier(.2,.7,.2,1)'});
   const on=app.querySelector('.tabs .on');if(on&&on.animate)on.animate([{transform:'scale(.88)'},{transform:'scale(1)'}],{duration:220,easing:'cubic-bezier(.3,1.6,.5,1)'})}
  S._vk=key}catch(e){}}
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
  case 'resetAuth':{try{localStorage.setItem('allo_reset','1')}catch(e){}try{if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(r=>r.forEach(x=>x.unregister()))}catch(e){}try{if(window.caches)caches.keys().then(k=>k.forEach(n=>caches.delete(n)))}catch(e){}setTimeout(()=>location.reload(),400);return}
  case 'tab':if(d.v==='enter'){S.ui.tab='set';S.ui.set='entry'}else{S.ui.tab=d.v;if(d.v==='set')S.ui.set=null}if(d.v==='people')S.ui.emp=null;render();window.scrollTo(0,0);return;
  case 'mode':S.ui.mode=d.v;render();return;
  case 'ym':S.ui.ym=addMonth(S.ui.ym,+d.d);render();return;
  case 'day':S.ui.date=addDay(S.ui.date,+d.d);S.ui.ym=S.ui.date.slice(0,7);render();return;
  case 'tmode':S.ui.tmode=d.v;S._keep=true;render();return;
  case 'chip':S.ui.chip=d.v;S._keep=true;render();return;
  case 'emp':S.ui.tab='people';S.ui.emp=d.id;render();window.scrollTo(0,0);return;
  case 'back':S.ui.emp=null;render();return;
  case 'eEmp':S.ui.eEmp=d.id;render();return;
  case 'step':{const eid=S.ui.eEmp&&getEmps().find(x=>x.id===S.ui.eEmp)?S.ui.eEmp:getEmps()[0].id;
   const v=Math.max(0,entryVal(S.ui.date,eid,d.k)+(+d.d));setEntry(S.ui.date,eid,d.k,v);S._keep=true;render();return}
  case 'goset':S.ui.tab='set';S.ui.set=d.v||null;render();window.scrollTo(0,0);return;
  case 'skin':S.skin=d.v;ls.set('akpi-skin',d.v);applySkin(d.v);S._keep=true;render();return;
  case 'demo':if(d.v==='1'){S.demoData=buildDemo();S.demo=true;S.ui.tab='home'}else{S.demo=false;S.demoData=null}render();window.scrollTo(0,0);return;
  case 'tgFull':{const on=!TGA.isFullscreen;try{localStorage.setItem('tg_win',on?'0':'1')}catch(e){}tgFull(on);return}
  case 'lock':if(S.demo){S.demo=false;S.demoData=null;render();return}firebase.auth().signOut();return;
  case 'addEmp':{const el=$('#newEmp');const n=(el.value||'').trim();if(!n){toast('Введите имя');return}
   const dd=D();const e={id:nid('e'),name:n,order:dd.emps.length,active:true};dd.emps.push(e);saveEmp(e);S._keep=true;render();return}
  case 'empArch':case 'empBack':{const e=D().emps.find(x=>x.id===d.id);if(!e)return;e.active=(a==='empBack');saveEmp(e);S._keep=true;render();return}
  case 'addKpi':{const n=($('#newKName').value||'').trim();if(!n){toast('Введите название');return}
   const dd=D();const k={id:nid('k'),name:n,group:($('#newKGroup').value||'').trim()||'Показатели',kind:$('#newKKind').value==='ratio'?'ratio':$('#newKKind').value==='pct'?'pct':'sum',order:dd.kpis.length};dd.kpis.push(k);saveKpi(k);S._keep=true;render();return}
  case 'kUp':case 'kDown':{const kp=getKpis();const i=kp.findIndex(k=>k.id===d.id);const j=a==='kUp'?i-1:i+1;if(i<0||j<0||j>=kp.length)return;
   const A=kp[i],B=kp[j];const oa=A.order||0;A.order=j;B.order=i;kp.forEach((k,ix)=>{if(k!==A&&k!==B&&k.order!==ix){k.order=ix;saveKpi(k)}});saveKpi(A);saveKpi(B);S._keep=true;render();return}
  case 'kMerge':{if(S.arm!=='kmerge'){S.arm='kmerge';render();setTimeout(()=>{if(S.arm==='kmerge'){S.arm=null;rr()}},4000);return}
   S.arm=null;const n=mergeOps();S._keep=true;render();toast('Готово: теперь просто НКП и МНП');return}
  case 'kDel':{const key='kdel'+d.id;if(S.arm!==key){S.arm=key;render();setTimeout(()=>{if(S.arm===key){S.arm=null;rr()}},3000);return}
   S.arm=null;const dd=D();dd.kpis=dd.kpis.filter(k=>k.id!==d.id);if(S.demo)S.demoData=dd;else S.kpis=dd.kpis;delKpiDb(d.id);S._keep=true;render();return}
  case 'pym':S.ui.planYm=addMonth(S.ui.planYm,+d.d);render();return;
  case 'pscope':S.ui.planScope=d.v;render();return;
  case 'repSave':repSave();return;
  case 'repCancel':S.rep=null;render();return;
  case 'zDelSel':{const z=getZones().find(q=>q.id===S.ui.zSel);if(!z){toast('Сначала нажми на зону, которую хочешь удалить');return}
   const key='zdel'+z.id;if(isZone(z)&&S.arm!==key){S.arm=key;toast('Нажми «Удалить зону» ещё раз: удалится «'+(z.name||'зона')+'»');setTimeout(()=>{if(S.arm===key)S.arm=null},4000);return}
   S.arm=null;if(!isZone(z)){z.emp='';saveZone(z);zRefresh();zFull();{const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels()}toast('Цвет с объекта снят');return}
   const dd=D();dd.zones=(dd.zones||[]).filter(q=>q.id!==z.id);if(!S.demo)S.zones=dd.zones;delZoneDb(z.id);S.ui.zSel=null;S._keep=true;render();toast('Зона удалена');return}
  case 'zClearAll':{if(S.arm!=='zall'){S.arm='zall';render();setTimeout(()=>{if(S.arm==='zall'){S.arm=null;if(S.ui.tab==='zones')render()}},4000);return}
   S.arm=null;const dd=D();const all=dd.zones||[];all.filter(isZone).forEach(z=>delZoneDb(z.id));all.filter(z=>!isZone(z)&&z.emp).forEach(z=>{z.emp='';saveZone(z)});dd.zones=all.filter(z=>!isZone(z));if(!S.demo)S.zones=dd.zones;S.ui.zSel=null;S.ui.zMulti=[];S._keep=true;render();toast('Все зоны удалены. Добавляй новые кнопкой «+ Зона»');return}
  case 'zInt':S.ui.zInt=!S.ui.zInt;S.ui.zSel=null;render();return;
  case 'zEdit':S.ui.zEdit=!S.ui.zEdit;S.ui.zPaint=null;S.arm=null;render();return;
  case 'zAdd':zAdd(d.t);return;
  case 'zImg':S.ui.zImg=!zImgOn();zFull();{const b=document.querySelector('[data-act=zImg]');if(b)b.classList.toggle('on',zImgOn())}return;
  case 'zPick':S.ui.zSel=d.id;S.ui.zPaint=null;zFull();{const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels()}return;
  case 'zClear':{const z=getZones().find(q=>q.id===S.ui.zSel);if(!z)return;z.emp='';saveZone(z);zRefresh();zFull();return}
  case 'zPreset':zPreset();return;
  case 'zRotate':zRotate();return;
  case 'zZoom':zoomBtn(+d.d);return;
  case 'qaOpen':S.ui.qa=true;S.ui.qaDate=dstr(new Date());S._keep=true;render();return;
  case 'qaClose':S.ui.qa=false;S._keep=true;render();return;
  case 'qaEmp':S.ui.qaEmp=d.id;S._keep=true;render();return;
  case 'qaMode':S.ui.qaMinus=!S.ui.qaMinus;S._keep=true;render();return;
  case 'qaAdd':qaAdd(d.k);return;
  case 'qaAmtOk':qaAmt();return;
  case 'qaUndo':qaUndo();return;
  case 'cEdit':S.ui.cEdit=!S.ui.cEdit;S._keep=true;render();return;
  case 'cAdd':{const ym=S.ui.ym,C=cGet(ym),ks=getKpis();if(!ks.length)return;C.cats.push({id:nid('c'),name:'Новая номинация',kpi:ks[0].id,n:1});cSave(ym,C);S._keep=true;render();return}
  case 'cDel':{const ym=S.ui.ym,C=cGet(ym);C.cats.splice(+d.i,1);cSave(ym,C);S._keep=true;render();return}
  case 'cLock':cLock();return;
  case 'cUnlock':{const ym=S.ui.ym,C=cGet(ym);cSave(ym,{cats:C.cats,win:null,at:''});S._keep=true;render();return}
  case 'cPic':cpOpen();return;
  case 'pdfContest':pdfContest();return;
  case 'zMultiAssign':zAssignMany(S.ui.zMulti||[],d.e);return;
  case 'zMultiClear':S.ui.zMulti=[];zFull();{const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels()}return;
  case 'zReset':{const z=getZones().find(q=>q.id===S.ui.zSel);const pz=z&&(isZone(z)?PLAN_AREAS.find(q=>q.k===z.pk):(PLAN_ZONES.find(q=>q.k===z.pk)||PLAN_SCENE.find(q=>q.k===z.pk)));if(!pz)return;z.pts=pz.r?areaPts(pz.r):pz.pts.slice();delete z.rs;delete z.shape;saveZone(z);S._keep=true;render();return}
  case 'zDel':{const z=getZones().find(q=>q.id===S.ui.zSel);if(!z)return;if(!isZone(z)){z.emp='';saveZone(z);zRefresh();zFull();{const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels()}toast('Цвет с объекта снят');return}const key='zdel'+z.id;if(S.arm!==key){S.arm=key;render();setTimeout(()=>{if(S.arm===key){S.arm=null;if(S.ui.tab==='zones')render()}},3000);return}
   S.arm=null;const dd=D();dd.zones=(dd.zones||[]).filter(q=>q.id!==z.id);if(!S.demo)S.zones=dd.zones;delZoneDb(z.id);S.ui.zSel=null;S._keep=true;render();return}
  case 'pdfZones':pdfZones();return;
  case 'pngZones':pngZones();return;
  case 'zRot':{const z=getZones().find(q=>q.id===S.ui.zSel);if(!z||!isZone(z))return;const v=+d.d;let a=v===0?0:(((z.rot||0)+v)%360+360)%360;if(a)z.rot=a;else delete z.rot;saveZone(z);zFull();{const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels()}return}
  case 'zShape':{const z=getZones().find(q=>q.id===S.ui.zSel);if(!z||!isZone(z))return;const bx=zBoxOf(zRects(z)),k=d.s;
   if(k==='r'||!ZSH[k]){z.pts=rectPts(bx);delete z.rs;delete z.shape}else{const r=zBuild(k,bx,ZSH[k].a,ZSH[k].b);z.shape={t:k,a:r.a,b:r.b};z.rs=r.rs;z.pts=rectPts(bx)}
   saveZone(z);zFull();{const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels()}toast(z.rs?'Тяни круглую точку внутри угла, чтобы менять толщину':'Снова прямоугольник');return}
  case 'sc':scAct(d);return;
  case 'tk':tkAct(d);return;
  case 'botu':botuAct(d);return;
  case 'nphShow':npShow(d.id);return;
  case 'zNameOk':return;
  case 'zLst':{const wideZ=!!(window.matchMedia&&window.matchMedia('(min-width:900px)').matches);S.ui.zLst=!(S.ui.zLst==null?wideZ:S.ui.zLst);if(!zRefresh()){S._keep=true;render()}return}
  case 'nPick':S.ui.nZone=d.id;S._keep=true;render();return;
  case 'nTpl':{const t=WK_TPL[+d.v]||'';const cur=String(S.ui.nTxt||'').trim();S.ui.nTxt=cur?cur+', '+t.charAt(0).toLowerCase()+t.slice(1):t;const i=$('#nTxt');if(i){i.value=S.ui.nTxt;try{i.focus()}catch(_){}}return}
  case 'nAdd':{const i=$('#nTxt');if(i)S.ui.nTxt=i.value;wkAdd();return}
  case 'nDone':{const n=(D().notes||[]).find(x=>x.id===d.id);if(!n)return;n.done=!n.done;n.doneD=n.done?wkToday():'';saveNote(n);S._keep=true;render();return}
  case 'nDel':{const dd=D(),o=(dd.notes||[]).find(x=>x.id===d.id);if(o&&o.ph)npDel(o.id);dd.notes=(dd.notes||[]).filter(x=>x.id!==d.id);if(!S.demo)S.notes=dd.notes;delNoteDb(d.id);S._keep=true;render();toast('Удалено');return}
  case 'nEdit':{const n=(D().notes||[]).find(x=>x.id===d.id);if(!n)return;S.ui.nEd={id:n.id,title:wkNm(n),text:n.text||''};S._keep=true;render();const i=$('#nEdT');if(i)try{i.focus();i.select()}catch(_){}return}
  case 'nEdOk':wkEdSave();return;
  case 'nEdNo':S.ui.nEd=null;S._keep=true;render();return;
  case 'nPdf':wkPdf();return;
  case 'nJpg':wkJpg();return;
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
   if(a==='kName'){const n=t.value.trim();if(!n)return;k.name=n}else if(a==='kGroup')k.group=t.value.trim()||'Показатели';else k.kind=t.value==='ratio'?'ratio':t.value==='pct'?'pct':'sum';
   saveKpi(k);toast('Сохранено');return}
  case 'repFile':{const f=t.files&&t.files[0];t.value='';if(f)loadReportFile(f);return}
  case 'qaDate':if(t.value){S.ui.qaDate=t.value;S._keep=true;render()}return;
  case 'cName':case 'cKpi':case 'cN':{const ym=S.ui.ym,C=cGet(ym),c=C.cats[+d.i];if(!c)return;if(a==='cName')c.name=t.value.trim()||c.name;else if(a==='cKpi')c.kpi=t.value;else c.n=+t.value||1;cSave(ym,C);S._keep=true;render();return}
  case 'repDate':if(S.rep&&t.value)S.rep.date=t.value;return;
  case 'repCum':if(S.rep){S.rep.cum=t.value==='1';saveCfg({repCum:S.rep.cum});S._keep=true;render()}return;
  case 'repEmp':if(S.rep)S.rep.empMap[+d.i]=t.value;return;
  case 'repCol':if(S.rep)S.rep.colMap[+d.i]=t.value;return;
  case 'zName':{const z=getZones().find(q=>q.id===d.id);if(!z)return;{const nm=t.value.trim()||(isZone(z)?'Новая зона':((PLAN_ZONES.find(q=>q.k===z.pk)||PLAN_SCENE.find(q=>q.k===z.pk)||{}).name||'Объект'));if(nm===z.name)return;z.name=nm}saveZone(z);t.value=zNamed(z);zNameSync(z);if(!zImgOn())zFull();toast('Название сохранено');return}
  case 'nPhoto':{const f=t.files&&t.files[0];t.value='';if(f)npAdd(t.dataset.id,f);return}
  case 'botPid':{const u=(S.botu||[]).find(x=>x.id===t.dataset.id);if(u&&live()){u.pid=t.value;const v=t.value;qWrite('botusers/'+u.id,()=>S.db.doc('botusers/'+u.id).update({pid:v}));toast('Сохранено')}return}
  case 'scPhoto':{const f=t.files&&t.files[0];t.value='';if(f)phOpen(f);return}
  case 'scFile':{const f=t.files&&t.files[0];t.value='';if(f)scLoad(f);return}
  case 'scName':{const l=clone(scPeople()),p=l.find(x=>x.id===t.dataset.id),v=t.value.trim();if(p&&v){p.name=v;scPeopleSave(l);toast('Сохранено')}else if(p)t.value=p.name;return}
  case 'scNum':case 'scPos':{const l=clone(scPeople()),p=l.find(x=>x.id===t.dataset.id);if(p){p[t.dataset.ch==='scNum'?'num':'pos']=t.value.trim().slice(0,12);scPeopleSave(l);toast('Сохранено')}return}
  case 'scNorm':{const v=Math.max(0,Math.min(400,Math.round(+t.value||0)));scPut({n:{[t.dataset.id]:v}},S.ui.ym);t.blur();scR();return}
  case 'nWho':{try{localStorage.setItem('allo_walker',t.value.trim())}catch(e){}toast('Сохранено');return}
  case 'storeName':{const n=t.value.trim()||'Алло';saveCfg({storeName:n});toast('Сохранено');return}
  case 'avatar':{const f=t.files&&t.files[0];if(!f)return;const e=D().emps.find(x=>x.id===d.id);if(!e)return;
   const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
     const s=Math.min(im.width,im.height);g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);e.avatar=c.toDataURL('image/jpeg',0.72);saveEmp(e);S._keep=true;render();toast('Фото обновлено')};
     im.onerror=()=>toast('Не удалось прочитать картинку');im.src=fr.result};fr.readAsDataURL(f);return}}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(t&&$('#app')&&$('#app').contains(t)&&!t.disabled)act(t.dataset.act,t)});
document.addEventListener('change',e=>{const t=e.target.closest('[data-ch]');if(t)ch(t.dataset.ch,t)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('input[data-ch]')){e.target.blur();return}
 const tg=e.target;if(e.ctrlKey||e.metaKey||e.altKey)return;if(tg&&tg.matches&&tg.matches('input,textarea,select,[contenteditable]'))return;
 if(!S.user&&!S.demo)return;const k=e.key,tabs=['zones','people','home','contest','set'];
 if(k>='1'&&k<='6'){S.ui.tab=tabs[+k-1];if(S.ui.tab==='people')S.ui.emp=null;render();window.scrollTo(0,0);return}
 if(S.ui.tab!=='zones')return;
 if(k==='Escape'){if((S.ui.zMulti||[]).length){S.ui.zMulti=[]}else if(S.ui.zPaint){S.ui.zPaint=null}else if(S.ui.zSel){S.ui.zSel=null}else if(S.ui.zEdit){S.ui.zEdit=false}else return;render();return}
 if(k==='e'||k==='E'||k==='у'||k==='У'){S.ui.zEdit=!S.ui.zEdit;S.ui.zPaint=null;render();return}
 if(k==='+'||k==='='){zoomBtn(1);return}if(k==='-'||k==='_'){zoomBtn(-1);return}if(k==='0'){zoomBtn(0);return}
 if(k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){const v=zvb(),st=v.w*0.08;if(S.zv){S.zv.x+=k==='ArrowLeft'?-st:k==='ArrowRight'?st:0;S.zv.y+=k==='ArrowUp'?-st:k==='ArrowDown'?st:0;zclamp();zApplyView();e.preventDefault()}}});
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
  const kpn=(re,re2)=>{const x=kp.find(q=>re.test(q.name)&&re2.test(q.name));return x?x.id:''};
  const auto=hl=>{if(/^м[іи]гр/.test(hl))return kpn(/нкп/i,/київстар|киевстар|кс|ks/i)||kpn(/нкп/i,/./)||'nkp';if(/нкп/.test(hl)){if(/вф|vf|водаф/.test(hl))return kpn(/нкп/i,/водаф|вф|vodaf|vf/i)||kpn(/нкп/i,/./)||'nkp';if(/кс|київстар|киевстар/.test(hl))return kpn(/нкп/i,/київстар|киевстар|кс|ks/i)||kpn(/нкп/i,/./)||'nkp'}if(/серв[іи]с/.test(hl)&&hl.indexOf('%')>=0)return 'servpct';return ''};
  const fixed=!!(S.cfg&&S.cfg.repMapV40);
  const colMap=pr.headers.map(h=>{const hl=String(h).toLowerCase().replace(/\s/g,'');const au=auto(hl);let k;if(!fixed&&(au||/нкп|^м[іи]гр/.test(hl)))k=au;else{k=saved[hKey(h)];if(!kp.find(x=>x.id===k))k=au}if(k==='__skip')k='';return kp.find(x=>x.id===k)?k:''});
  const empMap=pr.emps.map(e=>{const k=savedE[normName(e.name)];return getEmps().find(x=>x.id===k)?k:guessEmp(e.name)});
  S.rep=Object.assign(pr,{file:f.name,date:S.ui.date,colMap,empMap,cum:!(S.cfg&&S.cfg.repCum===false)});
  S.ui.qa=false;S.ui.tab='set';S.ui.set='entry';render();window.scrollTo(0,0)}
 catch(e){toast(e&&e.message?e.message:'Не получилось прочитать файл')}}
function viewImport(){
 const R=S.rep,em=getEmps(),kp=getKpis().filter(k=>k.kind!=='ratio');
 let h='<div class="card pbar"><h3>Отчёт из файла</h3><p class="muted" style="margin:6px 0 0">'+esc(R.file)+'</p></div>';
 if(!R.emps.length)return h+'<div class="card"><p>В файле нет строк ТТ '+R.code+'. Проверь, тот ли это файл.</p><button class="btn ghost" data-act="repCancel">Закрыть</button></div>';
 h+='<div class="card"><h3>За какой день</h3><div class="srow"><input type="date" class="grow" data-ch="repDate" value="'+R.date+'" aria-label="Дата отчёта"></div><p class="muted" style="margin:6px 0 0">Цифры за этот день заменят то, что уже введено по выбранным показателям.</p></div>';
 h+='<div class="card"><h3>Цифры в отчёте</h3><div class="srow"><select class="grow" data-ch="repCum" aria-label="За что цифры в отчёте"><option value="1"'+(R.cum?' selected':'')+'>Накопительно с начала месяца</option><option value="0"'+(R.cum?'':' selected')+'>За один день</option></select></div><p class="muted" style="margin:6px 0 0">'+(R.cum?'Штуки (НКП, МНП) приложение само разнесёт по дням: сегодняшняя цифра минус прошлый загруженный отчёт этого месяца. Проценты запоминаются как последнее значение месяца.':'Каждая цифра считается дневной, штуки складываются за месяц.')+'</p></div>';
 h+='<div class="card"><h3>Кто есть кто</h3><p class="muted" style="margin:0 0 6px">Нашёл в файле '+R.emps.length+' чел. по ТТ '+R.code+'.</p>'+R.emps.map((e,i)=>
  '<div class="srow"><span class="grow">'+esc(e.name)+'</span><select data-ch="repEmp" data-i="'+i+'" aria-label="Сотрудник для '+esc(e.name)+'"><option value="">Не загружать</option>'+em.map(x=>'<option value="'+esc(x.id)+'"'+(R.empMap[i]===x.id?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></div>').join('')+'</div>';
 h+='<div class="card"><h3>Куда занести колонки</h3><p class="muted" style="margin:0 0 6px">Несколько колонок можно отправить в один показатель, они сложатся: «Мігр. КС» и «НКП КС» складываются в НКП Київстар, «НКП ВФ» идёт в НКП Водафон. МНП в отчёте не берём, его добавляй вручную кнопкой «+».</p>'+
  R.headers.map((c,i)=>'<div class="srow"><div class="grow"><b>'+esc(c)+'</b><small style="display:block" class="muted">итог ТТ: '+fv(c,R.total?R.total[i]:null)+'</small></div><select data-ch="repCol" data-i="'+i+'" aria-label="Показатель для '+esc(c)+'"><option value="">Справка</option>'+kp.map(k=>'<option value="'+esc(k.id)+'"'+(R.colMap[i]===k.id?' selected':'')+'>'+esc(k.name)+'</option>').join('')+'</select></div>').join('')+'</div>';
 h+='<div class="row-gap"><button class="btn" data-act="repSave">Сохранить в приложение</button><button class="btn ghost" data-act="repCancel">Отмена</button></div>';
 return h}
function prevReport(eid,date){const Rp=D().reports||{};let best=null;for(const id in Rp){const r=Rp[id];if(r&&r.e===eid&&r.d<date&&r.d.slice(0,7)===date.slice(0,7)&&r.h&&r.c&&(!best||r.d>best.d))best=r}return best}
function repSave(){
 const R=S.rep;if(!R)return;const dd=D();const date=R.date;let n=0;
 const mapC={};R.colMap.forEach((k,i)=>{if(k){(mapC[k]=mapC[k]||[]).push(i)}});
 R.emps.forEach((e,ri)=>{const eid=R.empMap[ri];if(!eid)return;
  for(const k in mapC){const kk=getKpis().find(x=>x.id===k);
   if(kk&&kk.kind==='pct'){const i=mapC[k][0];let v=+e.vals[i];if(!isFinite(v))v=0;let mx=0;R.emps.forEach(q=>{const w=+q.vals[i];if(isFinite(w))mx=Math.max(mx,Math.abs(w))});if(mx>0&&mx<=1.0001)v*=100;
    if(R.cum&&!kk.cum){kk.cum=true;saveKpi(kk)}else if(!R.cum&&kk.cum){kk.cum=false;saveKpi(kk)}
    setEntry(date,eid,k,Math.round(v*100)/100);setEntry(date,eid,k+'__b',100);continue}
   let sum=0;mapC[k].forEach(i=>{sum+=+e.vals[i]||0});
   if(R.cum){const pr=prevReport(eid,date);if(pr){let ps=0;mapC[k].forEach(i=>{const j=pr.h.indexOf(R.headers[i]);if(j>=0)ps+=+pr.c[j]||0});sum-=ps}}
   setEntry(date,eid,k,Math.round(sum*100)/100)}
  saveReport(date,eid,R.headers,e.vals);n++});
 if(R.total)saveReport(date,'_store',R.headers,R.total);
 const cm=Object.assign({},(S.cfg&&S.cfg.repMap)||{}),em=Object.assign({},(S.cfg&&S.cfg.repEmp)||{});
 R.headers.forEach((h,i)=>{if(R.colMap[i])cm[hKey(h)]=R.colMap[i];else delete cm[hKey(h)]});
 R.emps.forEach((e,i)=>{if(R.empMap[i])em[normName(e.name)]=R.empMap[i]});
 saveCfg({repMap:cm,repEmp:em,repMapV40:true});
 S.ui.date=date;S.ui.ym=date.slice(0,7);S.rep=null;S._keep=true;render();toast('Загружено: '+n+' сотр.')}
function saveReport(date,eid,headers,vals){const id=date+'_'+eid,doc={d:date,e:eid,month:date.slice(0,7),h:headers.slice(),c:vals.map(v=>v==null?null:v)};
 D().reports=D().reports||{};D().reports[id]=doc;if(live())qWrite('reports/'+id,()=>S.db.doc('reports/'+id).set(clone(doc)))}
function repCard(e){
 const R=D().reports||{};let best=null;for(const id in R){const r=R[id];if(r&&r.e===e.id&&(!best||r.d>best.d))best=r}
 if(!best)return '';
 return '<div class="card"><h3>Из отчёта за '+dLabel(best.d)+'</h3><div class="grid">'+best.h.map((h,i)=>'<div><small>'+esc(h)+'</small><div style="font-weight:600" class="num-t">'+fv(h,best.c[i])+'</div></div>').join('')+'</div></div>'}

/* ================= zones on the planogram ================= */
const ZPAL=['#22b04f','#2f62e0','#ff7f27','#8b1e33','#a855f7','#06b6d4','#eab308','#ec4899'];
const ZNONE='#7c8696';
const PLAN={src:'planogram.jpg?v=6',w:2560,h:1748};
const PLAN_ZONES=[
 {k:"akstv",name:"Акс ТВ",who:"Іван",pts:[650, 529, 790, 529, 790, 668, 650, 668]},
 {k:"aksrk",name:"Акс РК",who:"Іван",pts:[661, 540, 690, 540, 690, 658, 661, 658]},
 {k:"pol1",name:"Полиця / тумба 1",who:"Іван",pts:[796, 536, 925, 536, 925, 661, 796, 661]},
 {k:"pol2",name:"Полиця / тумба 2",who:"Іван",pts:[927, 536, 1056, 536, 1056, 661, 927, 661]},
 {k:"pol3",name:"Полиця / тумба 3",who:"Іван",pts:[1056, 536, 1185, 536, 1185, 661, 1056, 661]},
 {k:"pol4",name:"Полиця / тумба 4",who:"Іван",pts:[1185, 536, 1312, 536, 1312, 661, 1185, 661]},
 {k:"xiaomi",name:"БЗ Xiaomi",who:"Іван",pts:[1322, 536, 1586, 536, 1586, 641, 1322, 641]},
 {k:"samsung",name:"БЗ Samsung",who:"Іван",pts:[1593, 536, 1889, 536, 1889, 641, 1593, 641]},
 {k:"tws",name:"TWS",who:"Іван",pts:[2279, 476, 2313, 476, 2313, 727, 2279, 727]},
 {k:"acoustic",name:"Акустика",who:"Іван",pts:[2313, 468, 2346, 468, 2346, 745, 2313, 745]},
 {k:"vitrina",name:"Вітрина БТ",who:"Артем",pts:[650, 789, 700, 789, 700, 1046, 650, 1046]},
 {k:"rozetki",name:"Роутери",who:"Артем",pts:[2071, 318, 2108, 318, 2108, 450, 2071, 450]},
 {k:"sm_l",name:"Смартфони (ліво)",who:"Артем",pts:[859, 803, 908, 803, 908, 983, 859, 983]},
 {k:"sm_top",name:"Смартфони (верх)",who:"Артем",pts:[935, 792, 1074, 792, 1074, 822, 935, 822]},
 {k:"sm_isl",name:"Смартфони (острів)",who:"Артем",pts:[942, 831, 1067, 831, 1067, 998, 942, 998]},
 {k:"sm_bot",name:"Смартфони РЕФ",who:"Артем",pts:[935, 1008, 1074, 1008, 1074, 1035, 935, 1035]},
 {k:"sm_r",name:"Смартфони (право)",who:"Артем",pts:[1080, 831, 1112, 831, 1112, 991, 1080, 991]},
 {k:"iqos",name:"IQOS / ТО партнера",who:"Артем",pts:[1330, 831, 1383, 831, 1383, 991, 1330, 991]},
 {k:"it_isl",name:"Акс IT (острів)",who:"Артем",pts:[1388, 824, 1527, 824, 1527, 1004, 1388, 1004]},
 {k:"it_wall",name:"Акс IT (стійка)",who:"Артем",pts:[1535, 831, 1555, 831, 1555, 998, 1535, 998]},
 {k:"apple",name:"БЗ Apple / стійка",who:"Артем",pts:[1725, 816, 1822, 816, 1822, 983, 1725, 983]},
 {k:"nav_isl",name:"Навушники (острів)",who:"Артем",pts:[1857, 824, 1995, 824, 1995, 1004, 1857, 1004]},
 {k:"chohl_t",name:"Чохли (верх)",who:"Ілля",pts:[131, 892, 503, 892, 503, 917, 131, 917]},
 {k:"chohl_s",name:"Чохли (бік)",who:"Ілля",pts:[477, 917, 503, 917, 503, 1057, 477, 1057]},
 {k:"auto",name:"Автотовари",who:"Ілля",pts:[173, 1003, 205, 1003, 205, 1160, 173, 1160]},
 {k:"lampy",name:"Лампи",who:"Ілля",pts:[124, 1170, 156, 1170, 156, 1454, 124, 1454]},
 {k:"vagy",name:"Ваги",who:"Ілля",pts:[156, 1188, 198, 1188, 198, 1454, 156, 1454]},
 {k:"rukz",name:"Рюкзаки / Акс БТ",who:"Ілля",pts:[131, 1514, 503, 1514, 503, 1532, 131, 1532]},
 {k:"pobut",name:"Побутова техніка (стіл)",who:"Ілля",pts:[789, 1185, 1102, 1185, 1102, 1338, 789, 1338]},
 {k:"samokat",name:"Самокати",who:"Ілля",pts:[703, 1478, 1119, 1478, 1119, 1601, 703, 1601]},
 {k:"sm_round",name:"Смартфони (круглий)",who:"Ян",pts:[1496, 1246, 1490, 1286, 1471, 1322, 1443, 1350, 1407, 1369, 1367, 1375, 1328, 1369, 1292, 1350, 1263, 1322, 1245, 1286, 1239, 1246, 1245, 1207, 1263, 1171, 1292, 1142, 1328, 1124, 1367, 1118, 1407, 1124, 1443, 1142, 1471, 1171, 1490, 1207]},
 {k:"watch",name:"Годинники / ноутбуки / планшети",who:"Ян",pts:[1656, 1170, 1905, 1170, 1905, 1323, 1656, 1323]},
 {k:"kasir_zone",name:"Касова стійка",who:"Ян",pts:[2089, 1038, 2279, 1038, 2279, 1576, 2089, 1576]},
 {k:"kasa",name:"Каса",who:"Ян",pts:[2160, 1046, 2224, 1046, 2224, 1296, 2160, 1296]},
 {k:"term1",name:"Термінал 1",who:"Ян",pts:[2164, 1357, 2213, 1357, 2213, 1407, 2164, 1407]},
 {k:"term2",name:"Термінал 2",who:"Ян",pts:[2164, 1524, 2213, 1524, 2213, 1573, 2164, 1573]},
 {k:"stand_r",name:"Стенд червоний",who:"Ян",pts:[1880, 1499, 1944, 1499, 1944, 1562, 1880, 1562]},
 {k:"stand_g",name:"Стенд сірий",who:"Ян",pts:[1954, 1499, 2013, 1499, 2013, 1562, 1954, 1562]},
 {k:"column",name:"Колона",who:"Ян",pts:[1385, 1506, 1525, 1506, 1525, 1662, 1385, 1662]}];
const PLAN_SCENE=[{"k": "w_left", "name": "Стена слева", "t": "wall", "r": [48, 137, 77, 1748]}, {"k": "w_topl", "name": "Стена сверху слева", "t": "wall", "r": [48, 137, 604, 167]}, {"k": "w_back_r", "name": "Стена подсобки", "t": "wall", "r": [495, 167, 601, 660]}, {"k": "w_mid", "name": "Стена между залом и подсобкой", "t": "wall", "r": [601, 383, 2040, 457]}, {"k": "w_sub_l", "name": "Стена слева от субаренды", "t": "wall", "r": [1440, 0, 1467, 383]}, {"k": "w_sub_t", "name": "Стена сверху (субаренда)", "t": "wall", "r": [1440, 0, 2100, 29]}, {"k": "w_r1", "name": "Стена справа от субаренды", "t": "wall", "r": [2040, 29, 2067, 440]}, {"k": "w_r_top", "name": "Стена сверху (комната справа)", "t": "wall", "r": [2040, 29, 2360, 56]}, {"k": "w_right", "name": "Правая стена", "t": "wall", "r": [2360, 0, 2500, 1748]}, {"k": "w_in1", "name": "Перегородка 1", "t": "wall", "r": [77, 645, 389, 667]}, {"k": "w_in2", "name": "Перегородка 2", "t": "wall", "r": [368, 645, 389, 771]}, {"k": "w_in3", "name": "Перегородка 3", "t": "wall", "r": [389, 749, 597, 771]}, {"k": "w_bl", "name": "Стена снизу слева", "t": "wall", "r": [504, 1629, 1224, 1748]}, {"k": "w_bl2", "name": "Стена снизу слева (угол)", "t": "wall", "r": [77, 1540, 533, 1571]}, {"k": "w_bl3", "name": "Стена снизу (стык)", "t": "wall", "r": [504, 1540, 533, 1748]}, {"k": "w_br", "name": "Стена снизу справа", "t": "wall", "r": [1717, 1629, 2360, 1748]}, {"k": "room_18", "name": "Комната 1,8 м²", "t": "room", "r": [1467, 29, 1736, 209]}, {"k": "room_sub", "name": "Субаренда 2,0 м²", "t": "room", "r": [1467, 213, 1736, 383], "fill": "#fae3d2"}, {"k": "room_r", "name": "Комната справа", "t": "room", "r": [2067, 56, 2360, 443]}, {"k": "tpz", "name": "ТПЗ", "t": "back", "r": [2144, 200, 2347, 297]}, {"k": "sp", "name": "СП", "t": "back", "r": [2304, 347, 2353, 437]}, {"k": "b_shafa1", "name": "Шафа", "t": "back", "r": [173, 167, 216, 267]}, {"k": "b_stil1", "name": "Стіл", "t": "back", "r": [216, 167, 257, 267]}, {"k": "b_shafa2", "name": "Шафа", "t": "back", "r": [173, 271, 216, 376]}, {"k": "b_stil2", "name": "Стіл", "t": "back", "r": [216, 271, 257, 376]}, {"k": "b_sq1", "name": "Тумба", "t": "back", "r": [267, 180, 337, 257]}, {"k": "b_sq2", "name": "Тумба", "t": "back", "r": [267, 277, 337, 355]}, {"k": "b_sq3", "name": "Тумба", "t": "back", "r": [177, 388, 240, 459]}, {"k": "b_shafado", "name": "Шафа д/о", "t": "back", "r": [416, 167, 485, 299]}, {"k": "b_gd", "name": "ГД", "t": "back", "r": [440, 312, 489, 477]}, {"k": "b_shafa3", "name": "Шафа", "t": "back", "r": [173, 503, 244, 641]}];
const PLAN_AREAS=[
 {k:'ivan_a',name:'Іван: верхний ряд',who:'Іван',r:[627,462,2354,688]},
 {k:'ivan_b',name:'Іван: у правой стены',who:'Іван',r:[2112,688,2354,990]},
 {k:'artem_a',name:'Артем: центральный остров',who:'Артем',r:[627,739,2068,1094]},
 {k:'illya_a',name:'Ілля: левая стена',who:'Ілля',r:[79,858,553,1538]},
 {k:'illya_b',name:'Ілля: бытовая техника',who:'Ілля',r:[553,1125,1175,1623]},
 {k:'yan_a',name:'Ян: у правой стены',who:'Ян',r:[2074,1004,2352,1131]},
 {k:'yan_b',name:'Ян: касса и витрины',who:'Ян',r:[1219,1131,2352,1598]}];
const areaPts=r=>[r[0],r[1],r[2],r[1],r[2],r[3],r[0],r[3]];
const OLD_BIG=['ivan','artem','illya','yan'];
const zid=k=>'zo-'+k,zaid=k=>'za-'+k;
const rectPts=b=>[b[0],b[1],b[2],b[1],b[2],b[3],b[0],b[3]].map(Math.round);
const isRect=p=>p.length===8&&p[0]===p[6]&&p[2]===p[4]&&p[1]===p[3]&&p[5]===p[7];
const ZFIXED={};
const zRects=z=>{if(z.rs&&z.rs.length>=4){const o=[];for(let i=0;i+3<z.rs.length;i+=4)o.push(z.rs.slice(i,i+4));return o}return[zBox(z)]};
const zBoxOf=rs=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;rs.forEach(r=>{a=Math.min(a,r[0]);b=Math.min(b,r[1]);c=Math.max(c,r[2]);d=Math.max(d,r[3])});return[a,b,c,d]};
const zEditBox=z=>zBoxOf(zRects(z)).slice();
const ZSH={g:{a:.35,b:.35},l:{a:.35,b:.35},p:{a:.25,b:.4},t:{a:.3,b:.4}};
let ZBASE=null;
function zBuild(t,bx,a,b){const[x0,y0,x1,y1]=bx,w=x1-x0,h=y1-y0,m=(x0+x1)/2;a=Math.max(.12,Math.min(t==='p'?.45:.88,a));b=Math.max(.12,Math.min(.88,b));const tw=a*w,th=b*h;let r;
 if(t==='g')r=[x0,y0,x1,y0+th,x0,y0+th,x0+tw,y1];else if(t==='l')r=[x0,y0,x0+tw,y1,x0+tw,y1-th,x1,y1];else if(t==='p')r=[x0,y0,x1,y0+th,x0,y0+th,x0+tw,y1,x1-tw,y0+th,x1,y1];else r=[x0,y0,x1,y0+th,m-tw/2,y0+th,m+tw/2,y1];
 return{rs:r.map(Math.round),a,b}}
function zNotch(z){const t=z.shape.t,bx=zBoxOf(zRects(z)),[x0,y0,x1,y1]=bx,w=x1-x0,h=y1-y0,a=z.shape.a,b=z.shape.b,m=(x0+x1)/2;
 return t==='g'||t==='p'?[x0+a*w,y0+b*h]:t==='l'?[x0+a*w,y1-b*h]:[m+a*w/2,y0+b*h]}
function zNotchSet(z,px,py){const sh=z.shape,t=sh.t,bx=zBoxOf(zRects(z)),[x0,y0,x1,y1]=bx,w=x1-x0,h=y1-y0,m=(x0+x1)/2;let a,b;
 if(t==='g'||t==='p'){a=(px-x0)/w;b=(py-y0)/h}else if(t==='l'){a=(px-x0)/w;b=(y1-py)/h}else{a=2*(px-m)/w;b=(py-y0)/h}
 const r=zBuild(t,bx,a,b);sh.a=r.a;sh.b=r.b;z.rs=r.rs;z.pts=rectPts(bx)}
function zSetPart(z,b){b=b.map(Math.round);
 if(z.rs&&z.shape){const r=zBuild(z.shape.t,b,z.shape.a,z.shape.b);z.rs=r.rs;z.pts=rectPts(b);return}
 if(z.rs){const base=ZBASE&&ZBASE.id===z.id?ZBASE:{id:z.id,rs0:z.rs.slice(),ob:zBoxOf(zRects(z))};const o=base.ob,w=o[2]-o[0]||1,h=o[3]-o[1]||1;
  z.rs=base.rs0.map((v,i)=>Math.round(i%2?b[1]+(v-o[1])/h*(b[3]-b[1]):b[0]+(v-o[0])/w*(b[2]-b[0])));z.pts=rectPts(zBoxOf(zRects(z)));return}
 z.pts=rectPts(b)}
const zCen=z=>{const b=zBoxOf(zRects(z));return[(b[0]+b[2])/2,(b[1]+b[3])/2]};
function zRP(z,x,y,inv){const t=z.rot||0;if(!t)return[x,y];const c=zCen(z),a=(inv?-t:t)*Math.PI/180,co=Math.cos(a),si=Math.sin(a),dx=x-c[0],dy=y-c[1];return[c[0]+dx*co-dy*si,c[1]+dx*si+dy*co]}
const zIn=(z,x,y)=>{if(z.rot){const q=zRP(z,x,y,true);x=q[0];y=q[1]}return zIn0(z,x,y)};
const zIn0=(z,x,y)=>z.rs?zRects(z).some(r=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]):inPoly(x,y,z.pts);
const zIsSel=z=>S.ui.zSel===z.id||(S.ui.zMulti||[]).indexOf(z.id)>=0;
function zOutline(rects){const xs=[...new Set(rects.flatMap(r=>[r[0],r[2]]))].sort((a,b)=>a-b),ys=[...new Set(rects.flatMap(r=>[r[1],r[3]]))].sort((a,b)=>a-b);
 const cov=(i,j)=>i>=0&&j>=0&&i<xs.length-1&&j<ys.length-1&&rects.some(r=>xs[i]>=r[0]&&xs[i+1]<=r[2]&&ys[j]>=r[1]&&ys[j+1]<=r[3]);
 const E=new Map(),add=(a,b,c,d)=>{const k=a+','+b;if(!E.has(k))E.set(k,[]);E.get(k).push([c,d])};
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++){if(!cov(i,j))continue;
  if(!cov(i,j-1))add(xs[i],ys[j],xs[i+1],ys[j]);if(!cov(i+1,j))add(xs[i+1],ys[j],xs[i+1],ys[j+1]);if(!cov(i,j+1))add(xs[i+1],ys[j+1],xs[i],ys[j+1]);if(!cov(i-1,j))add(xs[i],ys[j+1],xs[i],ys[j])}
 const loops=[];let guard=0;
 while(E.size&&guard++<200){const sk=E.keys().next().value;let cur=sk;const pts=[];let g2=0;
  do{const es=E.get(cur);if(!es||!es.length)break;const e=es.pop();if(!es.length)E.delete(cur);pts.push(cur.split(',').map(Number));cur=e.join(',')}while(cur!==sk&&g2++<500);
  const m=pts.filter((q,i)=>{const a=pts[(i+pts.length-1)%pts.length],b=pts[(i+1)%pts.length];return!((a[0]===q[0]&&q[0]===b[0])||(a[1]===q[1]&&q[1]===b[1]))});
  if(m.length>=3)loops.push(m)}
 return loops}
function zD(z){const rot=!!z.rot,f=(x,y)=>{if(!rot)return x+' '+y;const q=zRP(z,x,y);return Math.round(q[0]*10)/10+' '+Math.round(q[1]*10)/10};
 if(z.rs&&z.rs.length>=8)return zOutline(zRects(z)).map(l=>'M'+l.map(q=>f(q[0],q[1])).join('L')+'Z').join(' ');
 const q=z.pts;let o='M'+f(q[0],q[1]);for(let i=2;i<q.length;i+=2)o+='L'+f(q[i],q[i+1]);return o+'Z'}
function zFixRect(z){if(z.kind!=='zone'||isRect(z.pts))return;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<z.pts.length;i+=2){x0=Math.min(x0,z.pts[i]);x1=Math.max(x1,z.pts[i]);y0=Math.min(y0,z.pts[i+1]);y1=Math.max(y1,z.pts[i+1])}
 z.pts=rectPts([x0,y0,x1,y1]);if(!ZFIXED[z.id]){ZFIXED[z.id]=1;setTimeout(()=>{try{saveZone(z)}catch(_){}},400)}}
const ZLEG={};
function zLegacy(z){if(z.kind&&!(z.kind==='obj'&&!z.pk))return false;if(!ZLEG[z.id]){ZLEG[z.id]=1;setTimeout(()=>{try{delZoneDb(z.id)}catch(_){}},500)}return true}
let ZMIGD=false;
function zMig(){if(ZMIGD||S.demo||!allLoaded()||!live())return;const zs=D().zones||[];if(!zs.length)return;ZMIGD=true;try{zMig2(zs)}catch(e){}}
// Предметы мебели нельзя двигать вручную, поэтому их форма всегда должна совпадать с картинкой планограммы.
function zHeal(zs){const seen={};let n=0;
 zs.filter(z=>z&&z.kind==='obj'&&z.pk).sort((a,b)=>(b.emp?1:0)-(a.emp?1:0)).forEach(z=>{const p=PLAN_ZONES.find(q=>q.k===z.pk);if(!p)return;
  if(seen[z.pk]){const i=zs.indexOf(z);if(i>=0)zs.splice(i,1);delZoneDb(z.id);n++;return}seen[z.pk]=1;
  if(String(z.pts)===String(p.pts)&&!z.rs&&!z.shape&&!z.rot)return;
  z.pts=p.pts.slice();delete z.rs;delete z.shape;delete z.rot;saveZone(z);n++});return n}
function zMig2(zs){
 const o=zs.find(q=>q.pk==='rozetki'&&!isZone(q));
 if(o){let ch=false;if(o.name==='Розетки'){o.name='Роутери';ch=true}
  if(o.pts&&o.pts.length===8&&o.pts[0]===859&&o.pts[1]===803&&o.pts[2]===908){o.pts=[2071,318,2108,318,2108,450,2071,450];ch=true}
  if(o.pts&&o.pts.length===8&&o.pts[0]===2095&&o.pts[1]===312){o.pts=[2071,318,2108,318,2108,450,2071,450];ch=true}
  if(ch)saveZone(o)}
 if(!o&&!zs.some(q=>!isZone(q)&&/^(Розетки|Роутери)$/.test(q.name||''))){const pz=PLAN_ZONES.find(q=>q.k==='rozetki'),z={id:zid('rozetki'),pk:'rozetki',kind:'obj',t:'furn',name:pz.name,pts:pz.pts.slice(),emp:''};zs.push(z);saveZone(z)}
 const bad=zs.find(q=>q.pk==='sm_ref');if(bad){bad.pk='sm_l';bad.name='Смартфони (ліво)';saveZone(bad)}
 else if(!zs.some(q=>q.pk==='sm_l')&&!(S.cfg&&S.cfg.refV53)){const pz=PLAN_ZONES.find(q=>q.k==='sm_l'),z={id:zid('sm_l'),pk:'sm_l',kind:'obj',t:'furn',name:pz.name,pts:pz.pts.slice(),emp:''};zs.push(z);saveZone(z)}
 const bt=zs.find(q=>q.pk==='sm_bot'&&!isZone(q));
 if(bt){if(bt.name==='Смартфони (низ)'){bt.name='Смартфони РЕФ';saveZone(bt)}}
 else if(!(S.cfg&&S.cfg.refV53)){const pz=PLAN_ZONES.find(q=>q.k==='sm_bot'),z={id:zid('sm_bot'),pk:'sm_bot',kind:'obj',t:'furn',name:pz.name,pts:pz.pts.slice(),emp:''};zs.push(z);saveZone(z)}
 if(!(S.cfg&&S.cfg.refV53))saveCfg({refV53:true});
 zHeal(zs)}
const getZones=()=>(zMig(),D().zones||[]).filter(z=>z&&z.pts&&z.pts.length>=6&&!zLegacy(z)&&(zFixRect(z),true)).slice().sort((a,b)=>String(a.id).localeCompare(String(b.id)));
const isZone=z=>z.kind==='zone';
const zt=z=>z.t||(isZone(z)?'zone':'furn');
const ownable=z=>isZone(z)||zt(z)==='furn';
const zBox=z=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<z.pts.length;i+=2){x0=Math.min(x0,z.pts[i]);x1=Math.max(x1,z.pts[i]);y0=Math.min(y0,z.pts[i+1]);y1=Math.max(y1,z.pts[i+1])}return[x0,y0,x1,y1]};
function zOwner(z){if(!ownable(z))return '';if(z.emp)return z.emp;if(isZone(z))return '';const b=zBox(z),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
 const hit=(D().zones||[]).filter(q=>q.pts&&isZone(q)&&zIn(q,cx,cy)).sort((a,c)=>zArea(a)-zArea(c))[0];return hit?(hit.emp||''):''}
const zArea=z=>{if(z.rs)return zRects(z).reduce((a,r)=>a+(r[2]-r[0])*(r[3]-r[1]),0);let a=0;for(let i=0,j=z.pts.length-2;i<z.pts.length;j=i,i+=2)a+=(z.pts[j]+z.pts[i])*(z.pts[j+1]-z.pts[i+1]);return Math.abs(a/2)};
const zDrawOrder=()=>getZones().sort((a,b)=>zArea(b)-zArea(a));
function empColor(id){if(!id)return ZNONE;const e=D().emps.find(x=>x.id===id);if(!e)return ZNONE;if(e.zcol!=null)return ZPAL[e.zcol%ZPAL.length];
 const i=getEmps().findIndex(x=>x.id===id);return ZPAL[(i<0?0:i)%ZPAL.length]}
const zOwnerName=z=>{const e=getEmps().find(x=>x.id===zOwner(z));return e?e.name:''};
const ptsStr=z=>{let o=[];for(let i=0;i<z.pts.length;i+=2)o.push(z.pts[i]+','+z.pts[i+1]);return o.join(' ')};
const inPoly=(x,y,pts)=>{let c=false;for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){const xi=pts[i],yi=pts[i+1],xj=pts[j],yj=pts[j+1];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
const segDist=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(ax+t*dx),py-(ay+t*dy))};
const lblCache={};
function labelPt(z){const key=z.pts.join(',');if(lblCache[key])return lblCache[key];
 const xs=z.pts.filter((_,i)=>i%2===0),ys=z.pts.filter((_,i)=>i%2===1);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);let best=[(x0+x1)/2,(y0+y1)/2],bd=-1;
 for(let i=1;i<24;i++)for(let j=1;j<12;j++){const x=x0+(x1-x0)*i/24,y=y0+(y1-y0)*j/12;if(!inPoly(x,y,z.pts))continue;let d=1e9;
  for(let k=0,m=z.pts.length-2;k<z.pts.length;m=k,k+=2)d=Math.min(d,segDist(x,y,z.pts[m],z.pts[m+1],z.pts[k],z.pts[k+1]));if(d>bd){bd=d;best=[x,y]}}
 lblCache[key]=best;if(Object.keys(lblCache).length>200)for(const k in lblCache)delete lblCache[k];return best}
const zInit=n=>String(n||'?').trim().split(/\s+/).map(w=>w.charAt(0)).join('').slice(0,2).toUpperCase();
S.zv=null;
function zvb(){const v=S.zv;if(!v)return{x:0,y:0,w:PLAN.w,h:PLAN.h};return{x:v.x,y:v.y,w:v.w,h:v.w*PLAN.h/PLAN.w}}
function zclamp(){const v=S.zv;if(!v)return;v.w=Math.max(520,Math.min(PLAN.w,v.w));const h=v.w*PLAN.h/PLAN.w;v.x=Math.max(0,Math.min(PLAN.w-v.w,v.x));v.y=Math.max(0,Math.min(PLAN.h-h,v.y));if(v.w>=PLAN.w-1)S.zv=null}
function zApplyView(){const svg=$('#zsvg');if(!svg)return;const b=zvb();if(S.ui.zEdit&&S.ui.zSel)svg.innerHTML=zoneSvgInner(true);svg.setAttribute('viewBox',b.x.toFixed(1)+' '+b.y.toFixed(1)+' '+b.w.toFixed(1)+' '+b.h.toFixed(1))}
function zBadges(){return ''}
const zImgOn=()=>S.ui.zImg!==false;
const zRank=z=>({wall:0,room:1,back:2,zone:3,furn:4}[zt(z)]);
function zStyle(z){const t=zt(z),o=zOwner(z),col=empColor(o),sel=zIsSel(z);
 if(t==='wall')return{fill:'#d6d6d6',fo:1,stroke:sel?'#2f62e0':'#b4b4b4',sw:sel?7:2};
 if(t==='room'||t==='back')return{fill:z.fill||'#ffffff',fo:1,stroke:sel?'#2f62e0':'#4a4a4a',sw:sel?8:3.5};
 if(t==='zone')return{fill:col,fo:sel?.14:.05,stroke:col,sw:sel?8:5};
 return zImgOn()?{fill:col,fo:sel?.5:(o?.26:.0),stroke:o?col:'rgba(0,0,0,0)',sw:sel?7:3}:{fill:col,fo:sel?.6:(o?.4:.1),stroke:o?col:'#555',sw:sel?9:4}}
function zLabel(z){const t=zt(z);if(zImgOn()||t==='wall'||t==='zone'||!z.name)return '';const b=zBox(z),w=b[2]-b[0],h=b[3]-b[1];if(Math.min(w,h)<26)return '';
 const tall=h>w*1.25,L=tall?h:w,Sh=tall?w:h,nm=String(z.name),fs=Math.min(30,Sh*.62,L/(Math.max(3,nm.length)*.56));if(fs<13)return '';
 const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
 return '<text class="zlab" x="'+cx+'" y="'+cy+'" font-size="'+fs.toFixed(0)+'" text-anchor="middle" dominant-baseline="central"'+(tall?' transform="rotate(-90 '+cx+' '+cy+')"':'')+'>'+esc(nm)+'</text>'}
function zoneSvgInner(edit){
 const zs=getZones(),sel=zs.find(z=>z.id===S.ui.zSel),vb=zvb();
 let h='<defs><filter id="zglow" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'+
  '<rect x="0" y="0" width="'+PLAN.w+'" height="'+PLAN.h+'" fill="#ffffff"/>'+(zImgOn()?'<image href="'+PLAN.src+'" x="0" y="0" width="'+PLAN.w+'" height="'+PLAN.h+'" pointer-events="none"/>':'');
 if(sel&&!S.ui.zPaint&&ownable(sel)&&!(S.ui.zMulti||[]).length)h+='<path class="zspot" fill-rule="evenodd" d="M0 0H'+PLAN.w+'V'+PLAN.h+'H0Z '+zD(sel)+'"/>';
 const ord=zs.filter(z=>!zImgOn()||ownable(z)).sort((a,b)=>(zRank(a)-zRank(b))||(zArea(b)-zArea(a)));
 ord.forEach(z=>{const st=zStyle(z),isSel=zIsSel(z),own=ownable(z);
  h+='<g class="zg'+(own?'':' zstatic')+'" data-z="'+esc(z.id)+'"><path class="zp'+(isSel&&own?' sel':'')+(isZone(z)?' zarea':'')+'" data-zp="'+esc(z.id)+'" d="'+zD(z)+'" fill="'+st.fill+'" fill-opacity="'+st.fo+'" stroke="'+st.stroke+'" stroke-width="'+st.sw+'" stroke-linejoin="round"/>'+
   zLabel(z)+(isSel&&own?'<path class="zants" d="'+zD(z)+'" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="22 16" stroke-linejoin="round" pointer-events="none"/>':'')+'</g>'});
 if(edit&&sel&&isZone(sel)){const b=zEditBox(sel),col=ownable(sel)?empColor(zOwner(sel)):'#2f62e0',sv=$('#zsvg'),px=(sv&&sv.clientWidth)||900,u=vb.w/px,r=u*7,hr=Math.max(u*9,Math.min(u*22,Math.min(b[2]-b[0],b[3]-b[1])/3)),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
  const W=(x,y)=>zRP(sel,x,y),th=sel.rot||0;
  const pill=(dir,x,y,w,hh)=>{const q=W(x,y);return '<rect class="zedge" x="'+(q[0]-w/2)+'" y="'+(q[1]-hh/2)+'" width="'+w+'" height="'+hh+'" rx="'+hh/2+'" fill="'+col+'" stroke="#fff" stroke-width="'+r/3+'" transform="rotate('+th+' '+q[0]+' '+q[1]+')"/><circle data-e="'+dir+'" cx="'+q[0]+'" cy="'+q[1]+'" r="'+hr+'" fill="transparent"/>'};
  const dot=(dir,x,y)=>{const q=W(x,y);return '<circle class="zvt" cx="'+q[0]+'" cy="'+q[1]+'" r="'+r+'" fill="#fff" stroke="'+col+'" stroke-width="'+r/3+'"/><circle data-e="'+dir+'" cx="'+q[0]+'" cy="'+q[1]+'" r="'+hr+'" fill="transparent"/>'};
  h+=pill('n',cx,b[1],r*4,r*1.5)+pill('s',cx,b[3],r*4,r*1.5)+pill('w',b[0],cy,r*1.5,r*4)+pill('e',b[2],cy,r*1.5,r*4)+dot('nw',b[0],b[1])+dot('ne',b[2],b[1])+dot('sw',b[0],b[3])+dot('se',b[2],b[3]);
  {const k0=W(cx,b[1]),k1=W(cx,b[1]-u*34),kr=u*9;h+='<line x1="'+k0[0]+'" y1="'+k0[1]+'" x2="'+k1[0]+'" y2="'+k1[1]+'" stroke="'+col+'" stroke-width="'+r/3+'"/><circle class="zrot" cx="'+k1[0]+'" cy="'+k1[1]+'" r="'+r*1.25+'" fill="'+col+'" stroke="#fff" stroke-width="'+r/3+'"/><path d="M'+(k1[0]-r*.55)+' '+(k1[1]+r*.1)+'a'+r*.6+' '+r*.6+' 0 1 1 '+r*.3+' '+r*.6+'" fill="none" stroke="#fff" stroke-width="'+r/3.2+'" stroke-linecap="round"/><circle data-e="rot" cx="'+k1[0]+'" cy="'+k1[1]+'" r="'+Math.max(hr,kr)+'" fill="transparent"/>'}
  if(sel.shape&&sel.rs){const nt=zNotch(sel),nq=W(nt[0],nt[1]);h+='<circle class="znotch" cx="'+nq[0]+'" cy="'+nq[1]+'" r="'+r*1.15+'" fill="'+col+'" stroke="#fff" stroke-width="'+r/3+'"/><circle data-e="notch" cx="'+nq[0]+'" cy="'+nq[1]+'" r="'+hr+'" fill="transparent"/>'}}
 return h}
function zoneSvg(edit){const b=zvb();
 return '<svg id="zsvg" class="zplan'+(edit?' edit':'')+'" viewBox="'+b.x+' '+b.y+' '+b.w+' '+b.h+'" role="img" aria-label="Планограмма с зонами ответственности">'+zoneSvgInner(edit)+'</svg>'}
function zDock(){const em=getEmps(),zs=getZones().filter(ownable),sel=zs.find(z=>z.id===S.ui.zSel);
 const pl=n=>n%10===1&&n%100!==11?'объект':(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'объекта':'объектов');
 return '<div class="zdock">'+em.map(e=>{const n=zs.filter(z=>zOwner(z)===e.id).length,col=empColor(e.id),on=sel&&zOwner(sel)===e.id,brush=S.ui.zPaint===e.id;
  return '<button class="ztok'+(on?' on':'')+(brush?' brush':'')+'" data-tok="'+esc(e.id)+'" style="--c:'+col+'"><span class="ztav">'+avatar(e,46)+'</span><b>'+esc(e.name)+'</b><small>'+(brush?'кисть включена':n+' '+pl(n))+'</small></button>'}).join('')+'</div>'}
// Название зоны или предмета. Пустое и «Новая зона» считаем «без названия».
const zNamed=z=>{const n=String((z&&z.name)||'').trim();return n&&n!=='Новая зона'?n:''};
document.addEventListener('pointerdown',e=>{const i=document.activeElement;if(i&&i.dataset&&i.dataset.ch==='zName'&&e.target!==i)i.blur()},true);
function zNameUI(z){return '<label class="znm"><span>Название</span><span class="srow"><input class="grow" maxlength="40" enterkeyhint="done" autocomplete="off" value="'+esc(zNamed(z))+'" data-ch="zName" data-id="'+esc(z.id)+'" placeholder="Например: Кабели и зарядки"><button class="btn ghost" type="button" data-act="zNameOk">Сохранить</button></span></label>'}
function zNameSync(z){document.querySelectorAll('[data-zn]').forEach(el=>{if(el.dataset.zn===z.id)el.textContent=z.name});
 document.querySelectorAll('[data-znp]').forEach(el=>{if(el.dataset.znp===z.id)el.textContent=zNamed(z)?zNamed(z)+': ':''})}
function zInfo(edit){const zs=getZones(),z=zs.find(q=>q.id===S.ui.zSel);
 if(S.ui.zPaint){const e=getEmps().find(x=>x.id===S.ui.zPaint);return '<div class="note zbrush" style="--c:'+empColor(S.ui.zPaint)+'"><b>Кисть: '+esc(e?e.name:'')+'.</b> Нажимай на зоны и объекты, и они станут его. Чтобы выключить, нажми на его карточку ещё раз.</div>'}

 if((S.ui.zMulti||[]).length&&!z){const m=S.ui.zMulti.length;return '<div class="card zinfo" style="--c:#2f62e0"><h3>Выбрано: '+m+'</h3><p class="muted" style="margin:0 0 8px">Нажми на сотрудника ниже, чтобы отдать ему всё выбранное, или выбери здесь.</p><div class="row-gap">'+getEmps().map(e=>'<button class="btn ghost" data-act="zMultiAssign" data-e="'+esc(e.id)+'"><span class="dot" style="background:'+empColor(e.id)+';display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px"></span>'+esc(e.name)+'</button>').join('')+'<button class="btn ghost" data-act="zMultiClear">Снять выбор</button></div></div>'}
 if(!z)return '<div class="note">'+(edit?'Нажми на зону (цветной прямоугольник) или объект. Тяни за белые кружки и полоски по краям: сторона сдвигается, а фигура остаётся ровным прямоугольником. Саму фигуру можно двигать пальцем.':'Нажми на зону или объект, потом на сотрудника. Там же можно поменять название. Объекты внутри зоны отвечают тому же сотруднику. Или нажми на сотрудника, чтобы включить «кисть». Ещё можно перетащить сотрудника пальцем на зону.')+'</div>';
 const zn=isZone(z),own=zOwnerName(z);
 if(!ownable(z)){return '<div class="card zinfo" style="--c:#7c8696"><h3>'+esc(z.name||'Элемент')+'</h3><p class="muted" style="margin:0 0 4px">Это элемент интерьера (стена, комната, подсобка). У него нет ответственного.</p>'+(edit?'<div class="srow"><input class="grow" value="'+esc(z.name||'')+'" data-ch="zName" data-id="'+esc(z.id)+'" aria-label="Название"></div><div class="row-gap" style="margin-top:10px">'+(z.pk?'<button class="btn ghost" data-act="zReset">Вернуть форму</button>':'')+'<button class="btn '+(S.arm==='zdel'+z.id?'danger':'ghost')+'" data-act="zDel">'+(S.arm==='zdel'+z.id?'Точно удалить':'Удалить')+'</button></div>':'')+'</div>'}
 let h='<div class="card zinfo" style="--c:'+empColor(zOwner(z))+'"><h3>'+(zn?'Зона: ':'')+'<span data-zn="'+esc(z.id)+'">'+esc(z.name||(zn?'Зона':'Объект'))+'</span></h3><p class="muted" style="margin:0 0 4px">'+(own?'Отвечает: <b>'+esc(own)+'</b>'+(!zn&&!z.emp?' (по зоне)':''):'Ответственный не назначен')+'</p>';
 h+=zNameUI(z);
 if(edit){h+=(zn?partsUI(z):'')+
  '<div class="row-gap" style="margin-top:10px">'+(z.pk?'<button class="btn ghost" data-act="zReset">Вернуть форму</button>':'')+'<button class="btn '+(S.arm==='zdel'+z.id?'danger':'ghost')+'" data-act="zDel">'+(S.arm==='zdel'+z.id?'Точно удалить':'Удалить')+'</button></div>'}
 else if(z.emp&&!zn)h+='<div class="row-gap" style="margin-top:8px"><button class="btn ghost" data-act="zClear">Снова как у зоны</button></div>';
 else if(zn&&z.emp)h+='<div class="row-gap" style="margin-top:8px"><button class="btn ghost" data-act="zClear">Снять ответственного</button></div>';
 return h+'</div>'}
function zList(){const zs=getZones().filter(ownable),em=getEmps();if(!zs.length)return '';
 const none=zs.filter(z=>!em.find(e=>e.id===zOwner(z)));
 const chips=a=>a.map(z=>'<button class="zo'+(isZone(z)?' zz':'')+(S.ui.zSel===z.id?' on':'')+'" data-act="zPick" data-id="'+esc(z.id)+'">'+(isZone(z)?'▭ ':'')+'<span data-zn="'+esc(z.id)+'">'+esc(z.name||'Объект')+'</span></button>').join('');
 const srt=a=>a.slice().sort((x,y)=>isZone(y)-isZone(x)||String(x.name).localeCompare(String(y.name),'ru'));
 const wideZ=!!(window.matchMedia&&window.matchMedia('(min-width:900px)').matches),open=S.ui.zLst==null?wideZ:!!S.ui.zLst;
 if(!open)return '<div class="card zlsth"><button class="zlt" data-act="zLst" aria-expanded="false"><b>Кто за что отвечает</b><span class="muted">'+zs.length+' · показать</span><i aria-hidden="true">›</i></button></div>';
 return '<div class="card"><button class="zlt on" data-act="zLst" aria-expanded="true"><b>Кто за что отвечает</b><span class="muted">скрыть</span><i aria-hidden="true">›</i></button>'+em.map(e=>{const mine=srt(zs.filter(z=>zOwner(z)===e.id));
  return '<div class="zgrp" style="--c:'+empColor(e.id)+'"><div class="zgh"><i class="zdot" style="background:'+empColor(e.id)+'"></i><button class="chip" data-act="emp" data-id="'+esc(e.id)+'">'+esc(e.name)+'</button><span class="muted">'+mine.length+'</span></div><div class="zobjs">'+(chips(mine)||'<span class="muted">пока ничего</span>')+'</div></div>'}).join('')+
  (none.length?'<div class="zgrp" style="--c:'+ZNONE+'"><div class="zgh"><i class="zdot" style="background:'+ZNONE+'"></i><b>Без ответственного</b><span class="muted">'+none.length+'</span></div><div class="zobjs">'+chips(srt(none))+'</div></div>':'')+'</div>'}
function zPanels(){const edit=!!S.ui.zEdit;return zDock()+zInfo(edit)+zList()}
function viewZones(){
 const zs=getZones(),edit=!!S.ui.zEdit;
 if(!zs.length&&!edit){return '<div class="card pbar"><h3>Зал</h3></div><div class="card zhero"><div class="zplan-prev"><img src="'+PLAN.src+'" alt="Планограмма"></div><p>Планограмма магазина уже в приложении. Нажми, и я нарисую на ней зоны (цветные прямоугольники) Іван, Артем, Ілля и Ян и разложу по ним объекты: столы, острова, стойки, колонны.</p><button class="btn" data-act="zPreset">Загрузить зоны и объекты с планограммы</button></div>'}
 let h='<div class="zlayout"><div class="zmain"><div class="card pbar ztbar"><h3>Зал</h3><div class="row-gap ztb"><button class="btn'+(edit?'':' ghost')+'" data-act="zEdit">'+(edit?'Готово':'Править форму')+'</button><button class="btn ghost" data-act="zRotate" title="Сдвинуть всех по кругу">Ротация</button><button class="btn ghost" data-act="pdfZones">PDF</button><button class="btn ghost" data-act="pngZones">Картинка</button>'+(edit?'<button class="btn" data-act="zAdd" data-t="zone">+ Зона</button>'+zDelBtn():'')+'</div></div>';
 h+='<div class="zstage"><div class="zfx" id="zfx"></div>'+zoneSvg(edit)+'<div class="zleg" id="zleg">'+zLegend()+'</div>'+'<div class="ztools"><button data-act="zZoom" data-d="1" aria-label="Приблизить">+</button><button data-act="zZoom" data-d="-1" aria-label="Отдалить">−</button><button data-act="zZoom" data-d="0" aria-label="Весь зал">⤢</button><button data-act="zImg" aria-label="Показать исходную картинку" class="'+(zImgOn()?'on':'')+'">▦</button></div></div>';
 if(edit)h+='<div class="row-gap" style="margin:10px 0"><button class="btn" data-act="zAdd" data-t="zone">+ Зона</button>'+zDelBtn()+'</div>';
 return h+'<div class="kbd">Клавиши: E — править, Esc — отмена, + − 0 — масштаб, стрелки — двигать карту, 1–6 — разделы. Колесо мыши — масштаб.</div></div><div class="zside"><div id="zpanels">'+zPanels()+'</div></div></div>'}
function zLegend(){return getEmps().map(e=>'<span><i style="background:'+empColor(e.id)+'"></i>'+esc(e.name)+'</span>').join('')}
function zRefresh(){ // обновить без перерисовки страницы (сохраняет плавную смену цвета)
 const svg=$('#zsvg');if(!svg||S.ui.tab!=='zones'){return false}
 getZones().forEach(z=>{const pg=svg.querySelector('[data-zp="'+z.id+'"]');if(!pg)return;const st=zStyle(z);pg.setAttribute('fill',st.fill);pg.setAttribute('fill-opacity',st.fo);pg.setAttribute('stroke',st.stroke);pg.setAttribute('stroke-width',st.sw);pg.setAttribute('d',zD(z))});
 const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels();const lg=$('#zleg');if(lg)lg.innerHTML=zLegend();return true}
function zFull(){const svg=$('#zsvg');if(svg)svg.innerHTML=zoneSvgInner(!!S.ui.zEdit)}
/* --- эффекты --- */
function zFx(zid,col){const fx=$('#zfx'),svg=$('#zsvg');if(!fx||!svg)return;const z=getZones().find(q=>q.id===zid);if(!z)return;
 const [cx,cy]=labelPt(z),b=zvb();const r=svg.getBoundingClientRect();const px=(cx-b.x)/b.w*r.width,py=(cy-b.y)/b.h*r.height;
 let h='<i class="rip" style="left:'+px+'px;top:'+py+'px;border-color:'+col+'"></i>';
 const w=document.createElement('div');w.innerHTML=h;const nodes=[...w.children];nodes.forEach(n=>fx.appendChild(n));setTimeout(()=>nodes.forEach(n=>n.remove()),1100)}
function zAssign(zid,empId){const z=getZones().find(q=>q.id===zid);if(!z||!ownable(z))return;
 if(zOwner(z)===empId)return;z.emp=empId;saveZone(z);zRefresh();zFull();zFx(zid,empColor(empId));
 toast((zOwnerName(z)||'Никто')+' → '+(z.name||'объект'))}
function zMarq(d){try{const svg=$('#zsvg');if(!svg||!svg.querySelector||!document.createElementNS)return;let r=svg.querySelector('.zmarq');if(!r){r=document.createElementNS('http://www.w3.org/2000/svg','rect');r.setAttribute('class','zmarq');svg.appendChild(r)}
 r.setAttribute('x',Math.min(d.x0,d.x1));r.setAttribute('y',Math.min(d.y0,d.y1));r.setAttribute('width',Math.abs(d.x1-d.x0));r.setAttribute('height',Math.abs(d.y1-d.y0))}catch(_){}}
function zAssignMany(ids,empId){let n=0;ids.forEach(id=>{const z=getZones().find(q=>q.id===id);if(z&&ownable(z)){z.emp=empId;saveZone(z);n++}});S.ui.zMulti=[];zRefresh();zFull();const e=getEmps().find(x=>x.id===empId);toast((e?e.name:'')+' → '+n+' '+(n===1?'объект':'объектов'))}
function zDelBtn(){return '<button class="btn ghost" data-act="zDelSel">Удалить зону</button>'}
function rotUI(z){const a=Math.round(z.rot||0);return '<p class="muted" style="margin:10px 0 0;font-size:13px">Угол наклона: <b>'+a+'°</b></p><div class="row-gap" style="margin-top:8px"><button class="btn ghost" data-act="zRot" data-d="-15">⟲ −15°</button><button class="btn ghost" data-act="zRot" data-d="15">⟳ +15°</button><button class="btn ghost" data-act="zRot" data-d="90">90°</button><button class="btn ghost" data-act="zRot" data-d="0">Ровно</button></div><p class="muted" style="margin:6px 0 0;font-size:13px">Или тяни круглую ручку над верхней гранью (Shift: без шага).</p>'}
function partsUI(z){const t=z.shape?z.shape.t:(z.rs?'x':'r'),B=(k,l)=>'<button class="btn '+(t===k?'':'ghost')+'" data-act="zShape" data-s="'+k+'">'+l+'</button>';
 return '<p class="muted" style="margin:10px 0 0;font-size:13px">Форма зоны:</p><div class="row-gap" style="margin-top:8px">'+B('r','▭ Прямоугольник')+B('g','Г')+B('l','L')+B('p','П')+B('t','Т')+'</div>'+(z.shape?'<p class="muted" style="margin:8px 0 0;font-size:13px">Точка внутри угла меняет толщину. Рёбра рамки растягивают всю фигуру.</p>':'')+rotUI(z)}
function zRotate(){const zs=getZones();const owners=getEmps().filter(e=>zs.some(z=>zOwner(z)===e.id)).map(e=>e.id);if(owners.length<2){toast('Нужно хотя бы два сотрудника с объектами');return}
 zs.forEach(z=>{if(!isZone(z)&&!z.emp)return;const i=owners.indexOf(zOwner(z));if(i>=0){z.emp=owners[(i+1)%owners.length];saveZone(z)}});
 S.ui.zSel=null;zRefresh();zFull();zs.filter(z=>zArea(z)>9000).slice(0,8).forEach((z,i)=>setTimeout(()=>zFx(z.id,empColor(zOwner(z))),i*120));toast('Все сдвинулись на одну зону по кругу')}
function zPreset(){const dd=D();dd.zones=dd.zones||[];let made=0;
 dd.zones.filter(z=>OLD_BIG.includes(z.pk)).forEach(z=>delZoneDb(z.id));dd.zones=dd.zones.filter(z=>!OLD_BIG.includes(z.pk));
 const colorOf={'Іван':0,'Артем':1,'Ілля':2,'Ян':3},seen={};
 PLAN_AREAS.forEach(pa=>{const owner=guessEmp(pa.who);let z=dd.zones.find(q=>q.pk===pa.k&&isZone(q));
  if(!z){z={id:zaid(pa.k),pk:pa.k,kind:'zone',name:pa.name,pts:areaPts(pa.r),emp:owner||''};dd.zones.push(z);saveZone(z);made++}
  const e=owner&&dd.emps.find(x=>x.id===owner);if(e&&!seen[owner]){seen[owner]=1;if(e.zcol!==colorOf[pa.who]){e.zcol=colorOf[pa.who];saveEmp(e)}}});
 PLAN_SCENE.forEach(ps=>{let z=dd.zones.find(q=>q.pk===ps.k&&!isZone(q));if(!z){z={id:zid(ps.k),pk:ps.k,kind:'obj',t:ps.t,name:ps.name,pts:areaPts(ps.r),emp:''};if(ps.fill)z.fill=ps.fill;dd.zones.push(z);saveZone(z);made++}});
 PLAN_ZONES.forEach(pz=>{let z=dd.zones.find(q=>q.pk===pz.k&&!isZone(q));
  if(!z){z={id:zid(pz.k),pk:pz.k,kind:'obj',t:'furn',name:pz.name,pts:pz.pts.slice(),emp:''};dd.zones.push(z);saveZone(z);made++}
  else if(!z.kind||!z.t){z.kind='obj';z.t=z.t||'furn';if(!z.emp)z.emp='';saveZone(z)}});
 if(!S.demo)S.zones=dd.zones;S.ui.zSel=null;S._keep=true;render();toast(made?'Добавлено: '+made:'Всё уже на месте')}
function saveZone(z){if(S.demo)return;if(live()){const b=clone(z);delete b.id;qWrite('zones/'+z.id,()=>S.db.doc('zones/'+z.id).set(b))}}
function delZoneDb(id){if(live())qWrite('zones/'+id,()=>S.db.doc('zones/'+id).delete())}
/* --- указатели: перемещение, углы, зум, перетаскивание сотрудников --- */
let zd=null;const zptrs=new Map();let zpinch=null;
function zpt(ev){const svg=$('#zsvg');const r=svg.getBoundingClientRect(),b=zvb();return{x:b.x+(ev.clientX-r.left)*b.w/r.width,y:b.y+(ev.clientY-r.top)*b.h/r.height,k:b.w/r.width}}
// Ребро зоны прилипает к границам предметов (только мебель), которые лежат на пути ребра.
function zObjSnap(dir,v,box,self){const [x0,y0,x1,y1]=box,H=dir==='e'||dir==='w',L=[];
 getZones().forEach(q=>{if(q.id===self.id||zt(q)!=='furn')return;const b=zBox(q);
  const plo=H?b[1]:b[0],phi=H?b[3]:b[2],a0=H?y0:x0,a1=H?y1:x1,ov=Math.min(phi,a1)-Math.max(plo,a0);
  if(ov<(phi-plo)*0.5)return; // предмет реально лежит в полосе зоны
  L.push(H?[b[0],b[2]]:[b[1],b[3]])});
 const all=[];L.forEach(r=>{all.push(r[0],r[1])});
 // допустимо только ребро, которое НЕ режет ни один предмет в полосе
 const ok=all.filter(c=>!L.some(r=>r[0]+3<c&&c<r[1]-3));
 const sib=[];if(self.rs){zRects(self).forEach((r,i)=>{if(i===(S.ui.zPart||0))return;(H?[r[0],r[2]]:[r[1],r[3]]).forEach(c=>sib.push(c))})}
 const pool=(ok.length?ok:all).concat(sib);if(!pool.length)return Math.round(v/5)*5;
 let best=pool[0];pool.forEach(c=>{if(Math.abs(c-v)<Math.abs(best-v))best=c});return best}
function zSettle(z){let[x0,y0,x1,y1]=zBox(z);const b=[x0,y0,x1,y1];
 b[1]=zObjSnap('n',b[1],b,z);b[3]=Math.max(zObjSnap('s',b[3],b,z),b[1]+40);b[0]=zObjSnap('w',b[0],b,z);b[2]=Math.max(zObjSnap('e',b[2],b,z),b[0]+40);return b}
function zGuide(d,t,z){try{zGuide2(d,t,z)}catch(_){}}
function zGuide2(d,t,z){const svg=$('#zsvg');if(!svg||!svg.querySelectorAll||!document.createElementNS)return;svg.querySelectorAll('.zguide').forEach(n=>n.remove());const col=empColor(zOwner(z)),mk=(x1,y1,x2,y2)=>{const l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('class','zguide');l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',x2);l.setAttribute('y2',y2);l.setAttribute('stroke',col);l.setAttribute('pointer-events','none');svg.appendChild(l)};
 if(d.includes('w'))mk(t[0],0,t[0],PLAN.h);if(d.includes('e'))mk(t[2],0,t[2],PLAN.h);if(d.includes('n'))mk(0,t[1],PLAN.w,t[1]);if(d.includes('s'))mk(0,t[3],PLAN.w,t[3])}
const ZCUR={},ZTW={};let ZRAF=0,ZCB=null;function zFullRaf(cb){ZCB=cb||null;if(ZRAF)return;ZRAF=requestAnimationFrame(()=>{ZRAF=0;zFull();const c=ZCB;ZCB=null;if(c)c()})}
function zTween(z,tgt,done){if(ZTW[z.id])cancelAnimationFrame(ZTW[z.id]);
 const step=()=>{const c=ZCUR[z.id]||zEditBox(z);let fin=true;const n=c.map((v,i)=>{const dv=tgt[i]-v;if(Math.abs(dv)<0.6)return tgt[i];fin=false;return v+dv*0.3});
  ZCUR[z.id]=n;zSetPart(z,n);zFull();if(fin){ZTW[z.id]=0;delete ZCUR[z.id];zSetPart(z,tgt);zFull();done&&done()}else ZTW[z.id]=requestAnimationFrame(step)};step()}
function zLines(skip){const xs=[],ys=[];getZones().forEach(q=>{if(q.id===skip.id)return;const b=zBox(q);xs.push(b[0],b[2]);ys.push(b[1],b[3])});return{xs,ys}}
function zSnap(v,lines,tol){let best=null,bd=tol;lines.forEach(l=>{const d=Math.abs(l-v);if(d<=bd){bd=d;best=l}});return best==null?Math.round(v/5)*5:best}
function zMap(pts,o,n){const w=o[2]-o[0]||1,h=o[3]-o[1]||1,out=[];for(let i=0;i<pts.length;i+=2){out.push(Math.round(n[0]+(pts[i]-o[0])/w*(n[2]-n[0])),Math.round(n[1]+(pts[i+1]-o[1])/h*(n[3]-n[1])))}return out}
document.addEventListener('pointerdown',e=>{
 const tok=e.target.closest&&e.target.closest('[data-tok]');
 zClearTok();
 if(tok&&$('#zsvg')){try{tok.setPointerCapture(e.pointerId)}catch(_){}zd={mode:'tok',tok:tok.dataset.tok,id:e.pointerId,sx:e.clientX,sy:e.clientY,moved:false,el:tok};return}
 const svg=e.target.closest&&e.target.closest('#zsvg');if(!svg)return;
 zptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 try{svg.setPointerCapture(e.pointerId)}catch(_){}
 if(zptrs.size===2){const [a,b]=[...zptrs.values()];zpinch={d:Math.hypot(a.x-b.x,a.y-b.y),w:zvb().w,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};zd=null;return}
 const p=zpt(e),edit=!!S.ui.zEdit,sel=getZones().find(z=>z.id===S.ui.zSel);
 const eh=e.target.closest('[data-e]'),zg=e.target.closest('[data-z]');
 if(edit&&sel&&eh){ZBASE=sel.rs?{id:sel.id,rs0:sel.rs.slice(),ob:zBoxOf(zRects(sel))}:null;zd={mode:'edge',z:sel,dir:eh.dataset.e,ob:zEditBox(sel),orig:sel.pts.slice(),id:e.pointerId,moved:false,k:p.k,p0:p};e.preventDefault();return}
 if(zg){let z=getZones().find(q=>q.id===zg.dataset.z);
  if((e.ctrlKey||e.shiftKey||e.metaKey)&&e.pointerType==='mouse'&&z&&ownable(z)){const m=S.ui.zMulti||(S.ui.zMulti=[]),i=m.indexOf(z.id);if(i>=0)m.splice(i,1);else{if(S.ui.zSel&&m.indexOf(S.ui.zSel)<0)m.push(S.ui.zSel);m.push(z.id)}S.ui.zSel=null;zFull();const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels();zd=null;return}
  if(edit&&!S.ui.zInt&&z&&!isZone(z)){const z0=z,b=zBox(z),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;z=getZones().filter(q=>isZone(q)&&zIn(q,cx,cy)).sort((a,c)=>zArea(a)-zArea(c))[0]||(ownable(z0)?z0:null);
   if(!z){zd={mode:'pan',id:e.pointerId,sxp:e.clientX,syp:e.clientY,v0:Object.assign({},zvb()),moved:false};return}}
  S.ui.zMulti=[];
  zd={was:S.ui.zSel===z.id,mode:edit?(isZone(z)||S.ui.zInt?'move':'tap'):'tap',z,id:e.pointerId,sx:p.x,sy:p.y,sxp:e.clientX,syp:e.clientY,orig:z.pts.slice(),rs0:z.rs&&z.rs.slice(),ob:zBox(z),moved:false,k:p.k};
  if(edit&&S.ui.zSel!==z.id){S.ui.zSel=z.id;zFull();const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels()}return}
 if(e.pointerType==='mouse'&&e.button===0&&!zSpace){zd={mode:'marq',id:e.pointerId,x0:p.x,y0:p.y,x1:p.x,y1:p.y,add:e.shiftKey||e.ctrlKey||e.metaKey,moved:false,k:p.k,sxp:e.clientX,syp:e.clientY};e.preventDefault();return}
 zd={mode:'pan',id:e.pointerId,sxp:e.clientX,syp:e.clientY,v0:Object.assign({},zvb()),moved:false}});
let zSpace=false;document.addEventListener('keydown',e=>{if(e.code==='Space'&&!(e.target.matches&&e.target.matches('input,textarea,select,button')))zSpace=true});document.addEventListener('keyup',e=>{if(e.code==='Space')zSpace=false});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#zsvg'))e.preventDefault()});
document.addEventListener('pointermove',e=>{
 if(zptrs.has(e.pointerId))zptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(zpinch&&zptrs.size>=2){const [a,b]=[...zptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(!zpinch.d)return;
  const svg=$('#zsvg'),r=svg.getBoundingClientRect(),v0=zvb();const nw=Math.max(520,Math.min(PLAN.w,zpinch.w*zpinch.d/d));
  const fx=(zpinch.cx-r.left)/r.width,fy=(zpinch.cy-r.top)/r.height;const nh=nw*PLAN.h/PLAN.w;
  S.zv={x:v0.x+(v0.w-nw)*fx,y:v0.y+(v0.h-nh)*fy,w:nw};zclamp();zApplyView();return}
 if(!zd||e.pointerId!==zd.id)return;
 if(zd.mode==='tok'){const dx=e.clientX-zd.sx,dy=e.clientY-zd.sy;
  if(!zd.moved&&Math.hypot(dx,dy)>8&&(e.pointerType!=='touch'||Math.abs(dy)>Math.abs(dx))){zd.moved=true;const g=document.createElement('div');g.className='zghost';g.style.setProperty('--c',zd.el.style.getPropertyValue('--c'));g.innerHTML=zd.el.querySelector('.ztav').innerHTML+'<b>'+esc(zd.el.querySelector('b').textContent)+'</b>';document.body.appendChild(g);zd.ghost=g;zd.el.classList.add('lift')}
  if(zd.moved){zd.ghost.style.left=e.clientX+'px';zd.ghost.style.top=e.clientY+'px';
   const svg=$('#zsvg');let hot=null;if(svg){const r=svg.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){const p=zpt(e);const z=getZones().filter(q=>ownable(q)&&zIn(q,p.x,p.y)).sort((a,b)=>zArea(a)-zArea(b))[0];hot=z?z.id:null}}
   if(hot!==zd.hot){svg&&svg.querySelectorAll('.zp.hot').forEach(n=>n.classList.remove('hot'));const n=hot&&svg.querySelector('[data-zp="'+hot+'"]');if(n)n.classList.add('hot');zd.hot=hot}}
  return}
 if(zd.mode==='pan'){const svg=$('#zsvg'),r=svg.getBoundingClientRect(),v=zd.v0;const dx=e.clientX-zd.sxp,dy=e.clientY-zd.syp;if(Math.hypot(dx,dy)>5)zd.moved=true;
  if(zd.moved&&S.zv){S.zv={x:v.x-dx*v.w/r.width,y:v.y-dy*v.w/r.width,w:v.w};zclamp();zApplyView()}return}
 if(zd.mode==='marq'){const p=zpt(e);zd.x1=p.x;zd.y1=p.y;if(Math.hypot(e.clientX-zd.sxp,e.clientY-zd.syp)>5)zd.moved=true;if(zd.moved)zMarq(zd);return}
 const p=zpt(e);
 if(zd.mode==='tap'){if(Math.hypot(e.clientX-zd.sxp,e.clientY-zd.syp)>6){zd.mode='pan';zd.moved=false;zd.sxp=e.clientX;zd.syp=e.clientY;zd.v0=Object.assign({},zvb())}return}
 const L=zLines(zd.z),tol=zd.k*10;
 if(zd.mode==='move'){const dx=p.x-zd.sx,dy=p.y-zd.sy;if(!zd.moved&&Math.hypot(dx,dy)<8*zd.k)return;zd.moved=true;const o=zd.ob,w=o[2]-o[0],h=o[3]-o[1];
  const sx=()=>Math.round(o[0]+dx),sy=()=>Math.round(o[1]+dy);
  const nx=Math.max(0,Math.min(PLAN.w-w,sx())),ny=Math.max(0,Math.min(PLAN.h-h,sy()));zd.z.pts=zMap(zd.orig,o,[nx,ny,nx+w,ny+h]);if(zd.rs0){const ddx=nx-o[0],ddy=ny-o[1];zd.z.rs=zd.rs0.map((v,i)=>Math.round(v+(i%2?ddy:ddx)))}zFullRaf();return}
 if(zd.mode==='edge'&&zd.dir==='rot'){const c=zCen(zd.z);let a=Math.atan2(p.y-c[1],p.x-c[0])*180/Math.PI+90;if(!e.shiftKey)a=Math.round(a/5)*5;a=((Math.round(a)%360)+360)%360;if(a)zd.z.rot=a;else delete zd.z.rot;zd.moved=true;zFullRaf();return}
 if(zd.mode==='edge'&&zd.dir==='notch'){zd.moved=true;const q=zRP(zd.z,p.x,p.y,true);zNotchSet(zd.z,q[0],q[1]);zFullRaf();return}
 if(zd.mode==='edge'){const o=zd.ob,d=zd.dir,min=zd.z.rs?120:40,th=zd.z.rot||0,ca=Math.cos(th*Math.PI/180),sa=Math.sin(th*Math.PI/180),wx=p.x-zd.p0.x,wy=p.y-zd.p0.y,dx=wx*ca+wy*sa,dy=-wx*sa+wy*ca;let[x0,y0,x1,y1]=o;
  if(d.includes('n'))y0=Math.max(0,Math.min(o[1]+dy,y1-min));
  if(d.includes('s'))y1=Math.min(PLAN.h,Math.max(o[3]+dy,y0+min));
  if(d.includes('w'))x0=Math.max(0,Math.min(o[0]+dx,x1-min));
  if(d.includes('e'))x1=Math.min(PLAN.w,Math.max(o[2]+dx,x0+min));
  const raw=[x0,y0,x1,y1].map(Math.round);zd.moved=true;zd.tgt=raw;zSetPart(zd.z,raw);
  if(th){const c0=[(o[0]+o[2])/2,(o[1]+o[3])/2],c1=[(raw[0]+raw[2])/2,(raw[1]+raw[3])/2],ex=c1[0]-c0[0],ey=c1[1]-c0[1],tx=Math.round(c0[0]+ex*ca-ey*sa-c1[0]),ty=Math.round(c0[1]+ex*sa+ey*ca-c1[1]);zd.z.pts=zd.z.pts.map((v,i)=>v+(i%2?ty:tx));if(zd.z.rs)zd.z.rs=zd.z.rs.map((v,i)=>v+(i%2?ty:tx))}
  zFullRaf()}});
function zClearTok(){try{zClearTok2()}catch(_){}}
function zClearTok2(){document.querySelectorAll&&document.querySelectorAll('.zghost').forEach(n=>n.remove());document.querySelectorAll&&document.querySelectorAll('.ztok.lift').forEach(n=>n.classList.remove('lift'));const sv=$('#zsvg');sv&&sv.querySelectorAll('.zp.hot,.zguide').forEach(n=>{n.classList.remove('hot');if(n.classList.contains('zguide'))n.remove()})}
window.addEventListener&&window.addEventListener('blur',()=>{zClearTok();zd=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden){zClearTok();zd=null}});
function zUp(e){ZBASE=null;
 zptrs.delete(e.pointerId);if(zptrs.size<2)zpinch=null;
 if(!zd){zClearTok();return}
 if(e.pointerId!==zd.id)return;const d=zd;zd=null;
 if(d.mode==='tok'){if(d.ghost)d.ghost.remove();d.el.classList.remove('lift');const svg=$('#zsvg');svg&&svg.querySelectorAll('.zp.hot').forEach(n=>n.classList.remove('hot'));
  if(e.type==='pointercancel')return;
  const mm=S.ui.zMulti||[];if(d.moved){if(d.hot){if(mm.indexOf(d.hot)>=0)zAssignMany(mm,d.tok);else zAssign(d.hot,d.tok)}}else{if(mm.length&&!S.ui.zPaint){zAssignMany(mm,d.tok);return}if(S.ui.zSel&&!S.ui.zPaint)zAssign(S.ui.zSel,d.tok);else{S.ui.zPaint=S.ui.zPaint===d.tok?null:d.tok;S.ui.zSel=null;zFull();const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels()}}return}
 if(d.mode==='marq'){const sv=$('#zsvg');sv&&sv.querySelectorAll('.zmarq').forEach(n=>n.remove());
  if(e.type==='pointercancel')return;
  if(!d.moved){if(!d.add){S.ui.zMulti=[];S.ui.zSel=null}}
  else{const a=Math.min(d.x0,d.x1),b=Math.min(d.y0,d.y1),c=Math.max(d.x0,d.x1),f=Math.max(d.y0,d.y1);
   const hit=getZones().filter(ownable).filter(z=>{const q=zBox(z);return isZone(z)?(q[0]>=a&&q[2]<=c&&q[1]>=b&&q[3]<=f):(q[2]>=a&&q[0]<=c&&q[3]>=b&&q[1]<=f)}).map(z=>z.id);
   const base=d.add?(S.ui.zMulti||[]):[];S.ui.zMulti=[...new Set(base.concat(hit))];S.ui.zSel=null}
  zFull();const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels();return}
 if(d.mode==='tap'||(d.mode==='pan'&&!d.moved)){const p=d.z;
  if(p&&S.ui.zPaint){zAssign(p.id,S.ui.zPaint);return}
  if(p){S.ui.zSel=d.was?null:p.id}else if(S.ui.zSel){S.ui.zSel=null}
  zFull();const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels();S.arm=null;return}
 if(d.mode==='edge')zClearTok();
 if(d.mode==='move'||d.mode==='edge'){if(d.moved)saveZone(d.z);zFull();const pn=$('#zpanels');if(pn)pn.innerHTML=zPanels()}}
document.addEventListener('pointerup',zUp);document.addEventListener('pointercancel',zUp);
document.addEventListener('wheel',e=>{const svg=e.target.closest&&e.target.closest('#zsvg');if(!svg)return;e.preventDefault();
 const r=svg.getBoundingClientRect(),v=zvb(),f=e.deltaY<0?0.85:1.18,nw=Math.max(520,Math.min(PLAN.w,v.w*f)),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;
 S.zv={x:v.x+(v.w-nw)*fx,y:v.y+(v.h-nw*PLAN.h/PLAN.w)*fy,w:nw};zclamp();zApplyView()},{passive:false});
function zAdd(kind){const dd=D();dd.zones=dd.zones||[];const b=zvb(),cx=Math.round(b.x+b.w/2),cy=Math.round(b.y+b.h/2),u=Math.round(Math.min(b.w,b.h)/10);
 const T={zone:['Новая зона',u*4,u*2.6,'zone'],col:['Колонна',u*0.9,u*0.9,'obj'],table:['Стол',u*2,u*1,'obj'],desk:['Стойка',u*3,u*0.8,'obj'],wall:['Стена',u*4,u*0.35,'obj'],round:['Круглый объект',u*1.6,u*1.6,'obj']}[kind||'table'];
 const w=T[1],h=T[2];let pts=[cx-w/2,cy-h/2,cx+w/2,cy-h/2,cx+w/2,cy+h/2,cx-w/2,cy+h/2].map(Math.round);
 if(kind==='round'){pts=[];for(let i=0;i<20;i++){const t=i/20*Math.PI*2;pts.push(Math.round(cx+w/2*Math.cos(t)),Math.round(cy+h/2*Math.sin(t)))}}
 const z={id:nid('z'),kind:T[3],name:T[0],pts,emp:''};if(kind==='wall')z.t='wall';dd.zones.push(z);if(!S.demo)S.zones=dd.zones;saveZone(z);S.ui.zSel=z.id;S._keep=true;render()}
function zoomBtn(d){if(d===0){S.zv=null}else{const v=zvb(),nw=Math.max(520,Math.min(PLAN.w,v.w*(d>0?0.7:1.4))),nh=nw*PLAN.h/PLAN.w;S.zv={x:v.x+(v.w-nw)/2,y:v.y+(v.h-nh)/2,w:nw};zclamp()}zApplyView()}
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
async function pdfZones(){let cs=await zonesPages();try{cs[0].toDataURL('image/jpeg',0.5)}catch(e){cs=await zonesPages(true)}
 savePdf(cs,'Зоны ответственности '+dstr(new Date())+'.pdf')}

async function zonesPages(noImg){
 await fontsReady();const zs=getZones(),W=3508,H=2480,em=getEmps(),own=zs.filter(ownable);
 const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textBaseline='alphabetic';g.textAlign='left';return[c,g]};
 const head=(g,t,sub)=>{g.fillStyle='#14181f';g.font=F(700,60);g.fillText(storeName()+' · '+t,80,110);g.fillStyle='#6b7480';g.font=F(500,32);g.fillText(sub,80,160);g.textAlign='right';g.fillText('Сформировано '+dLabel(dstr(new Date())),W-80,110);g.textAlign='left';g.strokeStyle='#14181f';g.lineWidth=4;g.beginPath();g.moveTo(80,190);g.lineTo(W-80,190);g.stroke()};
 const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
 // ---- page 1: map like in the app
 const[c1,g]=mk();head(g,'зоны ответственности','Расстановка на '+dLabel(dstr(new Date())));
 const maxH=H-230-70,mw=Math.min(W-160,Math.round(maxH*PLAN.w/PLAN.h)),sc=mw/PLAN.w,mh=Math.round(PLAN.h*sc),ox=Math.round((W-mw)/2),oy=215;
 g.fillStyle='#fff';g.fillRect(ox,oy,mw,mh);
 if(!noImg)await new Promise(r=>{const im=new Image();im.onload=()=>{try{g.drawImage(im,ox,oy,mw,mh)}catch(e){}r()};im.onerror=r;im.src=PLAN.src});
 g.strokeStyle='#c9d0d8';g.lineWidth=3;g.strokeRect(ox,oy,mw,mh);
 const keep=S.ui.zImg,keepSel=S.ui.zSel,keepMulti=S.ui.zMulti;S.ui.zImg=true;S.ui.zSel=null;S.ui.zMulti=[];
 try{zs.filter(ownable).sort((a,b)=>(zRank(a)-zRank(b))||(zArea(b)-zArea(a))).forEach(z=>{const st=zStyle(z),P=new Path2D(zD(z)),zn=isZone(z);g.save();g.translate(ox,oy);g.scale(sc,sc);
   g.globalAlpha=zn?Math.max(st.fo,.18):Math.max(st.fo,.38);g.fillStyle=st.fill;g.fill(P);g.globalAlpha=1;
   if(zOwner(z)||zn){g.strokeStyle=st.fill;g.lineWidth=(zn?7:4)/sc*1.0;g.lineJoin='round';g.setLineDash(zn?[]:[]);g.stroke(P)}g.restore()});
  zs.filter(z=>isZone(z)&&z.name).forEach(z=>{const eo=em.find(e=>e.id===zOwner(z)),t=z.name==='Новая зона'?(eo?eo.name:''):z.name;if(!t)return;const b=zBox(z);g.save();g.font=F(700,34);g.textAlign='center';g.textBaseline='middle';const x=ox+(b[0]+b[2])/2*sc,y=oy+(b[1]+b[3])/2*sc,w=g.measureText(t).width+28;g.fillStyle='rgba(255,255,255,.92)';rr(g,x-w/2,y-27,w,54,12);g.fill();g.strokeStyle=empColor(zOwner(z));g.lineWidth=3;g.stroke();g.fillStyle='#14181f';g.fillText(t,x,y+1);g.restore()})}
 finally{S.ui.zImg=keep;S.ui.zSel=keepSel;S.ui.zMulti=keepMulti}
 g.textAlign='left';g.textBaseline='alphabetic';
 // legend chips like in the app, bottom-left of the map
 let lx=ox+30;const ly=oy+mh-34;g.font=F(700,30);
 em.forEach(e=>{const t=e.name,w=g.measureText(t).width+66;g.fillStyle='rgba(30,36,46,.88)';rr(g,lx,ly-30,w,60,30);g.fill();g.fillStyle=empColor(e.id);g.beginPath();g.arc(lx+30,ly,11,0,7);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.fillText(t,lx+52,ly+1);g.textBaseline='alphabetic';lx+=w+14});
 // ---- page 2: who owns what (chips like in the app)
 const[c2,h]=mk();head(h,'кто за что отвечает','Зоны и объекты по сотрудникам');
 let y=250;const left=80,right=W-80;
 const rowsD=em.map(e=>({id:e.id,name:e.name,list:own.filter(z=>zOwner(z)===e.id).sort((a,b)=>(isZone(b)-isZone(a))||String(a.name).localeCompare(String(b.name)))}));
 const none=own.filter(z=>!em.find(e=>e.id===zOwner(z))&&!isZone(z));if(none.length)rowsD.push({id:'',name:'Без ответственного',list:none.sort((a,b)=>String(a.name).localeCompare(String(b.name)))});
 const FS=46,CH=78;
 const layout=(fs,ch)=>{let yy=250;const out=[];rowsD.forEach(r=>{h.font=F(700,Math.round(fs*1.3));yy+=Math.round(fs*1.9);let x=left+20;const chips=[];r.list.forEach(z=>{h.font=F(isZone(z)?700:500,fs);const t=(isZone(z)?'▭ ':'')+z.name,w=h.measureText(t).width+34;if(x+w>right){x=left+20;yy+=ch+14}chips.push({z,t,x,y:yy+18,w});x+=w+12});yy+=ch+18+Math.round(fs*1.2);out.push({r,chips})});return{out,end:yy}};
 let fs=FS,ch=CH,L=layout(fs,ch);while(L.end>H-60&&fs>16){fs-=2;ch-=2;L=layout(fs,ch)}
 let yy=250;L.out.forEach(({r,chips})=>{const col=r.id?empColor(r.id):'#6b7480';yy+=Math.round(fs*1.9);
  h.fillStyle=col;h.beginPath();h.arc(left+14,yy-Math.round(fs*.55),Math.round(fs*.5),0,7);h.fill();h.fillStyle='#14181f';h.font=F(700,Math.round(fs*1.3));h.fillText(r.name,left+48,yy-6);
  h.fillStyle='#6b7480';h.font=F(500,fs);h.textAlign='right';h.fillText(r.list.length+' объектов и зон',right,yy-6);h.textAlign='left';
  chips.forEach(c=>{const zn=isZone(c.z);h.fillStyle=col;h.globalAlpha=zn?.22:.1;rr(h,c.x,c.y,c.w,ch,ch/2);h.fill();h.globalAlpha=1;h.strokeStyle=col;h.lineWidth=2.5;rr(h,c.x,c.y,c.w,ch,ch/2);h.stroke();h.fillStyle='#14181f';h.font=F(zn?700:500,fs);h.textBaseline='middle';h.fillText(c.t,c.x+17,c.y+ch/2+1);h.textBaseline='alphabetic'});
  yy=chips.length?chips[chips.length-1].y+ch+Math.round(fs*1.2):yy+Math.round(fs*1.2)});
 return[c1,c2]}
async function pngZones(noImg){const c=(await zonesPages(noImg))[0];
 try{c.toBlob(async b=>{if(!b){toast('Не удалось собрать картинку');return}if(!S.dl){toast('Сохранение файлов здесь недоступно');return}
  try{await S.dl.save({filename:'Зоны ответственности '+dstr(new Date())+'.png',data:b});toast('Картинка сохранена')}catch(e){if(e&&e.code==='declined')return;toast('Не удалось сохранить файл')}},'image/png')}catch(e){if(!noImg)return pngZones(true);toast('Не удалось собрать картинку')}}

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
function pdfFrame(title,sub,draw,hh){
 const W=1240,H=hh||1754,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.textBaseline='alphabetic';g.textAlign='left';
 g.fillStyle='#14181f';g.font=F(700,40);g.fillText(storeName()+' · показатели',70,100);
 g.fillStyle='#6b7480';g.font=F(500,24);g.fillText(sub,70,142);
 g.textAlign='right';g.fillText('Сформировано '+dLabel(dstr(new Date())),W-70,100);g.textAlign='left';
 g.strokeStyle='#14181f';g.lineWidth=3;g.beginPath();g.moveTo(70,172);g.lineTo(W-70,172);g.stroke();
 g.fillStyle='#14181f';g.font=F(700,56);g.fillText(title,70,262);
 draw(g,W,H);return c}
function toPdfBlob(cs){const pages=[].concat(cs),enc=new TextEncoder(),parts=[];let off=0;const offs=[];const push=u=>{parts.push(u);off+=u.length};const s=t=>push(enc.encode(t));
 const n=pages.length,tot=2+3*n;
 s('%PDF-1.4\n');offs[1]=off;s('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
 offs[2]=off;s('2 0 obj\n<< /Type /Pages /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] /Count '+n+' >>\nendobj\n');
 pages.forEach((c,i)=>{const land=c.width>c.height,PW=land?842:595,PH=land?595:842,b=3+3*i;
  const url=c.toDataURL('image/jpeg',0.92),bin=atob(url.split(',')[1]),jpg=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)jpg[k]=bin.charCodeAt(k);
  offs[b]=off;s(b+' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 '+(b+1)+' 0 R >> >> /Contents '+(b+2)+' 0 R >>\nendobj\n');
  offs[b+1]=off;s((b+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+c.width+' /Height '+c.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');push(jpg);s('\nendstream\nendobj\n');
  const ct='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q';offs[b+2]=off;s((b+2)+' 0 obj\n<< /Length '+ct.length+' >>\nstream\n'+ct+'\nendstream\nendobj\n')});
 const xo=off;let x='xref\n0 '+(tot+1)+'\n0000000000 65535 f \n';for(let i=1;i<=tot;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
 s(x+'trailer\n<< /Size '+(tot+1)+' /Root 1 0 R >>\nstartxref\n'+xo+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}
async function savePdf(c,name){
 if(!S.dl){toast('Сохранение файлов здесь недоступно');return}
 try{await S.dl.save({filename:name,data:toPdfBlob(c)});toast('Файл сохранён')}
 catch(e){if(e&&e.code==='declined')return;toast(e&&e.code==='host_unavailable'?'Откройте приложение в браузере или на компьютере, чтобы сохранить файл':'Не удалось сохранить файл')}}
async function fontsReady(){try{await Promise.all([document.fonts.load('700 30px Onest'),document.fonts.load('500 26px Onest'),document.fonts.load('600 22px Onest')])}catch(e){}}
const COLS=[{t:'Показатель',w:290},{t:'План',w:125,al:'r'},{t:'Факт',w:135,al:'r'},{t:'Выполнено',w:150,al:'r'},{t:'Осталось',w:125,al:'r'},{t:'Прогноз',w:125,al:'r'},{t:'Прошл.',w:150,al:'r'}];
function kpiRows(cs){return cs.map(x=>{const c=x.c,ra=isR(x.k);return[{t:x.k.name,b:1},{t:c.plan>0?fmtK(x.k,c.plan):'—'},{t:fmtK(x.k,c.fact)},{t:pc(c.pct),c:stCol(c.st),b:1},{t:ra?'—':(c.remaining==null?'—':fmt(c.remaining))},{t:ra?'—':(c.plan>0&&c.forecast!=null?fmt(c.forecast):'—')},{t:c.hasPrev?fmtK(x.k,c.prev):'—'}]})}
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
/* ================= quick add ================= */
function qaState(){const em=getEmps();const eid=em.find(e=>e.id===S.ui.qaEmp)?S.ui.qaEmp:(em[0]&&em[0].id);return{em,eid,date:S.ui.qaDate||dstr(new Date()),kp:getKpis().filter(k=>!isR(k)),minus:!!S.ui.qaMinus}}
function qaSheet(){if(!S.ui.qa)return '';const q=qaState();if(!q.eid)return '';const log=(S.ui.qaLog||[]).slice(-3).reverse();
 return '<div class="qa-back" data-act="qaClose"></div><div class="qa" role="dialog" aria-label="Быстро добавить"><div class="qa-h"><b>Быстро добавить</b><button class="ib" data-act="qaClose" aria-label="Закрыть">×</button></div>'+
  (S.demo?'':'<label class="btn qa-file" style="display:flex;justify-content:center;margin:0 0 10px">📄 Добавить документ (отчёт)<input type="file" accept=".xlsx,.xlsm,.csv,.tsv,.txt" hidden data-ch="repFile"></label>')+'<div class="qa-row"><input type="date" data-ch="qaDate" value="'+esc(q.date)+'" aria-label="Дата"><button class="btn '+(q.minus?'danger':'ghost')+'" data-act="qaMode">'+(q.minus?'Режим: −1':'Режим: +1')+'</button></div>'+
  '<div class="qa-emps">'+q.em.map(e=>'<button class="chip'+(e.id===q.eid?' on':'')+'" data-act="qaEmp" data-id="'+esc(e.id)+'">'+esc(e.name)+'</button>').join('')+'</div>'+
  '<div class="qa-grid">'+q.kp.map(k=>{const v=entryVal(q.date,q.eid,k.id);return '<button class="qk'+(q.minus?' minus':'')+(S.ui.qaAmt===k.id?' on':'')+'" data-act="qaAdd" data-k="'+esc(k.id)+'"><b>'+esc(k.name)+'</b><small>за день: '+fmt(v)+'</small></button>'}).join('')+'</div>'+
  (S.ui.qaAmt&&q.kp.some(k=>k.id===S.ui.qaAmt)?'<div class="qa-amt"><label>'+esc((q.kp.find(k=>k.id===S.ui.qaAmt)||{}).name)+': сумма<input id="qaAmtV" class="nm" inputmode="decimal" placeholder="0" aria-label="Сумма в гривнах"></label><button class="btn" data-act="qaAmtOk">'+(q.minus?'Убрать':'Добавить')+'</button></div>':'')+
  (log.length?'<div class="qa-log">'+log.map(l=>'<span>'+esc(l.t)+'</span>').join('')+'<button class="btn ghost" data-act="qaUndo">Отменить последнее</button></div>':'<p class="muted" style="margin:10px 0 0;font-size:13px">Выбери сотрудника и нажми на показатель. Каждое нажатие добавляет одну штуку за выбранный день. Для «грн» откроется поле суммы.</p>')+'</div>'}
function qaAmt(){const q=qaState(),kid=S.ui.qaAmt,k=getKpis().find(x=>x.id===kid),el=$('#qaAmtV');if(!k||!q.eid||!el)return;const v=parseFloat(String(el.value).replace(',','.'));if(!isFinite(v)||v<=0){toast('Введи сумму');return}
 const cur=entryVal(q.date,q.eid,kid),nv=Math.max(0,cur+(q.minus?-v:v));setEntry(q.date,q.eid,kid,nv);const e=q.em.find(x=>x.id===q.eid);(S.ui.qaLog=S.ui.qaLog||[]).push({d:q.date,e:q.eid,k:kid,dv:nv-cur,t:(e?e.name:'')+': '+k.name+' '+(q.minus?'−':'+')+fmt(v)});S.ui.qaAmt=null;S._keep=true;render()}
function qaAdd(kid){const q=qaState();const k=getKpis().find(x=>x.id===kid);if(!k||!q.eid)return;
 if(k.unit){S.ui.qaAmt=S.ui.qaAmt===kid?null:kid;S._keep=true;render();setTimeout(()=>{const el=$('#qaAmtV');if(el)el.focus()},30);return}const cur=entryVal(q.date,q.eid,kid),nv=Math.max(0,cur+(q.minus?-1:1));if(nv===cur)return;
 setEntry(q.date,q.eid,kid,nv);const e=q.em.find(x=>x.id===q.eid);(S.ui.qaLog=S.ui.qaLog||[]).push({d:q.date,e:q.eid,k:kid,dv:nv-cur,t:(e?e.name:'')+': '+k.name+' '+(nv>cur?'+1':'−1')});S._keep=true;render()}
function qaUndo(){const l=(S.ui.qaLog||[]).pop();if(!l)return;const cur=entryVal(l.d,l.e,l.k);setEntry(l.d,l.e,l.k,Math.max(0,cur-l.dv));S._keep=true;render()}
/* ================= график смен ================= */
const SH={P:{t:'П',x:'П',n:'Полный день',a:'09:00',b:'19:00',h:10,c:'#f2a93b'},'1':{t:'1',x:'1',n:'Первая смена',a:'09:00',b:'17:00',h:8,c:'#58b368'},'2':{t:'2',x:'2',n:'Вторая смена',a:'11:00',b:'19:00',h:8,c:'#8f94e6'},
 D:{t:'П',x:'ДМ',n:'воДМ, полный день',a:'09:00',b:'19:00',h:10,c:'#45b0ea'},E:{t:'П',x:'ДМ2',n:'Полный день, воДМ 17–19',a:'09:00',b:'19:00',h:10,c:'#7cc4c0',bg:'linear-gradient(135deg,#f2a93b 50%,#45b0ea 50%)'},Z:{t:'З',x:'З',n:'Замена, полный день',a:'09:00',b:'19:00',h:10,c:'#bcc6d2'},V:{t:'В',x:'В',n:'Отпуск',h:0,c:'#ea7a7a'},B:{t:'Б',x:'Б',n:'Больничный',h:0,c:'#c9a27e'}};
const SHK=['P','1','2','D','E','Z','V','B'],WD2=['вс','пн','вт','ср','чт','пт','сб'];
const scPeople=()=>(cfgNow().schedP||[]);
const scDoc=ym=>(D().sched||{})[ym]||{};
const scDraft=ym=>S.ui.scDr&&S.ui.scDr.ym===ym?S.ui.scDr:null;
const scC=ym=>{const d=scDraft(ym);return d?d.c:(scDoc(ym).c||{})};
const scGet=(ym,p,d)=>{const r=scC(ym)[p];const v=r&&r[d];return SH[v]?v:''};
const scOn=(o,k,d)=>!!(o[k]&&o[k][d]);
const scWd=(ym,d)=>new Date(+ym.slice(0,4),+ym.slice(5)-1,d).getDay();
const scHas=ym=>Object.values(scC(ym)).some(r=>r&&Object.values(r).some(v=>SH[v]));
const scList=ym=>{const c=scC(ym),dr=scDraft(ym),hd=dr&&dr.hide||[];return scPeople().filter(p=>!hd.includes(p.id)).filter(p=>!p.off||(c[p.id]&&Object.values(c[p.id]).some(v=>SH[v])))};
function scEmp(p){const ex=getEmps().filter(e=>normName(e.name)===normName(p.name));if(ex.length===1)return ex[0];const ws=String(p.name||'').split(/\s+/).map(normName).filter(w=>w.length>2);const hit=getEmps().filter(e=>{const n=normName(String(e.name||'').trim().split(/\s+/)[0]);return n.length>1&&ws.some(w=>w===n||(n.length>3&&w.slice(0,4)===n.slice(0,4)))});return hit.length===1?hit[0]:null}
const scShort=p=>{const w=String(p.name||'').trim().split(/\s+/);return w.length>1?w[1]:w[0]};
const scNm=p=>{const w=String(p.name||'').trim().split(/\s+/),r=p.dm?'директор':[p.vd?'воДМ':'',p.nov?'неопытный':''].filter(Boolean).join(', ');return esc(w[0])+(w.length>1||r?'<small>'+esc([w.slice(1).join(' '),r].filter(Boolean).join(', '))+'</small>':'')};
const scWork=ym=>{let n=0;for(let d=1;d<=dim(ym);d++){const w=scWd(ym,d);if(w&&w<6)n++}return n*8};
const scNorm=(ym,p)=>{const n=scDoc(ym).n;return n&&n[p]>0?+n[p]:scWork(ym)};
function scSum(ym,p){let h=0,s=0,o=0;for(let d=1;d<=dim(ym);d++){const v=scGet(ym,p,d);if(v&&SH[v].h){h+=SH[v].h;s++}else if(!v)o++}return{h,s,o,df:h-scNorm(ym,p)}}
const scGX=ym=>{const r=scDraft(ym);return r&&r.g?r:scDoc(ym)};
function scPutGX(ym,k,d){const o=scGX(ym),v=scOn(o,k,d)?0:1;if(o===scDraft(ym))(o[k]=o[k]||{})[d]=v;else scPut({[k]:{[d]:v}},ym)}
function scDay(ym,d){const doc=scGX(ym),on=[],W=[];scList(ym).forEach(p=>{const v=scGet(ym,p.id,d);if(v&&SH[v].h)on.push({p,v})});
 const closed=scOn(doc,'x',d);if(!closed){const cl=on.filter(o=>SH[o.v].b==='19:00');
  if(on.length<2)W.push('few');if(on.length&&!cl.length)W.push('nocl');else if(cl.length&&cl.every(o=>o.p.nov))W.push('nov');
  if(on.length&&!on.some(o=>o.p.dm||o.v==='D'))W.push('nodm');else if(cl.length&&!cl.some(o=>o.p.dm||o.v==='D'||o.v==='E'))W.push('eve');}
 return{on,W,closed,guard:scOn(doc,'g',d)}}
const SCW={nov:'Закрывают только неопытные',nocl:'До 19:00 никого нет',few:'Меньше двух человек',nodm:'Нет ни директора, ни воДМ',eve:'После 17:00 нет ни директора, ни воДМ'};
function scPut(patch,ym){const dd=D();dd.sched=dd.sched||{};dd.sched[ym]=mergeDeep(dd.sched[ym]||{},patch);if(!live())return;
 qWrite('sched/'+ym,async()=>{const r=S.db.doc('sched/'+ym);if(S.schS[ym])await r.update(patch);else{await r.set(clone(S.sched[ym]));S.schS[ym]=1}})}
function scReplace(ym,doc){const dd=D();dd.sched=dd.sched||{};dd.sched[ym]=doc;if(live())qWrite('sched/'+ym,async()=>{await S.db.doc('sched/'+ym).set(clone(doc));S.schS[ym]=1})}
function scPeopleSave(l){if(!S.demo&&!allLoaded()){toast('Подожди, данные ещё загружаются');return false}saveCfg({schedP:l});return true}
function scSet(ym,p,d,v){const dr=scDraft(ym);if(dr){(dr.c[p]=dr.c[p]||{})[d]=v;if(dr.q&&dr.q[p])delete dr.q[p][d]}else scPut({c:{[p]:{[d]:v}}},ym)}
const scR=()=>{S._keep=true;render()};
/* --- автографик --- */
function scAuto(ym,seed){let sd=seed%2147483646+1;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 const n=dim(ym),doc=scDoc(ym),old=doc.c||{},ps=scPeople().filter(p=>!p.off),w=doc.w||{},days=[];for(let d=1;d<=n;d++)if(!scOn(doc,'x',d))days.push(d);
 const abs=(p,d)=>{const v=old[p]&&old[p][d];return v==='V'||v==='B'?v:''};
 const off={},free=[];ps.forEach(p=>{const m=w[p.id]||{},any=Object.keys(m).some(k=>m[k]);off[p.id]={};if(any)for(let d=1;d<=n;d++)off[p.id][d]=!!m[d];else free.push(p)});
 const put=(p,o)=>{for(let d=1;d<=n;d++)off[p.id][d]=((d+o)%7)>=5};
 const wk=(p,d)=>!off[p.id][d]&&!abs(p.id,d);
 const score=()=>{let s=0,t=0;const cn=days.map(d=>{const on=ps.filter(p=>wk(p,d));t+=on.length;if(on.length<2)s+=100*(2-on.length);if(!on.some(p=>!p.nov))s+=60;if(!on.some(p=>p.dm||p.vd))s+=25;return on.length});const m=t/(days.length||1);cn.forEach(x=>{s+=(x-m)*(x-m)});return s};
 let best=null;for(let t=0;t<12&&free.length;t++){const o={};free.forEach(p=>{o[p.id]=Math.floor(rnd()*7);put(p,o[p.id])});let cur=score();
  for(let q=0;q<4;q++){let ch=false;free.forEach(p=>{let bo=o[p.id];for(let k=0;k<7;k++){put(p,k);const s=score();if(s<cur-1e-9){cur=s;bo=k;ch=true}}o[p.id]=bo;put(p,bo)});if(!ch)break}
  if(!best||cur<best.s)best={s:cur,o:Object.assign({},o)}}
 if(best)free.forEach(p=>put(p,best.o[p.id]));
 const c={},vd={};ps.forEach(p=>{c[p.id]={};vd[p.id]=0;for(let d=1;d<=n;d++){const a=abs(p.id,d);c[p.id][d]=a||(days.includes(d)&&!off[p.id][d]?'P':'')}});
 days.forEach(d=>{if(ps.some(p=>p.dm&&c[p.id][d]==='P'))return;const v=ps.filter(p=>p.vd&&c[p.id][d]==='P').sort((a,b)=>(a.nov?1:0)-(b.nov?1:0)||vd[a.id]-vd[b.id])[0];if(v){c[v.id][d]='D';vd[v.id]++}});
 // первые смены: снимаем лишние часы, но до закрытия остаются двое и хотя бы один опытный
 const left={};ps.forEach(p=>{let h=0;for(let d=1;d<=n;d++)h+=(SH[c[p.id][d]]||{h:0}).h;left[p.id]=Math.max(0,Math.round((h-scNorm(ym,p.id))/2))});
 const cl=d=>ps.filter(p=>c[p.id][d]==='P'||c[p.id][d]==='D');
 for(let g=0;g<400;g++){let b=null;ps.forEach(p=>{if(left[p.id]<=0)return;days.forEach(d=>{if(c[p.id][d]!=='P')return;const r=cl(d).filter(q=>q!==p);if(r.length<2)return;if(!p.nov&&!r.some(q=>!q.nov))return;
   const ones=ps.filter(q=>c[q.id][d]==='1').length,adj=(c[p.id][d-1]==='1'?1:0)+(c[p.id][d+1]==='1'?1:0);const s=ones*6+adj*5-r.length*2-Math.min(left[p.id],12)*.5+rnd();if(!b||s<b.s)b={s,p:p.id,d}})});
  if(!b)break;c[b.p][b.d]='1';left[b.p]--}
 // директор ушёл в 17:00: до закрытия его заменяет тот, кому можно быть воДМ
 days.forEach(d=>{if(!ps.some(p=>p.dm&&c[p.id][d]==='1')||cl(d).some(p=>p.dm||c[p.id][d]==='D'))return;const v=ps.filter(p=>p.vd&&c[p.id][d]==='P').sort((a,b)=>(a.nov?1:0)-(b.nov?1:0)||vd[a.id]-vd[b.id])[0];if(v){c[v.id][d]='E';vd[v.id]++}});
 return c}
/* --- экран --- */
let scX={ym:'',x:0};
document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('scw')){scX.x=t.scrollLeft}},true);
function scFix(ym){requestAnimationFrame(()=>{const w=document.querySelector('.scw');if(!w)return;if(scX.ym!==ym){scX={ym,x:0};const t=w.querySelector('th.now');if(t)scX.x=Math.max(0,t.offsetLeft-150)}w.scrollLeft=scX.x})}
const scRole=v=>v==='D'?'воДМ, ':v==='E'?'воДМ с 17:00, ':v==='Z'?'замена, ':'';
function scFill(g,v,x,y,w,h){if(v!=='E'){g.fillStyle=SH[v].c;g.fillRect(x,y,w,h);return}g.fillStyle=SH.P.c;g.fillRect(x,y,w,h);g.fillStyle=SH.D.c;g.beginPath();g.moveTo(x+w,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.fill()}
const scTag=(v,big)=>'<i class="sct'+(big?' b':'')+'" style="background:'+(SH[v].bg||SH[v].c)+'">'+SH[v].t+'</i>';
function scTable(ym,mode){const n=dim(ym),doc=scDoc(ym),ps=mode==='auto'?scPeople().filter(p=>!p.off):scList(ym),td=dstr(new Date()),ed=mode==='edit',au=mode==='auto',has=scHas(ym),qq=scDraft(ym)&&scDraft(ym).q;
 let h='<div class="scw" tabindex="0" role="region" aria-label="Таблица графика, листается вбок"><table class="sc"><thead><tr><th class="nm"></th>';const D1=[];
 for(let d=1;d<=n;d++){const w=scWd(ym,d),i=scDay(ym,d),bad=has&&!au&&i.W.length;D1.push(i);const inn='<small>'+WD2[w]+'</small>'+d;
  h+='<th class="'+(w===0||w===6?'we':'')+(ym+'-'+pad(d)===td?' now':'')+(bad?' bad':'')+(i.closed?' cl':'')+'"'+(bad?' title="'+esc(i.W.map(x=>SCW[x]).join(', '))+'"':'')+'>'+(ed?'<button data-act="sc" data-k="day" data-d="'+d+'" aria-label="'+d+' число: открыт или закрыт магазин">'+inn+'</button>':inn)+'</th>'}
 h+='<th class="hr">'+(au?'вых.':'часы')+'</th></tr></thead><tbody>';
 ps.forEach(p=>{let r='',of=0;for(let d=1;d<=n;d++){const cl=D1[d-1].closed;let v=scGet(ym,p.id,d);
   if(au){const lock=v==='V'||v==='B',o=!lock&&scOn(doc.w||{},p.id,d);if(o)of++;r+='<td class="'+(cl?'cl':'')+'">'+(lock?scTag(v):cl?'':'<button class="wo'+(o?' on':'')+'" data-act="sc" data-k="wish" data-p="'+esc(p.id)+'" data-d="'+d+'" aria-pressed="'+o+'" aria-label="'+esc(scShort(p))+', '+d+': выходной">'+(o?'В':'')+'</button>')+'</td>'}
   else r+='<td class="'+(v?'':'of')+(cl?' cl':'')+(qq&&scOn(qq,p.id,d)?' qq':'')+'">'+(ed?'<button data-act="sc" data-k="cell" data-p="'+esc(p.id)+'" data-d="'+d+'" aria-label="'+esc(scShort(p))+', '+d+': '+(v?SH[v].n:'выходной')+'">'+(v?scTag(v):'')+'</button>':(v?scTag(v):''))+'</td>'}
  h+='<tr><th class="nm" scope="row"><button data-act="sc" data-k="who" data-p="'+esc(p.id)+'" title="Статус">'+scNm(p)+'</button></th>'+r+'<td class="hr">'+(au?of:scSum(ym,p.id).h)+'</td></tr>'});
 if(!au){h+='<tr class="gr"><th class="nm" scope="row">Охорона</th>';for(let d=1;d<=n;d++){const i=D1[d-1],m=i.guard?'✓':'';h+='<td class="'+(i.guard?'g':'')+'">'+(ed?'<button data-act="sc" data-k="grd" data-d="'+d+'" aria-pressed="'+i.guard+'" aria-label="Охрана, '+d+'">'+m+'</button>':m)+'</td>'}h+='<td class="hr"></td></tr>'}
 return h+'</tbody></table></div>'}
function scWarn(ym){if(!scHas(ym))return '';const g={};for(let d=1;d<=dim(ym);d++)scDay(ym,d).W.forEach(w=>{(g[w]=g[w]||[]).push(d)});const ks=Object.keys(SCW).filter(k=>g[k]);
 if(!ks.length)return '<div class="card scok"><b>Всё в порядке.</b> Каждый день есть кому закрыть магазин.</div>';
 return '<div class="card"><h3>На что обратить внимание</h3>'+ks.map(k=>'<div class="scwn'+'"><b>'+SCW[k]+'</b><span>'+g[k].join(', ')+'</span></div>').join('')+'</div>'}
function scDaysView(ym,ed){const n=dim(ym),td=dstr(new Date()),has=scHas(ym);let h='';for(let d=1;d<=n;d++){const i=scDay(ym,d),ds=ym+'-'+pad(d),w=scWd(ym,d);
  const row=(p,v)=>{const x='<span class="scdn">'+esc(scShort(p))+'</span><span class="muted">'+(v?(SH[v].h?scRole(v)+SH[v].a+'–'+SH[v].b:SH[v].n.toLowerCase()):'выходной')+'</span>';return ed?'<button class="scdr" data-act="sc" data-k="cell" data-p="'+esc(p.id)+'" data-d="'+d+'">'+(v?scTag(v,1):'<i class="sct b no"></i>')+x+'</button>':'<div class="scdr">'+scTag(v,1)+x+'</div>'};
  const ps=scList(ym),offs=ps.filter(p=>!scGet(ym,p.id,d));
  h+='<div class="card scd'+(ds===td?' now':'')+'"><h3>'+d+' '+MGEN[+ym.slice(5)-1]+', '+WD2[w]+(ds===td?' · сегодня':'')+'</h3>'+(i.closed?'<p class="muted" style="margin:0">Магазин закрыт</p>':(ed?ps.map(p=>row(p,scGet(ym,p.id,d))).join(''):ps.filter(p=>scGet(ym,p.id,d)).map(p=>row(p,scGet(ym,p.id,d))).join('')+(offs.length&&has?'<p class="muted" style="margin:6px 0 0;font-size:14px">Выходной: '+esc(offs.map(scShort).join(', '))+'</p>':''))+
   (has?i.W.map(x=>'<p class="scbad">'+SCW[x]+'</p>').join('')+(i.guard?'<p class="muted" style="margin:6px 0 0;font-size:14px">Охорона</p>':'')+(f=>f.length?'<p class="muted" style="margin:6px 0 0;font-size:14px">Может в первую: '+esc(f.slice(0,3).map(scFTxt).join(', '))+'</p>':'')(scFirst(ym,d)):''))+'</div>'}
 return h}
const phBtn=(t,cls)=>'<label class="btn '+cls+'" style="display:inline-flex">'+t+'<input type="file" accept="image/*" hidden data-ch="scPhoto"></label>';
const scFile=(t,cls)=>'<label class="btn '+cls+'" style="display:inline-flex">'+t+'<input type="file" accept=".xlsx,.xlsm,.csv" hidden data-ch="scFile"></label>';
function scPeopleUI(){return '<div class="card"><h3>Люди в графике</h3><p class="muted" style="margin:0 0 10px">Неопытный не может закрывать магазин без опытного. «Может воДМ»: заменяет директора в его выходной. Табельный номер и должность нужны только для картинки и PDF.</p>'+scPeople().filter(p=>!p.off).map((p,i,a)=>'<div class="scp"><div class="srow"><input class="grow" value="'+esc(p.name)+'" data-ch="scName" data-id="'+esc(p.id)+'" aria-label="Фамилия и имя"><button class="ib" data-act="sc" data-k="pup" data-p="'+esc(p.id)+'" aria-label="Поднять выше"'+(i?'':' disabled')+'>↑</button><button class="ib" data-act="sc" data-k="pdel" data-p="'+esc(p.id)+'" aria-label="Убрать из графика">×</button></div><div class="scnp"><input value="'+esc(p.num||'')+'" data-ch="scNum" data-id="'+esc(p.id)+'" inputmode="numeric" placeholder="Табельный №" aria-label="Табельный номер"><input value="'+esc(p.pos||'')+'" data-ch="scPos" data-id="'+esc(p.id)+'" placeholder="Должность" aria-label="Должность"></div><div class="chips">'+[['nov','Неопытный'],['vd','Может воДМ'],['dm','Директор']].map(f=>'<button class="chip'+(p[f[0]]?' on':'')+'" data-act="sc" data-k="pf" data-p="'+esc(p.id)+'" data-v="'+f[0]+'" aria-pressed="'+!!p[f[0]]+'">'+f[1]+'</button>').join('')+'</div></div>').join('')+'<div class="srow"><input class="grow" id="scNew" placeholder="Фамилия Имя" aria-label="Новый человек"><button class="btn" data-act="sc" data-k="padd">Добавить</button></div></div>'}
function secSched(){const ym=S.ui.ym,m=S.ui.scM||'',dr=scDraft(ym);scFix(ym);
 if(!scPeople().some(p=>!p.off)&&m!=='ppl')return monthNav()+'<div class="card"><h3>Графика пока нет</h3><p class="muted" style="margin:0 0 12px">Загрузи готовый график из файла Excel. Или нажми «Начать с нуля»: добавлю людей из приложения, и потом график можно будет собрать по фото, автоматически или вручную.</p><div class="row-gap">'+scFile('Загрузить из файла','')+'<button class="btn ghost" data-act="sc" data-k="seed">Начать с нуля</button></div></div>';
 const b=(k,t,on)=>'<button class="btn'+(on?'':' ghost')+'" data-act="sc" data-k="'+k+'">'+t+'</button>';
 let h=monthNav();
 if(m==='ppl')return h+'<div class="row-gap">'+b('done','Готово',1)+'</div>'+scPeopleUI();
 if(m==='auto')return h+'<div class="card"><h3>Автографик</h3><p class="muted" style="margin:0 0 10px">Нажимай на клетки и отмечай, кому какие выходные нужны. Потом я сам расставлю полные дни, первые смены и воДМ. У кого ничего не отмечено, поставлю 5 через 2.</p>'+scTable(ym,'auto')+'<div class="row-gap" style="margin-top:12px">'+b('make','Составить график',1)+b('wclr','Очистить выходные')+b('done','Назад')+'</div></div>'+scHours(ym,1);
 const ed=m==='edit'||!!dr,dv=S.ui.scV==='days';
 h+='<div class="card sctb"><div class="chips"><button class="chip'+(dv?'':' on')+'" data-act="sc" data-k="view" data-v="tab">Таблица</button><button class="chip'+(dv?' on':'')+'" data-act="sc" data-k="view" data-v="days">По дням</button></div><div class="row-gap">'+(dr?'':b(ed?'done':'edit',ed?'Готово':'Править',ed))+b('auto','Автографик')+(dr?'':phBtn('По фото','ghost'))+b('ppl','Люди')+'</div></div>';
 if(dr)h+='<div class="note"><b>Это черновик, его видишь только ты.</b> '+(dr.photo?'Сверь с фото. '+(Object.values(dr.q).some(r=>Object.keys(r).length)?'<b>Клетки в красной рамке прочитались неуверенно.</b> ':'')+'Нажми на клетку, чтобы исправить. Если остальные числа на другом фото, добавь его.':'Можно поправить клетки и сохранить.')+'<div class="row-gap" style="margin-top:8px">'+b('dsave','Сохранить график',1)+(dr.photo?phBtn('Ещё фото','ghost'):b('dnext','Другой вариант'))+b('ddrop','Отменить')+'</div></div>';
 else if(ed)h+='<div class="note">Нажми на клетку и выбери смену. Нажми на число сверху, если магазин в этот день закрыт. Охрана отмечается в нижней строке.</div>';
 if(!scHas(ym)&&!ed)h+='<div class="note">На этот месяц смен ещё нет. Нажми «По фото», «Автографик», «Править» или загрузи файл.</div>';
 h+=dv?scDaysView(ym,ed):'<div class="card">'+scTable(ym,ed?'edit':'')+'<div class="scl">'+SHK.map(k=>'<span>'+scTag(k)+SH[k].n+(SH[k].h?', '+SH[k].h+' ч':'')+'</span>').join('')+'</div></div>';
 h+=scWarn(ym)+scFirstCard(ym,ed)+scHours(ym);
 if(!dr)h+='<div class="card"><h3>Скачать</h3><div class="row-gap">'+b('png','Картинка для чата',1)+b('pdf','PDF для печати')+b('xls','Таблица Excel')+scFile('Загрузить из файла','ghost')+'</div></div>';
 return h}
function scHours(ym,short){const ps=scPeople().filter(p=>!p.off||!short&&scList(ym).includes(p));return '<div class="card"><h3>'+(short?'Норма часов на месяц':'Часы за месяц')+'</h3>'+ps.map(p=>{const s=scSum(ym,p.id);return '<div class="sch"><div class="grow"><b>'+esc(scShort(p))+'</b>'+(short?'':'<span class="muted">смен: '+s.s+', вых.: '+s.o+'</span>')+'</div>'+(short?'':'<div class="schh"><b>'+s.h+' ч</b><small class="'+(s.df?'d':'')+'">'+(s.df===0?'по норме':(s.df>0?'+':'−')+Math.abs(s.df)+' к норме')+'</small></div>')+'<label>норма<input type="number" inputmode="numeric" min="0" max="400" value="'+scNorm(ym,p.id)+'" data-ch="scNorm" data-id="'+esc(p.id)+'" aria-label="Норма часов, '+esc(scShort(p))+'"></label>'+(short?'':'<button class="btn ghost" data-act="sc" data-k="me" data-p="'+esc(p.id)+'">Личный</button>')+'</div>'}).join('')+'<p class="muted" style="margin:8px 0 0;font-size:14px">Если норму не менять, это будни месяца по 8 часов: '+scWork(ym)+'.'+(short?' Чем она больше, тем больше полных дней.':'')+'</p></div>'}
/* --- всплывающее окно выбора смены --- */
function scPick(ym,p,d){const P=scPeople().find(x=>x.id===p);if(!P)return;const cur=scGet(ym,p,d),F1=scFirst(ym,d),el=document.createElement('div');el.className='cpov scpk';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Выбор смены');
 el.innerHTML='<div class="cpbox"><div class="cphd"><b>'+esc(scShort(P))+', '+d+' '+MGEN[+ym.slice(5)-1]+'</b><button class="ib" data-v="x" aria-label="Закрыть">×</button></div>'+(F1.length?'<p class="muted" style="margin:0;font-size:14px">В первую лучше: <b>'+esc(scFTxt(F1[0]))+'</b></p>':'')+'<div class="scops">'+['',...SHK].map(k=>'<button class="scop'+(k===cur?' on':'')+'" data-v="'+(k||'0')+'">'+(k?scTag(k,1):'<i class="sct b no"></i>')+'<span>'+(k?SH[k].n:'Выходной')+(k&&SH[k].h?'<small>'+SH[k].a+'–'+SH[k].b+'</small>':'')+'</span></button>').join('')+'</div></div>';
 const close=()=>{el.remove();document.removeEventListener('keydown',kd,true)},kd=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};document.addEventListener('keydown',kd,true);
 el.addEventListener('click',e=>{if(e.target===el)return close();const b=e.target.closest('[data-v]');if(!b)return;close();if(b.dataset.v==='x')return;scSet(ym,p,d,b.dataset.v==='0'?'':b.dataset.v);scR()});document.body.appendChild(el);const f=el.querySelector('.scop.on');if(f)f.focus()}
function scWho(id){const P=scPeople().find(x=>x.id===id);if(!P)return;const el=document.createElement('div');el.className='cpov scpk';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Статус сотрудника');
 const O=[['dm','Директор (ДМ)','Главный в магазине'],['vd','Может быть воДМ','Заменяет директора в его выходной'],['nov','Неопытный','Не закрывает магазин без опытного']];
 const draw=()=>{const p=scPeople().find(x=>x.id===id);el.innerHTML='<div class="cpbox"><div class="cphd"><b>'+esc(p.name)+'</b><button class="ib" data-v="x" aria-label="Закрыть">×</button></div><div class="scops">'+O.map(o=>'<button class="scop'+(p[o[0]]?' on':'')+'" data-v="'+o[0]+'" aria-pressed="'+!!p[o[0]]+'"><i class="sct b no" style="color:var(--fg)">'+(p[o[0]]?'✓':'')+'</i><span>'+o[1]+'<small>'+o[2]+'</small></span></button>').join('')+'</div><button class="btn" data-v="x" style="min-height:46px">Готово</button></div>'};
 const close=()=>{el.remove();document.removeEventListener('keydown',kd,true)},kd=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};document.addEventListener('keydown',kd,true);
 el.addEventListener('click',e=>{if(e.target===el)return close();const b=e.target.closest('[data-v]');if(!b)return;if(b.dataset.v==='x')return close();scAct({k:'pf',p:id,v:b.dataset.v});draw()});draw();document.body.appendChild(el)}
function scAct(d){const ym=S.ui.ym,k=d.k,ps=()=>clone(scPeople());
 if(k==='view'){S.ui.scV=d.v;return scR()}
 if(k==='edit'||k==='ppl'){S.ui.scM=k;return scR()}
 if(k==='done'){S.ui.scM='';return scR()}
 if(k==='seed'){const l=getEmps().map(e=>({id:nid('p'),name:e.name,nov:false}));if(scPeopleSave(l)){S.ui.scM='ppl';scR()}return}
 if(k==='cell')return scPick(ym,d.p,+d.d);
 if(k==='fall'){S.ui.scFA=!S.ui.scFA;return scR()}
 if(k==='f1'){scFirstSet(ym,+d.d,d.p);scR();toast(scShort(scPeople().find(x=>x.id===d.p))+': первая смена '+d.d+' числа');return}
 if(k==='who')return scWho(d.p);
 if(k==='day'){scPutGX(ym,'x',d.d);return scR()}
 if(k==='grd'){scPutGX(ym,'g',d.d);return scR()}
 if(k==='wish'){scPut({w:{[d.p]:{[d.d]:scOn(scDoc(ym).w||{},d.p,d.d)?0:1}}},ym);return scR()}
 if(k==='wclr'){const w={};Object.keys(scDoc(ym).w||{}).forEach(p=>{w[p]={};Object.keys(scDoc(ym).w[p]).forEach(q=>{w[p][q]=0})});if(Object.keys(w).length)scPut({w},ym);return scR()}
 if(k==='auto'){S.ui.scDr=null;S.ui.scM='auto';return scR()}
 if(k==='make'||k==='dnext'){S.ui.scDr=null;S.ui.scDr={ym,c:scAuto(ym,Date.now())};S.ui.scM='';S.ui.scV='tab';render();return}
 if(k==='ddrop'){S.ui.scDr=null;return scR()}
 if(k==='dsave'){const R0=S.ui.scDr,c=R0.c,old=clone(scDoc(ym));if(R0.g){old.g=R0.g;old.x=R0.x}S.ui.scDr=null;if(R0.hide&&R0.hide.length){const l=clone(scPeople());l.forEach(p=>{if(R0.hide.includes(p.id)){p.off=true;delete c[p.id]}});scPeopleSave(l)}scPeople().filter(p=>p.off&&old.c&&old.c[p.id]&&!(R0.hide||[]).includes(p.id)).forEach(p=>{c[p.id]=old.c[p.id]});old.c=c;scReplace(ym,old);scR();toast('График сохранён');return}
 if(k==='pf'){const l=ps(),p=l.find(x=>x.id===d.p);p[d.v]=!p[d.v];if(d.v==='dm'&&p.dm){p.nov=false;p.vd=false}else if(p[d.v]&&d.v!=='dm')p.dm=false;scPeopleSave(l);return scR()}
 if(k==='pup'){const l=ps(),i=l.findIndex(x=>x.id===d.p);let j=i-1;while(j>=0&&l[j].off)j--;if(j>=0){const t=l[i];l[i]=l[j];l[j]=t;scPeopleSave(l)}return scR()}
 if(k==='pdel'){const l=ps(),p=l.find(x=>x.id===d.p);p.off=true;scPeopleSave(l);scR();toast('Убран из графика, прошлые смены остались');return}
 if(k==='padd'){const i=$('#scNew'),nm=i&&i.value.trim();if(!nm){toast('Впиши фамилию и имя');return}const l=ps(),o=l.find(x=>normName(x.name)===normName(nm));if(o)o.off=false;else l.push({id:nid('p'),name:nm,nov:true});scPeopleSave(l);return scR()}
 if(!scHas(ym)&&['png','pdf','xls','me'].includes(k)){toast('На этот месяц смен ещё нет');return}
 if(k==='png')return void fontsReady().then(()=>picOpen('График',scCanvas(ym,false),'График '+ym+'.png'));
 if(k==='pdf')return void fontsReady().then(()=>savePdf(scCanvas(ym,true),'График '+ym+'.pdf'));
 if(k==='me'){const p=scPeople().find(x=>x.id===d.p);return void fontsReady().then(()=>picOpen('Личный график',scMe(ym,p),'График '+scShort(p)+' '+ym+'.png'))}
 if(k==='xls')return void S.dl.save({filename:'График '+ym+'.xlsx',data:scXlsx(ym)}).then(()=>toast('Файл сохранён'),()=>toast('Не удалось сохранить файл'))}
function picOpen(title,cv,fn){cv.toBlob(b=>{if(!b){toast('Не удалось собрать картинку');return}const url=URL.createObjectURL(b),el=document.createElement('div');let can=false;const file=()=>new File([b],fn,{type:'image/png'});try{can=!!(navigator.canShare&&navigator.canShare({files:[file()]}))}catch(e){}
 el.className='cpov';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',title);el.innerHTML='<div class="cpbox"><div class="cphd"><b>'+title+'</b><button class="ib" data-v="x" aria-label="Закрыть">×</button></div><div class="cpim" style="min-height:0"><img alt="'+title+'" src="'+url+'"></div><div class="row-gap">'+(can?'<button class="btn" data-v="s">Отправить</button>':'')+'<button class="btn'+(can?' ghost':'')+'" data-v="d">'+(TGA?'В чат с ботом':'Скачать')+'</button></div></div>';
 const close=()=>{el.remove();URL.revokeObjectURL(url);document.removeEventListener('keydown',kd,true)},kd=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};document.addEventListener('keydown',kd,true);
 el.addEventListener('click',async e=>{if(e.target===el)return close();const v=(e.target.closest('[data-v]')||{dataset:{}}).dataset.v;if(v==='x')close();else if(v==='d'){try{await S.dl.save({filename:fn,data:b});toast('Картинка сохранена')}catch(_){toast('Не удалось сохранить файл')}}else if(v==='s'){try{await navigator.share({files:[file()]})}catch(x){if(!x||x.name!=='AbortError')toast('Не получилось отправить. Нажми «Скачать».')}}});
 document.body.appendChild(el)},'image/png')}
/* --- график по фото: узнаём смены по цвету клеток, всё на самом телефоне --- */
function phCls(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,s=mx?d/mx:0,v=mx/255;if(v<.22)return 'K';if(s<.17)return 'W';
 let h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;
 if(h>=322||h<14)return s>.7?'V':'-';if(h<22)return s>.5?'P':'-';if(h<48)return s<.35?'W':'P';if(h<67)return 'Y';if(h<165)return s<.3?'W':'1';if(h<222)return s<.3?'W':'D';if(h<262)return '2';return 'G'}
function phH(q){const [x0,y0]=q[0],[x1,y1]=q[1],[x2,y2]=q[2],[x3,y3]=q[3],a=x1-x2,b=x3-x2,c=x0-x1+x2-x3,d=y1-y2,e=y3-y2,f=y0-y1+y2-y3,D=a*e-b*d||1e-9,g=(c*e-b*f)/D,h=(a*f-c*d)/D,A=x1-x0+g*x1,B=x3-x0+h*x3,C=y1-y0+g*y1,E=y3-y0+h*y3;return(u,v)=>{const w=g*u+h*v+1;return[(A*u+B*v+x0)/w,(C*u+E*v+y0)/w]}}
function phCell(P,m,c,r,n,k,N,pad){const t={};let all=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const p=m((c+pad+(1-2*pad)*i/(N-1))/n,(r+pad+(1-2*pad)*j/(N-1))/k),x=p[0]|0,y=p[1]|0;if(x<0||y<0||x>=P.w||y>=P.h)continue;const q=P.cl[y*P.w+x];if(q==='K')continue;t[q]=(t[q]||0)+1;all++}
 let b='',bn=0;for(const z in t)if(t[z]>bn){bn=t[z];b=z}return{b,s:all?bn/all:0}}
const PHOK={'-':1,P:1,'1':1,'2':1,D:1,V:1};
function phScore(P,q,n,k){const m=phH(q);let s=0;for(let r=0;r<k;r++)for(let c=0;c<n;c++){const o=phCell(P,m,c,r,n,k,5,.1);s+=PHOK[o.b]?o.s:0}return s/(n*k)}
function phFit(P,q,n,k,z0){const RX=Math.max(2,Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])/n*z0),RY=Math.max(1.5,Math.min(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]),Math.hypot(q[2][0]-q[1][0],q[2][1]-q[1][1]))/k*z0),R=1;let best=phScore(P,q,n,k),cur=q.map(p=>p.slice());const st=q.map(p=>p.slice());for(let s=R;s>=.12;s/=2)for(let it=0;it<6;it++){let ch=false;for(let i=0;i<4;i++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const t=cur.map(p=>p.slice());t[i][0]+=dx*s*RX;t[i][1]+=dy*s*RY;if(Math.abs(t[i][0]-st[i][0])>RX*1.5||Math.abs(t[i][1]-st[i][1])>RY*1.5)continue;const z=phScore(P,t,n,k);if(z>best+1e-6){best=z;cur=t;ch=true}}if(!ch)break}return{q:cur,s:best}}
function phGuess(P,blue){const f=Math.max(1,Math.round(P.w/480)),W=Math.floor(P.w/f),H=Math.floor(P.h/f),m=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=P.cl[y*f*P.w+x*f];if(c==='-'||c==='P'||c==='1'||blue&&c==='D')m[y*W+x]=1}
 const m0=m.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m0[y*W+x]){let t=0;for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)if(x+i>=0&&x+i<W&&y+j>=0&&y+j<H&&m0[(y+j)*W+x+i])t++;if(t<11)m[y*W+x]=0}
 const dl=new Uint8Array(W*H);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(m[y*W+x]||m[y*W+x-1]||m[y*W+x+1]||m[(y-1)*W+x]||m[(y+1)*W+x])dl[y*W+x]=1;
 const seen=new Uint8Array(W*H),all=[];for(let i=0;i<W*H;i++){if(!dl[i]||seen[i])continue;const q=[i],ct={'-':1,P:1,'1':1,D:1};seen[i]=1;let x0=W,x1=0,y0=H,y1=0;for(let a=0;a<q.length;a++){const p=q[a],x=p%W,y=(p/W)|0;if(m[p])ct[P.cl[y*f*P.w+x*f]]++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const z of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W])if(z>=0&&z<W*H&&dl[z]&&!seen[z]){seen[z]=1;q.push(z)}}
  const w=x1-x0,h=y1-y0,sc=Math.cbrt(ct['-']*ct.P*ct['1'])*(w>h*2.2?1:.15);if(q.length>W*H*.006)all.push({sc,q})}
 return all.sort((a,b)=>b.sc-a.sc).slice(0,3).map(best=>{const e=[[1e9],[-1e9],[-1e9],[1e9]];best.q.forEach(p=>{if(!m[p])return;const x=p%W,y=(p/W)|0,a=x+y*2,b=x-y*2;if(a<e[0][0])e[0]=[a,x,y];if(b>e[1][0])e[1]=[b,x,y];if(a>e[2][0])e[2]=[a,x,y];if(b<e[3][0])e[3]=[b,x,y]});
 return e.map(z=>[z[1]*f,z[2]*f])})}
function phFind(P){let b=null;[...phGuess(P,false),...phGuess(P,true)].forEach(q=>{if(q[1][0]-q[0][0]<P.w*.2||q[2][0]-q[3][0]<P.w*.2)return;const o=phCols(P,q),k=o.k,m=phH(o.q),t={'-':0,P:0,'1':0};for(let r=0;r<k;r++)for(let c=0;c<o.n;c++){const z=phCell(P,m,c,r,o.n,k,5,.17).b;if(z in t)t[z]++}const mix=Math.min(t['-'],t.P,t['1'])/(o.n*k),v=o.s*(mix>.05?1:.5)+o.n*.002;if(!b||v>b.v)b={v,q:o.q,n:o.n,k,ok:o.s>.84&&mix>.02}});return b}
function phCols(P,q){const l=[];for(let k=2;k<=14;k++)for(let n=7;n<=31;n++)l.push({n,k,v:phScore(P,q,n,k)-n*.0006-k*.003});l.sort((a,b)=>b.v-a.v);let b=null;l.slice(0,7).forEach(z=>{const o=phFit(P,q,z.n,z.k,.25),v=o.s-z.n*.0006-z.k*.003;if(!b||v>b.v)b={v,s:o.s,n:z.n,k:z.k,q:o.q}});return b}
async function phLoad(f){const u=URL.createObjectURL(f);try{const im=await cpImg(u);if(!im||!im.width)throw 0;const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height).data,n=c.width*c.height,cl=new Array(n);for(let i=0;i<n;i++)cl[i]=phCls(d[i*4],d[i*4+1],d[i*4+2]);return{w:c.width,h:c.height,cv:c,cl}}finally{URL.revokeObjectURL(u)}}
async function phOpen(file){const ps=scPeople().filter(p=>!p.off);if(!ps.length){toast('Сначала добавь людей: «Начать с нуля»');return}
 toast('Ищу таблицу на фото…');await new Promise(r=>setTimeout(r,60));let P;try{P=await phLoad(file)}catch(e){toast('Не получилось открыть это фото');return}
 const T={ym:S.ui.ym,row:ps.map(p=>p.id),nw:[],a:1,b:dim(S.ui.ym),q:null};
 const fd=phFind(P),found=!!(fd&&fd.ok);let q=fd?fd.q:[[P.w*.3,P.h*.4],[P.w*.95,P.h*.4],[P.w*.95,P.h*.6],[P.w*.3,P.h*.6]];
 const od=scDraft(T.ym);if(od&&od.rows)T.row=od.rows.slice();
 if(found){T.row=T.row.slice(0,fd.k);while(T.row.length<fd.k)T.row.push('');const n=Math.min(fd.n,dim(T.ym));if(n<dim(T.ym)){if(scDraft(T.ym)&&scDraft(T.ym).photo){T.a=dim(T.ym)-n+1}else T.b=n}}
 T.q=q;const el=document.createElement('div');el.className='cpov';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','График по фото');
 el.innerHTML='<div class="cpbox ph"><div class="cphd"><b>График по фото: '+mLabel(T.ym)+'</b><button class="ib" data-v="x" aria-label="Закрыть">×</button></div><p class="muted" style="margin:0">'+(found?'Сетка должна лечь на клетки со сменами.':'Таблицу сам не нашёл, поставь углы вручную.')+' Если сбилась, подвинь оранжевые точки в углы: от первого человека до последнего, без шапки и имён.</p><canvas aria-label="Фото с сеткой"></canvas><div class="phd"><span>Числа на фото</span><label>с<input type="number" inputmode="numeric" min="1" max="31" data-n="a"></label><label>по<input type="number" inputmode="numeric" min="1" max="31" data-n="b"></label></div><div class="phw"><b>Кто в какой строке</b><p class="muted phi"></p><div class="phr"></div><p class="scbad soft pho"></p><button class="btn ghost" data-v="add">+ строка</button></div><button class="btn" data-v="go" style="min-height:48px">Распознать</button></div>';
 const cv=el.querySelector('canvas'),g=cv.getContext('2d'),IN=k=>el.querySelector('[data-n='+k+']');
 const all=()=>ps.concat(T.nw);
 // полоска с фамилией слева от строки
 const strip=(r)=>{const n=T.b-T.a+1,k=T.row.length,m=phH(T.q);if(n<1)return null;let w=0;for(let t=.5;t<=7;t+=.25){const p=m(-t/n,(r+.5)/k);if(p[0]<2)break;w=t}if(w<2)return null;const a=m(-w/n,r/k),b=m(0,r/k),c=m(-w/n,(r+1)/k),W=Math.hypot(b[0]-a[0],b[1]-a[1]),H=Math.hypot(c[0]-a[0],c[1]-a[1]);if(W<20||H<4)return null;
  const o=document.createElement('canvas'),z=Math.min(4,560/W);o.width=Math.round(W*z);o.height=Math.round(H*z*1.16);const x=o.getContext('2d'),A=(b[0]-a[0])/W,B=(b[1]-a[1])/W,C=(c[0]-a[0])/H,D=(c[1]-a[1])/H,dt=A*D-B*C||1;x.imageSmoothingQuality='high';x.setTransform(D/dt*z,-B/dt*z,-C/dt*z,A/dt*z,(C*a[1]-D*a[0])/dt*z,(B*a[0]-A*a[1])/dt*z+H*z*.08);x.drawImage(P.cv,0,0);return o};
 const rows=()=>{const R=el.querySelector('.phr');let vis=0;R.innerHTML='';T.row.forEach((id,i)=>{const d=document.createElement('div');d.className='phl';const st=strip(i);if(st){vis++;d.appendChild(st)}d.insertAdjacentHTML('beforeend','<div class="srow"><span class="muted">'+(i+1)+'</span><select class="grow" data-r="'+i+'" aria-label="Строка '+(i+1)+'"><option value="">Пропустить строку</option>'+all().map(p=>'<option value="'+esc(p.id)+'"'+(p.id===id?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'<option value="+">+ Новый человек…</option></select><button class="ib" data-v="d'+i+'" aria-label="Убрать строку">×</button></div>');R.appendChild(d)});
  el.querySelector('.phi').textContent=vis?'Фамилии вырезаны с фото. Выбери под каждой того же человека, график встанет в таком же порядке.':'Фамилий на этом фото не видно, поэтому беру порядок из графика.';
  const out=ps.filter(p=>!T.row.includes(p.id));el.querySelector('.pho').textContent=out.length?'Не будет в графике: '+out.map(scShort).join(', ')+'.':''};
 let V,dg=null;const view=()=>{const xs=T.q.map(p=>p[0]),ys=T.q.map(p=>p[1]),w0=Math.max(...xs)-Math.min(...xs),x0=Math.max(0,Math.min(...xs)-w0*.09),x1=Math.min(P.w,Math.max(...xs)+w0*.09),w=x1-x0,h=Math.min(P.h,Math.max(w*.62,(Math.max(...ys)-Math.min(...ys))*1.6)),cy=(Math.max(...ys)+Math.min(...ys))/2;V={x:x0,y:Math.max(0,Math.min(P.h-h,cy-h/2)),w,h}};
 const X=p=>[(p[0]-V.x)*cv.width/V.w,(p[1]-V.y)*cv.height/V.h];
 const HD=()=>{const r=26*cv.width/(cv.clientWidth||360)*.75;return T.q.map((p,i)=>{const [x,y]=X(p);return[Math.max(20,Math.min(cv.width-20,x+(i===0||i===3?-r:r))),Math.max(20,Math.min(cv.height-20,y+(i<2?-r:r)))]})};
 const draw=()=>{const W=cv.width,H=cv.height,n=T.b-T.a+1,k=T.row.length,u=W/(cv.clientWidth||360);g.fillStyle='#111';g.fillRect(0,0,W,H);g.drawImage(P.cv,V.x,V.y,V.w,V.h,0,0,W,H);if(n<1||k<1)return;const m=phH(T.q),L=(a,b,c,d)=>{const p=X(m(a,b)),q2=X(m(c,d));g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q2[0],q2[1]);g.stroke()};
  [[4*u*.6,'rgba(0,0,0,.55)'],[1.6*u*.6,'#fff']].forEach(s=>{g.lineWidth=s[0];g.strokeStyle=s[1];for(let i=0;i<=n;i++)L(i/n,0,i/n,1);for(let i=0;i<=k;i++)L(0,i/k,1,i/k)});
  g.textAlign='center';g.textBaseline='middle';g.font=F(700,10.5*u);const p0=X(m(0,0)),p1=X(m(1,0)),sp=Math.max(1,Math.ceil(17*u/((p1[0]-p0[0])/n||1)));for(let i=0;i<n;i++){if(i%sp&&i!==n-1||sp>1&&i<n-1&&n-1-i<sp)continue;const p=X(m((i+.5)/n,0)),y=p[1]-9*u;g.lineWidth=3*u;g.strokeStyle='#000';g.strokeText(String(T.a+i),p[0],y);g.fillStyle='#ffd166';g.fillText(String(T.a+i),p[0],y)}
  HD().forEach((h,i)=>{const p=X(T.q[i]);g.strokeStyle='#ff8a1f';g.lineWidth=2.5*u;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(h[0],h[1]);g.stroke();g.fillStyle='#ff8a1f';g.beginPath();g.arc(h[0],h[1],11*u,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=2*u;g.stroke()});
  if(dg){const p=T.q[dg.i],R=58*u,lx=dg.i===0||dg.i===3?W-R-8*u:R+8*u,ly=dg.i<2?H-R-8*u:R+8*u,z=V.w/W*R/3;g.save();g.beginPath();g.arc(lx,ly,R,0,7);g.clip();g.fillStyle='#111';g.fillRect(lx-R,ly-R,2*R,2*R);g.drawImage(P.cv,p[0]-z,p[1]-z,2*z,2*z,lx-R,ly-R,2*R,2*R);g.strokeStyle='#ff8a1f';g.lineWidth=1.5*u;g.beginPath();g.moveTo(lx-R,ly);g.lineTo(lx+R,ly);g.moveTo(lx,ly-R);g.lineTo(lx,ly+R);g.stroke();g.restore();g.strokeStyle='#fff';g.lineWidth=3*u;g.beginPath();g.arc(lx,ly,R,0,7);g.stroke()}};
 const size=()=>{const w=cv.clientWidth||340,r=Math.min(3,window.devicePixelRatio||1);cv.width=w*r;cv.height=Math.round(w*r*V.h/V.w);draw()};
 const at=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*cv.width/b.width,(e.clientY-b.top)*cv.height/b.height]};
 cv.addEventListener('pointerdown',e=>{const p=at(e),u=cv.width/cv.clientWidth;let b=-1,bd=44*u;HD().concat(T.q.map(X)).forEach((h,i)=>{const d=Math.hypot(h[0]-p[0],h[1]-p[1]);if(d<bd){bd=d;b=i%4}});if(b<0)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}dg={i:b,p,q:T.q[b].slice()};draw()});
 cv.addEventListener('pointermove',e=>{if(!dg)return;const p=at(e);T.q[dg.i]=[Math.max(0,Math.min(P.w-1,dg.q[0]+(p[0]-dg.p[0])*V.w/cv.width*.7)),Math.max(0,Math.min(P.h-1,dg.q[1]+(p[1]-dg.p[1])*V.h/cv.height*.7))];draw()});
 ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>{if(dg){dg=null;view();size();rows()}}));
 const close=()=>{el.remove();window.removeEventListener('resize',size);document.removeEventListener('keydown',kd,true)},kd=e=>{if(e.key==='Escape'){e.stopPropagation();close()}};document.addEventListener('keydown',kd,true);window.addEventListener('resize',size);
 el.addEventListener('input',e=>{const t=e.target;if(t.dataset.n){T[t.dataset.n]=Math.max(1,Math.min(dim(T.ym),Math.round(+t.value)||1));draw();rows()}if(t.dataset.r!=null){const r=+t.dataset.r;let v=t.value;if(v==='+'){const nm=(window.prompt('Фамилия и имя')||'').trim();v=T.row[r];if(nm){const p={id:nid('p'),name:nm,nov:true};T.nw.push(p);v=p.id}}const o=T.row.indexOf(v);if(v&&o>=0&&o!==r)T.row[o]=T.row[r];T.row[r]=v;rows();draw()}});
 el.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;if(v==='x')return close();if(v==='add'){{const f=ps.find(p=>!T.row.includes(p.id));T.row.push(f?f.id:'')}rows();return draw()}if(v[0]==='d'){T.row.splice(+v.slice(1),1);rows();return draw()}
  if(v==='go'){const used=T.row.filter(Boolean);if(T.b<T.a||!used.length){toast('Проверь числа и строки');return}if(new Set(used).size!==used.length){toast('Один человек выбран в двух строках');return}
   b.disabled=true;b.textContent='Распознаю…';setTimeout(()=>{const o=phRead(P,T);close();phApply(T,o)},40)}});
 document.body.appendChild(el);IN('a').value=T.a;IN('b').value=T.b;view();size();rows();const tq=$('#toast');if(tq)tq.classList.remove('on')}
function phRead(P,T){const n=T.b-T.a+1,k=T.row.length,q=phFit(P,T.q,n,k,.2).q,m=phH(q),c={},w={},gd={};
 T.row.forEach((id,r)=>{if(!id)return;c[id]={};w[id]={};for(let i=0;i<n;i++){const o=phCell(P,m,i,r,n,k,9,.17),ok=PHOK[o.b]&&o.s>=.62;c[id][T.a+i]=o.b==='-'||!PHOK[o.b]?'':o.b;if(!ok)w[id][T.a+i]=1}});
 for(let i=0;i<n;i++){const o=phCell(P,m,i,k,n,k,7,.25);gd[T.a+i]=o.b==='G'?1:0}return{c,w,g:gd}}
function phApply(T,o){const ids=T.row.filter(Boolean),L=clone(scPeople()).concat(T.nw.filter(p=>ids.includes(p.id)));if(!scPeopleSave(ids.map(i=>L.find(p=>p.id===i)).concat(L.filter(p=>!ids.includes(p.id)))))return;const ym=T.ym,old=scDraft(ym),doc=scDoc(ym),d=old&&old.photo?old:{ym,photo:1,c:clone(doc.c||{}),g:clone(doc.g||{}),x:clone(doc.x||{}),q:{}};let bad=0;
 Object.keys(o.c).forEach(p=>{d.c[p]=Object.assign({},d.c[p],o.c[p]);d.q[p]=Object.assign({},d.q[p]);Object.keys(o.c[p]).forEach(k=>{if(o.w[p][k]){d.q[p][k]=1;bad++}else delete d.q[p][k]})});Object.assign(d.g,o.g);
 for(let k=T.a;k<=T.b;k++)d.x[k]=Object.values(d.c).some(r=>SH[r&&r[k]])?0:1;
 d.rows=T.row.slice();d.hide=scPeople().filter(p=>!p.off&&!ids.includes(p.id)).map(p=>p.id);S.ui.scDr=d;S.ui.scM='';S.ui.scV='tab';scX={ym:'',x:0};render();window.scrollTo(0,0);toast('Готово: '+T.a+'–'+T.b+' число'+(bad?', проверь клеток: '+bad:''))}
/* --- рисование --- */
const UAM=['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'],UAW=['нд','пн','вт','ср','чт','пт','сб'];
const SCP={P:'#e8a33d','1':'#35a22f','2':'#7070c9',D:'#42b4f0',Z:'#c3cbe6',V:'#d93a2e',B:'#b98d63',off:'#e07a9f',we:'#93d96c',wd:'#f3ee8f',nm:'#f2ea1e',gd:'#a84fe0'};
/* картинка в стиле рабочей таблицы: прямоугольные клетки, те же цвета и подписи */
function scCanvas(ym,pdf){const n=dim(ym),ps=scList(ym),doc=scGX(ym),A=(s,it=1,b=700)=>(it?'italic ':'')+b+' '+s+'px Arial, "Liberation Sans", sans-serif';
 const used={};ps.forEach(p=>{for(let d=1;d<=n;d++)used[scGet(ym,p.id,d)]=1});
 const lg=[['1','1','з 09:00 до 17:00'],['2','2','з 11:00 до 19:00'],['P','П','Повний день'],['V','В','Відпустка'],['D','','воДМ']];if(used.E)lg.push(['E','П','Повний день, воДМ з 17:00']);if(used.B)lg.push(['B','Б','Лікарняний']);lg.push(['Z','З','Заміна']);
 const hn=ps.some(p=>p.num),hp=ps.some(p=>p.pos||p.dm),L=24,nw=370,qw=hn?130:0,sw=hp?120:0,cw=94,hw=120,x0=L+nw+qw+sw,W=x0+n*cw+hw+L,H0=pdf?Math.round(W*595/842):0;
 const cnt=2+ps.length+1+lg.length,rh=pdf?Math.min(92,Math.floor((H0-2*L)/cnt)):56,H=pdf?H0:2*L+cnt*rh,T=pdf?Math.round((H-cnt*rh)/2):L;
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textBaseline='middle';g.textAlign='center';g.lineWidth=2;
 const cell=(x,y,w,h,bg,t,f,col)=>{if(bg){if(bg==='E')paintE(x,y,w,h);else{g.fillStyle=bg;g.fillRect(x,y,w,h)}}if(t!==''&&t!=null){g.fillStyle=col||'#111';let s=f||30;g.font=A(s);while(s>14&&g.measureText(String(t)).width>w-12){s--;g.font=A(s)}g.fillText(String(t),x+w/2,y+h/2+1)}g.strokeStyle='#1c1c1c';g.strokeRect(x,y,w,h)};
 const paintE=(x,y,w,h)=>{g.fillStyle=SCP.P;g.fillRect(x,y,w,h);g.fillStyle=SCP.D;g.beginPath();g.moveTo(x+w,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.fill()};
 const X=d=>x0+(d-1)*cw;cell(L,T,x0-L,rh*2,'#fff',UAM[+ym.slice(5)-1]+' '+ym.slice(0,4),36);
 for(let d=1;d<=n;d++){const w=scWd(ym,d);cell(X(d),T,cw,rh,w===0||w===6?SCP.we:SCP.wd,UAW[w],30);cell(X(d),T+rh,cw,rh,'#fff',d,30)}cell(X(n+1),T,hw,rh*2,'#fff','Години',28);
 ps.forEach((p,i)=>{const y=T+(2+i)*rh,b=p.dm?SCP.D:SCP.nm;cell(L,y,nw,rh,b,p.name,31);if(qw)cell(L+nw,y,qw,rh,b,p.num||'',29);if(sw)cell(L+nw+qw,y,sw,rh,b,p.pos||(p.dm?'ДМ':''),29);
  for(let d=1;d<=n;d++){const v=scGet(ym,p.id,d);cell(X(d),y,cw,rh,v==='E'?'E':v?SCP[v]:SCP.off,v?SH[v].t:'',31)}cell(X(n+1),y,hw,rh,'#fff',scSum(ym,p.id).h,30)});
 const gy=T+(2+ps.length)*rh;for(let d=1;d<=n;d++)if(scOn(doc,'g',d)){g.fillStyle=SCP.gd;g.fillRect(X(d),gy+2,cw,rh-4);g.fillStyle='#fff';g.font=A(21,0);g.fillText('Охорона',X(d)+cw/2,gy+rh/2+1)}
 lg.forEach((l,i)=>{const y=gy+(i+1)*rh;cell(L,y,nw,rh,l[0]==='E'?'E':SCP[l[0]],l[1],30);g.fillStyle='#111';g.font=A(29);g.textAlign='left';g.fillText(l[2],L+nw+18,y+rh/2+1);g.textAlign='center'});return c}
/* --- кому дать первую смену: у кого её дольше не было --- */
function scLast1(p,ym,d){let y=ym,k=d-1;for(let i=0;i<62;i++){if(k<1){y=addMonth(y,-1);k=dim(y);if(!((scDoc(y).c||{})[p]))return null}const v=y===ym?scGet(y,p,k):((scDoc(y).c||{})[p]||{})[k];if(v==='1')return{ym:y,d:k,ago:i+1};k--}return null}
function scFirst(ym,d){const i=scDay(ym,d);if(i.closed)return[];const cl=i.on.filter(o=>SH[o.v].b==='19:00');
 return cl.filter(o=>o.v==='P').filter(o=>{const r=cl.filter(x=>x!==o);if(r.length<2||r.every(x=>x.p.nov))return false;return !o.p.dm||r.some(x=>x.p.dm||x.v==='D'||x.v==='E'||x.p.vd)}).map(o=>{let m=0;for(let k=1;k<=dim(ym);k++)if(scGet(ym,o.p.id,k)==='1')m++;return{p:o.p,l:scLast1(o.p.id,ym,d),m}}).sort((a,b)=>(b.l?b.l.ago:99)-(a.l?a.l.ago:99)||a.m-b.m)}
const scFTxt=o=>scShort(o.p)+' ('+(o.l?'был'+(/[ая]$/.test(scShort(o.p))&&!/^(Ілля|Илья|Микола|Никита|Микита)$/.test(scShort(o.p))?'а':'')+' в первой '+o.l.d+' '+MGEN[+o.l.ym.slice(5)-1]:'первой ещё не было')+')';
function scFirstSet(ym,d,id){const p=scPeople().find(x=>x.id===id);scSet(ym,id,d,'1');if(p&&p.dm){const i=scDay(ym,d);if(!i.on.some(o=>o.v==='D'||o.v==='E')){const v=i.on.filter(o=>o.v==='P'&&o.p.vd).sort((a,b)=>(a.p.nov?1:0)-(b.p.nov?1:0))[0];if(v)scSet(ym,v.p.id,d,'E')}}}
function scFirstCard(ym,ed){if(!scHas(ym))return '';const t=dstr(new Date()),a=t.slice(0,7)===ym?+t.slice(8):1,ls=[];for(let d=a;d<=dim(ym);d++){const c=scFirst(ym,d);if(c.length)ls.push([d,c])}
 if(!ls.length)return '';const al=S.ui.scFA,sh=al?ls:ls.slice(0,5);
 return '<div class="card"><h3>Кто может уйти в первую</h3><p class="muted" style="margin:0 0 6px;font-size:14px">Первым стоит тот, у кого первой смены не было дольше всех. До 19:00 всегда остаются двое и хотя бы один опытный.'+(ed?'':' Чтобы поставить смену отсюда, нажми «Править».')+'</p>'+sh.map(([d,c])=>'<div class="scf"><b>'+d+' '+WD2[scWd(ym,d)]+'</b><span>'+c.slice(0,3).map((o,i)=>i?esc(scFTxt(o)):'<b>'+esc(scFTxt(o))+'</b>').join(', ')+(w=>w.length?'<small class="muted" style="display:block">Уже в первой: '+esc(w.map(o=>scShort(o.p)).join(', '))+'</small>':'')(scDay(ym,d).on.filter(o=>o.v==='1'))+'</span>'+(ed?'<button class="btn ghost" data-act="sc" data-k="f1" data-d="'+d+'" data-p="'+esc(c[0].p.id)+'">Поставить: '+esc(scShort(c[0].p))+'</button>':'')+'</div>').join('')+(ls.length>5?'<button class="btn ghost" style="margin-top:8px" data-act="sc" data-k="fall">'+(al?'Свернуть':'Показать все дни: '+ls.length)+'</button>':'')+'</div>'}
function scMe(ym,p){const n=dim(ym),W=1080,f=(scWd(ym,1)+6)%7,rows=Math.ceil((n+f)/7),cw=(W-120)/7,ch=138,top=330,H=top+rows*ch+130,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),s=scSum(ym,p.id);
 g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textAlign='left';g.fillStyle='#14181f';g.fillText(cpFit(g,p.name,W-120,64,36),60,110);g.fillStyle='#5b6573';g.font=F(600,34);g.fillText(mLabel(ym)+' · '+storeName(),60,166);g.fillStyle='#14181f';g.font=F(700,36);g.fillText(s.h+' ч · смен: '+s.s+' · выходных: '+s.o,60,226);
 g.textBaseline='middle';g.textAlign='center';for(let i=0;i<7;i++){g.fillStyle=i>4?'#2f8a45':'#5b6573';g.font=F(600,28);g.fillText(WD2[(i+1)%7],60+i*cw+cw/2,top-32)}
 for(let d=1;d<=n;d++){const i=d-1+f,x=60+(i%7)*cw,y=top+Math.floor(i/7)*ch,v=scGet(ym,p.id,d);g.fillStyle=v?SH[v].c:'#f3f5f7';cpRR(g,x+4,y+4,cw-8,ch-8,16);g.fill();if(v==='E'){g.save();g.clip();scFill(g,v,x+4,y+4,cw-8,ch-8);g.restore()}g.fillStyle=v?'#14181f':'#8d97a3';g.font=F(700,40);g.fillText(String(d),x+cw/2,y+44);if(v){g.font=F(600,20);const S1=SH[v];if(S1.h){g.fillText(S1.a+'–'+S1.b,x+cw/2,y+84);if(v==='D'||v==='E')g.fillText(v==='D'?'воДМ':'воДМ с 17',x+cw/2,y+111);if(v==='Z')g.fillText('замена',x+cw/2,y+111)}else g.fillText(v==='V'?'отпуск':'больничный',x+cw/2,y+88)}else{g.font=F(500,22);g.fillText('выходной',x+cw/2,y+88)}}
 g.fillStyle='#8d97a3';g.font=F(500,24);g.fillText('Составлено '+dLabel(dstr(new Date())),W/2,H-60);return c}
/* --- таблица xlsx --- */
let CRCT=null;function crc32(u){if(!CRCT){CRCT=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;CRCT[i]=c>>>0}}let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zipStore(files){const E=new TextEncoder(),out=[],cd=[];let off=0;const u16=n=>[n&255,n>>8&255],u32=n=>[n&255,n>>>8&255,n>>>16&255,n>>>24&255];
 Object.keys(files).forEach(k=>{const nm=E.encode(k),b=E.encode(files[k]),cr=crc32(b),m=[...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),...u32(cr),...u32(b.length),...u32(b.length),...u16(nm.length),...u16(0)];
  const h=new Uint8Array([80,75,3,4,...m]);out.push(h,nm,b);cd.push(new Uint8Array([80,75,1,2,...u16(20),...m,...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nm);off+=h.length+nm.length+b.length});
 const n=cd.length/2,sz=cd.reduce((s,x)=>s+x.length,0);return[...out,...cd,new Uint8Array([80,75,5,6,0,0,0,0,...u16(n),...u16(n),...u32(sz),...u32(off),0,0])]}
function scXlsx(ym){const n=dim(ym),ps=scList(ym),doc=scDoc(ym),cn=i=>{let s='';i++;while(i){s=String.fromCharCode(65+(i-1)%26)+s;i=Math.floor((i-1)/26)}return s};
 const cols=['F5EFC4','CDECCF','FBF3C0','CFEAFB','F8DBE4','E4E7EB','A45BE0',...SHK.map(k=>SH[k].c.slice(1).toUpperCase())],st={n:0,h:1};cols.forEach((c,i)=>{st[c]=i+2});
 const rows=[];const R=[];const cell=(r,i,v,s)=>'<c r="'+cn(i)+r+'" s="'+(s||0)+'"'+(typeof v==='number'?'><v>'+v+'</v></c>':v===''||v==null?'/>':' t="inlineStr"><is><t>'+esc(String(v))+'</t></is></c>');
 const add=a=>{const r=rows.length+1;rows.push('<row r="'+r+'">'+a.map((x,i)=>x?cell(r,i,x[0],x[1]):'').join('')+'</row>')};
 const dd=[...Array(n)].map((_,i)=>i+1),wc=d=>{const w=scWd(ym,d);return st[w===0||w===6?'CDECCF':'F5EFC4']};
 add([[mLabel(ym)+', '+storeName(),1],null,null,...dd.map(d=>[WD2[scWd(ym,d)],wc(d)])]);
 add([['Сотрудник',1],['Статус',1],['Может воДМ',1],...dd.map(d=>[d,wc(d)]),['Часы',1],['Смен',1],['Выходных',1],['Норма',1]]);
 ps.forEach(p=>{const s=scSum(ym,p.id),nc=st[p.dm?'CFEAFB':'FBF3C0'];add([[p.name,nc],[p.dm?'директор':p.nov?'неопытный':'опытный',nc],[p.vd?'да':'',nc],...dd.map(d=>{const v=scGet(ym,p.id,d);return v?[SH[v].x==='1'||SH[v].x==='2'?+SH[v].x:SH[v].x,st[SH[v].c.slice(1).toUpperCase()]]:['',st[scOn(doc,'x',d)?'E4E7EB':'F8DBE4']]}),[s.h,1],[s.s,1],[s.o,1],[scNorm(ym,p.id),1]])});
 add([['Охорона',1],null,null,...dd.map(d=>scOn(doc,'g',d)?['Охорона',st.A45BE0]:null)]);add([]);
 SHK.forEach(k=>add([[SH[k].x,st[SH[k].c.slice(1).toUpperCase()]],[SH[k].n+(SH[k].h?' '+SH[k].a+'–'+SH[k].b:''),0]]));
 const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',M='http://schemas.openxmlformats.org/spreadsheetml/2006/main',OR='http://schemas.openxmlformats.org/officeDocument/2006/relationships',PR='http://schemas.openxmlformats.org/package/2006/relationships';
 const bd='<border><left style="thin"><color rgb="FF8D97A3"/></left><right style="thin"><color rgb="FF8D97A3"/></right><top style="thin"><color rgb="FF8D97A3"/></top><bottom style="thin"><color rgb="FF8D97A3"/></bottom><diagonal/></border>';
 const al=l=>'<alignment horizontal="'+(l?'left':'center')+'" vertical="center"/>';
 const f={'[Content_Types].xml':X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
 '_rels/.rels':X+'<Relationships xmlns="'+PR+'"><Relationship Id="rId1" Type="'+OR+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 'xl/workbook.xml':X+'<workbook xmlns="'+M+'" xmlns:r="'+OR+'"><sheets><sheet name="'+mLabel(ym)+'" sheetId="1" r:id="rId1"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':X+'<Relationships xmlns="'+PR+'"><Relationship Id="rId1" Type="'+OR+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+OR+'/styles" Target="styles.xml"/></Relationships>',
 'xl/styles.xml':X+'<styleSheet xmlns="'+M+'"><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts><fills count="'+(cols.length+2)+'"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+cols.map(c=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>').join('')+'</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>'+bd+'</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="'+(cols.length+2)+'"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1">'+al(1)+'</xf>'+cols.map((c,i)=>'<xf numFmtId="0" fontId="'+(c==='A45BE0'?2:1)+'" fillId="'+(i+2)+'" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">'+al(c==='FBF3C0'||c==='CFEAFB')+'</xf>').join('')+'</cellXfs></styleSheet>',
 'xl/worksheets/sheet1.xml':X+'<worksheet xmlns="'+M+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="2" topLeftCell="B3" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="27" customWidth="1"/><col min="2" max="3" width="13" customWidth="1"/><col min="4" max="'+(n+3)+'" width="9" customWidth="1"/><col min="'+(n+4)+'" max="'+(n+7)+'" width="11" customWidth="1"/></cols><sheetData>'+rows.join('')+'</sheetData><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="1"/></worksheet>'};
 return new Blob(zipStore(f),{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
/* --- загрузка --- */
const SCM=['янв|січ','фев|лют','мар|бер','апр|кві','ма[йя]|тра','июн|чер','июл|лип','авг|сер','сен|вер','окт|жов','ноя|лис','дек|гру'];
function scParse(rows){let hi=-1,sc=-1;for(let r=0;r<Math.min(rows.length,20)&&hi<0;r++)for(let i=0;i<rows[r].length;i++){let k=0;while(+rows[r][i+k]===k+1&&rows[r][i+k]!=='')k++;if(k>=28){hi=r;sc=i;break}}
 if(hi<0)throw new Error('Не нашёл строку с числами месяца 1, 2, 3… Это точно график?');
 let ym='';for(let r=0;r<=hi&&!ym;r++)rows[r].slice(0,sc).forEach(c=>{const t=String(c==null?'':c).toLowerCase(),y=(t.match(/20\d\d/)||[])[0],m=SCM.findIndex(x=>new RegExp('(^|[^а-яіїє])('+x+')').test(t));if(y&&m>=0&&!ym)ym=y+'-'+pad(m+1)});
 const H=rows[hi],col=re=>H.findIndex(c=>re.test(String(c==null?'':c).trim())),cs=col(/^статус$/i),cv=col(/^может водм$/i),cn=col(/^норма$/i);let n=0;while(+H[sc+n]===n+1)n++;
 const map=v=>{const t=String(v==null?'':v).trim().toUpperCase();return t==='П'||t==='P'?'P':t==='1'||t==='2'?t:t==='ДМ'||t==='ВОДМ'?'D':t==='ДМ2'?'E':t==='З'?'Z':t==='В'||t==='B'?'V':t==='Б'?'B':''};
 const people=[],g={};for(let r=hi+1;r<rows.length;r++){const row=rows[r]||[],c={};let k=0;for(let d=1;d<=n;d++){const x=row[sc+d-1];if(/^охо?р/i.test(String(x==null?'':x).trim())){g[d]=1;continue}const v=map(x);if(v){c[d]=v;k++}}
  const nm=row.slice(0,sc).find(x=>typeof x==='string'&&/^[^\d]*$/.test(x)&&normName(x).length>2&&!/^охр|^охор/i.test(x.trim()));if(!nm||(!k&&!(cs>=0&&row[cs]&&/опытн|директ/i.test(row[cs]))))continue;
  const s=cs>=0?String(row[cs]||'').toLowerCase():null;people.push({name:nm.trim(),c,s,vd:cv>=0?/да/i.test(String(row[cv]||'')):null,n:cn>=0&&row[cn]>0?+row[cn]:0})}
 if(!people.length)throw new Error('Числа нашёл, а сотрудников со сменами нет.');return{ym,people,g}}
// «Артём» из приложения и «Фамилия Артем» из таблицы: один человек, если совпадение единственное
function scSame(l,name){const ex=l.find(y=>normName(y.name)===normName(name));if(ex)return ex;const w=t=>String(t||'').trim().split(/\s+/).map(normName).filter(x=>x.length>2),a=w(name),h=l.filter(y=>{const b=w(y.name);if(a.length>1&&b.length>1)return false;return b.some(x=>a.some(z=>z===x||(x.length>3&&z.slice(0,4)===x.slice(0,4))))});return h.length===1?h[0]:null}
async function scLoad(f){try{if(!S.demo&&!allLoaded()){toast('Подожди, данные ещё загружаются');return}const rows=/\.csv$/i.test(f.name)?readCsv(await f.text()):/\.xls[xm]$/i.test(f.name)?await readXlsx(await f.arrayBuffer()):null;if(!rows)throw new Error('Нужен файл .xlsx. Если таблица в Calc, сохрани её как Excel.');
  const o=scParse(rows),ym=o.ym||S.ui.ym,l=clone(scPeople()),c={},n={},x={},ord=[];o.people.forEach(q=>{let p=scSame(l,q.name);if(p&&q.name.split(/\s+/).length>p.name.split(/\s+/).length)p.name=q.name;if(!p){p={id:nid('p'),name:q.name,nov:q.s==null};l.push(p)}p.off=false;if(q.s!=null){p.dm=/директ/.test(q.s);p.nov=/неопыт/.test(q.s)}if(q.vd!=null)p.vd=q.vd;c[p.id]=q.c;if(q.n)n[p.id]=q.n;ord.push(p.id)});const gone=l.filter(p=>!p.off&&!ord.includes(p.id));gone.forEach(p=>{p.off=true});l.sort((a,b)=>{const i=ord.indexOf(a.id),j=ord.indexOf(b.id);return(i<0?99:i)-(j<0?99:j)});
  for(let d=1;d<=dim(ym);d++)if(!o.people.some(q=>q.c[d]))x[d]=1;
  if(scHas(ym)&&!window.confirm('На '+mLabel(ym).toLowerCase()+' уже есть график. Заменить его графиком из файла?'))return;
  if(!scPeopleSave(l))return;S.ui.scDr=null;S.ui.scM='';scReplace(ym,{c,g:o.g,n,x,w:scDoc(ym).w||{}});S.ui.ym=ym;scR();toast('Загружено: '+mLabel(ym)+', людей: '+o.people.length+(gone.length?'. Нет в файле и убраны: '+gone.map(scShort).join(', '):''))}
 catch(e){toast((e&&e.message)||'Не удалось прочитать файл')}}
/* --- связи: Главная и чек-лист --- */
function scToday(){const t=dstr(new Date()),ym=t.slice(0,7),doc=scDoc(ym),d=+t.slice(8);if(!doc.c||!Object.values(doc.c).some(r=>r&&Object.values(r).some(v=>SH[v])))return null;return{ym,d,doc}}
const scCode=(o,p)=>{const v=((o.doc.c||{})[p]||{})[o.d];return SH[v]?v:''};
function scOffTxt(eid){const o=scToday();if(!o||!eid)return '';const p=scPeople().find(q=>{if(q.off)return false;const e=scEmp(q);return e&&e.id===eid});if(!p)return '';const v=scCode(o,p.id);return v&&SH[v].h?'':v==='V'?'в отпуске':v==='B'?'на больничном':'сегодня выходной'}
function scHome(){const o=scToday();if(!o)return '';const dr=S.ui.scDr;S.ui.scDr=null;const i=scDay(o.ym,o.d),F1=scFirst(o.ym,o.d);S.ui.scDr=dr;
 return '<div class="card"><div class="schm"><h3>Сегодня в смене</h3><button class="btn ghost" data-act="goset" data-v="sched">График</button></div>'+(i.closed?'<p class="muted" style="margin:0">Магазин закрыт</p>':i.on.length?i.on.map(x=>'<div class="scdr">'+scTag(x.v,1)+'<span class="scdn">'+esc(scShort(x.p))+'</span><span class="muted">'+scRole(x.v)+SH[x.v].a+'–'+SH[x.v].b+'</span></div>').join(''):'<p class="muted" style="margin:0">Никто не записан</p>')+(F1.length?'<p class="muted" style="margin:6px 0 0;font-size:14px">Может уйти в первую: '+esc(F1.slice(0,2).map(scFTxt).join(', '))+'</p>':'')+i.W.map(w=>'<p class="scbad'+'">'+SCW[w]+'</p>').join('')+'</div>'}
/* ================= дела и напоминания ================= */
const TK_PRE=[{name:'Позвонить на охрану',time:'09:00',rep:'day',cond:'noguard'},{name:'Утренний обход',time:'09:30',rep:'day',cond:''},{name:'Посчитать кассу',time:'18:40',rep:'day',cond:''}];
const TKR={day:'Каждый день',week:'По дням недели',month:'По числам месяца',once:'Один раз'},TKC={'':'Всегда',noguard:'Только когда охранника нет в графике',guard:'Только когда охранник есть в графике'};
// охрана в этот день: true/false, а если графика на месяц нет, то null
function tkGuard(ds){const ym=ds.slice(0,7),doc=scDoc(ym);if(!doc.c||!Object.values(doc.c).some(r=>r&&Object.values(r).some(v=>SH[v])))return null;if(scOn(doc,'x',+ds.slice(8)))return null;return scOn(doc,'g',+ds.slice(8))}
function tkDue(t,ds){if(!t||t.on===false||!t.name)return false;const ym=ds.slice(0,7),d=+ds.slice(8);
 if(t.cond){const g=tkGuard(ds);if(g==null||(t.cond==='guard')!==g)return false}
 if(t.rep==='week')return(t.wd||[]).indexOf(scWd(ym,d))>=0;
 if(t.rep==='month'){const l=dim(ym);return(t.md||[]).some(x=>Math.min(+x,l)===d)}
 if(t.rep==='once')return !!t.date&&t.date<=ds&&(!t.fin||t.fin===ds);
 return true}
const tkDay=ds=>(D().tasks||[]).filter(t=>tkDue(t,ds)).sort((a,b)=>String(a.time||'').localeCompare(String(b.time||''))||String(a.name).localeCompare(String(b.name)));
const tkIsDone=(t,ds)=>((D().tdone||{})[ds]||{})[t.id];
function tkSave(t){if(live()){const b=clone(t);delete b.id;qWrite('tasks/'+t.id,()=>S.db.doc('tasks/'+t.id).set(b))}}
function tkMark(id,ds,by,on){const dd=D(),t=(dd.tasks||[]).find(x=>x.id===id);if(!t)return;dd.tdone=dd.tdone||{};const had=dd.tdone[ds],doc=dd.tdone[ds]=clone(had||{});
 if(on)doc[id]={t:Date.now(),by:by||''};else doc[id]=0;if(t.rep==='once'){if(on)t.fin=ds;else delete t.fin;tkSave(t)}
 if(live())qWrite('tdone/'+ds,()=>had?S.db.doc('tdone/'+ds).update({[id]:doc[id]}):S.db.doc('tdone/'+ds).set(clone(dd.tdone[ds])))}
function tkWhen(t){const r=t.rep==='week'?(t.wd||[]).slice().sort((a,b)=>(a||7)-(b||7)).map(x=>WD2[x]).join(', '):t.rep==='month'?'числа: '+(t.md||[]).join(', '):t.rep==='once'?(t.date?dLabel(t.date):'дата не выбрана'):'каждый день';return(t.time||'без времени')+', '+r+(t.cond==='noguard'?', если нет охранника':t.cond==='guard'?', если есть охранник':'')}
function tkRow(t,ds){const x=tkIsDone(t,ds);return '<div class="wki'+(x?' done':'')+'"><button class="wkc" data-act="tk" data-k="done" data-id="'+esc(t.id)+'" aria-pressed="'+!!x+'" aria-label="Сделано: '+esc(t.name)+'">'+(x?'✓':'')+'</button><div class="wkt"><b>'+esc(t.time||'')+'</b> '+esc(t.name)+(t.rep==='once'&&t.date<ds&&!x?' <small class="wkage">с '+dLabel(t.date)+'</small>':'')+(t.note?'<small class="muted" style="display:block">'+esc(t.note)+'</small>':'')+(x&&x.by?'<small class="muted" style="display:block">отметил '+esc(x.by)+'</small>':'')+'</div>'+(t.phone&&!x?'<a class="btn ghost tkph" href="tel:'+esc(String(t.phone).replace(/[^\d+]/g,''))+'">Позвонить</a>':'')+'</div>'}
function tkHome(){const ds=dstr(new Date()),l=tkDay(ds);if(!l.length)return '';const left=l.filter(t=>!tkIsDone(t,ds)).length;return '<div class="card"><div class="schm"><h3>Дела на сегодня'+(left?' · '+left:'')+'</h3><button class="btn ghost" data-act="goset" data-v="tasks">Настроить</button></div>'+l.map(t=>tkRow(t,ds)).join('')+'</div>'}
function tkForm(){const t=S.ui.tkE,F1=(l,b)=>'<label class="tkf"><span>'+l+'</span>'+b+'</label>',ch=(k,v,l,on)=>'<button class="chip'+(on?' on':'')+'" data-act="tk" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+!!on+'">'+l+'</button>';
 return '<div class="card"><h3>'+(t.id?'Изменить дело':'Новое дело')+'</h3>'+F1('Что сделать','<input data-tk="name" maxlength="80" value="'+esc(t.name||'')+'" placeholder="Например: посчитать кассу">')+F1('Во сколько напомнить','<input type="time" data-tk="time" value="'+esc(t.time||'')+'">')+
  '<div class="tkf"><span>Как часто</span><div class="chips">'+Object.keys(TKR).map(k=>ch('rep',k,TKR[k],t.rep===k)).join('')+'</div></div>'+
  (t.rep==='week'?'<div class="tkf"><span>Дни недели</span><div class="chips">'+[1,2,3,4,5,6,0].map(d=>ch('wd',d,WD2[d],(t.wd||[]).indexOf(d)>=0)).join('')+'</div></div>':'')+
  (t.rep==='month'?F1('Числа через запятую','<input data-tk="md" inputmode="text" value="'+esc((t.md||[]).join(', '))+'" placeholder="1, 15">'):'')+
  (t.rep==='once'?F1('Дата','<input type="date" data-tk="date" value="'+esc(t.date||'')+'">'):'')+
  '<div class="tkf"><span>Связь с охраной в графике</span><div class="chips">'+Object.keys(TKC).map(k=>ch('cond',k,TKC[k],(t.cond||'')===k)).join('')+'</div></div>'+
  F1('Телефон, если нужно позвонить','<input data-tk="phone" type="tel" maxlength="20" value="'+esc(t.phone||'')+'" placeholder="Необязательно">')+F1('Заметка','<input data-tk="note" maxlength="200" value="'+esc(t.note||'')+'" placeholder="Необязательно">')+
  '<div class="row-gap" style="margin-top:12px"><button class="btn" data-act="tk" data-k="save">Сохранить</button><button class="btn ghost" data-act="tk" data-k="no">Отмена</button>'+(t.id?'<button class="btn ghost" data-act="tk" data-k="del">Удалить</button>':'')+'</div></div>'}
function secTasks(){if(S.ui.tkE)return tkForm();const l=(D().tasks||[]).slice().sort((a,b)=>String(a.time||'').localeCompare(String(b.time||''))),ds=dstr(new Date()),td=tkDay(ds),pre=TK_PRE.map((p,i)=>[p,i]).filter(x=>!l.some(t=>normName(t.name)===normName(x[0].name)));
 return (td.length?'<div class="card"><h3>На сегодня</h3>'+td.map(t=>tkRow(t,ds)).join('')+'</div>':'')+'<div class="card"><h3>Обязательные дела</h3><p class="muted" style="margin:0 0 10px">Они появляются на «Главной», а бот в Telegram напоминает о них в нужное время.</p>'+
  (l.length?l.map(t=>'<div class="srow"><button class="wkt grow" data-act="tk" data-k="edit" data-id="'+esc(t.id)+'"><b>'+esc(t.name)+'</b><small class="muted" style="display:block">'+esc(tkWhen(t))+'</small></button><button class="chip'+(t.on===false?'':' on')+'" data-act="tk" data-k="on" data-id="'+esc(t.id)+'" aria-pressed="'+(t.on!==false)+'">'+(t.on===false?'Выкл':'Вкл')+'</button></div>').join(''):'<p class="muted">Дел пока нет.</p>')+
  '<div class="row-gap" style="margin-top:12px"><button class="btn" data-act="tk" data-k="new">Добавить дело</button></div>'+(pre.length?'<p class="muted" style="margin:14px 0 6px">Готовые:</p><div class="chips">'+pre.map(x=>'<button class="chip" data-act="tk" data-k="pre" data-v="'+x[1]+'">+ '+esc(x[0].name)+'</button>').join('')+'</div>':'')+'</div>'}
function tkAct(d){const dd=D();dd.tasks=dd.tasks||[];const k=d.k,E=S.ui.tkE,ds=dstr(new Date()),R=()=>{S._keep=true;render()};
 if(k==='done'){const t=dd.tasks.find(x=>x.id===d.id);if(t)tkMark(t.id,ds,wkWho(),!tkIsDone(t,ds));return R()}
 if(k==='new'){S.ui.tkE={name:'',time:'09:00',rep:'day',cond:'',on:true};return R()}
 if(k==='edit'){S.ui.tkE=clone(dd.tasks.find(x=>x.id===d.id));return R()}
 if(k==='pre'){const t=Object.assign({id:nid('t'),on:true},clone(TK_PRE[+d.v]));dd.tasks.push(t);tkSave(t);toast('Добавлено');return R()}
 if(k==='on'){const t=dd.tasks.find(x=>x.id===d.id);t.on=t.on===false;tkSave(t);return R()}
 if(!E)return;if(k==='no'){S.ui.tkE=null;return R()}
 if(k==='rep'||k==='cond'){E[k]=d.v||'';return R()}
 if(k==='wd'){const v=+d.v,a=E.wd=E.wd||[],i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);return R()}
 if(k==='del'){dd.tasks=dd.tasks.filter(x=>x.id!==E.id);if(!S.demo)S.tasks=dd.tasks;const id=E.id;if(live())qWrite('tasks/'+id,()=>S.db.doc('tasks/'+id).delete());S.ui.tkE=null;toast('Удалено');return R()}
 if(k==='save'){E.name=String(E.name||'').trim();if(!E.name){toast('Напиши, что сделать');return}if(!E.time){toast('Выбери время');return}if(E.rep==='week'&&!(E.wd||[]).length){toast('Выбери дни недели');return}if(E.rep==='month'&&!(E.md||[]).length){toast('Впиши числа месяца');return}if(E.rep==='once'&&!E.date){toast('Выбери дату');return}
  if(E.rep==='once'&&E.fin&&E.date>E.fin)delete E.fin;if(!E.id){E.id=nid('t');dd.tasks.push(E)}else dd.tasks=dd.tasks.map(x=>x.id===E.id?E:x);if(!S.demo)S.tasks=dd.tasks;tkSave(E);S.ui.tkE=null;toast('Сохранено');return R()}}
document.addEventListener('input',e=>{const t=e.target,k=t&&t.dataset&&t.dataset.tk;if(!k||!S.ui.tkE)return;S.ui.tkE[k]=k==='md'?[...new Set(String(t.value).split(/[^\d]+/).map(Number).filter(x=>x>=1&&x<=31))]:t.value});
/* --- фото к замечанию --- */
async function npAdd(id,f){const n=(D().notes||[]).find(x=>x.id===id);if(!n)return;const u=URL.createObjectURL(f);try{const im=await cpImg(u);if(!im)throw 0;const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);let q=.75,s=c.toDataURL('image/jpeg',q);while(s.length>7e5&&q>.3){q-=.15;s=c.toDataURL('image/jpeg',q)}
  S.nph=S.nph||{};S.nph[id]=s;n.ph=Date.now();if(live())qWrite('nphoto/'+id,()=>S.db.doc('nphoto/'+id).set({img:s,t:n.ph}));saveNote(n);S._keep=true;render();toast('Фото добавлено')}catch(e){toast('Не получилось открыть фото')}finally{URL.revokeObjectURL(u)}}
function npShow(id){const n=(D().notes||[]).find(x=>x.id===id);if(!n)return;const open=src=>{const el=document.createElement('div');el.className='cpov';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Фото к замечанию');el.innerHTML='<div class="cpbox"><div class="cphd"><b>'+esc((wkNm(n)?wkNm(n)+': ':'')+n.text)+'</b><button class="ib" data-v="x" aria-label="Закрыть">×</button></div><div class="cpim" style="min-height:0"><img alt="Фото к замечанию"></div><button class="btn ghost" data-v="d">Удалить фото</button></div>';el.querySelector('img').src=src;
  el.addEventListener('click',e=>{const v=(e.target.closest('[data-v]')||{dataset:{}}).dataset.v;if(e.target===el||v==='x')el.remove();else if(v==='d'){el.remove();npDel(id);delete n.ph;saveNote(n);S._keep=true;render()}});document.body.appendChild(el)};
 if(S.nph&&S.nph[id])return open(S.nph[id]);if(!live())return;let un=null,ok=false;un=S.db.doc('nphoto/'+id).onSnapshot(s=>{if(ok)return;ok=true;setTimeout(()=>{if(un)un()},0);if(!s.exists){toast('Фото не найдено');return}S.nph=S.nph||{};S.nph[id]=s.data().img;if(/^data:image\/jpeg;base64,/.test(S.nph[id]))open(S.nph[id])},()=>toast('Не удалось загрузить фото'))}
function npDel(id){if(S.nph)delete S.nph[id];if(live())qWrite('nphoto/'+id,()=>S.db.doc('nphoto/'+id).delete())}
const npBtn=n=>n.ph?'<button class="ib" data-act="nphShow" data-id="'+esc(n.id)+'" aria-label="Посмотреть фото">'+svgI('photo')+'</button>':'<label class="ib npadd" aria-label="Добавить фото" tabindex="0">'+svgI('photo')+'<input type="file" accept="image/*" hidden data-ch="nPhoto" data-id="'+esc(n.id)+'"></label>';
/* --- доступ к боту --- */
function secBot(){const l=(S.demo?[]:S.botu||[]),me=l.find(u=>u.id==='_bot'),us=l.filter(u=>u.id!=='_bot'),wait=us.filter(u=>!u.ok),ok=us.filter(u=>u.ok),ps=scPeople().filter(p=>!p.off),nm=u=>esc(u.name||'Без имени')+(u.un?' <span class="muted">@'+esc(u.un)+'</span>':'');
 return '<div class="card"><h3>Помощник 2043</h3>'+(me&&me.un?'<p style="margin:0 0 10px">Бот подключён. Открой его в Telegram и нажми «Старт», потом подтверди себя здесь.</p><a class="btn" style="display:inline-flex" href="https://t.me/'+esc(me.un)+'" target="_blank" rel="noopener">Открыть @'+esc(me.un)+'</a>':'<p class="muted" style="margin:0">Бот ещё не запущен. Сделай шаги из инструкции, и здесь появится ссылка на него.</p>')+'</div>'+
  (wait.length?'<div class="card"><h3>Просят доступ</h3><p class="muted" style="margin:0 0 8px">Подтверждай только себя и Антона: бот показывает все показатели и график.</p>'+wait.map(u=>'<div class="srow"><span class="grow">'+nm(u)+'</span><button class="btn" data-act="botu" data-k="ok" data-id="'+esc(u.id)+'">Подтвердить</button><button class="btn ghost" data-act="botu" data-k="no" data-id="'+esc(u.id)+'">Отклонить</button></div>').join('')+'</div>':'')+
  (ok.length?'<div class="card"><h3>Есть доступ</h3><p class="muted" style="margin:0 0 8px">Выбери человека из графика, чтобы бот молчал в его выходной и вне смены.</p>'+ok.map(u=>'<div class="srow" style="flex-wrap:wrap"><span class="grow">'+nm(u)+'</span><select data-ch="botPid" data-id="'+esc(u.id)+'" aria-label="Кто это в графике"><option value="">Кто это в графике?</option>'+ps.map(p=>'<option value="'+esc(p.id)+'"'+(p.id===u.pid?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select><button class="btn ghost" data-act="botu" data-k="no" data-id="'+esc(u.id)+'">Убрать</button></div>').join('')+'</div>':'')}
function botuAct(d){const u=(S.botu||[]).find(x=>x.id===d.id);if(!u||!live())return;if(d.k==='ok'){u.ok=true;const w=normName(u.name),p=scPeople().filter(q=>!q.off&&String(q.name).split(/\s+/).some(z=>{const n=normName(z);return n.length>3&&w.indexOf(n.slice(0,4))>=0}));if(p.length===1&&!u.pid)u.pid=p[0].id;qWrite('botusers/'+u.id,()=>S.db.doc('botusers/'+u.id).update({ok:true,pid:u.pid||''}));toast('Доступ открыт')}
 else{S.botu=S.botu.filter(x=>x!==u);qWrite('botusers/'+u.id,()=>S.db.doc('botusers/'+u.id).delete());toast('Убрано')}S._keep=true;render()}
/* ================= contest ================= */
const cDefault=()=>{const ks=getKpis(),has=id=>ks.some(k=>k.id===id),o=[];if(cMembers('g:nkp').length)o.push({id:'c1',name:'Лучший по НКП',kpi:'g:nkp',n:1});if(cMembers('g:mnp').length)o.push({id:'c2',name:'Лучший по МНП',kpi:'g:mnp',n:1});if(has('servpct'))o.push({id:'c3',name:'Лучший по сервисам',kpi:'servpct',n:1});return o};
const cfgNow=()=>S.demo?S.demoData.cfg:S.cfg;
const cGet=ym=>{const C=(cfgNow().contests)||{};return C[ym]?{cats:C[ym].cats||[],win:C[ym].win||null,at:C[ym].at||''}:{cats:cDefault(),win:null,at:''}};
function cSave(ym,o){const C=Object.assign({},cfgNow().contests||{});C[ym]={cats:o.cats,win:o.win||null,at:o.at||''};saveCfg({contests:C})}
const cG={'g:nkp':{n:'НКП, все операторы',re:/нкп|nkp/i},'g:mnp':{n:'МНП, все операторы',re:/мнп|mnp/i}};
const cGid=id=>id==='nkp'?'g:nkp':id==='mnp'?'g:mnp':id;
function cMembers(gid){const g=cG[gid];return getKpis().filter(x=>x.kind==='sum'&&(g.re.test(x.name)||g.re.test(x.id)))}
function cRows(cat,ym){const gid=cGid(cat.kpi);let k,mem=null;if(cG[gid]){mem=cMembers(gid);if(!mem.length)return null;k={id:gid,name:mem.length>1?cG[gid].n+' ('+mem.map(m=>m.name).join(' + ')+')':mem[0].name,kind:'sum'}}else k=getKpis().find(x=>x.id===cat.kpi);if(!k)return null;const to=ym+'-'+pad(dim(ym));
 const rows=getEmps().map(e=>({e,v:mem?mem.reduce((t,m)=>t+factOf(m,e.id,ym+'-01',to).f,0):factOf(k,e.id,ym+'-01',to).f}));rows.sort((a,b)=>b.v-a.v||String(a.e.name).localeCompare(String(b.e.name)));
 let pl=0;rows.forEach((r,i)=>{if(i===0||Math.round(r.v*100)!==Math.round(rows[i-1].v*100))pl=i+1;r.place=pl});return{k,rows}}
function cCard(cat,ym){const o=cRows(cat,ym);if(!o)return '<div class="card"><h3>'+esc(cat.name)+'</h3><p class="muted">Показатель удалён. Выбери другой в настройках конкурса.</p></div>';
 const {k,rows}=o,lead=rows.length?rows[0].v:0,n=Math.max(1,+cat.n||1),any=rows.some(r=>r.v>0);
 const tie=any&&rows.length>n&&rows[n-1].place===rows[n].place&&Math.round(rows[n-1].v*100)===Math.round(rows[n].v*100);
 return '<div class="card cc"><h3>'+esc(cat.name)+'</h3><p class="muted" style="margin:0 0 8px;font-size:13px">'+esc(k.name)+' · победителей: '+n+(k.cum?' · значение на последнюю загрузку':'')+'</p>'+
  rows.map((r,i)=>{const w=any&&i<n&&r.v>0;return '<div class="crow'+(w?' win':'')+'"><span class="cpl">'+r.place+'</span>'+avatar(r.e,36)+'<span class="cmid"><b>'+esc(r.e.name)+'</b><span class="bar" style="--c:var(--'+(w?'good':'muted')+')"><i style="width:'+(lead>0?Math.max(0,r.v/lead*100).toFixed(1):0)+'%"></i></span></span><span class="cv">'+fmtK(k,r.v)+(r.place>1&&lead>r.v?'<small>−'+fmtK(k,lead-r.v)+'</small>':'')+'</span></div>'}).join('')+
  (tie?'<p class="muted" style="margin:8px 0 0;font-size:13px">Ничья на границе призовых мест. Реши по своему правилу, например по МНП или по числу чеков.</p>':'')+(any?'':'<p class="muted" style="margin:8px 0 0">Пока нет данных за этот месяц.</p>')+'</div>'}
function viewContest(){const ym=S.ui.ym,C=cGet(ym),edit=!!S.ui.cEdit,ks=getKpis();
 let h='<div class="card pbar"><h3>Конкурс</h3><div class="row-gap"><button class="btn'+(edit?'':' ghost')+'" data-act="cEdit">'+(edit?'Готово':'Настроить')+'</button><button class="btn ghost" data-act="pdfContest"'+(S.dl?'':' disabled')+'>PDF</button></div></div>'+monthNav();
 if(C.cats.length)h+='<button class="btn cpbtn" data-act="cPic">'+svgI('contest')+'Картинка с поздравлением</button>';
 if(C.win){h+='<div class="card cwin"><h3>Итоги зафиксированы'+(C.at?' · '+esc(dLabel(C.at)):'')+'</h3>'+C.cats.map(cat=>{const w=C.win[cat.id]||[];return '<div class="cwl"><b>'+esc(cat.name)+'</b><span>'+(w.length?w.map(x=>esc(x.name)+' <small>'+esc(x.v)+'</small>').join(', '):'нет победителя')+'</span></div>'}).join('')+'<div class="row-gap" style="margin-top:10px"><button class="btn ghost" data-act="cUnlock">Снять фиксацию</button></div></div>'}
 if(edit){h+='<div class="card"><h3>Номинации</h3>'+C.cats.map((c,i)=>'<div class="crow2"><input class="grow" value="'+esc(c.name)+'" data-ch="cName" data-i="'+i+'" aria-label="Название номинации"><select data-ch="cKpi" data-i="'+i+'" aria-label="Показатель">'+Object.keys(cG).map(g=>'<option value="'+g+'"'+(g===cGid(c.kpi)?' selected':'')+'>'+cG[g].n+'</option>').join('')+ks.filter(k=>k.id!=='nkp'&&k.id!=='mnp').map(k=>'<option value="'+esc(k.id)+'"'+(k.id===c.kpi?' selected':'')+'>'+esc(k.name)+'</option>').join('')+'</select><select data-ch="cN" data-i="'+i+'" aria-label="Сколько победителей">'+[1,2,3].map(n=>'<option value="'+n+'"'+((+c.n||1)===n?' selected':'')+'>'+n+' поб.</option>').join('')+'</select><button class="ib" data-act="cDel" data-i="'+i+'" aria-label="Удалить номинацию">×</button></div>').join('')+'<div class="row-gap" style="margin-top:10px"><button class="btn ghost" data-act="cAdd">+ Номинация</button></div></div>'}
 if(!C.cats.length)return h+'<div class="card"><p class="muted">Номинаций нет. Нажми «Настроить» и добавь первую.</p></div>';
 h+=C.cats.map(c=>cCard(c,ym)).join('');
 if(!C.win)h+='<div class="card"><p class="muted" style="margin:0 0 8px">Когда конкурс закончится, зафиксируй итоги. Они запомнятся даже если цифры потом изменятся.</p><button class="btn" data-act="cLock">Зафиксировать победителей</button></div>';
 return h}
function cLock(){const ym=S.ui.ym,C=cGet(ym),win={};C.cats.forEach(cat=>{const o=cRows(cat,ym);if(!o)return;const n=Math.max(1,+cat.n||1);win[cat.id]=o.rows.slice(0,n).filter(r=>r.v>0).map(r=>({e:r.e.id,name:r.e.name,v:fmtK(o.k,r.v)}))});cSave(ym,{cats:C.cats,win,at:dstr(new Date())});render();toast('Итоги зафиксированы')}
/* --- картинка-поздравление --- */
const CP_ST=[
 {n:'Праздник',bg:['#d3122f','#8c0a22'],ray:'rgba(255,255,255,.055)',tx:'#ffffff',sub:'#ffd9c2',gold:'#ffd166',card:'#ffffff',ctx:'#1d1115',cs:'#8a5a62',val:'#c3102c',conf:['#ffd166','#ffffff','#ff8fa0','#ffb347']},
 {n:'Ночь',bg:['#17204a','#0a0e24'],ray:'rgba(255,209,102,.05)',tx:'#ffffff',sub:'#b9c4f2',gold:'#ffcf5c',card:'#232d5e',ctx:'#ffffff',cs:'#aab6ea',val:'#ffcf5c',conf:['#ffcf5c','#7fa2ff','#ff7eb0','#ffffff']},
 {n:'Зима',bg:['#dff1ff','#a9d4f5'],ray:'rgba(255,255,255,.35)',tx:'#0f2f52',sub:'#2f5f8c',gold:'#e0a21a',card:'#ffffff',ctx:'#0f2f52',cs:'#557a9c',val:'#c3102c',conf:['#ffffff','#ffffff','#ffffff','#ffffff'],snow:1}];
function cpItems(ym){const C=cGet(ym),out=[];let tie=false;
 C.cats.forEach(cat=>{const n=Math.max(1,+cat.n||1);let ws=[];
  if(C.win)ws=(C.win[cat.id]||[]).map(w=>({e:w.e,name:w.name,v:w.v}));
  else{const o=cRows(cat,ym);if(o){const r=o.rows;ws=r.slice(0,n).filter(x=>x.v>0).map(x=>({e:x.e.id,name:x.e.name,v:fmtK(o.k,x.v)}));if(r.length>n&&r[n-1].v>0&&r[n-1].place===r[n].place)tie=true}}
  ws.forEach((w,i)=>out.push({nom:cat.name+(ws.length>1?' · '+(i+1)+' место':''),name:w.name,v:w.v,e:getEmps().find(x=>x.id===w.e)||{id:w.e,name:w.name}}))});
 return{items:out,tie,locked:!!C.win}}
const cpImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
function cpFit(g,t,w,s,mn){while(s>mn){g.font=F(700,s);if(g.measureText(t).width<=w)break;s-=2}g.font=F(700,s);return fit(g,t,w)}
function cpRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function cpCup(g,cx,cy,s,col,dark){g.save();g.translate(cx,cy);g.scale(s/100,s/100);g.lineCap='round';g.lineJoin='round';
 g.strokeStyle=col;g.lineWidth=9;[-1,1].forEach(d=>{g.beginPath();g.moveTo(d*30,-38);g.bezierCurveTo(d*66,-42,d*62,4,d*22,8);g.stroke()});
 g.fillStyle=col;g.beginPath();g.moveTo(-36,-52);g.lineTo(36,-52);g.bezierCurveTo(36,-6,24,14,0,18);g.bezierCurveTo(-24,14,-36,-6,-36,-52);g.fill();
 g.fillRect(-6,14,12,20);cpRR(g,-26,32,52,14,5);g.fill();
 g.fillStyle=dark;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?7:16;g.lineTo(Math.cos(a)*r,-22+Math.sin(a)*r)}g.closePath();g.fill();g.restore()}
async function cpDraw(ym,si,msg){await fontsReady();const st=CP_ST[si],{items}=cpItems(ym),W=1080,n=items.length,big=n<=3,ch=big?210:156,gap=big?26:20,top=560;
 const body=n*ch+(n-1)*gap,H=Math.max(1350,top+body+190),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,st.bg[0]);bg.addColorStop(1,st.bg[1]);g.fillStyle=bg;g.fillRect(0,0,W,H);
 g.fillStyle=st.ray;for(let i=0;i<24;i+=2){const a=i*Math.PI/12,b=a+Math.PI/12;g.beginPath();g.moveTo(W/2,190);g.lineTo(W/2+Math.cos(a)*2400,190+Math.sin(a)*2400);g.lineTo(W/2+Math.cos(b)*2400,190+Math.sin(b)*2400);g.fill()}
 let sd=7+si;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let i=0;i<150;i++){const x=rnd()*W,y=rnd()*H,s=8+rnd()*13,a=rnd()*6.28,k=rnd(),cl=st.conf[Math.floor(rnd()*4)],inTx=(y>265&&y<540&&x>90&&x<W-90)||(y>H-150&&y<H-55&&x>60&&x<W-60);if(inTx)continue;
  g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=st.snow?.9:.95;g.fillStyle=cl;g.strokeStyle=cl;
  if(st.snow){if(k<.3){g.lineWidth=3;g.lineCap='round';for(let q=0;q<3;q++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(-s,0);g.lineTo(s,0);g.moveTo(s*.55,-s*.3);g.lineTo(s*.75,0);g.lineTo(s*.55,s*.3);g.moveTo(-s*.55,-s*.3);g.lineTo(-s*.75,0);g.lineTo(-s*.55,s*.3);g.stroke()}}else{g.beginPath();g.arc(0,0,s*.35,0,7);g.fill()}}
  else if(k<.55)g.fillRect(-s,-s*.35,s*2,s*.7);else if(k<.8){g.beginPath();g.arc(0,0,s*.5,0,7);g.fill()}else{g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(-s*1.4,0);g.bezierCurveTo(-s*.5,-s*1.3,s*.5,s*1.3,s*1.4,0);g.stroke()}
  g.restore()}
 g.textBaseline='alphabetic';g.textAlign='center';cpCup(g,W/2,178,170,st.gold,st.bg[0]);
 g.fillStyle=st.tx;g.font=F(700,94);g.fillText('Поздравляем',W/2,370);g.fillText('победителей!',W/2,464);
 g.fillStyle=st.sub;g.font=F(600,34);g.fillText(fit(g,storeName()+' · конкурс за '+mLabel(ym).toLowerCase(),W-140),W/2,520);
 const y0=top+Math.max(0,(H-190-top-body)/2);
 for(let i=0;i<n;i++){const it=items[i],y=y0+i*(ch+gap),x=70,w=W-140,r=(ch-52)/2,ax=x+34+r,ay=y+ch/2,col=empColor(it.e.id);
  g.save();g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=30;g.shadowOffsetY=10;g.fillStyle=st.card;cpRR(g,x,y,w,ch,36);g.fill();g.restore();
  g.fillStyle=col;g.beginPath();g.arc(ax,ay,r,0,7);g.fill();
  const im=it.e.avatar&&/^data:image\//.test(it.e.avatar)?await cpImg(it.e.avatar):null;
  if(im){g.save();g.beginPath();g.arc(ax,ay,r-7,0,7);g.clip();const k=Math.max(2*r/im.width,2*r/im.height);g.drawImage(im,ax-im.width*k/2,ay-im.height*k/2,im.width*k,im.height*k);g.restore()}
  else{g.fillStyle='#fff';g.font=F(700,Math.round(r*.95));g.textAlign='center';g.textBaseline='middle';g.fillText(String(it.name||'?').trim().split(/\s+/).map(q=>q.charAt(0)).join('').slice(0,2).toUpperCase(),ax,ay+r*.06);g.textBaseline='alphabetic'}
  g.textAlign='right';g.fillStyle=st.val;g.font=F(700,big?68:54);const vw=g.measureText(it.v).width;g.fillText(it.v,x+w-40,ay+(big?24:19));
  const tx=ax+r+32,tw=x+w-40-vw-28-tx;g.textAlign='left';g.fillStyle=st.cs;g.font=F(600,big?31:27);g.fillText(fit(g,it.nom,tw),tx,ay-(big?28:20));
  g.fillStyle=st.ctx;g.fillText(cpFit(g,it.name,tw,big?66:52,30),tx,ay+(big?42:34))}
 g.textAlign='center';g.fillStyle=st.tx;const m=cpFit(g,msg,W-160,42,26);g.fillText(m,W/2,H-84);
 return c}
let CP=null;
function cpClose(){if(!CP)return;CP.el.remove();if(CP.url)URL.revokeObjectURL(CP.url);CP=null}
async function cpUpdate(){const me=CP;if(!me)return;const q=++me.q,c=await cpDraw(me.ym,me.st,me.msg.trim()||' ');
 c.toBlob(b=>{if(CP!==me||q!==me.q)return;if(!b){toast('Не удалось собрать картинку');return}me.blob=b;if(me.url)URL.revokeObjectURL(me.url);me.url=URL.createObjectURL(b);me.el.querySelector('img').src=me.url;me.el.querySelectorAll('.cpgo').forEach(x=>x.disabled=false)},'image/png')}
function cpOpen(){const ym=S.ui.ym,o=cpItems(ym);if(!o.items.length){toast('Пока нет победителей за этот месяц');return}
 cpClose();const el=document.createElement('div');el.className='cpov';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Картинка с поздравлением');
 CP={el,ym,st:ym.slice(5)==='12'||ym.slice(5)==='01'?2:0,msg:'Спасибо за работу, так держать!',q:0};
 let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[new File(['x'],'x.png',{type:'image/png'})]}))}catch(e){}
 const warn=o.tie?'Есть ничья на призовом месте. Проверь, кто победил, прежде чем отправлять.':(o.locked?'':'Итоги ещё не зафиксированы: картинка по цифрам на сейчас.');
 el.innerHTML='<div class="cpbox"><div class="cphd"><b>Поздравление</b><button class="ib" data-cp="x" aria-label="Закрыть">×</button></div>'+(warn?'<p class="cpwarn">'+warn+'</p>':'')+'<div class="cpim"><img alt="Картинка с победителями конкурса"></div><div class="chips">'+CP_ST.map((s,i)=>'<button class="chip'+(i===CP.st?' on':'')+'" data-cp="s'+i+'">'+s.n+'</button>').join('')+'</div><input maxlength="60" autocomplete="off" aria-label="Подпись внизу картинки" placeholder="Подпись внизу" value="'+esc(CP.msg)+'"><div class="row-gap">'+(can?'<button class="btn cpgo" data-cp="share" disabled>Отправить</button>':'')+'<button class="btn cpgo'+(can?' ghost':'')+'" data-cp="dl" disabled>'+(TGA?'В чат с ботом':'Скачать')+'</button></div></div>';
 let tm;el.addEventListener('input',e=>{CP.msg=e.target.value;clearTimeout(tm);tm=setTimeout(cpUpdate,250)});
 el.addEventListener('click',async e=>{if(e.target===el){cpClose();return}const b=e.target.closest('[data-cp]');if(!b||!CP)return;const a=b.dataset.cp,fn='Победители конкурса '+CP.ym+'.png';
  if(a==='x')cpClose();
  else if(a[0]==='s'&&a.length===2){CP.st=+a[1];el.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b));cpUpdate()}
  else if(a==='dl'&&CP.blob){try{await S.dl.save({filename:fn,data:CP.blob});toast('Картинка сохранена')}catch(_){toast('Не удалось сохранить файл')}}
  else if(a==='share'&&CP.blob){try{await navigator.share({files:[new File([CP.blob],fn,{type:'image/png'})]})}catch(x){if(!x||x.name!=='AbortError')toast('Не получилось отправить. Нажми «Скачать».')}}});
 document.body.appendChild(el);cpUpdate()}
document.addEventListener('keydown',e=>{if(CP&&e.key==='Escape'){e.stopPropagation();cpClose()}},true);
async function pdfContest(){await fontsReady();const ym=S.ui.ym,C=cGet(ym);
 const c=pdfFrame('Конкурс','Конкурс за '+mLabel(ym).toLowerCase()+(C.at?', итоги от '+dLabel(C.at):''),(g,W,H)=>{let y=360;
  C.cats.forEach(cat=>{const o=cRows(cat,ym);if(!o)return;const n=Math.max(1,+cat.n||1),lead=o.rows.length?o.rows[0].v:0;
   g.fillStyle='#14181f';g.font=F(700,32);g.textAlign='left';g.fillText(cat.name+' · '+o.k.name,70,y);
   y=drawTable(g,70,y+24,[{t:'Место',w:170},{t:'Сотрудник',w:620},{t:o.k.name,w:290,al:'r'}],o.rows.map((r,i)=>{const w=i<n&&r.v>0&&lead>0;const col=w?'#157a3e':undefined;return[{t:String(r.place),b:w,c:col},{t:r.e.name,b:w,c:col},{t:fmtK(o.k,r.v),b:w,c:col}]}))+60});
  g.textAlign='left';g.fillStyle='#6b7480';g.font=F(500,22);g.fillText('Зелёным отмечены призовые места.',70,Math.min(y,H-60))});
 savePdf(c,'Конкурс '+ym+'.pdf')}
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
startAuth();tgStart();
if('serviceWorker' in navigator){navigator.serviceWorker.getRegistrations().then(r=>r.forEach(x=>x.unregister())).catch(()=>{});if(window.caches)caches.keys().then(k=>k.forEach(n=>caches.delete(n))).catch(()=>{})}
})();
