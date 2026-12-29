"""Draw miniature scenes for the online shelves. Pure SVG. No brand assets or fonts."""
from pathlib import Path
from math import cos,sin,pi
from html import escape
import re
root=Path(__file__).resolve().parents[1]/'web'
folder=root/'covers'/'web'
folder.mkdir(exist_ok=True)
names=re.findall(r"^    \['([^']+)'",(root/'online.js').read_text(encoding='utf8'),re.M)
def fill(c):return 'url(#'+c+')' if c[0]!='#' and c!='none' else c
def style(c,b='',w=3):return 'fill="'+fill(c)+'"'+(f' stroke="{fill(b)}" stroke-width="{w}"' if b else '')
def path(d,c,b='',w=3):return f'<path d="{d}" {style(c,b,w)}/>'
def line(d,c,w=3):return path(d,'none',c,w)
def box(x,y,w,h,r,c,b='',sw=2):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" {style(c,b,sw)}/>'
def dot(x,y,r,c,b='',w=2):return f'<circle cx="{x}" cy="{y}" r="{r}" {style(c,b,w)}/>'
def oval(x,y,w,h,c):return f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="{fill(c)}"/>'
def group(content,x=0,y=0,a=0,s=1,op=1):return f'<g transform="translate({x} {y}) rotate({a}) scale({s})" opacity="{op}">{content}</g>'
def rep(n,fn):return ''.join(fn(i) for i in range(n))
def jewel(x,y,r,c):
    return group(path('M0 -10 Q1 -2 9 0 Q1 1 0 10 Q-2 2 -9 0 Q-1 -2 0 -10Z',c),x,y,0,r/10)
def polygon(x,y,r,n,c,b='',w=1):
    return path('M'+' '.join(f'{x+r*sin(i*2*pi/n):.1f} {y-r*cos(i*2*pi/n):.1f}' for i in range(n))+'Z',c,b,w)
def gradient(id,colors,rad=False):
    tag='radialGradient' if rad else 'linearGradient'
    attrs='cx=".3" cy=".22" r=".8"' if rad else 'x1=".1" x2=".7" y2="1"'
    return f'<{tag} id="{id}" {attrs}>'+''.join(f'<stop offset="{i/(len(colors)-1):.3f}" stop-color="{v}"/>' for i,v in enumerate(colors))+f'</{tag}>'
def save(key,pal,scene):
    defs=gradient('sky',pal.split())+gradient('snow',['#ffffff','#e9f2ff','#b7cced'])+gradient('sun',['#fff6a2','#ffc148','#ff6f30'])+gradient('rose',['#ffb478','#ff5669','#c02670'])+gradient('jade',['#deff9b','#44e79c','#00a4a6'])+gradient('aqua',['#91ffed','#47ccff','#4769ed'])+gradient('ink',['#56668e','#272d4e','#111733'])+gradient('black',['#546584','#18253d','#08122b'],True)+gradient('ivory',['#fff','#fffdf4','#bec7d9'],True)
    svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" stroke-linecap="round" stroke-linejoin="round"><title>'+escape(key)+'</title><defs>'+defs+'</defs>'+box(0,0,96,96,0,'sky')+scene+'</svg>'
    assert key in names,key
    dest=folder/(str(names.index(key))+'.svg')
    dest.write_text(svg,encoding='utf8')
W='#fff';N='#192445';Y='#ffdc69';T='#67ffe2';C='#ff6570'
teal='#124860 #138a8c #42d8ac';night='#191637 #403b8b #8568da';violet='#393298 #8960d7 #ffa699';coral='#932968 #e45563 #ffb364';ocean='#203584 #246ec9 #4cdaed';forest='#174f47 #26a67c #a4dc67';dawn='#5651a4 #f07894 #ffce90'
stars=jewel(15,27,5,W)+jewel(76,16,3,Y)+jewel(82,66,6,W)+dot(57,9,1.6,W)+dot(16,74,1.6,T)+dot(63,82,1.8,W)
def stone(x,y,b):
    return oval(x+1,y+4,14,13,'#814424')+dot(x,y,13,'black' if b else 'ivory')+group(oval(0,0,4.5,2.2,W),x-4,y-6,-23,1,.45 if b else 1)
