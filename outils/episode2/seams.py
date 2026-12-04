import json, cv2, numpy as np
tl=json.load(open('timeline.json'))
R='/home/user/MIDIGRAD-content-/clips/'
cache={}
def fr(c,t):
    if c not in cache:
        cap=cv2.VideoCapture(R+c+'.mp4'); L=[]
        while True:
            ok,f=cap.read()
            if not ok: break
            L.append(cv2.resize(f,(320,180)).astype(np.float32))
        cache[c]=L
    L=cache[c]; return L[max(0,min(len(L)-1,int(round(t*24))))]
seen=set(); out=[]
for p in tl['pieces']:
    if p['kind']!='apostle': continue
    S=p['segs']
    for a,b in zip(S,S[1:]):
        k=(round(b['t0'],3))
        if k in seen: continue
        seen.add(k)
        fa=fr(a['clip'],a['src0']+(b['t0']-a['t0'])*a.get('speed',1)); fb=fr(b['clip'],b['src0'])
        d=np.abs(fa[60:,:]-fb[60:,:]).mean()   # corps (sous le visage)
        out.append((d,b['t0'],a['clip'],round(a['src0']+(b['t0']-a['t0'])*a.get('speed',1),2),b['clip'],b['src0'],p.get('decor')))
out.sort(reverse=True)
print(len(out))
for o in out[:40]: print([round(o[0],1)]+list(o[1:]))
import collections
print(collections.Counter(o[6] for o in out if o[0]>8))
