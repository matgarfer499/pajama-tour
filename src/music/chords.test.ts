import { expect, it } from "vitest";
import { CHORDS, stringsOf } from "./chords.ts";
import { nameOf } from "./names.ts";

it("a finger is on a string exactly when the string is pressed, and on one string only", () => {
	for (const chord of CHORDS) {
		const strings = stringsOf(chord);
		for (const { finger, fret, string } of strings)
			expect(finger > 0, `${chord}, string ${string}`).toBe(fret > 0);
		const used = strings.flatMap(({ finger }) => (finger ? [finger] : []));
		expect(new Set(used).size, chord).toBe(used.length);
	}
});

it("names chords both ways", () => {
	expect(["Em", "Am", "C"].map((chord) => nameOf(chord, "syllables"))).toEqual([
		"Mim",
		"Lam",
		"Do",
	]);
	expect(nameOf("Em", "letters")).toBe("Em");
});
