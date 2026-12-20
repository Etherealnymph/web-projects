"""Draw all PocketArcade covers in resolution-independent SVG coordinates."""
from pathlib import Path
from math import sin,cos,tau,pi
from random import Random
from html import escape
import json,os,re
os.chdir(Path(__file__).resolve().parents[1])
out=Path('web/covers')
out.mkdir(exist_ok=True)
catalog=json.loads(Path('web/catalog.js').read_text(encoding='utf8').split('catalog=')[1].split(';')[0])
ink='#202242';white='#fffaf2';gold='#ffd862';coral='#ff565d';teal='#3ae0b7';blue='#539afc'
def n(x):return str(round(x,2)).removesuffix('.0') if isinstance(x,float) else str(x)
def rep(num,fn):return ''.join(fn(i) for i in range(num))
def op(f):return f' opacity="{f}"'
def g(body,x=0,y=0,a=0,s=1,more=''):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({a}) scale({s})"{more}>{body}</g>'
def style(c,b,w):return ' fill="'+c+'"'+(f' stroke="{b}" stroke-width="{n(w)}"' if b else '')
def circle(x,y,r,c,b='',w=2):return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}"{style(c,b,w)}/>'
def oval(x,y,rx,ry,c,b='',w=2):return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(rx)}" ry="{n(ry)}"{style(c,b,w)}/>'
def box(x,y,w,h,c,r=0,b='',sw=2):return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(r)}"{style(c,b,sw)}/>'
def p(k,c,b='',w=2):return f'<path d="{k}"{style(c,b,w)}/>'
def l(k,c=ink,w=3):return p(k,'none',c,w)
def line(x,y,a,b,c=ink,w=3):return l(f'M{n(x)} {n(y)}L{n(a)} {n(b)}',c,w)
def t(x,y,label,c=white,sz=28,weight=800):return f'<text x="{x}" y="{y}" font-size="{sz}" font-weight="{weight}" text-anchor="middle" font-family="Segoe UI,Arial,Microsoft YaHei,sans-serif" fill="{c}">{escape(str(label))}</text>'
def draw(pts,c,b='',w=2):return p('M'+' '.join(n(x)+','+n(y) for x,y in pts)+'Z',c,b,w)
def polygon(x,y,r,k,c,b='',w=2,a=-pi/2):return draw([(x+r*cos(a+i*tau/k),y+r*sin(a+i*tau/k))for i in range(k)],c,b,w)
def star(x,y,r,c=gold):return draw([(x+sin(i*tau/10)*r*(.5 if i%2 else 1),y-cos(i*tau/10)*r*(.5 if i%2 else 1))for i in range(10)],c)
def spark(x,y,r=8,c=white):return g(p('M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z',c),x,y,0,r/10)
def grad(*colors,rad=False):
    key=(colors,rad)
    if key not in shades:
        name='g'+str(len(shades))
        tag='radialGradient' if rad else 'linearGradient'
        attr='cx="34%" cy="24%" r="77%"' if rad else 'x1="0" x2="0.24" y2="1"'
        stops=''.join(f'<stop offset="{i/(len(colors)-1):.2f}" stop-color="{v[:7]}" stop-opacity="{int(v[7:9],16)/255:.2f}"/>' if len(v)==9 else f'<stop offset="{i/(len(colors)-1):.2f}" stop-color="{v}"/>' for i,v in enumerate(colors))
        defs.append(f'<{tag} id="{name}" {attr}>{stops}</{tag}>')
        shades[key]='url(#'+name+')'
    return shades[key]
def reset(seed):
    global shades,defs,rng
    shades={};defs=[];rng=Random(seed)
def emit(name,body,hero=False):
    wh='1200 280' if hero else '312 186'
    svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+wh+'" preserveAspectRatio="xMidYMid slice" stroke-linecap="round" stroke-linejoin="round"><defs>'+''.join(defs)+'</defs>'+body+'</svg>'
    (out/(name+'.svg')).write_text(svg,encoding='utf8')
palettes={
 'sky':('#247ed6','#65d6ff','#bfedff'),'sea':('#0c3b89','#117ecc','#48dec9'),
 'berry':('#873295','#e45292','#ffa97e'),'leaf':('#086663','#20b78f','#b1ea75'),
 'night':('#211951','#4a40a3','#aa74ef'),'sun':('#ff8463','#ffb850','#ffe597'),
 'red':('#ae2650','#f55a63','#ffaf54'),'mint':('#299eaa','#56dcc3','#b7fcdd'),
 'blue':('#293a91','#5276e7','#6cc9ff'),'plum':('#51269d','#8a60e2','#f593cc'),
 'dawn':('#274482','#8980e4','#ffa87f'),'gold':('#d97739','#ffbb65','#ffeca5'),
 'ice':('#3e72b7','#65b3e9','#d7fcff'),'grass':('#28937e','#72c464','#d6ed88')}
def backdrop(pal):
    c=palettes[pal]
    s=box(0,0,312,186,grad(*c))
    s+=g(rep(6,lambda i:circle(4+i*62,rng.choice((28,160,117)),rng.randint(20,72),'#ffffff')),more=op(.068))
    s+=g(rep(18,lambda i:circle(rng.randrange(310),rng.randrange(186),rng.choice([1.4,1.8,2.6,4]),white)),more=op(.34))
    return s
def landscape(pal):
    s=backdrop(pal)
    s+=circle(233,60,33,grad('#fffadd','#ffd163'))
    s+=g(p('M-10 80Q5 60 37 65Q55 29 91 54Q96 69 132 80Z M189 99Q221 67 249 83Q274 40 324 56V99Z',white),more=op(.8))
    s+=p('M0 116Q70 62 167 126Q260 79 312 113V190H0Z',grad('#7cce78','#21ad83'))
    return s+p('M0 146Q68 115 144 145Q225 159 312 125V186H0Z',grad('#5abe73','#117a6a'))
def frame(body):return body+spark(38,57,10)+spark(267,117,11,'#fff7bd')+spark(57,139,5)+spark(237,34,6)
def save(name,pal,body,bg=None):
    scene=bg if bg is not None else backdrop(pal)
    emit(name,frame(scene+g(body,156,93)))
def shine(x,y,r):return g(oval(-.3*r,-.47*r,.27*r,.13*r,white),x,y,-11,1,op(.68))
def disc(x,y,r,c=gold,shade='#da5527',edge='#ffc784'):
    return circle(x,y+3,r,'#3f245b')+circle(x,y,r,grad(c,shade,rad=True),edge,1.5)+shine(x,y,r)
def stone(x,y,r,black=True,tilt=1):
    color=grad('#697394','#202846','#060b23',rad=True) if black else grad('#ffffff','#fff8e8','#b9c6df',rad=True)
    rim='#101024' if black else '#b7bbd0'
    return g(oval(2,5,r+1,r*tilt+2,'#4c2a36')+oval(0,2,r,r*tilt,rim)+oval(0,-1,r,r*tilt,color)+g(oval(-.31*r,-.49*r*tilt,.33*r,.13*r*tilt,white),0,0,-17,1,op(.4 if black else .94)),x,y)
