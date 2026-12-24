/** The three ways to play a song, worked out from the chords that were pasted. Nothing here is stored. */
import type { Song } from "../contract/records.ts";
import { pitchOf, shapeOf, split } from "./chords.ts";
import { chordsIn } from "./parse.ts";

export type Sheet = NonNullable<Song["sheet"]>;
export type Version = 1 | 2 | 3;
/** A beat: the thumb down, a finger up half a beat later, both or none. */
export type Stroke = "" | "d" | "du";

const NOTES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const mod = (n: number) => ((n % 12) + 12) % 12;
const move = (root: string, by: number) => NOTES[mod(pitchOf(root) + by)] ?? root;

/** Up or down by so many frets. At 0 the name stays as it was written. */
export function transpose(chord: string, by: number): string {
	const parts = split(chord);
	if (!parts || mod(by) === 0) return chord;
	const { root, kind, bass } = parts;
	return move(root, by) + kind + (bass ? `/${move(bass, by)}` : "");
}

const isMinor = (kind: string) => /^(?:m(?!aj)|dim)/.test(kind);
/** Only major or minor: `Cadd9` is C, `D/F#` is D. */
export function plain(chord: string): string {
	const parts = split(chord);
	return parts ? parts.root + (isMinor(parts.kind) ? "m" : "") : chord;
}

/** An index finger across the neck. What a first year avoids. */
export const isHard = (chord: string) => shapeOf(chord)?.bar !== undefined;

const EASIER: Record<string, string> = { F: "Fmaj7", Bm: "Bm7" };
const ease = (chord: string, known: readonly string[]) =>
	known.includes(chord) ? chord : (EASIER[chord] ?? chord);

export const LAST_FRET = 7;
/** The fret with fewest barres, then with most chords already known, then the lowest. `chords` as they sound. */
export function bestCapo(chords: readonly string[], known: readonly string[]): number {
	const sound = [...new Set(chords.map(plain))];
	let best = { fret: 0, hard: Number.POSITIVE_INFINITY, known: 0 };
	for (let fret = 0; fret <= LAST_FRET; fret++) {
		const shapes = sound.map((chord) => transpose(chord, -fret));
		const hard = shapes.filter(isHard).length;
		const has = shapes.filter((chord) => known.includes(chord)).length;
		if (hard < best.hard || (hard === best.hard && has > best.known))
			best = { fret, hard, known: has };
	}
	return best.fret;
}

const TEMPO: Record<Version, number> = { 1: 0.65, 2: 0.85, 3: 1 };
/** Where to start when nobody tapped the tempo. The screen says it is not the song's. */
const SOME_BPM = 80;

const STRUM: Record<Sheet["beats"], Record<2 | 3, Stroke[]>> = {
	3: { 2: ["d", "d", "du"], 3: ["d", "du", "du"] },
	4: { 2: ["d", "d", "du", "d"], 3: ["d", "du", "", "du"] },
	6: { 2: ["d", "", "", "d", "", ""], 3: ["d", "", "du", "d", "", "du"] },
};

/** What the learner chose for this song. */
export type Choices = {
	/** Semitones up or down from the recording, to sing at ease. */
	voice?: number | undefined;
	capo?: number | undefined;
	bpm?: number | undefined;
};
export type Arrangement = {
	capo: number;
	bpm: number;
	strum: Stroke[];
	/** From a chord as pasted to the shape that is played. */
	chordOf: (chord: string) => string;
	/** Every shape it asks for. */
	chords: string[];
	/** Chords as pasted whose colour is lost: the version does not sound quite alike. */
	loses: string[];
};

export function arrange(
	sheet: Sheet,
	version: Version,
	known: readonly string[],
	{ voice = 0, capo: chosen, bpm }: Choices = {},
): Arrangement {
	const pasted = chordsIn(sheet.sections);
	const up = sheet.capo + voice;
	const capo =
		chosen ??
		(version === 1 || voice
			? bestCapo(
					pasted.map((chord) => transpose(chord, up)),
					known,
				)
			: sheet.capo);
	const simpler = (chord: string) =>
		version === 1 ? plain(chord) : version === 2 ? chord.replace(/\/.*/, "") : chord;
	const chordOf = (chord: string) => {
		const shape = transpose(simpler(chord), up - capo);
		return version === 3 ? shape : ease(shape, known);
	};
	return {
		capo,
		bpm: bpm ?? Math.round((sheet.bpm ?? SOME_BPM) * TEMPO[version]),
		strum:
			version === 1
				? Array.from({ length: sheet.beats }, (_, i) => (i ? "" : "d"))
				: STRUM[sheet.beats][version],
		chordOf,
		chords: [...new Set(pasted.map(chordOf))],
		loses:
			version === 1
				? pasted.filter((chord) => /^(?:dim|aug|m7b5)/.test(split(chord)?.kind ?? ""))
				: [],
	};
}

/** The chords between the learner and the easy version. */
export const missing = (sheet: Sheet, known: readonly string[]): string[] =>
	arrange(sheet, 1, known).chords.filter((chord) => !known.includes(chord));

/** One bar of the song, in the order it is played. */
export type Bar = {
	chord: string;
	section: number;
	/** Counted through the whole song. */
	line: number;
	segment: number;
	/** Of the bars this chord lasts, which one, and how many. */
	nth: number;
	of: number;
};

export function barsOf(sections: Sheet["sections"], chordOf: (chord: string) => string): Bar[] {
	const bars: Bar[] = [];
	const [first] = chordsIn(sections);
	if (!first) return bars;
	let last = chordOf(first);
	let line = 0;
	sections.forEach(({ lines, repeats }, section) => {
		for (let time = 0; time < repeats; time++)
			lines.forEach(({ segments }, l) => {
				const sung = segments.some(({ chord }) => chord);
				segments.forEach(({ chord, bars: of = 1 }, segment) => {
					// A line with no chord over it goes on with the last one.
					if (!chord && (sung || segment)) return;
					if (chord) last = chordOf(chord);
					for (let nth = 0; nth < of; nth++)
						bars.push({ chord: last, section, line: line + l, segment, nth, of });
				});
			});
		line += lines.length;
	});
	return bars;
}

/** The chord that brings most of the list closer: worth more the fewer a song still needs. */
export function bestNext(needs: readonly (readonly string[])[]): string | undefined {
	const worth = new Map<string, number>();
	for (const chords of needs)
		for (const chord of chords) worth.set(chord, (worth.get(chord) ?? 0) + 1 / chords.length);
	return [...worth].sort((a, b) => b[1] - a[1])[0]?.[0];
}
