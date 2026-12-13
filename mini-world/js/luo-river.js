/* A walkable interpretation of the user's handscroll. X coordinates in the
   scene tables refer to the supplied 5003-pixel original, right to left.
   The original itself is never projected onto the 3D landscape. */
(function(){
  'use strict';
  const MW=window.MW,T=THREE,unit=.046;
  const {sin,cos,abs,min,max,PI}=Math,TAU=PI*2;
  const ink=0x281f21,hair=0x211c21,gold=0xdba549,leaf=0x4e5938,robe=0xf7e4b7,
    silk=0xfff0cb,jade=0x3e6d64,red=0xb63822,umber=0x5a3124,skin=0xf4c69c;
  const dye=new T.Color(),palette=new Map();
  function tone(c){
    if(!palette.has(c))palette.set(c,dye.setHex(c).toArray());
    return palette.get(c);
  }
  // Batch by river section, with per-vertex tints. Repeated motifs share
  // materials, so a camera turn does not require a draw per leaf or stitch.
  class Paint{
    constructor(){this.p=[];this.c=[];this.kinds=[];this.kind=0;this.idx=[];this.pose(0,0,0);}
    pose(x,y,z,a=0,s=1){
      this.x=x;this.y=y;this.z=z;this.cs=cos(a)*s;this.sn=sin(a)*s;this.s=s;
      return this;
    }
    point(x,y,z,color,k=1){
      const [r,g,b]=tone(color);
      this.kinds.push(this.kind);this.c.push(r*k,g*k,b*k);
      this.p.push(this.x+x*this.cs+z*this.sn,this.y+y*this.s,this.z+z*this.cs-x*this.sn);
    }
    bridge(start,n){
      for(let j=0;j<n;j++){
        const a=start+j,b=start+(j+1)%n;
        this.idx.push(a,a+n,b,b,a+n,b+n);
      }
    }
    // Closed sections follow a vertical profile. Each ring is
    // [height, width radius, depth radius, sideways, forward, colour].
    shape(x,y,z,rows,c,n=12,ripple=0){
      let k=this.p.length/3;
      for(let i=0;i<rows.length;i++){
        const [h,w,d,u=0,v=0,col=c]=rows[i];
        for(let j=0;j<n;j++){
          const a=j*TAU/n,t=1+sin(a*6+.21*i)*ripple;
          this.point(x+u+w*cos(a)*t,y+h,z+v+d*sin(a)*t,col,1-.12*(1-i/rows.length));
        }
        if(i)this.bridge(k-n,n);k+=n;
      }
    }
    ball(x,y,z,w,h,d,c,n=8){
      const a=[];
      for(let j=0;j<=5;j++){
        const r=j*PI/5;
        a.push([-h*cos(r),w*sin(r),d*sin(r)]);
      }
      this.shape(x,y,z,a,c,n);
    }
    line(a,b,r,c,end=r,n=6){
      const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
      const l=Math.hypot(dx,dy,dz);if(l<1e-5)return;
      const m=Math.hypot(dx,dz),px=m?dz/m:1,pz=m?-dx/m:0;
      const qx=dy*pz/l,qy=(dz*px-dx*pz)/l,qz=-dy*px/l;
      const k=this.p.length/3;
      for(let h=0;h<2;h++)for(let j=0;j<n;j++){
        const u=cos(j*TAU/n)*(h?end:r),v=sin(j*TAU/n)*(h?end:r);
        this.point(x+h*dx+u*px+v*qx,y+h*dy+v*qy,z+h*dz+u*pz+v*qz,c);
      }
      this.bridge(k,n);
    }
    stroke(points,r,c,end=r,n=5){
      for(let i=1;i<points.length;i++){
        const d=(end-r)/(points.length-1);
        this.line(points[i-1],points[i],r+d*(i-1),c,r+d*i,n);
      }
    }
    face(a,b,c,d,color){
      const k=this.p.length/3;
      for(const p of [a,b,c,d])this.point(...p,color);
      this.idx.push(k,k+1,k+2,k,k+2,k+3);
    }
    box(x,y,z,w,h,d,c){
      w/=2;h/=2;d/=2;
      const a=[x-w,y-h,z-d],b=[x+w,y-h,z-d],f=[x+w,y-h,z+d],e=[x-w,y-h,z+d],
        A=[x-w,y+h,z-d],B=[x+w,y+h,z-d],F=[x+w,y+h,z+d],E=[x-w,y+h,z+d];
      this.face(a,b,f,e,c);this.face(A,E,F,B,c);this.face(e,f,F,E,c);
      this.face(f,b,B,F,c);this.face(b,a,A,B,c);this.face(a,e,E,A,c);
    }
    ribbon(p,w,c,trim=gold){
      for(let i=1;i<p.length;i++){
        const a=p[i-1],b=p[i],u=[a[0],a[1]-w,a[2]-.02],v=[b[0],b[1]-w,b[2]-.02];
        this.face(a,b,v,u,c);
        if(trim)this.line(a,b,.009,trim,.009,4);
      }
    }
    bake(material){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
      geo.setAttribute('strokeKind',new T.Float32BufferAttribute(this.kinds,1));
      geo.setIndex(this.idx);geo.computeVertexNormals();geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;
      return mesh;
    }
  }

  // Narrow crossed collars, wide hanging sleeves, layered hems, topknots,
  // gold combs and long silk streamers are separate volumes in every pose.
  function figure(b,type,color,edge=red,pose=0){
    b.kind=3;
    const lady=type==='spirit'||type==='maiden',divine=type==='spirit',n=divine?24:16;
    const skirt=lady?color:robe,trail=lady?-.35:-.1;
    b.shape(0,0,0,[[.025,0,0],[.03,.51,.48,0,trail,edge],[.09,.52,.48,0,trail,gold],
      [.128,.51,.47,0,trail,skirt],[.65,.37,.32,.02,-.07],[1.1,.23,.183],
      [1.56,.29,.178,0,0,color],[1.64,.115,.112]],skirt,n,.075);
    if(!lady){
      b.shape(0,0,0,[[.23,.46,.364,0,-.05,edge],[.29,.46,.36,0,-.05,color],
        [1.09,.25,.202],[1.47,.29,.185],[1.61,.22,.14]],color,n,.05);
    }
    b.line([0,1.57,0],[0,1.84,0],.103,skin);
    b.shape(0,0,0,[[1.66,.03,.05,0,.055],[1.72,.118,.127,0,.038],[1.85,.165,.161,0,.025],
      [1.99,.163,.16],[2.05,.06,.065]],skin,14);
    b.ball(0,1.949,-.048,.194,.213,.199,hair,12);
    b.ball(0,2.033,.075,.165,.09,.122,hair,12);
    for(const s of [-1,1]){
      b.ball(.154*s,1.845,-.015,.034,.111,.092,hair);
      b.line([s*.035,1.845,.182],[s*.103,1.852,.153],.009,ink,.006);
      b.line([s*.042,1.882,.18],[s*.107,1.897,.144],.006,ink,.003);
      b.line([s*.106,1.62,.089],[-s*.115,1.35,.202],.035,silk);
      b.line([s*.156,1.598,.108],[-s*.117,1.269,.189],.021,edge);
      if(lady){
        b.line([s*.163,1.795,.024],[s*.172,1.673,.026],.009,gold);
        b.ball(s*.17,1.661,.026,.024,.045,.024,jade);
        b.ball(s*.153,2.04,.019,.061,.063,.061,edge);
      }
    }
    b.ball(0,1.75,.171,.032,.012,.014,red);
    if(lady){
      b.ball(.04,2.14,-.083,.14,.18,.127,hair);
      b.ball(-.062,2.18,-.111,.113,.137,.09,hair);
      b.line([-.28,2.025,0],[.24,2.185,-.08],.015,gold);
      b.ball(.25,2.19,-.082,.04,.044,.042,gold);
      b.shape(0,0,0,[[1.025,.05,.04,.08,-.24],[1.58,.17,.08,0,-.18],[1.97,.16,.09,0,-.14]],hair);
      if(divine){
        b.line([-.19,2.05,.065],[.19,2.05,.065],.018,gold);
        for(let j=-2;j<=2;j++)b.ball(j*.059,2.08+(.03*(2-abs(j))),.124,.034,.071,.029,j?gold:red);
      }
    }else{
      b.shape(0,0,0,[[2,.155,.157],[2.09,.15,.14],[2.22,.12,.105,-.02,-.046],[2.24,.001,.001]],ink,10);
      b.line([-.17,2.09,.015],[.17,2.09,.015],.012,gold);
      if(type==='prince')b.ball(0,1.681,.106,.091,.124,.067,ink);
    }
    const belt=lady?edge:umber;
    b.shape(0,0,0,[[1.03,.269,.211,0,0,gold],[1.049,.27,.213],[1.157,.269,.21],[1.18,.267,.21,0,0,gold]],belt,16);
    for(let s of [-1,1]){
      const wave=pose===1&&s===1;
      const wrist=wave?[s*.78,1.695,.42]:[s*(lady?.51:.21),1.24+(s>0?.11:0),.455];
      const elbow=[s*(lady?.474:.38),1.253,.166];
      b.line([s*.191,1.5,0],elbow,.154,color,.188,10);
      const cx=elbow[0]*.53+wrist[0]*.47,cy=wrist[1],cz=.31;
      b.shape(cx,cy,cz,[[-(lady?.81:.63),.04,.044,0,-.08,edge],[-(lady?.735:.59),.155,.099,0,-.07,gold],
        [-.43,.206,.132],[-.05,.177,.161],[.112,.137,.106],[.139,.06,.02]],color,12,.07);
      b.line(elbow,wrist,.16,color,.104,11);
      b.line(wrist,[wrist[0]+s*.021,cy+.003,.5],.114,edge,.105,11);
      b.ball(wrist[0],cy+.013,.538,.06,.049,.102,skin);
      b.stroke([[s*.099,1.094,.218],[s*.14,.84,.258],[s*.111,.514,.323],[s*.158,.211,.343]],.024,belt,.043);
      if(lady){
        b.stroke([[s*.17,1.543,.118],[s*.148,1.336,.176],[0,1.222,.231]],.012,gold);
        const p=[];
        for(let j=0;j<=18;j++){
          const t=j/18;
          p.push([s*(.367+.61*sin(t*3.9)+.36*t),1.34-.56*t+.389*sin(t*8+s*.72),.054-t*(divine?2.12:1.26)]);
        }
        b.ribbon(p,divine?.115:.075,edge);
      }
    }
    b.ball(0,1.225,.229,.053,.079,.036,jade);
    b.ball(.087,.816,.275,.054,.103,.04,gold);
  }
  function parasol(b,color=red){
    b.line([0,0,0],[0,2.84,0],.026,umber);
    b.shape(0,0,0,[[2.36,.949,.949,0,0,umber],[2.405,.95,.95,0,0,gold],[2.508,.736,.736],
       [2.608,.401,.401],[2.729,.02,.02]],color,12);
    for(let j=0;j<12;j++){
      const x=cos(TAU*j/12),z=sin(TAU*j/12);
      b.line([0,2.711,0],[x*.938,2.421,z*.938],.012,gold);
      b.line([x*.938,2.421,z*.938],[x*.938,2.26,z*.938],.021,red);
    }
    b.ball(0,2.824,0,.067,.098,.067,gold);
  }
  function horse(b,c){
    b.ball(0,1,0,.97,.415,.34,c,14);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const x=.595*sx,z=.183*sz,q=x+sz*.12;
      b.stroke([[x,1,z],[x+.11,.63,z],[q,.16,z],[q-.061,.07,z]],.137,c,.05);
      b.ball(q-.056,.081,z,.09,.079,.073,ink);
    }
    b.line([-.56,1.03,0],[-.958,1.72,0],.29,c,.186,10);
    b.line([-.958,1.7,0],[-1.406,1.474,0],.193,c,.114,12);
    b.ball(-1.404,1.472,0,.107,.117,.12,umber);
    b.ball(-1.066,1.724,.15,.027,.029,.024,ink);
    b.line([-.955,1.785,0],[-.969,2.022,0],.055,c,.002);
    b.stroke([[-.86,1.84,0],[-.66,1.65,0],[-.43,1.24,0]],.063,hair,.11);
    b.stroke([[.786,1.21,0],[1.096,1.05,0],[1.169,.648,0],[1.375,.494,0]],.118,hair,.032);
    b.box(0,1.11,0,.73,.46,.706,red);b.box(0,1.143,0,.676,.367,.724,umber);
    b.stroke([[-1.28,1.515,.134],[-.906,1.198,.324],[.25,1.274,.382]],.018,gold);
  }

  function willow(b,rnd,pine){
    b.kind=1;
    const trunk=0x493329;
    const drift=(rnd()-.5)*.48;
    b.stroke([[0,0,0],[drift,.87,.1],[drift-.168,1.56,0],[drift+.132,2.357,.086],[drift,3.21,0]],.107,trunk,.018,7);
    for(let j=0;j<7;j++){
      const a=j*2.39,r=j===6?.274:.711+rnd()*.55,y=1.71+j*.232+rnd()*.136;
      const x=drift+cos(a)*r,z=sin(a)*r;
      b.stroke([[drift,y-.8,0],[x*.57,y-.218,z*.56],[x,y,z]],.047,trunk,.015);
      b.kind=2;
      if(pine){
        const pineGreen=[0x37473b,0x44513b,0x4e5940,0x62643a,0x514e2c][Math.floor(rnd()*5)];
        b.ball(x,y,z,.6,.255,.513,pineGreen,9);
        b.ball(x+.21,y+.126,z,.398,.21,.362,pineGreen,8);
        b.ball(x-.21,y+.184,z-.1,.429,.222,.359,leaf,8);
        for(let k=0;k<11;k++){
          const v=k*2.399+3*a,t=.4+.128*sin(4*k+a);
          b.line([x+.24*cos(v),y+.036,z+.24*sin(v)],[x+(t+.084)*cos(v),y-.158+.13*cos(v*2),z+t*sin(v)],.129,pineGreen,.044,5);
        }
      }else{
        const green=rnd()>.5?0x828044:0x68703d;
        b.ball(x,y,z,.349,.195,.306,green);
        for(let n=0;n<7;n++){
          const u=x+cos(n*2.4)*.372,v=z+sin(n*2.4)*.36;
          const h=.65+rnd()*1.348;
          const curve=[[x,y,z],[u,y-.08,v],[u+.109,y-h*.471,v-.019],[u+.045,y-h,v+.024]];
          b.stroke(curve,.016,green,.003,4);
          for(let k=0;k<7;k++){
            const l=.13+k*.115,xx=u+.084*sin(l*3),yy=y-l*h;
            b.line([xx,yy,v],[xx+(k%2?.09:-.09),yy-.151,v+.054],.022,k%2?0x767b3c:0x99904c,.001,4);
          }
        }
      }
    }
  }
  function ship(b){
    const hull=0x3b2723,paint=0x893c23;
    b.shape(0,0,0,[[-.2,4.16,1.08],[.3,4.859,1.352],[1.13,5.286,1.652],
      [1.24,5.31,1.678,0,0,gold],[1.366,5.26,1.637,0,0,paint],[1.39,.012,.012,0,0,0xb57842]],hull,32);
    for(const s of [-1,1]){
      b.line([s*4.39,.54,0],[s*5.571,1.94,0],.333,hull,.204,10);
      b.ball(s*5.591,1.966,0,.24,.224,.24,gold);
      for(let k=0;k<3;k++)b.line([s*(2.92+k*.633),1.39,0],[s*(3.5+k*.61),.11,1.89],.068,umber);
      for(const side of [-1,1])for(let k=0;k<3;k++){
        const x=s*(3.56+k*.599),z=side*(1.14-k*.24);
        b.line([x,1.365,z],[x,1.987,z],.048,paint);
        if(k<2)b.line([x,1.917,z],[x+s*.604,1.917,z-side*.24],.049,gold);
      }
    }
    for(let j=0;j<2;j++){
      const y=1.358+j*2.155,w=3.41-j*1.172,d=1.444-j*.211;
      b.box(0,y,0,w*2,.154,d*2,paint);
      b.box(0,y+.79,-.205,1.37*w,1.56,d,0xa46938);
      for(const s of [-1,1]){
        for(let k=-4;k<=4;k++){
          const x=w*k*.235;
          b.line([x,y,s*d*.928],[x,y+1.863,s*d*.928],.05,paint);
          b.line([x,y+.569,s*d*.945],[x,y+.69,s*d*.945],.062,gold);
          b.box(x*.798,y+1.057,s*d*.495-.205,w*.164,.65,.081,ink);
        }
        for(let k=-10;k<=10;k++)b.box(w*k/10,y+.302,s*d,.046,.656,.046,paint);
        for(const y1 of [.182,.62,1.741])b.box(0,y+y1,s*d,w*2+.074,.063,.067,gold);
        for(let i=-20;i<20;i++){
          const t=i/20,v=(i+1)/20;
          const pt=(u,q)=>[u*(w+.382),y+1.794+(1-q)*.627+q*.422*Math.pow(u,6),s*q*(d+.311)];
          b.face(pt(t,0),pt(t,1),pt(v,1),pt(v,0),0x453c31);
          b.line(pt(t,0),pt(t,1),.024,0x665440);
          b.line(pt(t,1),pt(v,1),.052,gold);
        }
      }
    }
    for(const s of [-1,1]){
      const x=3.654*s;
      b.line([x,1.3,0],[x,6.325,0],.071,umber);
      b.line([x,6.3,0],[s*5.31,1.799,0],.023,hull);
      for(let i=0;i<9;i++){
        const edge=(k,h)=>[x+s*(1.599*k+.254*sin(h*PI)),2.407+h*2.93+.441*k,.184*k];
        const t=i/9,v=(i+1)/9;
        b.face(edge(0,t),edge(0,v),edge(1,v),edge(1,t),0xe4b47c);
        b.line(edge(0,t),edge(1,t),.021,umber);
      }
    }
  }
  function crane(b){
    b.ball(0,0,0,.54,.205,.219,robe,12);
    b.stroke([[-.27,.12,0],[-.49,.338,0],[-.432,.71,0],[-.586,.889,0]],.098,robe,.056);
    b.ball(-.617,.895,0,.126,.119,.099,silk);
    b.ball(-.634,.969,0,.066,.05,.071,red);
    b.line([-.695,.891,0],[-1.064,.822,0],.051,ink,.001);
    for(const s of [-1,1]){
      for(let j=0;j<8;j++){
        const x=j*.104-.25,q=1-j*.051;
        b.line([x,.115,0],[x+.18,.43*q,s*.562*q],.076,silk,.064);
        b.line([x+.18,.43*q,s*.562*q],[x+.47,.707*q,s*1.012*q],.065,j>4?ink:silk,.005);
      }
      b.line([.176,0,s*.033],[1.068,-.192,s*.112],.021,umber,.013);
    }
  }
  function cloudCar(b){
    b.shape(0,0,0,[[0,.98,.659],[.36,1.55,.88],[.546,1.518,.891,0,0,gold],[.552,.02,.01]],red,16);
    b.line([0,.15,-.442],[0,3.6,-.442],.065,umber);
    for(let i=0;i<6;i++){
      const z=(i-2.5)*.64,x=-5.34+.218*i,c=[0x4f7460,0xbe773a,0x9f3b26][i%3],pts=[];
      for(let j=0;j<=26;j++){
        const u=j/26;
        pts.push([x+u*4.8,.382+.32*sin(8.6*u+i*.71)+(.45+.213*(5-i))*(1-u)**8,z*(1-u*.745)]);
      }
      b.stroke(pts,.145,c,.043,8);
      const y=pts[0][1];
      b.ball(x,y,z,.361,.194,.162,c,10);
      b.ball(x-.291,y-.025,z,.21,.111,.131,gold,8);
      for(const s of [-1,1]){
        b.line([x,y+.11,z+s*.06],[x+.42,y+.564,z+s*.18],.055,gold,.006);
        b.line([x+.228,y+.025,z+s*.067],[x+.646,y+.267,z+s*.132],.071,red,.002);
        b.ball(x-.113,y+.082,z+s*.148,.041,.044,.031,ink);
        b.stroke([[x-.456,y,z+s*.128],[x-.842,y+.151,z+s*.299],[x-1.115,y-.077,z+s*.376]],.012,gold,.005);
      }
      const p=[];
      for(let j=0;j<=24;j++)p.push([.68+j*.185,1.5+.233*i+.347*sin(j*.332+i*.94)+.035*j,-.14*i]);
      b.ribbon(p,.06,i%2?red:gold);
    }
  }
  function coach(b){
    b.box(0,.69,0,2.31,.3,1.22,umber);
    for(const s of [-1,1]){
      const pt=a=>[.11+.745*cos(a),.764+.745*sin(a),s*.764];
      for(let j=0;j<24;j++){
        b.line(pt(j*TAU/24),pt((j+1)*TAU/24),.071,umber);
        if(j%2===0)b.line([.11,.764,s*.764],pt(j*TAU/24),.026,red);
      }
      b.ball(.11,.764,s*.764,.145,.145,.106,gold);
      b.line([-.8,.693,s*.523],[-3.621,1.048,s*.669],.051,umber);
      b.box(.901,1.641,s*.532,.098,1.948,.084,red);
    }
    b.box(0,2.654,0,2.638,.174,1.734,red);
    b.shape(0,2.7,0,[[0,1.654,1.22],[.133,1.211,.945],[.478,.061,.046]],0x715336,8);
  }

  // Shoreline islands and tree groups read against the reference. The far
  // shore and front of each bank extend past what the flat image shows.
  const shoals=[
    // centre in the scroll, depth, longitudinal and transverse radii, elevation
    [4890,-4.7,8.1,5.7,1.26],[4540,-5.3,8.81,6.95,.8],[4371,-7.6,4.8,4.9,1.12],
    [4198,-5.2,5.2,4.83,.54],[4046,-8.7,5.2,4.8,.92],[3912,-5.9,5.63,4.83,.943],
    [3664,-8.71,3.33,3.66,1.26],[3530,-12,3.82,3.24,.61],[3360,-6.7,4.339,4.39,.713],
    [3050,-5.421,6.4,5.62,.766],[2863,-8.387,4.176,4.188,.682],
    [2556,-9.16,5.32,5.52,.94],[2386,-8.668,5.683,5.116,.781],[2214,-5.7,4.642,5.686,.716],
    [1934,-10.12,3.985,4.327,.684],[1345,-6.234,4.69,5.723,.524],[765,-4.71,4.455,5.51,.696],
    [595,-7.122,5.581,5.023,1.16],[502,-11.634,5.144,3.729,.79],
    [369,-6.655,3.334,3.487,.657],[172,-4.8,8.773,6.233,.743]
  ];
  const trees=[
    // one x position per trunk, w groups have weeping branches
    [0,'p',[57,80,363,389,403,450,484,510,526,541,605,669,700,731,750]],
    [0,'w',[553,573,596,617,826,845]],
    [0,'p',[1282,1306,1331,1359,1380,1420,1888,1897,1922,1968,1982]],
    [0,'w',[2168,2192,2222,2242,2259,2281,2299,2366,2384,2403,2440,2455,2507,2562,2598]],
    [0,'p',[2348,2365,2463,2519,2581,2624,2689,2823,2845,2886,2901,2919]],
    [0,'w',[3009,3037,3061,3087,3111,3132,3298,3325,3343,3359]],
    [0,'p',[3376,3390,3420,3460,3490,3509,3521,3539,3560,3577,3921,3973,3982]],
    [0,'p',[4062,4112,4136,4165,4265,4324,4369,4392,4456,4553,4608,4633,4647,4684,4714,4765,4791,4837,4855,4872,4885,4931,4981]],
    [0,'w',[4401,4418,4433,4452,4476,4495,4517,4535,4552,4587,4618,4641,4779,4804,4822]]
  ];
  function bankHeight(x,z){
    let h=0;
    for(const [u,v,w,d,r]of shoals){
      const dx=abs(x-u*unit);if(dx>w)continue;
      const l=Math.hypot(dx/w,(z-v)/d);
      h=max(h,r*min(1,(.99-l)/.23));
    }
    return h;
  }
  function build(river){
    const rnd=MW.rng(22931),bins=new Map();
    function at(u,z=-4,y=0,angle=0,s=1){
      const i=Math.floor(u/265);
      if(!bins.has(i))bins.set(i,new Paint());
      bins.get(i).kind=0;
      return bins.get(i).pose(u*unit,y,z,angle,s);
    }
    function dry(u,z,a,s){return at(u,z,bankHeight(u*unit,z),a,s);}
    const rock=[0x60543e,0x4e4937,0x79502e,0x5e603f],moss=[0x847336,0x616440,0x555535,0x6f6838];
    for(const [u,z,w,d,h]of shoals){
      const b=at(u,z);
      b.shape(0,0,0,[[-.4,w*1.067,d*1.067,0,0,0x423831],[.056,w,d,0,0,0x926432],
        [h*.386,w*.918,d*.918,0,0,0x84613a],[h*.976,w*.771,d*.771,0,0,0x9e743e],
        [h,w*.622,d*.622],[h+.006,0,0]],0xa7864a,40,.023);
      for(let j=0;j<40;j++){
        const a=rnd()*TAU,x=u+w*cos(a)*(.94+rnd()*.051)/unit,t=z+d*sin(a)*.983;
        const height=.096+rnd()*.34+(t<z?rnd()*1.375:0);
        const p=at(x,t,0,rnd()*TAU);
        p.ball(0,.08,0,.21+rnd()*.39,height,.23+rnd()*.294,rock[j%4]);
        if(j%2)p.ball(0,.08+height*.73,0,.235,.145,.21,moss[j%4]);
      }
      for(let j=0;j<31;j++){
        const a=rnd()*TAU,x=u+w*cos(a)*.846/unit,t=z+d*sin(a)*.841;
        const p=dry(x,t,a,.52+rnd()*.568);
        for(let k=-3;k<=3;k++)
          p.line([0,0,0],[.067*k,.248+rnd()*.356,rnd()*.248],.036,k%2?leaf:0xa47734,.003,4);
        if(j%4===0)p.ball(.062,.356,0,.046,.067,.045,0xe49146);
      }
    }
    // Rising ink ridges and crags on the opposite bank.
    for(let band=0;band<3;band++)for(let u=-760;u<5800;u+=75+rnd()*138){
      const b=at(u,-21-band*11-rnd()*8),r=5+rnd()*6.224,h=1.3+band*2.89+rnd()*(3.86+band*2.1);
      b.kind=1;
      const c=[0x766436,0x967448,0xb58959][band];
      b.shape(0,-.11,0,[[0,r,r*.74,0,0,0x453e2d],[h*.273,r*.679,r*.517,.514,-.11],
        [h*.617,r*.433,r*.31,-.132,-.517],[h*.9,r*.204,r*.139,.1+r*.067,-.567],
        [h,.006,.006,r*.079,-.661]],c,16,.117);
    }
    for(const u of [372,462,571,602,1269,1294,1324,1350,1361,1379,1405,2280,2434,2508,
                     2542,2571,2618,2648,2671,3318,3358,3407,3845,3897,3924,3941,3978,4011,4042,4679,4734,4761]){
      const z=-8.447-rnd()*4.23;
      river.solids.push([u*unit,z,2.03,1.56]);
      const p=at(u,z,0,rnd()),h=1.121+rnd()*3.43+((u===1350||u===3978)?3:0);
      p.shape(0,0,0,[[-.1,2.1,1.683],[h*.231,1.461,1.12],[h*.722,.68,.49,.77,.21],[h,.189,.084,.751,0,leaf]],
        rock[Math.floor(rnd()*4)],10,.08);
    }
    const counts={trees:0,people:0};
    for(const [,kind,xs]of trees)for(const u of xs){
      const near=shoals.reduce((a,b)=>abs(u-a[0])<abs(u-b[0])?a:b);
      const z=near[1]-(.06+rnd()*.517)*near[3];
      const s=(kind==='w'?1.32:1.04)*(.73+rnd()*.76);
      river.solids.push([u*unit,z,.504,.504]);
      willow(dry(u,z,rnd()*6.28,s),rnd,kind==='p');counts.trees++;
    }
    const shades=[0xe6c391,0xd8ad7c,0x9d482b,0xbeb38c,0xcb8c55,0x9b8663];
    function people(u,z,n,rotation,scale=1.37){
      const back=u+21;
      for(let i=n-1;i>=0;i--){
        const x=u+((i%4)-1.5)*22+floorRow(i)*9,t=z-floorRow(i)*1.156+(i%2)*.187;
        river.solids.push([x*unit,t,.889,.81]);
        const p=dry(x,t,rotation+rnd()*.27,scale*(1+rnd()*.066));
        figure(p,i===1?'prince':'aide',i===1?red:shades[i%6],i===1?ink:i%2?jade:umber);
        counts.people++;
      }
      parasol(dry(back,z-1.124,0,scale*1.19),0x926840);
    }
    function floorRow(i){return Math.floor(i/4);}
    people(4510,-2.921,10,-1.05);
    people(3067,-3.156,5,-.935);
    people(2212,-3.33,5,-1.069);
    for(const [x,z,c,edge,a,s,y]of [
      [4186,-2.733,robe,red,1.02,1.519],[3888,-4.16,0xe6bd83,jade,-.76,1.126],
      [3811,-2,red,robe,-1,1.411],[3606,-2.721,0xdba463,jade,.921,1.038],
      [3544,-3.342,robe,red,.921,1.168],[3447,-7.82,0xc78c59,red,.64,1.133,1.012],
      [3411,-7.116,robe,jade,.725,1.165,1.285],[3245,-3.191,robe,red,.932,1.172],
      [3220,-4.336,red,jade,.422,1.311],[2956,-1.114,robe,red,.948,1.548],
      [2794,-2.774,0xe6c190,umber,-1,1.116],[2713,-6.113,0xb48051,robe,1,1.243,1.344],
      [2561,-7.124,0xdeaf76,jade,-1,1.235,1.622],[2053,-1.499,silk,red,1,1.548],
      [724,-2.516,robe,umber,.98,1.318]
    ]){
      river.solids.push([x*unit,z,.834,.81]);
      figure(at(x,z,y??bankHeight(x*unit,z)+.098,a,s),s>1.25?'spirit':'maiden',c,edge,1);counts.people++;
    }
    figure(at(2596,-5.4,2.17,-.4,1.54),'prince',0x403536,red,1);
    const drum=at(2594,-4.823,3.846);
    drum.line([0,0,0],[0,0,.557],.522,red,.522,16);
    drum.line([0,0,.56],[0,0,.605],.5,gold,.5,16);
    drum.ball(0,0,.599,.48,.479,.043,0xd79958,16);
    for(const [u,z,y,a,s]of [[1466,-2.3,1.1,.17,.84],[1502,-5.2,2.346,0,.9],[1725,-2.67,.274,.18,.989],
      [1759,-3.292,.222,.19,.871],[1801,-5.3,.271,.15,.671],[3102,-6.471,3.81,-.7,.778]]){
      crane(at(u,z,y,a,s));
    }
    cloudCar(at(1652,-4.728,.912,0,1.194));
    figure(at(1650,-4.412,1.574,.71,1.312),'spirit',robe,red,1);
    figure(at(1624,-4.511,1.53,-1,1.182),'maiden',0xd88650,jade);
    parasol(at(1652,-5.129,1.595,0,1.235),0xe1a34d);
    river.solids.push([1063*unit,-4.35,5.981,2.65],[216*unit,-3.28,2.2,1.87],
      [1621*unit,-4.89,4.76,2.18],[785*unit,-2.41,1.93,1.55],[2594*unit,-5.13,1.2,1.2]);
    ship(at(1063,-4.35,0,-.07));
    for(let i=0;i<4;i++)figure(at(1035+i*20,-3.44,3.585,-.789,.711),'aide',shades[i],umber);
    for(const u of [1011,1073,1121])figure(at(u,-3.213,1.43,.78,.746),'aide',robe,umber);
    dry(785,-2.41,0,1).box(0,.195,0,2.64,.39,1.575,umber);
    figure(at(789,-2.41,1.077,-.99,1.033),'prince',red,ink);
    parasol(dry(808,-2.889,0,1.258),red);
    figure(dry(821,-3.322,-.68,1.24),'aide',0xc38347,umber);
    coach(dry(218,-3.213,.041,1.425));
    figure(at(211,-3.241,1.798,-.682,.951),'prince',red,umber);
    for(const [u,z,c,s]of [[114,-3.011,0xa6653c,1.437],[138,-4.543,0xd0aa78,1.321],
        [333,-5.292,0x3d3030,1.284],[4874,-4.35,0xdfb681,1.439],[4914,-6.17,0xa36748,1.24]]){
      river.solids.push([u*unit,z,1.95,.813]);
      horse(dry(u,z,.018,s),c);
    }
    for(const [u,z]of [[101,-4.831],[171,-2.746],[320,-5.804],[4908,-4.702],[4931,-2.65]]){
      figure(dry(u,z,-1,1.247),'aide',robe,red);
    }
    counts.people+=18;
    for(const b of bins.values()){
      const mesh=b.bake(river.mat);
      mesh.castShadow=true;river.scene.add(mesh);
    }
    river.counts=counts;
  }

  const pass=`
    varying vec3 worldPos;
    void main(){
      worldPos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(worldPos,1.);
    }`;
  const brush=`
    varying vec3 worldPos;
    uniform float time;
    float rand(vec2 uv){
      vec3 p=fract(vec3(uv.xyx)*vec3(.1031,.1030,.0973));
      p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
    }
    float grain(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),
        mix(rand(i+vec2(0,1)),rand(i+vec2(1,1)),f.x),f.y);
    }`;
  const skyInk=brush+`
    void main(){
      vec3 d=normalize(worldPos-cameraPosition);
      vec2 q=d.xy*vec2(3.4,11.)+d.z*2.;
      float fog=grain(q+time*.011)*.65+grain(2.04*q)*.24+grain(6.*q)*.11;
      vec3 base=mix(vec3(1.,.753,.405),vec3(.445,.192,.087),smoothstep(-.12,.52,d.y));
      base=mix(base,vec3(.97,.662,.329),fog*.73);
      float sun=length(d-normalize(vec3(-.31,.088,-1.)));
      base+=.25*exp(-sun*9.);
      base=mix(base,vec3(1.45,1.03,.59),1.-smoothstep(.055,.057,sun));
      gl_FragColor=vec4(base*(.963+.071*rand(floor(gl_FragCoord.xy))),1.);
      #include <encodings_fragment>
    }`;
  const waterInk=brush+`
    uniform sampler2D reflection;
    uniform vec2 resolution,feet;
    void main(){
      vec2 q=worldPos.xz;
      float t=time*.55;
      float range=length(cameraPosition-worldPos);
      float ripple=length(q-feet);
      float wake=sin(15.*ripple-6.*t)*exp(-1.06*ripple);
      float a=grain(q*vec2(.91,6.)-vec2(.2,t));
      float b=grain(q*vec2(1.5,9.5)+vec2(t*.51,t*.92));
      float h=sin(21.*q.y+a*8.+q.x*1.9+2.*t);
      float detail=1.-smoothstep(12.,46.,range);
      vec2 point=gl_FragCoord.xy/resolution;
      vec2 uv=vec2(point.x,1.-point.y)+vec2((a-.5)*.019,(b-.5)*.058+.007*h+.029*wake);
      vec3 scenery=texture2D(reflection,clamp(uv,vec2(.002),vec2(.998))).rgb;
      vec3 view=normalize(worldPos-cameraPosition);
      vec3 water=mix(vec3(.093,.129,.088),vec3(.55,.267,.095),.34+.36*grain(q*.151));
      vec3 col=mix(water,scenery,.33+.43*pow(1.-abs(view.y),3.));
      float sheen=smoothstep(.91,.998,h)*smoothstep(.28,.735,b)*detail;
      float band=exp(-abs(view.x+.31)*7.);
      float thread=1.-smoothstep(.007,.056,abs(sin(5.4*q.y+sin(1.7*q.x+t)+a*1.25+sin(t))));
      col+=vec3(.77,.54,.238)*(.42*sheen+band*(.18+a*a)+.25*thread*detail);
      col+=vec3(.68,.52,.26)*pow(max(0.,.5+.5*sin(ripple*13.-6.*t)),12.)*exp(-.76*ripple);
      col=mix(col,vec3(.86,.56,.296),smoothstep(20.,65.,range));
      gl_FragColor=vec4(col,1.);
      #include <encodings_fragment>
    }`;
  function streamers(){
    const geo=new T.BufferGeometry(),v=new Float32Array(3*2*33),idx=[];
    for(let i=0;i<32;i++){
      const k=i*2;
      idx.push(k,k+1,k+2,k+1,k+3,k+2);
    }
    geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setIndex(idx);
    const scarf=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:0xdd522e,toneMapped:false}));
    scarf.frustumCulled=false;return scarf;
  }
  // World-space pigments stay registered while walking. The very fine
  // silk grain is deliberately faint and fades at a grazing angle.
  function wash(shader){
    const vertex='attribute float strokeKind; varying float vKind; varying vec3 vInk;\n';
    const fragment=`
    varying float vKind;
    varying vec3 vInk;
    float speck(vec2 p){
      vec3 s=fract(p.xyx*vec3(.113,.107,.101));s+=dot(s,s.zyx+33.33);
      return fract((s.x+s.y)*s.z);
    }
    float pigment(vec2 p){
      vec2 j=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(speck(j),speck(j+vec2(1,0)),f.x),
               mix(speck(j+vec2(0,1)),speck(j+vec2(1,1)),f.x),f.y);
    }\n`;
    shader.vertexShader=vertex+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vKind=strokeKind;vInk=position;');
    shader.fragmentShader=fragment+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 xy=vec2(vInk.x+.32*vInk.z,vInk.y+.73*vInk.z);
      float broad=pigment(xy*vec2(1.76,2.13));
      float narrow=pigment(xy*vec2(7.8,5.6)+broad);
      float fleck=pigment(xy*26.);
      float patina=.51*broad+.31*narrow+.18*fleck;
      float kind=vKind;
      if(kind<.5){
        diffuseColor.rgb*=.62+.73*patina;
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.35,.56,.63),smoothstep(.45,.72,broad)*.69);
      }else if(kind<1.5){
        diffuseColor.rgb*=.42+1.18*patina;
        diffuseColor.rgb+=vec3(.061,.051,.009)*smoothstep(.6,.94,narrow*fleck);
      }else if(kind<2.5){
        diffuseColor.rgb*=.38+.77*patina+.41*fleck;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.042,.027,.012),.53*(1.-smoothstep(.17,.34,narrow)));
      }else{
        // Alternating dots and small lozenges on brocade.
        vec2 uv=xy*9.;uv.x+=floor(uv.y)*.5;
        vec2 d=abs(fract(uv)-.5);
        float embroidery=(1.-smoothstep(.024,.08,abs(d.x+d.y-.314)))*(1.-smoothstep(.1,.36,length(fwidth(uv))));
        diffuseColor.rgb*=.89+patina*.176;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.481,.104),.245*embroidery*step(.18,diffuseColor.r));
      }
    `)
      .replace('#include <output_fragment>',`
      float rim=1.-abs(dot(normalize(vViewPosition),normal));
      float edge=smoothstep(.52,.91,rim);
      outgoingLight*=1.-edge*(vKind>2.5?.62:.34);
      outgoingLight*=.962+speck(gl_FragCoord.xy)*.071;
      #include <output_fragment>`);
  }
  // A collected couplet hangs over its own stretch of the river. A canvas
  // keeps the text sharp without downloading a font or editing the picture.
  function scrollSign(frame,mat){
    const sheet=document.createElement('canvas');
    sheet.width=320;sheet.height=960;
    const ctx=sheet.getContext('2d');
    const silk=ctx.createLinearGradient(0,0,320,0);
    silk.addColorStop(0,'#caab78');silk.addColorStop(.16,'#f1d5a4');silk.addColorStop(.73,'#ffe9be');silk.addColorStop(1,'#daaf6f');
    ctx.fillStyle=silk;ctx.fillRect(0,0,320,960);
    ctx.fillStyle='#6c3424';ctx.fillRect(0,0,320,52);ctx.fillRect(0,904,320,56);
    ctx.strokeStyle='#ac7941';ctx.lineWidth=3;ctx.strokeRect(17,73,286,808);
    ctx.fillStyle='#382417';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 79px KaiTi, STKaiti, SimSun, serif';
    frame.line.replace('。','').split('，').forEach((line,column)=>{
      Array.from(line).forEach((ch,j)=>ctx.fillText(ch,column?101:212,148+j*93));
    });
    ctx.fillStyle='#a12e18';ctx.fillRect(65,780,70,70);
    ctx.fillStyle='#fff1c5';ctx.font='54px KaiTi, serif';ctx.fillText('赋',100,819);
    const tex=new T.CanvasTexture(sheet);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
    const paper=new T.Mesh(new T.PlaneGeometry(1.21,3.63),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
    paper.position.set(0,2.276,0);
    const b=new Paint();
    for(const y of [.461,4.09]){
      b.line([-.695,y,0],[.695,y,0],.045,umber);
      for(const side of [-1,1])b.ball(side*.716,y,0,.064,.062,.062,gold);
    }
    b.stroke([[-.53,4.1,0],[0,4.41,0],[.53,4.1,0]],.014,red);
    b.ball(0,4.417,0,.084,.096,.084,jade);
    const sign=b.bake(mat);
    const back=paper.clone();back.rotation.y=PI;back.position.z=-.01;
    sign.add(paper,back);sign.position.set(frame.x*unit-7.37,0,1.63);
    return sign;
  }

  class LuoRiver{
    constructor(g,frames){
      this.signs=new Map();this.solids=[];
      this.g=g;this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(39,1,.08,175);
      this.scene.fog=new T.FogExp2(0xe5b67e,.029);
      this.light=new T.DirectionalLight(0xffdda9,1.29);
      this.light.castShadow=true;
      Object.assign(this.light.shadow.camera,{left:-23,right:23,top:18,bottom:-18,near:1,far:68});
      this.light.shadow.camera.updateProjectionMatrix();
      this.light.shadow.mapSize.set(1536,1536);
      this.light.shadow.normalBias=.037;this.light.shadow.bias=-.00028;
      this.scene.add(this.light.target);
      this.shadowX=Infinity;
      this.scene.add(this.light,new T.HemisphereLight(0xfff1dc,0xd5a774,.926));
      this.mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false});
      this.mat.onBeforeCompile=wash;
      this.t=0;this.frames=frames;
      this.mirror=new T.PerspectiveCamera();
      this.rt=new T.WebGLRenderTarget(1,1);
      this.params={time:{value:0},resolution:{value:new T.Vector2()},feet:{value:new T.Vector2()},
        reflection:{value:this.rt.texture}};
      const make=shader=>new T.ShaderMaterial({vertexShader:pass,fragmentShader:shader,
        uniforms:this.params,side:T.DoubleSide,toneMapped:false});
      this.sky=new T.Mesh(new T.SphereGeometry(123,32,18),make(skyInk));
      this.sky.material.side=T.BackSide;this.sky.material.depthWrite=false;
      this.sky.renderOrder=-8;
      this.water=new T.Mesh(new T.PlaneGeometry(540,400),make(waterInk));
      this.water.rotation.x=-PI/2;this.water.position.x=110;
      this.scene.add(this.sky,this.water);
      build(this);
      const p=new Paint();
      figure(p,'spirit',0xffefd1,0x8c3023,1);
      this.avatar=p.bake(this.mat);
      this.avatar.name='游者 · 凌波';this.scene.add(this.avatar);
      this.scarves=[streamers(),streamers()];
      this.avatar.add(...this.scarves);
      this.shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({
        color:0x421c0d,transparent:true,opacity:.23,depthWrite:false}));
      this.shadow.rotation.x=-PI/2;this.shadow.scale.set(.639,.424,1);
      this.scene.add(this.shadow);
      this.resize();this.ticks=0;
    }
    resize(){
      const w=innerWidth,h=innerHeight,k=this.g.settings.graphics==='low'?.28:.48;
      this.cam.aspect=w/h;
      this.cam.fov=MW.clamp(43/Math.pow(this.cam.aspect/1.56,.369),32,75);
      this.cam.updateProjectionMatrix();
      this.rt.setSize(Math.round(w*k),Math.round(h*k));
      this.g.renderer.getDrawingBufferSize(this.params.resolution.value);
    }
    // Sweep the small gliding figure around the bank scenery. Travel along
    // the open water at Z=4 always remains possible, even after all 12 seals.
    travel(u,z,dx,dz){
      let x=u*unit;
      const steps=max(1,Math.ceil(Math.hypot(dx,dz)/.17));
      for(let i=0;i<steps;i++){
        x+=dx/steps;z+=dz/steps;
        for(const [cx,cz,w,d] of this.solids){
          if(abs(cx-x)>=w||abs(cz-z)>=d)continue;
          const a=(x-cx)/w,b=(z-cz)/d,l=Math.hypot(a,b);
          if(l>=1)continue;
          x=cx+(l?a/l:0)*w;z=cz+(l?b/l:1)*d;
        }
        x=MW.clamp(x,0,5003*unit);z=MW.clamp(z,-9,9);
      }
      return [x/unit,z];
    }
    draw(view,dt){
      const {x,z,aim,lift,distance}=view,px=x*unit,cam=this.cam;
      const still=this.g.settings.reducedMotion;
      const t=this.t+=still?0:dt;
      for(const i of view.collected){
        if(!this.signs.has(i)){
          const sign=scrollSign(this.frames[i],this.mat);
          this.signs.set(i,sign);this.scene.add(sign);
        }
        const sign=this.signs.get(i);
        sign.position.x=this.frames[i].x*unit-min(7.37,2.25+3.18*this.cam.aspect);
        sign.visible=!view.root.classList.contains('bare')&&Math.hypot(px-sign.position.x,z-sign.position.z)>1.24;
        sign.position.y=.082*sin(1.73*t+i);
        sign.rotation.y=.181+.102*sin(.762*t+i);
      }
      this.params.time.value=t;this.params.feet.value.set(px,z);
      const prev=this.prev,warp=!prev||abs(prev.x-px)>1.6||abs(prev.z-z)>1.6;
      const ground=bankHeight(px,z),y=ground+.048;
      if(!warp){
        const dx=px-prev.x,dz=z-prev.z;
        if(Math.hypot(dx,dz)>.0001){
          const delta=Math.atan2(dx,dz)-this.avatar.rotation.y;
          this.avatar.rotation.y+=Math.atan2(sin(delta),cos(delta))*min(1,10*dt);
        }
      }else this.avatar.rotation.y=-2.397;
      this.prev={x:px,z};
      this.avatar.position.set(px,y+.044*sin(t*1.78),z);
      this.shadow.position.set(px,y-.012,z);
      this.shadow.visible=ground>.024;
      for(let s=0;s<2;s++){
        const p=this.scarves[s].geometry.attributes.position;
        for(let i=0;i<=32;i++){
          const u=i/32,side=s?1:-1;
          const a=side*(.34+.32*sin(6*u+t*.728)+.359*u);
          const h=1.419+.24*sin(7*u-t*2+s)*u+.266*sin(u*8)-.458*u;
          p.setXYZ(i*2,a,h,.022-2.16*u);p.setXYZ(i*2+1,a+.042*side,h-.107,.017-2.14*u);
        }
        p.needsUpdate=true;
      }
      // Leave room for the figures on both banks on narrow phones.
      const portrait=MW.clamp((1-cam.aspect)/.55,0,1);
      const c=cos(aim),s=sin(aim),dist=distance*(11.55+portrait*8.65);
      const targetY=1.446+y*.52,offset=1.32-1.09*portrait;
      const lx=px-offset*c-3.65*s,lz=z+offset*s-3.65*c;
      cam.position.set(px+s*dist-offset*c,max(1.19,(4.49+portrait*2.33)*distance+lift+.74*y),z+c*dist+offset*s);
      cam.lookAt(lx,targetY,lz);this.sky.position.copy(cam.position);
      const renderer=this.g.renderer;
      if(abs(px-this.shadowX)>6){
        this.shadowX=px;
        this.light.position.set(px-16,21,6);
        this.light.target.position.set(px,0,-4);
        if(renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=true;
      }
      const moving=warp||px!==prev.x||z!==prev.z||this.lastAim!==aim||this.lastLift!==lift||this.lastDist!==distance;
      if(moving||this.ticks%3===0){
        this.mirror.copy(cam);this.mirror.position.y*=-1;
        this.mirror.lookAt(lx,-targetY,lz);
        const saved=renderer.getRenderTarget();
        this.water.visible=false;
        try{
          renderer.setRenderTarget(this.rt);
          renderer.render(this.scene,this.mirror);
        }finally{
          this.water.visible=true;renderer.setRenderTarget(saved);
        }
        this.lastAim=aim;this.lastLift=lift;this.lastDist=distance;
      }
      this.ticks++;
      renderer.render(this.scene,cam);
    }
    dispose(){
      const materials=new Set();
      this.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)materials.add(o.material);});
      materials.forEach(m=>{m.map?.dispose();m.dispose();});this.signs.clear();
      this.light.shadow.dispose();this.rt.dispose();this.scene.clear();
    }
  }
  LuoRiver.unit=unit;
  LuoRiver.bankHeight=bankHeight;
  MW.LuoRiver=LuoRiver;
})();
