/* A vector photoplot, rendered once per board. x,z are in scene units. */
'use strict';
window.Silk=(()=>{
  const {rnd,tau}=Space;
  const L=17.2,D=11.4;
  const sockets=[[-7.86,-4.99],[7.86,-4.99],[-7.86,4.99],[7.86,4.99]];
  const routes=[
    {name:'5V',path:[[-7.7,0],[-6.65,0],[-6.52,-.13],[-5.93,-.13]],color:'#ffb244'},
    {name:'F1',path:[[-5.93,-.13],[-5.03,-.13],[-4.3,-.86]],color:'#ffbe67'},
    {name:'3V3',path:[[-4.3,-.86],[-3.39,-.86],[-2.93,-.4],[-2.24,-.4],[-1.79,.05],[.19,.05]],color:'#52ffe3'},
    {name:'REG',path:[[-4.3,-.86],[-4.3,1.28],[-4.71,1.69],[-4.71,2.47]],color:'#85ffba'},
    {name:'C1',path:[[-4.71,1.69],[-5.21,1.19],[-6.05,1.19],[-6.55,1.69],[-6.55,2.03]],color:'#85ffba'},
    {name:'C3',path:[[-4.71,1.69],[-3.89,1.69],[-3.03,2.55]],color:'#85ffba'},
    {name:'CLK',path:[[-3.62,-3.48],[-2.32,-3.48],[-1.58,-2.74],[-.44,-2.74],[.1,-2.2],[.1,-.19]],color:'#78caff'},
    {name:'DATA',path:[[.3,-.15],[2.88,-.15],[3.4,.37],[3.4,1.02],[3.91,1.53],[4.56,1.53]],color:'#7cf9d8'},
    {name:'OUT',path:[[4.56,1.53],[5.32,1.53],[6.27,.58],[6.27,-1.41],[5.18,-2.5],[4.85,-2.5]],color:'#fbc073'},
    {name:'BUS',path:[[4.85,-2.5],[6.71,-2.5],[7.36,-1.85],[7.36,.22]],color:'#60e1ff'},
    {name:'LED',path:[[.32,-.15],[.32,2.58],[-.77,3.67]],color:'#82ff8a'}
  ];
  const dieRoutes=[
    {name:'CLK',path:[[-4.81,-2.43],[-3.26,-2.43],[-2.75,-1.92],[-2.75,-.68],[-2.39,-.32],[-.9,-.32]],color:'#ffbc61'},
    {name:'DATA',path:[[-.9,-.32],[.73,-.32],[1.64,-1.23],[4.05,-1.23]],color:'#46fce0'},
    {name:'OUT',path:[[4.06,-1.22],[4.06,1.42],[2.47,3.01],[1.93,3.01]],color:'#b69dff'},
    {name:'BUS',path:[[-4.8,2.46],[-3.2,2.46],[-2.65,3.01],[1.9,3.01]],color:'#7bedff'},
    {name:'LED',path:[[-.9,-.32],[-.9,2.23],[-.12,3.01],[1.9,3.01]],color:'#64ffbc'}
  ];
  function drawing(c,w,h){
    c.translate(w*.5,h*.5);c.scale(w/L,h/D);
    c.lineJoin='round';c.lineCap='round';
    const path=(points,col,width=.02)=>{
      c.strokeStyle=col;c.lineWidth=width;c.beginPath();
      for(const [x,z] of points)c.lineTo(x,z);
      c.stroke();
    };
    const circle=(x,y,r,col,stroke=0)=>{
      c.beginPath();c.arc(x,y,r,0,tau);
      if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}
      else{c.fillStyle=col;c.fill()}
    };
    const rect=(x,y,a,b,col,stroke=0)=>{
      if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.strokeRect(x-a/2,y-b/2,a,b)}
      else{c.fillStyle=col;c.fillRect(x-a/2,y-b/2,a,b)}
    };
    const text=(x,y,value,size=.17,col='#d5e8d9',rotation=0,align='center')=>{
      c.save();c.translate(x,y);c.rotate(rotation);c.scale(.01,.01);
      c.textAlign=align;c.textBaseline='middle';c.font='bold '+size*100+'px Consolas, monospace';c.fillStyle=col;c.fillText(value,0,0);c.restore();
    };
    const via=(x,y,r=.058)=>{
      circle(x,y,r*1.36,'#04212a');circle(x,y,r,'#d6ab67');circle(x,y,r*.66,'#0c292f');circle(x,y,r*.39,'#071b25');
    };
    const shade=(x,y,a,b,alpha=.72)=>{
      c.save();c.translate(x+.025,y+.045);c.scale(a*.78,b*.78);
      const f=c.createRadialGradient(0,0,.1,0,0,1);
      f.addColorStop(0,'rgba(0,7,18,'+alpha+')');f.addColorStop(.65,'rgba(0,7,18,'+(alpha*.9)+')');f.addColorStop(1,'rgba(0,7,18,0)');
      c.fillStyle=f;c.fillRect(-1,-1,2,2);c.restore();
    };
    const rails=(x,y,a,b,bright='#c4ddd2')=>{
      for(const i of [-1,1])for(const j of [-1,1]){
        const u=x+i*a*.5,v=y+j*b*.5;
        path([[u-i*Math.min(.32,a*.24),v],[u,v],[u,v-j*Math.min(.32,b*.24)]],bright,.024);
      }
    };
    const cluster=(x,y,a,b,n=.17)=>{
      for(let j=0;j<a;j++)for(let k=0;k<b;k++)via(x+(j-(a-1)/2)*n,y+(k-(b-1)/2)*n,.041);
    };
    return {path,circle,rect,text,via,shade,rails,cluster};
  }
  function mask(c,w,h){
    const random=rnd(837146);
    const {path,circle,rect,text,via,shade,rails,cluster}=drawing(c,w,h);
    const base=c.createLinearGradient(-6,-7,7,4);
    base.addColorStop(0,'#135461');base.addColorStop(.34,'#134353');base.addColorStop(.62,'#0b3542');base.addColorStop(1,'#0c4a4e');
    rect(0,0,L,D,base);
    // Ground plane pours with milled clearance outlines.
    for(let i=0;i<14;i++){
      const x=random()*17-8.5,y=random()*11-5.5,a=random()*2+.7,b=random()*1+.82;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+a-.4,y);c.lineTo(x+a,y+.4);c.lineTo(x+a,y+b);c.lineTo(x+.25,y+b);c.lineTo(x,y+b-.25);c.closePath();
      c.fillStyle=i%2?'#4698961c':'#001f3133';c.fill();c.strokeStyle='#4a999548';c.lineWidth=.019;c.stroke();
    }
    // Main package fan-out. Each corridor uses 45 degree bends.
    for(let side=0;side<4;side++){
      c.save();c.translate(.32,-.15);c.rotate(side*Math.PI/2);
      for(let j=0;j<28;j++){
        const y=(j-13.5)*.124,l=1.78+Math.abs(j-13.5)*.093;
        const a=(j<14?-1:1)*(.4+(.55+(j%4)*.24)),x=l+Math.abs(a);
        const far=(side%2?4.78:7.45)-random()*.62;
        const d=(j%3-1)*.39;
        const pts=[[1.51,y],[l,y],[x,y+a],[Math.max(x+.12,far-.64),y+a],[far,y+a+d]];
        path(pts,'#072f3a',.088);
        path(pts,j%4===1?'#458483':j%6===0?'#5b907f':'#23636c',.043);
        if(j%3===0)path(pts,'#72a9a037',.016);
        via(far,y+a+d,.048);
      }
      c.restore();
    }
    // Fine secondary routes and via stitching around board boundaries.
    for(let i=0;i<156;i++){
      const x=(random()-.5)*15.9,y=(random()-.5)*10.1,l=random()*1.87+.25,s=random()<.5?-1:1,k=(random()<.5?-1:1)*(.15+random()*.52);
      const a=[[x,y],[x+l*.48*s,y],[x+l*.48*s+s*Math.abs(k),y+k],[x+l*s+Math.abs(k)*s,y+k]];
      path(a,i%3?'#40858880':'#07333eb3',.022+random()*.019);
      via(x,y,.032+random()*.015);
    }
    for(const {path:pts} of routes){
      path(pts,'#052c35',.162);path(pts,'#407878',.095);path(pts,'#d3a96a',.035);
      for(const [x,y]of [pts[0],pts.at(-1)])via(x,y,.084);
    }
    // Four parallel signal tracks at each side of the flash package.
    for(let i=0;i<12;i++){
      const z=-3.69+i*.205,x=5.94+Math.abs(i-6)*.076;
      path([[5.7,z],[x,z],[x+.48,z+.48],[7.3,z+.48]],'#a6c29b99',.048);
      via(7.32,z+.48,.049);
    }
    for(const sign of [-1,1]){
      for(let i=-25;i<=25;i++){
        const x=i*.28;if(sign<0||Math.abs(x)>3.85)via(x,sign*5.41,.041);
      }
      for(let i=-15;i<=15;i++)via(8.31*sign,i*.27,.041);
    }
    rect(0,0,L-.22,D-.22,'#84c3b17a',.035);
    rect(0,0,L-.3,D-.3,'#153442',.03);
    for(const [x,z] of sockets){
      circle(x,z,.58,'#104952');circle(x,z,.48,'#a8cfc0',.018);
      for(let i=0;i<8;i++)via(x+.426*Math.cos(i*tau/8),z+.426*Math.sin(i*tau/8),.037);
    }
    for(const [x,y,a,b]of [[.32,-.15,4.1,4.1],[-4.3,-.86,1.54,1.57],[-3.62,-3.48,2.2,1.1],
      [4.85,-2.5,2.19,2.8],[4.56,1.53,2.32,2.04],[7.36,.22,.95,5.86],[-5.93,-.13,1.34,.67],
      [-5.95,-2.98,1.63,1.67],[-5.92,4.1,2.7,.86],[-7.8,0,1.54,2.24],[-.05,-4.07,3.9,1.23]]){
      shade(x,y,a,b);rails(x,y,a,b);
    }
    for(const [x,z,r]of [[-6.55,2.03,.65],[-4.71,2.47,.63],[-3.03,2.55,.51]]){
      shade(x,z,r*2.6,r*2.6);
      circle(x,z,r+.048,'#b6d3c6',.029);text(x-.58,z+.52,'+',.26);
    }
    cluster(-3.05,.82,4,4);cluster(2.79,2.86,3,5);
    cluster(.65,-5,6,2);cluster(6.58,3.38,4,3);cluster(-5.8,1.02,4,1);
    for(const [x,y,str,size,rotation=0]of [
      [-1.08,2.13,'U1',.23],[-5.9,-.69,'F1   1A',.175],[-4.34,-1.91,'U2  REG',.165],[-3.63,-4.25,'X1   24M',.2],
      [-5.95,-4.03,'L1',.18],[-6.57,2.89,'C1',.2],[-4.74,3.32,'C2',.2],[-3.04,3.27,'C3',.2],
      [-7.75,-1.47,'J1',.18],[-7.76,1.43,'5V IN',.21],[4.85,-4.14,'U3    SPI FLASH',.18],[2.94,-.24,'CLK',.15],
      [4.55,.21,'J2   BUS',.21],[6.65,1.94,'J3   DEBUG',.18,Math.PI*.5],[-5.98,4.74,'POWER  •  AUX',.189],
      [4.89,4.42,'SIMQUEST',.415],[4.89,4.85,'VECTOR  /  REV 02',.169],[-.87,3.09,'D1   STATUS',.18],
      [.02,-4.95,'JTAG    2 × 10',.159],[3.08,-3.41,'3V3',.16],[-3.91,1.43,'GND',.16]
    ])text(x,y,str,size,'#cbe4d5',rotation);
    for(let i=0;i<28;i++){
      const x=(i-13.5)*.248;
      path([[x,5.46],[x,4.57],[x*.85,4.13],[x*.85,3.96]],'#c29751',.062);
      via(x*.85,3.96,.045);
    }
    text(-7.27,3.12,'＋',.24);
    for(const [x,y] of [[-4.2,-5.17],[6.79,-4.8],[-2.8,4.35],[2.66,-1.1]]){
      circle(x,y,.14,'#ffffcb',.015);circle(x,y,.065,'#e3b669');
    }
  }
  function wafer(c,w,h){
    const random=rnd(73313);
    const {rect,path,text,via,shade,rails}=drawing(c,w,h);
    const f=c.createLinearGradient(-8,-6,7,5);
    for(const [s,a]of [[0,'#192a4c'],[.36,'#282a56'],[.62,'#143853'],[1,'#28214c']])f.addColorStop(s,a);
    rect(0,0,L,D,f);
    for(let x=-7.86;x<7.94;x+=.165)for(let z=-5;z<5.15;z+=.268){
      const k=random();
      rect(x,z,.123,.241,k<.4?'#555e855a':k<.64?'#9c75aa3b':'#6a9ba44f');
      if(k>.6)rect(x,z,.058,.110,'#a1b4a566');
    }
    for(let row=0;row<34;row++){
      const z=-4.62+row*.273;
      for(let j=0;j<7;j++){
        const x=-7.82+2.22*j;
        const col=['#a279c488','#6c9fff9a','#c49f62ba','#66bcb88e'][j%4];
        path([[x,z],[x+.45,z],[x+.69,z+.24],[x+1.38,z+.24],[x+1.62,z],[x+2.22,z]],col,.033);
        if((j+row)%4===0)via(x+.45,z,.052);
      }
    }
    for(let j=0;j<9;j++)rect(0,0,16.95-j*.14,11.19-j*.14,j%2?'#c9a768':'#4f7cba',.028);
    for(const [x,z,a,b]of [[-4.81,-2.43,3.84,3.13],[-.9,-.32,3.62,4.47],[4.05,-1.22,4.42,5.12],[1.9,3.01,5.46,1.83],[-4.8,2.46,3.5,3.68]]){
      shade(x,z,a,b);rect(x,z,a,b,'#081832cd');rails(x,z,a+.12,b+.12,'#6daac6');
    }
    text(-.36,-3.94,'SQ  •  D I E    0 2',.265,'#eff3ff');
    text(-.36,-3.48,'48   /   SIGNAL PROCESSOR',.116,'#c6d4ef');
    text(-4.82,-4.34,'01    PLL',.204);text(-1.37,2.18,'02    ALU',.202);text(4.05,-4.22,'03    SRAM',.21);
    text(1.85,4.33,'04    SYSTEM BUS',.21);
  }
  return {L,D,sockets,routes,dieRoutes,mask,wafer};
})();
