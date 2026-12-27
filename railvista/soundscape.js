/* Procedural railway ambience. The joints and steam beat are measured in
   metres; a stopped train cannot produce a rolling cadence. No music files. */
window.RailSound = class {
  constructor() {
    this.enabled = false
    this.ctx = null
    this.silent = true
    this.ringing = false
    this.joint = 0
    this.steam = 0
    this.last = 0
    this.nextStorm = 0
    this.lastType = ''
    this.utterance = null
    this.voice = null
    // Use only locally installed Chinese voices. Empty or asynchronous
    // browser voice lists leave all station messages available as text.
    const synth = window.speechSynthesis
    if (synth) {
      const select = () => {
        const local = synth.getVoices().filter((x) => x.localService && /^zh(-|_)/i.test(x.lang))
        this.voice =
          local.find((x) => /^zh(-|_)CN$/i.test(x.lang)) ||
          local.find((x) => /^zh-Hans/i.test(x.lang)) ||
          null
      }
      synth.addEventListener?.('voiceschanged', select)
      select()
    }
  }
  cancelSpeech() {
    if (!this.utterance) return
    this.utterance = null
    window.speechSynthesis?.cancel()
  }
  announce(text) {
    if (
      prefs.state.announce !== 'voice' ||
      !this.enabled ||
      !prefs.state.volume ||
      !this.voice ||
      !this.voice.localService ||
      !window.SpeechSynthesisUtterance
    )
      return false
    this.cancelSpeech()
    const utterance = new SpeechSynthesisUtterance(text)
    this.utterance = utterance
    utterance.lang = this.voice.lang
    utterance.voice = this.voice
    utterance.rate = 1.08
    utterance.volume = prefs.state.volume * 0.0083
    utterance.onend = utterance.onerror = () => {
      if (this.utterance === utterance) this.utterance = null
    }
    window.speechSynthesis.speak(utterance)
    return true
  }
  start() {
    if (!this.ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return false
      const c = (this.ctx = new Audio())
      const master = (this.master = c.createGain())
      master.gain.value = 0
      const limiter = c.createDynamicsCompressor()
      limiter.threshold.value = -13
      limiter.knee.value = 8
      limiter.ratio.value = 6
      master.connect(limiter)
      limiter.connect(c.destination)
      const low = (this.low = c.createBiquadFilter())
      low.type = 'lowpass'
      low.frequency.value = 7200
      low.connect(master)
      const space = (this.space = c.createGain())
      const delay = c.createDelay(0.48)
      delay.delayTime.value = 0.168
      space.connect(delay)
      delay.connect(master)
      const bounce = c.createGain()
      bounce.gain.value = 0.31
      delay.connect(bounce)
      bounce.connect(delay)
      low.connect(space)
      this.noise = c.createBuffer(1, Math.round(c.sampleRate * 3.7), c.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const start = (type, freq, q = 0.67) => {
        const shape = c.createBiquadFilter(),
          volume = c.createGain()
        volume.gain.value = 0
        shape.type = type === 'band' ? 'bandpass' : 'lowpass'
        shape.Q.value = q
        shape.frequency.value = freq
        const src =
          type === 'sine' || type === 'triangle' ? c.createOscillator() : c.createBufferSource()
        if ('buffer' in src) {
          src.buffer = this.noise
          src.loop = true
          src.start(0, Math.random() * 2.98)
        } else {
          src.type = type
          src.frequency.value = freq
          src.start()
        }
        src.connect(shape)
        shape.connect(volume)
        volume.connect(low)
        return { node: src, filter: shape.frequency, volume: volume.gain }
      }
      this.rolling = start('band', 114, 0.86)
      this.wind = start('band', 555, 0.43)
      this.motor = start('triangle', 83)
      this.hiss = start('band', 2500, 1.31)
      this.whine = start('sine', 216)
      this.rain = start('band', 2400, 0.52)
      this.rush = start('band', 440, 0.63)
      this.steamJet = start('band', 1150, 0.66)
      this.hornVoices = Array.from({ length: 5 }, (_, i) =>
        start(i < 2 ? 'triangle' : 'sine', 500 + i * 21),
      )
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
    this.enabled = true
    return true
  }
  set(active) {
    if (active) return this.start()
    this.enabled = false
    this.horn(false)
    this.mute(true)
    return false
  }
  mute(off) {
    this.silent = off
    if (off) this.cancelSpeech()
    if (this.ctx)
      this.master.gain.setTargetAtTime(
        off ? 0 : prefs.state.volume * 0.0078,
        this.ctx.currentTime,
        0.078,
      )
  }
  horn(down, trip) {
    if (down && !this.enabled && !this.start()) return
    if (!this.ctx) return
    if (this.ringing === down) return
    this.ringing = down
    const t = this.ctx.currentTime
    const steam = trip?.train.type === 'steam',
      train = trip?.train.type === 'emu'
    const freqs = steam
      ? [344, 415, 549, 691, 831]
      : train
        ? [392, 473, 784, 946, 1176]
        : [286, 372, 572, 744, 858]
    for (const [i, line] of this.hornVoices.entries()) {
      const f = freqs[i]
      line.volume.cancelScheduledValues(t)
      if (down) {
        line.node.frequency.cancelScheduledValues(t)
        line.node.frequency.setValueAtTime(f * 0.921, t)
        line.node.frequency.setTargetAtTime(f, t, 0.036 + 0.01 * i)
        line.filter.value = f * 3
      } else line.node.frequency.setTargetAtTime(line.node.frequency.value * 0.946, t, 0.115)
      line.volume.setTargetAtTime(
        down ? [0.143, 0.103, 0.049, 0.036, 0.018][i] : 0,
        t,
        down ? 0.048 : 0.11,
      )
    }
    this.steamJet.volume.setTargetAtTime(down ? (steam ? 0.127 : 0.043) : 0, t, 0.043)
  }
  hit(freq, amplitude, duration, lag = 0, q = 0.99, tone = false) {
    if (!this.enabled || !this.ctx || this.silent) return
    const c = this.ctx,
      start = c.currentTime + lag
    const src = tone ? c.createOscillator() : c.createBufferSource()
    const f = c.createBiquadFilter(),
      amp = c.createGain()
    f.type = 'bandpass'
    f.frequency.value = freq
    f.Q.value = q
    if (tone) {
      src.frequency.setValueAtTime(freq, start)
      src.frequency.exponentialRampToValueAtTime(freq * 0.85, start + duration)
    } else src.buffer = this.noise
    src.connect(f)
    f.connect(amp)
    amp.connect(this.low)
    amp.gain.setValueAtTime(0.00001, start)
    amp.gain.linearRampToValueAtTime(amplitude, start + Math.min(0.007, duration * 0.13))
    amp.gain.exponentialRampToValueAtTime(0.00001, start + duration)
    src.start(start)
    src.stop(start + duration + 0.015)
  }
  event(type) {
    if (type === 'arrived' || type === 'opening' || type === 'closing') {
      this.hit(1168, 0.34, 1)
      this.hit(132, 0.38, 0.24, type === 'closing' ? 0.56 : 0.16)
    }
    if (type === 'passing') {
      this.hit(167, 0.99, 2.4)
      this.hit(890, 0.316, 1.9)
    }
    if (type === 'click') {
      this.hit(470, 0.19, 0.132)
      this.hit(112, 0.14, 0.135, 0, 0.86, true)
    }
    if (type === 'snapshot') {
      this.hit(1087, 0.35, 0.086)
      this.hit(3400, 0.16, 0.17, 0.114)
    }
  }
  update(t, view, light, paused) {
    if (!this.ctx || !this.enabled) return
    if (paused !== this.silent) this.mute(paused)
    if (paused) return
    const now = this.ctx.currentTime
    if (now - this.last < 0.026) return
    this.last = now
    const type = t.train.type,
      isSteam = type === 'steam',
      diesel = type === 'diesel',
      speed = t.v
    const night = light.night,
      jet = t.power,
      rolling = Rail.clamp(speed / 42, 0, 1)
    const amt = Rail.clamp(speed / 5, 0, 1)
    const pass = Math.abs(t.reverseD - t.d)
    const distance = view.cam.position.distanceTo(view.train.head.position)
    const cabin = view.effective === 1 || view.effective === 2
    const far = Rail.clamp(1 - distance / 225, 0.09, 1)
    const scale = cabin ? 0.72 : far
    const set = (param, value, decay = 0.11) => param.setTargetAtTime(value, now, decay)
    set(this.low.frequency, cabin ? 1800 : 6800)
    set(this.space.gain, 0.072 + 0.51 * light.tunnel)
    set(this.master.gain, prefs.state.volume * 0.0078)
    set(this.rolling.filter, 58 + rolling * 124)
    set(this.rolling.volume, amt * (0.238 + 0.475 * rolling) * scale)
    set(this.wind.filter, 290 + 489 * rolling)
    set(this.wind.volume, (0.024 + rolling * 0.139) * (cabin ? 0.5 : 1))
    set(this.rain.volume, (t.wet ? 0.197 : light.wind * 0.115) * (1 - light.tunnel))
    set(
      this.hiss.volume,
      t.brake * amt * 0.192 +
        (isSteam
          ? 0.037 + (t.exhaust > 0 || t.pressure > 14.62 ? 0.36 : 0) + (t.feed > 0 ? 0.091 : 0)
          : 0),
    )
    set(this.rush.volume, 0.65 * Math.max(0, 1 - pass / 148) ** 2)
    const motor = diesel ? 47 + jet * 42 : isSteam ? 49 : 41 + speed * 4.8
    set(this.motor.filter, motor * 4)
    set(this.motor.node.frequency, motor)
    set(this.motor.volume, (isSteam ? 0.019 : diesel ? 0.16 : 0.04) * (0.49 + jet * 0.41) * scale)
    set(this.whine.node.frequency, diesel ? motor * 2.13 : 211 + speed * 9)
    set(this.whine.filter, 1380)
    set(this.whine.volume, isSteam ? 0.002 : (0.011 + 0.027 * jet) * scale * amt)
    if (this.lastType !== type || Math.abs(t.d - this.joint) > 50) {
      this.joint = t.d
      this.steam = t.d
      this.lastType = type
    }
    if (t.d - this.joint > 12.5) {
      this.joint += 12.5
      for (const lag of [0, Math.min(0.152, 2.18 / Math.max(speed, 1))]) {
        this.hit(204, 0.653 * amt * scale, 0.196, lag, 1.66)
        this.hit(1132, 0.198 * amt * scale, 0.124, lag, 1.14)
        this.hit(78, 0.127 * amt * scale, 0.157, lag, 0.76, true)
      }
    }
    if (isSteam && t.d - this.steam > 2.49) {
      this.steam += 2.49
      this.hit(
        368 + speed * 6,
        0.89 * (0.28 + jet * 0.49) * scale,
        Math.min(0.57, 4.8 / Math.max(1, speed)),
      )
      this.hit(117, 0.206 * scale, 0.217)
    }
    if (light.flash > 0.2 && now > this.nextStorm) {
      this.hit(76, 1.43, 3.47, 0.452, 0.67)
      this.hit(162, 0.728, 2.55, 0.833, 0.82)
      this.nextStorm = now + 5
    }
  }
}
