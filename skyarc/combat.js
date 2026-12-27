/* Arcade flight exercises. All targets are fictional drones and marked scoring platforms.
 * Motion uses the same geographic coordinates as flight and flight-log replay. */
;(function (scope) {
  function createExercises(A) {
    const { move, clamp, distance, bearing, wrap, local } = A
    const GRAVITY = 26,
      TERRAIN_CLEARANCE = 82,
      RADIUS = 166
    const mix = (a, b, k) => a + (b - a) * k
    function init(s) {
      s.exercise = {
        intercept: s.task === 5 || s.task === 3,
        sight: s.task === 6,
        assist: false,
        kills: 0,
        hits: 0,
        drops: 0,
        guns: 0,
        missiles: 6,
        missileWait: 0,
        missileRefill: 0,
        bombs: 6,
        bombWait: 0,
        bombRefill: 0,
        flareWait: 0,
        evade: 0,
        temperature: 0,
        cooling: false,
        nextWave: 0,
        rangeWait: 0,
        flashes: 0,
        feedback: 0,
        aim: null,
        targets: [],
        miss: 0,
        squad: 0,
        burstId: 0,
        dropId: 0,
        blastId: 0,
        tone: 0,
      }
    }
    const combatTask = (s) => s.task === 3 || s.task === 5
    const countNeeded = (s) => (s.task === 3 ? 5 : s.task === 5 ? 6 : s.task === 6 ? 4 : 0)
    const horizontal = (s) => Math.max(0.1, s.speed * Math.cos(s.pitch))
    function bombPoint(s, ground) {
      const speed = horizontal(s),
        altitude = s.alt - 1.3
      if (s.grounded) return null
      // Sample along the arc as well as at the predicted endpoint. Use binary
      // refinement near contact so a hill can intercept the drop.
      const at = (t) => move(s, s.heading, t * speed)
      const gap = (p, t) => altitude + s.vs * t - 0.5 * GRAVITY * t * t - ground(p)
      const time = (s.vs + Math.sqrt(s.vs * s.vs + 2 * GRAVITY * Math.max(1, altitude))) / GRAVITY
      let left = 0,
        right = Math.max(0.12, time)
      for (let i = 1; i <= 16; i++) {
        let t = (time * i) / 16
        if (gap(at(t), t) <= 0) {
          right = t
          break
        }
        left = t
      }
      for (let i = 0; i < 10; i++) {
        const middle = (left + right) * 0.5
        if (gap(at(middle), middle) > 0) left = middle
        else right = middle
      }
      const p = at(right)
      return { ...p, alt: ground(p) + 1, eta: right, range: speed * right }
    }
    function toggleEncounter(s) {
      const e = s.exercise
      if (s.task === 6) {
        e.targets = []
        e.rangeWait = 0
        s.say('靶标将沿当前航向重新布设')
        return
      }
      if (combatTask(s)) {
        const index = s.enemies.findIndex((p) => p.id === s.lockID)
        const next = s.enemies[(index + 1) % s.enemies.length]
        if (!next) {
          s.say('等待敌机入场', 1.3)
          return
        }
        e.priority = next.id
        if (s.lockID !== next.id) s.lock = 0
        s.lockID = next.id
        s.say('已选中敌机 ' + (next.id + 1) + ' · P 辅助跟踪', 1.4)
        return
      }
      e.intercept = !e.intercept
      s.auto = false
      s.rate = 1
      if (!e.intercept) {
        e.assist = false
        e.squad = 0
        s.enemies = []
        s.lockID = -1
        s.lock = 0
        s.shots = s.shots.filter((p) => !p.enemy)
        s.say('演练结束 · 返回正常航线')
      } else {
        e.nextWave = 0
        e.sight = false
        s.say(s.grounded ? '已安排拦截演练 · 离地后入场' : '拦截演练开启 · 按 P 自动跟踪目标')
      }
    }
    function command(s, key, ground) {
      const e = s.exercise
      if (key === 'KeyE') {
        toggleEncounter(s)
        return
      }
      if (key === 'KeyC') {
        e.sight = !e.sight
        s.say(e.sight ? '投弹准星开启 · 预估落点以圆环显示' : '投弹准星关闭', 1.7)
        return
      }
      if (!['KeyB', 'KeyF', 'KeyX'].includes(key)) return
      if (s.grounded) {
        s.say('离地后可使用武器', 1.5)
        return
      }
      if (s.rate > 1) {
        s.rate = 1
        s.say('已切换至正常速度', 1.4)
      }
      if (key === 'KeyB') {
        if (e.bombWait > 0 || !e.bombs) return
        e.bombs--
        e.drops++
        e.bombWait = 0.42
        if (!e.bombs) e.bombRefill = 6
        s.shots.push({
          ...move(s, 0, 0),
          alt: s.alt - 1.3,
          heading: s.heading,
          speed: horizontal(s),
          vs: s.vs,
          life: 100,
          bomb: true,
          serial: e.dropId + 1,
        })
        e.dropId++
        e.aim = bombPoint(s, ground)
        e.sight = true
        s.say('已投弹 · 预计 ' + e.aim.eta.toFixed(1) + ' 秒后落地', 1.35)
      }
      if (key === 'KeyF') {
        if (!e.missiles || e.missileWait > 0) return
        const target = s.enemies.find((p) => p.id === s.lockID)
        if (!target || s.lock < 0.98) {
          s.say(e.intercept ? '请对准敌机，等锁定条充满' : '按 E 开启拦截演练后锁定敌机', 1.6)
          return
        }
        e.missiles--
        e.missileWait = 0.62
        if (!e.missiles) e.missileRefill = 7
        s.shots.push({
          ...move(s, 0, 0),
          alt: s.alt,
          heading: s.heading,
          pitch: s.pitch,
          speed: 845 + s.speed * 0.68,
          life: 7.5,
          target: target.id,
          missile: true,
        })
        s.lock = 0
        e.tone++
        s.say('追踪弹已发射', 1.05)
      }
      if (key === 'KeyX' && e.flareWait <= 0) {
        e.evade = 2.9
        e.flareWait = 6
        for (let i = 0; i < 12; i++) {
          s.shots.push({
            ...move(s, 0, 0),
            alt: s.alt,
            heading: s.heading + Math.PI + (i % 2 ? -1 : 1) * (0.58 + i * 0.048),
            vs: 3 - (i % 5) * 6,
            speed: 45 + i * 5,
            life: 1.7,
            flare: true,
          })
        }
        s.say('已释放干扰弹 · 暂时解除追踪', 1.45)
      }
    }
    function launchWave(s, ground) {
      const e = s.exercise,
        rescue = s.task === 3
      const total = combatTask(s) ? Math.min(2, countNeeded(s) - s.job) : 2
      for (let i = 0; i < total; i++) {
        const id = s.nextID++
        const headOn = !rescue && (i === 1 || e.squad % 2 === 1)
        const angle = s.heading + (i === 0 ? 0.012 : e.squad % 2 === 0 ? 0.24 : -0.23)
        const point = move(s, angle, i === 0 ? 1150 : 2250)
        const boss = combatTask(s) && s.job + i === countNeeded(s) - 1
        const hp = boss ? 225 : rescue ? 90 : 108
        const alt = Math.max(ground(point) + TERRAIN_CLEARANCE, s.alt + (i === 0 ? 12 : 97))
        s.enemies.push({
          ...point,
          alt,
          angle: headOn ? s.heading + Math.PI : s.heading,
          bank: 0,
          pitch: 0,
          speed: Math.max(39, s.speed * (headOn ? 0.89 : 0.66)),
          hp,
          max: hp,
          boss,
          id,
          interval: headOn ? 3.5 : 5.7,
          phase: headOn ? 'intercept' : 'patrol',
          age: 0,
          side: id % 2 ? -1 : 1,
        })
      }
      e.squad++
      if (s.task === 5 || e.squad > 1)
        s.say('第 ' + e.squad + ' 批敌机入场 · P 跟踪，空格机枪，F 追踪弹', 2.3)
    }
    function flyEnemy(s, target, dt, ground) {
      const rescue = s.task === 3
      const d = distance(s, target),
        e = s.exercise
      target.age = (target.age || 0) + dt
      target.side ??= target.id % 2 ? -1 : 1
      target.speed ??= s.speed * 0.6
      target.max ??= target.boss ? 225 : 108
      if ((target.phase === 'patrol' && target.age > 4.2) || !target.phase || d > 3400)
        target.phase = 'intercept'
      if (d < 295) target.phase = 'break'
      if (target.phase === 'break' && d > 960) target.phase = 'intercept'
      const toPilot = bearing(target, s)
      const desired =
        target.phase === 'patrol'
          ? target.angle + 0.03 * target.side
          : target.phase === 'break'
            ? toPilot + Math.PI - target.side * 0.65
            : toPilot
      const turn = clamp(wrap(desired - target.angle), -0.87, 0.87)
      target.angle = wrap(target.angle + dt * turn)
      target.bank = mix(target.bank || 0, -turn, Math.min(1, dt * 3))
      const close = target.phase === 'intercept'
      const ideal =
        clamp(s.speed * (close ? (d > 2200 ? 1.45 : 0.97) : 0.64), 48, 590) * (rescue ? 0.76 : 1)
      target.speed = mix(target.speed, ideal, dt * 1.12)
      Object.assign(target, move(target, target.angle, target.speed * dt))
      const dest = Math.max(
        ground(target) + TERRAIN_CLEARANCE,
        s.alt + Math.sin(target.age * 0.64 + target.id) * (rescue ? 40 : 85),
      )
      const climb = clamp((dest - target.alt) * 0.37, -82, 122)
      target.alt = Math.max(ground(target) + 30, target.alt + climb * dt)
      target.pitch = Math.atan2(climb, target.speed)
      target.interval -= dt
      const nose = Math.abs(wrap(toPilot - target.angle))
      if (close && nose < 0.54 && target.interval <= 0 && d < 2950 && e.evade <= 0 && !s.grounded) {
        target.interval = target.boss ? 4.1 : rescue ? 8 : 6.8
        const guided = !rescue
        s.shots.push({
          ...move(target, 0, 0),
          alt: target.alt,
          heading: toPilot,
          speed: Math.max(432, s.speed * 1.24),
          pitch: Math.atan2(s.alt - target.alt, Math.max(1, d)),
          life: guided ? 7.7 : 4.5,
          enemy: true,
          missile: guided,
        })
        s.say(guided ? '来袭！按 X 释放干扰弹' : '来袭 · 转向或拉升躲避', 1.8)
      }
    }
    function lock(s, dt) {
      let best = null,
        score = Infinity
      const pinned = s.enemies.find((p) => p.id === s.exercise.priority)
      for (const target of s.enemies) {
        if (pinned && pinned !== target) continue
        const d = distance(s, target)
        const angle = Math.hypot(
          wrap(bearing(s, target) - s.heading),
          Math.atan2(target.alt - s.alt, d) - s.pitch,
        )
        const value = angle + Math.max(0, d - 3300) / 4800
        if (value < score && d < 5650) {
          score = value
          best = target
        }
      }
      const next = best?.id ?? -1
      if (s.lockID !== next) s.lock = 0
      s.lockID = next
      s.lock = clamp(s.lock + dt * (score < 0.264 ? 1.83 : -2.8), 0, 1)
      return best
    }
    function guidance(s, dt, ground) {
      const e = s.exercise
      if (!e.assist || s.grounded || s.done) return
      const best = s.enemies.find((p) => p.id === s.lockID) || s.enemies[0]
      const height = ground(move(s, s.heading, Math.max(420, s.speed * 3))) + 135
      const da = best ? clamp(wrap(bearing(s, best) - s.heading), -1, 1) : 0
      const theta = best ? Math.atan2(best.alt - s.alt, distance(s, best)) : 0
      s.heading = wrap(s.heading + da * dt * 0.86)
      s.pitch = mix(s.pitch, clamp(Math.max(theta, (height - s.alt) / 610), -0.4, 0.53), dt * 2.9)
      s.roll = mix(s.roll, -da * 0.76, dt * 2.58)
      s.throttle = mix(s.throttle, 0.62, dt)
      s.gear = false
    }

    function gun(s, best) {
      const e = s.exercise
      if (e.cooling || s.cooldown > 0) return
      s.cooldown = 0.081
      s.rev++
      e.guns++
      e.temperature = clamp(e.temperature + 0.031, 0, 1)
      if (e.temperature >= 0.999) {
        e.cooling = true
        s.say('机枪冷却中', 1.4)
      }
      let aim = s.heading,
        pitch = s.pitch
      const speed = 997 + horizontal(s)
      if (best) {
        const d = distance(s, best)
        const lead = move(best, best.angle, (d * best.speed) / speed)
        const turn = wrap(bearing(s, lead) - aim),
          dp = Math.atan2(best.alt - s.alt, d) - pitch
        if (Math.hypot(turn, dp) < 0.092) {
          aim += turn * 0.89
          pitch += dp * 0.89
        }
      }
      const side = s.rev % 2 ? -1 : 1
      const p = move(s, s.heading + Math.PI * 0.5, side * 3.1)
      s.shots.push({
        ...p,
        alt: s.alt + 0.5,
        heading: aim + side * 0.0017,
        pitch,
        speed,
        life: 2.9,
        gun: true,
      })
    }
    function burst(s, p, scale = 1, water = false) {
      s.explosions.push({ lat: p.lat, lon: p.lon, alt: p.alt, life: 1.42, scale, water })
      s.exercise.blastId++
    }
    function setupRange(s, ground) {
      const e = s.exercise
      const aim = bombPoint(s, ground)
      // Space the exercises by time so both the propeller and the jet can
      // acquire the next marker before the release window.
      const speed = Math.max(s.model.rotate * 1.25, horizontal(s))
      const spacing = Math.max(900, speed * 7.35)
      const lead = aim.range + Math.max(620, speed * 5)
      for (let i = 0; i < 4 - s.job; i++) {
        const p = move(s, s.heading, lead + i * spacing)
        const alt = ground(p)
        e.targets.push({ ...p, alt: alt + 1.8, id: s.job + i, radius: RADIUS })
      }
      e.sight = true
      e.miss = 0
      s.say('橙色靶心与白色落点重合时，按 B 投弹', 3.6)
    }
    function impact(s, p, altitude) {
      const e = s.exercise
      p.alt = altitude + 1
      p.life = 0
      if (!p.bomb) {
        if (p.missile) burst(s, p, 0.38, altitude < 0.1)
        return
      }
      if (p.serial === e.dropId) {
        e.lastImpact = { lat: p.lat, lon: p.lon, alt: p.alt, at: s.time }
      }
      let target = null,
        dist = Infinity
      for (const t of e.targets) {
        const d = distance(p, t)
        if (d < dist) {
          target = t
          dist = d
        }
      }
      if (target && dist <= target.radius) {
        s.job++
        const points = Math.round(520 - dist * 1.64)
        s.pending += points
        e.targets = e.targets.filter((t) => t !== target)
        e.feedback = 0.7
        e.hits++
        s.say('命中 ' + s.job + ' / 4　偏差 ' + Math.round(dist) + ' 米　+' + points, 2.5)
      } else if (target) s.say('偏离靶心 ' + Math.round(dist) + ' 米 · E 重排剩余靶标', 2.4)
      else s.say(altitude < 0.1 ? '海面命中 · 水柱升起' : '投弹落地', 1.55)
      burst(s, p, 1.55, altitude < 0.1)
    }
    function updateProjectile(s, p, dt, ground) {
      p.life -= dt
      if (p.life <= 0) return
      const e = s.exercise
      const target = p.enemy ? s : s.enemies.find((q) => q.id === p.target)
      if (target && !p.bomb && !p.flare && (p.missile || p.target != null)) {
        if (p.enemy && e.evade > 0) p.decoy = true
        const angle = bearing(p, target)
        const tilt = Math.atan2(target.alt - p.alt, distance(p, target))
        if (p.decoy) {
          p.heading += dt * 1.85
          p.pitch -= dt * 0.49
          p.life = Math.min(p.life, 0.8)
        } else if (p.enemy) {
          p.heading += clamp(wrap(angle - p.heading), -dt * 0.62, dt * 0.62)
          p.pitch += clamp(tilt - p.pitch, -dt * 0.53, dt * 0.53)
        } else {
          p.heading = angle
          p.pitch = tilt
        }
      }
      if (p.bomb || p.flare) {
        p.alt += p.vs * dt - GRAVITY * dt * dt * 0.5
        p.vs -= dt * GRAVITY
        p.pitch = Math.atan2(p.vs, p.speed)
        Object.assign(p, move(p, p.heading, p.speed * dt))
      } else {
        p.pitch ??= 0
        Object.assign(p, move(p, p.heading, p.speed * Math.cos(p.pitch) * dt))
        p.alt += p.speed * Math.sin(p.pitch) * dt
      }
      if (p.flare) return
      const floor = ground(p)
      if (p.alt <= floor) {
        impact(s, p, floor)
        return
      }
      if (p.bomb) return
      if (p.enemy) {
        if (!p.decoy && Math.hypot(distance(p, s), s.alt - p.alt) < (p.missile ? 44 : 36)) {
          s.hp = Math.max(0, s.hp - (p.missile ? 14 : 9))
          s.heat = 0.57
          p.life = 0
          e.takingHit = 4.8
        }
        return
      }
      for (const drone of s.enemies) {
        if (drone.down || Math.abs(drone.alt - p.alt) > 97) continue
        if (Math.hypot(distance(p, drone), drone.alt - p.alt) < (target ? 78 : 44)) {
          drone.hp -= target ? 140 : 29
          p.life = 0
          e.feedback = 0.26
          e.hits++
          if (drone.hp <= 0) {
            drone.down = true
            e.kills++
            if (combatTask(s)) s.job++
            s.pending += drone.boss ? 550 : 300
            burst(s, drone)
            s.say(
              combatTask(s)
                ? '击落 ' + s.job + ' / ' + countNeeded(s)
                : '拦截成功 · 累计 ' + e.kills + ' 架',
              1.65,
            )
          }
          break
        }
      }
    }
    function step(s, dt, buttons, ground) {
      const e = s.exercise
      if (!e) return
      if (
        s.rate > 1 &&
        !buttons.fire &&
        !s.shots.length &&
        !s.explosions.length &&
        !e.intercept &&
        !e.sight
      )
        return
      for (const key of [
        'missileWait',
        'bombWait',
        'flareWait',
        'evade',
        'feedback',
        'takingHit',
        'nextWave',
        'rangeWait',
      ]) {
        if (e[key] > 0) e[key] = Math.max(0, e[key] - dt)
      }
      for (const key of ['missile', 'bomb']) {
        if (e[key + 'Refill'] > 0) {
          e[key + 'Refill'] -= dt
          if (e[key + 'Refill'] <= 0) e[key + 's'] = 6
        }
      }
      e.temperature = Math.max(0, e.temperature - dt * (buttons.fire && !e.cooling ? 0.068 : 0.37))
      if (e.temperature < 0.22) e.cooling = false
      s.heat = Math.max(0, s.heat - dt)
      s.cooldown = Math.max(0, s.cooldown - dt)
      if (!e.takingHit && s.hp > 0 && s.hp < s.maxHp) s.hp = Math.min(s.maxHp, s.hp + dt * 3)
      s.explosions = s.explosions.filter((p) => (p.life -= dt) > 0)
      if (!s.grounded && s.rate === 1) {
        const clear = s.alt - ground(s)
        if (e.intercept && !s.enemies.length && e.nextWave <= 0 && clear > 60) {
          launchWave(s, ground)
        }
        if (s.task === 6 && !e.targets.length && s.job < 4 && clear > 95 && e.rangeWait <= 0)
          setupRange(s, ground)
        if (e.sight) {
          e.aim = bombPoint(s, ground)
          if (e.targets.length) {
            let future = false
            for (const target of e.targets) {
              if (Math.abs(wrap(bearing(s, target) - s.heading)) < Math.PI * 0.52) future = true
            }
            if (!future && !s.shots.some((p) => p.bomb)) {
              e.miss += dt
              if (e.miss > 2.1) {
                e.targets = []
                e.rangeWait = 0.35
              }
            } else e.miss = 0
          }
        }
        for (const target of s.enemies) flyEnemy(s, target, dt, ground)
        const best = lock(s, dt)
        if (buttons.fire) gun(s, best)
      } else e.aim = null
      for (const p of s.shots) updateProjectile(s, p, dt, ground)
      if (s.enemies.length) {
        s.enemies = s.enemies.filter((p) => !p.down)
        if (!s.enemies.length) e.nextWave = 1.48
      }
      if (s.shots.length) s.shots = s.shots.filter((p) => p.life > 0)
      if (s.hp <= 0) s.finish(false, '机体受损 · 拦截中断')
      if (s.job >= countNeeded(s) && countNeeded(s) > 0)
        s.finish(
          true,
          s.task === 6
            ? '靶场演练完成 · ' + e.drops + ' 次投弹，命中 4 个靶心'
            : s.task === 5
              ? '拦截完成 · 已击退三波敌机'
              : '空域已安全，救援编队可以通行',
        )
    }
    return { init, guidance, step, command, bombPoint, countNeeded }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = createExercises
  else scope.AirExercises = createExercises
})(globalThis)
