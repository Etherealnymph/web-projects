/* Ground-relative furnishings, laid out around two uninterrupted circulation aisles. */
(function(){
  'use strict';
  const MW=window.MW, oak=0xc68b54, ivory=0xf0e6d2, navy=0x234154, blue=0x287e83;
  const chalk=0xe8f6dd, gold=0xfbd173;
  const wall=(b,w,d)=>{
    b.box(ivory,0,1.5,0,w,3,d);
    b.box(0x8bb8ae,0,.49,0,w===1?w:w+.02,.98,d===1?d:d+.02);
    b.box(blue,0,.985,0,w===1?w:w+.035,.065,d===1?d:d+.035);
    b.box(navy,0,.066,0,w===1?w:w+.04,.132,d===1?d:d+.04);
  };
  const props={
    partition(b){wall(b,1,.15);},
    sidewall(b){wall(b,.15,1);},
    panelLight(b){
      b.box(0x819c9e,0,-.044,0,1.86,.08,.43);
      b.box(0xfff9d8,0,-.097,0,1.77,.036,.36);
    },
    parquet(b){
      b.box(0xcfa471,0,.006,0,1,.012,1);
      for(let i=0;i<16;i++){
        b.box([0xd5af7d,0xdcb98a,0xd7b384,0xd8af7c,0xe1bf90][i%5],(i-7.5)/16,.014,0,.0617,.006,1);
      }
    },
    blackboard(b){
      b.round(oak,0,1.61,0,4.78,1.66,.13,.055);
      b.box(0x1f4d46,0,1.61,.074,4.64,1.53,.04);
      b.box(0x386861,0,1.61,.098,.026,1.52,.016);
      b.box(oak,0,.82,.135,4.73,.068,.15);
      b.box(0xd47051,1.73,.893,.155,.21,.073,.095);
      b.box(chalk,1.32,.867,.145,.09,.023,.025);
      const line=(x,y,a,d,c=chalk,r=.012)=>b.line(c,[x,y,.102],[a,d,.102],r,6);
      // A chalk triangle on a grid and a diagram of the solar system.
      for(let i=0;i<10;i++)line(-2+i*.18,1.14,-2+i*.18,2.2,0x48736a,.005);
      for(let i=0;i<7;i++)line(-2,1.14+i*.177,-.38,1.14+i*.177,0x48736a,.005);
      line(-1.82,1.31,-1.82,2.02);line(-1.82,2.02,-.56,1.31,gold);
      line(-1.82,1.31,-.56,1.31);line(-1.82,1.43,-1.7,1.43);line(-1.7,1.43,-1.7,1.31);
      for(const [x,y] of [[-1.82,2.02],[-1.82,1.31],[-.56,1.31]])b.oval(gold,x,y,.114,.043,.043,.018,8);
      for(const r of [.27,.55,.88])for(let i=0;i<32;i++){
        const a=i*Math.PI/16,t=(i+1)*Math.PI/16;
        line(1.18+r*Math.cos(a),1.62+r*.55*Math.sin(a),1.18+r*Math.cos(t),1.62+r*.55*Math.sin(t),chalk,.008);
      }
      for(const [x,y,r,c] of [[1.18,1.62,.118,gold],[1.45,1.62,.045,0xff866e],[.75,1.43,.064,0x80c7f5],[1.77,1.98,.077,0xaee394]])
        b.oval(c,x,y,.115,r,r,.026,12);
      b.oval(navy,0,2.71,0,.223,.223,.064,24);
      b.oval(0xfff8e7,0,2.71,.034,.194,.194,.05,24);
      line(0,2.71,.112,2.78,navy);line(0,2.71,-.071,2.78,navy);
    },
    lectern(b){
      b.round(navy,0,.064,0,1.84,.112,.8,.04);
      b.box(0xa16542,0,.535,0,1.71,.87,.69);
      for(let i=-8;i<=8;i++)b.box(oak,i*.097,.535,.356,.068,.84,.035);
      b.round(0xe0b578,0,1,0,1.88,.113,.878,.036);
      b.round(blue,0,.634,.395,.58,.41,.046,.018);
      b.oval(gold,0,.634,.431,.123,.123,.017,16);
      b.line(navy,[.65,1.055,.155],[.65,1.397,-.056],.017);
      b.oval(navy,.65,1.4,-.06,.04,.04,.073);
      b.box(0x8d3d31,-.133,1.093,0,.48,.069,.32);
      b.box(ivory,-.146,1.094,.008,.47,.047,.32);
    },
    campusChair(b){
      b.round(blue,0,.451,0,.513,.081,.474,.038,null,1);
      b.round(0xd79b60,0,.799,.222,.521,.294,.061,.029,MW.Sculpt.rot(.095,0,0),1);
      b.box(0xa36a3e,0,.799,.254,.167,.034,.009);
      for(const side of [-1,1]){
        for(const z of [-.176,.181])b.pillar(navy,.197*side,0,z,.022,z<0?.43:.842,1,7);
        b.box(0x335160,.197*side,.316,0,.039,.043,.399);
      }
    },
    mural(b){
      // Double-sided framed prints of the coast between structural bays.
      b.box(oak,0,1.929,0,.237,1.289,1.91);
      b.box(ivory,0,1.929,0,.25,1.205,1.828);
      b.box(0x6fa9b3,0,1.929,0,.263,1.082,1.69);
      b.oval(gold,0,2.146,.427,.154,.198,.198,24);
      for(const side of [-1,1]){
        for(const [x,y,z,r,h,c] of [[.145,1.804,-.326,.49,.404,0x386977],
          [.153,1.73,.283,.469,.27,0x598976],[.163,1.679,-.201,.624,.223,0x305365]]){
          b.oval(c,x*side,y,z,.013,h,r,18);
        }
        b.box(0x319b9d,.18*side,1.56,0,.016,.343,1.69);
        for(let i=0;i<5;i++)b.box(0xc4dfce,.192*side,1.45+i*.05,Math.sin(i*8)*.31,.01,.01,.38);
        b.box(navy,.096*side,2.692,0,.037,.034,1.431);
      }
    },
    studentDesk(b){
      b.round(0xdeb278,0,.755,0,1.13,.085,.634,.031,null,1);
      b.box(0x8a5539,0,.647,0,1.03,.135,.51);
      b.box(navy,0,.65,.267,.79,.077,.021);
      for(const s of [-1,1]){
        b.box(navy,.449*s,.345,0,.049,.67,.066);
        b.box(navy,.449*s,.038,0,.072,.076,.55);
        b.box(0x51747c,.449*s,.037,.26,.076,.074,.091);
      }
      b.box(0xf8efd9,-.165,.811,0,.39,.022,.31);
      for(let i=-2;i<=2;i++)b.box(0x8a9da4,-.165,.824,i*.05,.304,.003,.005);
      b.box(0xcf6b33,.118,.814,0,.018,.023,.268);
    },
    globe(b){
      b.pillar(navy,0,0,0,.145,.042,.85);
      b.pillar(oak,0,.04,0,.032,.184);
      b.oval(0x438cb5,0,.43,0,.259,.259,.259,20);
      b.hoop(gold,0,.43,0,.29,.014);
      for(const [x,y,z] of [[-.121,.52,.17],[.132,.331,.175],[.154,.556,.124],[-.165,.345,-.11]])
        b.oval(0x8aa867,x,y,z,.092,.104,.079);
    },
    plaque(b){
      b.round(navy,0,0,0,1.41,.38,.091,.037);
      b.box(gold,-.59,0,.05,.049,.247,.017);
    }
  };
  const bits=[63,6,91,79,102,109,125,7,127,111];
  bits.forEach((mask,n)=>{
    props['digit'+n]=b=>{
      [[0,.1],[.061,.05],[.061,-.05],[0,-.1],[-.061,-.05],[-.061,.05],[0,0]].forEach(([x,y],i)=>{
        if(mask&(1<<i))b.box(0xffe2aa,x,y,0,y===.05||y===-.05?.021:.12,y===.05||y===-.05?.09:.021,.018);
      });
    };
  });
  Object.assign(MW.propModels,props);
  MW.indoorProps=new Set(Object.keys(props));
  MW.dress=function(d,room){
    const [kind,cx,y,cz,w,depth,floors]=room;
    const x1=Math.floor(cx-.5-w/2), x2=x1+w,z1=Math.floor(cz-.5-depth/2),z2=z1+depth;
    const a=x1+5.74,b=x2-8.17,back=z1+1.17,front=Math.min(z2-3.18,back+12);
    const meta=d.world.meta;
    const lecture=kind==='lecture'&&b-a>=7&&front-back>=6.6;
    const main=meta.mainBuilding;
    if(lecture&&(main?cx===main[0]&&cz===main[1]:Math.abs(cx-.5)<.01)){
      if(main)meta.destinations=meta.destinations.filter(site=>site.name!=='主教学楼');
      const site={name:'主教学楼 · 互动课堂',x:cx,z:z2+5.8,building:true,yaw:0};
      if(main){
        site.anchor=[cx-.5,cz-.5];site.geo=true;
        site.description='感应门内左侧候梯，右侧走楼梯。到讲台旁按 E 进入课堂。';
        const marker=meta.discoveries?.find(q=>q.name==='主教学楼');
        if(marker)marker.name=site.name;
      }
      meta.destinations.unshift(site);
    }
    if(w>=12){
      for(const side of [-1,1])d.add('planter',cx+3.73*side,y-1,z2+1.93,1.45);
    }
    for(let f=0;f<floors;f++){
      const fy=y+f*4;
      if(floors>1){
        const sign=x1+3;
        const number=String(f+1);
        [...number].forEach((digit,i)=>d.add('digit'+digit,sign+(i-(number.length-1)/2)*.18,fy+2.777,z1+5.077,.85));
      }
      for(let x=x1+3;x<x2-1.1;x+=5.25)d.add('panelLight',x,fy+3,z2-1.48);
      if(!lecture){
        // Even a small suite keeps a clear passage to the lift and the stair landing.
        const hi=w>=14&&depth>=12?x2-8.3:x2-1.45;
        for(let x=x1+6.34;x<hi-.85;x+=3.15){
          d.add('bookcase',x,fy,z1+1.29);
          for(let z=z1+3.38;z<z2-4;z+=3.6){
            d.table(x,fy,z,'office');
            d.add('panelLight',x,fy+3,z);
          }
        }
        if(depth>=11)d.add('planter',x1+1.69,fy,z2-1.01);
        if(w<22&&depth>=12){
          d.add('bookcase',x1+6.42,fy,back+.2,.89);
          d.add('bench',x1+2.83,fy,z2-.67,1,1,1,true);
        }
        continue;
      }
      const n=Math.max(1,Math.floor((b-a)/8.3)),width=(b-a)/n,len=front-back;
      const wall=(key,x,z,w,depth)=>{
        d.add(key,x,fy,z,key==='sidewall'?1:w,1,key==='sidewall'?depth:1);
        d.solid(x,fy,z,w,3,depth);
      };
      for(let i=0;i<=n;i++){
        wall('sidewall',a+i*width,back+len/2,.188,len);
        for(let z=back+2.53;z<front-1.1;z+=4.83)d.add('mural',a+i*width,fy,z);
      }
      for(let i=0;i<n;i++){
        const x=a+(i+.5)*width,code=String((f+1)*100+i+1);
        const span=(width-2.18)/2;
        for(const s of [-1,1]){
          wall('partition',x+s*(1.09+span/2),front,span,.188);
          d.add('bookcase',x+s*(width/2-.98),fy,back+.31,.94);
        }
        wall('partition',x,back,width,.17);
        d.add('parquet',x,fy,back+len/2,width,1,len);
        d.add('plaque',x,fy+2.757,front+.111);
        [...code].forEach((num,k)=>d.add('digit'+num,x+(k-1)*.23,fy+2.753,front+.169));
        meta.doors.push({modern:true,interior:true,x,y:fy-1,z:front,w:2.18,h:2.57,name:code+' 教室'});
        d.add('blackboard',x,fy,back+.173);
        d.add('lectern',x,fy,back+1.427);
        d.add('globe',x-.61,fy+1.06,back+1.39,.74);
        d.solid(x,fy,back+1.427,1.88,1.06,.878);
        d.classrooms.push({x,y:fy,z:back+1.427,front,code,index:d.classrooms.length});
        for(let z=back+1.45;z<front-.13;z+=3.15)
          for(const side of [-1,1])d.add('panelLight',x+side*width*.246,fy+3,z);
        for(let z=back+3.32;z<front-1.23;z+=1.64){
          for(let dx=1.54;dx<width/2-.74;dx+=1.26)for(const side of [-1,1]){
            const px=x+dx*side;
            d.add('studentDesk',px,fy+.018,z);
            d.solid(px,fy,z,1.13,.82,.634);
            d.add('campusChair',px,fy+.018,z+.61);
            d.solid(px,fy,z+.61,.516,.96,.47);
            if((i+f+Math.round(dx+z))%3)d.add('book',px+.354,fy+.82,z);
          }
        }
      }
    }
  };
})();
