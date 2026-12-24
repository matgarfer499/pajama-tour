/**
 * Counts changes between two expected chords by ear: finds each strum and asks which of the two it
 * sounds more like. It never says which finger failed. Whether it works through an iPhone's mic is
 * what /laboratorio is there to find out (docs/plan.md, Phase 1).
 */
import { type Chord, hertz, notesOf } from "@/music/chords";
import { attackWatch, farSofter, loudness } from "./level";

const LOW = 40;
const HIGH = 88;

/** Strength of one frequency in the samples (Goertzel), with a Hann window. */
function strength(samples: Float32Array, hz: number, sampleRate: number): number {
	const turn = (2 * Math.PI * hz) / sampleRate;
	const k = 2 * Math.cos(turn);
	const step = (2 * Math.PI) / (samples.length - 1);
	let a = 0;
	let b = 0;
	for (let i = 0; i < samples.length; i++) {
		const next = (samples[i] ?? 0) * (0.5 - 0.5 * Math.cos(step * i)) + k * a - b;
		b = a;
		a = next;
	}
	return Math.sqrt(Math.max(0, a * a + b * b - k * a * b));
}

const unit = (vector: number[]) => {
	const size = Math.hypot(...vector) || 1;
	return vector.map((x) => x / size);
};
const likeness = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * (b[i] ?? 0), 0);

/** The 12 pitch classes of what sounds, compressed so one loud string does not hide the rest. */
export function pitchClasses(samples: Float32Array, sampleRate: number): number[] {
	const classes = new Array<number>(12).fill(0);
	for (let midi = LOW; midi <= HIGH; midi++) {
		classes[midi % 12] = (classes[midi % 12] ?? 0) + strength(samples, hertz(midi), sampleRate);
	}
	return unit(classes.map(Math.sqrt));
}

/** What a chord should look like: its own notes and their first harmonics. */
function template(chord: Chord): number[] {
	const classes = new Array<number>(12).fill(0);
	for (const note of notesOf(chord)) {
		for (const [semitones, weight] of [
			[0, 1],
			[12, 0.6],
			[19, 0.3],
			[24, 0.2],
		] as const) {
			const at = (note + semitones) % 12;
			classes[at] = (classes[at] ?? 0) + weight;
		}
	}
	return unit(classes.map(Math.sqrt));
}

export type Heard = { chord: Chord; margin: number; changed: boolean };

/** Listening starts once the strum has gone through all the strings. */
const AFTER = 0.2;
const LISTEN = 0.2;

export function changeCounter(pair: readonly [Chord, Chord], sampleRate: number) {
	const [first, second] = [template(pair[0]), template(pair[1])];
	const wanted = Math.round((AFTER + LISTEN) * sampleRate);
	const kept = Math.round(LISTEN * sampleRate);
	const struck = attackWatch();
	const tooSoft = farSofter();
	let since: Float32Array[] | null = null;
	let last: Chord | null = null;
	let changes = 0;

	return {
		get changes() {
			return changes;
		},
		/** Takes the sound in blocks, in order. Answers once per strum it understood. */
		hear(block: Float32Array): Heard | null {
			const strum = struck(block);
			if (!since) {
				if (strum) since = [block.slice()];
				return null;
			}
			since.push(block.slice());
			const size = since.reduce((sum, part) => sum + part.length, 0);
			if (size < wanted) return null;

			const all = new Float32Array(size);
			let at = 0;
			for (const part of since) {
				all.set(part, at);
				at += part.length;
			}
			since = null;
			const heard = all.subarray(size - kept);
			if (tooSoft(loudness(heard))) return null;
			const classes = pitchClasses(heard, sampleRate);
			const margin = likeness(classes, first) - likeness(classes, second);
			// Too close to call: a muted strum, a knock, a voice. Better to miss it than to make it up.
			if (Math.abs(margin) < 0.03) return null;
			const chord = margin > 0 ? pair[0] : pair[1];
			const changed = last !== null && chord !== last;
			if (changed) changes++;
			last = chord;
			return { chord, margin: Math.abs(margin), changed };
		},
	};
}
