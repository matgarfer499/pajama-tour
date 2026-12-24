import { PitchDetector } from "pitchy";
import { centsBetween } from "@/music/chords";

/** Low E is 82.4 Hz: this holds seven turns of it at 48 kHz. */
export const WINDOW = 4096;

export type Reading = { hz: number; cents: number; clarity: number };

/** How loud a block is, from 0 to 1. */
export function loudness(samples: Float32Array): number {
	let sum = 0;
	for (const sample of samples) sum += sample * sample;
	return Math.sqrt(sum / samples.length);
}

/** Reads one string at a time, against the note that string should give. */
export function pitchReader(sampleRate: number) {
	const detector = PitchDetector.forFloat32Array(WINDOW);
	return (samples: Float32Array, target: number): Reading | null => {
		if (loudness(samples) < 0.002) return null;
		const [found, clarity] = detector.findPitch(samples, sampleRate);
		if (clarity < 0.85 || found < 50 || found > 1100) return null;
		// A soft string can read as its own 2nd or 3rd harmonic. It cannot really be there: it would
		// have snapped long before. The other way round is not folded: a string an octave too low is
		// a slack string, and must not pass as tuned.
		const harmonic = [2, 3].find((n) => Math.abs(centsBetween(found / n, target)) < 100);
		const hz = harmonic ? found / harmonic : found;
		return { hz, cents: centsBetween(hz, target), clarity };
	};
}
