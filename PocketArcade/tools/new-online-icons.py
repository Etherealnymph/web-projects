"""Icons for educational games and the campus tours. Use the same IDs as the native links."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
places=[
 ('SimQuest 实验室','#5450ae','#202454','<rect x="23" y="23" width="50" height="50" rx="6" stroke-width="4" fill="#332b6b" stroke="#fcf3cd"/><path d="M12 38H23M12 54H23M73 38H84M73 54H84M37 12V22M58 12V22M37 74V84M58 74V84M26 46H38L44 34L53 60L60 45H71" stroke="#56ffd6" stroke-width="5" fill="none"/>'),
 ('Field Drift 实验室','#10627d','#07203d','<g fill="none" stroke-width="3" stroke="#73e8ec">'+''.join(f'<ellipse cx="48" cy="48" rx="18" ry="40" transform="rotate({a} 48 48)"/>' for a in range(0,180,60))+'</g><circle cx="48" cy="48" r="9" fill="#ffc57a"/>'),
 ('逻辑织机','#356a72','#183440','<path d="M12 21H27V35M12 71H27V61M61 48H83V27" stroke="#fdeb97" fill="none" stroke-width="5"/><path d="M22 28H42A20 20 0 0 1 42 68H22Z" fill="#bcf9e2"/><circle cx="67" cy="48" r="6" fill="#fcaf57"/>')
]
for i,(name,sky,base) in enumerate([
 ('环华科过山车','#e18b56','#572f5b'),('清水河之旅','#30b8d8','#086a9f'),('沙河之旅','#74c0c0','#1f6273'),
 ('珠海一中','#f0b158','#045884'),('浙大紫金港','#8672ce','#2b406c'),('浙大玉泉','#78c294','#154458')]):
    towers=''.join(f'<path fill="#fff1d2" d="M{x} 71V{y}h{w}V71z"/><path fill="#363756" d="M{x-3} {y}l{w//2+3} -9 {w//2+3} 9Z"/>'+''.join(f'<rect x="{x+j}" y="{k}" width="4" height="5" fill="#3c5472"/>' for j in range(3,w-3,8) for k in range(y+4,65,11)) for x,y,w in [(8,42-i%3*5,21),(31,30+i%2*10,26),(60,48-i%3*4,23)])
    art=f'<circle cx="{70-6*(i%2)}" cy="20" r="10" fill="#ffdd86"/><path d="M0 53Q16 32 34 51T96 42V96H0Z" fill="#144962"/>'+towers+'<path d="M0 78Q22 60 56 72T96 56V96H0Z" fill="#4ca177"/><path d="M0 83Q30 88 53 78T96 72" stroke="#ffe2ab" stroke-width="4" fill="none"/>'
    if i==0:art+='<path d="M-4 31Q31 -1 57 44T101 25" stroke="white" fill="none" stroke-width="4"/>'
    places.append((name,sky,base,art))
for web in [root/'web',root/'tablet/web']:
    names=re.findall(r"^    \['([^']+)'",(web/'online.js').read_text(encoding='utf8'),re.M)
    for name,a,b,art in places:
        (web/'covers/web'/f'{names.index(name)}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="sky" x2=".2" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs><rect width="96" height="96" fill="url(#sky)"/>{art}</svg>',encoding='utf8')
