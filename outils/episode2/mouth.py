import cv2, numpy as np, json, sys
R="/home/user/MIDIGRAD-content-/clips/"
casc=cv2.CascadeClassifier(cv2.data.haarcascades+"haarcascade_frontalface_default.xml")
res={}
for n in ["E2-01","E2-03","E2-A1","E2-A2","E2-A2b","E2-A3","E2-A4","02-parle-a","02-parle-b","02-silence"]:
    cap=cv2.VideoCapture(R+n+".mp4"); fr=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        fr.append(f)
    boxes=[]
    for i in range(0,len(fr),6):
        g=cv2.cvtColor(fr[i],cv2.COLOR_BGR2GRAY); fs=casc.detectMultiScale(g,1.1,5,minSize=(60,60))
        if len(fs): boxes.append((i,max(fs,key=lambda b:b[2])))
    # interpolate box per frame
    act=[]; prev=None; bx=[]
    for i in range(len(fr)):
        b=min(boxes,key=lambda x:abs(x[0]-i))[1] if boxes else (500,100,200,200)
        x,y,w,h=b; m=fr[i][y+int(h*0.68):y+int(h*0.95), x+int(w*0.28):x+int(w*0.72)]
        m=cv2.cvtColor(cv2.resize(m,(48,24)),cv2.COLOR_BGR2GRAY).astype(np.float32)
        # dark pixels inside mouth area (open mouth -> more dark)
        act.append(float((m<np.percentile(m,50)*0.6).mean()))
        bx.append([int(x),int(y),int(w),int(h)])
    a=np.array(act); s=np.convolve(np.abs(np.diff(a,prepend=a[0])),np.ones(6)/6,'same')
    res[n]=dict(open=a.tolist(),motion=s.tolist(),box=bx[len(bx)//2])
    print(n, "box",bx[0],bx[len(bx)//2],bx[-1], "motion/s:", [round(float(s[k*24:(k+1)*24].mean())*100,1) for k in range(10)])
json.dump(res,open("mouth.json","w"))
