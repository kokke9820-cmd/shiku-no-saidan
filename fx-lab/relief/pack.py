from PIL import Image
import os,sys
D=os.path.dirname(os.path.abspath(__file__));U=os.path.join(D,'..','..','art','ui')
def get(n):
    w,h=map(int,open(f'{D}/tmp/{n}.dim').read().split()) if False else map(int,open(f'{D}/tmp/{n}.odim').read().split());return Image.frombytes('RGBA',(w,h),open(f'{D}/tmp/{n}.out','rb').read())
if __name__=='__main__':
    for n in sys.argv[1:]:
        im=get(n);p=f'{U}/r-{n}.webp';im.save(p,quality=88,method=6);print(n,im.size,os.path.getsize(p)//1024,'KB')
