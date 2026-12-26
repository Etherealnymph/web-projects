import {useId} from 'preact/hooks';
import {I} from './view.jsx';

const arc=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const noise=n=>{const t=Math.sin(n*123.91+52.11)*14523;return t-Math.floor(t)};
function waves(x,y,w,n,key=1){
  return arc(n,i=>{
    const a=x+noise(i+key)*w,b=y+noise(i+key+300)*54,l=4+noise(i+key+900)*42;
    return <path d={'M'+a+' '+b+'h'+l} key={i} opacity={.12+noise(i+44)*.5}/>
  });
}
function Fir({x,y,s}){
  return <g transform={'translate('+x+' '+y+') scale('+s+')'}>
    <path d="M0 0V-88" stroke="currentColor" stroke-width="2"/>
    {arc(10,i=><path key={i} d={'M0 '+(-92+i*7)+'l'+(-4-i*1.26)+' '+(13+i*.2)+' 4 -2 -4 5 '+(i*1.26+4)+' -3 '+(i*1.26+4)+' 2 -4 -6 4 3Z'}/>)}
  </g>
}
export function Panorama(){
  const id='a'+useId().replace(/:/g,'');
  return <svg className="panorama" viewBox="0 0 820 228" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id={id+'sky'} x2="0" y2="1">
        <stop stop-color="#ceded6"/><stop offset=".74" stop-color="#f3e8ca"/><stop offset="1" stop-color="#abc4bd"/>
      </linearGradient>
      <linearGradient id={id+'water'} x2=".2" y2="1">
        <stop stop-color="#aec9bd"/><stop offset="1" stop-color="#76a39b"/>
      </linearGradient>
      <linearGradient id={id+'mist'}>
        <stop offset="0" stop-color="var(--hero)"/><stop offset=".34" stop-color="var(--hero)" stop-opacity=".86"/>
        <stop offset=".76" stop-color="var(--hero)" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path fill={'url(#'+id+'sky)'} d="M0 0H820V228H0Z"/>
    <circle cx="610" cy="79" r="38" fill="#fff6d8"/>
    <g stroke="#fdf8e8" fill="none" opacity=".6" stroke-linecap="round">
      <path d="M438 67h101m-31 5h74m55-23h69m-83 5h40M386 105h112"/>
      <circle cx="610" cy="79" r="46" opacity=".7"/>
      <circle cx="610" cy="79" r="53" opacity=".45"/>
    </g>
    <path d="M222 118L363 59L385 64L420 47L471 73L505 69L529 90L547 86L587 101L612 92L647 87L704 49L722 55L742 32L820 64V167H218Z" fill="#b0c1ad"/>
    <path d="M220 125L353 84L416 89L441 73L473 83L516 103L553 98L596 114L656 99L707 72L721 75L778 44L820 67V169H220Z" fill="#93afa3"/>
    <path d="M684 93l64-43 18-2 28-16 26-3v108l-219 10 31-16 27-15Z" fill="#628f86"/>
    <path d="M232 148V97L336 79L394 101L460 95L488 109L519 115L561 135L604 143L590 149Z" fill="#77a095"/>
    <path fill={'url(#'+id+'water)'} d="M0 145H820V228H0Z"/>
    <g stroke="#fff3ce" stroke-width="1.1">{waves(485,146,280,74)}{waves(580,149,43,28,336)}</g>
    <g fill="#416f67" color="#416f67">
      <path d="M655 147L695 121L723 121L775 84L820 80V155L730 152Z"/>
      {arc(37,i=><Fir key={i} x={678+i*4} y={139-i*1.35} s={.085+noise(i)*.39}/>)}
    </g>
    <g transform="translate(603 175)">
      <path d="M-18 -2h37l-5 4h-27Z" fill="#355754"/>
      <path d="M0 -3V-38M-2 -2H-15" stroke="#365e56" stroke-width="1.2"/>
      <path d="M-2 -36V-5H-15ZM2 -30Q13 -16 12 -5H2Z" fill="#fff9e4"/>
      <path d="M-19 5h33M-6 9h30M-12 12H5" stroke="#f4dfb9" opacity=".83"/>
    </g>
    <g fill="#234f49" color="#234f49">
      <path d="M582 228L643 208L685 206L722 184L780 173L820 155V228Z"/>
      {arc(20,i=><Fir key={i} x={683+i*8.4} y={219-i*2} s={.15+noise(i+70)*(.34+i*.058)}/>)}
    </g>
    <g stroke="#355753" fill="none" stroke-width="1.45" stroke-linecap="round">{[[535,47],[560,36],[513,55],[559,59]].map(([x,y],i)=><path key={i} d={'M'+x+' '+y+'q4-1 7 3q3-5 8-5'}/>)}</g>
    <rect width="820" height="228" fill={'url(#'+id+'mist)'}/>
  </svg>
}
function Leaves(){
  return <g transform="rotate(-23,100,180)" fill="currentColor">
    <path d="M56 316Q147 179 126 47" stroke="currentColor" stroke-width="2" fill="none"/>
    {arc(8,i=><g transform={'translate('+(91+i*9-i*i*.64)+' '+(257-i*26)+') rotate('+(-15+i*1.8)+')'} key={i}>
      <path d="M0 0Q-64 2 -77 -53Q-24 -43 0 0Z" opacity={.38+i*.067}/>
      <path d="M0 -8Q59 0 73 -36Q19 -35 0 -8Z" opacity={.75-i*.05}/>
      <path d="M0 0L-68 -47M0 -8L61 -31" fill="none" stroke="var(--paperleaf)" stroke-width=".9"/>
    </g>)}
  </g>
}
export function coverTone(book){
  if(book.sample!=null)return book.sample;
  let seed=0;
  for(const c of book.title)seed=seed*31+c.charCodeAt(0)&65535;
  return seed%7;
}
export function BookCover({book,hero=false}){
  const tone=coverTone(book);
  if(book.cover&&/^data:image\/(?:jpeg|webp|png);base64,/.test(book.cover))
    return <div className="cover real" aria-hidden="true"><img src={book.cover} loading="lazy" alt=""/></div>;
  return <div className={'cover design d'+tone+(hero?' heroCover':'')} aria-hidden="true">
    <svg viewBox="0 0 200 282" preserveAspectRatio="none">
      {tone===0?<g>
        <circle cx="126" cy="137" r="35" fill="#f7c285"/>
        <path d="M0 149L41 117L48 119L87 156L113 161L136 170L191 153L200 148V282H0Z" fill="#7fa59d"/>
        <path d="M0 158L64 143L105 167L156 179L200 160V282H0Z" fill="#346970"/>
        <path d="M0 181H200V282H0Z" fill="#194a54"/>
        <g stroke="#c9e1ca" stroke-width=".7">{waves(0,180,198,64)}</g>
        <g stroke="#eff3d9" stroke-width="1.3" fill="none"><path d="M71 116q5 0 8 4q5-5 8-5M57 105l5 3 5-4M151 94q5 0 8 4q3-4 9-4"/></g>
        <path d="M0 206L55 188L89 201L121 194L200 225V282H0Z" fill="#12323c"/>
        <path d="M101 199l3-33h7l4 33ZM102 165v-8h11v8Z" fill="#f5e8c8"/><path d="M99 157l8-6 9 6ZM101 173h12v7h-12Z" fill="#d87b51"/>
        <path d="M101 160l-88-15v24Z" fill="#fff3b5" opacity=".42"/>
      </g>:tone===1?<g>
        {arc(54,i=><circle key={i} cx={noise(i)*200} cy={noise(85+i)*282} r={.3+noise(i+93)*1.2} fill="#f5e8bc" opacity={.2+noise(i+299)*.8}/>)}
        <g transform="translate(107 167) rotate(-32)" fill="none" stroke="#e0c27c">
          {arc(4,i=><ellipse key={i} rx={48+i*18} ry={21+i*13} stroke-width=".95" opacity={.95-i*.2}/>)}
          <circle r="27" fill="#f3cf7e"/><circle cx="41" cy="30" r="7" fill="#d78254"/><circle cx="-78" cy="-21" r="5" fill="#d8e4dc"/>
        </g>
      </g>:tone===2?<Leaves/>:tone===3?<g>
        <circle cx="85" cy="161" r="54" fill="#ffe2ae"/>
        <path d="M0 159L35 118L64 146L126 93L200 173V282H0Z" fill="#d3986a"/>
        <path d="M0 167L51 136L104 173L148 157L181 120L200 141V282H0Z" fill="#a95641"/>
        <path d="M0 142L24 160L64 175L77 208L124 189L160 183L200 149V282H0Z" fill="#703d36"/>
        <g fill="#412f2c" color="#412f2c">{arc(24,i=><Fir key={i} x={i*9} y={230+noise(i)*18} s={.25+noise(i+22)*.5}/>)}</g>
        <path d="M0 210L55 220L93 207L129 222L200 201V282H0Z" fill="#412f2c"/>
      </g>:tone===4?<g fill="none" stroke="currentColor" transform="translate(95 167) rotate(25)">
        {arc(18,i=><rect key={i} width={116-i*5} height={80-i*2} x={-58+i*2.5} y={-40+i} transform={'rotate('+i*3+')'} stroke-width="1.2"/>)}
      </g>:tone===5?<g>
        {arc(14,i=><path key={i} d={'M-10 '+(119+8*i)+'q52 -42 106 4t125 0'} fill="none" stroke="currentColor" stroke-width="2"/>)}
      </g>:<g fill="none" stroke="currentColor">{arc(11,i=><circle key={i} cx={80+i*4} cy={166+i*3} r={19+i*6} stroke-width="1.2"/>)}</g>}
    </svg>
    <div className="coverTitle">{book.title}</div>
    <div className="coverFoot">{book.author||book.kind.toUpperCase()}</div>
  </div>
}
