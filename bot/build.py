#!/usr/bin/env python3
"""Собирает bot/core.js из app.js: расчёты, график и картинки в боте те же, что в приложении."""
import re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(R+'/app.js',encoding='utf8').read()
i=s.index("'use strict';");j=s.index('/* ================= boot ================= */')
b=s[i+len("'use strict';"):j]
def rep(a,n):
    global b
    assert b.count(a)==1,(a,b.count(a));b=b.replace(a,n)
rep('function toast(m){','function toast(m){env.toasts.push(String(m));return;')
rep('function render(){','function render(){return;')
rep('async function savePdf(c,name){','async function savePdf(c,name){env.out.push({c,name});return;')
rep('function picOpen(title,cv,fn){','function picOpen(title,cv,fn){env.out.push({c:cv,name:fn});return;')
names='S D SH SHK WD2 MGEN getEmps getKpis storeName calc rank fmt fmtK pc isR getPlan factOf dim pad dstr ymOf addMonth mLabel dLabel normName entryVal setEntry flushEntry pend queues loadReportFile repSave scPeople scDoc scShort scEmp scGet scSet scDay scList scHas scSum scNorm SCW scRole scAct scCanvas scMe pdfStore pdfEmp wkRender wkVisible wkGroups wkNm wkAge tkDay tkIsDone tkMark tkGuard phCls phFind phRead phApply live clone mean lev'.split()
out="// Файл собран автоматически из app.js (bot/build.py). Руками не править.\nexport function makeCore(env){\n'use strict';\nconst {window,document,localStorage,navigator,location,Date,Image}=env;const firebase={};const requestAnimationFrame=()=>0,cancelAnimationFrame=()=>{},APP_VER='';\n"+b+"\nreturn {"+','.join(names)+"};\n}\n"
open(R+'/bot/core.js','w',encoding='utf8').write(out)
print('core.js',len(out))

# сборка одного файла для Netlify (нужен esbuild)
import subprocess,shutil,os
B=os.path.dirname(os.path.abspath(__file__));eb=os.environ.get('ESBUILD','/home/claude/bt/node_modules/.bin/esbuild')
if os.path.exists(eb):subprocess.run([eb,B+'/entry.js','--bundle','--platform=node','--format=esm','--target=node20','--minify-whitespace','--charset=utf8','--loader:.wasm=binary','--loader:.otf=binary','--loader:.ttf=binary','--outfile='+B+'/dist/bot.mjs'],check=True)
