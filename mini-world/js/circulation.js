/* Precision circulation: metre-scale voxels remain editable; 20 cm stair treads,
 * open landings and lift safety barriers use the same boxes for drawing/physics. */
(function () {
  'use strict';
  const MW = window.MW;
  const overlap = (b, x, y, z, r, h) =>
    x + r > b.x0 + 0.001 &&
    x - r < b.x1 - 0.001 &&
    z + r > b.z0 + 0.001 &&
    z - r < b.z1 - 0.001 &&
    y < b.y1 - 0.001 &&
    y + h > b.y0 + 0.001;
  const box = (x, y, z, w, h, d, c, solid = true) => ({
    x0: x - w / 2,
    x1: x + w / 2,
    y0: y,
    y1: y + h,
    z0: z - d / 2,
    z1: z + d / 2,
    c,
    solid,
  });
  function merged(boxes, origin = { x: 0, y: 0, z: 0 }) {
    const positions = [];
    const colors = [];
    const color = new THREE.Color();
    for (const bounds of boxes) {
      const minX = bounds.x0 - origin.x;
      const maxX = bounds.x1 - origin.x;
      const minZ = bounds.z0 - origin.z;
      const maxZ = bounds.z1 - origin.z;
      const bottomY = bounds.y0 - origin.y;
      const topY = bounds.y1 - origin.y;
      const vertices = [
        [minX, bottomY, minZ],
        [maxX, bottomY, minZ],
        [maxX, bottomY, maxZ],
        [minX, bottomY, maxZ],
        [minX, topY, minZ],
        [maxX, topY, minZ],
        [maxX, topY, maxZ],
        [minX, topY, maxZ],
      ];
      if(bounds.tilt)for(const v of vertices)v[1]+=(v[0]-(minX+maxX)/2)*bounds.tilt;
      if (bounds.slope) for(const v of vertices) v[1]+=(v[2]-(minZ+maxZ)/2)*bounds.slope;
      color.setHex(bounds.c);
      const faces = [
        [0, 4, 5, 1],
        [1, 5, 6, 2],
        [2, 6, 7, 3],
        [3, 7, 4, 0],
        [4, 7, 6, 5],
        [0, 1, 2, 3],
      ];
      for (const face of faces) {
        for (const vertexIndex of [0, 1, 2, 0, 2, 3]) {
          positions.push(...vertices[face[vertexIndex]]);
          colors.push(color.r, color.g, color.b);
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
    mesh.position.set(origin.x, origin.y, origin.z);
    return mesh;
  }
  function stairBoxes(spec) {
    if (
      !spec ||
      ![spec.x, spec.y, spec.z, spec.levels].every(Number.isFinite) ||
      Math.abs(spec.x) > 21000000 ||
      Math.abs(spec.z) > 21000000 ||
      Math.abs(spec.y) > 4096 ||
      !Number.isInteger(spec.levels) ||
      spec.levels < 1 ||
      spec.levels > 32
    )
      return [];
    const boxes = [],
      stone = 0xd6cec0,
      rail = 0x254958,
      light = 0x90ded2;
    const add = (x, y, z, w, h, d, c, solid = true) =>
      boxes.push(box(spec.x + x, spec.y + y, spec.z + z, w, h, d, c, solid));
    // Two 2.4 m wide flights, 10 treads each, 20 cm riser / 40 cm going.
    // All full-floor bridges are at the near end; half-landings at the far end.
    for (let f = 0; f <= spec.levels; f++) {
      const y = f * 4;
      if (!spec.inside) add(1.45, y - 0.18, -1, 8.3, 0.18, 2, stone);
      else {
        add(2.8,y-.012,-1,5.6,.021,2,0x9aadae);
        add(2.8,y+.016,-.22,5.6,.006,.065,0xeec785,false);
        if (f) {
          for (const x of [.04,5.8]) add(x,y,3,.12,1.22,6,rail);
          add(2.88,y,5.98,5.84,1.22,.1,rail);
        }
        if (f===spec.levels) add(1.46,y,.02,2.92,1.22,.12,rail);
      }
      add(f === 0 ? 1.45 : 3, y + 0.95, -1.95, f === 0 ? 2.7 : 5.6, 0.08, 0.08, rail);
      add(5.68, y, -1, 0.08, 1.05, 2, rail);
      for (const x of [0.15, 2.85, 5.65]) add(x, y, -1.93, 0.08, 1.05, 0.08, rail);
      if (f === spec.levels) continue;
      for (let i = 0; i < 10; i++) {
        const ya = y + (i + 1) * 0.2,
          yb = y + 2 + (i + 1) * 0.2;
        add(1.3, ya - 0.18, i * 0.4 + 0.2, 2.4, 0.18, 0.4, stone);
        add(4.3, yb - 0.18, 3.8 - i * 0.4, 2.4, 0.18, 0.4, stone);
        for (const [x, yy, zz] of [
          [0.08, ya, i * 0.4 + 0.2],
          [2.52, ya, i * 0.4 + 0.2],
          [3.08, yb, 3.8 - i * 0.4],
          [5.52, yb, 3.8 - i * 0.4],
        ]) {
          if (i === 0) {
            const up=x<2.8;
            for(const dh of [-.17,.48,1.12]){
              add(x,y+(up?1.1:3.1)+dh,2,.094,dh<0?.22:.075,4,dh>1?0xbb7846:rail,false);
              boxes[boxes.length-1].slope=up?.5:-.5;
            }
          }
          if (i%2===0||i===9) add(x,yy,zz,.065,1.17,.065,rail);
          const guard=box(spec.x+x,spec.y+yy-.16,spec.z+zz,.08,1.33,.4,rail);
          guard.invisible=true;
          boxes.push(guard);
        }
        add(1.3, ya + 0.003, i * 0.4 + 0.035, 2.2, 0.014, 0.045, light, false);
        add(4.3, yb + 0.003, 3.965 - i * 0.4, 2.2, 0.014, 0.045, light, false);
      }
      add(2.8, y + 1.82, 5, 5.6, 0.18, 2, stone);
      add(2.8, y + 2, 5.95, 5.6, 1.05, 0.08, rail);
      add(0.08, y + 2, 5, 0.08, 1.05, 2, rail);
      add(5.52, y + 2, 5, 0.08, 1.05, 2, rail);
    }
    if(spec.inside) return boxes;
    // Five shallow approach steps connect ground to the first floor deck.
    for (let i = 0; i < 5; i++) add(4.3, -1 + i * 0.2, -4.7 + i * 0.4, 2.4, 0.2, 0.4, stone);
    add(4.3, -0.18, -2.7, 2.4, 0.18, 1.4, stone);
    return boxes;
  }
  function entranceBoxes(spec){
    if(![spec.x,spec.y,spec.z].every(Number.isFinite))return [];
    const out=[], x=spec.x+.5,z=spec.z+1,y=spec.y;
    for(let i=0;i<5;i++){
      const rise=1-.2*i, center=z+.225+.45*i;
      out.push(box(x,y,center,5.6,rise,.45,0xbbc6c3));
      out.push(box(x,y+rise,center+.16,5.5,.009,.046,0xe8c581,false));
    }
    for(const side of [-1,1]){
      out.push(box(x+side*2.91,y,z+1.125,.21,1.37,2.25,0x375260));
      out.push(box(x+side*2.91,y+1.37,z+1.125,.23,.055,2.25,0xdfb574,false));
    }
    return out;
  }
  class PrecisionArchitecture {
    constructor(world, specs) {
      this.world = world;
      this.meshes = [];
      this.cells = new Map();
      this.disposed = false;
      let remainingBoxBudget = 32768;
      const doors = world.meta?.doors;
      const entries = Array.isArray(doors) ? doors.filter(s=>s?.modern&&!s.interior).slice(0,64) : [];
      for (const spec of [...entries,...(Array.isArray(specs) ? specs : []).slice(0, 64)]) {
        const boxes = spec?.modern ? entranceBoxes(spec) : stairBoxes(spec);
        if (!boxes.length) continue;
        if (boxes.length > remainingBoxBudget) break;
        remainingBoxBudget -= boxes.length;
        const mesh = merged(boxes.filter(b=>!b.invisible), { x: spec.x, y: spec.y, z: spec.z });
        mesh.name = spec.modern ? 'entrance' : 'switchback-stairs';
        world.group.add(mesh);
        this.meshes.push(mesh);
        for (const b of boxes)
          if (b.solid)
            for (let x = Math.floor(b.x0 / 8); x <= Math.floor(b.x1 / 8); x++)
              for (let z = Math.floor(b.z0 / 8); z <= Math.floor(b.z1 / 8); z++) {
                const k = x + ',' + z;
                if (!this.cells.has(k)) this.cells.set(k, []);
                this.cells.get(k).push(b);
              }
      }
    }
    nearby(x, z, r) {
      const result = new Set();
      for (let a = Math.floor((x - r) / 8); a <= Math.floor((x + r) / 8); a++)
        for (let b = Math.floor((z - r) / 8); b <= Math.floor((z + r) / 8); b++)
          for (const v of this.cells.get(a + ',' + b) || []) result.add(v);
      return result;
    }
    collidesBox(x, y, z, r, h) {
      for (const b of this.nearby(x, z, r)) if (overlap(b, x, y, z, r, h)) return true;
      return false;
    }
    supportAt(x, z, maxY, r = 0.25) {
      let top = -Infinity;
      for (const b of this.nearby(x, z, r))
        if (b.y1 <= maxY + 0.002 && x + r > b.x0 && x - r < b.x1 && z + r > b.z0 && z - r < b.z1)
          top = Math.max(top, b.y1);
      return top;
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (const m of this.meshes) {
        this.world.group.remove(m);
        m.geometry.dispose();
        m.material.dispose();
      }
      this.meshes = [];
      this.cells.clear();
    }
  }

  class CabinLift {
    constructor(game, spec) {
      if (
        !spec ||
        ![spec.x, spec.y, spec.z, spec.floors].every(Number.isFinite) ||
        Math.abs(spec.x) > 21000000 ||
        Math.abs(spec.z) > 21000000 ||
        Math.abs(spec.y) > 4096 ||
        !Number.isInteger(spec.floors) ||
        spec.floors < 2 ||
        spec.floors > 33
      )
        throw new Error('Invalid lift specification');
      this.game = game;
      this.spec = spec;
      this.floors = spec.floors;
      this.baseY = spec.y + 1;
      this.floor = 0;
      this.targetFloor = 0;
      this.state = 'open';
      this.doorOpen = true;
      this.doorAnim = 1;
      this.moving = false;
      this.disposed = false;
      this.passenger = null;
      this.pending = null;
      this.elapsed = 0;
      this.speed = 4;
      this.indoor=spec.version===3;
      this.transfer=null;
      this.pos = new THREE.Vector3(spec.x, this.baseY, spec.z);
      this.mesh = new THREE.Group();
      this.mesh.name = 'panoramic-lift';
      game.scene.add(this.mesh);
      const shaft = [];
      for (const x of [-1.85, 1.85])
        for (const z of [-1.85, 1.85])
          shaft.push(
            box(
              spec.x + x,
              this.baseY - 0.3,
              spec.z + z,
              0.12,
              (this.floors - 1) * 4 + 3.5,
              0.12,
              0x42616d,
            ),
          );
      for (let f = 0; f < this.floors; f++) {
        const y=this.floorY(f),z=spec.z+1.9;
        shaft.push(box(spec.x,y+2.59,z,3.88,.4,.26,0x284452),
          box(spec.x,y+2.67,z+.139,1.14,.22,.04,0x102631),
          box(spec.x,y,z-.07,3.78,.025,.35,0xd5a85b));
        for(const side of [-1,1]){
          const x=spec.x+side*1.712;
          shaft.push(box(x,y,z,.43,2.62,.23,0x335765),
            box(x-side*.14,y+.14,z+.13,.036,2.31,.04,0xefbe72));
          for(let j=0;j<2;j++){
            const arrow=box(spec.x+side*.347+(j?1:-1)*.057,y+2.771,z+.168,.154,.032,.018,0x96f7ce);
            arrow.tilt=(j?1:-1)*side*.72;
            shaft.push(arrow);
          }
        }
        shaft.push(
          box(spec.x+1.78,y+.94,z+.14,.196,.47,.04,0x132f39),
          box(spec.x+1.78,y+1.22,z+.17,.093,.093,.035,0xffdc87),
          box(spec.x+1.78,y+1.046,z+.17,.093,.093,.035,0xb7ecd8),
        );
      }
      this.shaft = merged(shaft, { x: spec.x, y: this.baseY, z: spec.z });
      this.mesh.add(this.shaft);
      this.glazing = merged(
        [
          box(spec.x, this.baseY, spec.z - 1.85, 3.7, (this.floors - 1) * 4 + 3, 0.06, 0x95cbd3),
          box(spec.x - 1.85, this.baseY, spec.z, 0.06, (this.floors - 1) * 4 + 3, 3.7, 0x95cbd3),
          box(spec.x + 1.85, this.baseY, spec.z, 0.06, (this.floors - 1) * 4 + 3, 3.7, 0x95cbd3),
        ],
        { x: spec.x, y: this.baseY, z: spec.z },
      );
      this.glazing.material.transparent = true;
      this.glazing.material.opacity = 0.2;
      this.glazing.material.depthWrite = false;
      this.mesh.add(this.glazing);
      const leaf=merged([
        box(0,0,0,1.51,2.61,.085,0x839da7),
        box(0,.132,.044,1.42,2.33,.015,0x9ab3b6),
        box(0,.964,.056,1.42,.066,.016,0xd9ac66),
        box(0,1.283,.055,.09,.462,.014,0x31505a)
      ]);
      this.gates = new THREE.InstancedMesh(leaf.geometry,leaf.material,this.floors*2);
      this.gates.frustumCulled=false;
      this.gates.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.gateMatrix=new THREE.Matrix4();
      this.gates.position.set(spec.x, this.baseY, spec.z);
      this.mesh.add(this.gates);
      const cabin = [
        box(0, -0.18, 0, 3.5, 0.18, 3.5, 0x485c66),
        box(0, 2.72, 0, 3.5, 0.12, 3.5, 0x516a76),
        box(0, 0.03, -1.68, 3.3, 0.7, 0.1, 0x5b8c9a),
        box(-1.68, 0.03, 0, 0.1, 0.7, 3.3, 0x5b8c9a),
        box(1.68, 0.03, 0, 0.1, 0.7, 3.3, 0x5b8c9a),
        box(0, 2.59, 0, 2.8, 0.05, 0.3, 0xf3e6bc),
      ];
      cabin.push(box(0,.003,0,3.33,.017,3.33,0xb3babb),
        box(0,.023,0,3.03,.009,3.03,0x516d78),
        box(0,1.04,-1.509,3.1,.063,.065,0xffc575));
      for(const side of [-1,1]){
        cabin.push(box(side*1.511,1.04,0,.066,.065,3.1,0xffc575),
          box(side*1.61,0,0,.08,2.7,3.32,0x3b636f),
          box(side*1.26,2.56,0,.121,.079,2.92,0xffecbe),
          box(side*1.58,.06,1.49,.154,2.59,.093,0x305361));
        for(let j=-2;j<=2;j++)cabin.push(box(side*1.562,.27,j*.585,.037,2.18,.56,0x78939b));
      }
      cabin.push(box(0,0,-1.624,3.23,2.71,.081,0x527380),
        box(0,1.29,-1.562,1.72,.94,.044,0xd9b77e),
        box(0,1.325,-1.532,1.65,.87,.034,0x244253));
      for(let k=-5;k<=5;k++){
        const h=.24+.19*Math.sin(k*1.56)+.15;
        cabin.push(box(k*.14,1.411,-1.506,.129,h,.022,k%2===0?0x6aa7a6:0x538385));
      }
      this.cabin = merged(cabin);
      this.mesh.add(this.cabin);
      this.leftDoor = merged([box(0,0,0,1.52,2.59,.072,0x9abfc5),box(0,1,-.04,1.52,.056,.022,0xf5cb82)]);
      this.rightDoor = merged([box(0,0,0,1.52,2.59,.072,0x9abfc5),box(0,1,-.04,1.52,.056,.022,0xf5cb82)]);
      this.mesh.add(this.leftDoor, this.rightDoor);
      this.syncMeshes();
    }
    floorY(f) {
      return this.baseY + f * 4;
    }
    floorLabel(f) {
      return (this.spec.version === 2||this.spec.rooftop) && f === this.floors - 1 ? '屋顶观景台' : f + 1 + 'F';
    }
    validFloor(f) {
      return Number.isInteger(f) && f >= 0 && f < this.floors;
    }
    landing(f) {
      return {
        x: this.spec.spawnX ?? this.spec.x,
        y: this.floorY(f),
        z: this.spec.spawnZ ?? this.spec.z + 3.3,
      };
    }
    floorNear(player) {
      if (!player) return -1;
      const f = Math.round((player.pos.y - this.baseY) / 4);
      if (!this.validFloor(f) || Math.abs(player.pos.y - this.floorY(f)) > 1.2) return -1;
      if(this.indoor){
        const dx=Math.abs(player.pos.x-this.spec.x),dz=player.pos.z-this.spec.z;
        if(dx>1.28 || dz>4.74 || dz< -1.41 || (dz<1.7 && (this.floor!==f||this.state!=='open')))return -1;
        return f;
      }
      const q = this.landing(f);
      return Math.hypot(player.pos.x - q.x, player.pos.z - q.z) < 3.8 ? f : -1;
    }
    interaction(player) {
      if (this.disposed) return null;
      if (player?.elevatorRide === this)
        return { distance: 0, floor: this.floor, label: this.moving ? (this.transfer ? (this.transfer.exit?'正在出梯':'正在进梯') : '电梯 · '+this.floorLabel(this.floor)+' → '+this.floorLabel(this.targetFloor)) : '电梯 · 选择楼层 / 安全离开' };
      const f = this.floorNear(player);
      return f < 0
        ? null
        : {
            distance: Math.hypot(
              player.pos.x - this.landing(f).x,
              player.pos.z - this.landing(f).z,
            ),
            floor: f,
            label: `${this.spec.name || '观景电梯'} · ${this.floorLabel(f)} · ${this.moving ? '运行中' : '呼叫 / 选层'}`,
          };
    }
    syncMeshes() {
      const { x, y, z } = this.pos;
      this.cabin.position.set(x, y, z);
      const gap=this.doorAnim*1.39,scale=1-gap/1.51;
      this.leftDoor.position.set(x-.755-gap/2,y,z+1.641);
      this.rightDoor.position.set(x+.755+gap/2,y,z+1.641);
      this.leftDoor.scale.x=this.rightDoor.scale.x=scale;
      if(this.lastGap===gap&&this.lastFloor===this.floor)return;
      this.lastGap=gap;this.lastFloor=this.floor;
      const m=this.gateMatrix;
      for(let f=0;f<this.floors;f++)for(let j=0;j<2;j++){
        const opening=f===this.floor?gap:0;
        m.makeScale(1-opening/1.51,1,1);
        m.setPosition((j===0?-1:1)*(.755+opening/2),f*4,1.813);
        this.gates.setMatrixAt(f*2+j,m);
      }
      this.gates.instanceMatrix.needsUpdate = true;
    }
    start(f) {
      if (!this.validFloor(f) || this.disposed || this.moving || this.state !== 'open') return false;
      if (f === this.floor) return true;
      this.targetFloor = f;
      this.fromY = this.pos.y;
      this.toY = this.floorY(f);
      this.duration = Math.max(1, (1.5 * Math.abs(this.toY - this.fromY)) / this.speed);
      this.elapsed = 0;
      this.state = 'closing';
      this.doorOpen = false;
      this.moving = true;
      return true;
    }
    callTo(f) {
      if (this.passenger || this.pending) return false;
      return this.start(f);
    }
    requestRide(f, player) {
      if (
        !this.validFloor(f) ||
        this.disposed ||
        !player ||
        this.game.inVehicle || this.transfer ||
        (player.elevatorRide && player.elevatorRide !== this)
      )
        return false;
      if (this.passenger === player && player.elevatorRide === this) {
        if (this.state !== 'open') return false;
        return f === this.floor ? this.exit() : this.start(f);
      }
      const origin = this.floorNear(player);
      if (origin < 0 || this.passenger || this.state !== 'open' || this.pending) return false;
      if (origin !== this.floor) {
        this.pending = { player: player, origin, destination: f };
        if (!this.start(origin)) {
          this.pending = null;
          return false;
        }
        return true;
      }
      if (f === origin) return true;
      this.passenger = player;
      player.elevatorRide = this;
      player.vel.set(0, 0, 0);
      if(this.indoor){
        const end=this.pos.clone();end.z+=.25;
        if(!this.pathClear(player,end)){this.release(player);return false;}
        this.beginTransfer(player,end,false,f);
        return true;
      }
      player.pos.copy(this.pos);
      player.pos.z += 0.25;
      return this.start(f);
    }
    pathClear(player,end){
      const steps=Math.ceil(player.pos.distanceTo(end)/.14);
      const p=player.pos.clone();
      for(let i=1;i<=steps;i++){
        p.lerpVectors(player.pos,end,i/steps);
        if(this.game.world.collidesBox(p.x,p.y+.026,p.z,player.radius,player.height)||
          this.game.doors?.some(d=>d.blocksAt(p.x,p.y+.026,p.z,player.radius,player.height)))return false;
      }
      return true;
    }
    beginTransfer(player,end,exit,f){
      const yaw=player.yaw||0;
      this.transfer={start:player.pos.clone(),end,exit,f,elapsed:0,yaw,
        turn:Math.atan2(Math.sin(Math.PI-yaw),Math.cos(Math.PI-yaw)),
        duration:Math.max(.3,player.pos.distanceTo(end)/4.7)};
      this.moving=true;this.targetFloor=f;
    }
    advanceTransfer(dt){
      const p=this.passenger,t=this.transfer;
      if(!p||p.elevatorRide!==this){this.transfer=null;this.moving=false;return;}
      const u=Math.min(1,(t.elapsed+=dt)/t.duration),k=u*u*(3-2*u);
      p.pos.lerpVectors(t.start,t.end,k);
      if(!t.exit)p.yaw=t.yaw+t.turn*k;
      p.vel.set(0,0,0);
      if(u<1)return;
      this.moving=false;this.transfer=null;
      if(t.exit)this.release(p);
      else this.start(t.f);
    }
    exit() {
      const player = this.passenger;
      if (!player || player.elevatorRide !== this || this.state !== 'open') return false;
      if(this.indoor){
        const q=this.landing(this.floor),end=new THREE.Vector3(q.x,q.y+.025,q.z);
        if(this.pathClear(player,end)){
          this.beginTransfer(player,end,true,this.floor);
          return true;
        }
        this.game.ui?.toast('出口被挡住，请选择其他楼层。','info');
        return false;
      }
      for (const dz of [0, 0.8, 1.5]) {
        const q = this.landing(this.floor);
        q.z += dz;
        if (
          this.game.world.collidesBox(q.x, q.y + 0.025, q.z, player.radius, player.height) ||
          this.game.doors?.some((d) =>
            d.blocksAt(q.x, q.y + 0.025, q.z, player.radius, player.height),
          )
        )
          continue;
        player.pos.set(q.x, q.y + 0.025, q.z);
        player.vel.set(0, 0, 0);
        player.elevatorRide = null;
        this.passenger = null;
        return true;
      }
      this.game.ui?.toast('出口被挡住，请选择其他楼层。', 'info');
      return false;
    }
    update(dt) {
      if (this.disposed || !Number.isFinite(dt) || dt < 0) return;
      const viewer=this.game.player?.pos;
      if(this.indoor&&viewer)this.mesh.visible=Math.abs(viewer.x-this.spec.x)<68&&Math.abs(viewer.z-this.spec.z)<68;
      if(this.transfer){this.advanceTransfer(dt);return;}
      if(this.state==='open')return;
      if(this.pending && (this.game.inVehicle || this.pending.player.elevatorRide ||
        this.floorNear(this.pending.player)!==this.pending.origin))this.pending=null;
      const player = this.passenger;
      if (player && player.elevatorRide !== this) this.passenger = null;
      this.elapsed += dt;
      if (this.state === 'closing') {
        this.doorAnim = Math.max(0, 1 - this.elapsed / 0.55);
        if (this.elapsed >= 0.55) {
          this.state = 'moving';
          this.elapsed = 0;
        }
      } else if (this.state === 'moving') {
        const t = Math.min(1, this.elapsed / this.duration);
        this.pos.y = this.fromY + (this.toY - this.fromY) * t * t * (3 - 2 * t);
        if (t >= 1) {
          this.floor = this.targetFloor;
          this.state = 'opening';
          this.elapsed = 0;
        }
      } else if (this.state === 'opening') {
        this.doorAnim = Math.min(1, this.elapsed / 0.55);
        if (this.elapsed >= 0.55) {
          this.state = 'open';
          this.doorOpen = true;
          this.moving = false;
          this.elapsed = 0;
          if(this.passenger||this.pending){
            MW.SFX?.tone?.(660,.32,'sine',.069);
            MW.SFX?.tone?.(988,.43,'sine',.073,null,0,.135);
          }
          if (this.passenger) this.exit();
          if (this.pending) {
            const request = this.pending;
            this.pending = null;
            if (this.floorNear(request.player) === request.origin)
              this.requestRide(request.destination, request.player);
          }
        }
      }
      if (!this.transfer && this.passenger?.elevatorRide === this) {
        this.passenger.pos.copy(this.pos);
        this.passenger.pos.z += 0.25;
        this.passenger.vel.set(0, 0, 0);
      }
      this.syncMeshes();
    }
    collidesBox(x, y, z, r, h) {
      if (
        this.disposed ||
        Math.abs(x - this.spec.x) > 2.3 + r ||
        Math.abs(z - this.spec.z) > 2.3 + r
      )
        return false;
      for (const b of [
        box(
          this.spec.x,
          this.baseY - 0.2,
          this.spec.z - 1.85,
          3.8,
          (this.floors - 1) * 4 + 3.2,
          0.12,
          0,
        ),
        box(
          this.spec.x - 1.85,
          this.baseY - 0.2,
          this.spec.z,
          0.12,
          (this.floors - 1) * 4 + 3.2,
          3.8,
          0,
        ),
        box(
          this.spec.x + 1.85,
          this.baseY - 0.2,
          this.spec.z,
          0.12,
          (this.floors - 1) * 4 + 3.2,
          3.8,
          0,
        ),
        box(this.pos.x, this.pos.y - 0.18, this.pos.z, 3.5, 0.18, 3.5, 0),
      ])
        if (overlap(b, x, y, z, r, h)) return true;
      const f = Math.round((y - this.baseY) / 4);
      if(this.indoor && this.validFloor(f)){
        const gap=f===this.floor?this.doorAnim*1.39:0;
        const dx=Math.abs(x-this.spec.x),dz=z-this.spec.z;
        if(dx+r>gap && dz+r>1.59 && dz-r<2.035 && dx-r<1.95 && y+h>this.floorY(f) && y<this.floorY(f)+2.8)return true;
        if(dx-r<1.76 && Math.abs(dz)-r<1.76 && y<this.pos.y+2.84 && y+h>this.pos.y+2.59)return true;
        return false;
      }
      if (this.validFloor(f) && !(f === this.floor && this.state === 'open'))
        return overlap(
          box(this.spec.x, this.floorY(f), this.spec.z + 1.8, 3.7, 2.8, 0.14, 0),
          x,
          y,
          z,
          r,
          h,
        );
      return false;
    }
    release(player) {
      if (this.pending?.player === player) this.pending = null;
      if (this.passenger === player) {
        if(this.transfer){this.transfer=null;this.moving=false;}
        this.passenger = null;
        if (player.elevatorRide === this) player.elevatorRide = null;
      }
    }
    openDoors() {
      return this.state === 'open';
    }
    closeDoors() {
      return false;
    }
    travelTo(f) {
      return this.requestRide(f, this.game.player);
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      if (this.passenger?.elevatorRide === this) {
        const player = this.passenger;
        player.elevatorRide = null;
        player.vel.set(0, 0, 0);
        if (player.spawnPoint) player.pos.copy(player.spawnPoint);
      }
      this.passenger = null;
      this.pending = null;
      this.transfer=null;
      this.gates.dispose?.();
      for (const m of [
        this.shaft,
        this.glazing,
        this.gates,
        this.cabin,
        this.leftDoor,
        this.rightDoor,
      ]) {
        m.geometry.dispose();
        m.material.dispose();
      }
      this.game.scene.remove(this.mesh);
    }
  }
  MW.Circulation = { stairBoxes, merged, box };
  MW.PrecisionArchitecture = PrecisionArchitecture;
  MW.CabinLift = CabinLift;
})();
