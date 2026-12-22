from PIL import Image
import os
D=os.path.dirname(os.path.abspath(__file__));U=os.path.join(D,'..','..','art','ui');pv=Image.new('RGBA',(1216,1616),(18,8,8,255))
L={}
for n in ['ring','lid','pup','grin']:
    im=Image.frombytes('RGBA',(1216,808),open(f'{D}/{n}.raw','rb').read());L[n]=im;im.save(f'{U}/eye-{n}.webp',quality=88,method=6);print(n,os.path.getsize(f'{U}/eye-{n}.webp')//1024,'KB')
for n in ['ring','lid','pup']: pv.alpha_composite(L[n])
pv.alpha_composite(L['grin'],(0,808));pv.convert('RGB').save(f'{D}/preview.jpg',quality=92)
