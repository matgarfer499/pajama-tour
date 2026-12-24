// Hands the mic's sound to the page in blocks of 1024 samples. Plain JS and served as it is: an
// AudioWorklet loads its own file and shares nothing with the page's code.
class MicBlocks extends AudioWorkletProcessor {
	constructor() {
		super();
		this.block = new Float32Array(1024);
		this.at = 0;
	}

	process(inputs) {
		const input = inputs[0]?.[0];
		if (!input) return true;
		for (const sample of input) {
			this.block[this.at++] = sample;
			if (this.at === this.block.length) {
				this.port.postMessage(this.block, [this.block.buffer]);
				this.block = new Float32Array(1024);
				this.at = 0;
			}
		}
		return true;
	}
}

registerProcessor("mic-blocks", MicBlocks);
