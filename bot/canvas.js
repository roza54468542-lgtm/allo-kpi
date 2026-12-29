// Мини-холст: повторяет нужные команды canvas и собирает SVG, а resvg рисует из него PNG.
import {initWasm,Resvg} from './lib/resvg.mjs';
import wasmB from './lib/resvg.wasm';import wB from './fonts/widths.json';import f1 from './fonts/n500.otf';import f2 from './fonts/n600.otf';import f3 from './fonts/n700.otf';import f4 from './fonts/i700.ttf';import f5 from './fonts/a700.ttf';
let W=null,FB=null,ready=null;
export function initCanvas(){W=wB;return Promise.resolve()}
const initWa=()=>ready||(ready=(async()=>{FB=[f1,f2,f3,f4,f5];await initWasm(wasmB)})().catch(e=>{ready=null;throw e}));
const X=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=n=>Math.round(n*100)/100;
function font(f){const it=/italic/.test(f),w=+((f.match(/\b([1-9]00)\b/)||[0,/bold/.test(f)?700:500])[1]),sz=+((f.match(/([\d.]+)px/)||[0,10])[1]),in_=/onest|inter/i.test(f);
 return in_?{k:w>=700?'n700':w>=600?'n600':'n500',fam:'Inter',w:w>=700?700:w>=600?600:500,sz,it:false}:{k:it?'i700':'a700',fam:'Liberation Sans',w:700,sz,it}}
