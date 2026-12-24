import { PitchDetector } from "pitchy";
import { centsBetween } from "@/music/chords";
import { loudness, SILENCE } from "./level";

/** Low E is 82.4 Hz: this holds seven turns of it at 48 kHz. */
export const WINDOW = 4096;

export type Reading = { hz: number; cents: number; clarity: number };

/** Reads one string at a time, against the note that string should give. `floor` is the room's own noise. */
export function pitchReader(sampleRate: number) {
	const detector = PitchDetector.forFloat32Array(WINDOW);
	return (samples: Float32Array, target: number, floor = SILENCE): Reading | null => {
		// A steady hum has a pitch too: only what stands out from the room is a string.
		if (loudness(samples) < floor * 2) return null;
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
