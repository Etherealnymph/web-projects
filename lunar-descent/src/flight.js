// Deterministic flight core. SI units, no DOM, renderer or wall clock.
(function(root) {
  'use strict';
  const G = 1.62, DRY = 2840, FMAX = 12900, EXHAUST = 2960;
  const DT = 1/120, LEG = 3.35, BASE = 2.55, YAW = -0.48;
  const MAX_SLOPE = Math.tan(32 * Math.PI/180);
  const LIMITS = {vertical: 2, horizontal: 1.35, tilt: 9};
  const sites = [
    {id:'01', name:'静海基地', en:'TRANQUILITY', difficulty:'标准', seed:317, relief:0.84,
      radius:8, sun:0.34, fuel:94, x:-62,z:268,h:82,vx:4.4,vz:-17.8,vy:-4.95,
      info:'从静海上空接近开阔着陆区，练习减速与对准。',
      craters:[[-137,-49,67,20], [121,74,36,8], [-105,117,27,6.5], [48,-184,68,14], [-34,54,10,2.1], [74,156,21,5.7]]},
    {id:'02', name:'雨海峡谷', en:'IMBRIUM', difficulty:'进阶', seed:855, relief:1.32,
      radius:5, sun:0.245, fuel:72, x:102,z:316,h:103,vx:-7.8,vz:-17.2,vy:-5.9,
      info:'侧向速度更高，推进剂更少。抑制横漂，降在峡谷间的小目标区。',
      craters:[[95,10,70,18], [-72,86,50,14], [-111,-60,79,13], [24,138,32,7], [244,211,76,20]]},
    {id:'03', name:'南极环形山', en:'SHACKLETON', difficulty:'挑战', seed:1308, relief:1.82,
      radius:3.5, sun:0.194, fuel:82, x:-102,z:305,h:115,vx:8.6,vz:-21.3,vy:-6.3,
      fault:12, info:'第 12 秒侧推器会卡滞，产生持续 2.4 秒的横向扰动。留出修正空间。',
      craters:[[-83,15,57,15], [72,52,51,10], [19,-119,99,22], [-165,156,75,15], [38,154,28,7]]},
    {id:'04', name:'危海救援', en:'CRISIUM', difficulty:'特情', seed:2061, relief:1.06,
      radius:6, sun:0.278, fuel:86, x:62,z:268,h:82,vx:-4.4,vz:-17.8,vy:-4.95,
      fault:22, blackout:2, info:'第 22 秒主发动机停推 2 秒，同时侧推卡滞。可提前干预，或在硬着陆后搜索补救方案。',
      craters:[[158,48,77,23],[-62,-30,43,11],[-94,156,48,8],[41,178,25,4],[6,-166,63,18]]}
  ];
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const feet = Array.from({length:4},(_,i) => {
    const a = YAW + i*Math.PI/2;
    return [LEG*Math.sin(a), LEG*Math.cos(a)];
  });
  function altitude(s, terrain) { return s.y - BASE - terrain.height(s.x,s.z); }
  function distance(s) { return Math.hypot(s.x,s.z); }
  function horizontal(s) { return Math.hypot(s.vx,s.vz); }
  function tilt(s) { return Math.atan(Math.hypot(s.tx,s.tz))*180/Math.PI; }
  function hover(s) { return (DRY+s.fuel)*G*Math.hypot(1,s.tx,s.tz)/FMAX; }
  function phase(s) {
    if (s.end) return '触地';
    if (s.outage) return '主机停推';
    if (s.tick < s.burnUntil) return '抬升避险';
    if (s.fault > 0) return '侧推异常';
    if (s.fuel <= 0) return '燃料耗尽';
    if (s.y - BASE < 6 && distance(s) < 8) return '垂直着陆';
    if (s.y - BASE < 24) return '末段接近';
    return '动力减速';
  }
  // Remaining time comes from a constant-deceleration height envelope.
  // Lateral command is the initial acceleration of a cubic rendezvous with zero exit speed.
  // The envelope and target polynomial are recomputed at every step after any disturbance.
  function guidance(s, terrain) {
    const h = Math.max(0, s.y - BASE);
    const speed = horizontal(s), r = distance(s);
    const terminal = 0.5, brake = 0.131;
    const descent = Math.sqrt(terminal*terminal + 2*brake*h);
    const t = clamp(2*h/(descent+terminal)-2.4, 2.65, 52);
    const rescue = s.tick < s.burnUntil;
    const ax = rescue ? -1.18*s.vx-0.13*s.x : -6*s.x/(t*t)-4*s.vx/t;
    const az = rescue ? -1.18*s.vz-0.13*s.z : -6*s.z/(t*t)-4*s.vz/t;
    // Reserve height while cancelling drift, and look ahead along the ground track.
    const floor = Math.max(0, 0.095*(r-2) + 0.078*speed*speed);
    const ground = Math.max(terrain.height(s.x,s.z),terrain.height(s.x+s.vx*2,s.z+s.vz*2));
    const clearance = Math.max(floor, ground + (r > 16 ? 4 : 0));
    const refDown = Math.max(-4, Math.min(descent, terminal + 0.61*(h-clearance)));
    const feed = brake * clamp(h/1.9,0,1);
    const accel = FMAX/(DRY+s.fuel);
    const ay = rescue ? clamp(G + (2.4-s.vy)*1.72, 0.6, accel*0.96)
                      : clamp(G + feed + (-refDown - s.vy)*1.14, 0.49, accel);
    const slope = Math.min(MAX_SLOPE, Math.sqrt(Math.max(0, (FMAX/((DRY+s.fuel)*ay))**2-1)));
    const k = Math.min(1/ay,slope/Math.max(1e-8,Math.hypot(ax,az)));
    const tx = ax*k, tz = az*k;
    return {tx,tz, power:clamp((DRY+s.fuel)*ay*Math.hypot(1,tx,tz)/FMAX,0,1)};
  }
  function start(site, terrain) {
    const s = {
      tick:0, t:0, x:site.x, y:site.h+BASE, z:site.z, vx:site.vx,vy:site.vy,vz:site.vz,
      tx:0, tz:0, power:0, lever:0, fuel:site.fuel, auto:true, fault:0, faultSide:1, events:0,
      manualTicks:0, burnUntil:0, outage:false, end:null
    };
    Object.assign(s,guidance(s,terrain));
    s.lever = s.power;
    return s;
  }
  function control(s, auto) {
    s.auto = auto;
    s.burnUntil = 0;
    s.lever = s.power;
  }
  function disturb(s) {
    if (s.end || s.fault || s.fuel <= 0) return false;
    s.fault = 288;
    s.faultSide = (s.events % 2) ? -1 : 1;
    s.events++;
    return true;
  }
  function manual(s, input) {
    const x = input.x || 0, z = input.z || 0;
    const stop = input.hold;
    const dx = stop ? -s.vx*0.28 : x, dz = stop ? -s.vz*0.28 : z;
    const scale = MAX_SLOPE / Math.max(1,Math.hypot(dx,dz));
    const tx = scale*dx, tz = scale*dz;
    if (input.lever != null) s.lever = clamp(input.lever,0,1);
    s.lever = clamp(s.lever+(input.thrust||0)*DT*0.49,0,1);
    if (stop) s.lever = clamp((G-s.vy*1.4)*Math.hypot(1,tx,tz)*(DRY+s.fuel)/FMAX,0,1);
    return {tx,tz,power:s.lever};
  }
  // Rotate all four feet by the shortest rotation from the up vector to the thrust axis.
  function footGap(s,terrain) {
    const c = 1 / Math.hypot(s.tx,1,s.tz), a = c*s.tx, b = c*s.tz;
    let min = Infinity;
    for (const [x,z] of feet) {
      const dot = a*x + b*z;
      const offset = BASE + dot / (1+c);
      const ground = terrain.height(s.x+x-a*offset, s.z+z-b*offset);
      min = Math.min(min, s.y - BASE*c - dot - ground);
    }
    return min;
  }
  function result(s,site) {
    const speed = Math.abs(s.vy), drift = horizontal(s), lean = tilt(s), error = distance(s);
    const issues = [];
    if (speed > LIMITS.vertical) issues.push('垂直速度过高');
    if (drift > LIMITS.horizontal) issues.push('水平速度过高');
    if (lean > LIMITS.tilt) issues.push('倾角过大');
    const impact = issues.length > 0;
    if (error > site.radius) issues.push('偏离着陆区');
    const status = impact ? 'crash' : issues.length ? 'miss' : 'success';
    return {status,issues,speed,drift,lean,error};
  }
  function step(s, site, terrain, input = {}) {
    if (s.end) return;
    if (site.fault && s.tick === site.fault * 120) disturb(s);
    const cmd = s.auto ? guidance(s,terrain) : manual(s,input);
    if (s.auto) s.lever = cmd.power; else s.manualTicks++;
    // Rate-limited attitude stabilizer and a first-order throttle servo.
    const dx = cmd.tx-s.tx, dz = cmd.tz-s.tz;
    const turn = Math.min(5.9*DT, 0.93*DT/Math.max(1e-9, Math.hypot(dx,dz)));
    s.tx += turn*dx; s.tz += turn*dz;
    s.outage = !!site.blackout && s.tick>=site.fault*120 && s.tick<(site.fault+site.blackout)*120;
    if(s.outage)s.power=0;
    else s.power += (cmd.power-s.power)*DT*7.6;
    const side = s.fault ? 3550 : 0;
    const fuelFrac = Math.min(1,s.fuel*EXHAUST/Math.max(1e-12,(s.power*FMAX+side)*DT));
    const force = s.power*FMAX*fuelFrac;
    const burn = (force + side*fuelFrac)*DT/EXHAUST;
    const mass = DRY+s.fuel-burn*0.5;
    const up = force/(mass*Math.hypot(1,s.tx,s.tz));
    const ax = up*s.tx + s.faultSide*side*fuelFrac/mass;
    const ay = up-G, az = up*s.tz;
    s.fuel = Math.max(0,s.fuel-burn);
    if (s.fuel<1e-10) { s.power=0; s.fuel=0; s.fault=0; }
    if (s.fault>0) s.fault--;
    s.x += (s.vx+0.5*ax*DT)*DT; s.vx += ax*DT;
    s.y += (s.vy+0.5*ay*DT)*DT; s.vy += ay*DT;
    s.z += (s.vz+0.5*az*DT)*DT; s.vz += az*DT;
    s.t = ++s.tick / 120;
    if (altitude(s,terrain)<9) {
      const gap = footGap(s,terrain);
      if (gap <= 0) {
        s.y -= gap;
        s.end = result(s,site);
      }
    }
    if (!s.end && (s.t >= 210 || distance(s) > 1800 || s.y>1400)) {
      s.end = {...result(s,site),status:'lost',issues:['超出模拟范围']};
    }
  }
  function simulate(s, site, terrain, steps = 7200, input = {}) {
    const clone = {...s};
    const path = [clone.x,clone.z];
    for (let i=0; i<steps && !clone.end; i++) {
      step(clone, site, terrain, input);
      if (i%60===59 || clone.end) path.push(clone.x,clone.z);
    }
    return {state:clone,path};
  }
  const api = {G,DRY,FMAX,EXHAUST,DT,LEG,BASE,YAW,LIMITS,sites,clamp,altitude,distance,horizontal,tilt,hover,
    phase,guidance,start,control,disturb,footGap,result,step,simulate};
  if (typeof module !== 'undefined') module.exports = api;
  else root.Flight = api;
})(globalThis);

