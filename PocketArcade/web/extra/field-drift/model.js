/* Analytical teaching fields, SI units, independent of WebGL. */
(function(scope){
  const epsilon0=8.8541878128e-12,mu0=1.25663706212e-6,k=1/(4*Math.PI*epsilon0),pi=Math.PI;
  const defaults=()=>({er:1,mr:1,mag:1,flux:1,wave:false,uniform:false,mirror:false,
    charges:[[-3.65,0,0,8],[3.65,0,0,-8]],moment:[0,145,0]});
  const subtypes=[
    {key:'E',title:'电场强度',unit:'V/m',scale:1,color:'#62e5ff'},
    {key:'D',title:'电位移',unit:'nC/m²',scale:1e9,color:'#c2a4ff'},
    {key:'B',title:'磁感应',unit:'μT',scale:1e6,color:'#ffb365'},
    {key:'H',title:'磁场强度',unit:'A/m',scale:1,color:'#8af5bb'}
  ];
  // At fixed spatial wavelength the phase slows down in a denser medium.
  function phase(m,x,t){return x*1.28-1.85*t/Math.sqrt(m.er*m.mr)}
  function sectionMax(m,i){
    return (m.wave?[360,6,3,1]:m.uniform?[2,.017,5,3]:[36,.32,10,8])[i];
  }
  function Efield(m,x,y,z,time=0,out=[0,0,0]){
    out[0]=out[1]=out[2]=0;
    if(m.wave){
      out[1]=m.flux*180*Math.cos(phase(m,x,time));
      if(m.mirror)out[1]+=m.flux*180*Math.cos(phase(m,x,-time));
    }else if(m.uniform){
      out[0]=m.flux*1.4/m.er;out[1]=m.flux*.4/m.er;
    }else{
      for(const a of m.charges){
        const dx=x-a[0],dy=y-a[1],dz=z-a[2],d2=Math.max(.28,dx*dx+dy*dy+dz*dz);
        const f=m.flux*k*a[3]*1e-9/(m.er*d2*Math.sqrt(d2));
        out[0]+=dx*f;out[1]+=dy*f;out[2]+=dz*f;
      }
    }
    return out;
  }
  function Hfield(m,x,y,z,time=0,out=[0,0,0]){
    const eps=epsilon0*m.er,mu=mu0*m.mr;
    if(m.wave){
      let field=Math.cos(phase(m,x,time));
      if(m.mirror)field-=Math.cos(phase(m,x,-time));
      out[0]=out[1]=0;out[2]=180*m.flux*Math.sqrt(eps/mu)*field;
    }else if(m.uniform){
      out[0]=out[2]=0;out[1]=m.mag*2.55/mu0*1e-6;
    }else{
      const [a,b,c]=m.moment,r2=Math.max(.43,x*x+y*y+z*z);
      const q=3*(x*a+y*b+z*c)/r2,inv=m.mag/(4*pi*r2*Math.sqrt(r2));
      out[0]=(x*q-a)*inv;out[1]=(y*q-b)*inv;out[2]=(z*q-c)*inv;
    }
    return out;
  }
  function sample(m,x,y,z,t){
    const E=Efield(m,x,y,z,t),H=Hfield(m,x,y,z,t),D=E.map(v=>v*epsilon0*m.er),B=H.map(v=>v*mu0*m.mr);
    const vectors=[E,D,B,H],readings=vectors.map((v,i)=>Math.hypot(...v)*subtypes[i].scale);
    return {E,D,B,H,vectors,readings};
  }
  function stream(m,p,magnetic=false,sign=1,count=210,step=.105){
    // Midpoint tracing in arc length. The unscaled integral curves of E,D
    // coincide in a homogeneous, linear isotropic material (likewise B,H).
    const lines=[p.slice()],unit=[0,0,0],fn=magnetic?Hfield:Efield;
    let [x,y,z]=p;
    for(let i=0;i<count;i++){
      fn(m,x,y,z,0,unit);
      const s=sign*step/(Math.hypot(...unit)||1);
      fn(m,x+unit[0]*s*.5,y+unit[1]*s*.5,z+unit[2]*s*.5,0,unit);
      const scale=sign*step/(Math.hypot(...unit)||1);
      x+=unit[0]*scale;y+=unit[1]*scale;z+=unit[2]*scale;
      lines.push([x,y,z]);
      if(x*x+y*y+z*z>187||Math.hypot(...unit)<1e-9)break;
      if(i>=3&&(magnetic?x*x+y*y+z*z<.85:m.charges.some(a=>a[3]*sign*m.flux<0&&Math.hypot(x-a[0],y-a[1],z-a[2])<.68)))break;
    }
    return lines;
  }
  // Boris rotation with a symmetric electric kick. The puzzle uses scaled
  // acceleration coefficients in simulation seconds, not a real particle mass.
  function launch(config,m,seconds=2.8,step=1/120){
    const v=config.speed,a=config.angle*pi/180,b=config.elevation*pi/180;
    let [x,y,z]=config.from||[-4,0,0],vx=v*Math.cos(a)*Math.cos(b),vz=v*Math.sin(a)*Math.cos(b),vy=v*Math.sin(b);
    const q=config.q,w=q*m.mag*m.mr*1.05,f=q*m.flux*.75/m.er;
    const k=w*step*.5,c=(1-k*k)/(1+k*k),s=2*k/(1+k*k),result=[[x,y,z]];
    for(let i=0;i<Math.round(seconds/step);i++){
      const ax=f*.5*step,ay=ax*(.4/1.4),mx=vx+ax,mz=vz;
      vx=c*mx-s*mz+ax;vz=s*mx+c*mz;vy+=ay*2;
      x+=step*vx;y+=step*vy;z+=step*vz;
      result.push([x,y,z]);
    }
    return result;
  }
  // Equal-mass ideal test charges, |q/m| = 10^11 C/kg. With distance in
  // metres and time in microseconds, a = ±0.1 * (E + v × B[µT]).
  // Sample at the half drift, rotate velocity and then finish the drift.
  function traceParticle(m,origin,velocity,sign,forces='both',duration=4.8){
    const p=origin.slice(0,3),v=velocity.slice(),positions=[p.slice()],speeds=[Math.hypot(...v)];
    const e=[0,0,0],b=[0,0,0],k=Math.sign(sign)*.1/480;
    for(let i=1;i<=Math.round(duration*240);i++){
      for(let j=0;j<3;j++)p[j]+=v[j]/480;
      if(forces!=='B')Efield(m,p[0],p[1],p[2],0,e);
      if(forces!=='E')Hfield(m,p[0],p[1],p[2],0,b);
      const x=v[0]+k*e[0],y=v[1]+k*e[1],z=v[2]+k*e[2];
      const scale=k*mu0*m.mr*1e6,u=b[0]*scale,w=b[1]*scale,h=b[2]*scale;
      const a=x+y*h-z*w,d=y+z*u-x*h,c=z+x*w-y*u;
      const r=2/(1+u*u+w*w+h*h);
      v[0]=x+r*(d*h-c*w)+k*e[0];
      v[1]=y+r*(c*u-a*h)+k*e[1];
      v[2]=z+r*(a*w-d*u)+k*e[2];
      for(let j=0;j<3;j++)p[j]+=v[j]/480;
      if(i%4===0){
        positions.push(p.slice());speeds.push(Math.hypot(...v));
        if(Math.hypot(...p)>14)break;
        if(!m.uniform&&m.charges.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<.52))break;
      }
    }
    return {positions,speeds};
  }
  function closest(points,target){
    let d=Infinity,index=0;
    for(let i=0;i<points.length;i++){
      const p=points[i],l=Math.hypot(p[0]-target[0],p[1]-target[1],p[2]-target[2]);
      if(l<d){d=l;index=i}
    }
    return {d,index};
  }
  const game={defaults,subtypes,epsilon0,mu0,phase,sectionMax,Efield,Hfield,sample,stream,launch,traceParticle,closest};
  if(typeof module!=='undefined')module.exports=game;else scope.Field=game;
})(globalThis);
