# オープニングの大きな眼（r-back）の瞳：縁のギザギザを隠すように、なめらかな瞳を上から重ねる（ground.js back → pack.py back のあとに1回だけ）
from PIL import Image
import os
D=os.path.dirname(os.path.abspath(__file__));U=os.path.join(D,'..','..','art','ui')
B=f'{U}/r-back.webp';b=Image.open(B).convert('RGBA');p=Image.open(f'{U}/eye-pup.webp').convert('RGBA');p=p.crop(p.getbbox())
X,Y,W,H=420,415,29,116      # 中心と大きさ
p=p.resize((W,H),Image.LANCZOS);b.alpha_composite(p,(X-W//2,Y-H//2));b.save(B,quality=88,method=6)
