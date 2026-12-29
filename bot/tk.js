// «ТК»: из короткой записи собирает готовый отчёт для чата
const OPS=[['Vodafone',['вф','vf','водафон','vodafone','вода']],['kyivstar',['кс','ks','київстар','киевстар','kyivstar']],['lifecell',['лс','лф','lf','лайф','лайфсел','лайфселл','lifecell','life']]];
const ROWS=[['НКП',['нкп','nkp'],1],['MNP',['мнп','mnp'],1],['MEGOGO',['мегого','megogo','мг']],['SWEET',['свит','світ','світ','sweet','sweettv']],['VUSO',['вусо','vuso']],['ARX',['арх','arx','аркс']],['SUPPORT',['саппорт','сапорт','суппорт','support','підтримка','поддержка']],['СМАРТ ГАРАНТ',['смартгарант','смарт','гарант','сг','smart','смартгарантія','смартгарантия']]];
const near=(a,b)=>{if(a===b)return true;if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++e>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++}}return e+(a.length-i)+(b.length-j)<=1};
const pick=(l,w)=>l.findIndex(x=>x[1].includes(w))>=0?l.findIndex(x=>x[1].includes(w)):l.findIndex(x=>x[1].some(q=>near(q,w)));
export const isTk=s=>/^\s*[тt][кk](?=$|[\s:.,;\-–—])/i.test(s);
export function parseTk(s){const body=s.replace(/^\s*[тt][кk][\s:.,;\-–—]*/i,'').toLowerCase().replace(/(\d)[\s\u00a0](?=\d{3}(?!\d))/g,'$1').replace(/смарт[\s-]+гарант/g,'смартгарант').replace(/sweet[\s.]+tv/g,'sweettv');
 const T=body.match(/\d+(?:[.,]\d+)?|[a-zа-яёіїєґ'’]+/g)||[],V=ROWS.map(()=>0),O=ROWS.map(()=>({})),bad=[];let r=-1,num=null,op=null,seen=0;
 const put=()=>{if(num==null)return;if(r<0)bad.push(String(num));else{V[r]+=num;seen++;if(ROWS[r][2]){const k=op==null?'':OPS[op][0];O[r][k]=(O[r][k]||0)+num}}num=null;op=null};
 for(const w of T){if(/^\d/.test(w)){if(num!=null)put();num=+w.replace(',','.');if(op!=null)put();continue}
  if(/^(грн|гр|шт|uah|и|і|та|на|по)$/.test(w))continue;
  const k=pick(ROWS,w);if(k>=0){put();op=null;r=k;continue}
  const o=pick(OPS,w);if(o>=0&&r>=0&&ROWS[r][2]){op=o;if(num!=null)put();continue}
  put();bad.push(w);r=-1}
 put();const f=n=>String(Math.round(n*100)/100);
 const text='ТТ2043\n'+ROWS.map((x,i)=>x[0]+': '+(x[2]&&V[i]?Object.keys(O[i]).map(k=>f(O[i][k])+(k?' '+k:'')).join(', '):f(V[i]))).join('\n');return{text,bad,seen}}
