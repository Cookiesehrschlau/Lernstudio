#!/usr/bin/env python3
"""Ersatzfarben für ältere iPhones/iPads ohne color-mix() (vor iOS 16.2). Nach CSS-Änderungen neu ausführen."""
import glob,re
def ohne_mix(v):
    while 'color-mix(' in v:
        i=v.index('color-mix(');j=i+10;tiefe=1
        while tiefe:
            tiefe+={'(':1,')':-1}.get(v[j],0);j+=1
        teile,t,s=[],0,''
        for c in v[i+10:j-1]:
            t+={'(':1,')':-1}.get(c,0)
            if c==',' and not t: teile.append(s);s=''
            else:s+=c
        teile.append(s);a,b=teile[1].strip(),teile[2].strip()
        p=re.search(r'\s(\d+)%$',a);q=re.search(r'\s(\d+)%$',b)
        pa=int(p[1]) if p else 100-int(q[1]) if q else 50
        farbe=re.sub(r'\s\d+%$','',a if pa>=50 else b)
        if farbe=='transparent':farbe=re.sub(r'\s\d+%$','',b if pa>=50 else a)
        v=v[:i]+farbe+v[j:]
    return v
def regeln(css):
    """liefert (@-Rahmen, Selektor, Inhalt)"""
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S);stapel=[];s=''
    for c in css:
        if c=='{':stapel.append([s.strip(),'']);s=''
        elif c=='}':
            kopf,rumpf=stapel.pop();rumpf+=s;s=''
            if not kopf.startswith('@'):yield [k for k,_ in stapel],kopf,rumpf
        elif c==';' and stapel:stapel[-1][1]+=s+';';s=''
        else:s+=c
aus=[]
for datei in sorted(glob.glob('*.css'))+sorted(glob.glob('*.html')):
    if datei=='kompat.css':continue
    text=open(datei).read()
    if datei.endswith('.html'):text='\n'.join(re.findall(r'<style[^>]*>(.*?)</style>',text,re.S))
    for rahmen,sel,rumpf in regeln(text):
        if any('keyframes' in r for r in rahmen):continue
        neu=[ohne_mix(d.strip()) for d in rumpf.split(';') if 'color-mix(' in d]
        if not neu:continue
        r=sel+'{'+';'.join(neu)+'}'
        for x in reversed(rahmen):r=x+'{'+r+'}'
        if r not in aus:aus.append(r)
open('kompat.css','w').write('/* erzeugt von werkzeug/kompat_bauen.py */\n@supports not (color:color-mix(in srgb,red 50%,blue)){\n'+'\n'.join(aus)+'\n}\n')
print(len(aus),'Regeln')
