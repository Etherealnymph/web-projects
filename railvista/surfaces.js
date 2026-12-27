/* Terrain projection uses world metres, so tile boundaries and curves match.
   Body shading is evaluated in object space so the finish follows the train. */
window.RailSurface = (() => {
  const { T, shared, lambert } = Forge
  // The stock distance fog is uniform from valley floor to summit. Add
  // a denser layer below the treeline and ramp it up along long sightlines.
  const chunks = T.ShaderChunk
  for (const key of ['fog_pars_vertex', 'fog_pars_fragment'])
    chunks[key] += '\n#ifdef USE_FOG\nvarying vec3 ridgeFog;\n#endif\n'
  chunks.fog_vertex += `
    #ifdef USE_FOG
      ridgeFog=mvPosition.xyz*mat3(viewMatrix);
    #endif
  `
  chunks.fog_fragment = chunks.fog_fragment.replace(
    'gl_FragColor.rgb = mix(',
    `
    #ifdef FOG_EXP2
      float distAir=length(ridgeFog);
      float elev=clamp((ridgeFog.y+cameraPosition.y-4.)*.019,0.,1.);
      float depthAir=max(0.,distAir-14.)*fogDensity;
      float lowHaze=(1.-smoothstep(.0,1.,elev))*smoothstep(12.,270.,distAir);
      float horizonBoost=clamp(.51*(fogColor.r+fogColor.g),.24,1.);
      float farAir=1.-exp(-depthAir*depthAir*.76-depthAir*.28);
      float duskFilm=lowHaze*.25*horizonBoost;
      fogFactor=clamp(mix(fogFactor,farAir,.67)+duskFilm*(1.-farAir),0.,1.);
    #endif
    gl_FragColor.rgb = mix(`,
  )
  const tex = (name) =>
    shared('albedo.' + name, () => {
      // Avoid handing a multi-megabyte data URL through the image loader
      // on modern browsers. Both paths use exactly the bundled JPEG bytes,
      // including when running directly from disk.
      const source = OfflineMaps[name]
      let url = source
      if (
        typeof Uint8Array.fromBase64 === 'function' &&
        typeof URL.createObjectURL === 'function'
      ) {
        const bytes = Uint8Array.fromBase64(source.slice(source.indexOf(',') + 1))
        url = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }))
      }
      const release = () => {
        if (url !== source) URL.revokeObjectURL(url)
      }
      const image = new T.TextureLoader().load(url, release, undefined, release)
      image.wrapS = image.wrapT = T.RepeatWrapping
      image.anisotropy = 6
      return image
    })
  const moss = tex('grass_ground'),
    stone = tex('castle_brick_01')
  const cliff = tex('rock_face_03'),
    grit = tex('gravel_stones')
  const sun = { value: new T.Vector3(0.5, 0.4, 0.8) }
  const horizon = { value: new T.Color() },
    sky = { value: new T.Color() }
  const weather = { value: new T.Vector4(0, 0, 0, 0) }
  const lit = { sunAxis: sun, airTone: horizon, domeTone: sky, rainDusk: weather }
  const update = (u, wet, tunnel) => {
    sun.value.copy(u.sunDir.value)
    horizon.value.copy(u.horizon.value)
    sky.value.copy(u.zenith.value)
    weather.value.set(+wet, u.night.value, u.opacity.value, tunnel)
  }
  const attach = (mat, tag, addon, parameters = {}, final = '') => {
    const before = mat.onBeforeCompile
    mat.customProgramCacheKey = () => tag
    mat.onBeforeCompile = function (shader, renderer) {
      before.call(this, shader, renderer)
      Object.assign(shader.uniforms, lit, parameters)
      shader.vertexShader =
        'varying vec3 landscapeAt, localAt, normalAt;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
          #include <project_vertex>
          vec4 wv=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            wv=instanceMatrix*wv;
          #endif
          landscapeAt=(modelMatrix*wv).xyz;
          localAt=position;
          normalAt=normalize((vec4(transformedNormal,0.)*viewMatrix).xyz);
        `,
        )
      shader.fragmentShader =
        `
        varying vec3 landscapeAt, localAt, normalAt;
        uniform vec3 sunAxis, airTone, domeTone;
        uniform vec4 rainDusk;
        uniform sampler2D wallMap, rockMap, pebbleMap;
      ` +
        shader.fragmentShader
          .replace('#include <color_fragment>', '#include <color_fragment>\n' + addon)
          .replace('#include <opaque_fragment>', final + '\n#include <opaque_fragment>')
    }
    return mat
  }
  const masonry = shared('cut.stone', () =>
    attach(
      lambert(),
      'cut.stone.2',
      `
    vec3 at=landscapeAt;
    vec3 nw=normalize(normalAt);
    vec2 coords=vec2((abs(nw.x)>abs(nw.z)?at.z:at.x)*.142,
                     (abs(nw.y)>.76?at.x+at.z:at.y)*.184);
    vec3 blocks=texture2D(wallMap,coords).rgb;
    vec3 breaks=texture2D(rockMap,at.xz*.042+at.y*.029).rgb;
    float waterline=smoothstep(-15.52,-10.85,at.y+breaks.g*1.2);
    float grime=.74+.5*breaks.r;
    vec3 tint=mix(vec3(dot(blocks,vec3(.27,.64,.09))),blocks,.51);
    diffuseColor.rgb*=pow(max(tint*2.03,.001),vec3(2.05))*grime*mix(.42,1.,waterline);
  `,
      { wallMap: { value: stone }, rockMap: { value: cliff } },
    ),
  )
  const ballast = shared('crushed', () => {
    const mat = lambert({ map: grit })
    grit.repeat.set(4.45, 57)
    return attach(
      mat,
      'crushed.2',
      `
      vec3 rock=diffuseColor.rgb;
      float avg=dot(rock,vec3(.28,.58,.14));
      diffuseColor.rgb*=.32+1.95*avg;
      diffuseColor.rgb*=1.-rainDusk.x*.4;
    `,
    )
  })
  const rock = shared('hills', () =>
    attach(
      lambert(),
      'strata.2',
      `
    vec3 wp=landscapeAt;
    vec2 panel=vec2(wp.x*.613+wp.z,wp.y);
    vec3 stratum=texture2D(rockMap,panel*.126).rgb;
    vec3 ridge=texture2D(rockMap,panel*.025+stratum.r*.021).rgb;
    diffuseColor.rgb*=(.35+stratum.g*1.19)*(.4+1.3*ridge.r);
  `,
      { rockMap: { value: cliff } },
    ),
  )
  function carriage(mat, panes = false) {
    return attach(
      mat,
      panes ? 'rv.coach.glass' : 'rv.lacquer',
      `
      vec2 panelUv=vec2(localAt.x*.217+localAt.z,localAt.y);
      vec3 marks=texture2D(pebbleMap,panelUv*vec2(.18,.16)).rgb;
      float heightFalloff=smoothstep(.06,2.45,localAt.y);
      float rivulet=texture2D(rockMap,panelUv*vec2(1.14,.216)).g;
      diffuseColor.rgb*=mix(.49,1.,heightFalloff)*(.92+marks.g*.25)*(1.-rainDusk.x*.166);
      diffuseColor.rgb*=.975+.071*rivulet;
    `,
      { pebbleMap: { value: grit }, rockMap: { value: cliff } },
      `
      vec3 normalWS=normalize(normalAt);
      vec3 eye=normalize(cameraPosition-landscapeAt);
      if(dot(eye,normalWS)<0.)normalWS=-normalWS;
      vec3 r=reflect(-eye,normalWS);
      float facing=pow(1.-max(0.,dot(eye,normalWS)),3.);
      float side=pow(max(0.,dot(r,sunAxis)),14.);
      // A distant horizon with a moving foreground silhouette. Evaluated
      // at each car in world space, including the oncoming consist.
      float road=landscapeAt.z*.187+landscapeAt.x*.031+r.z*14.3+r.x*6.16;
      float ridge=.091+.09*sin(road*.271)+.043*sin(road*1.76)+.012*cos(road*13.);
      float rim=smoothstep(ridge-.081,ridge+.044,r.y);
      float halo=exp(-abs(r.y-ridge-.071)*7.);
      vec3 wash=mix(airTone,domeTone,smoothstep(.05,.81,r.y));
      vec3 env=mix(airTone*.049,wash,rim)+halo*airTone*(.28+1.8*side);
      float edge=1.-.94*rainDusk.w;
      ${
        panes
          ? `
        float polar=sin(1.94*localAt.z+.3)*.5+.5;
        float blinds=smoothstep(.84,.87,fract(localAt.y*18.));
        float seat=fract((localAt.z+.263)*.93);
        float coat=length(vec2((seat-.52)*2.99,(localAt.y-2.83)*4.5));
        float head=(1.-smoothstep(.45,.55,coat))*step(.49,polar);
        float back=smoothstep(.72,.79,seat)*(1.-smoothstep(2.78,2.846,localAt.y));
        float shade=smoothstep(.83,.97,polar)*smoothstep(3.14,3.165,localAt.y);
        float pelmet=1.-smoothstep(3.284,3.346,localAt.y);
        float cabin=mix(.77,1.,polar)-blinds*.073-.43*max(head,back)-.289*shade;
        float nightInside=max(rainDusk.w,rainDusk.y);
        outgoingLight=outgoingLight*cabin*.79 + edge*env*(.119+.392*facing);
        outgoingLight+=nightInside*vec3(.46,.341,.18)*(1.-pelmet)*.47;
      `
          : `
        vec3 shade=vec3(.82,.86,.92);
        float weathering=(.023+.051*rainDusk.x+.106*facing)*(.51+.49*heightFalloff);
        outgoingLight+=edge*env*shade*weathering;
        outgoingLight+=edge*airTone*max(normalWS.y,0.)*side*.062;
      `
      }
    `,
    )
  }
  carriage(Forge.body)
  carriage(Forge.glass, true)
  return { tex, moss, cliff, stone, grit, masonry, ballast, rock, update, carriage, attach, lit }
})()
