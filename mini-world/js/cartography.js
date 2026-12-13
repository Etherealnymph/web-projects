/* Local cartography. All distances here are game metres. East is +X, north is -Z.
   One feature list feeds the atlas, ground materials, building shells and movement. */
(function(){
  'use strict';
  const MW=window.MW,T=THREE;
  const widths={avenue:13,street:8,lane:4.2,path:2.1,rail:2.8,stream:6};
  const paint={water:'#338396',stream:'#338396',quad:'#d2cbb2',park:'#80ab69',
    pitch:'#89b684',land:'#88a969',avenue:'#5b6971',street:'#687178',lane:'#919493',path:'#c7bca3',rail:'#705e55'};
  const order=['land','quad','park','pitch','water','stream','path','lane','rail','street','avenue'];
  const key=(x,z)=>x*32768+z;
  function inRing(a,x,z){
    let inside=false;
    for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
      const zi=a[i+1],zj=a[j+1];
      if((zi>z)!==(zj>z)&&x<(a[j]-a[i])*(z-zi)/(zj-zi)+a[i])inside=!inside;
    }
    return inside;
  }
  function lineNear(a,x,z,r,closed=false){
    for(let i=closed?0:2;i<a.length;i+=2){
      const j=i===0?a.length-2:i-2;
      const u=a[j],v=a[j+1],a1=a[i]-u,b=a[i+1]-v;
      const t=MW.clamp(((x-u)*a1+(z-v)*b)/(a1*a1+b*b||1),0,1);
      if((x-u-t*a1)**2+(z-v-t*b)**2<=r*r)return true;
    }
    return false;
  }
  function contains(f,x,z,r=0){
    if(x+r<f.x0||x-r>f.x1||z+r<f.z0||z-r>f.z1)return false;
    if(widths[f.kind])return lineNear(f.rings[0],x,z,widths[f.kind]*.5+r);
    let hit=inRing(f.rings[0],x,z);
    for(let i=1;hit&&i<f.rings.length;i++)if(inRing(f.rings[i],x,z))hit=false;
    if(!hit&&r>0)hit=f.rings.some(a=>lineNear(a,x,z,r,true));
    return hit;
  }
  function insert(grid,size,f){
    for(let i=Math.floor(f.x0/size);i<=Math.floor(f.x1/size);i++)
      for(let j=Math.floor(f.z0/size);j<=Math.floor(f.z1/size);j++){
        const k=key(i,j);
        if(!grid.has(k))grid.set(k,[]);
        grid.get(k).push(f);
      }
  }
  const empty=[];
  function read(grid,size,x,z){
    return grid.get(key(Math.floor(x/size),Math.floor(z/size)))||empty;
  }
  // Index coast segments in horizontal strips. A test near a coastal town does
  // not need to visit every vertex of the main island.
  function mask(rings,step){
    const strips=new Map();
    for(const a of rings){
      for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
        const x=a[j],z=a[j+1],dx=a[i]-x,dz=a[i+1]-z;
        if(!dz)continue;
        for(let k=Math.floor(Math.min(z,z+dz)/step);k<=Math.floor(Math.max(z,z+dz)/step);k++){
          if(!strips.has(k))strips.set(k,[]);
          strips.get(k).push(x,z,z+dz,dx/dz);
        }
      }
    }
    return (x,z)=>{
      const strip=strips.get(Math.floor(z/step))||empty;
      let hit=false;
      for(let i=0;i<strip.length;i+=4)if((strip[i+1]>z)!==(strip[i+2]>z)&&
        x<strip[i]+(z-strip[i+1])*strip[i+3])hit=!hit;
      return hit;
    };
  }
  function grid(data){
    const raw=atob(data.levels),w=data.width,h=data.height,a=new Int16Array(w*h);
    for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i*2)|(raw.charCodeAt(i*2+1)<<8);
    return (u,v)=>{
      u=MW.clamp(u*(w-1),0,w-1.001);v=MW.clamp(v*(h-1),0,h-1.001);
      const i=Math.floor(u),j=Math.floor(v),k=j*w+i;
      return MW.lerp(MW.lerp(a[k],a[k+1],u-i),MW.lerp(a[k+w],a[k+w+1],u-i),v-j);
    };
  }
  function earthSampler(){
    const data=MW.atlasRelief.earth,inside=mask(data.rings,250),height=grid(data);
    const degree=180/(Math.PI*MW.Geography.radius);
    return (x,z)=>{
      const lon=x*degree,lat=-z*degree;
      if(!inside(lon*1000,lat*1000))return {height:-6,color:0x386e84,water:true,road:false};
      const h=Math.max(2,height(.5+lon/360,.5-lat/180));
      const cold=Math.abs(lat)>65||h>3500;
      return {height:h,color:cold?0xe1ece9:h>1800?0x8d8e6e:Math.abs(lat)<18?0x4b8c68:0x90a567,water:false,road:false};
    };
  }
  class Cartography {
    constructor(terrain){
      this.terrain=terrain;
      this.meta=terrain.world.meta;
      this.id=this.meta.layoutId;
      this.data=MW.atlasStreets[this.id]||MW.atlasRelief[this.id]||MW.Layouts.tang;
      this.country=!!this.data.levels;
      this.city=['beijing','washington','tokyo'].includes(this.id);
      this.antique=['changan','forbidden'].includes(this.id);
      const data=this.data;
      this.features=[];this.tiles=new Map();this.floors=new Map();this.wet=new Map();
      this.houses=[];
      const lots=this.meta.clearLots;
      this.reserved=Array.isArray(lots)&&lots.length<=96&&lots.every(a=>Array.isArray(a)&&a.length===4&&a.every(Number.isFinite))?lots:[];
      if(this.country){
        this.land=mask(data.features.filter(f=>f[0]==='land').map(f=>f[1]),10);
        this.height=grid(data);
      }
      if(this.city){
        const origin=MW.Geography.origins[this.id];
        const offset=MW.Geography.toWorld(data.center[1],data.center[0],origin);
        const measured=MW.Geography.measuredSurface(this.id);
        this.grade=measured?(x,z)=>Math.max(2.4,measured(x+offset.x,z+offset.z)):()=>3;
      }
      this.baseColor=this.city?'#bbb9aa':this.country?'#a4bf78':this.antique?'#d5bd94':'#98b77a';
      this.surfaceColor=parseInt(this.baseColor.slice(1),16);
      this.configure();
    }
    configure(){
      const data=this.data;
      const seen=new Set();
      for(const [kind,...rings] of data.features){
        const house=typeof kind==='number';
        const a=rings[0],pad=(widths[kind]||0)*.54;
        let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
        for(let i=0;i<a.length;i+=2){
          x0=Math.min(x0,a[i]);x1=Math.max(x1,a[i]);z0=Math.min(z0,a[i+1]);z1=Math.max(z1,a[i+1]);
        }
        const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
        const f={x,z,w,d,kind,rings,x0:x0-pad,x1:x1+pad,z0:z0-pad,z1:z1+pad};
        if(house){
          if(w<1||d<1)continue;
          const code=[x0,z0,x1,z1].map(Math.round).join(',');
          if(seen.has(code))continue;
          seen.add(code);
          f.h=kind;f.y=0;
          this.houses.push(f);
          insert(this.floors,48,f);
        }
        if(kind==='land')continue;
        if(kind==='water'||kind==='stream'||widths[kind])insert(this.wet,64,f);
        this.features.push(f);
        insert(this.tiles,256,f);
      }
      const rank=f=>typeof f.kind==='number'?20:order.indexOf(f.kind);
      this.features.sort((a,b)=>rank(a)-rank(b));
      for(const list of this.tiles.values())list.sort((a,b)=>rank(a)-rank(b));
      for(const list of this.floors.values())list.sort((a,b)=>b.h-a.h);
      this.finalize();
    }
    finalize(){
      for(const f of this.houses){
        f.hidden=!this.data.schools&&(this.id!=='changan'||Math.max(f.w,f.d)<300)&&this.reserved.some(([x,z,w,d])=>Math.abs(f.x-x)<(f.w+w)/2&&Math.abs(f.z-z)<(f.d+d)/2);
        f.y=this.dryGrade(f.x,f.z);
      }
      this.terrain.heights.clear();
    }
    dryGrade(x,z){
      if(!this.city)return 3;
      const [w,d]=this.data.limit;
      const t=MW.clamp((Math.max(Math.abs(x)-w,Math.abs(z)-d)+160)/580,0,1);
      return MW.lerp(3,this.grade(x,z),t*t*(3-2*t));
    }
    inside(f,x,z){return contains(f,x,z);}
    onRoad(x,z,r=0){
      return read(this.wet,64,x,z).some(f=>widths[f.kind]&&f.kind!=='stream'&&contains(f,x,z,r));
    }
    water(x,z){
      if(this.country)return !this.land(x,z);
      if(this.reserved.some(a=>Math.abs(a[0]-x)<=a[2]/2&&Math.abs(a[1]-z)<=a[3]/2))return false;
      const bin=read(this.wet,64,x,z);
      if(!bin.some(f=>(f.kind==='water'||f.kind==='stream')&&contains(f,x,z)))return false;
      return !this.onRoad(x,z,1.9);
    }
    sample(x,z){
      const [w,d]=this.data.limit;
      const out=this.country&&(Math.abs(x)>w||Math.abs(z)>d);
      const water=out||this.water(x,z);
      if(water)return {height:-2.7,color:0x4691a1,water:true,road:false};
      let h=this.dryGrade(x,z),color=this.surfaceColor;
      if(this.country){
        const high=Math.max(0,this.height(.5+x/(2*w),.5+z/(2*d)));
        h=2.1+high*(this.id==='japan'?.024:.031);
        color=high>2250?0xbeb391:high>700?0x4e8252:high>130?0x659d58:0x99b276;
      }
      return {height:h,color,water:false,road:false};
    }
    structure(x,z,r=0,y=-Infinity,h=Infinity){
      const check=f=>!f.hidden&&y<f.y+f.h-.001&&(h===Infinity||y+h>f.y-2)&&contains(f,x,z,r);
      const center=read(this.floors,48,x,z).find(check);
      if(center||!r)return center;
      for(let i=Math.floor((x-r)/48);i<=Math.floor((x+r)/48);i++)
        for(let j=Math.floor((z-r)/48);j<=Math.floor((z+r)/48);j++){
          const f=this.floors.get(key(i,j))?.find(check);if(f)return f;
        }
    }
    chart(ctx,scale,cx,cz,w,h,local=false){
      if(this.country&&!local){
        // Clip relief to the source coastline, even on a zoomed-out atlas.
        ctx.save();
        ctx.beginPath();ctx.rect(0,0,w,h);
        for(const [kind,...rings] of this.data.features){
          if(kind!=='land')continue;
          for(const a of rings){
            ctx.moveTo(cx+scale*a[0],cz+scale*a[1]);
            for(let i=2;i<a.length;i+=2)ctx.lineTo(cx+scale*a[i],cz+scale*a[i+1]);
            ctx.closePath();
          }
        }
        ctx.fillStyle='#23617d';ctx.fill('evenodd');
        ctx.restore();
      }
      let rows=this.features;
      if(local){
        const near=new Set();
        for(let x=Math.floor(-cx/scale/256);x<=Math.floor((w-cx)/scale/256);x++)
          for(let z=Math.floor(-cz/scale/256);z<=Math.floor((h-cz)/scale/256);z++)
            for(const f of this.tiles.get(key(x,z))||empty)near.add(f);
        rows=near;
      }
      this.draw(ctx,rows,scale,cx,cz,w,h,true);
      for(const [x,z,a,b]of this.reserved){
        if(a>90&&b>150&&['uestc','zh1z'].includes(this.id)){
          ctx.beginPath();ctx.ellipse(cx+x*scale,cz+z*scale,a*.39*scale,b*.43*scale,0,0,Math.PI*2);
          ctx.fillStyle='#80ac6d';ctx.fill();
          ctx.strokeStyle='#d47950';ctx.lineWidth=Math.max(1,scale*12);ctx.stroke();
        }else{
          ctx.fillStyle=this.antique?'#c98338':'#a47958';
          ctx.fillRect(cx+(x-a*.42)*scale,cz+(z-b*.35)*scale,.84*a*scale,.7*b*scale);
        }
      }
    }
    draw(ctx,rows,scale,cx,cz,w,h,atlas){
      const stroke=(c,width)=>{ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();};
      ctx.lineCap='round';ctx.lineJoin='round';
      for(const f of rows){
        const k=f.kind,b=typeof k==='number';
        if(f.hidden||(!atlas&&b)||f.x1*scale+cx<0||f.x0*scale+cx>w||f.z1*scale+cz<0||f.z0*scale+cz>h)continue;
        if(atlas&&scale<.085&&(b||['lane','rail','path','pitch'].includes(k)))continue;
        ctx.beginPath();
        for(const a of f.rings){
          ctx.moveTo(a[0]*scale+cx,a[1]*scale+cz);
          for(let i=2;i<a.length;i+=2)ctx.lineTo(a[i]*scale+cx,a[i+1]*scale+cz);
          if(!widths[k])ctx.closePath();
        }
        if(widths[k]){
          const size=Math.max(atlas?.84:1,widths[k]*scale);
          if(!atlas&&size>=3&&k!=='stream')stroke('#e2d4b7',size+1.8);
          const ancientStreet=this.antique&&k!=='stream';
          stroke(ancientStreet?(atlas?'#a58b69':'#ceb58d'):paint[k],size);
          if(!atlas&&!ancientStreet&&size>6&&['avenue','street','rail'].includes(k)){
            ctx.setLineDash([3.5*scale,3*scale]);stroke('#eee7c6',Math.max(.5,.18*scale));ctx.setLineDash([]);
          }
        }else{
          ctx.fillStyle=b?(this.antique?'#aa5838':'#827970'):paint[k];
          ctx.fill('evenodd');
          if(k==='pitch')stroke('#faf1cb',Math.max(.8,.4*scale));
        }
      }
    }
    texture(mesh,cx,cz,segments){
      if(typeof document==='undefined')return;
      const rows=this.tiles.get(key(cx,cz));
      if(!rows?.length)return;
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      const n=segments>=32?512:segments>=16?256:128;
      canvas.width=canvas.height=n;
      ctx.fillStyle=this.country?'#ffffff':this.baseColor;
      ctx.fillRect(0,0,n,n);
      this.draw(ctx,rows,n/256,-n*cx,-n*cz,n,n,false);
      const tex=new T.CanvasTexture(canvas);
      tex.encoding=T.sRGBEncoding;tex.flipY=false;tex.anisotropy=4;
      const g=mesh.geometry,p=g.attributes.position,uv=new Float32Array(2*p.count);
      for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)/256;uv[i*2+1]=p.getZ(i)/256;}
      g.setAttribute('uv',new T.BufferAttribute(uv,2));
      mesh.material=new T.MeshLambertMaterial({map:tex,vertexColors:this.country});
    }
    buildings(cx,cz){
      const rows=this.tiles.get(key(cx,cz));
      if(!rows)return null;
      const pos=[],colors=[],normals=[],uv=[],indices=[],color=new T.Color(),X=cx*256,Z=cz*256;
      function vertex(x,y,z,u,v,nx,ny,nz){
        pos.push(x-X,y,z-Z);colors.push(color.r,color.g,color.b);
        uv.push(u,v);normals.push(nx,ny,nz);
      }
      for(const f of rows){
        if(f.hidden||typeof f.kind!=='number'||Math.floor(f.x/256)!==cx||Math.floor(f.z/256)!==cz)continue;
        const seed=Math.abs((Math.round(f.x*7)^Math.round(f.z*29)));
        const old=this.antique||this.id==='beijing'&&Math.abs(f.x+265)<412&&Math.abs(f.z+484)<1100;
        const wall=old?[0xaf5943,0xb04d38,0xe1c48e,0xaa6648]:
          [0xd3cbb8,0xc2b3a1,0xa9b7c2,0xd6dad7,0xab9c89,0x899899,0xc6bdaa];
        const rings=f.rings.map(a=>{
          const pts=[];
          for(let i=0;i<a.length;i+=2)pts.push(new T.Vector2(a[i],a[i+1]));
          return pts;
        });
        const base=f.y-1.3,top=f.y+f.h;
        for(let n=0;n<rings.length;n++){
          const poly=rings[n],sign=(T.ShapeUtils.isClockWise(poly)?-1:1)*(n?-1:1);
          for(let i=0;i<poly.length;i++){
            const a=poly[i],b=poly[(i+1)%poly.length],len=a.distanceTo(b);
            if(len<.01)continue;
            const nx=(b.y-a.y)/len*sign,nz=(a.x-b.x)/len*sign;
            const q=pos.length/3;
            color.setHex(wall[seed%wall.length]);
            const upper=old?-4:f.h;
            vertex(a.x,base,a.y,0,base-f.y,nx,0,nz);
            vertex(b.x,base,b.y,len,base-f.y,nx,0,nz);
            vertex(b.x,top,b.y,len,upper,nx,0,nz);
            vertex(a.x,top,a.y,0,upper,nx,0,nz);
            indices.push(q,q+1,q+2,q,q+2,q+3);
          }
        }
        const tri=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),offset=pos.length/3;
        color.setHex(old?(seed%4?0x69564b:0xb97a2b):[0xb2aaa2,0x8d989c,0x889795,0x8c837a][seed%4]);
        for(const poly of rings)for(const a of poly)vertex(a.x,top,a.y,0,-4,0,1,0);
        for(const [i,j,k]of tri)indices.push(offset+i,offset+k,offset+j);
        if(old&&rings.length===1&&f.w<180&&f.d<160&&Math.min(f.w,f.d)>3&&
           Math.abs(T.ShapeUtils.area(rings[0]))>.78*f.w*f.d){
          // A short hipped roof, preserving the source orientation of its eaves.
          const ridge=Math.min(6,Math.min(f.w,f.d)*.34);
          const edge=(p,t)=>new T.Vector3(f.x+(p.x-f.x)*(t?(f.w>f.d?.6:.09):1.05),
            top+(t?ridge:.04),f.z+(p.y-f.z)*(t?(f.d>f.w?.6:.09):1.05));
          const poly=rings[0];
          for(let i=0;i<poly.length;i++){
            const a=poly[i],b=poly[(i+1)%poly.length],v=[edge(a,0),edge(b,0),edge(b,1),edge(a,1)];
            const n=new T.Triangle(...v.slice(0,3)).getNormal(new T.Vector3());
            if(n.y<0)n.negate();
            const j=pos.length/3;
            color.setHex(this.id==='changan'?0x59616a:0xc6842f);
            for(const p of v)vertex(p.x,p.y,p.z,0,-4,n.x,n.y,n.z);
            indices.push(j,j+1,j+2,j,j+2,j+3);
          }
          const j=pos.length/3;
          for(const p of poly){const a=edge(p,1);vertex(a.x,a.y,a.z,0,-4,0,1,0);}
          for(const [a,b,c]of tri)indices.push(j+a,j+c,j+b);
        }
      }
      if(!pos.length)return null;
      const g=new T.BufferGeometry();
      for(const [name,arr,size] of [['position',pos,3],['color',colors,3],['normal',normals,3],['uv',uv,2]])
        g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
      g.setIndex(indices);
      const mesh=new T.Mesh(g,this.terrain.sceneryMaterial);
      mesh.position.set(X,0,Z);mesh.receiveShadow=true;mesh.castShadow=true;
      mesh.name='mapped-footprints';return mesh;
    }
  }
  class AtlasTerrain extends MW.StreamedTerrain{
    constructor(world){
      super(world);
      if(world.meta.layoutId==='earth'){
        this.sample=earthSampler();return;
      }
      // Capture narrower channels and footbridges in the collision mesh too.
      this.gridStep=4;
      this.map=new Cartography(this);
      this.sample=(x,z)=>this.map.sample(x,z);
      this.sceneryMaterial.side=T.DoubleSide;
      this.sceneryMaterial.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec2 wallUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n wallUV=uv;');
        shader.fragmentShader='varying vec2 wallUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          if(wallUV.y>0.0){
            vec2 cell=abs(fract(wallUV/vec2(3.1,3.35))-.5);
            vec2 aa=max(fwidth(wallUV)*.23,vec2(.005));
            vec2 pane=1.-smoothstep(vec2(.31,.272)-aa,vec2(.31,.272)+aa,cell);
            float glass=pane.x*pane.y*(1.-smoothstep(.18,1.25,aa.x+aa.y));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.08,.17,.217),glass*.86);
            diffuseColor.rgb*=.74+.26*smoothstep(0.,3.,wallUV.y);
          }`);
      };
    }
    _lot(){return null;}
    structureAt(x,z){return this.map?.structure(x,z)||null;}
    collidesBox(x,y,z,r,h,ignoreFloor){
      return !!this.map?.structure(x,z,r,y,h)||super.collidesBox(x,y,z,r,h,ignoreFloor);
    }
    _scenery(x,z,near){return this.map?this.map.buildings(x,z):super._scenery(x,z,near);}
    _build(task){
      super._build(task);
      if(!this.map)return;
      const {cx,cz,segments}=task;
      const chunk=this.chunks.get(cx+','+cz);
      if(chunk)this.map.texture(chunk.mesh,cx,cz,segments);
    }
    _disposeChunk(k,chunk){
      if(chunk.mesh.material!==this.material){
        chunk.mesh.material.map?.dispose();chunk.mesh.material.dispose();
      }
      super._disposeChunk(k,chunk);
    }
  }
  MW.AtlasTerrain=AtlasTerrain;
})();
