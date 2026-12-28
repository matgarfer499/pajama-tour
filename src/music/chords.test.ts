import { expect, it } from "vitest";
import { CHORDS, notesOf, pitchOf, shapeOf, split, stringsOf } from "./chords.ts";
import { nameOf } from "./names.ts";

it("a taught chord has a finger exactly where a string is pressed, and on one string only", () => {
	for (const chord of CHORDS) {
		const strings = stringsOf(chord);
		for (const { finger, fret, string } of strings)
			expect(finger > 0, `${chord}, string ${string}`).toBe(fret > 0);
		const used = strings.flatMap(({ finger }) => (finger ? [finger] : []));
		expect(new Set(used).size, chord).toBe(used.length);
	}
});

/** What each kind of chord is made of, in semitones from its root. */
const MADE_OF: Record<string, number[]> = {
	"": [0, 4, 7],
	m: [0, 3, 7],
	"7": [0, 4, 7, 10],
	m7: [0, 3, 7, 10],
	maj7: [0, 4, 7, 11],
	sus2: [0, 2, 7],
	sus4: [0, 5, 7],
	"7sus4": [0, 5, 7, 10],
	add9: [0, 2, 4, 7],
	"5": [0, 7],
	dim: [0, 3, 6],
	m7b5: [0, 3, 6, 10],
	aug: [0, 4, 8],
};
const ROOTS = ["C", "C#", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const pitches = (chord: string) => new Set(notesOf(chord).map((midi) => midi % 12));

it("every shape sounds the notes of its chord, all but the fifth at least", () => {
	for (const root of ROOTS)
		for (const [kind, steps] of Object.entries(MADE_OF)) {
			const chord = root + kind;
			const { as, strings } = shapeOf(chord) ?? { strings: [] };
			const made = as ? MADE_OF[split(as)?.kind ?? ""] : steps;
			const right = (made ?? []).map((step) => (pitchOf(root) + step) % 12);
			const played = pitches(chord);
			expect(strings.length, chord).toBeGreaterThan(2);
			for (const pitch of played) expect(right, chord).toContain(pitch);
			const fifth = (pitchOf(root) + 7) % 12;
			for (const pitch of right) if (pitch !== fifth) expect([...played], chord).toContain(pitch);
		}
});

it("a chord over another bass has that bass, or says what it draws instead", () => {
	for (const [chord, bass] of [
		["D/F#", 6],
		["G/B", 11],
		["C/E", 4],
	] as const)
		expect((notesOf(chord)[0] ?? 0) % 12, chord).toBe(bass);
	expect(shapeOf("Am/F#")?.as).toBe("Am");
	expect(shapeOf("Eb13")?.as).toBe("Eb7");
	expect(shapeOf("nada")).toBeNull();
});

it("nobody needs more than four fingers, or more than four frets", () => {
	for (const root of ROOTS)
		for (const kind of Object.keys(MADE_OF)) {
			const shape = shapeOf(root + kind);
			const pressed = (shape?.strings ?? []).filter(({ fret }) => fret);
			expect(Math.max(0, ...pressed.map(({ finger }) => finger)), root + kind).toBeLessThan(5);
			const frets = pressed.map(({ fret }) => fret);
			expect(Math.max(...frets) - (shape?.base ?? 0), root + kind).toBeLessThan(4);
		}
});

it("a full F lies across the six strings, and an open chord does not", () => {
	expect(shapeOf("F")?.bar).toEqual({ fret: 1, from: 6, to: 1 });
	expect(shapeOf("Bm")).toMatchObject({ base: 2, bar: { fret: 2, from: 5, to: 1 } });
	expect(shapeOf("G")?.bar).toBeUndefined();
});

it("a capo raises every note", () => {
	expect(notesOf("Em", 2)).toEqual(notesOf("Em").map((midi) => midi + 2));
});

it("names chords both ways", () => {
	expect(["Em", "Am", "C", "G/B", "Bb"].map((chord) => nameOf(chord, "syllables"))).toEqual([
		"Mim",
		"Lam",
		"Do",
		"Sol/Si",
		"Sib",
	]);
	expect(nameOf("Em", "letters")).toBe("Em");
});
