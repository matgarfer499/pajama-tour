/**
 * A plucked nylon-like string (Karplus-Strong): a burst of noise going round a delay line that
 * dulls it a little on each turn.
 */
export function pluckedString(
	hz: number,
	sampleRate: number,
	seconds = 2.4,
	random: () => number = Math.random,
): { samples: Float32Array<ArrayBuffer>; rate: number } {
	// Averaging two samples delays half a sample more, so the loop is that much shorter.
	const period = Math.max(2, Math.round(sampleRate / hz - 0.5));
	const samples = new Float32Array(Math.floor(sampleRate * seconds));
	let soft = 0;
	let mean = 0;
	for (let i = 0; i < period; i++) {
		soft = soft * 0.55 + (random() * 2 - 1) * 0.45;
		samples[i] = soft;
		mean += soft / period;
	}
	// A burst that is not centred would leave a thump under the note.
	for (let i = 0; i < period; i++) samples[i] = (samples[i] ?? 0) - mean;
	for (let i = period; i < samples.length; i++) {
		const older = samples[i - period - 1] ?? 0;
		samples[i] = ((samples[i - period] ?? 0) + older) * 0.5 * 0.997;
	}
	// The loop is a whole number of samples long: playing it at `rate` lands on the exact pitch.
	return { samples, rate: hz / (sampleRate / (period + 0.5)) };
}

/** The string as it sounds when played at `rate`: for the tests and nothing else in the app. */
export function render(hz: number, sampleRate: number, seconds: number, random?: () => number) {
	const { samples, rate } = pluckedString(hz, sampleRate, seconds * 1.1, random);
	return Float32Array.from({ length: Math.floor(sampleRate * seconds) }, (_, i) => {
		const at = i * rate;
		const floor = Math.floor(at);
		const a = samples[floor] ?? 0;
		return a + ((samples[floor + 1] ?? 0) - a) * (at - floor);
	});
}