class Ctx{
 constructor(c){this.c=c;this.o=[];this.defs=[];this.st=[];this.s={fillStyle:'#000',strokeStyle:'#000',lineWidth:1,font:'10px Arial',textAlign:'left',textBaseline:'alphabetic',globalAlpha:1,lineCap:'butt',lineJoin:'miter',m:[1,0,0,1,0,0],g:0};this.p='';
  for(const k of ['fillStyle','strokeStyle','lineWidth','font','textAlign','textBaseline','globalAlpha','lineCap','lineJoin'])Object.defineProperty(this,k,{get:()=>this.s[k],set:v=>{this.s[k]=v}})}
 save(){this.st.push({...this.s,m:this.s.m.slice()});this.s={...this.s,m:this.s.m.slice(),g:0}}
 restore(){if(!this.st.length)return;for(let i=0;i<this.s.g;i++)this.o.push('</g>');this.s=this.st.pop()}
 _mul(n){const m=this.s.m;this.s.m=[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]]}
 translate(x,y){this._mul([1,0,0,1,x,y])}scale(x,y){this._mul([x,0,0,y,0,0])}rotate(a){const c=Math.cos(a),s=Math.sin(a);this._mul([c,s,-s,c,0,0])}setTransform(...n){this.s.m=n}
 _t(){const m=this.s.m;return m.join()==='1,0,0,1,0,0'?'':' transform="matrix('+m.map(x=>Math.round(x*1e4)/1e4).join(' ')+')"'}
 _a(){return this.s.globalAlpha<1?' opacity="'+this.s.globalAlpha+'"':''}
 fillRect(x,y,w,h){this.o.push('<rect x="'+N(x)+'" y="'+N(y)+'" width="'+N(w)+'" height="'+N(h)+'" fill="'+X(this.s.fillStyle)+'"'+this._a()+this._t()+'/>')}
 strokeRect(x,y,w,h){this.o.push('<rect x="'+N(x)+'" y="'+N(y)+'" width="'+N(w)+'" height="'+N(h)+'" fill="none" stroke="'+X(this.s.strokeStyle)+'" stroke-width="'+this.s.lineWidth+'"'+this._a()+this._t()+'/>')}
 clearRect(){}
 beginPath(){this.p='';this.cx=null}
 moveTo(x,y){this.p+='M'+N(x)+' '+N(y);this.cx=[x,y]}
 lineTo(x,y){this.p+=(this.cx?'L':'M')+N(x)+' '+N(y);this.cx=[x,y]}
 bezierCurveTo(a,b,c,d,e,f){this.p+='C'+[a,b,c,d,e,f].map(N).join(' ');this.cx=[e,f]}
 quadraticCurveTo(a,b,c,d){this.p+='Q'+[a,b,c,d].map(N).join(' ');this.cx=[c,d]}
 closePath(){this.p+='Z'}
 rect(x,y,w,h){this.p+='M'+N(x)+' '+N(y)+'h'+N(w)+'v'+N(h)+'h'+N(-w)+'Z'}
 arc(x,y,r,a,b,cc){let d=cc?a-b:b-a;const full=d>=Math.PI*2-1e-3;const P=t=>[x+r*Math.cos(t),y+r*Math.sin(t)],s=P(a);this.p+=(this.cx?'L':'M')+N(s[0])+' '+N(s[1]);
  if(full){const m=P(a+Math.PI);this.p+='A'+N(r)+' '+N(r)+' 0 1 1 '+N(m[0])+' '+N(m[1])+'A'+N(r)+' '+N(r)+' 0 1 1 '+N(s[0])+' '+N(s[1]);this.cx=s}
  else{d=((d%(Math.PI*2))+Math.PI*2)%(Math.PI*2);const e=P(b);this.p+='A'+N(r)+' '+N(r)+' 0 '+(d>Math.PI?1:0)+' '+(cc?0:1)+' '+N(e[0])+' '+N(e[1]);this.cx=e}}
 arcTo(x1,y1,x2,y2,r){const [x0,y0]=this.cx||[x1,y1],a=Math.hypot(x0-x1,y0-y1)||1,b=Math.hypot(x2-x1,y2-y1)||1,ux=(x0-x1)/a,uy=(y0-y1)/a,vx=(x2-x1)/b,vy=(y2-y1)/b,ang=Math.acos(Math.max(-1,Math.min(1,ux*vx+uy*vy)));if(ang<1e-3||Math.PI-ang<1e-3)return this.lineTo(x1,y1);const t=r/Math.tan(ang/2);this.lineTo(x1+ux*t,y1+uy*t);const e=[x1+vx*t,y1+vy*t];this.p+='A'+N(r)+' '+N(r)+' 0 0 '+((ux*vy-uy*vx)<0?1:0)+' '+N(e[0])+' '+N(e[1]);this.cx=e}
 fill(){if(this.p)this.o.push('<path d="'+this.p+'" fill="'+X(this.s.fillStyle)+'"'+this._a()+this._t()+'/>')}
 stroke(){if(this.p)this.o.push('<path d="'+this.p+'" fill="none" stroke="'+X(this.s.strokeStyle)+'" stroke-width="'+this.s.lineWidth+'" stroke-linecap="'+this.s.lineCap+'" stroke-linejoin="'+this.s.lineJoin+'"'+this._a()+this._t()+'/>')}
 clip(){const id='c'+this.defs.length;this.defs.push('<clipPath id="'+id+'"><path d="'+this.p+'"'+this._t()+'/></clipPath>');this.o.push('<g clip-path="url(#'+id+')">');this.s.g++}
 createLinearGradient(x0,y0,x1,y1){const id='g'+this.defs.length,i=this.defs.length;this.defs.push('');const st=[];return{addColorStop:(o,c)=>{st.push('<stop offset="'+o+'" stop-color="'+c+'"/>');this.defs[i]='<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+x0+'" y1="'+y0+'" x2="'+x1+'" y2="'+y1+'">'+st.join('')+'</linearGradient>'},toString:()=>'url(#'+id+')'}}
 measureText(t){const f=font(this.s.font),w=W[f.k];let s=0;for(const c of String(t))s+=w[c]||.56;return{width:s*f.sz}}
 fillText(t,x,y){t=String(t);if(!t)return;const f=font(this.s.font),w=this.measureText(t).width,a=this.s.textAlign;if(a==='right'||a==='end')x-=w;else if(a==='center')x-=w/2;const b=this.s.textBaseline;if(b==='middle')y+=f.sz*.35;else if(b==='top'||b==='hanging')y+=f.sz*.75;
  this.o.push('<text x="'+N(x)+'" y="'+N(y)+'" font-family="'+f.fam+'" font-weight="'+f.w+'" font-size="'+f.sz+'"'+(f.it?' font-style="italic"':'')+' fill="'+X(this.s.fillStyle)+'" xml:space="preserve"'+this._a()+this._t()+'>'+X(t)+'</text>')}
 strokeText(){}
 drawImage(im,x,y,w,h){const s=im&&im.src;if(s&&/^data:image\/(jpeg|png);/.test(s))this.o.push('<image href="'+s+'" x="'+N(x)+'" y="'+N(y)+'" width="'+N(w)+'" height="'+N(h)+'" preserveAspectRatio="none"'+this._t()+'/>')}
}
export function newCanvas(){const c={width:300,height:150,getContext(){return c._g||(c._g=new Ctx(c))},toDataURL:()=>'',toBlob:cb=>cb(null),style:{}};return c}
export const newEl=()=>({style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},appendChild(){},remove(){},click(){},querySelector:()=>null,querySelectorAll:()=>[],setAttribute(){},removeAttribute(){},getContext:()=>null});
function svg(c){const g=c.getContext();while(g.st.length)g.restore();return '<svg xmlns="http://www.w3.org/2000/svg" width="'+c.width+'" height="'+c.height+'" viewBox="0 0 '+c.width+' '+c.height+'"><defs>'+g.defs.join('')+'</defs>'+g.o.join('')+'</svg>'}
export async function draw(c,maxW){await initCanvas();await initWa();const r=new Resvg(svg(c),{background:'#ffffff',fitTo:maxW&&c.width>maxW?{mode:'width',value:maxW}:{mode:'original'},font:{fontBuffers:FB,defaultFontFamily:'Inter',loadSystemFonts:false}});const im=r.render();try{return{w:im.width,h:im.height,px:im.pixels.slice(),png:im.asPng()}}finally{im.free();r.free()}}
const zip=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
export async function pdf(cs){const parts=[],offs=[],enc=new TextEncoder();let off=0;const push=u=>{parts.push(u);off+=u.length},s=t=>push(enc.encode(t)),n=cs.length,tot=2+3*n;
 s('%PDF-1.4\n');offs[1]=off;s('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');offs[2]=off;s('2 0 obj\n<< /Type /Pages /Kids ['+cs.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] /Count '+n+' >>\nendobj\n');
 for(let i=0;i<n;i++){const p=await draw(cs[i],2480),rgb=new Uint8Array(p.w*p.h*3);for(let a=0,b=0;a<p.px.length;a+=4){rgb[b++]=p.px[a];rgb[b++]=p.px[a+1];rgb[b++]=p.px[a+2]}const z=await zip(rgb),land=p.w>p.h,PW=land?842:595,PH=land?595:842,b=3+3*i;
  offs[b]=off;s(b+' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+PW+' '+PH+'] /Resources << /XObject << /Im0 '+(b+1)+' 0 R >> >> /Contents '+(b+2)+' 0 R >>\nendobj\n');
  offs[b+1]=off;s((b+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+p.w+' /Height '+p.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length '+z.length+' >>\nstream\n');push(z);s('\nendstream\nendobj\n');
  const ct='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q';offs[b+2]=off;s((b+2)+' 0 obj\n<< /Length '+ct.length+' >>\nstream\n'+ct+'\nendstream\nendobj\n')}
 const xo=off;let x='xref\n0 '+(tot+1)+'\n0000000000 65535 f \n';for(let i=1;i<=tot;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';s(x+'trailer\n<< /Size '+(tot+1)+' /Root 1 0 R >>\nstartxref\n'+xo+'\n%%EOF');return new Uint8Array(await new Blob(parts).arrayBuffer())}
