/* Small geometry toolkit for locally manufactured rolling stock and scenery.
   A static assembly becomes one indexed vertex-colour mesh. Repetitive track
   fittings, trees and foliage are instanced in their own spatial tile. */
window.Forge = (() => {
  const T = THREE
  const { mix, clamp } = Rail,
    pi = Math.PI
  const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
  const loc = (p) => vec(p.x, p.y, p.z)
  function add(parent, o, x = 0, y = 0, z = 0) {
    if (parent) parent.add(o)
    o.position.set(x, y, z)
    return o
  }
  const group = (p, ...pos) => add(p, new T.Group(), ...pos)
  const cached = new Map()
  const shared = (k, fn) => {
    if (!cached.has(k)) {
      const item = fn()
      item.userData.shared = true
      cached.set(k, item)
    }
    return cached.get(k)
  }
  const cube = shared('b', () => new T.BoxGeometry())
  const tube = (n = 10, t = 1) =>
    shared('c' + n + ':' + t, () => new T.CylinderGeometry(t, 1, 1, n))
  const orb = (n = 10) => shared('o' + n, () => new T.SphereGeometry(1, n, Math.max(4, n >> 1)))
  const rock = (n = 0) => shared('r' + n, () => new T.IcosahedronGeometry(1, n))
  const torus = (r, w, n = 24) =>
    shared('h' + n + ':' + w / r, () => new T.TorusGeometry(1, w / r, 6, n))
  const tint = new T.Color()
  const color = (hex, v = 1) => new T.Color(hex).multiplyScalar(v)
  const lambert = (opt = {}) =>
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, ...opt })
  const body = shared(
    'body',
    () =>
      new T.MeshPhongMaterial({
        vertexColors: true,
        shininess: 24,
        specular: 0x25292c,
        side: T.DoubleSide,
      }),
  )
  const solid = shared('solid', () => lambert())
  const lit = shared(
    'lit',
    () => new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  const glass = shared(
    'glass',
    () =>
      new T.MeshPhongMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        shininess: 75,
        specular: 0x767e87,
      }),
  )
  const euler = new T.Euler(),
    rot = new T.Quaternion(),
    matrix = new T.Matrix4(),
    scl = vec(),
    ctr = vec()
  const a = vec(),
    b = vec(),
    v = vec(),
    n = vec(),
    up = vec(0, 1, 0),
    east = vec(),
    third = vec()
  function pose(x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    rot.setFromEuler(euler.set(rx, ry, rz, 'YXZ'))
    return matrix.compose(ctr.set(x, y, z), rot, scl.set(w, h, d))
  }
  function join(p, q, w, d) {
    a.set(p.x, p.y, p.z)
    b.set(q.x, q.y, q.z)
    ctr.addVectors(a, b).multiplyScalar(0.5)
    v.subVectors(b, a)
    const length = Math.max(0.00001, v.length())
    v.multiplyScalar(1 / length)
    if (Math.abs(v.y) > 0.99999) rot.setFromUnitVectors(up, v)
    else {
      east.crossVectors(up, v).normalize()
      third.crossVectors(east, v)
      rot.setFromRotationMatrix(matrix.makeBasis(east, v, third))
    }
    return matrix.compose(ctr, rot, scl.set(w, length, d))
  }
  function object(parent, geo, material, x = 0, y = 0, z = 0, shadows = true) {
    const o = add(parent, new T.Mesh(geo, material), x, y, z)
    o.castShadow = o.receiveShadow = shadows
    return o
  }
  function place(o, p, reverse = false) {
    o.position.set(p.x, p.y, p.z)
    o.rotation.set((reverse ? -1 : 1) * p.grade, -p.yaw + (reverse ? pi : 0), 0, 'YXZ')
    return o
  }
  // Dynamic lists during design, compact float/index arrays after batching.
  class Build {
    constructor() {
      this.pos = []
      this.norm = []
      this.col = []
      this.idx = []
      this.normal = new T.Matrix3()
    }
    insert(geo, c, m) {
      const start = this.pos.length / 3
      const { position, normal } = geo.attributes
      tint.set(c)
      this.normal.getNormalMatrix(m)
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(m)
        n.fromBufferAttribute(normal, i).applyNormalMatrix(this.normal)
        this.pos.push(v.x, v.y, v.z)
        this.norm.push(n.x, n.y, n.z)
        this.col.push(tint.r, tint.g, tint.b)
      }
      const index = geo.index?.array
      for (let i = 0; i < (index?.length || position.count); i++)
        this.idx.push(start + (index ? index[i] : i))
      return this
    }
    box(c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
      return this.insert(cube, c, pose(x, y, z, w, h, d, rx, ry, rz))
    }
    cyl(c, x, y, z, r, h, axis = 'y', n = 12, top = 1) {
      return this.insert(
        tube(n, top),
        c,
        pose(x, y, z, r, h, r, axis === 'z' ? pi * 0.5 : 0, 0, axis === 'x' ? -pi * 0.5 : 0),
      )
    }
    egg(c, x, y, z, w, h = w, d = w, n = 10) {
      return this.insert(orb(n), c, pose(x, y, z, w, h, d))
    }
    gem(c, x, y, z, w, h = w, d = w, ry = 0, n = 0) {
      return this.insert(rock(n), c, pose(x, y, z, w, h, d, 0, ry))
    }
    hoop(c, x, y, z, r, width, axis = 'z', n = 28) {
      return this.insert(
        torus(r, width, n),
        c,
        pose(x, y, z, r, r, r, axis === 'y' ? pi * 0.5 : 0, axis === 'x' ? pi * 0.5 : 0),
      )
    }
    beam(c, p, q, w, d = w) {
      return this.insert(cube, c, join(p, q, w, d))
    }
    pipe(c, p, q, r, n = 8) {
      return this.insert(tube(n), c, join(p, q, r, r))
    }
    face(c, p, q, r, t) {
      const start = this.pos.length / 3
      a.subVectors(q, p)
      b.subVectors(r, p)
      n.crossVectors(a, b).normalize()
      tint.set(c)
      for (const k of t ? [p, q, r, t] : [p, q, r]) {
        this.pos.push(k.x, k.y, k.z)
        this.norm.push(n.x, n.y, n.z)
        this.col.push(tint.r, tint.g, tint.b)
      }
      this.idx.push(start, start + 1, start + 2)
      if (t) this.idx.push(start, start + 2, start + 3)
      return this
    }
    bake(parent, material = solid, shadows = true) {
      if (!this.pos.length) return null
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
      geo.setAttribute('normal', new T.Float32BufferAttribute(this.norm, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(this.col, 3))
      geo.setIndex(this.idx)
      geo.computeBoundingSphere()
      return object(parent, geo, material, 0, 0, 0, shadows)
    }
  }
  // One draw per primitive in this tile, without thousands of Object3Ds.
  const scatter = shared('scatter', () => new T.MeshLambertMaterial({ side: T.DoubleSide }))
  const bulbs = shared('bulb', () => new T.MeshBasicMaterial())
  class Scatter {
    constructor() {
      this.parts = new Map()
    }
    add(geo, c, m, material = scatter) {
      let batch = this.parts.get(geo)
      if (!batch) {
        batch = { matrices: [], colors: [], material }
        this.parts.set(geo, batch)
      }
      const i = batch.matrices.length
      m.toArray(batch.matrices, i)
      tint.set(c)
      batch.colors.push(tint.r, tint.g, tint.b)
      return this
    }
    block(c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
      return this.add(cube, c, pose(x, y, z, w, h, d, rx, ry, rz))
    }
    tuft(c, x, y, z, w, h, d, ry = 0, n = 0) {
      return this.add(rock(n), c, pose(x, y, z, w, h, d, 0, ry))
    }
    pine(c, x, y, z, w, h, d, ry = 0, n = 6, top = 0) {
      return this.add(tube(n, top), c, pose(x, y, z, w, h, d, 0, ry))
    }
    pole(c, p, q, w, d = w) {
      return this.add(cube, c, join(p, q, w, d))
    }
    bake(parent, shadow = true, material) {
      const list = []
      for (const [geo, batch] of this.parts) {
        const count = batch.colors.length / 3
        const m = new T.InstancedMesh(geo, material || batch.material, count)
        m.instanceMatrix.array.set(batch.matrices)
        m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(batch.colors), 3)
        m.castShadow = m.receiveShadow = shadow
        m.computeBoundingSphere()
        parent.add(m)
        list.push(m)
      }
      this.parts.clear()
      return list
    }
  }
  // Regular mesh, artist-defined profile and colour. Coordinates can follow
  // the centreline, for rails, alpine valleys, woven rows and curved platforms.
  function surface(parent, cols, rows, point, material = solid, shadows = false) {
    const g = new T.PlaneGeometry(1, 1, cols, rows),
      pos = g.attributes.position
    const col = new T.BufferAttribute(new Float32Array(pos.count * 3), 3)
    for (let j = 0, i = 0; j <= rows; j++)
      for (let k = 0; k <= cols; k++, i++) {
        const p = point(k / cols, j / rows, k, j)
        pos.setXYZ(i, p.x, p.y, p.z)
        tint.set(p.color ?? 0xffffff)
        col.setXYZ(i, tint.r, tint.g, tint.b)
      }
    g.setAttribute('color', col)
    g.computeVertexNormals()
    return object(parent, g, material, 0, 0, 0, shadows)
  }
  const boards = new Map()
  function releaseBoards() {
    for (const material of boards.values()) {
      material.map.dispose()
      material.dispose()
    }
    boards.clear()
  }
  function textBoard(
    parent,
    text,
    w,
    h,
    { bg = '#193751', ink = '#fff9db', stroke = '', size = 0.68, aspect = w / h, footer = '' } = {},
  ) {
    // Both platforms, train sides and repeating stations use the same sign.
    // A CPU-backed bitmap avoids a canvas-to-GPU stall at the first glimpse
    // of a dozen new signs when a forward camera takes over at a tunnel.
    const key = [text, bg, ink, stroke, size, aspect, footer].join('|')
    const plane = shared('plate' + w + 'x' + h, () => new T.PlaneGeometry(w, h))
    if (boards.has(key)) return object(parent, plane, boards.get(key), 0, 0, 0, false)
    const c = document.createElement('canvas')
    c.width = clamp(Math.round(aspect * 128), 128, 2048)
    c.height = 128
    const ctx = c.getContext('2d', { willReadFrequently: true })
    if (bg) {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, c.width, c.height)
    }
    if (stroke) {
      ctx.strokeStyle = stroke
      ctx.lineWidth = 6
      ctx.strokeRect(5, 5, c.width - 10, c.height - 10)
    }
    ctx.font = 'bold ' + 128 * size + 'px "Microsoft YaHei",sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = ink
    // Centre a square stop board on ink, independent of font baselines.
    // Leave clearance around the character for the outer white line.
    if (text === '停') {
      const inkBox = ctx.measureText(text)
      const y = (c.height + inkBox.actualBoundingBoxAscent - inkBox.actualBoundingBoxDescent) * 0.5
      ctx.fillText(text, c.width * 0.5, Number.isFinite(y) ? y : c.height * 0.5, c.width * 0.76)
    } else ctx.fillText(text, c.width * 0.5, c.height * (footer ? 0.35 : 0.51), c.width * 0.93)
    if (footer) {
      ctx.fillStyle = '#abdbea'
      ctx.fillRect(10, 78, c.width - 20, 2)
      ctx.font = 'bold 31px "Microsoft YaHei",sans-serif'
      ctx.fillStyle = '#ffffff'
      ctx.fillText(footer, c.width * 0.5, c.height * 0.777, c.width * 0.88)
    }
    const map = new T.CanvasTexture(c)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const material = new T.MeshBasicMaterial({ map, transparent: !bg, side: T.DoubleSide })
    material.forceSinglePass = true
    // Text can be seen from both approaches. Reading the back of the
    // physical plate must not turn Chinese characters or a speed into a mirror.
    material.onBeforeCompile = (s) => {
      const mapChunk = T.ShaderChunk.map_fragment.replace(
        'vMapUv',
        '(gl_FrontFacing ? vMapUv : vec2(1.-vMapUv.x, vMapUv.y))',
      )
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', mapChunk)
    }
    material.customProgramCacheKey = () => 'stationplate'
    material.userData.shared = true
    boards.set(key, material)
    return object(parent, plane, material, 0, 0, 0, false)
  }
  function dispose(parent) {
    const seen = new Set()
    function free(x) {
      if (!x || x.userData?.shared || seen.has(x)) return
      seen.add(x)
      x.dispose?.()
    }
    parent.traverse((o) => {
      if (o.isInstancedMesh) free(o)
      if (o.isLight) free(o.shadow)
      free(o.geometry)
      if (o.material)
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          if (!m.userData.shared) {
            free(m.map)
            free(m)
          }
        }
    })
    parent.removeFromParent()
    parent.clear()
  }
  return {
    T,
    pi,
    vec,
    loc,
    add,
    group,
    place,
    cube,
    tube,
    rock,
    orb,
    body,
    solid,
    lit,
    glass,
    shared,
    lambert,
    bulbs,
    scatter,
    pose,
    join,
    object,
    color,
    Build,
    Scatter,
    surface,
    textBoard,
    releaseBoards,
    dispose,
  }
})()
