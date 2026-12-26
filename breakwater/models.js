window.Models = (() => {
  const { group, box, ball, rod, loop, mat, bake, mesh } = Kit
  const metal = 0x363f42,
    steel = 0x748184,
    black = 0x1b2227,
    wood = 0x8b5135
  const palettes = [
    { jacket: 0x688261, pants: 0x4f624d, helmet: 0x495e4d, trim: 0x78d6ff },
    { jacket: 0x736d61, pants: 0x504c45, helmet: 0x535359, trim: 0xff795e },
  ]
  function infantry(team, leg = 0) {
    const p = group(),
      { jacket, pants, helmet, trim } = palettes[team]
    for (const d of [-1, 1]) {
      const joint = group(p, d * 0.145, 0.87, 0)
      joint.rotation.x = leg * d * 0.56
      box(joint, pants, 0, -0.29, 0, 0.235, 0.56, 0.255)
      box(joint, helmet, 0, -0.62, 0, 0.19, 0.33, 0.225)
      box(joint, black, 0, -0.795, -0.04, 0.22, 0.16, 0.32)
      const arm = group(p, d * 0.312, 1.43, -0.06)
      arm.rotation.x = d === 1 ? 0.25 : 1.06
      box(arm, jacket, 0, -0.19, 0, 0.166, 0.39, 0.193)
      box(arm, mat(trim, true), 0, -0.1, 0, 0.176, 0.086, 0.204)
      box(arm, jacket, 0, -0.335, -0.16, 0.164, 0.17, 0.42).rotation.x = 0.25
      box(arm, 0xffc795, 0, -0.29, -0.42, 0.156, 0.156, 0.16)
    }
    box(p, jacket, 0, 1.17, 0, 0.53, 0.68, 0.325)
    box(p, 0x48392b, 0, 0.963, 0, 0.58, 0.11, 0.36)
    box(p, 0x8c774d, 0, 1.27, 0.217, 0.44, 0.49, 0.197)
    box(p, 0x594633, 0, 1.36, 0.323, 0.445, 0.035, 0.02)
    rod(p, 0x948760, 0, 1.505, 0.237, 0.097, 0.56, 8).rotation.z = 1.57
    for (const side of [-1, 1]) {
      box(p, 0x54483b, 0.126 * side, 1.27, 0.323, 0.033, 0.5, 0.021)
      box(p, 0x54483b, 0.14 * side, 1.266, -0.174, 0.056, 0.51, 0.027).rotation.z = 0.14 * side
      box(p, 0x896644, 0.182 * side, 1.05, -0.22, 0.168, 0.182, 0.122)
      box(p, 0xb0a377, 0.182 * side, 1.08, -0.29, 0.074, 0.035, 0.012)
    }
    for (let i = -1; i < 2; i++) box(p, 0x6c5d3d, i * 0.14, 1, 0.198, 0.115, 0.15, 0.092)
    box(p, 0xbe885f, 0, 1.664, -0.04, 0.316, 0.296, 0.3)
    box(p, 0x453a2f, 0, 1.68, -0.196, 0.295, 0.075, 0.04)
    for (const d of [-1, 1]) box(p, 0x7291a0, 0.079 * d, 1.682, -0.218, 0.093, 0.048, 0.014)
    rod(p, helmet, 0, 1.813, -0.035, 0.259, 0.077, 8)
    rod(p, helmet, 0, 1.925, -0.035, 0.217, 0.17, 8, 0.72)
    box(p, wood, 0.135, 1.32, -0.352, 0.112, 0.138, 0.68)
    box(p, metal, 0.135, 1.389, -0.654, 0.12, 0.109, 0.617)
    box(p, black, 0.135, 1.389, -1.045, 0.071, 0.07, 0.332)
    return bake(p)
  }
  function tank(team) {
    const p = group(),
      { jacket, helmet, trim } = palettes[team]
    for (const d of [-1, 1]) {
      box(p, black, d * 1.54, 0.76, 0, 0.95, 1.43, 6.5)
      for (let n = -2; n < 3; n++) {
        rod(p, helmet, d * 2, 0.73, n * 1.27, 0.562, 0.13, 10).rotation.z = 1.57
        rod(p, metal, d * 2.1, 0.73, n * 1.27, 0.25, 0.12, 8).rotation.z = 1.57
      }
      box(p, jacket, d * 1.47, 1.52, 0, 1.13, 0.23, 6.73)
    }
    box(p, helmet, 0, 1.29, 0, 2.7, 1.45, 6.24)
    box(p, jacket, 0, 1.75, -2.53, 3.42, 0.52, 1.3).rotation.x = -0.42
    rod(p, jacket, 0, 2.43, 0, 1.54, 1.31, 8, 0.78)
    rod(p, helmet, 0, 3.15, 0.35, 0.63, 0.254, 10)
    rod(p, mat(trim, true), 0, 2.56, 0, 1.424, 0.16, 8)
    rod(p, helmet, 0, 2.56, -2.76, 0.148, 4.83, 8).rotation.x = 1.57
    rod(p, black, 0, 2.56, -5.1, 0.227, 0.59, 8).rotation.x = 1.57
    rod(p, metal, 0.85, 3.61, 0.62, 0.03, 2.4, 5)
    for (const d of [-1, 1]) {
      for (let i = -7; i <= 7; i++) box(p, 0x383c36, d * 1.55, 1.432, i * 0.427, 0.93, 0.056, 0.268)
      for (let n = -1; n <= 1; n++)
        box(p, 0x41463d, d * 1.565, 0.822, 3.254 + n * 0.009, 0.96, 0.093, 0.077).position.y += n * 0.53
      box(p, 0x776648, d * 1.148, 1.93, 2.149, 0.88, 0.56, 1.15)
      rod(p, mat(0xffd484, true), d * 1.356, 1.646, -3.365, 0.16, 0.12, 7).rotation.x = 1.57
    }
    for (let i = 0; i < 7; i++) box(p, black, 0, 2.028, 1.88 + i * 0.164, 1.2, 0.02, 0.086)
    box(p, 0x363b32, 0.069, 3.3, 0.193, 0.42, 0.26, 0.23)
    box(p, metal, 0, 3.267, 0, 0.055, 0.38, 2.26).rotation.x = -0.06
    return bake(p)
  }
  // Six wheels, rear suspension and a two-row rack. The model points toward -Z.
  function truck(team) {
    const p = group(),
      { jacket, helmet, trim } = palettes[team]
    box(p, black, 0, 1.02, 0, 2.75, 0.48, 7.9)
    box(p, helmet, 0, 1.39, 1.09, 3.33, 0.4, 5.63)
    box(p, jacket, 0, 1.85, -2.64, 3.14, 1.11, 2.48)
    box(p, 0x384c56, 0, 2.69, -2.37, 3.07, 0.91, 1.77)
    box(p, helmet, 0, 3.21, -2.36, 3.35, 0.21, 1.97)
    for (let side of [-1, 1]) {
      for (let z of [-2.75, 1.13, 2.91]) {
        rod(p, black, 1.47 * side, 0.73, z, 0.75, 0.61, 16).rotation.z = Math.PI / 2
        rod(p, helmet, 1.77 * side, 0.73, z, 0.43, 0.15, 12).rotation.z = Math.PI / 2
        rod(p, metal, 1.86 * side, 0.73, z, 0.2, 0.1, 8).rotation.z = Math.PI / 2
      }
      box(p, jacket, 1.57 * side, 2.74, -3.26, 0.15, 0.91, 0.18)
      box(p, jacket, 1.57 * side, 2.74, -1.56, 0.15, 0.91, 0.22)
      box(p, mat(trim, true), side * 1.56, 1.95, -2.45, 0.1, 0.19, 1.44)
      box(p, black, side * 1.14, 1.65, 3.91, 0.75, 0.37, 0.18)
      box(p, mat(0xeb5033, true), side * 1.14, 1.65, 4, 0.46, 0.19, 0.1)
      box(p, metal, side * 0.95, 2.19, 1.02, 0.23, 1.39, 1.22)
      box(p, steel, side * 1.44, 1.23, 2.12, 0.45, 0.24, 3.32)
    }
    rod(p, helmet, 0, 1.77, 1.19, 1.51, 0.31, 10)
    const rack = group(p, 0, 3.27, 0.87)
    rack.rotation.x = 0.51
    for (let z of [-2.21, -0.45, 1.55, 2.49]) box(rack, helmet, 0, 0.02, z, 3.92, 0.91, 0.24)
    for (let i = 0; i < 16; i++) {
      const x = ((i % 8) - 3.5) * 0.46,
        y = i < 8 ? 0.24 : -0.24
      rod(rack, steel, x, y, 0, 0.196, 5.56, 8).rotation.x = Math.PI * 0.5
      rod(rack, black, x, y, 0.01, 0.127, 5.59, 8).rotation.x = Math.PI * 0.5
      rod(rack, metal, x, y, -2.39, 0.213, 0.38, 8).rotation.x = Math.PI * 0.5
    }
    box(rack, mat(trim, true), 0, 0.49, 1.55, 3.7, 0.051, 0.16)
    return bake(p)
  }
  function plane(team) {
    const { jacket, helmet, trim } = palettes[team],
      p = group()
    rod(p, jacket, 0, 0, 0, 0.9, 8.65, 10, 0.25).rotation.x = 1.57
    ball(p, 0x284656, 0, 0.51, -0.85, 0.62, 0.64, 1.42)
    rod(p, metal, 0, 0, -4.32, 0.914, 0.84).rotation.x = 1.57
    ball(p, 0xe5bf74, 0, 0, -4.78, 0.53, 0.53, 0.73)
    box(p, jacket, 0, -0.19, -1, 13.2, 0.3, 2.23)
    box(p, jacket, 0, 0.05, 3.66, 5, 0.19, 1.16)
    box(p, helmet, 0, 0.8, 3.86, 0.16, 1.69, 1.02).rotation.x = 0.37
    for (let d of [-1, 1]) {
      rod(p, mat(trim, true), d * 4.7, 0.005, -1, 0.62, 0.09, 12)
      box(p, metal, d * 2.6, -0.22, -2, 0.24, 0.232, 1.4)
    }
    return bake(p)
  }
  function disc(team) {
    const p = group(),
      c = palettes[team].trim
    rod(p, steel, 0, 0.8, 0, 4.6, 1.35, 16, 0.26)
    rod(p, metal, 0, -0.4, 0, 2.68, 0.98, 16, 1.71)
    ball(p, 0x163550, 0, 1.34, 0, 1.98, 1.37, 1.98)
    rod(p, mat(c, true), 0, 0.12, 0, 4.65, 0.19, 16)
    for (let i = 0; i < 12; i++)
      ball(p, mat(c, true), 3.34 * Math.cos(i * 0.524), -0.62, 3.34 * Math.sin(i * 0.524), 0.21)
    return bake(p)
  }
  function weapon(role) {
    const p = group(),
      l = [0.38, 0.55, 0.51, 0.48][role],
      body = role === 0 ? metal : wood
    // Receiver, stock, front post, sights and perforated handguard.
    box(p, body, 0, -0.047, 0.14, 0.112, 0.134, 0.478)
    box(p, metal, 0, 0.022, 0.006, 0.112, 0.105, 0.43)
    box(p, 0x46565c, 0, 0.072, -0.019, 0.087, 0.022, 0.343)
    for (let d of [-1, 1]) {
      box(p, 0x232a2e, d * 0.034, 0.085, -0.045, 0.007, 0.005, 0.237)
      for (let j = 0; j < 4; j++) rod(p, 0x9c9e9b, d * 0.034, 0.089, -0.13 + j * 0.074, 0.002, 0.004, 6)
      box(p, metal, d * 0.039, 0.097, 0.077, 0.008, 0.031, 0.029)
    }
    box(p, 0x191e24, 0, 0.085, -0.079, 0.04, 0.005, 0.073)
    box(p, 0x879399, -0.009, 0.087, -0.079, 0.012, 0.002, 0.066)
    for (let j = 0; j < 6; j++) box(p, 0x2a3333, -0.055, 0.035, -0.105 + 0.025 * j, 0.008, 0.045, 0.009)
    box(p, metal, -0.068, 0.041, 0.018, 0.036, 0.026, 0.078)
    box(p, 0x858380, -0.082, 0.052, 0.018, 0.011, 0.006, 0.078)
    box(p, black, 0.061, 0.041, 0.017, 0.012, 0.033, 0.093)
    box(p, metal, 0.083, 0.052, 0.07, 0.065, 0.031, 0.023)
    rod(p, black, 0, 0.012, -0.212 - l / 2, 0.027, l, 12).rotation.x = 1.57
    box(p, body, 0, -0.027, -0.273, 0.094, 0.093, 0.342)
    rod(p, steel, 0, 0.012, -l - 0.203, 0.033, 0.076, 12).rotation.x = 1.57
    for (let i = 0; i < 6; i++) box(p, black, 0, 0.011, -0.19 - i * 0.036, 0.098, 0.041, 0.012)
    box(
      p,
      black,
      0,
      -0.162,
      -0.116,
      role === 3 ? 0.15 : 0.071,
      role === 3 ? 0.17 : 0.26,
      0.104,
    ).rotation.x = -0.12
    box(p, metal, 0, 0.06, -0.207 - l, 0.016, 0.077, 0.02)
    loop(p, metal, 0, 0.102, 0.076, 0.031, 0.009, 16)
    if (role === 1) {
      box(p, metal, 0, 0.108, 0.01, 0.045, 0.061, 0.2)
      rod(p, black, 0, 0.162, 0.035, 0.051, 0.28).rotation.x = 1.57
      rod(p, metal, 0, 0.162, 0.167, 0.068, 0.07).rotation.x = 1.57
      ball(p, 0x22536a, 0, 0.162, 0.207, 0.05, 0.05, 0.014)
    }
    for (const side of [-1, 1]) {
      const arm = group(p, side * 0.061, -0.093, side < 0 ? -0.269 : 0.085)
      arm.rotation.y = side * 0.65
      arm.rotation.x = 0.43
      box(arm, 0x685643, 0, 0, 0, 0.11, 0.114, 0.13)
      for (let i = -1; i <= 2; i++) {
        box(
          arm,
          i % 2 === 0 ? 0x706046 : 0x66543e,
          -0.008,
          0.031,
          -0.008 + i * 0.033,
          0.124,
          0.069,
          0.03,
        )
      }
      box(arm, 0x594931, -0.056, 0.044, 0.019, 0.06, 0.072, 0.116).rotation.x = 0.45
      box(arm, 0x576345, 0, -0.013, 0.23, 0.137, 0.153, 0.389)
      box(arm, 0x3a483b, 0, -0.02, 0.091, 0.145, 0.165, 0.071)
    }
    return bake(p)
  }
  function cottage(i, map) {
    const p = group(),
      walls = [0xc1af89, 0xd6b282, 0x928979, 0xe2d2b0],
      tile = map === 2 ? 0xeff4f3 : [0x995745, 0x665355, 0x584e47, 0x6a7373][i]
    box(p, walls[i], 0, 0.44, 0, 2, 0.92, 2)
    box(p, 0x73695b, 0, 0.071, 0, 2.025, 0.19, 2.025)
    for (let d of [-1, 1]) {
      box(p, tile, 0, 1.005, d * 0.54, 2.21, 0.102, 1.203).rotation.x = d * 0.235
      for (const x of [-0.68, -0.23, 0.23, 0.68]) {
        if (d === -1 && x === -0.23) box(p, wood, x, 0.229, d * 1.01, 0.26, 0.48, 0.046)
        else box(p, 0x314046, x, 0.478, d * 1.005, 0.251, 0.28, 0.026)
        box(p, 0x35404a, d * 1.005, 0.478, x, 0.026, 0.28, 0.239)
      }
    }
    for (let sign of [-1, 1]) {
      const y = 0.44,
        z = sign * 1.027
      for (let x of [-0.96, -0.465, 0, 0.465, 0.96]) box(p, 0x584134, x, y, z, 0.045, 0.89, 0.029)
      for (let a of [0.18, 0.69, 0.87]) box(p, 0x5b4938, 0, a, z, 2.04, 0.041, 0.028)
      for (let x of [-0.68, -0.23, 0.23, 0.68]) {
        box(p, 0x897357, x, 0.477, z, 0.015, 0.281, 0.027)
        box(p, 0x897357, x, 0.477, z, 0.253, 0.018, 0.027)
      }
      box(p, 0x75635a, sign * 1.02, 0.87, 0, 0.055, 0.09, 2.21)
      for (let a of [-0.9, 0, 0.9]) box(p, 0x634f3e, sign * 1.02, 0.44, a, 0.044, 0.9, 0.066)
    }
    box(p, 0x847364, 0.55, 1.069, 0, 0.22, 0.439, 0.189)
    return bake(p)
  }
  function cover(k) {
    const p = group()
    if (k === 1) {
      for (let n = 0; n < 3; n++)
        for (let i = 0; i < 4; i++)
          box(p, 0x988761, -0.75 + i * 0.5 + (n % 2) * 0.075, 0.15 + n * 0.328, 0, 0.488, 0.323, 1.796)
    } else {
      box(p, wood, 0, 0.5, 0, 2, 1, 2)
      for (const i of [-1, 1]) box(p, steel, i * 0.725, 0.5, 0, 0.145, 1.03, 2.05)
    }
    return bake(p)
  }
  function tree(map) {
    const p = group()
    rod(p, 0x584635, 0, 2.96, 0, 0.38, 6, 6, 0.56)
    if (map === 2) {
      for (let n = 0; n < 3; n++) {
        rod(p, 0x3a6050, 0, 4 + n * 2, 0, 3.6 - n * 0.69, 6, 7, 0.02)
        rod(p, 0xe3edef, 0, 4.69 + n * 2, 0, 3.19 - n * 0.66, 5.25, 7, 0.01)
      }
    } else if (map === 1) {
      for (let n = 0; n < 8; n++) {
        let leaf = group(p, 0, 6, 0)
        leaf.rotation.y = n * 0.79
        box(leaf, 0x487946, 0, -0.26, -1.95, 0.93, 0.22, 4.58).rotation.x = -0.25
      }
    } else {
      for (let i = -1; i <= 1; i++)
        ball(p, i === 0 ? 0x75904c : 0x597947, i * 1.78, 7 - Math.abs(i) * 1.23, i, 2.46, 3, 2.45, 6)
    }
    return bake(p)
  }
  function landingCraft() {
    const p = group()
    const hull = 0x455862,
      top = 0x899590
    box(p, hull, 0, -0.63, 0, 4.62, 1.69, 12.1)
    for (let n = 0; n < 18; n++)
      box(p, n % 2 ? 0x897560 : 0x756854, 0, 0.253, n * 0.652 - 5.61, 4.45, 0.14, 0.626)
    for (const side of [-1, 1]) {
      box(p, hull, side * 2.28, 0.62, 0, 0.29, 1.87, 12.58)
      box(p, top, side * 2.28, 1.56, 0, 0.36, 0.13, 12.73)
      for (let i = -5; i <= 5; i++) {
        box(p, 0x647679, side * 2.09, 0.97, i * 1.1, 0.18, 1.15, 0.12)
        box(p, hull, side * 2.487, 0.19, i * 1.1, 0.17, 1.74, 0.19)
      }
      rod(p, metal, side * 1.9, 1.97, -6, 0.035, 5.69).rotation.x = 0.74
      box(p, metal, side * 1.54, 0.84, 3.56, 0.72, 1.24, 2.33)
      rod(p, black, side * 2.61, 0.41, 1.66, 0.42, 0.23, 12).rotation.z = 1.57
    }
    box(p, 0x798b90, 0, 0.92, -6.15, 4.42, 1.24, 0.24)
    for (const d of [-1, 1]) box(p, 0xdddccc, d * 0.69, 1.35, -6.01, 0.67, 0.123, 0.025)
    box(p, metal, 0, 1.2, 5.28, 4.4, 2.32, 1.54)
    box(p, 0x7c9095, 0, 2.35, 5.28, 4.6, 0.12, 1.8)
    rod(p, black, -1.67, 3.15, 5.63, 0.09, 2.1)
    return bake(p)
  }
  function canopy() {
    const p = group()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        arm = group(p)
      arm.rotation.y = a
      box(arm, i % 2 ? 0xabaf8e : 0x77816a, 0, 5, -1.48, 1.98, 0.31, 3.25).rotation.x = -0.38
      rod(arm, 0x3e3c2d, 0, 2.91, -1.42, 0.024, 4.29, 4).rotation.x = -0.75
    }
    ball(p, 0x9b9e75, 0, 5.48, 0, 1.31, 0.32, 1.31, 8)
    return bake(p)
  }
  return { infantry, tank, truck, plane, disc, weapon, cottage, cover, tree, landingCraft, canopy }
})()