save('围棋 · OGS','#ffdfa5 #f1ac58 #ca6933',
     group(rep(6,lambda i:line('M-30 '+str(i*28-22)+'h170 M'+str(i*28-22)+' -30v170','#93491e',1.5))+dot(48-14,48-14,3,'#7a371b')+
        ''.join(stone(6+x*28,6+y*28,b) for x,y,b in [(2,0,1),(0,1,0),(1,1,1),(2,1,0),(1,2,0),(2,2,1),(3,2,0),(1,3,1)]),-7,8,-9))
save('Wordle','#133b42 #106462 #24967a',
     group(rep(9,lambda i:box((i%3)*23,(i//3)*23+3,20,20,4,'#0f5048')+box((i%3)*23,i//3*23,20,20,4,['#88adaf','sun','ivory','ivory','jade','sun','jade','jade','jade'][i])+
     ((group(line('M5 10l4 4 7-8','#147657',2.8),(i%3)*23,i//3*23) if i>=6 else ''))),11,20,-7)+jewel(83,13,8,'#fff1a9'))
def tiles():return group(rep(16,lambda i:box(i%4*24,i//4*24,24,24,0,W) if (i%4+i//4)%2 else ''),op=.105)
save('Chess.com','#154e45 #26845f #91c269',tiles()+oval(49,83,33,5,'#21613e')+
     path('M25 72C30 62 49 59 46 42L33 54 20 49 19 43 32 22 32 10 44 17Q72 13 76 58L70 72Z','snow','#175649',2.6)+
     path('M46 17Q75 18 76 58L70 70 57 70Q73 37 46 17','#b2cbd9')+
     line('M53 25Q68 35 65 55',W,2)+dot(36,31,3,N)+line('M22 42l4 1',N,2)+
     box(20,70,57,11,4,'snow','#175649',2.5)+jewel(77,18,6,Y))
save('Lichess','#161b3a #33395c #796cb2',tiles()+oval(48,83,34,5,'#30204f')+
     line('M48 11V28 M41 17H55','sun',6)+path('M28 67Q40 56 25 42C13 29 34 19 48 34C63 19 83 29 71 42Q56 56 68 67Z','snow',N,2.5)+
     path('M48 34Q68 17 74 33Q54 39 55 54L42 54Z','#feffff')+box(28,52,40,8,4,'sun',N)+box(20,66,56,13,5,'snow',N)+jewel(80,21,6,W))
save('Krunker.io','#251831 #742c54 #f16c42',group(rep(5,lambda i:line(f'M{-40+i*27} 90l80-100','#ffa655',8)),op=.12)+
     dot(48,48,31,'#151834','#ffba61',4)+dot(48,48,20,'none','#dc604a',2)+line('M48 9v19 M48 68v19 M9 48h19 M68 48h19',W,6)+
     polygon(48,48,11,4,'rose',Y,1.5)+dot(48,48,3,W))
save('Rune Relay',night,stars+group(box(-26,-26,54,54,12,'#291f66')+box(-27,-30,54,54,12,'aqua',W,2)+box(-21,-24,42,42,8,'#343086')+
   path('M-4 13L-13-5-2-16 12-4 4 5-5-3 M-4 13L10 14','none',T,4),48,48,-13)+jewel(70,64,10,Y))
def bloom(x,y,r):
    return group(rep(6,lambda i:group(oval(0,-10,6,10,'rose'),a=i*60))+dot(0,0,8,'sun','#fff8c9'),x,y,15,r/20)
def hexes(colors):
    return rep(7,lambda i:polygon(48+(0 if i==6 else 26*cos(i*pi/3)),48+(0 if i==6 else 26*sin(i*pi/3)),15,6,colors[i],N,1.3))
save('Hexbloom',teal,hexes(['jade','jade','sun','aqua','jade','sun','ivory'])+bloom(48,48,16)+jewel(81,18,6,W))
def dart(col='snow'):
    return path('M-29 9L33-14L9 17L-3 6L-12 17L-10 5Z',col,N,1.6)+path('M-10 5L33-14L-3 6L-12 17Z','#6b86b3')
save('Field Drift','#102045 #245074 #f88381',stars+line('M-5 79Q35 95 54 48 Q62 11 37 13C16 15 27 70 80 73',T,2.8)+
     line('M-8 73Q26 90 43 59','#ffb182',3)+group(dart(),52,47,-13)+dot(26,39,5,'sun'))
save('Starbloom','#191345 #5839aa #ec78a9',stars+dot(68,29,18,'sun')+line('M48 93Q49 55 30 32',T,3)+
     path('M46 85Q56 66 82 65Q74 85 46 85M46 84Q41 62 10 61Q16 82 46 84','jade')+bloom(39,41,26)+jewel(64,47,8,W))
save('Perilune',night,stars+dot(49,107,51,'ivory')+oval(28,69,10,4,'#969bb9')+oval(62,84,14,6,'#abb0ce')+
     line('M33 41l-9 16h-7 M63 41l10 16h6','snow',4)+path('M37 45L46 66L54 45Z','sun')+path('M25 44L34 22H62L70 44Z','sun',N,2)+
     box(37,15,22,19,6,'snow',N)+dot(48,24,7,'aqua',N))
save('Riftwing',night,stars+group(oval(0,0,21,37,'none')+line('M-12 13L-15 47 M12 13L15 47',T,4)+
     path('M0-40L9-9L32 9V21L9 14L0 23L-9 14L-32 21V9L-9-9Z','snow',N,2)+path('M-32 18L-8 1L-9 14L-32 21Z M32 18L8 1L9 14L32 21Z','rose')+
     path('M0-23Q15 7 0 6Q-15 7 0-23','aqua',N,2),49,45,28))
save('Emberfall','#361637 #982957 #f18c45',stars+path('M48 12Q82 20 79 22L75 58Q69 72 48 83Q22 72 20 50L18 22Z','ink','sun',4)+
    path('M49 24Q53 39 42 46Q41 41 35 38Q22 65 48 70Q72 68 65 38L58 45Q59 33 49 24Z','rose')+path('M50 43Q32 61 49 68Q64 63 50 43','sun'))
def waves():return rep(3,lambda i:group(line('M-10 0q12-9 24 0t24 0t24 0t24 0t24 0','#c3fbff',2.6),i*6,71+i*10,0,1,.75-i*.19))
save('Island Command',ocean,dot(69,22,11,Y)+waves()+oval(47,64,38,14,'sun')+oval(47,60,33,11,'jade')+
    line('M41 58Q25 42 36 32','#80463b',5)+path('M34 34Q10 31 12 47Q3 17 34 30Q12 13 27 12L36 27Q59 14 58 30Q41 24 37 34Q49 34 50 49Z','jade')+
    line('M60 57V31',W,3)+path('M60 31L84 37 60 44Z','rose'))
save('Tide Rush','#267ac0 #5acce8 #ffe1a8',dot(64,30,18,'sun')+path('M0 66 Q26 6 72 43Q51 42 47 58Q55 78 96 53V96H0','aqua')+
    path('M0 69Q25 12 72 43Q29 27 30 67Q48 46 69 64L96 53V96H0','#1460b6')+line('M1 61Q27 10 70 43Q57 40 52 46',W,5)+waves()+group(oval(0,0,7,28,'rose')+line('M0-24V24',Y,2),52,60,55))
save('Neon Rush','#332568 #a53b98 #ff977e',dot(48,31,21,'sun')+path('M0 68L0 30H14V52H26V58H70V39H82V26H96V98H0Z',N)+
    line('M9 96L34 54 M87 96L62 54',T,3)+path('M14 64L26 44H69L82 64L79 78H17Z','rose','#ffccbc',2)+path('M25 58L33 48H63L72 58Z','ink')+
    line('M23 66H34 M61 66H73',W,4)+box(40,69,16,4,1,N))
def vessel():return path('M10 52L85 48L69 72H23Z','ink','#dbeaff',2)+box(24,38,39,12,2,'snow')+box(38,24,18,15,2,'snow')+line('M47 23V12 M18 60H72',C,3)+line('M42 30H52',N,3)
save('Sea War',dawn,dot(70,25,16,'sun')+box(0,54,96,45,0,'aqua')+vessel()+waves())
save('War Simulator','#495231 #8f964a #f4b962',group(rep(7,lambda i:polygon(i*18,14+(i%3)*26,21,6,'#596637')),op=.38)+
    group(box(-30,9,64,23,11,'ink')+rep(4,lambda i:dot(-20+i*14,20,6,'#687257',N))+box(-34,0,72,13,6,'#d7e781',N)+
    line('M-2-7L40-15','#394337',7)+box(-20,-18,35,20,7,'#adce62',N)+polygon(-3,-8,6,5,W),44,46,-14))
save('Lucky Slots',coral,stars+box(9,24,78,52,11,'sun','#85345d')+box(14,29,68,41,7,'#682053')+
    rep(3,lambda i:group(box(0,0,20,36,4,'ivory')+line('M4 10H15L7 27','#de3555',5),16+i*22,31))+jewel(80,23,10,W))
save('Mini World','#238bc3 #69cdda #bee9b6',dot(76,18,10,Y)+path('M12 29L48 10L84 29V65L48 86L12 65Z','#ab6147')+
    path('M12 29L48 46V86L12 65Z','#d88752')+path('M12 29L48 10L84 29L48 48Z','#a9ed6e')+
    path('M12 29L48 48L84 29V43L61 56V51L48 59 24 47V53L12 47Z','#28a661')+
    path('M12 29L48 48V59L24 47V53L12 47Z','#67c74e')+jewel(22,19,6,W))
save('Luoshen','#7b3e83 #e98099 #ffd18c',dot(48,36,23,'ivory')+group(waves(),0,-12)+
    path('M48 72Q-2 70 10 37Q40 38 48 66Q56 38 86 37Q98 70 48 72','rose','#ffe7d7',1.6)+
    path('M48 73Q14 57 48 16Q82 57 48 73','rose',W,2)+path('M48 72Q32 57 48 38Q64 57 48 72','sun')+jewel(76,25,7,W))
def city(seed):
    xs=[(i*16,((i*27+seed*13)%41)+28) for i in range(6)]
    return ''.join(box(x,h,15,93-h,1,'ink')+rep(3,lambda j:line(f'M{x+4} {h+5+j*6}h5',Y if j%2 else T,2.2))for x,h in xs)
save('Virworld',dawn,dot(59,31,24,'sun')+city(3)+box(0,73,96,23,0,'ink')+group(waves(),0,6)+
    path('M33 58H80L69 71H42Z','snow')+path('M50 55H70L50 24Z','rose')+path('M46 55V35L32 55Z',W))
save('Painted Worlds','#31326a #485da9 #91c7de',stars+group(box(0,0,62,65,4,'sun')+box(5,5,52,55,2,'snow')+box(9,10,44,45,0,'aqua')+
   dot(40,22,8,'sun')+path('M9 52L24 23 40 46 48 36 53 47V55H9Z','jade')+path('M18 35L24 23 31 34 24 32Z',W),11,21,-12)+
   group(line('M0 20V-14','#592a49',9)+line('M0 20V-14','#fa9e58',6)+box(-5,-17,10,8,2,'snow')+path('M-5-17Q-13-25 1-38Q1-31 6-27Q11-19 5-17','rose'),70,60,30))
def pet(cat):
    ears=path('M14 51L14 15Q26 13 37 30H59Q76 11 82 15L82 52','sun',N,2.5) if cat else path('M36 29Q20-3 9 31Q-2 81 30 62 M60 29Q74-3 87 31Q99 81 66 62','#713d3a',N,2)
    face=oval(48,54,35,29,'sun' if cat else 'ivory')
    return ears+face+(path('M20 24L23 41 31 34Z M76 24L73 41 65 34Z','#f48175')+line('M42 26l1 9 M52 26l-1 9','#c05b2a',4) if cat else oval(64,48,12,17,'#c97737'))+oval(48,66,19,12,'ivory')+rep(2,lambda i:oval(32+32*i,51,4.6,5.8,N)+dot(31+32*i,49,1.4,W)) + (line('M15 61L5 58 M17 67L7 69 M81 61L91 58 M79 67L89 69',N,2) if cat else oval(48,72,5,8,'rose'))+path('M43 59Q48 56 53 59L48 64Z',N)+line('M40 65Q44 71 48 64Q52 71 56 65',N,2)
save('Cat Playground','#983775 #ed799c #ffc7a9',pet(True))
save('Cellarium',night,stars+path('M43 14C70-2 95 41 77 55C63 65 64 94 31 79C-6 61 34 51 21 34Q18 18 43 14Z','aqua','#b6fff3',2)+
    dot(49,46,16,'rose',W)+dot(44,41,5,'#fff6d0')+dot(62,24,6,'jade')+dot(34,67,4,T)+dot(66,59,4,Y))
save('Ecosystem',forest,dot(48,48,33,'aqua','#c3fbcd')+path('M17 45Q18 27 36 19L49 26 41 42 25 48 36 52 43 68 32 75Q18 69 17 45M78 40L61 29L55 43L70 51 80 48Z','#b3ed77')+
    path('M45 76Q42 42 86 43Q90 83 45 76','jade','#107362',2)+line('M39 83L74 55 M57 68L58 57','#116553',3)+jewel(75,18,7,W))
save('Number Sense',ocean,group(box(-31,-30,62,65,11,N)+box(-31,-34,62,64,11,'snow')+box(-24,-27,48,15,4,'ink')+
    line('M-21 1h14 M-14-6V8 M8 1h12 M-19 15l10 10 M-9 15l-10 10 M8 16h12 M8 23h12','#315599',4)+line('M-7-20H14',T,3),48,48,-10)+jewel(79,11,6,Y))
save('Vocabulary Quiz','#943458 #e66555 #fac070',group(box(-27,-34,56,69,7,N)+box(-25,-31,54,61,6,'ivory')+box(-27,-35,57,60,6,'aqua',N)+
    line('M-17-33V22',W,2)+path('M0-34V-9L8-15 16-9V-34Z','sun')+line('M-6 3H16M-6 10H10',W,3),46,48,11)+jewel(18,19,7,W))
save('Stock Simulator',teal,rep(4,lambda i:box(16+i*17,65-i*11,11,15+i*11,3,'snow'))+line('M13 51L31 32 44 39 73 13 M55 13H73V29',Y,6))
save('Tibo.dog',ocean,pet(False))
save('MK48.io',ocean,group(rep(4,lambda i:dot(48,48,13+i*13,'none',T,1.5)),op=.55)+group(path('M-13 19V-7Q-9-27 0-37Q9-27 13-7V19Q13 31 0 37Q-13 31-13 19','snow',N,2)+
    line('M-19 21H19 M-18-4H18',N,5)+box(-6,-10,12,23,6,'aqua',N)+line('M0-10V-19',N,3),49,48,37))
save('Suroi 1v1','#32503d #6e9c41 #d5bd6c',group(rep(6,lambda i:line(f'M{-50+i*19} 100l80-100','#53613c',9)),op=.4)+
    group(rep(2,lambda i:group(box(-10,-14,20,40,4,'sun',N)+path('M-9-14Q-9-33 0-36Q9-33 9-14Z','rose',N,2)+line('M-10 18H10',N,4),i*26-13,0)),48,49,34)+jewel(23,13,7,W))
save('Kiomet','#17284a #206b9c #2fbdb1',line('M48 17L78 65 17 65Z M48 17V51L17 65M48 51L78 65',W,4)+
    polygon(48,16,12,6,'sun',N)+polygon(17,65,13,6,'rose',N)+polygon(78,65,13,6,'aqua',N)+polygon(48,50,17,6,'jade',N)+jewel(48,50,8,W))
save('Yorg.io',coral,polygon(48,48,40,6,'ink',Y,2)+box(27,41,42,31,7,'aqua',N)+
    dot(48,43,19,'snow',N)+line('M48 43L67 21',N,13)+line('M48 43L67 21','#a9c4de',8)+dot(48,43,8,'rose',N)+line('M37 63H58',N,4))

save('GTA Shenzhen',dawn,dot(23,26,14,'sun')+city(2)+path('M28 75L39 21 52 9 66 74Z','aqua',N,2)+line('M52 10V69 M40 33L61 41 M37 48L62 55',W,2)+
    path('M0 72L29 66 70 66 96 75V96H0Z','ink')+line('M45 68L22 96 M56 68L83 96',Y,2))
save('Shanghai',violet,city(1)+line('M26 85L46 35 67 85 M46 9V69',W,4)+dot(46,31,8,'rose',W)+dot(46,57,16,'rose',W)+line('M33 53L59 53',Y,2)+group(waves(),0,9))
save('Modu City',night,stars+group(oval(0,0,40,15,'none')+path('M-43 0A43 13 0 1 0 43 0A43 13 0 1 0 -43 0','none',T,2),48,51,-24)+
    path('M15 62L46 45 80 61 49 82Z','aqua',N,2)+path('M29 62V33L46 13 61 26V58L46 69Z','snow',N,2)+path('M46 13L61 26V58L46 69Z','#398ce5')+line('M51 29V56',T,3))
save('Baba Is You',violet,stars+group(box(15,21,30,30,6,'snow',N)+box(50,21,30,30,6,'sun',N)+box(32,56,30,30,6,'jade',N)+
     line('M22 36H37 M32 30L38 36 32 42 M65 44V28',N,3)+path('M65 27L75 32 65 36Z','rose')+dot(47,71,7,'none',N,3),-4,0,-5))
save('Slay','#335b51 #6ba053 #dbce6f',hexes(['jade','aqua','jade','sun','sun','jade','ivory'])+
     group(path('M-7 7V-21L0-35 7-21V7Z','snow',N,2)+line('M0 8V27',N,8)+line('M-13 9H13','sun',7)+dot(0,29,5,Y,N),50,47,34))
# Local portal additions are appended to keep existing native indices stable.
save('Breakwater','#232f62 #2e7596 #20bad2',
     dot(69,24,15,'sun')+path('M-5 47L16 33 25 39 49 31 67 44 96 34V62H0','ink')+
     box(0,45,96,51,0,'#116e91')+waves()+
     path('M40 32H57V40H66L73 65 48 79 22 65 30 40H40Z','snow',N,3)+
     box(37,34,22,11,2,'ink')+box(40,36,16,4,1,'aqua')+
     path('M29 48L49 53 68 48 74 64 48 80 22 64Z','ink',N,2)+
     path('M49 53L68 48 72 62 49 74Z','aqua')+line('M43 31V15',N,3)+path('M45 15H61L56 20 61 25H45Z','rose')+
     line('M11 60Q30 66 39 76M57 76Q67 66 85 60','#dcffff',4)+jewel(19,24,6,Y))
save('SkyArc','#18388a #369dee #9ee1ff',
     dot(78,18,10,'sun')+path('M-5 82Q6 60 29 69Q47 42 67 69Q89 56 101 69V102H0','snow')+
     line('M8 103Q13 65 47 49','#fffcf0',4)+
     group(path('M0 -38Q5 -37 6 -29L7 -11 33 5V12L6 5 4 21 15 30V34L0 31 -15 34V30L-4 21 -6 5 -33 12V5L-7 -11 -6 -29Q-5 -37 0 -38','ivory',N,2.3)+
     path('M0 -9L6 -5 5 6 3 22 0 26Z','#afcdf1')+path('M-5 -14Q0 -26 5 -14L4 -9H-4Z','ink')+
     path('M-33 5L-24 0V10L-33 12Z M33 5L24 0V10L33 12Z M-3 27L0 10 3 27Z','rose'),47,44,38)+jewel(17,30,7,W))
save('Signal Journey','#142749 #14516b #238c9f',
     group(rep(6,lambda i:line(f'M{i*16+8} 0V96 M0 {i*16+8}H96','#cffffd',1)),op=.15)+
     line('M0 30H18V15H32 M69 78H84V67H98','#3db7c1',3)+dot(32,15,3,T)+dot(69,78,3,T)+
     box(11,23,74,49,10,'ink',T,2)+
     line('M19 48H31L39 31 49 62 58 37 65 48H77','#56ffcb',4)+
     dot(19,48,3.5,W)+dot(77,48,3.5,W)+jewel(74,21,9,Y)+line('M29 80H56','#b3fff9',3))
save('SimQuest','#352169 #644cbc #cb88ff',
     group(rep(3,lambda i:line(f'M{32+i*16} 15V81 M15 {32+i*16}H81','snow',6)),48,-20,45)+
     group(box(-26,-26,52,52,7,'ink','#d4cdff',3)+box(-18,-18,36,36,6,'aqua',N),48,48,45)+
     line('M36 48L45 57 61 39',N,7)+line('M36 46L45 55 61 37',W,5)+
     jewel(75,19,10,Y)+jewel(18,75,6,'snow'))
(folder/(str(names.index('RailVista'))+'.svg')).write_bytes((root.parents[2]/'web-games/railvista/assets/icon.svg').read_bytes())
import runpy
runpy.run_path(str(Path(__file__).with_name('new-online-icons.py')))
assert all((folder/(str(i)+'.svg')).exists() for i,name in enumerate(names) if name not in ('雾港行动','烬雪行','云海战旗'))
