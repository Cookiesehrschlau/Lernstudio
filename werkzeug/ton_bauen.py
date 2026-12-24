# Erzeugt ton/<schlüssel>.mp3 für jede Vokabel (Stimme: flite über ffmpeg). Im Hauptordner starten.
import json,re,os,subprocess,tempfile
from concurrent.futures import ThreadPoolExecutor
def rein(t):  # genau wie in ton.js
    t=re.sub(r'\([^)]*\)|\[[^\]]*\]',' ',t)
    t=re.sub(r'\bsb\b\.?','somebody',t,flags=re.A);t=re.sub(r'\bsth\b\.?','something',t,flags=re.A)
    return re.sub(r'\s+',' ',re.sub(r'[=→/]',', ',t)).strip()
def schluessel(t):  # FNV-1a
    h=2166136261
    b=t.encode("utf-16-le")
    for c in (int.from_bytes(b[i:i+2],"little") for i in range(0,len(b),2)):
        h=((h^c)*16777619)&0xffffffff
    return '%08x'%h
def bauen(t):
    ziel=f'ton/{schluessel(t)}.mp3'
    if os.path.exists(ziel): return
    with tempfile.NamedTemporaryFile('w',suffix='.txt',delete=False) as f: f.write(t.replace('…',' ').replace('’',"'"))
    subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',f'flite=textfile={f.name}:voice=slt','-af','adelay=120,apad=pad_dur=0.15,loudnorm=I=-14:TP=-1.5','-ac','1','-ar','22050','-b:a','40k',ziel],check=True)
    os.unlink(f.name)
os.makedirs('ton',exist_ok=True)
texte=sorted({rein(v['en']) for v in json.load(open('vocab.json')) if v.get('en')}-{''})
with ThreadPoolExecutor(8) as p: list(p.map(bauen,texte))
print(len(texte),'Texte,',len(os.listdir('ton')),'Dateien')
