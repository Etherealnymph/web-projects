/* Flight dynamics and courses. Metres, seconds, Y up, heading zero points north. */
(function () {
  'use strict';
  const MW = window.MW;
  const { clamp, lerp } = MW;
  const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
  const heading = (a, b) => Math.atan2(b.x - a.x, a.z - b.z);
  const point = ([x,y,z]) => ({x,y,z});

  // Starting position, then the centres of the gates in race order.
  const courses = [
    { name:'灯塔海湾', level:'入门', radius:26, gold:52, silver:65, path:[
      [0,62,610],[0,62,488],[0,62,363],[-38,47,218],[-70,33,70],
      [-34,26,-75],[55,42,-188],[196,55,-217],[325,50,-162],
      [397,38,-40],[409,23,119],[372,33,283],[287,55,420],[150,68,535]
    ]},
    { name:'松岬回旋', level:'进阶', radius:21, gold:62, silver:79, path:[
      [-616,55,462],[-616,55,320],[-600,32,183],[-540,22,50],[-440,42,-50],
      [-331,72,-113],[-256,103,-249],[-270,86,-399],[-375,43,-495],
      [-505,27,-510],[-664,46,-459],[-752,76,-328],[-757,54,-170],
      [-712,32,-18],[-697,65,139],[-727,113,300],[-790,145,426]
    ]},
    { name:'云峰之巅', level:'大师', radius:17, gold:75, silver:94, path:[
      [670,95,580],[670,95,427],[649,61,273],[592,29,107],[526,52,-36],
      [523,97,-195],[600,140,-340],[620,111,-499],[542,71,-652],
      [404,37,-723],[230,20,-710],[91,45,-633],[1,88,-493],
      [-6,119,-329],[60,148,-181],[161,126,-40],[226,89,103],
      [214,64,260],[144,42,385],[25,32,481],[-134,59,519]
    ]}
  ];
  for (const c of courses) {
    const [spawn,...gates] = c.path.map(point);
    c.spawn = spawn;
    c.gates = gates.map((p,i) => {
      const from = gates[i-1] || spawn, to = gates[i+1] || p;
      const yaw = heading(from,to);
      return { ...p, yaw, nx:Math.sin(yaw), nz:-Math.cos(yaw) };
    });
  }

  const sights = [
    ['白帆灯塔',91,97,375], ['翡翠湾',-216,79,232], ['双峰岭',-480,170,-312],
    ['落日沙洲',-686,48,552], ['云上村',310,108,-467], ['北境雪峰',-175,196,-706],
    ['风车岬',654,83,58], ['月牙港',431,68,582]
  ].map(([name,x,y,z])=>({name,x,y,z}));

  class Flight {
    constructor(index, free, ground, found = []) {
      this.index = index;
      this.course = courses[index];
      this.free = free;
      this.ground = ground;
      this.found = new Set(sights.filter(p => found.includes(p.name)).map(p=>p.name));
      this.next = this.perfect = this.combo = this.longest = this.resets = 0;
      this.time = this.cooldown = this.burst = this.accumulator = 0;
      this.charge = 75;
      this.finished = false;
      this.events = [];
      this.reset(true);
    }

    reset(initial = false) {
      const {spawn,gates} = this.course;
      const origin = this.next ? gates[this.next-1] : spawn;
      this.x = origin.x; this.y = origin.y; this.z = origin.z;
      this.yaw = heading(origin,gates[this.next] || spawn);
      this.pitch = this.bank = 0;
      this.speed = 30;
      this.cooldown = 0.8;
      this.boosting = false;
      if (!initial) {
        this.combo = this.burst = 0;
        this.resets++;
        if (!this.free) this.time += 3;
        this.events.push({type:'reset'});
      }
    }

    get target() {
      if (!this.free) return this.course.gates[this.next];
      let best = Infinity, nearest;
      for (const p of sights) {
        if (this.found.has(p.name)) continue;
        const dist = this.distance(p);
        if (dist < best) { nearest = p; best = dist; }
      }
      return nearest;
    }
    distance(p) { return Math.hypot(p.x-this.x,p.y-this.y,p.z-this.z); }

    // Fixed steps keep turn radius, boost consumption and gate tests independent of refresh rate.
    advance(dt,input) {
      const step = 1/120;
      this.accumulator += clamp(dt,0,0.25);
      while (this.accumulator + 1e-10 >= step && !this.finished) {
        this.step(step,input);
        this.accumulator -= step;
      }
    }

    step(dt, input) {
      this.time += dt;
      this.cooldown = Math.max(0,this.cooldown-dt);
      this.burst = Math.max(0,this.burst-dt);
      const gate = !this.free && this.target;
      let turn = input.turn, climb = input.climb;
      if (gate) {
        // Magnetic approach assists only when lined up and the corresponding stick is released.
        const delta = angle(heading(this,gate)-this.yaw);
        const dist = Math.hypot(gate.x-this.x,gate.z-this.z);
        const assist = this.index === 0 ? 1 : 0.55;
        if (dist < 115 && dist > 10 && Math.abs(delta) < 0.34*assist) {
          if (!turn) turn = clamp(delta*1.85,-0.45,0.45);
          if (!climb) climb = clamp((gate.y-this.y)/(dist*0.56),-0.55,0.55)*assist;
        }
      }
      this.bank = lerp(this.bank,turn*1.02,1-Math.exp(-5.6*dt));
      this.pitch = lerp(this.pitch,climb*0.65,1-Math.exp(-4.8*dt));
      this.yaw = angle(this.yaw + dt*Math.sin(this.bank)*1.28*(42/(18+this.speed)*1.25));
      const low = this.y < 13;
      this.boosting = input.boost && this.charge > (this.boosting ? 0 : 7);
      this.charge = clamp(this.charge + dt*(this.boosting ? -24 : low ? 12 : 3.5),0,100);
      const cruise = (input.brake ? 18 : 32) + (this.boosting ? 20 : 0) + 6*this.burst;
      this.speed = clamp(this.speed + ((cruise-this.speed)*1.4 - 15*Math.sin(this.pitch))*dt,15,65);
      const travel = this.speed*dt, forward = Math.cos(this.pitch)*travel;
      const dx = Math.sin(this.yaw)*forward, dz = -Math.cos(this.yaw)*forward;
      this.x += dx; this.z += dz;
      this.y = clamp(this.y+Math.sin(this.pitch)*travel,2.2,330);
      if (this.y === 2.2) this.pitch = Math.max(this.pitch,0);
      if (Math.max(Math.abs(this.x),Math.abs(this.z)) > 1060 ||
          (this.cooldown <= 0 && this.ground(this.x,this.z) > this.y-1.85)) {
        this.reset();
        return;
      }
      if (this.free) {
        for (const p of sights) {
          if (this.found.has(p.name) || this.distance(p) > 37) continue;
          this.found.add(p.name);
          this.charge = 100;
          this.events.push({type:'sight',name:p.name});
        }
        return;
      }

      // Swept plane crossing also permits a legal approach from behind after a missed gate.
      const offset = (this.x-gate.x)*gate.nx+(this.z-gate.z)*gate.nz;
      const before = offset-dx*gate.nx-dz*gate.nz;
      if ((before < 0) === (offset < 0)) return;
      const r = Math.hypot((this.x-gate.x)*gate.nz-(this.z-gate.z)*gate.nx,this.y-gate.y);
      if (r > this.course.radius) {
        if (r < 100) this.events.push({type:'miss'});
        return;
      }
      const perfect = r < this.course.radius*0.42;
      if (perfect) this.perfect++;
      this.combo = perfect ? this.combo+1 : 0;
      this.longest = Math.max(this.longest,this.combo);
      this.burst = perfect ? 1.3 : 0.55;
      this.charge = Math.min(100,this.charge+(perfect ? 27 : 14));
      this.events.push({type:'gate',perfect});
      if (++this.next === this.course.gates.length) this.finished = true;
    }
  }
  MW.Flight = Flight;
  MW.courses = courses;
  MW.sights = sights;
})();
