/* Seeded, offline districts. Count complete props, not meshes, components or voxels.
 * Buildings and furniture have a local collision index, with no scene traversal
 * or allocation on the movement path. The GPU sees only nearby instances. */
(function () {
  'use strict';
  const MW=window.MW, T=THREE;
  const clearance={
    desk:[1.67,.8,.76], chair:[.48,.92,.45], stool:[.52,.46,.52],
    bookcase:[1.52,2.04,.4],planter:[.57,.8,.57],bench:[1.84,.77,.54],
    pole:[.26,4,.26],bin:[.54,.92,.54],bicycle:[1.59,.94,.32],
    pine:[.36,2.55,.36],canopy:[.42,2.83,.42],hedge:[2.17,.92,.76],
    cart:[2,.73,1.02],box:[.73,.52,.57]
  };
  const range={
    meadow:43,desk:70,chair:55,stool:55,bookcase:54,book:24,cup:22,studyLamp:35,laptop:38,jar:40,planter:65,
    fruit:24,melon:28,box:55,lantern:94,pendant:75,bench:90,pole:180,bin:60,bicycle:74,
    canopy:272,pine:310,hedge:100,cart:127,jetty:260,walkway:260,shop:245,arcade:245,building:860
  };
  for(const name of MW.indoorProps||[])range[name]=56;
  function blocks(world,x,y,z){
    return world.isSolid(Math.floor(x),Math.floor(y),Math.floor(z));
  }

  class District {
    constructor(world){
      this.world=world;
      this.group=new T.Group();
      this.group.name='district';
      this.parts=new Map();
      this.grid=new Map();
      this.count=0;
      this.visible=0;
      this.random=MW.rng((world.meta.seed||0)^11380);
      this.material=new T.MeshLambertMaterial({vertexColors:true});
      this.markets=new Map();
      this.classrooms=[];
      this.place();
      if(this.market){
        const meta=world.meta;
        if(!meta.terrain)meta.mapBounds=Math.max(meta.bounds||0,144);
        meta.destinations=(Array.isArray(meta.destinations)?meta.destinations:[]).filter(d=>!d.market);
        meta.discoveries=(Array.isArray(meta.discoveries)?meta.discoveries:[]).filter(d=>!d.market);
        for(const site of this.markets.values()){
          meta.destinations.push(site);
          meta.discoveries.push({id:'shop-'+site.kind,name:site.name,x:site.x,y:site.y,z:site.z+(site.yaw?5:-5),r:2.35,market:true,text:site.description});
        }
      }
      this.batch();
      world.group.add(this.group);
    }

    solid(x,y,z,w,h,d) {
      const box={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y,y1:y+h};
      for(let a=Math.floor(box.x0/8);a<=Math.floor(box.x1/8);a++)
        for(let b=Math.floor(box.z0/8);b<=Math.floor(box.z1/8);b++) {
          const k=a*4000000+b;
          let bin=this.grid.get(k);
          if(!bin)this.grid.set(k,bin=[]);
          bin.push(box);
        }
    }
    contact(x,y,z,r,h){
      for(let a=Math.floor((x-r)/8);a<=Math.floor((x+r)/8);a++)
        for(let b=Math.floor((z-r)/8);b<=Math.floor((z+r)/8);b++){
          const bin=this.grid.get(a*4000000+b);
          if(!bin)continue;
          for(const p of bin) if(y+h>p.y0+.002 && y<p.y1-.002 && x+r>p.x0 && x-r<p.x1 && z+r>p.z0 && z-r<p.z1)return true;
        }
      return false;
    }
    // Visit bins crossed by a construction ray in distance order.
    raycast(origin,dir,limit){
      if(!MW.FineBuildTools || !Number.isFinite(limit))return null;
      let a=Math.floor(origin.x/8),b=Math.floor(origin.z/8),best=null;
      const sx=Math.sign(dir.x),sz=Math.sign(dir.z);
      const dx=sx?8/Math.abs(dir.x):Infinity,dz=sz?8/Math.abs(dir.z):Infinity;
      let tx=sx?((a+(sx>0?1:0))*8-origin.x)/dir.x:Infinity;
      let tz=sz?((b+(sz>0?1:0))*8-origin.z)/dir.z:Infinity;
      for(let n=0;n<512;n++){
        const bin=this.grid.get(a*4000000+b);
        if(bin)for(const box of bin){
          const cell={x:box.x0,y:box.y0,z:box.z0,w:box.x1-box.x0,h:box.y1-box.y0,d:box.z1-box.z0};
          const hit=MW.FineBuildTools.rayBox(origin,dir,cell,limit);
          if(hit && hit.dist<limit){
            limit=hit.dist;
            best={...hit,...cell,cell,fixture:true};
          }
        }
        if(Math.min(tx,tz)>limit)break;
        if(tx<tz){a+=sx;tx+=dx;}else{b+=sz;tz+=dz;}
      }
      return best;
    }
    support(x,z) {
      const bin=this.grid.get(Math.floor(x/8)*4000000+Math.floor(z/8));
      let top=-Infinity;
      if(bin)for(const p of bin)if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)top=Math.max(top,p.y1);
      return top;
    }
    add(type,x,y,z,s=1,sy=s,sz=s,rotate=false){
      let items=this.parts.get(type);
      if(!items)this.parts.set(type,items=[]);
      items.push({x,y,z,s,sy,sz,rotate});
      this.count++;
      const size=clearance[type];
      if(size)this.solid(x,y,z,size[0]*s,size[1]*sy,size[2]*sz);
    }
    table(x,y,z,kind,flip=false){
      const sign=flip?-1:1;
      this.add('desk',x,y,z);
      if(kind==='fruit'){
        for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)
          this.add('fruit',x+i*.267,y+.795,z+j*.22,.83+.2*this.random());
        return;
      }
      this.add(kind==='tea'?'stool':'chair',x,y,z+sign*.82,1,1,1,flip);
      this.add('cup',x+.52,y+.795,z+.03);
      if(kind==='tea')this.add('jar',x-.36,y+.795,z,.68);
      else{
        this.add(kind==='office'?'laptop':'book',x,y+.795,z,1,1,1,flip);
        this.add('studyLamp',x-.55,y+.795,z-.16);
      }
    }
    interior([type,cx,y,cz,w,d,floors]){
      if(MW.dress && (type==='lecture'||type==='suite'))return MW.dress(this,[type,cx,y,cz,w,d,floors]);
      const world=this.world;
      for(let f=0;f<floors;f++){
        const fy=y+f*4;
        for(let x=cx-w/2+3;x<cx+w/2-2;x+=4){
          if(Math.abs(x-cx)<2.7)continue;
          for(let z=cz-d/2+3;z<cz+d/2-1;z+=3.8){
            // Both main aisles, landings, open stairs and the lift are clear on all floors.
            if(Math.abs(z-cz)<2 || (z<cz-d/2+5 && (x<cx-w/2+7||x>cx+w/2-6)))continue;
            if(!blocks(world,x,fy-.5,z)||this.contact(x,fy,z,1.25,2))continue;
            let blocked=false;
            for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)
              if(blocks(world,x+dx,fy+.3,z+dz)||blocks(world,x+dx,fy+1.5,z+dz))blocked=true;
            if(blocked)continue;
            if(this.random()<.2)this.add(type==='tea'?'planter':'bookcase',x,fy,z);
            else this.table(x,fy,z,type);
            if(blocks(world,x,fy+3.2,z))this.add(type==='tea'?'lantern':'pendant',x,fy+2.98,z);
          }
        }
      }
    }
    stall(x,y,z,kind,traditional,flip,water){
      const dir=flip?-1:1;
      const m=this.world.meta, [sx,,sz]=m.spawn||[0,0,0];
      const entry=z+dir*6;
      const previous=this.markets.get(kind);
      const distance=site=>site?Math.hypot(site.x-sx,site.z-sz):Infinity;
      if(Math.hypot(x-sx,entry-sz)<distance(previous) && !blocks(this.world,x,y+.4,entry)){
        const name=water?(kind==='tea'?'水上茶座':'海上集市'):kind==='tea'?'街角茶楼':
          kind==='study'?(m.id==='earth'?'营地书屋':'校园书屋'):kind==='fruit'?'鲜果市场':'旅行工作室';
        const site={name,x,y,z:entry,kind,market:true,yaw:flip?Math.PI:0,description:'从门前往里走，到两排桌子之间领取探索奖励'};
        this.markets.set(kind,site);
        if(distance(site)<distance(this.market))this.market=site;
      }
      const put=(type,dx,dy,dz,s=1)=>this.add(type,x+dx,y+dy,z+dir*dz,s,s,s,flip);
      if(water){
        put('jetty',0,0,0);
        this.solid(x,y-.5,z,21,.5,17);
      }
      put(traditional||kind==='tea'?'shop':'arcade',0,0,0);
      this.solid(x,y,z-3.31*dir,12,3.52,.24);
      this.solid(x,y+3.32,z,12.4,.63,7.73);
      for(const s of [-1,1]){
        this.solid(x+5.84*s,y,z,.27,3.55,6.77);
        put('planter',s*5.4,0,4.2);
        put('pole',s*8.86,0,6.46);
        put('bench',s*7.86,0,-2.4);
        put(water?'box':'hedge',s*8,0,3);
        put(water?'box':traditional?'pine':'canopy',s*8,0,-5.1,.92+this.random()*.38);
        if(!water)put('canopy',s*10.18,0,3,.72+this.random()*.55);
        for(let i=0;i<3;i++)put(traditional?'lantern':'pendant',s*(1.35+i*1.73),3.3,2.77);
        for(let i=0;i<2;i++){
          const dx=s*(1.48+i*2.87);
          this.table(x+dx,y,z-.48*dir,kind,flip);
          if(kind==='fruit'||water){
            put('box',dx,0,-2.37);
            put('melon',dx,.52,-2.37);
          }else put(i?'bookcase':'planter',dx,0,-2.71);
        }
      }
      put('cart',-3.95,0,5.89);
      for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
        put(kind==='tea'?'cup':kind==='office'?'book':'melon',-3.95+i*.35,.75,5.89+j*.31,.86);
      put('bin',5.92,0,6.18);
      put(water?'box':traditional?'bench':'bicycle',3.46,0,6.34);
    }
    street(x,y,z,length,old){
      for(let j=-length;j<=length;j+=9){
        if(Math.abs(j)<15)continue;
        for(const side of [-1,1]){
          const px=x+side*17,pz=z+j;
          if(blocks(this.world,px,y+.2,pz)||this.contact(px,y,pz,.9,2))continue;
          this.add(old?'pine':'canopy',px,y,pz,1+this.random()*.52);
          this.add(j%2?'pole':'bench',px+side*1.4,y,pz+3.6);
          this.add('hedge',px+side*1.8,y,pz-2);
        }
      }
    }
    place(){
      const w=this.world,m=w.meta;
      const old=['beijing','forbidden','changan'].includes(m.id);
      const school=['uestc','zh1z'].includes(m.id);
      const marine=m.id==='japan'||m.id==='taiwan';
      const earth=m.id==='earth';
      const city=!earth && !!m.terrain;
      if(MW.dress){
        m.doors=(Array.isArray(m.doors)?m.doors:[]).filter(q=>q&&!q.interior);
        m.destinations=(Array.isArray(m.destinations)?m.destinations:[]).filter(q=>q&&!q.building);
      }
      for(const room of (Array.isArray(m.interiors)?m.interiors.slice(0,128):[])){
        if(!Array.isArray(room)||room.length!==7||!room.slice(1).every(Number.isFinite))continue;
        const [,x,y,z,width,depth,levels]=room;
        if(Math.abs(x)>21000000||Math.abs(z)>21000000||Math.abs(y)>20000||
          width>75||depth>75||levels>24||width<6||depth<6||levels<1||this.count>16000)continue;
        this.interior(room);
      }
      if(w.terrain?.map){
        MW.Layouts.furnish(this);return;
      }
      if(city){
        this.street(0,3,175,old);
        for(const sign of [-1,1])for(let i=-181;i<=183;i+=11){
          if(Math.abs(i)<18)continue;
          const x=i,z=sign*17;
          if(blocks(w,x,3.2,z))continue;
          this.add('canopy',x,3,z,.9+this.random()*.52);
          this.add('pole',x+4,3,z);
        }
      }
      if(earth) {
        for(const site of (Array.isArray(m.expeditions)?m.expeditions.slice(0,8):[])){
          if(!site||![site.x,site.z].every(Number.isFinite))continue;
          for(const s of [-1,1])for(let i=-2;i<=2;i++)for(const row of [1,2]){
            const x=site.x+i*28,z=site.z+s*(75+row*29),y=w.terrainGroundAt(x,z);
            this.stall(x,y,z,i===0?'fruit':row===1?'office':'study',false,s>0,false);
          }
        }
        return;
      }

      // Neighbourhoods follow the perimeter, leaving long vistas and open water between them.
      const extent=city?10:8,spacing=city?41:26, keep=city?245:marine?129:83;
      const docks=new Set();
      for(let ix=-extent;ix<=extent;ix++)for(let iz=-extent;iz<=extent;iz++){
        const x=ix*spacing,z=iz*spacing;
        if(Math.max(Math.abs(x),Math.abs(z))<keep || Math.abs(ix)<1 || Math.abs(iz)<1)continue;
        if(city && x< -275 && x> -392 && Math.abs(z)<354)continue;
        if(city && Math.abs(x)>320 && Math.abs(z)>320)continue;
        if(city && m.interiors?.some?.(plan=>Array.isArray(plan)&&Math.abs(x-plan[1])<plan[4]/2+14 &&
          Math.abs(z-plan[3])<plan[5]/2+15))continue;
        if(city && (w.topBlock(x,z)||w.topBlock(x+8,z+8)||w.topBlock(x-8,z-8)))continue;
        if(marine && !((Math.abs(ix)>=5 && Math.abs(iz)>=2)||(Math.abs(iz)>=5 && Math.abs(ix)>=2)))continue;
        const y=marine?m.waterLevel+1.13:city?w.terrainGroundAt(x,z):w.fallbackY-.04;
        const choice=this.random();
        if(city && choice<.42){
          const h=(m.id==='tokyo'?32:m.id==='washington'?9:16)*(1+this.random()*2.92);
          const width=15+this.random()*10;
          this.add('building',x,y,z,width,h,16);
          this.solid(x,y,z,width,h,16);
          for(let i=-1;i<2;i++){
            this.add('canopy',x+i*8,y,z+12,1.35);
            this.add('bench',x+4+i*8,y,z+13);
          }
        }else if(!marine && choice>.89){
          for(let i=0;i<14;i++){
            const tx=x+(this.random()-.5)*21,tz=z+(this.random()-.5)*21;
            this.add(i%3?'canopy':'pine',tx,city?w.terrainGroundAt(tx,tz):y,tz,.76+this.random()*1.1);
          }
        }else{
          const kind=marine?(choice<.32?'tea':'fruit'):(ix+iz)%3===0?'fruit':old?'tea':school?'study':'office';
          this.stall(x,y,z,kind,old,iz>0,marine);
          if(marine){
            // Connect adjoining moorings along the waterfront and beside the shop walls.
            if(docks.has((ix-1)+','+iz)){
              this.add('walkway',x-13,y,z,5,1,2.7);
              this.solid(x-13,y-.25,z,5,.25,2.7);
            }
            if(docks.has(ix+','+(iz-1))){
              this.add('walkway',x-7,y,z-13,2.4,1,9);
              this.solid(x-7,y-.25,z-13,2.4,.25,9);
            }
            docks.add(ix+','+iz);
          }
        }
      }

      // Street life around the original playable district, on empty ground only.
      for(let i=0;i<(city?620:240);i++){
        const extent=city?211:61, x=Math.round((this.random()*2-1)*extent), z=Math.round((this.random()*2-1)*extent);
        if(Math.abs(x)<(city?19:10)||Math.abs(z)<(city?19:9)||this.contact(x,0,z,1.8,20))continue;
        if(city&&z>84&&x>10&&x<62)continue;
        const y=w.surfaceAt(x,z);
        if(y!==(city?3:marine?m.waterLevel+2:1)||w.isWater(x,y-1,z))continue;
        if((Array.isArray(m.doors)?m.doors:[]).some(d=>Math.abs(x-d.x)<5&&Math.abs(z-d.z)<5))continue;
        if((Array.isArray(m.vehicles)?m.vehicles:[]).some(d=>Math.abs(x-d.x)<5&&Math.abs(z-d.z)<5))continue;
        if((Array.isArray(m.stairways)?m.stairways:[]).some(d=>Math.abs(x-d.x)<6&&Math.abs(z-d.z)<6))continue;
        if(school&&z>17&&x<0)continue;
        if(old&&Math.abs(x)<27)continue;
        const list=old?['planter','bench','pole','hedge']:['bicycle','planter','bench','bin','hedge'];
        this.add(list[i%list.length],x,y,z);
      }
    }

    batch(){
      for(const [name,items] of this.parts){
        const b=new (MW.Sculpt||MW.Batch)();
        MW.propModels[name](b);
        const proto=b.build(this.material);
        const material=name==='building'?this.facade():this.material;
        const mesh=new T.InstancedMesh(proto.geometry,material,items.length);
        mesh.name='district:'+name;
        mesh.count=0;mesh.frustumCulled=false;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        mesh.receiveShadow=true;
        mesh.castShadow=['canopy','pine','arcade','shop','building'].includes(name);
        this.group.add(mesh);
        items.mesh=mesh;
        // Reuse the visible instance transforms to keep soft contact shadows on the floor.
        if(name==='studentDesk'||name==='lectern'){
          const desk=name==='studentDesk';
          const plane=new T.PlaneGeometry(desk?1.88:2.77,desk?2.02:1.66);
          plane.rotateX(-Math.PI/2);
          plane.translate(0,desk?.006:.025,desk?.24:0);
          const shade=new T.ShaderMaterial({
            transparent:true,depthWrite:false,
            vertexShader:`varying vec2 v;
              void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
            fragmentShader:`varying vec2 v;
              void main(){float d=length(v*v);
                gl_FragColor=vec4(.12,.067,.035,.36*(1.-smoothstep(.06,1.,d)));}`
          });
          const shadow=new T.InstancedMesh(plane,shade,1);
          shadow.instanceMatrix=mesh.instanceMatrix;
          shadow.count=0;shadow.frustumCulled=false;
          this.group.add(shadow);items.shadow=shadow;
        }
      }
      const light=this.parts.get('panelLight')?.mesh;
      if(light){
        light.material=this.material.clone();
        light.material.emissive.setHex(0xffecbc);
        light.material.emissiveIntensity=.72;
      }
      this.matrix=new T.Matrix4();
    }
    facade(){
      const mat=this.material.clone();
      mat.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 facadePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n facadePos=(instanceMatrix*vec4(position,1.)).xyz;');
        shader.fragmentShader='varying vec3 facadePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 q=vec2((facadePos.x+facadePos.z)/3.3,facadePos.y/4.);
          vec2 d=abs(fract(q)-.5);
          vec2 pane=1.-smoothstep(vec2(.36,.24),vec2(.45,.33),d);
          vec3 N=normalize(cross(dFdx(facadePos),dFdy(facadePos)));
          float glass=pane.x*pane.y*(1.-abs(N.y))*(1.-smoothstep(240.,630.,vFogDepth));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.056,.141,.212),glass);
        `);
      };
      return mat;
    }
    update(camera,low,view){
      const anchor=this.group.position;
      if(!this.forward)this.forward=new T.Vector3();
      const forward=view?.getWorldDirection(this.forward);
      if(this.last && this.last.distanceToSquared(camera)<4 && this.low===low &&
         (forward ? this.look?.dot(forward)>.997 && this.aspect===view.aspect && this.fov===view.fov : !this.look))return;
      // Conservative cone around the frustum, with space for a slight camera turn.
      let limit=0;
      if(forward){
        this.aspect=view.aspect;this.fov=view.fov;
        limit=1/Math.sqrt(1+Math.tan(view.fov*Math.PI/360)**2*(1+view.aspect**2))-.14;
        (this.look ||= new T.Vector3()).copy(forward);
      } else this.look=null;
      this.low=low;
      if(!this.last)this.last=new T.Vector3();
      this.last.copy(camera);
      // Chunk-relative positions preserve sub-metre props near the ends of the atlas.
      anchor.set(Math.floor(camera.x/64)*64,0,Math.floor(camera.z/64)*64);
      let total=0;
      for(const [name,items] of this.parts){
        const r=range[name]*(low?.72:1),mesh=items.mesh;
        let n=0;
        for(const item of items){
          if(Math.abs(item.x-camera.x)>r || Math.abs(item.z-camera.z)>r)continue;
          if(MW.indoorProps?.has(name)&&Math.abs(item.y-camera.y)>6)continue;
          const dx=item.x-camera.x,dz=item.z-camera.z;
          if(dx*dx+dz*dz>r*r || Math.abs(item.y-camera.y)>r+item.sy)continue;
          if(forward){
            const tower=name==='building';
            const dy=item.y-camera.y+(tower?item.sy*.5:1);
            const pad=tower?Math.max(item.sy,item.s)*.87:r>160?17:5;
            if(dx*forward.x+dy*forward.y+dz*forward.z+pad < limit*Math.sqrt(dx*dx+dy*dy+dz*dz))continue;
          }
          const dir=item.rotate?-1:1;
          this.matrix.makeScale(item.s*dir,item.sy,item.sz*dir);
          this.matrix.setPosition(item.x-anchor.x,item.y,item.z-anchor.z);
          mesh.setMatrixAt(n++,this.matrix);
        }
        mesh.count=n;mesh.visible=n>0;total+=n;
        if(items.shadow){items.shadow.count=n;items.shadow.visible=n>0;}
        if(n){
          mesh.instanceMatrix.updateRange.count=n*16;
          mesh.instanceMatrix.needsUpdate=true;
        }
      }
      this.visible=total;
    }
    dispose(){
      for(const list of this.parts.values()){
        if(list.shadow){
          list.shadow.dispose();list.shadow.geometry.dispose();list.shadow.material.dispose();
        }
        const mesh=list.mesh;
        mesh.dispose();mesh.geometry.dispose();
        if(mesh.material!==this.material)mesh.material.dispose();
      }
      this.material.dispose();
      this.group.removeFromParent();
      this.parts.clear();this.grid.clear();
    }
  }
  MW.District=District;
})();
