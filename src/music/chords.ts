/** Open strings from the 6th (thickest) to the 1st, as MIDI notes: E A D G B E. */
export const OPEN = [40, 45, 50, 55, 59, 64] as const;

/**
 * The chords the lessons can teach: open shapes, a finger on each pressed string. Fret and finger
 * per string, 6th to 1st; `x` is not played, and the fingers are 1 index, 2 middle, 3 ring, 4 little.
 */
const TAUGHT = {
	Em: ["022000", "023000"],
	Am: ["x02210", "x02310"],
	A: ["x02220", "x01230"],
	D: ["xx0232", "xx0132"],
	E: ["022100", "023100"],
	C: ["x32010", "x32010"],
	G: ["320003", "210003"],
	Dm: ["xx0231", "xx0231"],
	Fmaj7: ["xx3210", "xx3210"],
	E7: ["020100", "020100"],
	A7: ["x02020", "x02030"],
	D7: ["xx0212", "xx0213"],
	G7: ["320001", "320001"],
	C7: ["x32310", "x32410"],
	B7: ["x21202", "x21304"],
	Em7: ["020000", "020000"],
	Am7: ["x02010", "x02010"],
	Bm7: ["x20202", "x10203"],
	Cmaj7: ["x32000", "x32000"],
	Cadd9: ["x32030", "x21030"],
	Asus2: ["x02200", "x01200"],
	Asus4: ["x02230", "x01230"],
	Dsus2: ["xx0230", "xx0130"],
	Dsus4: ["xx0233", "xx0134"],
	Esus4: ["022200", "023400"],
} as const;

export type Chord = keyof typeof TAUGHT;
export const CHORDS = Object.keys(TAUGHT) as Chord[];

/** Shapes a song may ask for and no lesson teaches yet. A finger on two strings lies across them. */
const OTHERS: Record<string, readonly [frets: string, fingers: string]> = {
	Dm7: ["xx0211", "xx0211"],
	"D/F#": ["200232", "200143"],
	"G/B": ["x20033", "x10034"],
	"C/E": ["032010", "032010"],
};
const OPEN_SHAPES: Record<string, readonly [string, string]> = { ...TAUGHT, ...OTHERS };

type Frets = readonly (number | null)[];
const x = null;
/** Shapes that move along the neck: what each string adds to the fret of the root. */
const ON_6TH: Record<string, Frets> = {
	"": [0, 2, 2, 1, 0, 0],
	m: [0, 2, 2, 0, 0, 0],
	"7": [0, 2, 0, 1, 0, 0],
	m7: [0, 2, 0, 0, 0, 0],
	maj7: [0, 2, 1, 1, 0, 0],
	sus4: [0, 2, 2, 2, 0, 0],
	"7sus4": [0, 2, 0, 2, 0, 0],
	"5": [0, 2, 2, x, x, x],
};
const ON_5TH: Record<string, Frets> = {
	"": [x, 0, 2, 2, 2, 0],
	m: [x, 0, 2, 2, 1, 0],
	"7": [x, 0, 2, 0, 2, 0],
	m7: [x, 0, 2, 0, 1, 0],
	maj7: [x, 0, 2, 1, 2, 0],
	sus2: [x, 0, 2, 2, 0, 0],
	sus4: [x, 0, 2, 2, 3, 0],
	"7sus4": [x, 0, 2, 0, 3, 0],
	"5": [x, 0, 2, 2, x, x],
	dim: [x, 0, 1, 2, 1, x],
	m7b5: [x, 0, 1, 0, 1, x],
	aug: [x, 0, 3, 2, 2, x],
};
/** What is played for a kind of chord with no shape here. */
const NEAREST: Record<string, string> = {
	dim7: "dim",
	m6: "m",
	m9: "m7",
	m11: "m7",
	m13: "m7",
	mmaj7: "m",
	maj9: "maj7",
	"9": "7",
	"11": "7",
	"13": "7",
	"7b5": "7",
	"7#5": "7",
	"7b9": "7",
	"7#9": "7",
};

const PITCH: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** 0 to 11, from C. */
export const pitchOf = (root: string) =>
	((PITCH[root.charAt(0)] ?? 0) + (root[1] === "#" ? 1 : root[1] === "b" ? 11 : 0)) % 12;

