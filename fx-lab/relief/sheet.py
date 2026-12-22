from PIL import Image
import sys
U='../../art/ui/';im=Image.new('RGB',(1800,2100),(20,8,8));y=0
eye=Image.new('RGBA',(1216,808))
for n in ['ring','lid','pup']: eye.alpha_composite(Image.open(U+f'eye-{n}.webp').convert('RGBA'))
for row in [['flames','EYE'],['drips','dagger','face'],['raven'],['thorn'],['eyeband'],['chain'],['diaeye','heart','helm','hood','shield3']]:
    x=0;m=0
    for n in row:
        try: i=eye.copy() if n=='EYE' else Image.open(U+f'r-{n}.webp').convert('RGBA')
        except Exception: continue
        if len(row)>1: i.thumbnail((1800//len(row)-20 if len(row)!=3 else (900 if n=='drips' else 420),420))
        im.paste(i,(x,y),i);x+=i.width+20;m=max(m,i.height)
    y+=m+18
im.crop((0,0,1800,y)).save('tmp/p1.jpg',quality=90)
