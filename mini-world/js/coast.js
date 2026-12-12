/* One height field for the coast, flight contacts, and the depth/occlusion atlas. */
(function () {
  'use strict';
  const MW = window.MW;
  const { clamp, lerp, smoothstep } = MW;
  const span = 2304, half = span/2, size = 576, step = span/size;
  const islands = [
    [124,340,92,103,66],[-213,223,120,183,93],[-324,291,101,108,139],
    [207,27,142,145,86],[123,107,79,115,66],[276,-45,68,80,97],
    [-298,-22,92,113,85],[-186,-166,94,124,167],[-58,-285,107,90,74],
    [253,-428,176,158,112],[359,-492,151,162,145],[671,32,77,111,59],
    [437,584,135,130,56],[-242,655,206,167,118],[-445,560,119,153,143],
    [-520,-298,142,127,147],[-640,547,103,98,48],[-464,192,71,112,72],
    [-173,-729,188,155,188],[-432,-753,170,114,121],[-789,-622,155,225,209],
    [-959,-285,153,192,192],[-900,243,146,294,145],[825,410,113,196,183],
    [844,-159,203,223,220],[786,-480,136,119,141],[189,810,187,149,128],
    [427,884,180,167,118],[517,-855,199,87,93],[116,-941,164,178,177],
    [-21,815,104,103,107],[506,236,38,49,47],[60,-457,54,47,44],
    [391,-297,38,51,53],[-672,-202,45,40,49],[-105,442,39,37,42]
  ];
  const towers = [[106,374,29],[450,580,23],[-668,546,22],[297,-451,31]];

  class Coast {
    constructor() {
      const noise = MW.makeNoise2D(775);
      const data = this.data = new Float32Array(size*size).fill(-42);
      this.noise = noise;
      const routes = MW.courses.flatMap(c=>c.path.slice(1).map((p,i)=>[c.path[i],p,c.radius]));
      for (const [cx,cz,rx,rz,peak] of islands) {
        const x0 = Math.max(1,Math.floor((cx-1.6*rx+half)/step));
        const x1 = Math.min(size-2,(cx+1.6*rx+half)/step);
        const z0 = Math.max(1,Math.floor((cz-1.6*rz+half)/step));
        const z1 = Math.min(size-2,(cz+1.6*rz+half)/step);
        for (let j=z0;j<=z1;j++) for (let i=x0;i<=x1;i++) {
          const x = i*step-half, z = j*step-half;
          const d = Math.hypot((x-cx)/rx,(z-cz)/rz);
          if (d > 1.54) continue;
          const n = MW.fbm(noise,x/63,z/63,5,0.56);
          const shore = 1-d+(n-0.5)*0.62;
          const falloff = smoothstep(clamp(shore*1.3,0,1));
          const rocks = noise(x/15,z/19);
          const h = shore < 0 ? shore*90 :
            peak*(falloff*(0.72+0.5*n)+shore*(1-falloff)*0.45)
              + (rocks-0.5)*Math.min(1,shore*5)*13;
          if (h > data[j*size+i]) data[j*size+i] = h;
        }
      }
      for (let j=1;j<size-1;j++) for (let i=1;i<size-1;i++) {
        const idx = j*size+i;
        if (data[idx] < -36) continue;
        const x=i*step-half,z=j*step-half;
        let h = data[idx];
        for (const [[ax,ay,az],[bx,by,bz],radius] of routes) {
          const u=bx-ax, v=bz-az;
          const t=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v),0,1);
          const d2=(x-ax-t*u)**2 + (z-az-t*v)**2;
          if (d2<10000) {
            // Cut navigable passes along the centreline and leave room to bank.
            const ceiling=lerp(ay,by,t)-radius-12;
            h=lerp(Math.min(h,ceiling),h,smoothstep(clamp((Math.sqrt(d2)-radius-5)/65,0,1)));
          }
        }
        for (const p of MW.sights) {
          const d2=(p.x-x)**2+(p.z-z)**2;
          if (d2<3600) h=Math.min(h,p.y-34+d2*0.02);
        }
        for (const [tx,tz] of towers) {
          const dist=Math.hypot(tx-x,tz-z);
          if (dist<32) h=lerp(29,h,smoothstep(clamp((dist-10)/22,0,1)));
        }
        data[idx]=h;
      }
      this.towers = towers;
      this.scenery = new Map();
    }

    height(x,z) {
      const fx=(x+half)/step, fz=(z+half)/step;
      const i=Math.floor(fx), j=Math.floor(fz), k=j*size+i;
      if (i<0 || i>=size-1 || j<0 || j>=size-1) return -42;
      const u=fx-i, v=fz-j, d=this.data;
      // Triangle diagonal runs from upper right to lower left in each tile.
      return u+v<=1 ? d[k]+(d[k+1]-d[k])*u+(d[k+size]-d[k])*v :
        d[k+size+1]+(d[k+size]-d[k+size+1])*(1-u)+(d[k+1]-d[k+size+1])*(1-v);
    }

    addObstacle(x,z,h,r) {
      for (let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++)
        for (let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++){
          const key=j*512+i;
          if (!this.scenery.has(key)) this.scenery.set(key,[]);
          this.scenery.get(key).push({x,z,h,r});
        }
    }

    obstacle(x,z) {
      let h=this.height(x,z);
      const bin=this.scenery.get(Math.floor(z/16)*512+Math.floor(x/16));
      if(bin) for(const p of bin)if((p.x-x)**2+(p.z-z)**2<p.r*p.r)h=Math.max(p.h,h);
      for (const [tx,tz,rise] of towers) {
        if ((tx-x)**2+(tz-z)**2<42) h=Math.max(h,29+rise);
      }
      return h;
    }
  }

  MW.Coast = Coast;
  MW.coastGrid = {size,half,span,step};
})();
