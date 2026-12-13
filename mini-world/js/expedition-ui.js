/* Atlas raster cost is fixed, regardless of the geographic extent of a world. */
(function () {
  'use strict';
  const MW=window.MW, UI=MW.UI.prototype, baseInit=UI.init;
  UI.init=function () {
    baseInit.call(this);
    for(const input of document.querySelectorAll('[id^="set-volume-"]')) input.addEventListener('input',()=>{
      document.getElementById(input.id.replace('set-volume-','volume-value-')).textContent=input.value+'%';
    });
    for(const button of document.querySelectorAll('[data-operation]')) button.addEventListener('click',()=>this.g.advanced?.command(button.dataset.operation));
  };
  UI.renderDestinations=function () {
    this.mapPan={x:0,y:0}; this.mapZoom=1; this.mapRaster=null;
    const host=this.$('atlas-destinations'); if(!host)return; host.replaceChildren();
    const map=this.$('world-map-canvas'), earth=this.g.world?.meta.id==='earth';
    if(map){
      map.classList.toggle('global-map',earth);
      map.width=earth?1080:900; map.height=earth?720:900;
    }
    for(const destination of this.g.world?.meta.destinations || []) {
      const b=document.createElement('button'); b.className='btn ghost'; b.textContent=(this.g.journal?.visited.has(this.g.world.meta.discoveries?.find(p=>p.name===destination.name)?.id)?'✓ ':'')+destination.name; b.title=destination.description||'前往此地区';
      b.addEventListener('click',()=>this.g.travelTo(destination)); host.appendChild(b);
    }
    const note=document.createElement('small'); note.textContent=this.g.world?.meta.discoveries?.length ? `探索手册 ${this.g.journal?.visited.size||0}/${this.g.world.meta.discoveries?.length||0} · ${this.g.world.meta.layoutId?'到访地标记录探索进度':'步行到访或走进店内获得奖励'} · 点击地点快速旅行` : '点击“定位我”查看周边'; host.appendChild(note);
  };
  UI.requestMapDraw=function () {
    if(this.mapFrame)return;
    this.mapFrame=requestAnimationFrame(()=>{this.mapFrame=null;this.drawWorldMap();});
  };
  UI.zoomMapAt=function (nextZoom, anchorX, anchorY) {
    const canvas=this.$('world-map-canvas');if(!canvas)return;
    const oldZoom=this.mapZoom||1,limit=this.g.world?.meta.terrain?32768:12;
    nextZoom=MW.clamp(nextZoom,0.6,limit);
    const ratio=nextZoom/oldZoom,pan=this.mapPan||{x:0,y:0};
    const x=(anchorX==null?canvas.width/2:anchorX)-canvas.width/2;
    const y=(anchorY==null?canvas.height/2:anchorY)-canvas.height/2;
    // Keep the exact world coordinate under the pointer (or view centre).
    // This matters at continental coordinates, where an unchanged pan would
    // otherwise send a centred player thousands of kilometres off screen.
    this.mapPan={x:x-(x-pan.x)*ratio,y:y-(y-pan.y)*ratio};
    this.mapZoom=nextZoom;this.requestMapDraw();
  };
  UI.bindMapEvents=function () {
    const canvas=this.$('world-map-canvas'); if(!canvas)return;
    if(this.boundMapCanvas===canvas)return;
    this.boundMapCanvas=canvas;
    const maxZoom=()=>this.g.world?.meta.terrain ? 32768 : 12;
    let dragging=false,lx=0,ly=0;
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();
      const rect=canvas.getBoundingClientRect();
      const unit=e.deltaMode===1?16:e.deltaMode===2?rect.height:1;
      this.zoomMapAt((this.mapZoom||1)*Math.exp(-e.deltaY*unit*0.0012),
        (e.clientX-rect.left)*canvas.width/Math.max(1,rect.width),
        (e.clientY-rect.top)*canvas.height/Math.max(1,rect.height));
    },{passive:false});
    canvas.addEventListener('pointerdown',e=>{dragging=true;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener('pointermove',e=>{
      if(!dragging)return;
      const rect=canvas.getBoundingClientRect();
      this.mapPan=this.mapPan||{x:0,y:0};
      this.mapPan.x+=(e.clientX-lx)*canvas.width/Math.max(1,rect.width);
      this.mapPan.y+=(e.clientY-ly)*canvas.height/Math.max(1,rect.height);
      lx=e.clientX;ly=e.clientY;this.requestMapDraw();
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{dragging=false;});
    this.$('map-zoom-in')?.addEventListener('click',()=>this.zoomMapAt((this.mapZoom||1)*1.5));
    this.$('map-zoom-out')?.addEventListener('click',()=>this.zoomMapAt((this.mapZoom||1)/1.5));
    this.$('map-reset')?.addEventListener('click',()=>{this.mapZoom=1;this.mapPan={x:0,y:0};this.requestMapDraw();});
    this.$('map-center')?.addEventListener('click',()=>{
      const g=this.g;if(!g.world||!g.player)return;
      const bounds=g.world.meta.mapBounds||g.world.meta.travelBounds||g.world.meta.bounds||74;
      this.mapZoom=MW.clamp(bounds/(g.world.meta.terrain?600:90),1,maxZoom());
      const scale=(canvas.width-42)/(2*bounds+2)*this.mapZoom;
      this.mapPan={x:-g.player.pos.x*scale,y:-g.player.pos.z*scale};this.requestMapDraw();
    });
  };
  UI.drawWorldMap=function () {
    const g=this.g,canvas=this.$('world-map-canvas');if(!g.world||!g.player||!canvas)return;
    const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,w=g.world;
    const bounds=w.meta.mapBounds||w.meta.travelBounds||w.meta.bounds||74;
    this.mapZoom=this.mapZoom||1;this.mapPan=this.mapPan||{x:0,y:0};
    const scale=(W-42)/(2*bounds+2)*this.mapZoom,cx=W/2+this.mapPan.x,cy=H/2+this.mapPan.y;
    const key=[w.meta.id,w.blockCount,w.revision||0,scale,cx,cy].join(':');
    if(!this.mapRaster||this.mapRaster.world!==w||this.mapRaster.key!==key) {
      const raster=document.createElement('canvas');raster.width=raster.height=192;
      const rc=raster.getContext('2d'),img=rc.createImageData(192,192);
      for(let iz=0;iz<192;iz++)for(let ix=0;ix<192;ix++) {
        const x=((ix+0.5)*W/192-cx)/scale,z=((iz+0.5)*H/192-cy)/scale;
        const outside=w.meta.terrain&&(Math.abs(x)>(w.meta.travelBounds||w.meta.bounds)||Math.abs(z)>(w.meta.travelBoundsZ||w.meta.travelBounds||w.meta.bounds));
        const top=outside?null:(w.mapSampleAt?w.mapSampleAt(x,z):w.topBlock(x,z));
        const c=outside?0x081925:(top?.c??(w.meta.waterLevel!=null?0x214d66:w.meta.fallbackColor??0x648f62)),i=(iz*192+ix)*4;
        img.data[i]=(c>>16)&255;img.data[i+1]=(c>>8)&255;img.data[i+2]=c&255;img.data[i+3]=255;
      }
      rc.putImageData(img,0,0);
      const map=w.terrain?.map;
      if(map){
        const layer=document.createElement('canvas');
        layer.width=W;layer.height=H;
        const c=layer.getContext('2d');
        c.drawImage(raster,0,0,W,H);
        map.chart(c,scale,cx,cy,W,H);
        this.mapRaster={world:w,key,canvas:layer};
      }else this.mapRaster={world:w,key,canvas:raster};
    }
    ctx.clearRect(0,0,W,H);ctx.imageSmoothingEnabled=true;ctx.drawImage(this.mapRaster.canvas,0,0,W,H);
    // Blue Marble is a global equirectangular mosaic. Switch to local cartography
    // before the satellite imagery would be enlarged beyond its native scale.
    const satellite = w.meta.id==='earth' && this.mapZoom<3;
    if(satellite && !this.blueMarble) {
      this.blueMarble=new Image();
      this.blueMarble.onload=()=>{ if (this.g.panelOpen==='map') this.requestMapDraw(); };
      this.blueMarble.src='assets/blue-marble-2048.png';
    }
    if(satellite && this.blueMarble.naturalWidth) {
      const r=Math.PI*MW.Geography.radius*scale;
      ctx.drawImage(this.blueMarble,cx-r,cy-r/2,2*r,r);
      ctx.fillStyle='#091f34';ctx.fillRect(14,H-46,335,31);
      ctx.fillStyle='#b7d5e7';ctx.font='13px sans-serif';
      ctx.fillText('Blue Marble  ·  Reto Stöckli / NASA GSFC',25,H-26);
    }
    if(w.terrain?.map){
      const m=w.terrain.map;
      ctx.fillStyle='#102332';ctx.fillRect(14,H-48,Math.min(W-28,660),34);
      ctx.fillStyle='#e3e8d2';ctx.font='14px sans-serif';
      ctx.fillText(m.country?'Natural Earth · Mapzen 高程 · 地貌与城镇已缩尺':
        m.id==='changan'?'唐代城市格局示意 · 1∶5 · 坊内建筑为推演':
        '© OpenStreetMap 贡献者 · OpenFreeMap / © OpenMapTiles'+(m.city?' · Mapzen 高程':'')+' · 游戏化重建',25,H-26);
    }else if(w.meta.terrain?.elevation==='mapzen-128'){
      ctx.fillStyle='#091f34';ctx.fillRect(14,H-46,354,31);
      ctx.fillStyle='#b7d5e7';ctx.font='13px sans-serif';
      ctx.fillText('区域高程  ·  Mapzen / USGS / NOAA    128 m 采样',25,H-26);
    }
    const point=(x,z)=>[cx+x*scale,cy+z*scale];
    const dot=(x,z,color,r)=>{const [sx,sy]=point(x,z);ctx.fillStyle=color;ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill();};
    for(const zone of g.zones){const [x,z]=point(zone.def.x,zone.def.z),r=Math.max(5,zone.def.r*scale);ctx.strokeStyle=zone.captured?'#67d391':'#ffd193';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.stroke();}
    for(const v of g.vehicles)if(!v.dead)dot(v.pos.x,v.pos.z,'#ffe2a1',3);
    for(const s of g.ships)if(!s.dead)dot(s.pos.x,s.pos.z,'#ff695d',4);
    for(const u of g.advanced?.units||[])if(!u.dead)dot(u.pos.x,u.pos.z,u.team==='enemy'?'#ff695d':'#67e1da',3);
    const labels=[];
    for(const destination of w.meta.destinations||[]) {
      const [x,y]=point(...(destination.anchor||[destination.x,destination.z]));if(x<10||x>W-10||y<15||y>H-10)continue;
      if(satellite&&!destination.id)continue;
      const label=satellite?String(destination.name).replace('附近',''):destination.name;
      dot(destination.anchor?.[0]??destination.x,destination.anchor?.[1]??destination.z,destination.market?'#ffe069':'#f3e6bf',4);
      ctx.font='bold 16px sans-serif';
      const width=ctx.measureText(label).width;
      const left=x+width+12>W?x-width-7:x+7;
      const top=[y-9,y+22,y-31].find(t=>t>17&&t<H-6&&!labels.some(l=>Math.abs(l.top-t)<21&&l.left<left+width+4&&l.right>left-4));
      if(top==null)continue;
      labels.push({left,top,right:left+width});
      ctx.lineWidth=4;ctx.strokeStyle='#10242e';ctx.strokeText(label,left,top);ctx.fillStyle='#fff4da';ctx.fillText(label,left,top);
    }
    const [px,pz]=point(g.player.pos.x,g.player.pos.z);
    ctx.save();ctx.translate(px,pz);ctx.rotate(-g.player.yaw);ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,7);ctx.lineTo(0,4);ctx.lineTo(-6,7);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#103344';ctx.lineWidth=2;ctx.stroke();ctx.restore();
    ctx.fillStyle='rgba(8,22,31,.82)';ctx.fillRect(14,14,Math.min(450,W-28),61);ctx.fillStyle='#e6f3f2';ctx.font='bold 16px sans-serif';ctx.fillText(w.meta.name||'世界',26,38);
    ctx.font='12px monospace';ctx.fillStyle='#b6cfd0';const span=W/scale;
    const geo=w.meta.geography,ratio=geo?.scale||1;
    const ll=geo?.origin?MW.Geography.toLatLon(g.player.pos.x*ratio,g.player.pos.z*ratio,geo.origin):null;
    const pos=ll?ll.lat.toFixed(4)+'°, '+ll.lon.toFixed(4)+'°':Math.round(g.player.pos.x)+', '+Math.round(g.player.pos.z)+' m';
    const dist=span*ratio;
    ctx.fillText(pos+' · 视野 '+(dist>999?(dist/1000).toFixed(1)+' km':Math.round(dist)+' m')+' · 北 ↑',26,60);
  };
})();
