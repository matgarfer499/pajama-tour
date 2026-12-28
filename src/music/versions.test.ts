import { describe, expect, it } from "vitest";
import { elevatorWaltz, umbrellaText } from "./fixtures.ts";
import { parseSong } from "./parse.ts";
import {
	arrange,
	barsOf,
	bestCapo,
	bestNext,
	isHard,
	missing,
	plain,
	type Sheet,
	transpose,
} from "./versions.ts";

const sheet = (pasted: string, more: Partial<Sheet> = {}): Sheet => ({
	pasted,
	verified: true,
	capo: 0,
	beats: 4,
	sections: parseSong(pasted).sections,
	...more,
});
const chords = (list: string) => sheet(list.replace(/\S+/g, "[$&]la"));
const waltz = elevatorWaltz.sheet as Sheet;
const umbrella = sheet(umbrellaText.replace("La La La La\n", ""), { bpm: 100 });

it("moves a chord and its bass", () => {
	expect(transpose("D/F#", -2)).toBe("C/E");
	expect(transpose("Bbm7", 2)).toBe("Cm7");
	expect(transpose("Db", 0)).toBe("Db");
	expect(transpose("Db", 12)).toBe("Db");
});

it("drops everything but major or minor", () => {
	expect(["Cadd9", "D/F#", "Am7", "Gmaj7", "Bm7b5", "Bdim", "Esus4"].map(plain)).toEqual([
		"C",
		"D",
		"Am",
		"G",
		"Bm",
		"Bm",
		"E",
	]);
});

describe("the capo", () => {
	it("goes where there are no barres, on the lowest fret", () => {
		expect(bestCapo(["B", "E", "F#"], [])).toBe(2);
		expect(bestCapo(["A", "D", "E"], [])).toBe(0);
		expect(bestCapo(["C", "F", "G", "Am"], [])).toBe(5);
	});
	it("prefers the chords already known when that costs no barre", () => {
		expect(bestCapo(["G", "C", "D"], ["A", "D", "E"])).toBe(5);
		expect(bestCapo(["F", "Bb", "C"], ["A", "D"])).toBe(3);
	});
	it("leaves no barre that another fret avoids, in any key", () => {
		const roots = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
		for (const root of roots) {
			const song = [root, transpose(root, 5), transpose(root, 7), `${transpose(root, 9)}m`];
			const capo = bestCapo(song, ["Em", "Am", "Dm"]);
			expect(capo).toBeLessThanOrEqual(7);
			const hard = (fret: number) =>
				song.map((chord) => transpose(chord, -fret)).filter(isHard).length;
			for (let fret = 0; fret <= 7; fret++)
				expect(hard(capo), root).toBeLessThanOrEqual(hard(fret));
		}
	});
	it("one that came with the song still sounds the same", () => {
		const easy = arrange({ ...chords("A D E"), capo: 2 }, 1, []);
		for (const chord of ["A", "D", "E"])
			expect(transpose(easy.chordOf(chord), easy.capo)).toBe(transpose(chord, 2));
	});
});

describe("the three versions", () => {
	it("the easy one has open chords, one strum a bar and 65 % of the tempo", () => {
		const easy = arrange(umbrella, 1, []);
		expect(easy).toMatchObject({ capo: 5, bpm: 65, strum: ["d", "", "", ""] });
		expect(easy.chords).toEqual(["G", "D", "Em", "C"]);
	});
	it("the middle one keeps the sevenths and drops the bass, at 85 %", () => {
		const middle = arrange(umbrella, 2, []);
		expect(middle).toMatchObject({ capo: 0, bpm: 85 });
		expect(middle.chords).toEqual(["Cadd9", "G", "Am", "Fmaj7", "C"]);
	});
	it("the last one is what was pasted, at the full tempo", () => {
		const full = arrange(umbrella, 3, []);
		expect(full).toMatchObject({ capo: 0, bpm: 100 });
		expect(full.chords).toEqual(["Cadd9", "G", "Am", "F", "C", "G/B"]);
	});
	it("a barre no capo avoids gets an easier chord until it is known", () => {
		const song = chords("F Bm C E");
		expect(arrange(song, 2, []).chords).toEqual(["Fmaj7", "Bm7", "C", "E"]);
		expect(arrange(song, 2, ["F", "Bm"]).chords).toEqual(["F", "Bm", "C", "E"]);
	});
	it("says which chords lose their colour", () => {
		expect(arrange(chords("C Bdim Eaug G7"), 1, []).loses).toEqual(["Bdim", "Eaug"]);
		expect(arrange(umbrella, 1, []).loses).toEqual([]);
	});
	it("a higher voice looks for a fret of its own, and sounds that much higher", () => {
		const higher = arrange(waltz, 1, ["A", "D", "E"], { voice: 1 });
		expect(higher).toMatchObject({ capo: 1, chords: ["A", "D", "E"] });
		expect(arrange(waltz, 3, [], { voice: -2, capo: 0 }).chords).toEqual(["G", "C", "D"]);
	});
	it("what the learner chose wins", () => {
		expect(arrange(waltz, 1, [], { capo: 2, bpm: 50 })).toMatchObject({
			capo: 2,
			bpm: 50,
			chords: ["G", "C", "D"],
		});
	});
});

it("tells what is missing, and what to learn next", () => {
	expect(missing(waltz, ["A", "D"])).toEqual(["E"]);
	expect(missing(waltz, ["A", "D", "E"])).toEqual([]);
	expect(bestNext([["G"], ["G", "C"], ["Am", "G", "E"], ["C", "E"]])).toBe("G");
	expect(bestNext([[], []])).toBeUndefined();
});

describe("the bars", () => {
	it("follow the song, with what lasts more than one and what repeats", () => {
		const sections = [
			{
				name: "Estrofa",
				repeats: 2,
				lines: [
					{ segments: [{ text: "ay " }, { chord: "A", bars: 2, text: "sube" }] },
					{ segments: [{ text: "sin acordes" }] },
				],
			},
			{ name: "Final", repeats: 1, lines: [{ segments: [{ chord: "D", text: "ya" }] }] },
		];
		const bars = barsOf(sections, (chord) => chord);
		const once = ["A 0.1 0/2", "A 0.1 1/2", "A 1.0 0/1"];
		expect(
			bars.map(({ chord, line, segment, nth, of }) => `${chord} ${line}.${segment} ${nth}/${of}`),
		).toEqual([...once, ...once, "D 2.0 0/1"]);
		expect(bars.map(({ section }) => section)).toEqual([0, 0, 0, 0, 0, 0, 1]);
	});
	it("a song without chords has none", () => {
		expect(barsOf(sheet("solo letra").sections, (chord) => chord)).toEqual([]);
	});
});
