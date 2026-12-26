// Two point batches cover all drifting smoke, rocket tails and incandescent debris.
window.FieldEffects = (scene, screen, night) => {
  const T = THREE,
    { add, clamp } = Kit
  function batch(additive, max) {
    const geometry = new T.BufferGeometry()
    const attribute = (name, n) => {
      const a = new T.BufferAttribute(new Float32Array(max * n), n)
      a.setUsage(T.DynamicDrawUsage)
      geometry.setAttribute(name, a)
      return a
    }
    const pos = attribute('position', 3),
      data = attribute('particle', 4)
    const uniforms = { sy: { value: 700 }, fire: { value: additive ? 1 : 0 } }
    const material = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: additive ? T.AdditiveBlending : T.NormalBlending,
      vertexShader: `uniform float sy;attribute vec4 particle;varying vec3 style;
   void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(particle.x*sy*projectionMatrix[1][1]/max(1.,-2.*v.z),1.,350.);
    style=vec3(particle.y*min(1.,-v.z*.24),particle.z,particle.w);
   }`,
      fragmentShader: `uniform float fire;varying vec3 style;
   float hash(vec2 q){vec3 p=fract(q.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   float noise(vec2 q){
    vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
   }
   void main(){
    vec2 q=gl_PointCoord*2.-1.;float r=length(q);
    if(r>1.)discard;
    float a=style.x;
    vec3 color;
    if(fire>.5){
     color=mix(vec3(1.,.28,.034),vec3(1.,.93,.58),clamp(style.y-.54*r,0.,1.));
     a*=pow(1.-r,2.3)*2.1;
    }else{
     vec2 uv=q*2.16+style.z;
     float n=.55*noise(uv)+.29*noise(uv*3.)+.16*noise(uv*6.);
     a*=(1.-smoothstep(.2,.91,r+.69*(.5-n)))*min(1.,(1.-r)*5.);
     color=mix(vec3(.05,.061,.074),vec3(.66,.585,.46),clamp(style.y+.42*n-.145*q.y,0.,1.));
    }
    gl_FragColor=vec4(color,clamp(a,0.,1.));
    #include <encodings_fragment>
   }`,
    })
    const mesh = add(scene, new T.Points(geometry, material))
    mesh.frustumCulled = false
    mesh.renderOrder = additive ? 6 : 5
    let n = 0
    return {
      push(x, y, z, size, opacity, tint, seed = 0) {
        if (n >= max || opacity <= 0.02) return
        pos.setXYZ(n, x, y, z)
        data.setXYZW(n, size, opacity, tint, seed)
        n++
      },
      flush() {
        pos.needsUpdate = true
        data.needsUpdate = true
        uniforms.sy.value = screen.renderer.domElement.height
        geometry.setDrawRange(0, n)
        mesh.visible = !!n
        n = 0
      },
    }
  }
  const smoke = batch(false, 850),
    flash = batch(true, 1700)
  const light = add(scene, new T.PointLight(0xff822e, 0, 38, 2))
  let strongest = 0
  function explode(e, t) {
    const radius = e.r,
      impact = t * 1.35
    const x = e.x,
      y = e.y,
      z = e.z
    const rubble = e.type === 'debris',
      quality = prefs.state.quality !== 'low'
    if (!rubble) {
      const flare = Math.max(0, 1 - impact * 2.75)
      flash.push(x, y + 0.2 * radius, z, radius * (1.81 + t * 7), flare * 0.95, 0.89)
      if (flare > strongest && !prefs.calm) {
        strongest = flare
        light.position.set(x, y + 3, z)
      }
    }
    for (let i = 0; i < (quality ? 12 : 5); i++) {
      const a = 2.39996 * i + e.z * 0.3,
        size = 0.25 + ((i * 7) % 11) / 17
      const radial = radius * (0.076 + size * t * 1.11)
      const px = x + Math.cos(a) * radial,
        py = y + radius * (t * size + 0.005 * i),
        pz = z + Math.sin(a) * radial
      smoke.push(
        px + t * t * 2,
        py,
        pz,
        radius * (0.45 + 0.91 * t),
        (0.97 - 0.43 * t) * (1 - t * t),
        rubble ? 0.23 : night ? -0.09 : -0.05,
        i * 0.738 + t * 0.34,
      )
      if (!rubble) flash.push(px, py, pz, radius * (0.65 + t * 0.45), 1 - t * 1.88, 0.91 - t * 2)
      if (quality && !prefs.calm) {
        const speed = (1 + size * 2) * radius,
          dist = speed * impact * 0.75
        flash.push(
          x + Math.cos(a) * dist,
          y + impact * speed * (1.31 - size) - 12 * impact * impact,
          z + Math.sin(a) * dist,
          0.43 + size * 0.8,
          1 - t,
          1 - t * 0.7,
        )
      }
    }
  }
  function trail(x, y, z, t, dx = 66, dy = 89, dz = 42, age = Infinity) {
    const n = prefs.state.quality === 'low' ? 4 : 12
    flash.push(x, y, z, Number.isFinite(age) ? 3.8 : 6.8, 1, 0.94)
    for (let i = 0; i < n; i++) {
      const dt = i * 0.015
      if (dt > age) break
      smoke.push(
        x + dx * dt,
        y + dy * dt,
        z + dz * dt,
        1.1 + 0.27 * i,
        0.7 * (1 - i / n),
        0.43,
        t + i * 0.33,
      )
      if (i < 4) flash.push(x + dx * dt, y + dy * dt, z + dz * dt, 3.4 - i * 0.36, 1 - i * 0.23, 0.88)
    }
  }
  return {
    explode,
    trail,
    flush() {
      light.intensity = strongest * (night ? 6.8 : 3.5)
      strongest = 0
      smoke.flush()
      flash.flush()
    },
  }
}
