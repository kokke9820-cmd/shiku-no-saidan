# もとの絵を大きくして（なめらかな縁のため）、node が読める形にする
from PIL import Image,ImageDraw
import os,sys
D=os.path.dirname(os.path.abspath(__file__));U=os.path.join(D,'..','..','art','ui')
def pre(name,src,k,wipe=(),bars=(),cut=(),flip=0):
    im=Image.open(os.path.join(U,src)).convert('RGBA')
    if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    d=ImageDraw.Draw(im)
    for b in wipe: d.rectangle(b,fill=(0,0,0,0))   # 切り抜きのときに残った、隣の飾りの欠片を消す
    if name=='dwide':                             # 右上の欠けた短剣と、下の2つの切れ込みを、左上の短剣で埋める。炎の先の切り口を尖らせ、板の上に浮く鎖の欠片を消す
        m=Image.new('L',im.size,0);ImageDraw.Draw(m).line([(80,220),(270,440)],fill=255,width=62)
        FH,FV=Image.FLIP_LEFT_RIGHT,Image.FLIP_TOP_BOTTOM
        clean=Image.composite(im,Image.new('RGBA',im.size,(0,0,0,0)),m)
        im.paste(clean.transpose(FH),(0,0),m.transpose(FH))
        def low(fl):                              # 刃だけを抜き出して、下の切れ込みへ
            bm=Image.new('L',im.size,0);ImageDraw.Draw(bm).polygon([(76,258),(100,238),(122,262),(222,352),(264,430),(196,374),(98,276)],fill=255)
            b=Image.composite(im,Image.new('RGBA',im.size,(0,0,0,0)),bm).transpose(FV)
            if fl: b=b.transpose(FH)
            im.alpha_composite(b.transform(b.size,Image.AFFINE,(1,0,0,0,1,-244),Image.NEAREST))
        low(0);low(1)
        d=ImageDraw.Draw(im);
        for x0,x1 in ((266,332),(1186,1252)): d.rectangle((x0,609,x1,636),fill=(20,20,20,255))
        px=im.load()
        for y in range(0,60):
            r=[x for x in range(730,790) if px[x,y][3]>40]
            if r:
                w=(r[-1]-r[0])*max(0,(y-5)/55)**.6
                for x in r:
                    if x>r[0]+w: px[x,y]=(0,0,0,0)
    if name=='raven':                             # 剣の脇で宙に浮いていた破れ布を消し、鴉の足が盾に重ならないよう外へ寄せる
        for c in [(1618,156,1650,234),(1700,186,1800,234),(126,189,142,200)]: d.rectangle(c,fill=(0,0,0,0))
        px=im.load()
        for y in range(0,118):
            for x in range(615,825):
                if x<782+(y-4)*.98-13 or x<770: px[x,y]=(0,0,0,0);px[1799-x-4,y]=(0,0,0,0)
        d.rectangle((956,92,990,118),fill=(0,0,0,0))
        for boxes,dx in (([(0,0,372,120),(0,120,300,186)],-12),([(1408,0,1800,120),(1469,120,1800,186)],12)):
            ps=[(b,im.crop(b)) for b in boxes]
            for b,_ in ps: im.paste((0,0,0,0),b)
            for b,t in ps: im.alpha_composite(t.crop((12,0,t.width,t.height)) if dx<0 else t.crop((0,0,t.width-12,t.height)),(b[0] if dx<0 else b[0]+12,b[1]))
    if name=='drips':                             # 梁の下の継ぎ目を引き直し、宙で切れていた鎖の端を梁に掛ける
        d.rectangle((176,134,784,135),fill=(0,0,0,0));d.rectangle((174,136,785,143),fill=(20,20,20,255))
        for x in (394,564): d.ellipse((x-5,141,x+5,155),outline=(240,214,150,255),width=3)
    if name=='thorn':                             # 4つ目だけ形が違っていたので、2つ目の荊を同じ間隔で4つ並べる
        sg=im.crop((474,0,920,198));ImageDraw.Draw(sg).rectangle((0,92,11,198),fill=(0,0,0,0));ImageDraw.Draw(sg).rectangle((438,104,446,160),fill=(0,0,0,0));im=Image.new('RGBA',im.size,(0,0,0,0))
        for q in range(4): im.alpha_composite(sg,(6+445*q,0))
        d=ImageDraw.Draw(im)
    for c in cut: d.line(c,fill=(0,0,0,0),width=9)
    if name=='eyeband':                          # 絵の端で平らに切れていたしずくの底を丸くする
        px=im.load();import statistics
        cols=[[x for x in range(im.width) if px[x,118][3]>128 and px[x,118][0]>1.8*px[x,118][1]+14]][0];g=[[cols[0]]]
        for x in cols[1:]: (g[-1].append(x) if x-g[-1][-1]<12 else g.append([x]))
        for q in g:
            if len(q)<20: continue
            c,rx=(q[0]+q[-1])/2,(q[-1]-q[0])/2+2
            for y in range(108,140):
                for x in range(int(c-rx-8),int(c+rx+9)):
                    if ((x-c)/(rx+1))**2+((y-108)/30)**2>1: px[x,y]=(0,0,0,0)
    for x0,y0,x1,y1 in bars:                        # 途切れていた枠の線は、まっすぐな棒と菱形の留め具で引き直す
        d.rectangle((x0+14,y0,x1-14,y1),fill=(20,20,20,255));m=(y0+y1)/2
        for x in (x0+12,(x0+x1)/2,x1-12): d.polygon([(x-12,m),(x,m-7),(x+12,m),(x,m+7)],fill=(20,20,20,255))
    PAD={'diaeye':.93,'face':.94,'heart':.93,'helm':.93,'hood':.93,'shield3':.93,'dagger':.94,'flames':.975,'drips':.985}.get(name.replace('-m',''))
    if PAD:                                       # 絵が端まで届いているので、縁の針金が切れないよう少し内側へ
        w,h=im.size;q=im.convert('RGBa').resize((round(w*PAD),round(h*PAD)),Image.LANCZOS).convert('RGBA');im=Image.new('RGBA',(w,h),(0,0,0,0));im.paste(q,((w-q.width)//2,4 if name=='drips' else (h-q.height)//2))
    im=im.convert('RGBa').resize((im.width*k,im.height*k),Image.LANCZOS).convert('RGBA')
    open(f'{D}/tmp/{name}.in','wb').write(im.tobytes());open(f'{D}/tmp/{name}.dim','w').write(f'{im.width} {im.height}')
if __name__=='__main__':
    pre('flames','k-flames.png',4,[(0,365,960,376)]);pre('raven','k-raven.png',2,[(0,197,1800,234),(1618,156,1650,234),(1700,186,1800,234),(126,189,142,200)],[(6,216,1794,221)]);pre('chain','k-chain.png',2,[(955,0,975,7)])
    pre('eyeband','k-eyeband.png',2,[(0,0,1800,22),(0,0,60,34),(1740,0,1800,34),(1744,34,1764,56)],[(6,7,1794,12)]);pre('drips','k-drips.png',4,[(480,200,510,240)]);pre('dagger','k-dagger.png',4);pre('dagger-m','k-dagger.png',4,flip=1)
    pre('thorn','k-thorn.png',2,[(0,0,1800,12),(0,0,50,42),(1750,0,1800,48),(1790,0,1800,198),(998,148,1018,166)],(),[[(916,142),(958,100)]]);pre('face','k-face-c.png',4);pre('face-m','k-face-c.png',4,flip=1)
    for n in ['diaeye','heart','helm','hood','shield3']: pre(n,f'k-{n}.png',4,[(147,308,150,312),(148,312,153,319)] if n=='diaeye' else ())
    pre('dwide','k-dwide.png',2)

    # 天秤：もとの SVG と同じ寸法（300×180、1単位=10px）で、黒い形と金の線を描き起こす
    K=10;BK=(20,20,20,255);GD=(240,214,150,255);RD=(90,14,16,255)
    def cv(): 
        i=Image.new('RGBA',(300*K,180*K),(0,0,0,0));return i,ImageDraw.Draw(i)
    P=lambda q:[(x*K,y*K) for x,y in q]
    def save(n,i): open(f'{D}/tmp/{n}.in','wb').write(i.tobytes());open(f'{D}/tmp/{n}.dim','w').write(f'{i.width} {i.height}')
    i,d=cv()
    d.polygon(P([(142,48),(158,48),(156.5,150),(143.5,150)]),fill=BK)
    for x in (147.3,152.7): d.line(P([(x,56),(x,144)]),fill=GD,width=8)
    for y in (66,104): d.polygon(P([(150,y-1),(155,y+7),(150,y+15),(145,y+7)]),fill=GD);d.polygon(P([(150,y+2.5),(152.6,y+7),(150,y+11.5),(147.4,y+7)]),fill=RD)
    d.polygon(P([(134,149),(166,149),(172,160),(128,160)]),fill=BK);d.rectangle((119*K,160*K,181*K,170*K),fill=BK);d.line(P([(124,165),(176,165)]),fill=GD,width=9)
    d.polygon(P([(150,12),(155,30),(145,30)]),fill=BK);save('sc-pil',i)
    i,d=cv()
    d.polygon(P([(25,40),(40,35),(260,35),(275,40),(260,45),(40,45)]),fill=BK);d.line(P([(54,40),(138,40)]),fill=GD,width=9);d.line(P([(162,40),(246,40)]),fill=GD,width=9)
    for x in (72,104,196,228): d.ellipse((x*K-22,40*K-22,x*K+22,40*K+22),fill=GD)
    d.rectangle((140*K,29*K,160*K,51*K),fill=BK);d.ellipse((150*K-62,40*K-62,150*K+62,40*K+62),fill=GD);d.ellipse((150*K-34,40*K-34,150*K+34,40*K+34),fill=RD)
    for x in (42,258): d.ellipse((x*K-52,40*K-52,x*K+52,40*K+52),fill=BK);d.ellipse((x*K-26,40*K-26,x*K+26,40*K+26),fill=GD)
    save('sc-beam',i)
    import math
    for n,cx,col in [('sc-pan',42,None),('sc-panr',42,RD),('sc-pang',42,GD)]:
        i,d=cv()
        for tx in (-23,0,23):                       # 鎖：小さな輪を、正面・横向きと交互につなぐ
            L=math.hypot(tx,46);m=round(L/3.3)
            for q in range(m):
                t=(q+.5)/m;x,y=cx+tx*t,45+46*t;im2=Image.new('RGBA',(60,60),(0,0,0,0));e=ImageDraw.Draw(im2)
                if q%2: e.rounded_rectangle((25,8,35,52),5,fill=GD)
                else: e.ellipse((16,6,44,54),outline=GD,width=9)
                im2=im2.rotate(math.degrees(math.atan2(tx,46)),resample=Image.BICUBIC);i.alpha_composite(im2,(int(x*K-30),int(y*K-30)))
        def q(x0,y0,cx_,cy_,x1,y1): return [((1-t)**2*x0+2*t*(1-t)*cx_+t*t*x1,(1-t)**2*y0+2*t*(1-t)*cy_+t*t*y1) for t in [k/30 for k in range(31)]]
        pts=q(cx+29,92,cx+26,113,cx,115)+q(cx,115,cx-26,113,cx-29,92);d.polygon(P(pts),fill=BK)
        if col: 
            inn=[(cx+(x-cx)*.86,95+(y-92)*.80) for x,y in pts];d.polygon(P(inn),fill=col)
        else: d.line(P([(cx-23,101),(cx,108),(cx+23,101)]),fill=GD,width=8,joint='curve')
        d.ellipse(((cx-31)*K,(92-4.2)*K,(cx+31)*K,(92+4.2)*K),fill=GD);d.ellipse(((cx-27.5)*K,(92-2.4)*K,(cx+27.5)*K,(92+2.4)*K),fill=BK)
        i=i.crop((0,0,90*K,180*K));save(n,i)
    def flat(n,src,k,crop=None):
        i=Image.open(os.path.join(U,src)).convert('RGBA');i=i.crop(crop) if crop else i;i=i.convert('RGBa').resize((i.width*k,i.height*k),Image.LANCZOS).convert('RGBA');save(n,i)
    flat('trans','trans.jpg',2,(0,0,1625,300));flat('hands2','hands2.jpg',2);flat('icons','icons.jpg',2);flat('weye','weye.jpg',8,(0,4,184,132));flat('back','../back-eye.jpg',2)
    for f in ['sei','rou','byo','shi']:
        flat('hand-'+f,f'hand-{f}.png',1);flat(f'hand-{f}-s',f'hand-{f}-s.png',2)
