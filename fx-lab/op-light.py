# オープニングと題名の画面で使う軽い絵を作る（元の大きな絵 art/op/op*.jpg は「イラストを見る」で使う）
# 使い方：プロジェクトのフォルダで  python fx-lab/op-light.py 1 2 3（番号を並べる。なしなら全部）
import sys,os
from PIL import Image
for i in ([int(a) for a in sys.argv[1:]] or range(1,15)):
    im=Image.open(f'art/op/op{i}.jpg').convert('RGB');s=.8 if i==10 else .65
    im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS);f=f'art/op/lt/op{i}.webp'
    im.save(f,quality=78 if i==10 else 72,method=5);print(i,im.size,round(os.path.getsize(f)/1e6,2))
