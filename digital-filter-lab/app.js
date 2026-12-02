(() => {
  "use strict";

  const dsp = globalThis.FilterLabDSP;
  const charts = globalThis.FilterLabCharts;
  const get = id => document.getElementById(id);
  const simRate = 16000;
  const simSize = 32768;
  const fftSize = 8192;
  const ringSize = 65536;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const media = navigator.mediaDevices;
  const presetButtons = [...document.querySelectorAll("[data-preset]")];
  const familyButtons = [...document.querySelectorAll("[data-family]")];
  const traceButtons = [...document.querySelectorAll("[data-trace]")];

  const presets = {
    lowpass: { frequency: 120, tone: 1800, white: 24, pink: 6, cutoff: 360, high: 3000, order: 4 },
    highpass: { frequency: 440, tone: 35, white: 5, pink: 35, cutoff: 180, high: 3000, order: 4 },
    bandstop: { frequency: 50, tone: 220, white: 5, pink: 0, cutoff: 45, high: 55, order: 2 },
    bandpass: { frequency: 60, tone: 750, white: 20, pink: 7, cutoff: 300, high: 3400, order: 2 }
  };

  const drawWaveform = charts.create(get("waveform"));
  const drawSpectrum = charts.create(get("spectrum"));
  const drawResponse = charts.create(get("response"));
  const traceNames = { input: "滤波前", output: "滤波后", clean: "无噪参考" };
  const traces = { input: true, output: true, clean: false };
  const ringInput = new Float32Array(ringSize);
  const ringOutput = new Float32Array(ringSize);
  let ringPosition = 0;
  let ringLength = 0;
  let rate = simRate;
  let micRate;
  let source = "sim";
  let family = "iir";
  let activePreset = "lowpass";
  let filter;
  let config;
  let revision = 0;
  let noise = dsp.noises(simSize);
  let cleanSim;
  let inputSim;
  let outputSim;
  let frame;
  let heldFrame = null;
  let pendingUpdate = 0;
  let capture = null;
  let listedMicrophones = [];
  let deviceListRevision = 0;
  let frozen = false;
  let lastMicDraw = 0;
  let playbackContext;
  let playing = null;
  let playbackRevision = 0;

  const waveforms = {
    sine: phase => Math.sin(dsp.TAU * phase),
    square: phase => phase < 0.5 ? 1 : -1,
    triangle: phase => 1 - 4 * Math.abs(phase - 0.5),
    saw: phase => 2 * phase - 1
  };

  function resetRing() {
    ringLength = 0;
    ringPosition = 0;
    lastMicDraw = 0;
  }

  function readConfig() {
    return {
      family,
      shape: get("filter-shape").value,
      low: get("cutoff").valueAsNumber,
      high: get("cutoff-high").valueAsNumber,
      order: Number(get("order").value),
      taps: get("taps").valueAsNumber
    };
  }

  function updatePresetButtons() {
    for (const button of presetButtons) button.setAttribute("aria-pressed", button.dataset.preset === activePreset);
  }

  function updateControls() {
    const band = get("filter-shape").value.startsWith("band");
    const max = Math.floor(rate * 0.475);
    get("frequency").max = get("tone").max = Math.floor(simRate * 0.475);
    get("cutoff").max = band ? max - 1 : max;
    get("cutoff-high").max = max;
    clampField(get("cutoff"), 360);
    if (band) {
      get("cutoff-high").min = get("cutoff").valueAsNumber + 1;
      clampField(get("cutoff-high"), 3000);
    }
    get("cutoff-high-field").hidden = !band;
    get("cutoff-label").textContent = band ? "下截止" : "截止频率";
    get("order-label").textContent = band ? "原型阶数" : "阶数";
    get("filter-controls").hidden = family === "none";
    get("order-field").hidden = family !== "iir";
    get("taps-field").hidden = family !== "fir";
    get("tone-field").hidden = get("wave").value !== "dual";
    get("path-filter").textContent = family === "none" ? "直通" : family.toUpperCase();

    for (const button of familyButtons) button.setAttribute("aria-pressed", button.dataset.family === family);
    for (const id of ["amplitude", "white", "pink", "taps"]) {
      const slider = get(id);
      get(id + "-value").textContent = slider.value + (id === "taps" ? "" : "%");
      slider.style.setProperty("--slider-fill", (slider.value - slider.min) / (slider.max - slider.min) * 100 + "%");
    }
    updatePresetButtons();
  }

  function clampField(field, fallback) {
    const value = field.valueAsNumber;
    const clamped = Math.min(Number(field.max), Math.max(Number(field.min), Number.isFinite(value) ? Math.round(value) : fallback));
    if (value !== clamped) field.value = clamped;
  }

  function updateFilter() {
    config = readConfig();
    filter = dsp.design(config, rate);
    if (family === "iir") {
      get("filter-note").textContent = "巴特沃斯 · " + filter.order + " 阶 · 截止处 −3 dB";
    } else if (family === "fir") {
      const delay = (1000 * filter.order / (2 * rate)).toFixed(2);
      get("filter-note").textContent = "汉明窗 · " + filter.order + " 阶 · 群延迟 " + delay + " ms";
    } else {
      get("filter-note").textContent = "输入直接传到输出。";
    }

    revision++;
    if (capture?.node) {
      resetRing();
      capture.node.port.postMessage({ filter, revision });
    }
    renderResponse();
  }

  function simulate(regenerate) {
    const begin = simSize / 2;
    if (regenerate || !inputSim) {
      const shape = get("wave").value;
      const frequency = get("frequency").valueAsNumber;
      const tone = get("tone").valueAsNumber;
      const amplitude = get("amplitude").valueAsNumber / 100;
      const white = get("white").valueAsNumber / 100;
      const pink = get("pink").valueAsNumber / 100;
      cleanSim = new Float32Array(simSize);
      inputSim = new Float32Array(simSize);
      for (let i = 0; i < simSize; i++) {
        const time = (i - begin) / simRate;
        const cycles = frequency * time;
        const value = shape === "dual"
          ? 0.68 * Math.sin(dsp.TAU * cycles) + 0.32 * Math.sin(dsp.TAU * tone * time)
          : waveforms[shape](cycles - Math.floor(cycles));
        cleanSim[i] = amplitude * value;
        inputSim[i] = cleanSim[i] + white * noise.white[i] + pink * noise.pink[i];
      }
    }
    outputSim = Float32Array.from(inputSim, dsp.processor(filter));
    frame = analyze(inputSim.subarray(begin), outputSim.subarray(begin), cleanSim.subarray(begin));
  }

  function analyze(input, output, clean) {
    return {
      input, output, clean, rate, config,
      inputSpectrum: dsp.spectrum(input, fftSize),
      outputSpectrum: dsp.spectrum(output, fftSize),
      cleanSpectrum: clean ? dsp.spectrum(clean, fftSize) : null,
      inputRms: dsp.rms(input.subarray(-fftSize)),
      outputRms: dsp.rms(output.subarray(-fftSize))
    };
  }

  function scheduleUpdate(filterChanged, signalChanged) {
    pendingUpdate |= (filterChanged ? 1 : 0) | (signalChanged ? 2 : 0);
    if (!pendingUpdate || pendingUpdate & 4) return;
    pendingUpdate |= 4;
    requestAnimationFrame(() => {
      const flags = pendingUpdate;
      pendingUpdate = 0;
      updateControls();
      if (flags & 1) updateFilter();
      if (source === "sim") simulate(Boolean(flags & 2));
      renderFrame();
    });
  }

  function applyPreset(key) {
    const preset = presets[key];
    activePreset = key;
    family = "iir";
    get("filter-shape").value = key;
    get("cutoff").value = preset.cutoff;
    get("cutoff-high").value = preset.high;
    get("order").value = preset.order;
    get("wave").value = "dual";
    get("amplitude").value = 80;
    for (const key of ["frequency", "tone", "white", "pink"]) get(key).value = preset[key];
    scheduleUpdate(true, true);
  }

  function frequencyAxis(settings = config, sampleRate = rate) {
    const xMax = sampleRate / 2;
    const xTicks = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]
      .filter(value => value < xMax);
    xTicks.push(xMax);
    return {
      xMin: 5, xMax, xTicks, log: true, formatX: charts.axisFrequency, formatY: value => String(value),
      markers: settings.family === "none" ? [] : settings.shape.startsWith("band") ? [settings.low, settings.high] : [settings.low]
    };
  }

  function renderResponse() {
    const axis = frequencyAxis();
    const exact = axis.markers.filter(value => value >= axis.xMin);
    if (config.shape === "bandstop" && config.family === "iir") {
      const edgeProduct = Math.tan(Math.PI * config.low / rate) * Math.tan(Math.PI * config.high / rate);
      const center = rate / Math.PI * Math.atan(Math.sqrt(edgeProduct));
      if (center >= axis.xMin) exact.push(center);
    }
    const positions = Array.from({ length: 701 }, (_, k) => axis.xMin * (axis.xMax / axis.xMin) ** (k / 700));
    positions.push(...exact);
    positions.sort((a, b) => a - b);
    const read = frequency => dsp.db(dsp.response(filter, frequency, rate));
    drawResponse({
      ...axis, yMin: -80, yMax: 9, yTicks: [-80, -60, -40, -20, 0],
      series: [{ key: "response", label: "增益", positions, values: positions.map(read), read }]
    });
  }

  function renderFrame() {
    const span = Number(get("time-span").value);
    const frameRate = frame?.rate ?? rate;
    const step = 1000 / frameRate;
    const length = Math.round(span / step);
    const timeSeries = [];
    const spectrumSeries = [];
    const spectrumStep = frameRate / fftSize;
    let peak = 0;
    let spectrumPeak = 0;

    if (frame) {
      for (const [key, label] of Object.entries(traceNames)) {
        if (!frame[key]) continue;
        const samples = source === "sim" ? frame[key].subarray(0, length + 1) : frame[key].subarray(-length - 1);
        for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
        if (!traces[key]) continue;
        timeSeries.push({ key, label, values: samples, start: 0, step });
        const spectrum = frame[key + "Spectrum"];
        for (const value of spectrum) spectrumPeak = Math.max(spectrumPeak, value);
        spectrumSeries.push({ key, label, values: spectrum, start: 0, step: spectrumStep });
      }
    }

    const magnitude = 10 ** Math.floor(Math.log10(Math.max(peak, 0.01)));
    const range = Math.max(0.01, magnitude * 0.5 * Math.ceil(2.2 * peak / magnitude));
    const empty = !frame && source === "mic" ? capture ? "等待音频数据…" : "开启麦克风后显示波形" : "";
    drawWaveform({
      xMin: 0, xMax: span, xTicks: Array.from({ length: 6 }, (_, k) => k * span / 5),
      yMin: -range, yMax: range, yTicks: [-range, -range / 2, 0, range / 2, range],
      formatX: charts.timeLabel, formatY: value => value === 0 ? "0" : String(Number(value.toFixed(3))),
      series: timeSeries, empty
    });
    drawSpectrum({
      ...frequencyAxis(frame?.config, frameRate), yMin: -100, yMax: Math.max(5, spectrumPeak + 2),
      yTicks: [-100, -80, -60, -40, -20, 0],
      series: spectrumSeries, empty
    });
    get("input-rms").textContent = frame ? frame.inputRms.toFixed(3) : "—";
    get("output-rms").textContent = frame ? frame.outputRms.toFixed(3) : "—";
    const change = frame && frame.inputRms > 0 ? dsp.db(frame.outputRms / frame.inputRms) : null;
    get("level-delta").textContent = change === null ? "—" : (change > 0.05 ? "+" : "") + (Math.abs(change) < 0.05 ? "0.0" : change.toFixed(1)) + " dB";
    get("capture-hold").hidden = source !== "mic" || heldFrame === null;
  }

  function displaySource(status) {
    const microphone = source === "mic";
    get("source-sim").setAttribute("aria-pressed", !microphone);
    get("source-mic").setAttribute("aria-pressed", microphone);
    get("simulation-controls").hidden = microphone;
    get("microphone-controls").hidden = !microphone;
    get("listen-controls").hidden = microphone;
    get("freeze").hidden = !capture?.node;
    get("audio-message").hidden = true;
    get("source-status").classList.toggle("microphone", Boolean(capture?.node));
    get("source-status").querySelector("b").textContent = status ?? (microphone ? heldFrame ? "麦克风已暂停" : "麦克风待机" : "模拟信号");
    get("sample-rate").textContent = microphone && !micRate ? "— kHz" : rate / 1000 + " kHz";
    get("mic-toggle").textContent = capture ? capture.node ? "暂停麦克风" : "取消开启" : heldFrame ? "继续采集" : "开启麦克风";
    get("mic-device").disabled = Boolean(capture && !capture.node);
    traceButtons.find(button => button.dataset.trace === "clean").hidden = microphone;
  }

  function selectSource(next) {
    if (source === next) return;
    stopPlayback();
    if (capture) stopMicrophone();
    source = next;
    rate = next === "mic" ? micRate ?? simRate : simRate;
    frame = next === "mic" ? heldFrame : null;
    if (frame) get("mic-message").textContent = "已保留暂停时的波形和频谱。继续采集时应用当前滤波设置。";
    displaySource();
    updateControls();
    updateFilter();
    if (next === "sim") simulate(true);
    if (next === "mic") refreshMicrophones();
    renderFrame();
  }

  function setFrozen(paused) {
    frozen = paused;
    const button = get("freeze");
    button.textContent = paused ? "继续画面" : "暂停画面";
    button.setAttribute("aria-pressed", paused);
    if (!paused) lastMicDraw = 0;
  }

  function snapshot(ring) {
    const length = Math.min(ringLength, Math.max(fftSize, Math.round(0.25 * rate) + 1));
    const values = new Float32Array(length);
    const start = (ringPosition + ringSize - length) % ringSize;
    const end = Math.min(start + length, ringSize);
    values.set(ring.subarray(start, end));
    if (end - start < length) values.set(ring.subarray(0, length - (end - start)), end - start);
    return values;
  }

  function receiveAudio({ before, after, revision: blockRevision }) {
    if (blockRevision !== revision) return;
    ringInput.set(before, ringPosition);
    ringOutput.set(after, ringPosition);
    ringPosition = (ringPosition + before.length) % ringSize;
    ringLength = Math.min(ringSize, ringLength + before.length);
    const now = performance.now();
    if (frozen || now - lastMicDraw < 80) return;
    lastMicDraw = now;
    frame = analyze(snapshot(ringInput), snapshot(ringOutput));
    heldFrame = null;
    renderFrame();
  }

  function stopMicrophone(message) {
    const session = capture;
    capture = null;
    if (source === "mic" && frame) heldFrame = frame;
    session?.stream?.getTracks().forEach(track => track.stop());
    if (session?.node) {
      session.node.port.onmessage = null;
      session.node.disconnect();
      session.input.disconnect();
    }
    if (session && session.context.state !== "closed") session.context.close().catch(() => {});
    const holdMessage = "已保留暂停时的波形和频谱。继续采集时应用当前滤波设置。";
    get("mic-message").textContent = message ? message + (heldFrame ? " " + holdMessage : "")
      : heldFrame ? holdMessage : "麦克风已暂停。";
    setFrozen(false);
    resetRing();
    displaySource();
    renderFrame();
  }

  async function refreshMicrophones() {
    const revision = ++deviceListRevision;
    let devices;
    try {
      devices = await media?.enumerateDevices?.() ?? [];
    } catch {
      return [];
    }
    const microphones = devices.filter(device => device.kind === "audioinput" && device.label
      && device.deviceId && device.deviceId !== "default" && device.deviceId !== "communications");
    if (revision === deviceListRevision) {
      listedMicrophones = microphones;
      const menu = get("mic-device");
      const selected = menu.value;
      const previousLabel = menu.selectedOptions[0]?.label;
      const options = microphones.map(device => new Option(device.label, device.deviceId));
      if (selected !== "auto" && selected !== "default" && !microphones.some(device => device.deviceId === selected)) {
        options.push(new Option(previousLabel, selected));
      }
      menu.replaceChildren(new Option("自动优先 USB 麦克风", "auto"), new Option("系统默认麦克风", "default"), ...options);
      menu.value = selected;
    }
    return microphones;
  }

  const usbMicrophones = devices => devices.filter(device => /usb/i.test(device.label));

  async function acquireMicrophone(session, deviceId) {
    const audio = { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false };
    if (deviceId) audio.deviceId = { exact: deviceId };
    const stream = await media.getUserMedia({ audio });
    if (capture !== session) {
      stream.getTracks().forEach(track => track.stop());
      return null;
    }
    session.stream?.getTracks().forEach(track => track.stop());
    session.stream = stream;
    return stream;
  }

  async function startMicrophone() {
    if (location.protocol === "file:" || !window.isSecureContext || !media?.getUserMedia || !AudioContextClass) {
      get("mic-message").textContent = "请用 HTTPS 或 http://localhost 打开本页，然后允许麦克风权限。";
      return;
    }

    let session;
    const choice = get("mic-device").value;
    try {
      const context = new AudioContextClass();
      session = { context };
      capture = session;
      displaySource("正在请求麦克风");
      get("mic-message").textContent = "请在浏览器的权限弹窗中选择允许。";
      await context.resume();
      if (capture !== session) return;
      const knownUsb = choice === "auto" ? usbMicrophones(listedMicrophones) : [];
      if (knownUsb.length > 1) {
        stopMicrophone("检测到多个 USB 麦克风，请在输入设备中选择。");
        return;
      }
      const deviceId = choice === "auto" ? knownUsb[0]?.deviceId : choice === "default" ? undefined : choice;
      let stream = await acquireMicrophone(session, deviceId);
      if (!stream) return;
      // Browsers can withhold device names until the first stream is authorized.
      const devices = await refreshMicrophones();
      if (capture !== session) return;
      if (choice === "auto" && !deviceId) {
        const availableUsb = usbMicrophones(devices);
        if (availableUsb.length > 1) {
          stopMicrophone("检测到多个 USB 麦克风，请在输入设备中选择。");
          return;
        }
        const usb = availableUsb[0];
        if (usb && stream.getAudioTracks()[0]?.getSettings().deviceId !== usb.deviceId) {
          stream = await acquireMicrophone(session, usb.deviceId);
          if (!stream) return;
        }
      }
      await context.audioWorklet.addModule("./audio-worklet.js");
      if (capture !== session) return;
      rate = micRate = context.sampleRate;
      updateControls();
      updateFilter();
      const input = context.createMediaStreamSource(stream);
      const node = new AudioWorkletNode(context, "filter-lab", {
        channelCount: 1, channelCountMode: "explicit", processorOptions: { filter, revision }
      });
      session.input = input;
      session.node = node;
      node.port.onmessage = event => receiveAudio(event.data);
      node.onprocessorerror = () => {
        if (capture === session) stopMicrophone("实时音频处理已中断，请重新开启麦克风。");
      };
      for (const track of stream.getAudioTracks()) {
        track.addEventListener("ended", () => {
          if (capture === session) stopMicrophone("麦克风已断开。");
        }, { once: true });
      }
      input.connect(node).connect(context.destination);
      displaySource("麦克风采集中");
      const label = stream.getAudioTracks()[0]?.label;
      get("mic-message").textContent = (label ? "正在使用 " + label + "。" : "正在采集语音。")
        + " 点击暂停麦克风可保留波形。";
      renderFrame();
    } catch (error) {
      if (session && capture !== session) return;
      const messages = {
        NotAllowedError: "麦克风权限未开启，请在浏览器的站点设置中允许访问。",
        NotFoundError: "未找到可用的麦克风，请检查设备连接。",
        OverconstrainedError: "选定的麦克风已不可用，请检查连接或重新选择输入设备。",
        NotReadableError: "无法读取麦克风，请检查设备连接或是否被其他应用占用。"
      };
      stopMicrophone(messages[error.name] ?? "无法启动实时音频，请在独立浏览器标签页中重试。");
    }
  }

  function stopPlayback() {
    playbackRevision++;
    if (playing) {
      playing.node.onended = null;
      playing.node.stop();
      playing = null;
    }
    get("listen-input").innerHTML = '<span aria-hidden="true">▸</span> 听输入';
    get("listen-output").innerHTML = '<span aria-hidden="true">▸</span> 听输出';
  }

  async function listen(key) {
    const alreadyPlaying = playing?.key === key;
    stopPlayback();
    if (alreadyPlaying || !frame) return;
    const attempt = playbackRevision;
    get("audio-message").hidden = true;
    try {
      playbackContext ??= new AudioContextClass();
      await playbackContext.resume();
      if (attempt !== playbackRevision || source !== "sim") return;
      const samples = frame[key];
      const buffer = playbackContext.createBuffer(1, samples.length, simRate);
      const channel = buffer.getChannelData(0);
      let peak = 1;
      for (const comparison of [frame.input, frame.output]) {
        for (const sample of comparison) peak = Math.max(peak, Math.abs(sample));
      }
      for (let i = 0; i < samples.length; i++) {
        const fade = Math.min(1, i / 160, (samples.length - 1 - i) / 160);
        channel[i] = 0.65 * fade * samples[i] / peak;
      }
      const node = playbackContext.createBufferSource();
      node.buffer = buffer;
      node.connect(playbackContext.destination);
      node.start();
      playing = { node, key };
      get("listen-" + key).textContent = "■ 停止试听";
      node.onended = () => {
        if (playing?.node !== node) return;
        playing = null;
        stopPlayback();
      };
    } catch {
      if (attempt !== playbackRevision) return;
      get("audio-message").textContent = "当前浏览器无法播放音频。";
      get("audio-message").hidden = false;
    }
  }

  for (const button of presetButtons) button.addEventListener("click", () => applyPreset(button.dataset.preset));
  for (const button of familyButtons) {
    button.addEventListener("click", () => {
      if (family === button.dataset.family) return;
      family = button.dataset.family;
      activePreset = null;
      scheduleUpdate(true, false);
    });
  }
  for (const button of traceButtons) {
    button.addEventListener("click", () => {
      const key = button.dataset.trace;
      traces[key] = !traces[key];
      button.setAttribute("aria-pressed", traces[key]);
      renderFrame();
    });
  }
  for (const id of ["wave", "frequency", "tone", "amplitude", "white", "pink", "filter-shape", "cutoff", "cutoff-high", "order", "taps"]) {
    const field = get(id);
    const isFilter = ["filter-shape", "cutoff", "cutoff-high", "order", "taps"].includes(id);
    const commit = () => {
      activePreset = null;
      scheduleUpdate(isFilter, !isFilter);
    };
    field.addEventListener("input", () => {
      if (field.type !== "number" || field.value !== "" && field.validity.valid) commit();
    });
    if (field.type === "number") {
      field.addEventListener("change", () => {
        clampField(field, Number(field.defaultValue));
        commit();
      });
      field.addEventListener("blur", () => {
        if (field.value === "" || !field.validity.valid) {
          clampField(field, Number(field.defaultValue));
          commit();
        }
      });
    }
  }

  get("new-noise").addEventListener("click", () => {
    noise = dsp.noises(simSize);
    scheduleUpdate(false, true);
  });
  get("time-span").addEventListener("change", renderFrame);
  get("source-sim").addEventListener("click", () => selectSource("sim"));
  get("source-mic").addEventListener("click", () => selectSource("mic"));
  get("mic-toggle").addEventListener("click", () => capture ? stopMicrophone() : startMicrophone());
  get("mic-device").addEventListener("change", () => {
    if (!capture?.node) return;
    stopMicrophone();
    startMicrophone();
  });
  media?.addEventListener("devicechange", () => {
    if (source === "mic") refreshMicrophones();
  });
  get("freeze").addEventListener("click", () => setFrozen(!frozen));
  get("listen-input").addEventListener("click", () => listen("input"));
  get("listen-output").addEventListener("click", () => listen("output"));
  document.addEventListener("filter-lab-view", event => {
    if (event.detail === "studio") {
      renderResponse();
      renderFrame();
    } else {
      if (capture) stopMicrophone();
      stopPlayback();
    }
  });
  document.addEventListener("filter-lab-practice", event => {
    selectSource("sim");
    const { cutoff, order, taps, algorithm } = event.detail;
    applyPreset("lowpass");
    activePreset = null;
    family = algorithm;
    get("cutoff").value = cutoff;
    get("order").value = order;
    get("taps").value = taps;
    get("pink").value = 0;
  });
  window.addEventListener("pagehide", () => {
    if (capture) stopMicrophone();
    stopPlayback();
  });

  updateControls();
  updateFilter();
  simulate(true);
  renderFrame();
})();