def board(x,y,w,h,step,flat=False):
    s=box(x,y+9,w,h,'#733737',12)+box(x,y+5,w,h,'#bc613b',12)+box(x,y,w,h,grad('#ffde9f','#f4ad60','#ed864c'),12,'#fff0ae',3)
    s+=g(rep(int(h/15),lambda i:l(f'M{x+4} {y+8+i*15}q{w*.3} -7 {w*.5} 0t{w*.5-8} 0','#ae5526',1.8)),more=op(.2))
    return s+g(rep(int(w//step),lambda i:line(x+step/2+i*step,y+step/2,x+step/2+i*step,y+h-step/2,'#884627',1.5))+rep(int(h//step),lambda i:line(x+step/2,y+step/2+i*step,x+w-step/2,y+step/2+i*step,'#884627',1.5)),more=op(.9))
def hero_land():
    s=box(0,0,1200,280,grad('#16204f','#4549a2','#dc85ae','#ffd896'))
    s+=g(rep(95,lambda i:circle(rng.randint(0,1200),rng.randint(0,150),rng.random()*1.6+.4,white)),more=op(.56))
    s+=circle(952,82,152,grad('#ffd7a8a9','#ffbd9a00',rad=True))+circle(952,82,68,grad('#fffbe2','#ffd698','#ff9997'))
    for y,x,w in [(71,1030,100),(97,952,180),(119,832,161),(44,1120,63),(140,1070,132)]:
        s+=g(oval(x,y,w,2.6,'#ffe2be'),more=op(.6))
    for i,(c,h) in enumerate([('#855fa6',116),('#554692',158),('#333878',190),('#222553',239)]):
        pts=[(x,h+rng.randint(-20,35)-abs(sin((x+i*110)/125))*31)for x in range(-15,1260,37)]
        s+=draw(pts+[(1245,300),(-15,300)],c)
        if i in [1,2]:
            s+=g(rep(11,lambda j:oval(rng.randrange(1200),h+20+rng.randrange(28),rng.randrange(60,220),rng.randrange(2,9),'#f8c8fe')),more=op(.19))
    s+=p('M1200 36Q1168 58 1150 101T1099 163Q1117 128 1130 94L1066 88Q1122 84 1143 65Q1168 40 1200 15Z M1200 119Q1142 126 1110 174Q1164 132 1200 144Z','#1f214d')
    for x,y in [(1178,15),(1196,87),(1096,49),(1068,83),(1150,117),(1162,147),(1179,196),(1102,100),(1173,230),(1191,55)]:
        s+=g(oval(0,0,56,13,'#23214b')+oval(18,-9,45,8,'#252553')+oval(-26,-8,25,9,'#31295c'),x,y,-12)
    for x,y in [(994,50),(1038,30),(1028,59),(862,24)]:
        s+=g(l('M-11 -4Q-4 -4 0 2Q3 -5 12 -5','#573960',2),x,y,-12)
    for x,y in [(1132,34),(873,21),(1091,179),(530,83),(565,209),(1184,98),(1007,147),(516,181),(1073,241),(477,153),(728,238),(1112,206),(469,66)]:
        s+=g(p('M-9 0Q0-9 10 0Q1 6-9 0Z',grad('#ffbec4','#fe7d85')),x,y,rng.randrange(180),1.35)
    return s
def fade():
    defs.append('<linearGradient id="dim"><stop stop-color="#171d50"/><stop offset=".29" stop-color="#252763" stop-opacity=".9"/><stop offset=".58" stop-color="#282964" stop-opacity="0"/></linearGradient>')
    return box(0,0,1200,280,'url(#dim)')
def phase_cover():
    """The cardinal mines cancel at the centre. Each corner sees orthogonal units."""
    reset('phase')
    # Direction on the complex plane, border, light, base and shadow.
    palette={
        '+1':(1,0,'#a5fffa','#48f8ff','#078bc8','#133d96'),
        '-1':(-1,0,'#e9ceff','#c69bff','#814ae7','#4121a4'),
        '+i':(0,-1,'#ffd0e6','#ff95d8','#ef358e','#96196a'),
        '-i':(0,1,'#fff0b6','#ffcd67','#f08023','#b13728')
    }
    def charge(symbol):
        _,_,rim,light,base,dark=palette[symbol]
        shell=g(circle(0,0,29,light),more=op(.13))
        shell+=rep(4,lambda i:g(line(0,-17,0,-25,dark,7)+circle(0,-25,3.2,rim),a=45+i*90))
        shell+=circle(0,1.5,21.6,dark)+circle(0,0,21,grad(light,base,dark,rad=True),rim,1.65)
        shell+=g(l('M-15-9Q-10-17-1-17',white,2.6)+circle(3,-17,1.15,white),more=op(.79))
        # Mathematical symbols are vector paths, so even the tiny room thumbnail
        # does not depend on the Android or Windows math fonts installed.
        mark='M-13 1H-2'+('M-7.5-4.5V6.5' if symbol[0]=='+' else '')
        if symbol[1]=='1':
            mark+='M4-4L9-8V9M4 9H14'
        else:
            mark+='M5-1Q10-4 9-1L6 7Q5 11 12 8'
        def glyph(col):
            return l(mark,col,3.8)+(circle(10,-7.8,2.3,col) if symbol[1]=='i' else '')
        return shell+g(glyph(dark),0,1.6)+glyph('#ffffff')
    def grid():
        outer=box(-80,-76,160,160,'#110f44',15,'#0c123f',2)
        outer+=box(-80,-78,160,160,grad('#4e56ac','#29197d'),15,'#6967ea',2)
        outer+=box(-80,-80,160,160,grad('#324787','#202058','#2f226d'),15,'#9bafff',2)
        clues=''
        for u in range(-1,2):
            for v in range(-1,2):
                corner=u*v!=0
                top=grad('#485da8','#303574') if corner else grad('#122056','#17113b')
                tile=box(-24,-22,48,48,'#12113b',8)+box(-24,-24,48,48,top,8,'#6b76c8' if corner else '#514986',1.1)
                if corner:
                    tile+=l('M-18 2L-14 1L-10 10L-4-12H17','#aef1ff',2.8)
                    tile+=l('M1 0C2-8 16-8 13 1Q12 4 1 10H14','#f0faff',3.2)
                elif not(u or v):
                    tile+=box(-23,-23,46,46,grad('#2b397f','#201e62'),8,'#8bdfff',1.9)
                    tile+=oval(0,1,9.5,13,'none','#161448',6)+oval(0,0,9.5,13,'none','#fffbd3',5)
                    tile+=spark(15,-14,4.3,'#bff9ff')
                outer+=g(tile,u*51,v*51)
        for symbol,(dx,dy,*_) in palette.items():
            clues+=g(charge(symbol),dx*51,dy*51)
        return outer+clues
    def pulse(large):
        width,height=(1200,280) if large else (312,186)
        cx,cy,scale=(813,137,1.46) if large else (156,91,1)
        s=box(0,0,width,height,grad('#151449','#273382','#532f9d'))
        # A field of phase waves, crossed by the orbits of the four charges.
        waves=rep(5,lambda i:g(l('M-460 50Q-370-84-264 0T-48 0T168 0T384 0T600 0','#91cbff',1.5),-12*i,8*i))
        s+=g(waves,cx,cy-60,0,scale,op(.14))
        halo=circle(0,0,190,grad('#715cf5','#4568dd88','#4151df00',rad=True))
        for symbol,(dx,dy,_,light,*_) in palette.items():
            halo+=circle(dx*102,dy*92,84,grad(light+'69',light+'00',rad=True))
        for tilt in (-19,19):
            halo+=g(oval(0,0,172,53,'none','#9099ff',1.5),a=tilt,more=op(.59))
        halo+=g(oval(0,0,199,61,'none','#66dfff',1.2),a=-19,more=op(.38))
        s+=g(halo,cx,cy,0,scale)
        s+=g(rep(86 if large else 28,lambda i:circle(rng.randrange(width),rng.randrange(height),rng.random()*1.5+.5,'#f6f4ff')),more=op(.57))
        if large:
            compass=circle(0,0,49,'#201d63','#879dff',2)+circle(0,0,35,'none','#6d78c7',1)
            compass+=circle(0,0,5,white)
            for _,(dx,dy,rim,light,*_) in palette.items():
                compass+=line(dx*8,dy*8,dx*42,dy*42,light,4)
                compass+=draw([(dx*56,dy*56),(dx*38-7*dy,dy*38+7*dx),(dx*38+7*dy,dy*38-7*dx)],rim)
            s+=g(compass,564,161,-14,1.02)
            probe=line(23,26,61,68,'#141343',21)+line(31,35,61,68,'#ffc558',16)
            probe+=line(32,33,60,64,'#fff7bc',4)
            probe+=circle(0,0,40,grad('#63ccfc','#403cb4','#1a1b5b',rad=True),'#161843',8)
            probe+=circle(0,0,40,'none','#a3efff',4)
            probe+=circle(0,0,18,'none','#8cefff',2)+l('M-25 0H-12M12 0H25M0-25V-12M0 12V25',white,3)
            probe+=spark(0,0,9,'#fff6ae')+l('M-26-15Q-20-26-10-28','#d1f9ff',4)
            s+=g(probe,1051,96,7)
        s+=g(oval(1,77,94,10,'#0d1042'),cx,cy,-7,scale,op(.58))+g(grid(),cx,cy,-7,scale)
        for x,y,r,col in [(-112,-36,11,'#d4cbff'),(-105,36,5,white),(105,22,12,'#9ffff9'),(96,-42,6,white),(-73,-68,7,white),(59,69,7,'#fff3b5')]:
            s+=spark(cx+x*scale,cy+y*scale,scale*r,col)
        return s
    emit('phase',pulse(False))
    emit('hero-phase',pulse(True)+fade(),True)
phase_cover()
def gomoku():
    reset('gomoku')
    s=hero_land()
    s+=oval(810,271,283,37,'#27204c')
    mat='matrix(.94 .19 -.53 .51 820 156)'
    grid=board(-195,-165,390,330,30)
    # Multiple lacquered layers form the edge of the board.
    for dy,c in [(23,'#54203e'),(17,'#a14636'),(9,'#cc6236')]:
        s+=g('<g transform="'+mat+'">'+box(-195,-165,390,330,c,12)+'</g>',0,dy)
    s+='<g transform="'+mat+'">'+grid+'</g>'
    def pt(u,v):return (820+.94*u*30-.53*v*30,156+.19*u*30+.51*v*30)
    pieces=[(i,0,1)for i in range(-2,3)]+[(2,-1,0),(1,-2,1),(0,-2,0),(-1,-2,1),(-2,-1,0),(-3,-1,0),(1,1,0),(-1,1,0),(-2,2,1),(0,2,0),(3,1,1),(3,-2,0),(4,-1,0),(4,-3,1),(-4,1,1),(1,3,1),(-4,2,0)]
    for u,v,b in sorted(pieces,key=lambda z:pt(*z[:2])[1]):
        x,y=pt(u,v)
        s+=g(oval(x+6,y+4,17,8,'#6f3033'),more=op(.51))+stone(x,y-7,15,b,.73)
    for w,c,a in [(18,'#ff9846',.28),(9,'#ffb936',.71),(3,'#fffcca',1)]:
        x,y=pt(-2,0);a1,b=pt(2,0)
        s+=g(line(x,y-9,a1,b-9,c,w),more=op(a))
    for i in range(-2,3):
        x,y=pt(i,0);s+=spark(x,y-9,11 if abs(i)==2 else 7,'#fff9ca')
    s+=g(stone(0,0,42,True,.79),550,202,-24)+g(stone(0,0,29,False,.78),1084,97,31)
    for x,y in [(538,137),(613,89),(1104,204),(1004,83),(505,227),(728,54),(1148,186)]:s+=spark(x,y,6,'#fffbc3')
    emit('hero-gomoku',s+fade(),True)
    reset('gomoku-card')
    bg=g(board(-180,-138,360,276,46),156,93,-12,1.22)
    stones=''.join(stone(u*46,v*46,21,b)for u,v,b in [(0,0,1),(1,-1,1),(-1,1,1),(1,0,0),(0,-1,0),(-1,-1,1),(-2,0,0),(0,1,0),(2,-1,0),(2,1,1)])
    save('gomoku','gold',g(stones,0,0,-12,1.22),bg)
gomoku()
def jewel(i,x=0,y=0,s=1):
    light,dark,deep=[('#86f9fc','#10addd','#2263be'),('#ffb4c8','#fe365e','#9b1256'),('#fffbaa','#ffc022','#e06b1c'),('#a7ffa7','#15d989','#08798a'),('#e5abff','#a952ff','#6731ce'),('#ffc47f','#ff7247','#be3643')][i%6]
    k=[5,4,6,8,3,7][i%6]
    a=pi/2 if i==0 else -pi/2
    outer=[(33*cos(a+j*tau/k),33*sin(a+j*tau/k))for j in range(k)]
    inner=[(u*.62,v*.58-2)for u,v in outer]
    gem=draw(outer,deep,'#fffbde',3)
    for j in range(k):gem+=draw([outer[j-1],outer[j],inner[j],inner[j-1]],[light,dark,deep,dark][j%4])
    return g(gem+draw(inner,grad(light,dark))+spark(-10,-11,7),x,y,0,s)
def clover(x,y,r=1,c=teal):
    return g(rep(4,lambda i:g(oval(0,-10,8,12,c),a=90*i))+circle(0,0,4,gold),x,y,15,r)
def suit(k,c):
    return [p('M0 21C-4 14-25 2-20-11C-16-22-5-22 0-12C6-22 18-22 21-10Q25 1 0 21',c),
        p('M0-24C-7-15-27-2-20 10Q-13 21-3 9L-8 22H8L3 9Q13 21 20 10C27-2 7-15 0-24Z',c),
        draw([(0,-24),(17,0),(0,24),(-17,0)],c),clover(0,0,1,c)][k%4]
def card(x=0,y=0,a=0,k=1,v='A',sz=1):
    c='#e13055' if k%2==0 else '#192b50'
    body=box(-40,-56,80,116,'#13274a',9)+box(-40,-58,80,114,grad('#ffffff','#fff5e5'),9,'#c9d8de',2)
    if k==4:
        body+=box(-34,-52,68,102,grad('#8e77ff','#5341c4'),6)+rep(6,lambda i:polygon(0,0,11+i*5,4,'none','#c5bcfd',1))+star(0,0,18)
    else:
        body+=t(-26,-33,v,c,20)+g(suit(k,c),-26,-22,0,.24)+g(suit(k,c),0,2,0,1.19)+g(t(0,0,v,c,20),26,32,180)
    return g(body,x,y,a,sz)
def mine(x=0,y=0,s=1):
    body=rep(8,lambda i:g(box(-5,-63,10,34,'#22203e',4)+circle(0,-62,7,'#20203f'),a=i*45))
    body+=circle(0,0,48,grad('#697291','#24203e','#0f142e',rad=True),'#131734',3)
    return g(body+g(oval(-6,-30,17,7,'#e4eeff'),a=-31)+circle(-33,-7,4,'#afcafa')+spark(25,22,5),x,y,0,s)
def flag():
    return l('M-4 43V-46','#292544',6)+circle(-4,-46,6,gold)+p('M-4-43Q-34-51-60-17Q-45-24-4-8Z',grad('#ff8380','#f12454','#c11464'),'#941d4e',2)+l('M-13-35Q-23-37-38-30','#ffbb94',4)
def ship():
    bits=p('M-57-14Q-78-16-126 0Q-85 18-55 14Z',grad('#ff8435','#ffd86d','#ff5058'))+p('M-51-10L-98 0L-51 11Z','#fffde0')
    bits+=p('M-55-21L-77-65Q-30-65 4-29L17 30Q-28 66-78 65L-53 19Z',grad('#ff8661','#ff4c49','#c42459'),'#392251',3)
    bits+=box(-74,-20,33,40,grad('#6e72be','#3e3d8a'),8,ink,3)+box(-76,-19,8,38,'#7dedff',4)
    bits+=p('M-55-24Q17-46 82 0Q27 49-55 24L-64 0Z',grad('#fffef1','#e5f1ff','#9e9cde'),'#2e2359',3)
    bits+=p('M42-22Q73-12 83 0Q70 11 42 21Q54 0 42-22',grad('#ff8e5e','#ec3456'))
    bits+=p('M-80 0Q-48-18-9 0Q-56 16-80 0Z',grad('#fb7f55','#d42356'))
    return bits+circle(12,0,21,grad('#a4fff9','#27c1f6','#3852be',rad=True),'#444079',5)+shine(12,0,18)
def apple(x=0,y=0,s=1):
    return g(l('M0-15Q-6-24 3-32','#603539',4)+p('M0-23Q3-37 21-32Q16-21 0-23','#98f15f')+p('M0-17C-30-30-32 2-19 18Q-12 29 0 23Q16 29 23 8C30-7 23-27 0-17',grad('#ffba5a','#ff4f46','#c01b57',rad=True),'#ad2242',2)+shine(-4,-1,20),x,y,0,s)
def ball(x=0,y=0,s=1,k=0):
    if k==0:
        body=disc(0,0,35,'#fff','#bdcbe3','#fff')+polygon(0,0,12,5,ink)
        body+=rep(5,lambda i:g(p('M-12-31L0-22L12-31Q0-38-12-31',ink)+line(0,-8,0,-26,ink,2),a=i*72))
    else:
        body=disc(0,0,35,'#ffce61','#e14a25','#9d363b')+l('M-35 0H35M0-35V35M-21-28Q6 0-21 28M21-28Q-6 0 21 28','#622838',3)
    return g(body,x,y,-18,s)
def wheel(x,y,r):return circle(x,y,r,ink)+circle(x,y,r*.61,'#9598c0')+circle(x,y,r*.32,ink)
def car(c,sh):
    return wheel(-41,30,16)+wheel(41,30,16)+p('M-62 29Q-71 0-46-3L-27-32Q-25-37 28-32L47-7Q72-3 64 29Z',grad(c,sh),ink,3)+p('M-32-5L-20-26H21L34-5Z',grad('#b3f6ff','#5e77ae'),ink,4)+box(-57,5,22,8,'#ffe78c',4)+box(34,5,22,8,'#ffe78c',4)+box(-19,12,38,13,ink,7)+box(-8,15,16,4,white,2)
def pathdots():
    return g(rep(5,lambda i:line(-95+i*49,0,-74+i*49,0,white,4)),0,0,0,1,op(.8))
def skyspace():
    return backdrop('night')+g(rep(29,lambda i:spark(rng.randrange(312),rng.randrange(186),rng.randrange(2,6))),more=op(.65))
def planet(x,y,r):
    return g(circle(0,0,45,grad('#ffd670','#fb8952','#e83d85',rad=True))+l('M-44-10C-126 1-19 23 60 5Q94-6 43-11','#ffda88',9)+l('M-43-9C-96 7-10 19 57 5Q88-5 43-9','#fff3a9',3)+shine(0,0,45),x,y,-20,r/45)
def blast(x,y,r,colors):
    return g(rep(12,lambda i:g(draw([(0,0),(-27,-r),(35,-r)],colors[i%len(colors)]),a=30*i)),x,y,0,1,op(.13))
def hero(key,body,pal):
    s=box(0,0,1200,280,grad(*palettes[pal]))
    s+=g(rep(104,lambda i:circle(rng.randint(90,1200),rng.randrange(280),rng.random()*2.8+.6,white)),more=op(.48))
    s+=g(rep(10,lambda i:oval(rng.randrange(1200),260+rng.randrange(90),rng.randrange(90,240),rng.randrange(50,130),'#142560')),more=op(.23))
    if key=='stars':s+=planet(1048,89,65)+planet(550,62,22)
    for x,y in [(560,81),(732,51),(1042,196),(938,40),(1110,140),(450,116),(615,229),(938,246)]:
        s+=spark(x,y,10)
    emit('hero-'+key,s+g(body,800,138,0,1.65)+fade(),True)
reset('stars')
save('stars','night',g(ship(),7,3,-23,.97),skyspace()+planet(247,41,33))
hero('stars',g(ship(),0,0,-19,1.14),'night')
reset('mines')
field=rep(2,lambda j:rep(9,lambda i:box(-20+40*i,115+j*40,38,37,grad('#f8fbff','#a7cbe2'),5)+t(40*i,144+j*40,(i+j)%3+1,['#4473c6','#158d79','#d3445d'][(i+j)%3],26)))
body=g(flag(),-26,-14,0,1.25)+mine(32,0,.97)
save('mines','sky',body,landscape('sky')+field)
hero('mines',body,'blue')
reset('spider')
body=card(-50,8,-20,0,'A')+card(51,9,20,2,'Q')+card(0,-9,-2,1,'K',1.08)
save('spider','leaf',body)
hero('spider',body,'leaf')
reset('gems')
body=jewel(3,-54,17,1.26)+jewel(0,51,14,1.26)+jewel(2,0,-10,1.89)+spark(28,-54,14)
save('gems','plum',body)
hero('gems',body,'plum')
reset('snake')
body=l('M-108 36H-20Q-1 36-1 17V-17','#126748',43)+l('M-108 32H-20Q-1 32-1 13V-21','#94d935',35)+l('M-102 22H-36','#cdf979',6)
body+=box(-37,-57,87,66,grad('#e1ff66','#60c838'),28,'#14614b',4)
for x in (-8,27):body+=oval(x,-29,12,16,white)+oval(x+4,-27,7,10,ink)+circle(x+3,-32,3,white)
body+=l('M8-8Q20 0 30-9',ink,3)+apple(87,4,1.15)
save('snake','leaf',body,landscape('sky'))
reset('race')
bg=backdrop('dawn')+circle(156,77,59,grad('#fff4a3','#ff795b'))+p('M0 134L105 80L193 120L233 83L312 106V186H0Z','#5b457c')
bg+=p('M-10 186L123 106H183L322 186Z','#30294b')+l('M21 185L133 106M180 106L289 186','#ffcca5',6)
save('race','night',g(car('#ff7658','#e32149'),0,23,-4,1.26),bg)
reset('memory')
save('memory','berry',card(-39,0,-13,4)+card(40,-1,13,0))
reset('freecell')
save('freecell','blue',card(-31,4,-17,1,'A')+card(32,-2,14,0,'A')+disc(0,40,21)+star(0,40,13,white))
reset('klondike')
save('klondike','plum',card(-51,3,-20,4)+card(-19,-5,-5,1,'K')+card(17,-2,9,0,'Q')+card(53,8,20,1,'J'))
reset('pyramid')
save('pyramid','gold',card(0,-34,0,2,'K',.8)+card(-35,28,-5,1,'6',.8)+card(35,28,5,0,'7',.8))
reset('trisuits')
save('trisuits','sky',card(-63,-19,-10,0,'3',.69)+card(0,-28,3,1,'7',.69)+card(65,-18,10,2,'9',.69)+card(25,33,7,1,'8',.71)+card(-30,30,-7,0,'5',.71))
for name,pal,pairs in [('blackjack','leaf',[(1,'A'),(0,'K')]),('sevens','red',[(1,'7'),(0,'7'),(2,'7')]),('war','plum',[(1,'3'),(0,'4'),(1,'5'),(2,'6'),(1,'7')]),('golf','mint',[(1,'8'),(0,'9')])]:
    reset(name)
    s=rep(len(pairs),lambda i:card((i-(len(pairs)-1)/2)*(65 if len(pairs)==2 else 39),7*(i%2),(i-(len(pairs)-1)/2)*13,*pairs[i]))
    if name=='blackjack':s+=disc(54,30,31)+t(54,40,21,'#a33628',30)
    if name=='golf':s+=g(flag(),68,5,0,.86)
    save(name,pal,s)

def slab(x,y,w,h,c,shade='#342b67',label='',txt=ink,fs=25):
    return box(x-w/2,y-h/2+4,w,h,shade,7)+box(x-w/2,y-h/2,w,h,c,7)+l(f'M{x-w/2+6} {y-h/2+5}h{w-12}','#ffffff',1.4)+(t(x,y+fs*.35,label,txt,fs) if label!='' else '')
def smallgrid(s,palette,grid=3,w=44,fg=ink):
    return rep(len(s),lambda i:slab((i%grid-(grid-1)/2)*w,(i//grid-(len(s)//grid-1)/2)*w,w-3,w-5,palette[i%len(palette)],'#303362',s[i],fg))
for name,pal,nums,cs,fg in [
    ('sudoku','sky','8 5 371 9',[white,'#a7ddff',white,'#bceaff'], '#245098'),
    ('slide','red','12348576 ',[gold,'#fff1a3'],'#963b3e'),
    ('binary','night','011100110',['#284473','#3079b9'],white),
    ('kakuro','sea',['','10','12','8','3','5','14','7','7'],['#6889c3','#78aff7','#79aff6','#78aff7',white,white,'#79aff6',white,white],ink),
    ('sums','berry','358621492',[white,'#b6ffdb','#fff6df','#fae479'],ink),
    ('futoshiki','plum','3>1  22<3',[white,'#d4cbff',white],ink)]:
    reset(name)
    save(name,pal,g(smallgrid(nums,cs,3,45,fg),0,0,-6))
for name,pal,k in [('nonogram','berry','0101011111111110111000100'),('lights','blue','010111010'),('flood','leaf','0011201111221332443323155'),('crossflip','plum','0011001100110011'),('blocks','night','0020000222231103113331004'),('island','sky','0100111011000000011100101')]:
    reset(name)
    w=int(len(k)**.5)
    tw=142/w
    colors={'nonogram':['#fff6ee','#fe4267'],'lights':['#343368','#ffe75b'],'flood':[blue,coral,gold,teal,'#9b60e2','#ef9f4f'],'crossflip':['#ffcb5b','#b9a4ff'],'blocks':['#343361','#47ddbd','#ffbb32','#ff576e','#9071ff'],'island':['#276ac0','#a7e280']}[name]
    body=box(-78,-76,156,158,'#272955',13)+rep(len(k),lambda i:box(-70+i%w*tw,-70+i//w*tw,tw-3,tw-3,colors[int(k[i])],5))
    if name=='island':body+=t(-33,-27,4,ink,20)+t(40,44,5,ink,20)
    if name=='lights':body+=spark(0,0,20)
    if name=='blocks':body+=g(slab(0,0,27,26,coral)+slab(29,0,27,26,coral)+slab(0,-29,27,26,coral),70,-32,12)
    save(name,pal,g(body,0,0,-7 if name not in ('lights','nonogram') else 0))
reset('target24')
save('target24','red',g(slab(-59,-25,65,70,white,ink,6,ink,38),a=-10)+g(slab(55,-24,65,70,gold,ink,4,ink,38),a=12)+slab(0,25,100,72,teal,ink,24,ink,54)+t(0,-20,'×',white,35))
reset('merge')
save('merge','blue',g(slab(-54,-13,69,72,'#39cdec',ink,'2',white,42),a=-12)+g(slab(55,-15,69,72,teal,ink,'4',white,42),a=14)+slab(0,20,86,89,'#ffb63b','#9c4d35','8',white,57))
reset('idioms')
save('idioms','gold',g(smallgrid('一心一意',[white,'#f7bb8b','#9ef2d4',white],2,66,'#743839'),a=-7))
reset('domino')
save('domino','leaf',rep(2,lambda i:g(slab(0,0,68,126,white)+line(-29,0,29,0)+rep(5,lambda j:circle([-16,16,0,-16,16][j],[-48,-48,-32,-16,-16][j],5,ink))+rep(2+i,lambda j:circle(-15+j*15,17+j*15,6,coral)),i*82-41,0,i*24-11)))
def die(x,y,sz,value,a=0,c=white):
    pts=[(0,0)]*(value%2)+[(-.24,-.24),(.24,.24)]*(value>1)+[(.24,-.24),(-.24,.24)]*(value>3)+[(.24,0),(-.24,0)]*(value==6)
    return g(slab(0,0,sz,sz,c)+''.join(circle(i*sz,j*sz,sz*.08,ink if c==white else white)for i,j in pts),x,y,a)
reset('dice')
save('dice','plum',die(-46,-11,80,5,-22)+die(35,12,94,6,15,coral))
reset('backgammon')
save('backgammon','gold',box(-112,-70,224,146,'#773f32',8)+box(-104,-62,208,128,'#ffe1b3',5)+rep(8,lambda i:draw([(-104+i*26,-60),(-78+i*26,-60),(-91+i*26,37)],['#ba554a','#136064'][i%2]))+rep(4,lambda i:stone(-91+26*i,50,12,i<2))+die(37,20,52,4,8)+die(-19,-12,51,3,-5,coral))
reset('ludo')
s=rep(4,lambda i:g(slab(0,0,75,75,[coral,blue,teal,gold][i])+rep(4,lambda j:circle(j%2*28-14,j//2*28-14,9,white)),i%2*80-40,i//2*80-40))
save('ludo','blue',g(s,0,0,-9)+die(26,18,66,5,12))
reset('reversi')
s=box(-103,-64,206,135,'#154752',8)+box(-100,-64,200,128,'#26a981',8)
s+=rep(6,lambda i:line(-100+i*40,-61,-100+i*40,61,'#146459',2))+rep(4,lambda i:line(-100,-60+i*40,100,-60+i*40,'#146459',2))
save('reversi','leaf',g(s+rep(9,lambda i:stone((i%3-1)*40,(i//3-1)*40,18,i in (0,2,4,5,6))),0,0,8))
reset('connect')
s=box(-100,-68,200,140,'#243887',17)+box(-100,-74,200,138,'#4b71f6',17)
for i,c in enumerate('00001010210221211211'):
    s+=circle(i%5*37-74,i//5*32-52,14,['#1e3069','#ff5965',gold][int(c)],'#203c9d')
save('connect','sun',g(s,0,0,-8))
def checker():
    return box(-83,-82,166,168,'#513965',7)+rep(36,lambda i:box(-78+i%6*26,-78+i//6*26,26,26,[white,'#b16a51'][(i+i//6)%2]))
def crown(x,y,sz):
    return g(p('M-38 17L-48-34L-18-9L0-46L20-9L48-34L38 17ZM-38 23H38V34H-38Z',grad('#fff599','#ffbd39','#eb6841'),'#734034',3)+circle(0,-5,7,'#fb5660')+rep(3,lambda i:circle(-48+i*48,[-34,-46,-34][i],5,gold)),x,y,0,sz)
def horse():
    return p('M-40 41Q-43 19-23 1L-13-17L-41-8L-50-22L-15-49L-15-67L0-58C39-59 49-13 37 42ZM-45 48H43L49 61H-50Z',grad('#fcf0d3','#fffdee','#9cacca'),ink,4)+circle(-7,-38,4,ink)+l('M7-44Q36-29 22 24','#7388ae',6)
for name,pal in [('knight','night'),('queens','berry'),('checkers','blue'),('fox','grass')]:
    reset(name)
    s=g(checker(),0,0,-12,.9)
    if name=='queens':s+=crown(0,1,1.27)
    elif name=='knight':s+=horse()
    elif name=='checkers':
        for i in [-1,1]:s+=rep(3,lambda j:disc(i*43,-i*18+j*5,29,coral if i<0 else '#666999','#b02955' if i<0 else ink))
    else:s+=p('M-54-50L-26-37Q0-47 26-37L54-50L43-16L53 6L0 49L-53 6L-43-16Z','#ff9046','#8d382e',3)+p('M-43 8L-9 20L0 29L9 20L43 8L0 47Z',white)+circle(0,32,8,ink)+circle(-19,-8,6,ink)+circle(19,-8,6,ink)
    save(name,pal,s)
for name,pal in [('mills','gold'),('morris','mint'),('dots','berry'),('bridgit','blue'),('ataxx','leaf')]:
    reset(name)
    body=box(-80,-80,160,164,'#282952',17)+box(-75,-75,150,150,grad('#ffebc1','#eea966'),14)
    if name=='mills':
        body+=rep(3,lambda i:box(-20*(i+1),-20*(i+1),40*(i+1),40*(i+1),'none',ink,3))+l('M-60 0H-20M20 0H60M0-60V-20M0 20V60')
        body+=rep(7,lambda i:stone([0,-60,-40,-20,40,60,20][i],[-60,0,-40,0,0,60,20][i],11,i%2))
    if name=='morris':
        body+=box(-55,-55,110,110,'none',0,ink,3)+l('M-55-55L55 55M55-55L-55 55M0-55V55M-55 0H55')
        body+=rep(5,lambda i:stone([0,-55,55,55,-55][i],[0,55,-55,0,-55][i],17,i%2))
    if name=='dots':
        body+=box(-57,-57,38,38,teal)+box(-19,-19,38,38,coral)+l('M-57-57H-19V19H19V-19H-57ZM-19-19H19V-57M-19 19V57',ink,4)+rep(16,lambda i:circle(i%4*38-57,i//4*38-57,5,ink))
    if name=='bridgit':
        body+=l('M-60-30H0V30H60','#2f68c9',7)+l('M30-60V0H-30V60','#d7304a',7)
        body+=rep(6,lambda i:circle(-60+(i%3)*60,-30+i//3*60,9,'#3067d3')+circle(-30+(i%2)*60,-60+i//2*60,9,coral))
    if name=='ataxx':
        body+=rep(25,lambda i:box(-70+i%5*28,-70+i//5*28,26,26,'#22555a',4))
        body+=rep(15,lambda i:disc((i%5-2)*28,(i//5-1)*28,10,*[(blue,'#2a68ef'),(coral,'#d63747')][int(i in [3,4,7,8,9,10,13])]))
    save(name,pal,g(body,0,0,-7))
reset('hex')
body=''
for j in range(-2,3):
    for i in range(-2,3):
        if abs(i+j)<=2:
            body+=polygon(30*i+15*j,j*26,16,6,[coral,blue,white][(i*j+j+2)%3],ink,2)
save('hex','plum',g(body,0,0,8,1.1))
reset('mancala')
s=box(-112,-59,224,126,'#79392b',23)+box(-112,-64,224,126,grad('#ffc882','#e18d48'),23)
for i in range(8):
    x=i%4*52-78;y=i//4*53-27
    s+=circle(x,y,23,'#723734')+rep((i+1)%4,lambda j:circle(x+[-9,8,0][j],y+[-4,-4,9][j],7,[teal,gold,coral][j]))
save('mancala','mint',g(s,0,0,-11))
reset('nim')
save('nim','berry',rep(3,lambda j:rep(j*2+1,lambda i:g(slab(0,0,18,39,gold)+box(-9,-20,18,12,coral,5),(i-j)*30,(j-1)*49,-8))))
reset('code')
save('code','night',rep(4,lambda i:slab(-81+54*i,-25,50,69,'#272441',ink,'?',white,36)+disc(-81+54*i,43,20,[gold,teal,coral,blue][i],['#f4881c','#079673','#ca2352','#325ab4'][i])))
reset('fleet')
save('fleet','sea',g(box(-101,-67,202,136,'#234f86',11)+rep(7,lambda i:line(-89+30*i,-60,-89+30*i,60,'#679bed',1.4))+rep(5,lambda i:line(-90,-60+i*30,90,-60+i*30,'#679bed',1.4))+p('M-70 20V-19H46L77 0L46 20Z','#bdd9ea',ink,3)+box(-38,-27,51,37,'#708fae',6)+circle(44,1,27,'none',coral,5)+l('M9 1H79M44-33V36',coral,5),0,0,-8))

reset('garden')
s=rep(11,lambda i:g(oval(0,-43,17,27,grad('#fff590','#ff9c2d'),'#e3762c',2),a=i*360/11))
s+=circle(0,0,41,grad('#ffe688','#ec8033',rad=True),'#a75132',3)
s+=oval(-14,-5,4,8,ink)+oval(14,-5,4,8,ink)+l('M-11 11Q0 25 11 11','#853426',4)
s+=circle(-25,9,6,'#ff9a52')+circle(25,9,6,'#ff9a52')
save('garden','sky',l('M0-8V90','#188340',15)+p('M0 80Q-53 90-77 38Q-16 22 0 80Q20 32 75 38Q63 82 0 80','#5bca46','#1b9f4d',4)+g(s,0,-14,-7,.95),landscape('sky'))
reset('pool')
save('pool','leaf',line(-125,-72,-51,17,'#5c3527',13)+line(-126,-75,-52,14,'#ffc968',8)+stone(-36,24,37,False)+stone(30,-21,45)+circle(30,-21,22,white)+t(30,-10,8,ink,31)+disc(62,38,24,'#ff9368','#c32146','#ffc188'))
reset('parking')
s=box(-111,-75,222,150,'#273659',15)+rep(6,lambda i:line(i*36-90,-64,i*36-90,64,'#5e6593',2))
def cab(c,x,y,a):
    return g(box(-38,-16,76,32,c,8,ink,2)+box(-18,-13,41,26,'#293c64',5)+box(-11,-12,23,24,c,4)+box(30,-11,4,6,white,2)+box(30,5,4,6,white,2),x,y,a)
save('parking','blue',s+cab(teal,-85,15,90)+cab(gold,-23,35,0)+cab(coral,-17,-13,0)+cab(blue,3,-52,0)+cab('#a981fc',68,26,0)+l('M35-12H90M69-30L90-12L69 4',gold,8))
reset('bubbles')
s=''
for i in range(14):
    x=(i%5-2)*39+(i//5%2)*19;y=(i//5-2)*34+4
    if i>9 and i not in (11,12):continue
    s+=disc(x,y,19,*[(gold,'#e9851d'),(teal,'#088d98'),(coral,'#c72158')][(i+i//5)%3])
save('bubbles','night',s+disc(0,56,22,coral,'#bb1448')+spark(30,31,10))
reset('lunar')
body=box(-32,-23,64,59,grad('#ffd461','#dc6c29'),8,ink,3)+p('M-44-12L-23-52H23L44-12Z','#d7dffa',ink,4)+circle(0,-30,15,'#3cb7f7',ink,4)+l('M-20 19L-57 55H-75M20 19L57 55H75M0-45V-67',ink,8)+p('M-15 36L0 75L15 36','#ff873f')+circle(0,-66,6,coral)
save('lunar','night',g(body,0,-3,-7),skyspace()+planet(233,48,28)+oval(126,220,230,59,'#a8a7d5'))
reset('link')
save('link','leaf',l('M-62 0V-58H63V0',gold,7)+rep(2,lambda i:slab(-62+i*125,17,87,96,white)+apple(-62+i*125,19,1.2))+spark(3,-57,14))
reset('archer')
body=rep(6,lambda i:circle(-7,0,74-i*12,[ink,white,coral,white,coral,gold][i]))+l('M-6 0L85-56',ink,7)+p('M51-37L59-59L102-80L93-56L96-45L57-30Z',coral)+line(-4,-2,101,-67,white,3)
save('archer','sky',body,landscape('sky'))
reset('colors')
s=''
for j in range(3):
    s+=g(box(-22,-58,44,124,'#dcfaff',17,'#ffffff',3)+rep(3,lambda i:box(-17,28-i*31,34,31,[blue,coral,gold][(i+j)%3],5))+box(-27,-65,54,13,'#b8eeff',6,white,3)+box(-13,-45,6,87,white,3),j*68-68,0,(j-1)*10)
save('colors','plum',s)
reset('bricks')
s=rep(12,lambda i:slab((i%4-1.5)*51,i//4*28-58,47,22,[coral,gold,teal][i//4]))+line(-22,55,24,14,'#a0eafa',6)+disc(22,20,15,white,'#8baff4')+slab(-23,65,115,20,coral)
save('bricks','night',s)
reset('skyscrapers')
s=''
for j in [0,1,3,2]:
    x=j*45-68;y=-[0,42,78,30][j]
    s+=box(x-21,y,44,70-y,[blue,'#755cd6','#414295','#417ae9'][j],4,ink,3)
    s+=rep(int((64-y)/18),lambda i:box(x-12,y+8+i*18,8,10,white,2)+box(x+5,y+8+i*18,8,10,gold,2))
save('skyscrapers','dawn',s)
def fish(x,y,sz):
    s=draw([(-20,0),(-74,34),(-74,-34)],'#ff7d38',ink,3)+oval(0,0,55,38,grad('#ff984f','#ffd451'),ink,3)
    s+=l('M-18-31Q-34-6-14 33M9-32Q-1-5 10 33',white,9)+circle(31,-8,12,white)+circle(33,-9,8,ink)+l('M31 12Q39 20 47 10',ink,3)
    return g(s,x,y,-8,sz)
reset('fish')
save('fish','sea',fish(5,0,1.32)+circle(90,-42,13,'none',white,3)+circle(105,-67,6,'none',white,3))
reset('fishing')
save('fishing','sky',l('M-92 55Q-86-89 44-67','#934630',10)+l('M44-67V18',ink,3)+fish(-5,27,.97)+circle(44,-29,11,coral,white,3),landscape('sky')+box(0,115,312,71,'#248bd2'))
reset('boxes')
def crate():
    return slab(0,0,91,90,'#964523')+box(-40,-40,80,80,'none',4,'#ffba59',11)+l('M-33-33L33 33M33-33L-33 33','#ffaf53',10)+rep(4,lambda i:circle(i%2*74-37,i//2*74-37,3,'#964523'))
save('boxes','mint',g(crate(),-51,26,-6)+g(crate(),49,26,6)+g(crate(),0,-45,2,.79))
reset('claw')
save('claw','berry',l('M0-96V-47M-16-48L-56-9L-39 18M16-48L56-9L39 18',ink,17)+l('M0-96V-47M-16-48L-56-9L-39 18M16-48L56-9L39 18','#a7c5e3',10)+slab(0,-48,48,33,gold)+disc(-24,20,16,coral)+disc(24,20,16,coral)+disc(0,36,37,'#fff1c9','#ef8255')+circle(-13,36,4,ink)+circle(13,36,4,ink)+oval(0,46,5,4,ink))
reset('pin')
save('pin','plum',rep(3,lambda i:disc(i*62-62,[-20,-55,-20][i],24,coral,'#98348a')+star(i*62-62,[-20,-55,-20][i],16))+g(slab(0,0,77,21,teal),-51,47,26)+g(slab(0,0,77,21,teal),51,47,-26)+stone(0,16,15,False))
reset('laser')
save('laser','night',l('M-115 45H-52V-38H39V31H91','#f83782',10)+l('M-115 45H-52V-38H39V31H91','#ffebf4',3)+rep(4,lambda i:g(slab(0,0,57,12,teal),[-52,-52,39,39][i],[45,-38,-38,31][i],[-45,-45,45,45][i]))+spark(91,31,17))
reset('slice')
save('slice','berry',apple(-57,25,1.38)+g(p('M-72 0A72 72 0 0 0 72 0Z','#87e36f',ink,3)+p('M-63 0A63 63 0 0 0 63 0Z','#ff4565')+rep(4,lambda i:oval(i*22-33,i%2*15+17,3,6,ink)),20,-37,13)+l('M-90 58L94-63',white,5))
reset('tents')
save('tents','sky',p('M-97 63L-20-61H40L111 63Z','#ff8647','#844430',3)+p('M-97 63L-20-61L58 63Z',gold,'#843938',3)+p('M-60 63L-19-21L18 63Z','#493959')+l('M-29-74L-16-53M-10-74L-25-54','#80412e',5),landscape('sky'))
reset('basket')
save('basket','red',l('M-55 9L-30 79H33L55 9M-22 16L19 74M23 17L-21 74',white,5)+ball(0,-24,1.45,1)+slab(0,19,128,12,coral))
reset('orbit')
save('orbit','night',circle(0,0,73,'none','#dab3ff',4)+planet(0,0,43)+disc(-64,-34,15,teal,'#1ab4e0')+star(59,44,17))
reset('maze')
save('maze','leaf',l('M-98 53V-66H32V24H-38V-8H-3M-59 62H64V-62H100V65M-64 17V-35H-1','#17644e',21)+l('M-98 49V-70H32V20H-38V-12H-3M-59 58H64V-66H100V61M-64 13V-39H-1','#98e46e',15)+star(-8,-10,18))
reset('golfshot')
save('golfshot','sky',oval(26,40,43,9,'#287442')+g(flag(),29,-7,0,1.15)+stone(-54,37,24,False),landscape('sky'))
reset('hanoi')
save('hanoi','blue',rep(3,lambda i:slab(i*88-88,4,12,116,'#b57147'))+slab(0,64,240,16,'#ffb864')+rep(5,lambda i:slab(0,43-i*23,138-i*19,19,[coral,teal,blue,gold,'#ac69f2'][i])))
reset('pipes')
save('pipes','sky',l('M-131-37H-42V40H41V-37H129',ink,43)+l('M-131-37H-42V40H41V-37H129','#25c69b',36)+l('M-131-41H-46V36H37V-41H129','#7af5cc',9)+rep(3,lambda i:slab(i*86-86,[-36,40,-36][i],18,50,gold)))
reset('stack')
save('stack','dawn',rep(4,lambda i:slab([-9,9,25,-17][i],56-i*35-(12 if i==3 else 0),145-i*13,31,[teal,blue,coral,gold][i])))


def player(c):
    return l('M-4 5L-26 33L-55 27M-1 2L32 19L21 52',ink,15)+l('M-49 28L-57 27M21 52H34',white,11)+l('M-35-10L-11-30L21-11L43-26',ink,12)+l('M-4 3L4-30',c,29)+circle(13,-55,18,'#ffc07a',ink,4)+p('M-6-48Q-19-84 22-77L44-65L-4-57Z',c,ink,3)+circle(25,-54,3,ink)
reset('runner')
save('runner','gold',l('M-100-3H-64M-124 14H-70M-81 54H-28',white,5)+g(player(coral),8,8,11),backdrop('sun')+p('M-10 140Q13 97 155 139T330 99V186H0Z','#e88647')+l('M53 121V53M35 76V95H53M74 65V82H53','#26857b',14))
reset('jetpack')
save('jetpack','blue',g(player(teal),15,6,11)+g(slab(0,0,47,73,coral)+p('M-17 37L0 102L17 37',gold)+p('M-10 37L0 78L10 37',white),-18,-23,28)+star(83,-21,19),landscape('sky'))
reset('ski')
save('ski','ice',g(player('#ff6a3b'),0,9,18)+l('M-57 5L-72 54M45-16L61 58',ink,4)+l('M-73 56L68 68L91 60M-82 68L66 82L93 72',coral,6),backdrop('sky')+p('M0 124L65 45L136 114L245 27L312 87V190H0Z',grad('#fefeff','#c8e3ff')))
reset('bombard')
save('bombard','dawn',box(10,-38,87,101,'#f3d4af',6,ink,3)+rep(3,lambda i:box(10+34*i,-57,19,24,'#eabb89',3,ink,3))+box(41,-14,28,56,'#985064',12)+g(slab(0,0,95,40,'#505c84'),-53,17,-28)+wheel(-58,46,29)+stone(-7,-30,13)+spark(17,-57,18))
reset('echo')
save('echo','night',rep(4,lambda i:slab(i%2*74-37,i//2*74-37,68,68,[gold,coral,teal,blue][i]))+l('M-20 24V-23L33-35V12',ink,11)+oval(-30,23,15,12,ink)+oval(23,14,15,12,ink))
def gear(x,y,s,col):
    body=rep(8,lambda i:g(box(-10,-62,20,24,col,4),a=i*45))+circle(0,0,48,col)+circle(0,0,26,ink)+circle(0,0,13,white)
    return g(body,x,y,17,s)
reset('gears')
save('gears','blue',gear(-40,11,1.05,gold)+gear(54,-25,.77,teal))
reset('jump')
save('jump','sky',g(player('#cf6ff8'),0,0,-4,.84)+rep(3,lambda i:g(oval(0,0,50,13,white)+circle(-15,-9,13,white)+circle(10,-14,17,white),i*83-83,[41,70,-16][i],0,.88))+star(76,-58,18))
reset('matchstick')
def match(x,y,a=0):return g(box(-3,-21,7,44,'#ffdbae',2)+oval(0,-19,5,8,coral),x,y,a)
save('matchstick','night',match(-77,0)+match(-34,0,90)+match(-34,0)+match(9,0)+match(49,-10,90)+match(49,10,90)+t(97,19,'?',gold,57))
reset('mole')
s=oval(0,53,109,21,'#544036')+circle(-42,-30,19,'#ab5c43')+circle(42,-30,19,'#ab5c43')+box(-56,-48,112,103,grad('#ce8552','#90462d'),40)+oval(0,24,37,29,'#ffc695')+oval(-24,-4,6,10,ink)+oval(24,-4,6,10,ink)+oval(0,12,14,9,ink)+l('M-15 25Q0 38 15 25',ink,3)+disc(-52,49,17,'#fff8d3','#c27359')+disc(52,49,17,'#fff8d3','#c27359')
save('mole','grass',s,landscape('sky'))
reset('hashi')
save('hashi','sea',l('M-79-43H81V41H-79ZM-76-34H79M-70-42V39M-1-39V37','#ffc766',6)+rep(6,lambda i:circle(-77+i%3*77,i//3*83-41,23,white,ink,3)+t(-77+i%3*77,i//3*83-32,[4,5,3,3,3,2][i],ink,25)))
reset('curl')
save('curl','ice',oval(0,38,127,39,blue)+oval(0,38,93,30,white)+oval(0,38,52,21,coral)+box(-65,-19,130,66,grad('#c7cdf1','#3f4271'),24,ink,3)+oval(0,-15,60,20,'#ff5e4f')+l('M18-13V-48H-42',ink,17)+l('M18-13V-48H-42',coral,12))
reset('hook')
save('hook','gold',line(0,-98,0,-43,ink,7)+l('M-16-33L-62 0L-44 33M16-33L62 0L44 33','#393752',16)+disc(0,-40,23,'#84aed1','#486598')+g(jewel(2),0,33,18,1.5))
reset('peg')
s=circle(0,0,85,'#824623')+circle(0,-3,82,'#efa758','#ffdea4',3)
for i in range(-2,3):
    for j in range(-2,3):
        if abs(i)+abs(j)<=3:s+=circle(i*29,j*29,12,'#723633') if not i*j and i>=0 else disc(i*29,j*29,12,'#7bffd3','#126888')
save('peg','mint',s)
reset('asteroid')
save('asteroid','night',g(ship(),1,10,-43,.72)+polygon(-66,-28,41,8,'#806796',ink,4)+circle(-78,-40,12,'#584678')+circle(-50,-15,8,'#554472')+polygon(76,44,32,7,'#76608f',ink,4)+circle(79,51,12,'#544575'),skyspace())
reset('drift')
save('drift','sun',g(car('#a4f8fd','#3993ed'),6,0,-18,1.25)+l('M-77 46Q-87 58-128 61M-16 62L-55 80',white,9))
reset('gates')
save('gates','night',oval(-13,0,83,73,'none','#8d5eff',13)+g(ship(),8,-11,-16,.81)+l('M-94 10C-65 104 57 99 71 8',teal,11))
reset('pong')
def bat(c):return g(slab(0,41,21,71,'#eacc9f')+oval(0,-9,43,50,c,ink,4)+l('M-31 16H31',ink,5))
save('pong','sea',g(bat(coral),-46,-4,33)+g(bat('#2d325d'),53,5,-34)+stone(-4,-25,20,False))
reset('duel')
save('duel','red',circle(0,4,60,'#ffb451')+p('M-48 20Q-39 85 0 70Q40 72 50 19L0 29Z','#963a25')+l('M-29 0L-15 7M29 0L15 7',ink,7)+p('M-69-20L-51-64L-16-58Q35-78 49-59L68-20Z','#ad492e',ink,4)+slab(0,-23,192,17,'#e8813b')+star(0,-33,18))
for name,pal in [('loop','blue'),('trails','plum')]:
    reset(name)
    s=rep(12,lambda i:circle(-84+i%4*56,i//4*56-56,8,white))
    if name=='loop':s+=l('M-84-56H84V56H28V0H-28V56H-84Z',gold,10)
    else:s+=l('M-84 56L-28-56L84 56H-28L28-56L84 0H-84',teal,10)
    save(name,pal,s)
reset('beats')
save('beats','night',rep(13,lambda i:box(i*17-107,-[15,35,65,28,19,33,74,52,20,55,40,27,21][i],11,2*[15,35,65,28,19,33,74,52,20,55,40,27,21][i],grad('#adfff5','#47c8fc','#ff74c9'),6)))
reset('keeper')
s=l('M-103 56V-49H103V56',white,9)+rep(7,lambda i:line(i*32-96,-49,i*32-96,56,white,1.7))+rep(4,lambda i:line(-103,-43+i*32,103,-43+i*32,white,1.8))
save('keeper','grass',s+ball(0,0,1.5))
reset('balance')
save('balance','mint',polygon(0,52,32,3,'#42527c')+g(slab(0,0,205,17,'#efac50')+disc(-39,-37,29,coral,'#cf3464'),0,11,-15))
reset('balances')
save('balances','blue',slab(0,0,12,137,gold)+slab(0,66,95,14,gold)+l('M-83-46H83',ink,9)+rep(2,lambda i:g(l('M-38 33L0-45L38 33',white,4)+p('M-45 33Q0 87 45 33',gold)+g(jewel(i+1),0,14,0,.5),i*163-81,0)))
for key,*_ in catalog:
    assert (out/(key+'.svg')).exists(),key
print(len(catalog),'covers generated.')

