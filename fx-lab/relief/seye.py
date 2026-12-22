# 小さな眼（天秤の針・眼の群れ）：焼いてある悪神の眼の、まぶたと虹彩だけを重ねる
from PIL import Image,ImageEnhance
import os
U=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','art','ui')
a=Image.open(f'{U}/eye-lid.webp').convert('RGBA');a.alpha_composite(Image.open(f'{U}/eye-pup.webp').convert('RGBA'))
a=a.crop((208,184,1008,624));a.resize((400,220),Image.LANCZOS).save(f'{U}/r-seye.webp',quality=86,method=6)
ImageEnhance.Brightness(a.resize((104,57),Image.LANCZOS)).enhance(1.3).save(f'{U}/r-seye-s.webp',quality=92,method=6)
