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

/** The finger on each string, 6th to 1st: 1 index, 2 middle, 3 ring, 4 little. */
const FINGERS: Record<keyof typeof FRETS, string> = {
	Em: "023000",
	Am: "x02310",
	A: "x01230",
	D: "xx0132",
	E: "023100",
	C: "x32010",
};

export type Chord = keyof typeof FRETS;
export const CHORDS = Object.keys(FRETS) as Chord[];

/** The MIDI notes a chord sounds, lowest string first. */
export const notesOf = (chord: Chord): number[] => stringsOf(chord).map(({ midi }) => midi);

/** One string of a chord, by its number: 6 is the thickest. */
export type Played = { string: number; fret: number; finger: number; midi: number };

/** The strings of a chord that sound, thickest first. Finger 0 is an open string. */
export const stringsOf = (chord: Chord): Played[] =>
	OPEN.flatMap((open, i) => {
		const fret = FRETS[chord][i];
		if (fret === undefined || fret === "x") return [];
		return [
			{
				string: 6 - i,
				fret: Number(fret),
				finger: Number(FINGERS[chord][i]),
				midi: open + Number(fret),
			},
		];
	});

export const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const centsBetween = (hz: number, target: number) => 1200 * Math.log2(hz / target);
