// Доступ к базе приложения. Бот входит под своим аккаунтом, пароль получается из токена бота и нигде не хранится.
const CFG={key:'AIzaSyAiZoHIOZ9cuhiMOiviHAhdpdvr9MptHuM',project:'allo-kpi'};
const E=k=>process.env[k]||'';
const AUTH=()=>(E('TEST_AUTH')||'https://identitytoolkit.googleapis.com')+'/v1/accounts:',BASE=()=>(E('TEST_FS')||'https://firestore.googleapis.com')+'/v1/projects/'+CFG.project+'/databases/(default)/documents';
let tok=null;
async function hex(s){const b=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));return [...b].map(x=>x.toString(16).padStart(2,'0')).join('')}
export {hex};
async function auth(kind,email,password){const r=await fetch(AUTH()+kind+'?key='+CFG.key,{method:'POST',headers:{'Content-Type':'application/json',Referer:'https://roza54468542-lgtm.github.io/'},body:JSON.stringify({email,password,returnSecureToken:true})});const j=await r.json().catch(()=>({}));return r.ok?j:{err:String(j.error&&j.error.message||'HTTP '+r.status)}}
export async function token(){if(tok&&tok.exp>Date.now())return tok.t;const email=E('FB_EMAIL')||'pomoshnik-'+(await hex('mail:'+E('BOT_TOKEN'))).slice(0,10)+'@allo-kpi.app',pass=E('FB_PASSWORD')||(await hex('allo-kpi:'+E('BOT_TOKEN'))).slice(0,40);
 let j=await auth('signInWithPassword',email,pass);if(j.err&&/NOT_FOUND|INVALID_LOGIN|INVALID_PASSWORD/.test(j.err)&&!E('FB_EMAIL')){const u=await auth('signUp',email,pass);if(u.err)throw new Error('AUTH '+u.err);j=u}
 if(j.err)throw new Error('AUTH '+j.err);tok={t:j.idToken,exp:Date.now()+(+j.expiresIn||3600)*1000-3e5};return tok.t}
const enc=v=>v===null||v===undefined?{nullValue:null}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):typeof v==='string'?{stringValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(enc)}}:{mapValue:{fields:encF(v)}};
const encF=o=>{const f={};for(const k in o)if(o[k]!==undefined)f[k]=enc(o[k]);return f};
const dec=v=>'integerValue' in v?+v.integerValue:'doubleValue' in v?+v.doubleValue:'stringValue' in v?v.stringValue:'booleanValue' in v?v.booleanValue:'mapValue' in v?decF(v.mapValue.fields||{}):'arrayValue' in v?(v.arrayValue.values||[]).map(dec):'timestampValue' in v?v.timestampValue:null;
const decF=f=>{const o={};for(const k in f)o[k]=dec(f[k]);return o};
const idOf=n=>decodeURIComponent(n.split('/').pop());
async function call(method,path,body){for(let i=0;;i++){const r=await fetch(BASE()+path,{method,headers:{Authorization:'Bearer '+await token(),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});if(r.ok)return r.json();const t=await r.text();if(r.status===404&&method==='GET')return null;if(r.status===401&&!i){tok=null;continue}if((r.status>=500||r.status===429)&&i<2){await new Promise(q=>setTimeout(q,400*(i+1)));continue}throw new Error('DB '+r.status+' '+t.slice(0,200))}}
const P=p=>'/'+p.split('/').map(encodeURIComponent).join('/');
export async function get(p){const j=await call('GET',P(p));return j&&j.name?decF(j.fields||{}):null}
export async function list(col){const out={};let pt='';do{const j=await call('GET','/'+col+'?pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''));(j&&j.documents||[]).forEach(d=>{out[idOf(d.name)]=decF(d.fields||{})});pt=j&&j.nextPageToken||''}while(pt);return out}
export async function since(col,field,val){const j=await call('POST',':runQuery',{structuredQuery:{from:[{collectionId:col}],where:{fieldFilter:{field:{fieldPath:field},op:'GREATER_THAN_OR_EQUAL',value:{stringValue:val}}}}});const out={};(j||[]).forEach(x=>{if(x.document)out[idOf(x.document.name)]=decF(x.document.fields||{})});return out}
export const set=(p,o)=>call('PATCH',P(p),{fields:encF(o)});
export const del=p=>call('DELETE',P(p));
const seg=k=>/^[A-Za-z_][A-Za-z_0-9]*$/.test(k)?k:'`'+k.replace(/\\/g,'\\\\').replace(/`/g,'\\`')+'`';
export async function update(p,o,must=true){const paths=[];const walk=(x,pre)=>{for(const k in x){const v=x[k],q=pre?pre+'.'+seg(k):seg(k);if(v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length)walk(v,q);else paths.push(q)}};walk(o,'');if(!paths.length)return;
 return call('PATCH',P(p)+'?'+paths.map(x=>'updateMask.fieldPaths='+encodeURIComponent(x)).join('&')+(must?'&currentDocument.exists=true':''),{fields:encF(o)})}

// Отдельный аккаунт базы для мини-приложения: пароль получается из токена бота, вручную его никто не вводит
export async function mini(uid){const email='tg-'+uid+'-'+(await hex('mini-mail:'+E('BOT_TOKEN')+':'+uid)).slice(0,8)+'@allo-kpi.app',pass=(await hex('mini:'+E('BOT_TOKEN')+':'+uid)).slice(0,40);
 let j=await auth('signInWithPassword',email,pass);if(j.err&&/NOT_FOUND|INVALID_LOGIN|INVALID_PASSWORD/.test(j.err))j=await auth('signUp',email,pass);if(j.err)throw new Error('AUTH '+j.err);return{email,pass}}
