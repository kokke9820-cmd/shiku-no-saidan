// 悪神の眼の浮き彫りを焼く：もとの SVG（EYE）と同じ寸法の高さの地図を作り、左上の灯りで照らす。node render.js → *.raw、続けて python pack.py → art/ui/eye-*.webp
const fs=require('fs');const X0=-52,Y0=-46,VW=304,VH=202,S=8,W=VW*S/2,H=VH*S/2,P=S/2; // 1単位=4px
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t;
const hs=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j);return mix(mix(hs(i,j),hs(i+1,j),u),mix(hs(i,j+1),hs(i+1,j+1),u),v)};
const fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1+7,y*2.1)*.27+vn(x*4.3,y*4.3+3)*.15+vn(x*9,y*9)*.08;
const alm=(x,y,hw,h)=>{const u=(x-100)/hw;return(Math.abs(y-55)-h*(1-u*u))/Math.sqrt(1+(2*h*u/hw)**2)};
const tube=(d,r,h)=>{const t=Math.abs(d)/r;return t<1?h*Math.sqrt(1-t*t):0};
const seg=(x,y,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=cl(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return Math.hypot(x-ax-t*dx,y-ay-t*dy)};
// 曲線の上に等間隔で並ぶ点（上まぶたの刻み・下まぶたの粒）
const along=(hw,h,step,sg)=>{const o=[];let acc=0,px,py;for(let i=0;i<=4000;i++){const x=100-hw+2*hw*i/4000,u=(x-100)/hw,y=55+sg*h*(1-u*u);if(i){acc+=Math.hypot(x-px,y-py);if(acc>=step){acc-=step;const s=sg*-2*h*u/hw,l=Math.hypot(1,s);if(Math.abs(u)<.93)o.push([x,y,-s/l,1/l])}}px=x;py=y}return o};
const UP=along(84,33.2,6.2,-1),LO=along(84,33.2,6.2,1);
const near=(L,x,y,f)=>{let b=0;for(const p of L)if(Math.abs(p[0]-x)<5&&Math.abs(p[1]-y)<5)b=Math.max(b,f(x-p[0],y-p[1],p));return b};
const G=[.60,.44,.215],DK=[.115,.09,.07],BR=[.26,.20,.145];
// それぞれの層：h=高さ, a=不透明度, c=地の色, m=金属らしさ, g=つや
const ring=(x,y)=>{const r=Math.hypot(x-100,y-55);let h=0,a=0,m=0;
  const add=v=>{if(v>0){h=Math.max(h,v);m=1}};add(tube(r-97,2.1,2.1));add(tube(r-81,1.6,1.6));
  for(const A of[30,60,90,120,150,210,240,270,300,330]){const q=A*Math.PI/180,cx=100+89*Math.cos(q),cy=55+89*Math.sin(q),dx=Math.abs(x-cx),dy=Math.abs(y-cy);if(dx>6||dy>6)continue;
    const st=Math.pow(dx,.62)+Math.pow(dy,.62)-Math.pow(4.4,.62);if(st<0)add(Math.min(2.2,-st*1.5+.3))}
  for(const q of[[-6,55,1,55],[199,55,206,55],[-2,51,-2,59],[202,51,202,59]])add(tube(seg(x,y,...q),1.3,1.6));
  a=ss(0,.35,h);return{h,a,c:G,m:.95,g:1}};
const lid=(x,y)=>{const d0=alm(x,y,94,38.5),d1=alm(x,y,73,27),r=Math.hypot(x-100,y-55),R=33.5;if(d0>1.6)return{h:0,a:0,c:DK,m:0,g:0};
  let h,c,m,g=.5;const rim=tube(d0+1.1,2.7,3),n=near(UP,x,y,(dx,dy,p)=>{const v=Math.abs(dx*p[2]+dy*p[3]),t=Math.abs(dx*p[3]-dy*p[2]);return t<1.1&&v<2.7?1.9*Math.sqrt(1-(t/1.1)**2)*Math.sqrt(1-(v/2.7)**2):0}),
    b=near(LO,x,y,(dx,dy)=>{const t=Math.hypot(dx,dy)/1.75;return t<1?2.3*Math.sqrt(1-t*t):0}),ir=tube(d1,1.7,2.3);
  h=.5+(fbm(x*.5,y*.5)-.5)*.7;c=DK;m=.25;                                   // まぶたの溝
  if(d1<0){const k=cl(-d1/27);h=.2+5*Math.sqrt(k*(2-k));c=BR;m=.35;g=.6;                 // 白目：丸くふくらむ玉
    h+=(fbm(x*.35+9,y*.9)-.5)*.8;
    for(const s of[-1,1]){const cx=100+s*(40+4.5*(1-((y-55)/22)**2)),q=tube((x-cx)*.96,1.2,1.5);if(Math.abs(y-55)<22&&q>0){h+=q;c=G;m=.95;g=1}
      for(const o of[50,58]){const cx2=100+s*(o+3*(1-((y-55)/22)**2)),q2=tube(x-cx2,.6,.5);if(q2>0&&Math.abs(y-55)<20)h+=q2}}}
  const gold=Math.max(rim,n,b,ir);if(gold>.15){h=Math.max(h,(rim||ir?.9:.5)+gold);c=G;m=.95;g=1}
  if(r<R+2.6){const bz=tube(r-R-.6,2,2.2);h=r<R?1.4:5;c=DK;m=.4;                                      // 虹彩の座と縁
    if(bz>0){h=4.6+bz;c=[.5,.36,.18];m=.9;g=1}
    if(r<R-1.6){const q=r/(R-1.6),an=Math.atan2(y-55,x-100),f=vn(an*15+40,r*.09)*.6+vn(an*34+90,r*.16)*.4;h=2.2+10.5*Math.sqrt(1-q*q*.93)+(f-.5)*2.1*ss(.12,.4,q)*ss(1,.86,q);
      h-=.8*Math.exp(-(((q-.55)/.035)**2));const t=.55+.75*f;c=[mix(.80,.36,q*q)*t,mix(.13,.035,q)*t,mix(.075,.025,q)*t];m=.1;g=1.5}}
  return{h,a:ss(1.6,1.2,d0),c,m,g}};
const pup=(x,y)=>{const v=(y-55)/29.5,w=6.6*Math.max(0,1-Math.abs(v)**1.7),d=Math.abs(x-100)-w,sc=.55*Math.max(0,Math.sin(y*2.5))*(1-v*v*.7);
  if(Math.abs(v)>1||d>2)return{h:0,a:0,c:DK,m:0,g:0};const e=d-sc;                    // 彫り込まれた裂け目：縁が少し盛り上がり、中は黒い穴
  return{h:e<0?-5*ss(0,-2.5,e):tube(e-.7,1.2,1),a:ss(1.7,.6,e)*(e>0?.85:1)*ss(1,.96,Math.abs(v)),c:e<0?[.012,.006,.006]:[.30,.06,.035],m:.1,g:e<0?.15:1}};
const qy=(ax,ay,cx,cy,bx,by,x)=>{const t=cl((x-ax)/(bx-ax));return(1-t)**2*ay+2*t*(1-t)*cy+t*t*by};
const grin=(x,y)=>{const u=(x-100)/96,yt=qy(4,64,100,22,196,64,x),yo=qy(4,64,100,10,196,64,x),yb=qy(6,64,100,54,194,64,x);let h=0,a=0,c=DK,m=.3,g=.5;if(Math.abs(u)>1.01)return{h,a,c,m,g};
  const sl=1/Math.hypot(1,.44*u),dt=(y-yt)*sl,dO=(y-yo)*sl,db=(y-yb)*sl;
  if(dO>-1.5&&db<2.4){a=1;if(dt<0){const k=cl(dO/Math.max(.1,(yt-yo)));h=1+3*Math.sin(Math.PI*cl(k))+(fbm(x*.2,y*.9)-.5)*1.6;c=BR;m=.4}
    else{const k=cl(Math.min(dt,-db)/8);h=4*Math.sqrt(k*(2-k));c=BR;const r=Math.hypot(x-100,y-62);if(r<34){const q=r/34,an=Math.atan2(y-62,x-100),f=vn(an*15+40,r*.09)*.6+vn(an*34+90,r*.16)*.4;h=1+9*Math.sqrt(1-q*q*.93)+(f-.5)*2;const t=.55+.75*f;c=[mix(.80,.36,q*q)*t,mix(.13,.035,q)*t,mix(.075,.025,q)*t];m=.1;g=1.5;
        const e=Math.abs(x-100)-6*Math.max(0,1-((y-64)/26)**2);if(e<0){h-=6*ss(0,-2,e);c=[.012,.006,.006];g=.15}}
      const sh=ss(9,0,dt)*.65;c=c.map(v=>v*(1-sh))}
    if(db>-1.2||dt>0&&dt<1.2)h=Math.min(h,3);const e=Math.sqrt(Math.max(.02,1-u*u*.98)),t1=tube(dt,2.6*Math.min(1,e*2.2),3.4),t2=tube(dO,1.5*Math.min(1,e*2.2),1.6),t3=tube(db,2.1*Math.min(1,e*2.2),2.8),q=Math.max(t1,t2,t3);if(q>.15){h=Math.max(Math.min(h,3),2.6+q);c=G;m=.95;g=1}
    a=ss(-1.5,-1.1,dO)*ss(2.1,1.7,db)*ss(1,.97,Math.abs(u))}
  return{h,a,c,m,g}};
const blur=(a,r)=>{const t=new Float32Array(W*H),o=new Float32Array(W*H);for(let y=0;y<H;y++){let s=0;for(let x=-r;x<=r;x++)s+=a[y*W+cl(x,0,W-1)];for(let x=0;x<W;x++){t[y*W+x]=s/(2*r+1);s+=a[y*W+Math.min(W-1,x+r+1)]-a[y*W+Math.max(0,x-r)]}}
  for(let x=0;x<W;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[cl(y,0,H-1)*W+x];for(let y=0;y<H;y++){o[y*W+x]=s/(2*r+1);s+=t[Math.min(H-1,y+r+1)*W+x]-t[Math.max(0,y-r)*W+x]}}return o};
const nrm=v=>{const l=Math.hypot(...v);return v.map(a=>a/l)},Ld=nrm([-.58,-.66,.62]),Hv=nrm([Ld[0],Ld[1],Ld[2]+1]);
function bake(name,fn){const h=new Float32Array(W*H),q=new Array(W*H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=X0+(i+.5)/P,y=Y0+(j+.5)/P,p=fn(x,y);p.h+=p.a?(fbm(x*1.6,y*1.6)-.5)*.42*(p.m>.8?1:.6):0;h[j*W+i]=p.h;q[j*W+i]=p}
  const s=blur(h,1),b1=blur(blur(h,6),6),b2=blur(blur(h,16),16),out=Buffer.alloc(W*H*4);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,p=q[k];if(!p.a)continue;const x=X0+i/P,y=Y0+j/P,at=(a,b)=>s[cl(b,0,H-1)*W+cl(a,0,W-1)];
    const N=nrm([-(at(i+1,j)-at(i-1,j))*P/2*.95,-(at(i,j+1)-at(i,j-1))*P/2*.95,1]);
    let sh=1;for(let t=2;t<34;t+=2){const zz=s[k]+t/P*Ld[2]/Math.hypot(Ld[0],Ld[1])*1.0,o=at(Math.round(i+Ld[0]*t/.88),Math.round(j+Ld[1]*t/.88))-zz;if(o>0)sh=Math.min(sh,1-cl(o*1.1)*.72)}
    const ao=name==='grin'&&p.m>.8?1:cl(1+(s[k]-b1[k])*.20+(s[k]-b2[k])*.05,.28,1.25),df=Math.max(0,N[0]*Ld[0]+N[1]*Ld[1]+N[2]*Ld[2]),nh=Math.max(0,N[0]*Hv[0]+N[1]*Hv[1]+N[2]*Hv[2]);
    const wear=p.m>.8?fbm(x*.22+3,y*.22):.5,dirt=p.m>.8?cl((name==='grin'?.85:.66+(s[k]-b1[k])*.26)+(wear-.5)*(name==='ring'?1:name==='grin'?1.1:1.7),.3,1.15):1,sp=Math.pow(nh,p.m>.8?26:p.g>1.2?48:16)*(p.m>.8?.62*dirt:p.g*.36)*sh,rm=Math.pow(1-N[2],2)*.10*Math.max(0,N[0]*.6+N[1]*.7);
    const li=(.30+1.28*df*sh)*ao,sc=p.m>.8?[1,.86,.55]:p.g>1.2?[1,.78,.66]:[.8,.68,.5];
    for(let c=0;c<3;c++){let v=p.c[c]*li*dirt+sp*sc[c]+rm*[1,.35,.2][c];v=v/(1+Math.max(0,v-.75)*.6);out[k*4+c]=cl(Math.pow(cl(v),.86))*255}
    out[k*4+3]=cl(p.a)*255}
  fs.writeFileSync(__dirname+`/${name}.raw`,out)}
bake('ring',ring);bake('lid',lid);bake('pup',pup);bake('grin',grin);console.log(W,H);
