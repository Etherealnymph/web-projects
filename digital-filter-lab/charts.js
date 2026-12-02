(() => {
  "use strict";

  const colors = { input: "#b995ff", output: "#76edc8", clean: "#e0d2ed", response: "#76edc8", fir: "#f4b67f" };
  const font = '11px "Cascadia Code", Consolas, monospace';
  const labelColor = "#a99ab9";
  const timeLabel = value => value.toFixed(value % 1 ? 1 : 0) + " ms";
  const frequencyLabel = value => value >= 1000
    ? (value / 1000).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " kHz"
    : value.toFixed(Number.isInteger(value) ? 0 : 1) + " Hz";
  const axisFrequency = value => value >= 1000 ? Number((value / 1000).toFixed(1)) + "k" : value;

  function create(canvas) {
    const context = canvas.getContext("2d");
    let model;
    let pointer = null;

    function draw() {
      if (!model) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const scale = window.devicePixelRatio || 1;
      const pixelsWide = Math.round(width * scale);
      const pixelsHigh = Math.round(height * scale);
      if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
      if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
      context.setTransform(pixelsWide / width, 0, 0, pixelsHigh / height, 0, 0);
      context.clearRect(0, 0, width, height);

      const left = 39;
      const right = width - 13;
      const top = 13;
      const bottom = height - 26;
      const plotWidth = right - left;
      const plotHeight = bottom - top;
      const { xMin, xMax, yMin, yMax, log, series } = model;
      const fromX = x => {
        const fraction = (x - left) / plotWidth;
        return log ? xMin * (xMax / xMin) ** fraction : xMin + fraction * (xMax - xMin);
      };
      const toX = x => left + plotWidth * (log
        ? Math.log(x / xMin) / Math.log(xMax / xMin)
        : (x - xMin) / (xMax - xMin));
      const toY = y => bottom - plotHeight * (y - yMin) / (yMax - yMin);

      context.font = font;
      context.textBaseline = "middle";
      for (const y of model.yTicks) {
        const position = toY(y);
        line(left, position, right, position, y === 0 ? "#524565" : "#2d253d");
        context.fillStyle = labelColor;
        context.textAlign = "right";
        context.fillText(model.formatY(y), left - 7, position);
      }

      let lastLabel = -Infinity;
      for (const x of model.xTicks) {
        const position = toX(x);
        line(position, top, position, bottom, "#2d253d");
        if (position - lastLabel < (log ? 32 : 36) && x !== xMax) continue;
        if (x !== xMax && right - position < 31) continue;
        context.fillStyle = labelColor;
        context.textAlign = x === xMin ? "left" : x === xMax ? "right" : "center";
        context.fillText(model.formatX(x), position, bottom + 14);
        lastLabel = position;
      }
      line(left, top, left, bottom, "#453951");
      line(left, bottom, right, bottom, "#453951");

      context.save();
      context.beginPath();
      context.rect(left, top - 1, plotWidth, plotHeight + 2);
      context.clip();
      for (const marker of model.markers ?? []) {
        context.setLineDash([4, 4]);
        const x = toX(marker);
        line(x, top, x, bottom, "#8975a6");
      }
      context.setLineDash([]);
      for (const trace of series) {
        const { values, start, step, positions } = trace;
        let active = false;
        context.beginPath();
        for (let i = 0; i < values.length; i++) {
          const x = positions ? positions[i] : start + i * step;
          if (x < xMin) continue;
          if (x > xMax) break;
          const px = toX(x);
          const py = toY(Math.max(yMin, values[i]));
          if (trace.stems) {
            context.moveTo(px, toY(0));
            context.lineTo(px, py);
            context.moveTo(px - 1.8, py);
            context.lineTo(px + 1.8, py);
          } else if (active) context.lineTo(px, py);
          else context.moveTo(px, py);
          active = true;
        }
        const color = colors[trace.key];
        context.strokeStyle = color;
        context.lineWidth = trace.key === "output" || trace.key === "response" ? 1.65 : 1.1;
        context.globalAlpha = trace.key === "input" ? 0.77 : 1;
        context.lineJoin = "round";
        context.setLineDash(trace.key === "clean" ? [4, 3] : []);
        if (trace.key === "response" && active) {
          context.save();
          context.lineTo(right, bottom);
          context.lineTo(left, bottom);
          context.closePath();
          const gradient = context.createLinearGradient(0, top, 0, bottom);
          gradient.addColorStop(0, "#76edc82f");
          gradient.addColorStop(1, "#76edc800");
          context.fillStyle = gradient;
          context.fill();
          context.restore();
          context.beginPath();
          trace.positions.forEach((position, index) => {
            const y = toY(Math.max(yMin, values[index]));
            if (index === 0) context.moveTo(toX(position), y);
            else context.lineTo(toX(position), y);
          });
        }
        context.stroke();
      }
      context.restore();

      if (model.empty) {
        context.font = "12px system-ui, sans-serif";
        context.textAlign = "center";
        context.fillStyle = labelColor;
        context.fillText(model.empty, (left + right) / 2, (top + bottom) / 2);
      }

      if (series.length && pointer && pointer.x >= left && pointer.x <= right && pointer.y >= top && pointer.y <= bottom) {
        const x = fromX(pointer.x);
        line(pointer.x, top, pointer.x, bottom, "#8d809c");
        const cursorLabel = model.formatCursorX ?? (log ? frequencyLabel : timeLabel);
        const readings = [{ text: cursorLabel(x), color: "#f2edf8" }];
        for (const trace of series) {
          const value = valueAt(trace, x);
          if (!Number.isFinite(value)) continue;
          readings.push({ text: trace.label + "  " + value.toFixed(log ? 1 : 3) + (log ? " dB" : ""), color: colors[trace.key] });
          if (value >= yMin && value <= yMax) {
            context.beginPath();
            context.arc(pointer.x, toY(value), 3, 0, 2 * Math.PI);
            context.fillStyle = colors[trace.key];
            context.fill();
          }
        }
        context.font = "11px system-ui, sans-serif";
        const boxWidth = Math.max(...readings.map(item => context.measureText(item.text).width)) + 18;
        const boxHeight = readings.length * 16 + 10;
        const boxX = pointer.x + boxWidth + 9 < right ? pointer.x + 9 : Math.max(left, pointer.x - boxWidth - 9);
        context.fillStyle = "#21192fee";
        context.fillRect(boxX, top + 5, boxWidth, boxHeight);
        context.strokeStyle = "#5a4a71";
        context.strokeRect(boxX + 0.5, top + 5.5, boxWidth - 1, boxHeight - 1);
        context.textAlign = "left";
        readings.forEach((item, i) => {
          context.fillStyle = item.color;
          context.fillText(item.text, boxX + 9, top + 18 + 16 * i);
        });
      }
    }

    function line(x1, y1, x2, y2, color) {
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.strokeStyle = color;
      context.lineWidth = 1;
      context.stroke();
    }

    canvas.addEventListener("pointermove", event => {
      pointer = { x: event.offsetX, y: event.offsetY };
      draw();
    });
    canvas.addEventListener("pointerleave", () => {
      pointer = null;
      draw();
    });
    new ResizeObserver(draw).observe(canvas);
    return data => {
      model = data;
      draw();
    };
  }

  function valueAt(trace, x) {
    if (trace.read) return trace.read(x);
    const index = (x - trace.start) / trace.step;
    if (index < 0 || index > trace.values.length) return NaN;
    const lower = Math.min(Math.floor(index), trace.values.length - 1);
    const higher = Math.min(lower + 1, trace.values.length - 1);
    return trace.values[lower] + (trace.values[higher] - trace.values[lower]) * (index - lower);
  }

  globalThis.FilterLabCharts = { create, timeLabel, axisFrequency };
})();
