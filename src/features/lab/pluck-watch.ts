import { attackWatch, farSofter, loudness, noiseFloor } from "@/shared/audio/level";
import { slidingWindow } from "@/shared/audio/mic";
import { pitchReader, type Reading, WINDOW } from "@/shared/audio/pitch";

export type Pluck = {
	cents: number;
	clarity: number;
	soundsMs: number;
	/** How loud the string got and how loud the room is, from 0 to 1. */
	peak: number;
	floor: number;
};

/** Waits for a pluck and sums up its first second: how far from the note, and for how long it rang. */
export function pluckWatch(sampleRate: number) {
	const push = slidingWindow(WINDOW);
	const read = pitchReader(sampleRate);
	const blockMs = (1024 / sampleRate) * 1000;
	const struck = attackWatch();
	const tooSoft = farSofter();
	const floorOf = noiseFloor(sampleRate);
	let peak = 0;
	let elapsed = -1;
	let readings: Reading[] = [];

	return (block: Float32Array, target: number): Pluck | null => {
		const window = push(block);
		const floor = floorOf(block);
		// A chair or a voice in the next room is not a pluck.
		const attack = struck(block) && loudness(block) > floor * 4;
		if (elapsed < 0 && attack) {
			elapsed = 0;
			peak = loudness(block);
			readings = [];
			return null;
		}
		if (elapsed < 0 || !window) return null;
		elapsed += blockMs;
		peak = Math.max(peak, loudness(block));
		// The first moment is the finger, not the string.
		const reading = elapsed > 180 ? read(window, target, floor) : null;
		if (reading && reading.clarity > 0.9) readings.push(reading);
		if (elapsed < 1200) return null;
		elapsed = -1;
		if (tooSoft(peak)) return null;
		const middle = [...readings].sort((a, b) => a.cents - b.cents)[Math.floor(readings.length / 2)];
		return {
			cents: middle ? Math.round(middle.cents * 10) / 10 : Number.NaN,
			clarity: middle ? Math.round(middle.clarity * 1000) / 1000 : 0,
			soundsMs: Math.round(readings.length * blockMs),
			peak: Number(peak.toPrecision(2)),
			floor: Number(floor.toPrecision(2)),
		};
	};
}
