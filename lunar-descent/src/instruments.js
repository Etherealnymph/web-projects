// Interface glyphs, radar, flight recorder and synthesised cockpit audio.
(function(root){
  'use strict';
  const paths={
    down:'M5 9l7 7 7-7',up:'M5 15l7-7 7 7',
    mute:'M11 4L5.5 9H2v6h3.5l5.5 5z M16 9l6 6m0-6l-6 6',
    sound:'M11 4L5.5 9H2v6h3.5l5.5 5z M15.5 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
    expand:'M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5',
    collapse:'M3 8h5V3m8 0v5h5M3 16h5v5m13-5h-5v5',
    help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0 M9.5 9a2.56 2.56 0 1 1 3.9 2.25C12.5 11.79 12 12 12 13.5m0 3v.25',
    height:'M2 3h20M2 21h20M9 9l3-3 3 3M9 15l3 3 3-3M12 6v12',
    vertical:'M12 3v15m-6-6 6 6 6-6M5 22h14',
    horizontal:'M3 12h18M8 7l-5 5 5 5m8-10 5 5-5 5',
    tilt:'M3 19h18M3 19 19 5M12 11a12 12 0 0 1 3.5 8',
    fuel:'M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M2 21h15M4 10h11m0 3h2q2 0 2 2v1a1.5 1.5 0 0 0 3 0V9L18 5m1 1v3h3',
    engine:'M9 3h6l1.5 5 3 6H4.5l3-6zM7.5 8h9M8 17v2m8-2v2m-4-2v5',
    pilot:'M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2M12 7V3m-2 0h4M8 12v3m8-3v3M1 12v3m22-3v3',
    hand:'M6 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6.8a1.5 1.5 0 0 1 3 0V11 6.5a1.5 1.5 0 0 1 3 0v8.4c0 4-2 7-6.2 7-3 0-4.6-1.5-6.3-4L2 13q-.6-3.5 2.4-1.8L6 13',
    bolt:'M13.7 2 4 13h7l-1 9 10-12h-7.5z',
    restart:'M4 3v6h6M4 9a8.8 8.8 0 1 1 0 7',
    back:'M8 5 11 2m-3 3 3 3M9 5a8.4 8.4 0 1 1-5 6.5 M14.5 10h-4l-.4 3.2c5.7-1.7 5.2 5.6-.2 3.2',
    play:'M5 3.9q0-1.5 1.4-.7l13.4 8q1.2.8 0 1.6l-13.4 8Q5 21.6 5 20.1z',
    pause:'M5 4h4v16H5zM15 4h4v16h-4z',
    chart:'M3 3v18h18M6 15l4-5 4 3 6-8',
    camera:'M4 6.5h3L9 4h6l2 2.5h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M2 12h4m12 0h4M12 2v4m0 12v4M12 11v2m-1-1h2',
    close:'M5 5l14 14M19 5 5 19',
    landed:'M21 12a9 9 0 1 1-9-9q2.5 0 4.2 1M7.5 11.5l4 4L21 5',
    failed:'M12 3 1.5 21h21zM12 9v5m0 3v.4',
    save:'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5'
  };
  function icon(node,key){
    const target=node.matches('i')?node:node.querySelector('i');
    if(!target||target.dataset.drawn===key)return;
    target.dataset.drawn=key;
    target.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause'].includes(key)?'currentColor':'none')+'"><path d="'+paths[key]+'"/></svg>';
  }
  document.querySelectorAll('i[data-i]').forEach(i=>icon(i,i.dataset.i));

  const F=Flight, accent='#ffc16d',mint='#78f2e2',warn='#ff8a6b';
  function radar(canvas,tape){
    const s=tape.now,w=canvas.width,c=canvas.getContext('2d'),r=89;
    c.setTransform(w/230,0,0,w/230,w*.5,w*.5);
    c.clearRect(-115,-115,230,230);
    const max=Math.max(12, Math.ceil(F.distance(s)/.827/5)*5);
    const zoom=r/max;
    const line=(x,y,u,v,color,width=1)=>{
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke();
    };
    const circle=(x,y,radius,color,width=1,fill)=>{
      c.beginPath();c.arc(x,y,radius,0,2*Math.PI);
      if(fill){c.fillStyle=fill;c.fill();}
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    };
    const backdrop=c.createRadialGradient(0,0,0,0,0,r);
    backdrop.addColorStop(0,'rgba(33,81,90,.25)');backdrop.addColorStop(1,'rgba(2,13,25,.5)');
    circle(0,0,r,'#b3c6dd7a',.9,backdrop);
    for(let i=0;i<72;i++){
      const a=i*Math.PI/36,x=Math.sin(a),y=Math.cos(a);
      const len=i%9===0?9:i%3===0?5:2.5;
      line(x*(r-len),y*(r-len),x*r,y*r,i%9===0?'#d6e3f5ca':'#b1ced976',i%9===0?1.35:1);
    }
    c.font='600 11px Space, sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(const [label,x,y] of [['N',0,-102],['E',102,0],['S',0,103],['W',-103,0]]){
      c.fillStyle=label==='N'?'#f1f7ff':'#abbccc';c.fillText(label,x,y);
    }
    c.save();
    c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.clip();
    circle(0,0,r*.67,'#adbcd542',.85);
    circle(0,0,r*.34,'#adbcd542',.85);
    c.setLineDash([3,4]);
    line(-r,0,r,0,'#cfe2f254');line(0,-r,0,r,'#cfe2f254');
    c.setLineDash([]);
    const targetRadius=Math.max(6,tape.site.radius*zoom);
    circle(0,0,targetRadius,mint,1.35,'#78f2e217');
    line(-11,0,11,0,mint,1.25);line(0,-11,0,11,mint,1.25);
    const stroke=(from,to,col,dash)=>{
      c.strokeStyle=col;c.lineWidth=1.65;c.setLineDash(dash);c.beginPath();
      for(let i=from;i<to;i+=30){
        const frame=tape.frames[i];
        c.lineTo(zoom*frame.x,zoom*frame.z);
      }
      const final=tape.frames[to];c.lineTo(zoom*final.x,zoom*final.z);c.stroke();c.setLineDash([]);
    };
    if(tape.comparison){
      const cmp=tape.comparison;
      c.beginPath();c.setLineDash([2,3]);c.strokeStyle=warn;c.lineWidth=1.8;
      for(let i=cmp.decision;i<=cmp.end;i+=12)c.lineTo(cmp.frames[i].x*zoom,cmp.frames[i].z*zoom);
      c.stroke();c.setLineDash([]);
    }
    stroke(0,tape.position,'#ffbf6fc9',[]);
    stroke(tape.position,tape.frames.length-1,tape.last.end?.status==='success'?mint:warn,[3,3.5]);
    if(tape.last.end && tape.last.end.status!=='success'){
      const x=tape.last.x*zoom,z=tape.last.z*zoom;
      line(x-4,z-4,x+4,z+4,warn,2);line(x+4,z-4,x-4,z+4,warn,2);
    }
    c.translate(s.x*zoom,s.z*zoom);
    if(F.horizontal(s)>0.11){
      c.rotate(Math.atan2(s.vx,-s.vz));
      c.beginPath();c.moveTo(0,-10);c.lineTo(6.6,7);c.lineTo(0,4);c.lineTo(-6.6,7);c.closePath();
      c.strokeStyle='#1b222d';c.lineWidth=2;c.stroke();
      c.fillStyle=accent;c.shadowColor='#efaa48ad';c.shadowBlur=10;c.fill();
    }else circle(0,0,3.5,accent,1,accent);
    c.restore();
  }

  const clock=s=>{
    const tenths=Math.floor(s*10+1e-6);
    return String(Math.floor(tenths/600)).padStart(2,'0')+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+tenths%10;
  };
  function charts(parent,tape,jump){
    parent.replaceChildren();
    for (const [name,unit,fn,color] of [
      ['离地高度','m',s=>Math.max(0,F.altitude(s,tape.terrain)),mint],
      ['垂直速度','m/s',s=>s.vy,'#8ab6ff'],
      ['水平速度','m/s',F.horizontal,'#daa3fb'],
      ['主推力','%',s=>s.power*100,accent]
    ]){
      const canvas=document.createElement('canvas');
      canvas.tabIndex=0;
      canvas.setAttribute('aria-label',name+'随时间变化曲线，点按可跳转');
      parent.append(canvas);
      const w=canvas.clientWidth,h=canvas.clientHeight;
      canvas.width=w*2;canvas.height=h*2;
      const c=canvas.getContext('2d');c.scale(2,2);
      const data=tape.frames.map(fn),end=data.length-1;
      const old=tape.comparison?.frames.map(fn);
      let lo=0,hi=0;
      for(const v of data){if(v<lo)lo=v;if(v>hi)hi=v;}
      if(old)for(const v of old){if(v<lo)lo=v;if(v>hi)hi=v;}
      const y=v=>h-15-(h-43)*(v-lo)/Math.max(hi-lo,1);
      const x=i=>1+i/end*(w-2);
      function draw(tick){
        c.clearRect(0,0,w,h);
        c.font='13px Space, Microsoft YaHei, sans-serif';c.textAlign='left';c.fillStyle='#e1e8ee';
        c.fillText(name+'   '+data[tick].toFixed(2)+' '+unit,2,15);
        c.textAlign='right';c.fillStyle='#bdc9d9';c.fillText('T+ '+clock(tick/120),w-2,15);
        c.strokeStyle='#d5e2ef3b';c.lineWidth=1;
        c.beginPath();c.moveTo(0,y(0));c.lineTo(w,y(0));c.stroke();
        c.lineWidth=1.75;
        c.strokeStyle=color;
        for(const [from,to,style] of [[0,tape.recorded,[]],[tape.recorded,end,[3,4]]]){
          c.setLineDash(style);c.beginPath();
          for(let i=from;i<=to;i+=6)c.lineTo(x(i),y(data[i]));
          c.lineTo(x(to),y(data[to]));c.stroke();
        }
        c.setLineDash([]);
        if(old){
          c.setLineDash([2,3]);c.strokeStyle=warn;c.lineWidth=1.5;c.beginPath();
          for(let i=tape.comparison.decision;i<old.length;i+=4)c.lineTo(x(i),y(old[i]));
          c.stroke();c.setLineDash([]);
        }
        for(const e of tape.events){
          c.fillStyle=e.type==='fault'?warn:'#d9ecfe';c.fillRect(x(e.tick)-1,25,2,h-33);
        }
        c.fillStyle='#eef2f8b3';c.fillRect(x(tick),23,1,h-30);
        c.fillStyle=color;c.beginPath();c.arc(x(tick),y(data[tick]),3,0,Math.PI*2);c.fill();
      }
      const sample=e=>F.clamp(Math.round((e.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth*end),0,end);
      canvas.onpointermove=e=>draw(sample(e));
      canvas.onpointerleave=()=>draw(tape.position);
      canvas.onclick=e=>jump(sample(e));
      canvas.onkeydown=e=>{if(e.key==='Enter')jump(tape.position);};
      draw(tape.position);
    }
  }

  // Audio is generated locally, only after the sound button is pressed.
  class Sound {
    enabled=false;
    on(){
      if(!this.ctx){
        const c=this.ctx=new AudioContext();
        const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate),arr=buffer.getChannelData(0);
        let v=0;
        const random=LunaTerrain.random(317);
        for(let i=0;i<arr.length;i++){ v=0.91*v+(random()*2-1)*.15;arr[i]=v; }
        const src=c.createBufferSource();src.buffer=buffer;src.loop=true;
        const filter=this.filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=320;
        this.engine=c.createGain();this.engine.gain.value=0;
        src.connect(filter).connect(this.engine).connect(c.destination);src.start();
      }
      this.ctx.resume();this.enabled=true;this.beep(670,.11);
    }
    off(){this.enabled=false;if(this.ctx)this.ctx.suspend();}
    beep(freq=760,length=.085,late=0){
      if(!this.enabled)return;
      const c=this.ctx,start=c.currentTime+late;
      const wave=c.createOscillator(),gain=c.createGain();
      wave.frequency.value=freq;wave.type='sine';
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.042,start+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,start+length);
      wave.connect(gain).connect(c.destination);wave.start(start);wave.stop(start+length+.01);
    }
    update(power){
      if(!this.ctx)return;
      this.engine.gain.setTargetAtTime(.42*power,this.ctx.currentTime,.073);
      this.filter.frequency.setTargetAtTime(170+power*410,this.ctx.currentTime,.08);
    }
  }
  root.Instruments={icon,radar,clock,charts,Sound};
})(globalThis);
