(() => {
  "use strict";

  const TAU = 2 * Math.PI;
  const db = amplitude => 20 * Math.log10(Math.max(amplitude, 1e-9));

  function biquadMagnitude(section, frequency, rate) {
    const angle = TAU * frequency / rate;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const cos2 = 2 * cos * cos - 1;
    const sin2 = 2 * cos * sin;
    const [b0, b1, b2, a1, a2] = section;
    return Math.hypot(b0 + b1 * cos + b2 * cos2, b1 * sin + b2 * sin2)
      / Math.hypot(1 + a1 * cos + a2 * cos2, a1 * sin + a2 * sin2);
  }

  function butterworth({ shape, low, high, order }, rate) {
    const sections = [];
    const edge = Math.tan(Math.PI * low / rate);
    const otherEdge = Math.tan(Math.PI * high / rate);
    const band = shape === "bandpass" || shape === "bandstop";
    const bandwidth = otherEdge - edge;
    const centerSquared = edge * otherEdge;
    const center = band ? rate / Math.PI * Math.atan(Math.sqrt(centerSquared)) : 0;
    const reference = shape === "highpass" ? rate / 2 : shape === "bandpass" ? center : 0;
    const numerator = {
      lowpass: [1, 2, 1],
      highpass: [1, -2, 1],
      bandpass: [1, 0, -1],
      bandstop: [1, -2 * Math.cos(TAU * center / rate), 1]
    }[shape];

    function addSection(real, imaginary) {
      // The normalized bilinear transform maps s to (1 + s) / (1 - s).
      const denominator = (1 - real) ** 2 + imaginary ** 2;
      const zReal = (1 - real ** 2 - imaginary ** 2) / denominator;
      const zImaginary = 2 * imaginary / denominator;
      const section = [...numerator, -2 * zReal, zReal ** 2 + zImaginary ** 2];
      const gain = biquadMagnitude(section, reference, rate);
      for (let k = 0; k < 3; k++) section[k] /= gain;
      sections.push(section);
    }

    for (let k = 0; k < order / 2; k++) {
      const angle = Math.PI * (2 * k + 1) / (2 * order);
      const real = -Math.sin(angle);
      const imaginary = Math.cos(angle);
      if (!band) {
        addSection(edge * real, edge * imaginary);
        continue;
      }
      // The band transformations yield s² - product*s + center² = 0.
      // For band-stop, divide by the unit prototype pole (its conjugate).
      const productReal = bandwidth * real;
      const productImaginary = bandwidth * imaginary * (shape === "bandstop" ? -1 : 1);
      const discriminantReal = productReal ** 2 - productImaginary ** 2 - 4 * centerSquared;
      const discriminantImaginary = 2 * productReal * productImaginary;
      const magnitude = Math.hypot(discriminantReal, discriminantImaginary);
      const rootReal = Math.sqrt((magnitude + discriminantReal) / 2);
      const rootImaginary = Math.sign(discriminantImaginary) * Math.sqrt((magnitude - discriminantReal) / 2);
      addSection((productReal + rootReal) / 2, (productImaginary + rootImaginary) / 2);
      addSection((productReal - rootReal) / 2, (productImaginary - rootImaginary) / 2);
    }
    return { family: "iir", sections, order: sections.length * 2 };
  }

  function windowedFir({ shape, low, high, taps }, rate) {
    const center = (taps - 1) / 2;
    const weights = new Float64Array(taps);
    const reference = shape === "highpass" ? rate / 2 : shape === "bandpass" ? (low + high) / 2 : 0;
    const idealLowpass = (edge, offset) => offset === 0
      ? 2 * edge / rate
      : Math.sin(TAU * edge * offset / rate) / (Math.PI * offset);
    let gain = 0;
    for (let i = 0; i < taps; i++) {
      const offset = i - center;
      const lowValue = idealLowpass(low, offset);
      const unit = Number(offset === 0);
      let ideal = lowValue;
      if (shape === "highpass") ideal = unit - lowValue;
      if (shape === "bandpass") ideal = idealLowpass(high, offset) - lowValue;
      if (shape === "bandstop") ideal = unit + lowValue - idealLowpass(high, offset);
      weights[i] = ideal * (0.54 - 0.46 * Math.cos(TAU * i / (taps - 1)));
      gain += weights[i] * Math.cos(TAU * reference * offset / rate);
    }
    for (let i = 0; i < taps; i++) weights[i] /= gain;
    return { family: "fir", weights, order: taps - 1 };
  }

  function design(config, rate) {
    if (config.family === "iir") return butterworth(config, rate);
    if (config.family === "fir") return windowedFir(config, rate);
    return { family: "none", order: 0 };
  }

  function processor(filter) {
    if (filter.family === "iir") {
      const { sections } = filter;
      const state1 = new Float64Array(sections.length);
      const state2 = new Float64Array(sections.length);
      return sample => {
        for (let i = 0; i < sections.length; i++) {
          const [b0, b1, b2, a1, a2] = sections[i];
          const output = b0 * sample + state1[i];
          state1[i] = b1 * sample - a1 * output + state2[i];
          state2[i] = b2 * sample - a2 * output;
          sample = output;
        }
        return sample;
      };
    }
    if (filter.family === "fir") {
      const { weights } = filter;
      const history = new Float64Array(weights.length * 2);
      let position = weights.length;
      return sample => {
        // Duplicate the ring so the convolution can read a contiguous span.
        history[position] = history[position - weights.length] = sample;
        let output = 0;
        for (let k = 0; k < weights.length; k++) output += weights[k] * history[position - k];
        position++;
        if (position === history.length) position = weights.length;
        return output;
      };
    }
    return sample => sample;
  }

  function response(filter, frequency, rate) {
    if (filter.family === "iir") {
      return filter.sections.reduce((gain, section) => gain * biquadMagnitude(section, frequency, rate), 1);
    }
    if (filter.family === "fir") {
      const { weights, order } = filter;
      let value = weights[order / 2];
      for (let i = 1; i <= order / 2; i++) {
        value += 2 * weights[order / 2 + i] * Math.cos(TAU * frequency * i / rate);
      }
      return Math.abs(value);
    }
    return 1;
  }

  function fft(real, imaginary, inverse = false) {
    const size = real.length;
    for (let i = 1, j = 0; i < size; i++) {
      let bit = size >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        [real[i], real[j]] = [real[j], real[i]];
        [imaginary[i], imaginary[j]] = [imaginary[j], imaginary[i]];
      }
    }
    for (let width = 2; width <= size; width *= 2) {
      const angle = (inverse ? TAU : -TAU) / width;
      const stepReal = Math.cos(angle);
      const stepImaginary = Math.sin(angle);
      const half = width / 2;
      for (let start = 0; start < size; start += width) {
        let twiddleReal = 1;
        let twiddleImaginary = 0;
        for (let i = start; i < start + half; i++) {
          const j = i + half;
          const re = real[j] * twiddleReal - imaginary[j] * twiddleImaginary;
          const im = real[j] * twiddleImaginary + imaginary[j] * twiddleReal;
          real[j] = real[i] - re;
          imaginary[j] = imaginary[i] - im;
          real[i] += re;
          imaginary[i] += im;
          const nextReal = twiddleReal * stepReal - twiddleImaginary * stepImaginary;
          twiddleImaginary = twiddleReal * stepImaginary + twiddleImaginary * stepReal;
          twiddleReal = nextReal;
        }
      }
    }
    if (inverse) {
      for (let i = 0; i < size; i++) {
        real[i] /= size;
        imaginary[i] /= size;
      }
    }
  }

  function rms(samples) {
    let sum = 0;
    for (const value of samples) sum += value * value;
    return samples.length ? Math.sqrt(sum / samples.length) : 0;
  }

  function noises(size) {
    const white = Float64Array.from({ length: size }, () => (2 * Math.random() - 1) * Math.sqrt(3));
    const pink = Float64Array.from({ length: size }, () => 2 * Math.random() - 1);
    const imaginary = new Float64Array(size);
    fft(pink, imaginary);
    pink[0] = imaginary[0] = 0;
    // Multiplying FFT amplitudes by 1/sqrt(f) shapes the power as 1/f.
    for (let k = 1; k < size; k++) {
      const gain = 1 / Math.sqrt(Math.min(k, size - k));
      pink[k] *= gain;
      imaginary[k] *= gain;
    }
    fft(pink, imaginary, true);
    const scale = rms(pink);
    for (let k = 0; k < size; k++) pink[k] /= scale;
    return { white, pink };
  }

  function spectrum(samples, size) {
    const real = new Float64Array(size);
    const imaginary = new Float64Array(size);
    const available = Math.min(samples.length, size);
    const start = samples.length - available;
    let windowSum = 0;
    for (let k = 0; k < available; k++) {
      const window = 0.5 - 0.5 * Math.cos(TAU * k / available);
      real[k] = samples[start + k] * window;
      windowSum += window;
    }
    fft(real, imaginary);
    const result = new Float32Array(size / 2 + 1);
    for (let k = 0; k < result.length; k++) {
      const factor = k === 0 || k === size / 2 ? 1 : 2;
      result[k] = db(factor * Math.hypot(real[k], imaginary[k]) / Math.max(windowSum, 1));
    }
    return result;
  }

  globalThis.FilterLabDSP = { TAU, db, design, processor, response, rms, noises, spectrum };
})();
