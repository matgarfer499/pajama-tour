/** A synthetic guitar for the fake microphone. Written outside the repo: it holds no audio files. */
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { wav } from "../src/features/lab/wav.ts";
import { type Chord, hertz, notesOf } from "../src/music/chords.ts";
import { render } from "../src/shared/audio/string.ts";

const RATE = 48000;

type Note = { at: number; hz: number; seconds: number };
function mix(length: number, notes: Note[]): Float32Array {
	const sound = new Float32Array(Math.floor(length * RATE));
	for (const { at, hz, seconds } of notes) {
		const from = Math.floor(at * RATE);
		render(hz, RATE, seconds).forEach((sample, i) => {
			if (from + i < sound.length) sound[from + i] = (sound[from + i] ?? 0) + sample * 0.25;
		});
	}
	return sound;
}

/** The 6th string plucked every two seconds, `cents` away from its note. */
const lowE = (cents: number) =>
	mix(
		24,
		Array.from({ length: 12 }, (_, i) => ({
			at: i * 2,
			hz: hertz(40) * 2 ** (cents / 1200),
			seconds: 1.9,
		})),
	);
export const slackE = () => lowE(-30);
export const tunedE = () => lowE(0);

/** The two chords in turn, one strum a second, after `quiet` seconds. */
const inTurn = (pair: [Chord, Chord], strums: number, quiet: number) =>
	mix(
		quiet + strums + 2,
		Array.from({ length: strums }, (_, turn) => pair[turn % 2] as Chord).flatMap((chord, turn) =>
			notesOf(chord).map((midi, i) => ({
				at: quiet + turn + i * 0.012,
				hz: hertz(midi),
				seconds: 1.05,
			})),
		),
	);
/** 21 strums: 20 changes. */
export const changes = () => inTurn(["A", "D"], 21, 2);
export const minute = () => inTurn(["Em", "Am"], 40, 1);

let folder: string | undefined;
export function guitar(name: string, sound: () => Float32Array): string {
	const key = `E2E_GUITAR_${name}`;
	// Playwright reads its config once per process: the first one writes the file for all.
	const made = process.env[key];
	if (made) return made;
	folder ??= mkdtempSync(join(tmpdir(), "pajama-guitar-"));
	const file = join(folder, `${name}.wav`);
	writeFileSync(file, Buffer.from(bytes(sound())));
	process.env[key] = file;
	return file;
}

const bytes = (sound: Float32Array) => wav([sound], RATE);
