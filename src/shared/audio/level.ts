/** How loud things are, and when a string is struck. Phones, rooms and hands differ by more than ten times, so nothing here is a fixed level. */

/** Below this there is no sound, only the numbers a mic gives in silence. */
export const SILENCE = 0.0001;

/** How loud a block is, from 0 to 1. */
export function loudness(samples: Float32Array): number {
	let sum = 0;
	for (const sample of samples) sum += sample * sample;
	return Math.sqrt(sum / samples.length);
}

/** How fast the floor believes that a louder background is here to stay: 1.5 dB a second. */
const RISE_PER_SECOND = 10 ** (1.5 / 20);

/** Follows how loud the room is with nobody playing. Takes every block, in order. */
export function noiseFloor(sampleRate: number) {
	let floor = SILENCE;
	return (block: Float32Array): number => {
		const rise = RISE_PER_SECOND ** (block.length / sampleRate);
		floor = Math.min(floor * rise, Math.max(SILENCE, loudness(block)));
		return floor;
	};
}

const FAINT = 0.0008;
const JUMP = 1.4;
/** Blocks to look back: a slow thumb takes a tenth of a second to cross the strings. */
const BACK = 6;

/**
 * Says when a string is struck. It looks at how fast the sound changes instead of how loud it is: a
 * finger leaving a string is bright, and a string already ringing is not, so a soft strum is heard
 * over the one before. Takes every block, in order.
 */
export function attackWatch() {
	let recent: number[] = [];
	let last = 0;
	return (block: Float32Array): boolean => {
		const steps = new Float32Array(block.length);
		block.forEach((sample, i) => {
			steps[i] = sample - last;
			last = sample;
		});
		const now = loudness(steps);
		const struck = recent.length > 0 && loudness(block) > FAINT && now > Math.min(...recent) * JUMP;
		recent = [...recent, now].slice(-BACK);
		return struck;
	};
}
