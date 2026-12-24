import { describe, expect, it } from "vitest";
import { type Chord, hertz, notesOf, OPEN } from "@/music/chords";
import { changeCounter } from "./changes";
import { noiseFloor } from "./level";
import { pitchReader, WINDOW } from "./pitch";
import { render } from "./string";

/** The same "noise" on every run. */
function seeded(seed: number) {
	let state = seed;
	return () => {
		state = (state * 1664525 + 1013904223) % 4294967296;
		return state / 4294967296;
	};
}

describe("the tuner's ear", () => {
	for (const sampleRate of [44100, 48000]) {
		it(`reads every string within 5 cents at ${sampleRate} Hz`, () => {
			const read = pitchReader(sampleRate);
			for (const note of OPEN) {
				const target = hertz(note);
				for (const off of [-50, -20, -6, 0, 6, 20, 50]) {
					const sound = render(target * 2 ** (off / 1200), sampleRate, 1, seeded(note));
					const start = Math.floor(sampleRate * 0.3);
					const reading = read(sound.slice(start, start + WINDOW), target);
					expect(reading, `note ${note}, ${off} cents`).not.toBeNull();
					expect(Math.abs((reading?.cents ?? 99) - off)).toBeLessThan(5);
				}
			}
		});
	}

	it("a string an octave too low is not called tuned", () => {
		const target = hertz(64);
		const sound = render(target / 2, 48000, 1, seeded(1));
		const reading = pitchReader(48000)(sound.slice(9600, 9600 + WINDOW), target);
		expect(reading?.cents).toBeLessThan(-1100);
	});

	it("silence and noise read as nothing", () => {
		const read = pitchReader(48000);
		const random = seeded(3);
		expect(read(new Float32Array(WINDOW), 82.4)).toBeNull();
		expect(
			read(
				Float32Array.from({ length: WINDOW }, () => random() * 0.2 - 0.1),
				82.4,
			),
		).toBeNull();
	});
});

/** What the reader says of a sound that comes in blocks, as from the mic: one answer per 2048 samples. */
function listenTo(sound: Float32Array, target: number, rate = 48000) {
	const read = pitchReader(rate);
	const floor = noiseFloor(rate);
	const heard: (number | null)[] = [];
	for (let at = 0; at + 1024 <= sound.length; at += 1024) {
		const quiet = floor(sound.subarray(at, at + 1024));
		if (at % 2048 || at < WINDOW) continue;
		heard.push(read(sound.slice(at + 1024 - WINDOW, at + 1024), target, quiet)?.cents ?? null);
	}
	return heard;
}

describe("a far or soft guitar", () => {
	for (const [softer, share] of [
		[30, 0.9],
		[100, 0.6],
	] as const) {
		it(`every string is read most of the time ${softer} times softer than a close one`, () => {
			for (const note of OPEN) {
				const random = seeded(note);
				const string = render(hertz(note), 48000, 2.2, random);
				// A moment of silence first: that is how the app learns the room.
				const quiet = 9600;
				const sound = Float32Array.from(
					{ length: quiet + string.length },
					(_, i) => (string[i - quiet] ?? 0) / softer + (random() - 0.5) * 0.0002,
				);
				const heard = listenTo(sound, hertz(note)).slice(Math.ceil(quiet / 2048));
				const good = heard.filter((cents) => cents !== null && Math.abs(cents) < 6);
				expect(good.length / heard.length, `note ${note}`).toBeGreaterThan(share);
			}
		});
	}

	it("a steady hum is not a string: a soft one never, a loud one not for long", () => {
		const hum = (level: number) =>
			listenTo(
				Float32Array.from(
					{ length: 48000 * 12 },
					(_, i) => level * Math.SQRT2 * Math.sin((2 * Math.PI * 100 * i) / 48000),
				),
				hertz(45),
			);
		expect(hum(0.0015).every((cents) => cents === null)).toBe(true);
		expect(
			hum(0.004)
				.slice(-40)
				.every((cents) => cents === null),
		).toBe(true);
	});
});

describe("counting changes", () => {
	const rate = 48000;
	/** A take: one strum per chord named, evenly spaced, with the strings ringing on and room noise. */
	function take(chords: Chord[], gap: number, { level = 0.15, stagger = 0.012, soft = 1 } = {}) {
		const random = seeded(7);
		const sound = Float32Array.from(
			{ length: Math.floor(rate * (chords.length * gap + 1)) },
			() => (random() - 0.5) * 0.002 * Math.min(1, level / 0.03),
		);
		chords.forEach((chord, turn) => {
			notesOf(chord).forEach((note, i) => {
				const from = Math.floor(rate * (0.3 + turn * gap + i * stagger));
				const string = render(hertz(note), rate, Math.min(2, gap * 1.15), random);
				for (let k = 0; k < string.length && from + k < sound.length; k++) {
					sound[from + k] =
						(sound[from + k] ?? 0) + (string[k] ?? 0) * level * (turn % 3 === 1 ? soft : 1);
				}
			});
		});
		return sound;
	}
	function count(pair: [Chord, Chord], sound: Float32Array) {
		const counter = changeCounter(pair, rate);
		for (let i = 0; i + 1024 <= sound.length; i += 1024) counter.hear(sound.subarray(i, i + 1024));
		return counter.changes;
	}

	for (const pair of [
		["A", "D"],
		["D", "E"],
		["Em", "Am"],
	] as [Chord, Chord][]) {
		it(`counts 20 changes ${pair.join("–")}, at 30 and at 60 a minute`, () => {
			const chords = Array.from({ length: 21 }, (_, i) => pair[i % 2] as Chord);
			for (const gap of [2, 1]) {
				const changes = count(pair, take(chords, gap));
				expect(changes, `${60 / gap} a minute`).toBeGreaterThanOrEqual(18);
				expect(changes).toBeLessThanOrEqual(22);
			}
		});
		it(`counts ${pair.join("–")} with a slow thumb, far away and one strum in three soft`, () => {
			const chords = Array.from({ length: 21 }, (_, i) => pair[i % 2] as Chord);
			for (const how of [
				{ level: 0.03, stagger: 0.05, soft: 0.4 },
				{ level: 0.01, stagger: 0.03, soft: 0.4 },
			]) {
				const changes = count(pair, take(chords, 1, how));
				expect(changes, JSON.stringify(how)).toBeGreaterThanOrEqual(18);
				expect(changes).toBeLessThanOrEqual(22);
			}
		});
		it(`${pair[1]} on the television is no change while ${pair[0]} is strummed`, () => {
			const guitar = take(new Array<Chord>(11).fill(pair[0]), 2);
			const television = take(new Array<Chord>(22).fill(pair[1]), 1);
			const sound = guitar.map((sample, i) => sample + (television[i] ?? 0) * 0.03);
			expect(count(pair, sound)).toBeLessThanOrEqual(2);
		});
		it(`does not invent changes when ${pair[0]} is strummed 20 times`, () => {
			const chords = new Array<Chord>(20).fill(pair[0]);
			expect(count(pair, take(chords, 1))).toBeLessThanOrEqual(2);
		});
	}
});
