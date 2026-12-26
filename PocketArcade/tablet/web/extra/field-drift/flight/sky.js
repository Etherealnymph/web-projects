'use strict';
const Horizon=(()=>{
  const TAU=2*Math.PI,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  function paint(c,col,x0,y0,x1,y1,r=0){
    const g=r?c.createRadialGradient(x0,y0,0,x0,y0,r):c.createLinearGradient(x0,y0,x1,y1);
    col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));
    return g;
  }
  function halo(c,x,y,r,center,mid){
    c.fillStyle=paint(c,[center,mid||center.slice(0,7)+'38',center.slice(0,7)+'00'],x,y,0,0,r);
    c.fillRect(x-r,y-r,2*r,2*r);
  }
  function path(c,x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function canvas(w,h){
    const b=document.createElement('canvas');b.width=Math.max(1,Math.ceil(w));b.height=Math.max(1,Math.ceil(h));return b.getContext('2d');
  }
  function texture(random){
    const noise=Float32Array.from({length:65536},()=>random());
    function sample(x,y){
      const u=Math.floor(x),v=Math.floor(y),i=(u&255)+((v&255)<<8),j=((u+1)&255)+((v&255)<<8);
      let a=x-u,b=y-v;a=a*a*(3-2*a);b=b*b*(3-2*b);
      return (1-b)*(noise[i]*(1-a)+noise[j]*a)+b*(noise[(i+256)&65535]*(1-a)+noise[(j+256)&65535]*a);
    }
    return (x,y,n=6)=>{
      let a=.57,t=0;
      for(let i=0;i<n;i++){
        t+=a*sample(x,y);a*=.49;
        const k=x;x=1.75*x+1.13*y+3.12;y=-1.13*k+1.75*y;
      }
      return t;
    };
  }
  function dust(c,w,h,noise){
    // A tilted, turbulent galactic dust lane, baked at resize.
    const tw=Math.min(980,Math.round(w)),th=Math.round(tw*h/w),b=canvas(tw,th),im=b.createImageData(tw,th);
    const px=im.data;
    for(let y=0,i=0;y<th;y++)for(let x=0;x<tw;x++,i+=4){
      const u=x/tw,v=y/th,m=noise(u*3,2*v,4),vortex=1.3*(m-.47);
      const lane=Math.abs(v+.45*u-.57+.24*(m-.53));
      const f=noise(6*u+vortex,6*v+vortex,7);
      const d=clamp(Math.pow(Math.max(0,f-.26),2.7)*6*clamp(1-lane*3.9));
      const cloud=clamp(.95-Math.abs(v-.67)*3.6)*clamp((noise(u*4,26*v+vortex*.34,6)-.42)*2.1);
      px[i]=112+v*188;px[i+1]=130+f*67;px[i+2]=220-v*34;
      px[i+3]=clamp(d*.5+cloud*.45)*255;
    }
    b.putImageData(im,0,0);
    c.save();c.globalCompositeOperation='screen';c.drawImage(b.canvas,0,0,w,h);c.restore();
  }
  function giant(c,x,y,r,random,noise){
    c.save();c.translate(x,y);c.rotate(-.32);
    halo(c,0,0,r*1.58,'#ffdfc688','#ff9f9e48');
    // The far half of each belt is occulted by the planet.
    const belts=[];
    for(let i=0;i<190;i++){
      const a=1.23+random()*.95;
      if(a>1.71&&a<1.8||a>1.92&&a<1.96)continue;
      belts.push([a,random()*1.2+.3,random()*(a>1.8?.32:.19),random()>.4?'#ffefd0':'#f4b1ac']);
    }
    function band(near){
      c.save();
      for(const [a,l,alpha,color] of belts){
        c.globalAlpha=alpha*(near?.82:.72);c.lineWidth=l*r/200;c.strokeStyle=color;
        c.beginPath();c.ellipse(0,0,r*a,r*a*.171,0,near?0:Math.PI,near?Math.PI:TAU);c.stroke();
      }
      c.restore();
    }
    band(false);
    const size=clamp(Math.floor(r*3),280,820),g=canvas(size,size),im=g.createImageData(size,size),p=im.data;
    for(let yy=0,i=0;yy<size;yy++)for(let xx=0;xx<size;xx++,i+=4){
      const u=xx*2/size-1,v=yy*2/size-1,z2=1-u*u-v*v;
      if(z2<0)continue;
      const z=Math.sqrt(z2),lat=v*2.5+.45*z+.12*u;
      const f=noise(1.8*u,4*lat,4),haze=noise(u*2,10*lat+f*.43,5);
      const ripples=.25*Math.sin(46*lat+4.6*f)+.10*Math.sin(220*lat+15*haze);
      const light=clamp(.74*v+.61*u+.02*z+.33),air=Math.pow(1-z,3);
      const warm=Math.pow(light,.85),patch=(.52*f+.48*haze-.54+ripples*.35)*(10+88*warm);
      p[i]=38+warm*193+air*79+patch;
      p[i+1]=39+warm*91+air*90+patch+light*light*26;
      p[i+2]=86+warm*60+air*96+patch*.8;
      p[i+3]=255*clamp(z*14);
    }
    g.putImageData(im,0,0);
    c.drawImage(g.canvas,-r,-r,r*2,r*2);
    c.strokeStyle=paint(c,['#99bfff33','#fecbc0aa','#fffedc'],0,-r,0,r);c.lineWidth=Math.max(1.3,r*.01);
    c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();band(true);c.restore();
  }
  function backdrop(w,h,density,day,index){
    const random=Drift.rng(334+index*42),noise=texture(random),mobile=w<.88*h;
    const c=canvas(w*density,h*density);
    c.scale(density,density);
    const tones=[
      ['#070e29','#1b2958','#704d88','#fd968a','#ffd996'],
      ['#05162c','#174465','#4c83a8','#e59cc7','#f9caad'],
      ['#180f30','#4d3275','#924475','#f16563','#ffbe77'],
      ['#031233','#123d5e','#119598','#8ec6bb','#ffdda3'],
      ['#040823','#201550','#472d78','#9d6099','#ffbfaa'],
      ['#100c33','#292b65','#785489','#d77085','#ffd59c'],
      ['#0c1130','#144768','#4f81a2','#e6a6a4','#ffe3ac'],
      ['#0a0f21','#322869','#8353a3','#dc6c9c','#ffc28c']];
    const palette=tones[index%tones.length].slice();
    if(day){palette[0]='#102445';palette[1]='#375580';}
    const locX=w*(mobile?.65:.747),locY=h*(mobile?.246:.313),r=mobile?w*.202:Math.min(w*.13,h*.225);
    c.fillStyle=paint(c,palette,0,0,0,h*.8);c.fillRect(0,0,w,h);
    const glowX=w*(mobile?.54:.773),glowY=h*(mobile?.52:.696);
    halo(c,glowX,glowY,h*.65,'#ffe8a5fa','#ff6c8052');
    dust(c,w,h,noise);
    for(let i=0;i<w*h/470;i++){
      const x=random()*w,y=random()*h*.69,a=random()*(1-y/h);
      c.globalAlpha=a;
      path(c,x,y,i%31===0?1.62:.25+random()*.67,i%3===0?'#a1ddff':'#fff8e3');
      if(i%120===1)halo(c,x,y,11,'#d3f7ffa0','#84bbff22');
    }
    c.globalAlpha=1;giant(c,locX,locY,r,random,noise);
    const mx=locX-r*1.5,my=locY-r*.66;
    path(c,mx,my,r*.118,paint(c,['#344174','#db9099','#ffe5b0'],mx,my-r*.1,mx+r*.06,my+r*.08));
    for(let j=0;j<200;j++){
      const x=random()*w,y=h*(.47+random()*.31);
      c.globalAlpha=random()*.28;c.fillStyle=paint(c,['#ffa2ae00','#fff0bb','#ffd1b000'],x-85,y,x+85,y);
      c.fillRect(x-85,y,170,1+random()*3);
    }
    c.globalAlpha=1;
    halo(c,glowX,glowY,h*.22,'#fffad6','#ffc16944');
    path(c,glowX,glowY,Math.min(h,w)*.044,'#fff2ce');
    return c.canvas;
  }
  function ridge(w,h,zoom,i){
    const random=Drift.rng(93021+i*34);
    const rows=[
      [ .765,.156,'#915678','#fa9893','#ed9292'],
      [ .828,.173,'#483e6c','#b96487','#ae6494'],
      [ .893,.191,'#28305a','#724d80','#493e72'],
      [ 1.0,.235,'#151e39','#3f3767','#191e40'],
      [ 1.10,.21,'#070f23','#18213b','#0b1129']];
    const [base,scale,dark,rim,low]=rows[i];
    const length=Math.floor(w*1.24),peak=h*scale;
    const c=canvas(length*zoom,h*zoom);c.scale(zoom,zoom);
    const points=[];
    // Periodic multi-octave ridge. Endpoints meet when a layer scrolls through the origin.
    const octaves=Array.from({length:9},(_,j)=>Array.from({length:4<<j},()=>random()-.5));
    const rough=x=>octaves.reduce((height,arr,j)=>{
      const t=x/length*arr.length,k=Math.floor(t),f=t-k;
      return height+(arr[k%arr.length]*(1-f)+arr[(k+1)%arr.length]*f)*Math.pow(.585,j);
    },0);
    for(let x=0;x<=length;x++)points.push([x,h*base-peak*(.53+rough(x)*.93+.25*Math.cos((x/length-.19*i)*Math.PI*6))]);
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    c.lineTo(length,h);c.lineTo(0,h);c.closePath();
    c.fillStyle=paint(c,[dark,dark,low],0,h*(base-scale),0,h*base);c.fill();
    c.save();c.clip();c.fillStyle=rim;
    for(let k=1;k<length-1;k+=2){
      const [x,y]=points[k],grade=(y-points[k-1][1])*.55+(points[k+1][1]-y)*.45;
      c.globalAlpha=clamp(.12+grade*.32+random()*.12,0,.64);c.beginPath();c.moveTo(x-1,y-3);
      c.lineTo(x+4,y-2);c.lineTo(x-peak*.19,y+peak*(.21+random()*.53));c.fill();
    }
    c.globalAlpha=.5;c.fillStyle=paint(c,['#ffd2b600',low],0,h*(base-scale*.83),0,h*base);
    c.fillRect(0,h*(base-scale*1.45),length,h);
    if(i===3){
      c.globalAlpha=.76;
      for(let j=0;j<length/26;j++){
        const [x,y]=points[Math.floor(random()*length)];
        c.fillStyle=random()<.65?'#ffae75':'#71daee';c.fillRect(x,y+random()*32+4,random()*2+1,1.4);
      }
    }
    c.restore();
    if(i>=2)for(let k=1;k<length-2;k+=Math.floor(1+random()*(i+2))){
      const [x,y]=points[k],size=(h/700)*Math.pow(i-1,1.62)*(.5+random()**4*6.7);
      c.fillStyle=dark;c.beginPath();c.moveTo(x-size*.2,y+3);c.lineTo(x,y-size);c.lineTo(x+size*.2,y+3);c.fill();
    }
    return c.canvas;
  }
  function make(w,h,dpr,day,index){
    const scale=Math.min(dpr,1.65,2460/w,1820/h);
    const back=backdrop(w,h,scale,day,index);
    const layers=Array.from({length:5},(_,i)=>ridge(w,h,Math.min(scale,1.38),i));
    const random=Drift.rng(617);
    const sparks=Array.from({length:Math.min(200,Math.floor(w*h/5100))},()=>[random()*w,random()*h*.64,random()*6,random()*.75+.55]);
    return (c,offset,t)=>{
      c.drawImage(back,0,0,w,h);
      for(const [x,y,f,r] of sparks){
        c.globalAlpha=.43+.35*Math.sin(f+t*1.7);
        path(c,x,y,r,'#fff8ef');
      }
      c.globalAlpha=1;
      const length=Math.floor(w*1.24);
      const mist=['#ffbe995d','#ec92a650','#bd84c93c','#7772ac26','#00000000'];
      for(let i=0;i<5;i++){
        const x=-(offset*[.028,.067,.13,.23,.49][i])%length;
        const layer=layers[i],yi=[.75,.82,.88,.962,1][i]*h;
        c.drawImage(layer,x,0,length+.4,h);if(x+length<w)c.drawImage(layer,x+length,0,length+.4,h);
        if(i<4){
          const tint=mist[i],none=tint.slice(0,7)+'00';
          c.fillStyle=paint(c,[none,tint,none],0,yi-h*.13,0,yi+h*.13);c.fillRect(0,yi-h*.13,w,h*.26);
        }
      }
    };
  }
  return {make,halo,path,paint};
})();
