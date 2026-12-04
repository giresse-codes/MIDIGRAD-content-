import cv2, numpy as np
def skin_mask(img):
    hsv=cv2.cvtColor(img,cv2.COLOR_BGR2HSV); h,s,v=cv2.split(hsv)
    m=((h>=3)&(h<=22)&(s>=45)&(s<=190)&(v>=95)).astype(np.float32)
    m=cv2.GaussianBlur(m,(0,0),3)
    return m
def darken_skin(img, amt=0.30, rect=None):
    m=skin_mask(img)
    if rect is not None:
        r=np.zeros_like(m); x,y,w,h=rect; r[y:y+h,x:x+w]=1; m*=cv2.GaussianBlur(r,(0,0),15)
    f=img.astype(np.float32)
    # assombrit et réchauffe : brun foncé
    dark=f*np.array([0.62,0.68,0.78])*(1-amt*0.3)
    out=f*(1-m[...,None]*amt/0.3*0.9)+dark*(m[...,None]*amt/0.3*0.9)
    return np.clip(out,0,255).astype(np.uint8)
def toon(img):
    sm=cv2.bilateralFilter(img,7,60,7)
    sm=cv2.bilateralFilter(sm,7,50,7)
    g=cv2.cvtColor(sm,cv2.COLOR_BGR2GRAY)
    e=cv2.Canny(cv2.GaussianBlur(g,(3,3),0),40,110)
    e=cv2.GaussianBlur(e.astype(np.float32),(0,0),0.8)/255.0
    q=(sm//12)*12+6
    out=cv2.addWeighted(sm,0.6,q.astype(np.uint8),0.4,0).astype(np.float32)
    out=out*(1-0.75*e[...,None])+20*0.75*e[...,None]
    # couleurs plus « BD » : un peu plus saturées, plus claires
    hsv=cv2.cvtColor(np.clip(out,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[...,1]*=1.12; hsv[...,2]=np.clip(hsv[...,2]*1.04+6,0,255)
    return cv2.cvtColor(np.clip(hsv,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
