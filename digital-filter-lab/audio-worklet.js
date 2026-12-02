import "./dsp.js";

const CHUNK_SIZE = 1024;

class FilterLabProcessor extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super();
    this.configure(processorOptions);
    this.port.onmessage = event => this.configure(event.data);
  }

  configure({ filter, revision }) {
    this.filter = globalThis.FilterLabDSP.processor(filter);
    this.revision = revision;
    this.newChunk();
  }

  newChunk() {
    this.before = new Float32Array(CHUNK_SIZE);
    this.after = new Float32Array(CHUNK_SIZE);
    this.offset = 0;
  }

  process(inputs) {
    const input = inputs[0][0];
    if (!input) return true;
    for (const sample of input) {
      this.before[this.offset] = sample;
      this.after[this.offset++] = this.filter(sample);
      if (this.offset === CHUNK_SIZE) {
        this.port.postMessage(
          { before: this.before, after: this.after, revision: this.revision },
          [this.before.buffer, this.after.buffer]
        );
        this.newChunk();
      }
    }
    // The node has a connected output to keep the audio graph running.
    // Output stays silent so microphone capture cannot feed back through speakers.
    return true;
  }
}

registerProcessor("filter-lab", FilterLabProcessor);
