#!/usr/bin/env python3
"""python3 build.py: puts the styles and script from page/ inside site/index.html, so the page opens with one request.
Edit the files in page/, never site/index.html. It stops if the page asks for a file that is not there."""
import os,re,hashlib,sys
H=os.path.dirname(os.path.abspath(__file__)); rd=lambda f:open(os.path.join(H,f),encoding='utf-8').read(); O=os.path.join(H,'site')
s,css,js=rd('page/index.html'),rd('page/fonts.css')+rd('page/site.css'),rd('page/site.js')
assert '</script' not in js
for a,b in [('<link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/site.css">','<style>'+css+'</style>'),('<script src="/site.js"></script>','<script>'+js+'</script>')]: assert s.count(a)==1,a; s=s.replace(a,b)
s=s.replace('"/models.js"','"/models.js?v=%s"'%hashlib.md5(open(O+'/models.js','rb').read()).hexdigest()[:8])
open(O+'/index.html','w',encoding='utf-8').write(s)
ids=re.findall(r'id: "([\w-]+)", t:',js)+re.findall(r'\["([\w-]+)", "[^"]+", \d+\]',js); need=['loops/%s.%s'%(i,e) for i in ids+['mix','raw-final'] for e in('mp4','jpg')]
for l in re.findall(r'src: \[([^\]]+)\]',js): need+=['films/%s.mp4'%x for x in re.findall(r'"([^"]+)"',l)]
need+=['loops/s/%s.mp4'%i for i in ids+['mix']]; need+=['films/s/%s.mp4'%i for i in ids]+['films/%s.mp4'%i for i in ids[8:]]+['films/%s.vtt'%i for i in re.findall(r'id: "([\w-]+)"[^\n]*vtt: 1',js)]+['models/%s.glb'%m for m in re.findall(r'\["([\w-]+)", "[^"]+"\]',open(O+'/models.js').read()) if not m.startswith('pointer')]+[u[1:].split('?')[0] for u in re.findall(r'(?:src|href)="(/[\w./-]+\.\w+)',s)]
gone=[f for f in need if not os.path.exists(os.path.join(O,f))]; print(len(set(need)),'files checked, page',len(s)//1024,'KB')
if gone: sys.exit('MISSING: '+', '.join(gone))
