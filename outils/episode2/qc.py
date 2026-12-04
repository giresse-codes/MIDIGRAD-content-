import cv2, numpy as np, glob, os, json
R="/home/user/MIDIGRAD-content-"; out={}
for f in sorted(glob.glob(R+"/clips/E2-*.mp4")):
    n=os.path.basename(f)[:-4]; cap=cv2.VideoCapture(f); prev=None; d=[]; tiles=[]; i=0
    while True:
        ok,fr=cap.read()
        if not ok: break
        s=cv2.resize(fr,(160,90)).astype(np.float32)
        if prev is not None: d.append(float(np.abs(s-prev).mean()))
        prev=s
        if i%24==12: tiles.append(cv2.resize(fr,(320,180)))
        i+=1
    d=np.array(d); med=np.median(d)+0.3
    jumps=[(round((k+1)/24,2),round(float(v),1)) for k,v in enumerate(d) if v>max(6*med,12)]
    out[n]=dict(frames=i,jumps=jumps)
    while len(tiles)<10: tiles.append(np.zeros_like(tiles[0]))
    sheet=np.vstack([np.hstack(tiles[:5]),np.hstack(tiles[5:10])])
    for k in range(10): cv2.putText(sheet,f"{k}.5s",((k%5)*320+5,(k//5)*180+20),0,0.6,(0,255,255),2)
    cv2.imwrite(f"{R}/rendu/episode2/qc/{n}.jpg",sheet,[cv2.IMWRITE_JPEG_QUALITY,80])
json.dump(out,open("qc.json","w"),indent=0)
for n,v in out.items(): print(n,v["frames"],v["jumps"])