/** `D/F#` is D, nothing and F#. Null for what is not a chord. */
export function split(chord: string): { root: string; kind: string; bass?: string } | null {
	const found = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(chord);
	if (!found) return null;
	const [, root = "", kind = "", bass] = found;
	return { root, kind, ...(bass ? { bass } : {}) };
}

/** One string of a chord, by its number: 6 is the thickest. */
export type Played = { string: number; fret: number; finger: number; midi: number };
export type Shape = {
	/** The strings that sound, thickest first. Finger 0 is an open string. */
	strings: Played[];
	/** The first fret of the drawing. */
	base: number;
	/** The index finger lying across several strings. */
	bar?: { fret: number; from: number; to: number };
	/** The chord it really draws, when there is no shape for the one asked. */
	as?: string;
};

function shape(frets: Frets, fingers: readonly number[]): Shape {
	const strings = OPEN.flatMap((open, i) => {
		const fret = frets[i];
		if (fret === undefined || fret === null) return [];
		return [{ string: 6 - i, fret, finger: fingers[i] ?? 0, midi: open + fret }];
	});
	const index = strings.filter(({ finger }) => finger === 1);
	const [first] = index;
	const last = index.at(-1);
	const pressed = strings.flatMap(({ fret }) => (fret ? [fret] : []));
	return {
		strings,
		base: Math.max(...pressed, 0) > 3 ? Math.min(...pressed) : 1,
		...(first && last && first !== last
			? { bar: { fret: first.fret, from: first.string, to: last.string } }
			: {}),
	};
}

/** The movable shape with its root at `fret`; at 0 the nut does the index finger's work. */
function moved(form: Frets, fret: number): Shape {
	const frets = form.map((add) => (add === null ? null : add + fret));
	const rest = frets
		.map((at, i) => ({ at, i }))
		.filter((each): each is { at: number; i: number } => each.at !== null && each.at > fret)
		.sort((a, b) => a.at - b.at || a.i - b.i);
	const near = (rest[0]?.at ?? 0) - fret === 1;
	const start = fret === 0 ? 1 : near || rest.length > 2 ? 2 : 3;
	const fingers: number[] = frets.map((at) => (at === fret && fret > 0 ? 1 : 0));
	rest.forEach(({ i }, n) => {
		fingers[i] = start + n;
	});
	return shape(frets, fingers);
}

const drawn = new Map<string, Shape | null>();

/** How to play any chord: its open shape, or else the one lowest on the neck. */
export function shapeOf(chord: string): Shape | null {
	let found = drawn.get(chord);
	if (found === undefined) {
		found = find(chord);
		drawn.set(chord, found);
	}
	return found;
}

function find(chord: string): Shape | null {
	const open = Object.hasOwn(OPEN_SHAPES, chord) ? OPEN_SHAPES[chord] : undefined;
	if (open) {
		const [frets, fingers] = open;
		return shape(
			[...frets].map((fret) => (fret === "x" ? null : Number(fret))),
			[...fingers].map((finger) => Number(finger) || 0),
		);
	}
	const parts = split(chord);
	if (!parts) return null;
	const { root, kind, bass } = parts;
	const simpler = bass
		? root + kind
		: kind in ON_5TH || kind in ON_6TH
			? undefined
			: root + (NEAREST[kind] ?? "");
	if (simpler) {
		const near = shapeOf(simpler);
		return near && { ...near, as: near.as ?? simpler };
	}
	const pitch = pitchOf(root);
	const on6th = ON_6TH[kind];
	const on5th = ON_5TH[kind];
	const fret6 = (pitch + 8) % 12;
	const fret5 = (pitch + 3) % 12;
	if (on6th && (!on5th || fret6 <= fret5)) return moved(on6th, fret6);
	return on5th ? moved(on5th, fret5) : null;
}

export const stringsOf = (chord: string): Played[] => shapeOf(chord)?.strings ?? [];
/** The MIDI notes a chord sounds, lowest string first. A capo raises them all. */
export const notesOf = (chord: string, capo = 0): number[] =>
	stringsOf(chord).map(({ midi }) => midi + capo);

export const hertz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const centsBetween = (hz: number, target: number) => 1200 * Math.log2(hz / target);
