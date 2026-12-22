from PIL import Image
U='../../art/ui/';im=Image.new('RGB',(1800,2300),(20,8,8));o=lambda n:Image.open(U+f'r-{n}.webp').convert('RGBA')
def P(i,x,y,w=None):
    if w: i=i.resize((w,i.height*w//i.width),Image.LANCZOS)
    im.paste(i,(x,y),i)
P(o('trans'),0,0,1640);P(o('icons'),0,310,1640)
s=Image.new('RGBA',(1500,900));h=o('halo');h=h.resize((700,700));s.alpha_composite(h,(750-350,290-350+0) if False else (400,0),(0,60))
for n,x in [('sc-pil',0),('sc-beam',0),('sc-panr',0)]: s.alpha_composite(o(n),(x,0))
g=o('sc-pang');s.alpha_composite(g,(1080,0));P(s,0,480,900)
P(o('back'),920,480,420);P(o('weye'),1360,480,300);P(o('coin'),1360,720,200);P(o('hands2'),1000,920,600)
for k,f in enumerate(['sei','rou','byo','shi']): P(o('medal'),k*440,1180,420);P(o('hand-'+f),k*440+46,1226,328)
P(o('dwide'),0,1620,1100);P(o('sc-pan'),1200,1620,300)
im.save('tmp/p2.jpg',quality=90)
