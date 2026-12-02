(() => {
  "use strict";

  const dsp = globalThis.FilterLabDSP;
  const charts = globalThis.FilterLabCharts;
  const lessons = globalThis.FilterLabLessons;
  const get = id => document.getElementById(id);
  const sampleRate = 16000;
  const fftSize = 8192;
  const size = 2 * fftSize;
  const lowTone = 120;
  const highTone = 1800;
  const waveSpan = 35;
  const tone = (frequency, amplitude) => Float32Array.from({ length: size }, (_, i) =>
    amplitude * Math.sin(dsp.TAU * frequency * i / sampleRate)
  );
  const target = tone(lowTone, 0.544);
  const interference = tone(highTone, 0.256);
  const white = dsp.noises(size).white;
  const root = get("lesson");
  const drawLeft = charts.create(get("lesson-left"));
  const drawRight = charts.create(get("lesson-right"));
  const values = lessons.map(stage => Object.fromEntries(stage.controls.map(control => [control.key, control.value])));
  const reference = { key: "clean", label: "120 Hz 目标" };
  const inputTrace = { key: "input", label: "混合输入" };
  const outputTrace = { key: "output", label: "滤波输出" };
  const firTrace = { key: "fir", label: "FIR 输出" };
  const iirTrace = { key: "output", label: "IIR 输出" };
  let step = 0;
  let view = "lesson";
  let redraw = 0;

  const number = value => Number(value.toPrecision(10)).toString();
  const dbLabel = value => (Math.abs(value) < 0.05 ? "0.0" : value.toFixed(1).replace("-", "−")) + " dB";
  const delay = taps => ((taps - 1) * 500 / sampleRate).toFixed(2) + " ms";
  const gain = (filter, frequency) => dsp.db(dsp.response(filter, frequency, sampleRate));
  const filtered = (signal, filter) => Float32Array.from(signal, dsp.processor(filter));
  const axisNumber = value => Number(value.toFixed(3)).toString();

  function mixedSignal(noise) {
    return Float32Array.from(target, (sample, i) => sample + interference[i] + white[i] * noise / 100);
  }

  function timePlot(title, series) {
    const start = fftSize + 250;
    const length = 1 + waveSpan * sampleRate / 1000;
    const traces = series.map(({ samples, ...style }) => ({
      ...style, values: samples.subarray(start, start + length), start: 0, step: 1000 / sampleRate
    }));
    const range = Math.max(0.8, Math.ceil(5 * Math.max(...traces.map(trace =>
      trace.values.reduce((peak, value) => Math.max(peak, Math.abs(value)), 0)
    ))) / 5);
    return {
      title, series: traces, xMin: 0, xMax: waveSpan, xTicks: [0, 7, 14, 21, 28, 35],
      yMin: -range, yMax: range, yTicks: [-range, -range / 2, 0, range / 2, range],
      formatX: charts.timeLabel, formatY: axisNumber
    };
  }

  function frequencyPlot(title, series, markers, yMin = -80) {
    return {
      title, series, markers, log: true, xMin: 15, xMax: sampleRate / 2,
      xTicks: [15, 50, 120, 300, 600, 1800, 4000, 8000],
      yMin, yMax: 8, yTicks: Array.from({ length: 1 - yMin / 20 }, (_, i) => yMin + 20 * i),
      formatX: charts.axisFrequency, formatY: String
    };
  }

  function responseTrace(filter, style, markers = []) {
    const positions = Array.from({ length: 501 }, (_, i) => 15 * (sampleRate / 30) ** (i / 500));
    positions.push(...markers.filter(frequency => frequency >= 15 && frequency <= sampleRate / 2));
    positions.sort((a, b) => a - b);
    const read = frequency => gain(filter, frequency);
    return { ...style, positions, read, values: positions.map(read) };
  }

  function design(family, settings) {
    return dsp.design({ family, shape: "lowpass", low: settings.cutoff, high: 4000, taps: settings.taps, order: settings.order }, sampleRate);
  }

  function firCoefficients(filter) {
    const rows = [];
    for (let i = 0; i < filter.weights.length; i += 6) {
      rows.push([...filter.weights.subarray(i, i + 6)].map(number).join(", "));
    }
    return {
      label: "按 b[0] 到 b[M−1] 排列。依次乘以 x[n] 到 x[n−M+1] 后求和。",
      text: "b = [\n  " + rows.join(",\n  ") + "\n]"
    };
  }

  function iirCoefficients(filter) {
    return {
      label: "每行是一节的 [b₀, b₁, b₂, a₁, a₂]。从第一行开始依次代入二阶差分式。",
      text: filter.sections.map(section => "[" + section.map(number).join(", ") + "]").join("\n")
    };
  }

  function comparisonWave(title, input, outputs) {
    return timePlot(title, [
      { ...inputTrace, samples: input },
      ...outputs.map(({ filter, ...trace }) => ({ ...trace, samples: filtered(input, filter) }))
    ]);
  }

  const demos = {
    signal(settings, input) {
      const left = timePlot("时域波形", [{ ...inputTrace, samples: input }, { ...reference, samples: target }]);
      const right = frequencyPlot("FFT 频谱（dBFS）", [{
        ...inputTrace, values: dsp.spectrum(input, fftSize), start: 0, step: sampleRate / fftSize
      }], [lowTone, highTone], -100);
      return { left, right, legend: [inputTrace, reference], reads: [
        ["目标频率", "120 Hz"], ["干扰频率", "1800 Hz"], ["FFT 频点间隔", (sampleRate / fftSize).toFixed(2) + " Hz"]
      ] };
    },
    average({ taps }, input) {
      const filter = { family: "fir", weights: new Float64Array(taps).fill(1 / taps), order: taps - 1 };
      const nullFrequency = sampleRate / taps;
      const markers = [nullFrequency];
      return {
        left: comparisonWave("移动平均前后", input, [{ ...outputTrace, filter }]),
        right: frequencyPlot("移动平均幅频响应（dB）", [responseTrace(filter, outputTrace, markers)], markers),
        legend: [inputTrace, outputTrace],
        reads: [["每个权重", "1/" + taps], ["第一个零点", nullFrequency.toFixed(1) + " Hz"],
          ["1800 Hz 增益", dbLabel(gain(filter, highTone))], ["群延迟", delay(taps)]],
        coefficients: firCoefficients(filter)
      };
    },
    window(settings, input) {
      const filter = design("fir", settings);
      const { cutoff, taps } = settings;
      const ideal = { key: "clean", label: "理想低通" };
      const idealCurve = {
        ...ideal, positions: [15, cutoff, cutoff, sampleRate / 2],
        values: [0, 0, -80, -80], read: frequency => frequency <= cutoff ? 0 : -180
      };
      return {
        left: comparisonWave("窗函数 FIR 滤波前后", input, [{ ...outputTrace, filter }]),
        right: frequencyPlot("FIR 与理想低通的幅频响应（dB）", [idealCurve, responseTrace(filter, outputTrace, [cutoff])], [cutoff]),
        legend: [inputTrace, outputTrace, ideal],
        reads: [["中心系数 b[D]", filter.weights[(taps - 1) / 2].toFixed(5)],
          ["设计截止处增益", dbLabel(gain(filter, cutoff))], ["1800 Hz 增益", dbLabel(gain(filter, highTone))],
          ["群延迟", delay(taps)]],
        coefficients: firCoefficients(filter)
      };
    },
    feedback({ pole }) {
      const p = pole / 100;
      const filter = { family: "iir", sections: [[1 - p, 0, 0, -p, 0]], order: 1 };
      const process = dsp.processor(filter);
      const response = Float32Array.from({ length: 65 }, (_, i) => process(Number(i === 0)));
      const impulse = { key: "output", label: "冲激响应" };
      const peak = 1 - p;
      const cosCorner = p ? (4 * p - 1 - p * p) / (2 * p) : -Infinity;
      const corner = Math.abs(cosCorner) <= 1 ? sampleRate * Math.acos(cosCorner) / dsp.TAU : null;
      const markers = corner === null ? [] : [corner];
      return {
        left: {
          title: "单位脉冲输入后的输出 h[n]", xMin: 0, xMax: 64, xTicks: [0, 16, 32, 48, 64],
          yMin: 0, yMax: 1.12 * peak, yTicks: [0, peak / 2, peak],
          formatX: value => value + " 点", formatY: axisNumber, formatCursorX: value => "n = " + Math.round(value),
          series: [{ ...impulse, values: response, start: 0, step: 1, stems: true, read: x => response[Math.round(x)] }]
        },
        right: frequencyPlot("一阶 IIR 幅频响应（dB）", [responseTrace(filter, outputTrace, markers)], markers),
        legend: [impulse],
        reads: [["新样本权重 1−p", peak.toFixed(2)], ["第 10 点 h[10]", response[10].toFixed(5)],
          ["半功率点", corner === null ? "频带内未达到" : corner.toFixed(1) + " Hz"]],
        coefficients: {
          label: "将当前 p 和 1−p 代入差分式及传递函数。",
          text: "y[n] = " + peak.toFixed(2) + " x[n] + " + p.toFixed(2) + " y[n−1]\n"
            + "H(z) = " + peak.toFixed(2) + " / (1 − " + p.toFixed(2) + " z⁻¹)"
        }
      };
    },
    butterworth(settings, input) {
      const filter = design("iir", settings);
      const { cutoff } = settings;
      return {
        left: comparisonWave("巴特沃斯 IIR 滤波前后", input, [{ ...outputTrace, filter }]),
        right: frequencyPlot("巴特沃斯幅频响应（dB）", [responseTrace(filter, outputTrace, [cutoff])], [cutoff]),
        legend: [inputTrace, outputTrace],
        reads: [["预畸变 Ω꜀", (2 * sampleRate * Math.tan(Math.PI * cutoff / sampleRate)).toFixed(1) + " rad/s"],
          ["二阶节数量", filter.sections.length], ["设计截止处增益", dbLabel(gain(filter, cutoff))],
          ["1800 Hz 增益", dbLabel(gain(filter, highTone))]],
        coefficients: iirCoefficients(filter)
      };
    },
    compare(settings, input) {
      const fir = design("fir", settings);
      const iir = design("iir", settings);
      const { cutoff, taps } = settings;
      const markers = [lowTone, cutoff, highTone];
      const firResult = [gain(fir, lowTone), gain(fir, highTone)];
      const iirResult = [gain(iir, lowTone), gain(iir, highTone)];
      const result = ([pass, stop]) => Math.abs(pass) <= 1 && stop <= -40 ? "达标" : "待调整";
      return {
        left: comparisonWave("同一输入的三条波形", input, [{ ...firTrace, filter: fir }, { ...iirTrace, filter: iir }]),
        right: frequencyPlot("FIR / IIR 幅频响应（dB）",
          [responseTrace(fir, firTrace, markers), responseTrace(iir, iirTrace, markers)], markers),
        legend: [inputTrace, firTrace, iirTrace],
        reads: [
          ["FIR · 120 / 1800 Hz", firResult.map(dbLabel).join(" / "), result(firResult)],
          ["IIR · 120 / 1800 Hz", iirResult.map(dbLabel).join(" / "), result(iirResult)],
          ["FIR 群延迟", delay(taps)]
        ]
      };
    }
  };

  function renderDemo() {
    const stage = lessons[step];
    const settings = values[step];
    const demo = demos[stage.id](settings, mixedSignal(settings.noise ?? 24));
    for (const [id, model, draw] of [
      ["lesson-left", demo.left, drawLeft], ["lesson-right", demo.right, drawRight]
    ]) {
      get(id + "-title").textContent = model.title;
      get(id).setAttribute("aria-label", model.title);
      draw(model);
    }
    get("lesson-traces").innerHTML = demo.legend.map(trace =>
      '<span><i class="lesson-swatch swatch-' + trace.key + '"></i>' + trace.label + '</span>'
    ).join("");
    const metrics = demo.reads.map(([name, value, result]) => {
      const block = document.createElement("div");
      const term = document.createElement("dt");
      const readout = document.createElement("dd");
      term.textContent = name;
      readout.textContent = value;
      if (result) {
        const badge = document.createElement("span");
        badge.className = result === "达标" ? "readout-pass" : "readout-review";
        badge.textContent = result;
        readout.append(" ", badge);
      }
      block.append(term, readout);
      return block;
    });
    get("lesson-readouts").replaceChildren(...metrics);
    get("lesson-coefficients").hidden = !demo.coefficients;
    get("coefficient-description").textContent = demo.coefficients?.label ?? "";
    get("coefficient-values").value = demo.coefficients?.text ?? "";
  }

  function openStep(index, moveFocus = true) {
    if (redraw) cancelAnimationFrame(redraw);
    redraw = 0;
    step = index;
    const stage = lessons[step];
    for (const [id, text] of [
      ["lesson-title", stage.title], ["lesson-problem", stage.problem],
      ["lesson-approach", stage.approach], ["lesson-task", stage.task],
      ["lesson-explanation", stage.explanation], ["lesson-limitation", stage.limitation]
    ]) get(id).textContent = text;
    get("lesson-math").innerHTML = stage.math.map(([description, equation]) =>
      '<li><p>' + description + '</p><div class="equation">' + equation + '</div></li>'
    ).join("");
    get("lesson-controls").innerHTML = stage.controls.map(control => {
      const value = values[step][control.key];
      const display = control.format ? control.format(value) : value + (control.unit ?? "");
      return '<label class="lesson-slider" for="lesson-' + control.key + '"><span class="slider-label"><span>'
        + control.label + '</span><output for="lesson-' + control.key + '">' + display + '</output></span>'
        + '<input type="range" id="lesson-' + control.key + '" data-control="' + control.key
        + '" min="' + control.min + '" max="' + control.max + '" step="' + control.step + '" value="' + value
        + '" style="--slider-fill:' + (100 * (value - control.min) / (control.max - control.min)) + '%"></label>';
    }).join("");
    get("lesson-coefficients").open = false;
    get("lesson-progress").textContent = (step + 1) + " / " + lessons.length;
    get("lesson-progress-bar").value = step + 1;
    [...get("lesson-steps").children].forEach((button, index) => {
      if (index === step) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    get("previous-lesson").disabled = step === 0;
    get("next-lesson").textContent = step === lessons.length - 1 ? "进入自由实验 →" : "下一步 →";
    for (const type of ["fir", "iir"]) {
      get("lesson-practice-" + type).hidden = stage.practice !== type && stage.practice !== "compare";
    }
    renderDemo();
    if (moveFocus) {
      get("lesson-title").focus({ preventScroll: true });
      get("lesson-title").scrollIntoView({ block: "start" });
    }
  }

  function showView(next) {
    if (view === next) return;
    view = next;
    root.hidden = next !== "lesson";
    for (const id of ["studio", "source-status", "studio-path"]) get(id).hidden = next !== "studio";
    get("show-lesson").setAttribute("aria-pressed", next === "lesson");
    get("show-studio").setAttribute("aria-pressed", next === "studio");
    get("hero-copy").textContent = next === "lesson"
      ? "从去噪问题出发，亲手推导 FIR 与 IIR，再用波形和频响检验每一步。"
      : "调节模拟信号或接入麦克风，对比滤波前后的波形与频谱。";
    document.dispatchEvent(new CustomEvent("filter-lab-view", { detail: next }));
  }

  function enterStudio() {
    showView("studio");
    window.scrollTo(0, 0);
    get("show-studio").focus({ preventScroll: true });
  }

  get("lesson-steps").replaceChildren(...lessons.map((stage, index) => {
    const button = document.createElement("button");
    const number = document.createElement("span");
    number.textContent = String(index + 1).padStart(2, "0");
    number.setAttribute("aria-hidden", "true");
    button.type = "button";
    button.append(number, stage.name);
    button.addEventListener("click", () => openStep(index));
    return button;
  }));

  get("lesson-controls").addEventListener("input", event => {
    const input = event.target;
    if (!input.dataset.control) return;
    const control = lessons[step].controls.find(item => item.key === input.dataset.control);
    const value = input.valueAsNumber;
    values[step][control.key] = value;
    input.style.setProperty("--slider-fill", 100 * (value - control.min) / (control.max - control.min) + "%");
    input.labels[0].querySelector("output").textContent = control.format ? control.format(value) : value + (control.unit ?? "");
    if (!redraw) redraw = requestAnimationFrame(() => {
      redraw = 0;
      renderDemo();
    });
  });
  get("show-lesson").addEventListener("click", () => showView("lesson"));
  get("show-studio").addEventListener("click", () => showView("studio"));
  get("previous-lesson").addEventListener("click", () => openStep(step - 1));
  get("next-lesson").addEventListener("click", () => step === lessons.length - 1 ? enterStudio() : openStep(step + 1));
  for (const algorithm of ["fir", "iir"]) {
    get("lesson-practice-" + algorithm).addEventListener("click", () => {
      const { cutoff, taps = 101, order = 4 } = values[step];
      document.dispatchEvent(new CustomEvent("filter-lab-practice", { detail: { cutoff, taps, order, algorithm } }));
      enterStudio();
    });
  }
  openStep(0, false);
  if (location.hash === "#studio") showView("studio");
})();
