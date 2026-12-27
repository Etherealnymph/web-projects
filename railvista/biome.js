/* Procedural foliage and terrain shading, with local CC0 surface maps. */
window.Biome = (() => {
  const { T, shared, pose, lambert } = Forge
  const { tau, clamp, rng, mix, smooth } = Rail
  const grain = shared('erosion-map', () => {
    const pixels = new Uint8Array(256 * 256 * 4),
      gen = rng(33157)
    const values = new Float32Array(256 * 256)
    for (let i = 0; i < values.length; i++) values[i] = gen()
    function periodic(x, y, n) {
      const a = Math.floor(x),
        b = Math.floor(y),
        u = smooth(x - a),
        v = smooth(y - b)
      const at = (s, t) => values[(s & (n - 1)) + (t & (n - 1)) * 256]
      return mix(mix(at(a, b), at(a + 1, b), u), mix(at(a, b + 1), at(a + 1, b + 1), u), v)
    }
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const index = y * 256 + x
        let v = 0
        for (let n = 4, k = 0.524; n <= 256; n *= 2, k *= 0.48)
          v += k * periodic((x * n) / 256, (y * n) / 256, n)
        pixels[index * 4] = clamp(Math.round(131 + (v - 0.5) * 415), 0, 255)
        pixels[index * 4 + 1] = Math.round(255 * periodic(x * 0.125, y * 0.125, 32))
        pixels[index * 4 + 2] = Math.round(255 * values[index])
        pixels[index * 4 + 3] = 255
      }
    const map = new T.DataTexture(pixels, 256, 256)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.generateMipmaps = true
    map.minFilter = T.LinearMipMapLinearFilter
    map.magFilter = T.LinearFilter
    map.needsUpdate = true
    return map
  })
  // A sprig cutout has holes between leaves, including in the shadow pass.
  // The centre of a crown gets its density from intersecting branch clusters.
  function foliage() {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const g = c.getContext('2d'),
      r = rng(1708)
    const gray = (x) => {
      const a = clamp(Math.round(x), 26, 255)
      return 'rgb(' + a + ',' + a + ',' + a + ')'
    }
    function tip(x, y, d, size, light) {
      const length = size * (0.7 + r() * 0.65),
        w = length * (0.23 + r() * 0.32)
      const a = Math.cos(d),
        b = Math.sin(d)
      g.fillStyle = gray(light)
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(
        x + a * length * 0.25 + b * w,
        y + b * length * 0.25 - a * w,
        x + a * length,
        y + b * length,
      )
      g.quadraticCurveTo(x + a * length * 0.66 - b * w, y + b * length * 0.66 + a * w, x, y)
      g.fill()
    }
    function sprig(x, y, a, len, depth, hue) {
      const X = x + len * Math.cos(a),
        Y = y + len * Math.sin(a)
      g.strokeStyle = gray(57 + hue * 0.34)
      g.lineWidth = 0.86 + depth * 0.68
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(X, Y)
      g.stroke()
      if (depth) {
        for (let j = -1; j <= 1; j++) {
          const k = r() * 0.5 + 0.34
          sprig(
            x + (X - x) * k,
            y + (Y - y) * k,
            a + j * (0.53 + r() * 0.8) + (r() - 0.5) * 0.8,
            len * (0.51 + r() * 0.38),
            depth - 1,
            hue + (r() - 0.5) * 50,
          )
        }
      }
      if (depth < 2) {
        const light = clamp(hue + 0.32 * (228 - Y), 83, 230)
        for (let i = 0; i < 15; i++) {
          const u = r() ** 0.68
          const from = x + (X - x) * u + (r() - 0.5) * 9,
            base = y + (Y - y) * u + (r() - 0.5) * 8
          tip(
            from,
            base,
            a + (i % 2 ? 1 : -1) * (0.27 + 1.7 * r()),
            (5.7 + r() * 12) * (0.991 - 0.22 * depth),
            light + (r() - 0.42) * 112,
          )
        }
      }
    }
    for (let k = 0; k < 14; k++) {
      const angle = k * 2.4,
        rad = Math.sqrt(r())
      sprig(
        255 + Math.cos(angle) * 37 * rad,
        258 + Math.sin(angle) * 41 * rad,
        angle,
        64 + 43 * r(),
        3,
        131 + r() * 57,
      )
    }
    const texture = new T.CanvasTexture(c)
    texture.anisotropy = 4
    return texture
  }
  const leafMat = shared('leaves', () => {
    const m = new T.MeshLambertMaterial({
      map: foliage(),
      alphaTest: 0.276,
      side: T.DoubleSide,
      alphaToCoverage: true,
    })
    m.customProgramCacheKey = () => 'foliage.lit'
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <normal_fragment_begin>',
          `
           #include <normal_fragment_begin>
           normal*=faceDirection;
        `,
        )
        .replace(
          '#include <color_fragment>',
          `
          #include <color_fragment>
          if(length(vViewPosition)<2.) discard;
          float duff=diffuseColor.g;
          diffuseColor.rgb*=.39+1.02*vMapUv.y+duff*.88;
        `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
          outgoingLight+=diffuseColor.rgb*(.032+.26*duff);
          #include <opaque_fragment>
        `,
        )
    }
    return m
  })
  function canopy(n) {
    return shared('branchCross' + n, () => {
      const geo = new T.BufferGeometry()
      const pos = [],
        norm = [],
        uv = [],
        indices = []
      for (let i = 0; i < n; i++) {
        const t = (i * Math.PI) / n,
          x = Math.cos(t),
          z = Math.sin(t),
          a = i * 4,
          k = i % 2 === 0 ? 0.424 : -0.299
        for (const [u, v] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          pos.push(x * u - z * k * v, v, z * u + x * k * v)
          // Rounded normals on the four cards represent a leafy volume.
          norm.push(x * u * 0.77 - z * 0.42, 0.84 + v * 0.46, z * u * 0.77 + x * 0.42)
          uv.push((u + 1) / 2, (v + 1) / 2)
        }
        indices.push(a, a + 1, a + 2, a + 2, a + 3, a)
      }
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      geo.setAttribute('normal', new T.Float32BufferAttribute(norm, 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      geo.setIndex(indices)
      return geo
    })
  }
  function leaf(batch, c, x, y, z, w, h, d, a, n = 3) {
    batch.add(canopy(n), c, pose(x, y, z, w, h, d, 0, a), leafMat)
  }
  function mountainMaterial(id) {
    return shared('crags' + id, () => {
      const m = lambert({ flatShading: false })
      m.onBeforeCompile = (shader) => {
        shader.uniforms.quarry = { value: RailSurface.cliff }
        shader.uniforms.mineral = { value: grain }
        shader.vertexShader =
          'varying vec3 hillside,axisRock;varying float alt;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `
        #include <begin_vertex>
        vec4 face=vec4(position,1.);
        #ifdef USE_INSTANCING
        face=instanceMatrix*face;
        #endif
        hillside=(modelMatrix*face).xyz;
        axisRock=normalize((vec4(transformedNormal,0.)*viewMatrix).xyz);
        alt=position.y;`,
          )
        shader.fragmentShader =
          'varying vec3 hillside,axisRock;varying float alt;uniform sampler2D mineral, quarry;\n' +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            `
          #include <color_fragment>
          vec3 axis=abs(normalize(axisRock));
          vec3 power=axis*axis;
          power*=power;
          power/=max(.001,power.x+power.y+power.z);
          // Rock strata and spurs, with separate projections for cliff and crown.
          vec2 q=hillside.xz+hillside.y*vec2(.38,.14);
          vec3 wide=texture2D(mineral,q*.0087).rgb;
          vec3 fine=texture2D(mineral,q*.058).rgb;
          vec3 crack=texture2D(mineral,hillside.xz*vec2(.039,.045)+wide.rb*.067).rgb;
          vec3 shift=hillside+vec3(wide.r,crack.b,fine.g)*.78;
          vec3 strata=texture2D(quarry,shift.zy*vec2(.015,.0091)).rgb*power.x+
            texture2D(quarry,shift.xz*.0189).rgb*power.y+
            texture2D(quarry,shift.xy*vec2(.015,.0091)).rgb*power.z;
          float ledge=clamp((strata.r-.468)*2.81+.57,.07,1.26);
          float small=.56+.41*wide.g+.26*crack.g+.29*crack.b;
          float cover=axis.y*.61+wide.r*.48+.26*crack.r+.11*fine.r-.18*ledge;
          float rock=1.-smoothstep(.39,.695,cover+.166*smoothstep(.85,.97,alt));
          vec3 green=mix(vec3(.013,.041,.029),vec3(.077,.157,.052),clamp(fine.g*.74+wide.r*.41,0.,1.))*
             (.47+.87*fine.b+.29*crack.g);
          vec3 stone=vec3(.204,.217,.184)*(.25+.89*ledge+.39*wide.g);
          vec3 faceColor=mix(green,stone,rock);
          float luma=.59+.41*fine.r+.41*wide.g+.18*fine.b;
          ${
            id === 'mist'
              ? 'diffuseColor.rgb=mix(diffuseColor.rgb,faceColor,.957);'
              : id === 'desert'
                ? 'diffuseColor.rgb*=.81+.2*step(.43,fract(.16*q.y+wide.r*.44));'
                : id === 'alpine'
                  ? 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,.98),smoothstep(.52,.64,alt+.15*wide.r));'
                  : 'diffuseColor.rgb=mix(diffuseColor.rgb,faceColor,.47);'
          }
          diffuseColor.rgb*=luma*small*(.49+.92*strata.r+.14*strata.b);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.28,.256),.014+.084*(1.-smoothstep(.04,.38,alt)));
        `,
          )
      }
      m.customProgramCacheKey = () => id
      return m
    })
  }
  return { grain, leaf, mountainMaterial }
})()
