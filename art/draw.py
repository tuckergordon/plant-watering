"""Draws the 20 plant pictures into public/art.js, and the Home Screen icon into art/icon.svg. Run: python3 art/draw.py"""
import json, pathlib, re
import math
def P(d,f='none',s='none',w=1,x=''): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
def C(x,y,r,f,x2=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" {x2}/>'
def RR(x,y,w,h,r,f,x2=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {x2}/>'
def T(x,y,a,b,s=1): return f'<g transform="translate({x:.1f} {y:.1f}) rotate({a:.1f}) scale({s})">{b}</g>'
# leaves point up from their base at 0,0
def oval(L,W,f,v='#0003',extra=''): return P(f'M0 0C{-W} {-L*.3} {-W*.8} {-L*.85} 0 {-L}C{W*.8} {-L*.85} {W} {-L*.3} 0 0Z',f)+P(f'M0 0V{-L*.85}','none',v,.8)+extra
def heart(s,f,v='#ffffff66'): return P(f'M0 0C{-s*.3} {s*.25} {-s*.75} {s*.05} {-s*.6} {-s*.45}C{-s*.5} {-s*.8} {-s*.15} {-s} 0 {-s*1.25}C{s*.15} {-s} {s*.5} {-s*.8} {s*.6} {-s*.45}C{s*.75} {s*.05} {s*.3} {s*.25} 0 0Z',f)+P(f'M0 0V{-s*.9}','none',v,.8)
def strap(L,W,f,bend=0,e='none',mid=None):
    o=P(f'M{-W/2} 0Q{-W/2+bend*.2} {-L*.6} {bend} {-L}Q{W/2+bend*.4} {-L*.5} {W/2} 0Z',f,e,.9)
    return o+(P(f'M0 0Q{bend*.3} {-L*.55} {bend} {-L*.93}','none',mid,1.3) if mid else '')
def blade(L,W,b=0):
    o=P(f'M{-W*.35} 0C{-W*.7} {-L*.5} {-W*.5+b*.5} {-L*.8} {b} {-L}C{W*.5+b*.6} {-L*.8} {W*.7} {-L*.5} {W*.35} 0Z','#2f7d4a','#a9c46a',1)
    for i in range(1,int(L/8)): 
        y=-i*8; t=-y/L; cx=b*t*t; q=W*.3
        o+=P(f'M{cx-q:.1f} {y}q{q/2:.1f} -2 {q:.1f} 0t{q:.1f} 0','none','#1c5533',1.1)
    return o
def pot(f,tw=40,bw=30,top=84,bot=112,rim=None,sauc=None,deco='',n='p'):
    a,b,c,d=60-tw/2,60+tw/2,60+bw/2,60-bw/2; sh=f'M{a} {top}H{b}L{c} {bot-3}Q{c-.5} {bot} {c-4} {bot}H{d+4}Q{d+.5} {bot} {d} {bot-3}Z'
    o=f'<clipPath id="{n}"><path d="{sh}"/></clipPath>'+f'<ellipse cx="60" cy="{top}" rx="{tw/2}" ry="3.5" fill="#5b4031"/>'
    o+=P(sh,f)+f'<g clip-path="url(#{n})">{deco}</g>'
    if rim: o+=RR(a-2,top-1,tw+4,7,2,rim)
    if sauc: o+=RR(d-4,bot-2,bw+8,4.5,2,sauc)
    return o
def disco(x,y,r): return C(x,y,r,'#cfd8e3')+P(f'M{x-r} {y}h{2*r}M{x} {y-r}v{2*r}M{x-r*.8} {y-r*.5}h{r*1.6}M{x-r*.8} {y+r*.5}h{r*1.6}','none','#8b9bb0',.7)+C(x-r*.35,y-r*.35,r*.2,'#fff')
def legs(c='#c99a5b'): return P('M48 110L45 119M72 110L75 119','none',c,3.2)
def zz(stems,by=84):
    o=''
    for a,L,b in stems:
        s=P(f'M0 0Q0 {-L*.5} {b} {-L}','none','#6f9b4a',2.4)
        n=int(L/8)
        for i in range(2,n+1):
            t=i/n; x=b*t*t; y=-L*t; k=math.degrees(math.atan2(2*b*t,L)); z=11 if i<n else 9
            s+=T(x,y,k-58,oval(z,4.6,'#2f8a4b'))+T(x,y,k+58,oval(z,4.6,'#3b9c58'))
        s+=T(b,-L,b*.8,oval(9,4,'#5cb873')); o+=T(60,by,a,s)
    return o
def vine(pts,s,cols,bare=0,stem='#6f9b4a'):
    d=f'M{pts[0][0]} {pts[0][1]}'+''.join(f'L{x} {y}' for x,y in pts[1:]); o=P(d,'none',stem,1.8)
    for i,(x,y) in enumerate(pts[1:]):
        if i<bare: continue
        o+=T(x,y,140 if i%2 else 215,heart(s,cols[i%len(cols)]))
    return o
def tuft(x,y,L,cols,n=13,e='none',w=3.2,mid=None):
    return ''.join(T(x,y,-125+250*i/(n-1),strap(L*(1-.12*(i%2)),w,cols[i%len(cols)],(-1 if i<n/2 else 1)*5,e,mid)) for i in range(n))
def frame(inner,x=41,y=88,w=38,h=27): return RR(x,y,w,h,1.5,'#38332f')+RR(x+3,y+3,w-6,h-6,.5,'#dfeaf0')+inner
G={}
# 1 pilea
s=P('M61 84V24','none','#c79a5a',3)
for x,y,r,c in[(36,40,8,'#4aa84f'),(84,38,8.5,'#4aa84f'),(29,58,8.5,'#3f9b48'),(91,57,8.5,'#3f9b48'),(46,26,7,'#66bd5c'),(76,24,7,'#66bd5c'),(60,40,9,'#58b456'),(42,86,6.5,'#c3d65a'),(82,72,8,'#3f9b48')]: s+=P(f'M60 {62 if y<60 else 74}Q{(60+x)/2} {y-3} {x} {y}','none','#9cc27a',1.5)+C(x,y,r,c)+C(x-1,y-1.5,1.3,'#e6f5c8')
G[1]=pot('#fbf6ec',46,38,82,112,deco=RR(30,101,60,5,0,'#e2a98a')+RR(30,106,60,8,0,'#c9776a'),n='c1')+s
def snake(L): return ''.join(T(60+x,85,a,blade(l,w,b)) for x,a,l,w,b in L)
S=[(-9,-17,50,9,-4),(9,18,48,9,5),(-5,-7,66,9,0),(6,7,70,9,2),(0,0,56,10,0),(-11,-32,32,8,-5),(11,33,34,8,5)]
G[2]=P('M46 108L42 119M74 108L78 119','none','#b98547',3.4)+RR(38,105,44,5,2,'#d3a263')+T(0,-6,0,snake(S)+pot('#efe6d6',42,31,84,111,rim='#f8f1e4',n='c2')+P('M42 84q4 -6 8 -1t8 -1t8 1t8 -1t5 3M44 88q-3 4 -2 8M75 87q4 3 2 7','none','#d9b87f',1.3))
G[3]=snake(S)+pot('#e9e2d3',44,36,84,112,n='c3')+disco(76,81,6)+frame(RR(44,104,32,8,0,'#e8d6ac')+f'<ellipse cx="54" cy="101" rx="3" ry="9" fill="#e9b65c"/><ellipse cx="66" cy="101" rx="3" ry="9" fill="#7fa3b5"/>'+P('M54 93v16M66 93v16','none','#fff',.8))
G[4]=legs()+zz([(-34,46,-12),(34,46,12),(-13,58,-5),(14,60,6)],82)+pot('#cf7a4c',44,32,82,110,rim='#dd8c5d',sauc='#b9663b',n='c4')
G[5]=P('M60 84V46','none','#c9ab74',5)+P('M57.5 76h5M57.5 69h5M57.5 62h5','none','#98794a',1)+tuft(60,48,40,['#3b8f4c','#4da35b'],11,w=8,mid='#f6f3d6')+T(60,72,-105,strap(20,5,'#c89a5e',-6))+pot('#3b3d42',46,28,82,106,deco=''.join(P(f'M{x} 82V106','none','#565a61',1.3) for x in range(38,84,4)),n='c5')+P('M50 106H70L76 116H44Z','#3b3d42')+disco(74,79,5.5)
rad=lambda x:''.join(RR(x+i*7,70,5.5,44,2.7,'#c3c7cc') for i in range(3))
ck=''.join(RR(36+i*8,84+j*7,8,7,0,'#c07a4b') for i in range(6) for j in range(4) if (i+j)%2)
pc=['#7fc04a','#a5d055','#5fae4b']
G[6]=rad(4)+T(54,82,-28,heart(15,pc[0]))+T(66,82,25,heart(16,pc[1]))+T(60,78,0,heart(17,pc[2]))+pot('#fff8ee',44,36,84,110,deco=ck,sauc='#c07a4b',n='c6')+vine([(44,83),(36,92),(33,102),(30,113)],9,pc,1)+vine([(76,83),(85,90),(90,99),(97,107),(107,112)],10,pc,0)
def trad(x,y,a,z=15): return T(x,y,a,oval(z,5.5,'#6b3a78','none')+P(f'M-2 -2Q-4.2 {-z*.5} -1 {-z*.85}','none','#c9dccb',2.2)+P(f'M2 -2Q4.2 {-z*.5} 1 {-z*.85}','none','#c9dccb',2.2))
s=P('M50 84Q36 80 32 94T22 110M70 84Q84 78 88 92T96 104','none','#9a4f86',2)
for q in[(40,83,-60),(33,92,-120),(33,92,60),(28,103,-110),(27,103,75),(22,109,-150),(80,82,40),(88,92,110),(88,91,-40),(95,103,150),(95,102,60),(50,82,-25)]: s+=trad(*q)
G[7]=pot('#dcd9d6',40,30,84,110,sauc='#c9c5c1',n='c7')+T(63,83,12,P('M0 0q3 -10 0 -20','none','#a98a6a',1.6)+T(0,-20,60,oval(9,3,'#b79670')))+s+T(108,113,0,P('M-8 3Q-9 -8 0 -8T8 3Z','#f3dcc3','#d8b493',.8)+C(-3,-2,3,'#fff','stroke="#7fc6b8"')+C(-3,-2,1.4,'#222')+RR(-5,3,3,3.5,1,'#f08d8d')+RR(1,3,3,3.5,1,'#f08d8d'))
s=''
for a,L,b in[(-62,38,-14),(62,40,14),(-30,50,-6),(30,48,7),(-6,58,-2),(12,54,2)]: s+=T(60,86,a,strap(L,9,'#5fa777',b,'#478a5f')+''.join(C(b*t*t*.8+(1.5 if k%2 else -1.2),-L*t,.9,'#dff0dc') for k,t in enumerate([.2,.32,.45,.58,.7])))
G[8]=s+pot('#cf7a4c',36,26,86,111,rim='#dd8c5d',sauc='#aeb4ba',n='c8')
G[9]=legs('#e3c28d')+zz([(-20,64,-8),(22,60,9),(1,74,2),(-46,40,-10)],80)+pot('#3a3836',44,36,80,110,n='c9')
s=P('M60 84Q58 50 60 16','none','#8a6a45',3.2)+T(60,8,4,P('M-1.8 0Q-1.5 -8 0 -14Q1.5 -8 1.8 0Z','#c4414b'))
for y,a in[(76,-72),(74,72),(62,-62),(60,64),(48,-55),(45,57),(33,-45),(30,46),(20,-40),(20,44)]: s+=T(60,y,a,oval(26 if y>25 else 18,9,'#2f6b4f' if a<0 else '#3a7a5b','#a5c98c'))
G[10]=s+pot('#e6e2dc',44,34,84,112,rim='#efece7',n='c10')
G[11]=snake([(-4,-6,72,9,-3),(6,8,66,9,3),(0,0,50,11,0),(-9,-26,46,9,-12),(9,28,46,9,14),(-9,-58,36,8,-12),(9,60,38,8,14)])+pot('#5f9ea0',40,30,86,110,deco=''.join(f'<ellipse cx="{x}" cy="112" rx="4" ry="16" fill="#8fb39a"/>' for x in range(40,84,9)),rim='#4d8a8f',sauc='#7a5a44',n='c11')
def sw(x,y,a,z=1): return T(x,y,a,heart(17,'#3f9455','#2b6e3e')+''.join(f'<ellipse cx="{i}" cy="{j}" rx="2.6" ry="1.3" transform="rotate({k} {i} {j})" fill="#fff"/>' for i,j,k in[(-5.2,-5,25),(5.2,-5,-25),(-4.6,-10,30),(4.6,-10,-30),(-2.8,-14.6,40),(2.8,-14.6,-40)]),z)
s=P('M60 84Q50 60 38 50M60 84Q70 56 84 48M60 84Q60 50 60 38M50 84Q34 78 28 92M72 84Q90 78 96 92','none','#6f9b4a',2)
G[12]=s+pot('#b3b4b5',44,34,84,112,sauc='#9b9c9e',n='c12')+sw(38,52,-35)+sw(84,50,35)+sw(60,42,0,1.15)+sw(46,76,-60)+sw(76,75,62)+sw(28,90,215)+sw(97,90,145)
def pray(x,y,a,z=1): return T(x,y,a,oval(26,10,'#2f6a3c','none')+P('M0 -1L-2.5 -5L-1 -7L-3 -11L-1 -13L-2.5 -17L0 -23L2.5 -17L1 -13L3 -11L1 -7L2.5 -5Z','#b5d95b')+P('M0 -5L-6 -9M0 -5L6 -9M0 -11L-6.6 -15M0 -11L6.6 -15M0 -17L-4.6 -20.5M0 -17L4.6 -20.5M0 0V-24','none','#dd4b57',1),z)
G[13]=pot('#c9b8a4',42,34,84,112,n='c13')+''.join(pray(*q) for q in[(50,66,-50),(70,66,50),(56,56,-20),(66,56,22),(60,62,0),(44,82,-85),(76,82,85),(48,84,-125),(72,84,125),(52,80,-60),(68,80,60),(60,82,-22),(61,82,20)])
dash=''.join(RR(39+i*5.5,88+j*11,1.8,7,.9,'#fff') for i in range(9) for j in range(2))
pg=['#4b9f4e','#6fb457']
G[14]=T(56,84,-14,P('M0 0V-20','none','#6f9b4a',2)+T(0,-18,-8,heart(18,pg[1])))+pot('#d3a27f',48,38,84,112,deco=dash,n='c14')+disco(72,80,5.5)+vine([(42,84),(34,92),(31,104),(24,114)],11,pg,0)+vine([(80,84),(87,96),(89,112)],8,pg,5)
def split(x,y,a,z=1):
    d='M0 0'
    L=[(-13,-3),(-5,-7),(-17,-12),(-6,-14),(-17,-22),(-5,-21),(-12,-31),(-3,-27),(0,-38),(3,-27),(12,-31),(5,-21),(17,-22),(6,-14),(17,-12),(5,-7),(13,-3)]
    return T(x,y,a,P(d+''.join(f'L{i} {j}' for i,j in L)+'Z','#4a9c50','#4a9c50',3)+P('M0 0V-32','none','#b9dd8a',1.2),z)
G[15]=P('M60 84Q50 60 34 54M60 84Q72 58 88 54M60 84V44M58 84Q30 74 22 84M62 84Q92 72 100 84','none','#8fc06a',2.6)+split(36,56,-38,.85)+split(86,56,38,.85)+split(60,46,0,1)+split(26,80,-100,.65)+split(95,80,100,.65)+pot('#d98a55',48,34,84,111,rim='#e59c68',sauc='#f4f1ec',n='c15')+P('M62 84q10 -5 18 -1','none','#9b7a5a',1.6)
cane=lambda x1,x2,y:P(f'M{x1} 85Q{(x1+x2)/2-3} {(85+y)/2} {x2} {y}','none','#cdb88f',3.6)
mg=['#3e8a4e','#2f7440','#58a05c']
G[16]=cane(54,38,44)+cane(60,62,28)+cane(67,86,50)+tuft(38,45,23,mg)+tuft(62,29,25,mg)+tuft(86,51,21,mg)+T(40,48,172,strap(20,3,'#e3b23c',3))+T(85,54,186,strap(18,3,'#e3b23c',-3))+pot('#fbfaf7',44,34,84,112,rim='#fff',n='c16')+f'<path d="M38 90Q60 84 82 90" fill="none" stroke="#3f5d46"/>'+C(43,90,1.8,'#ef5a5a')+C(52,88.5,1.8,'#5ab4ef')+C(68,88.5,1.8,'#f3b63f')+C(77,90,1.8,'#e76bc0')
def wav(x,y,a,L=34,f='#3f8a50'): return T(x,y,a,P(f'M0 0Q-7 {-L*.12} -4 {-L*.24}Q-9 {-L*.36} -5 {-L*.5}Q-8 {-L*.62} -4 {-L*.74}Q-4 {-L*.9} 0 {-L}Q4 {-L*.9} 4 {-L*.74}Q8 {-L*.62} 5 {-L*.5}Q9 {-L*.36} 4 {-L*.24}Q7 {-L*.12} 0 0Z',f)+P(f'M0 0V{-L*.9}','none','#0003',1))
s=''
for a,l,f in[(-46,30,'#3f8a50'),(46,30,'#7d3550'),(-30,36,'#7d3550'),(30,36,'#3f8a50'),(-15,42,'#4e9a5b'),(15,42,'#8d3f5b'),(0,44,'#3f8a50')]: s+=T(60,84,a,P(f'M0 0V{-l}','none','#a83a44',1.8)+wav(0,-l+4,0,30,f))
G[17]=RR(40,109,40,6,3,'#d8a968')+s+T(44,84,-120,P('M0 0q-3 -9 1 -18q4 -5 1 -9','none','#c5a26b',2.6))+T(76,84,118,P('M0 0q3 -9 -1 -16q-4 -5 0 -8','none','#c5a26b',2.6))+pot('#93a3b1',42,32,84,110,n='c17')
pk=['#d9788c','#8fae6a','#e8a0a8','#c9657d']
G[18]=cane(56,44,52)+cane(64,74,36)+tuft(44,53,27,pk,15)+tuft(74,37,29,pk,15)+pot('#b5cf3a',50,38,84,112,rim='#c4dc4e',deco=''.join(P(f'M34 {y}l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4','none','#a1ba2c',1.2) for y in(96,103,110)),n='c18')
pb=['#a9d267','#cbe08a','#6fb457']
G[19]=T(66,86,28,P('M0 0V-14','none','#6f9b4a',2)+T(0,-13,0,heart(19,pb[1])))+T(54,86,-24,P('M0 0V-8','none','#6f9b4a',2)+T(0,-7,0,heart(15,pb[0])))+pot('#62b3cc',34,28,86,112,deco=RR(40,106,40,8,0,'#ead9b8'),n='c19')+vine([(45,86),(37,94),(30,104),(20,111)],12,pb,1)+vine([(75,86),(84,93),(91,104),(102,110)],12,pb,1)
ph=['#2f7d46','#3f9455','#357f4b']
G[20]=T(48,40,-35,heart(14,ph[1]))+T(72,40,35,heart(14,ph[0]))+T(60,38,0,heart(16,ph[2]))+pot('#e8e4df',34,26,38,58,n='c20')+RR(10,57,100,6,1.5,'#ddd3c6')+vine([(46,40),(36,50),(33,66),(37,80),(31,94),(36,108)],11,ph)+vine([(74,40),(85,50),(87,66),(82,80),(88,94)],11,ph)+vine([(54,41),(52,66),(59,80),(56,95)],10,ph,1)+RR(98,86,6,28,1,'#4e7fae')+RR(105,90,6,24,1,'#c24d43')+RR(10,114,104,3,1,'#ddd3c6')

# Home Screen icon: plant 3 with a bigger disco ball and photo so they show at small sizes, plus a spiral seashell
photo=RR(40,85,40,30,2,'#38332f')+RR(43.5,88.5,33,23,.5,'#dfeaf0')+RR(43.5,103,33,8.5,0,'#e8d6ac')+''.join(f'<ellipse cx="{x}" cy="100" rx="4" ry="10" fill="{c}"/>'+P(f'M{x} 91.5v17','none','#fff',1) for x,c in[(53,'#e9a23c'),(67,'#4f8fb0')])
plant=snake(S)+pot('#fbf6ec',46,38,82,113,n='i3')+photo+disco(83,77,10)
shell=P('M-17 13C-23 -4 -12 -18 3 -17C17 -16 23 -4 18 7C16 11 13 13 9 13Z','#4fb3ad')+P('M-17 13C-20 5 -18 -2 -14 -7C-8 -4 -5 5 -7 13Z','#ff8a6b')+P('M-3 11C-4 -1 2 -9 9 -7C16 -5 15 5 9 5C4 5 4 -1 8 -1','none','#e9fbf6',3)
icon=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" fill="#ffe588"/>{T(-14,-8,0,plant,1.5)}{T(145,151,0,shell,1.1)}</svg>'

short = lambda v: re.sub(r'\d+\.\d{2,}', lambda m: f'{float(m[0]):.1f}', v)
art = json.dumps({k: short(v) for k, v in G.items()}).replace('<', '\u003c')
pathlib.Path(__file__).resolve().parent.parent.joinpath('public/art.js').write_text(
    f'// Generated by art/draw.py\nexport const ART={art};\n')
pathlib.Path(__file__).resolve().parent.joinpath('icon.svg').write_text(short(icon).replace('><', '>\n<') + '\n')
