/** The bytes of a mono 16-bit WAV file from the mic's blocks. */
export function wav(blocks: Float32Array[], sampleRate: number): ArrayBuffer {
	const length = blocks.reduce((sum, block) => sum + block.length, 0);
	const view = new DataView(new ArrayBuffer(44 + length * 2));
	const text = (at: number, value: string) => {
		for (let i = 0; i < value.length; i++) view.setUint8(at + i, value.charCodeAt(i));
	};
	text(0, "RIFF");
	view.setUint32(4, 36 + length * 2, true);
	text(8, "WAVEfmt ");
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true);
	view.setUint16(22, 1, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * 2, true);
	view.setUint16(32, 2, true);
	view.setUint16(34, 16, true);
	text(36, "data");
	view.setUint32(40, length * 2, true);
	let at = 44;
	for (const block of blocks) {
		for (const sample of block) {
			view.setInt16(at, Math.max(-1, Math.min(1, sample)) * 0x7fff, true);
			at += 2;
		}
	}
	return view.buffer;
}
