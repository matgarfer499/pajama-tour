/** Open strings from the 6th (thickest) to the 1st, as MIDI notes: E A D G B E. */
export const OPEN = [40, 45, 50, 55, 59, 64] as const;

/** Fret per string, 6th to 1st; `x` is not played. */
const FRETS = {
	Em: "022000",
	Am: "x02210",
	A: "x02220",
	D: "xx0232",
	E: "022100",
	C: "x32010",
} as const;

export type Chord = keyof typeof FRETS;
export const CHORDS = Object.keys(FRETS) as Chord[];

/** The MIDI notes a chord sounds, lowest string first. */
export const notesOf = (chord: Chord): number[] =>
	OPEN.flatMap((open, i) => {
		const fret = FRETS[chord][i];
		return fret === undefined || fret === "x" ? [] : [open + Number(fret)];
	});

export const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const centsBetween = (hz: number, target: number) => 1200 * Math.log2(hz / target);
