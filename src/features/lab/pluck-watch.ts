import { slidingWindow } from "@/shared/audio/mic";
import { loudness, pitchReader, type Reading, WINDOW } from "@/shared/audio/pitch";

export type Pluck = { cents: number; clarity: number; soundsMs: number };

/** Waits for a pluck and sums up its first second: how far from the note, and for how long it rang. */
export function pluckWatch(sampleRate: number) {
	const push = slidingWindow(WINDOW);
	const read = pitchReader(sampleRate);
	const blockMs = (1024 / sampleRate) * 1000;
	let level = 0;
	let elapsed = -1;
	let readings: Reading[] = [];

	return (block: Float32Array, target: number): Pluck | null => {
		const window = push(block);
		const now = loudness(block);
		const started = elapsed < 0 && now > 0.01 && now > level * 2;
		level = Math.max(now, level * 0.94);
		if (started) {
			elapsed = 0;
			readings = [];
			return null;
		}
		if (elapsed < 0 || !window) return null;
		elapsed += blockMs;
		// The first moment is the finger, not the string.
		const reading = elapsed > 180 ? read(window, target) : null;
		if (reading && reading.clarity > 0.9) readings.push(reading);
		if (elapsed < 1200) return null;
		elapsed = -1;
		const middle = [...readings].sort((a, b) => a.cents - b.cents)[Math.floor(readings.length / 2)];
		return {
			cents: middle ? Math.round(middle.cents * 10) / 10 : Number.NaN,
			clarity: middle ? Math.round(middle.clarity * 1000) / 1000 : 0,
			soundsMs: Math.round(readings.length * blockMs),
		};
	};
}
