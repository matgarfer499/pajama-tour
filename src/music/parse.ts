/**
 * Reads a song pasted from anywhere: chords over the lyrics or ChordPro, in Do-Re-Mi or in letters.
 * "La", "Si", "Mi" and "A" are words too, so a line is chords or lyrics as a whole, and the line
 * that could be either is marked for the learner to say.
 */
import type { Song } from "../contract/records.ts";

type Sheet = NonNullable<Song["sheet"]>;
export type Section = Sheet["sections"][number];
type Segment = Section["lines"][number]["segments"][number];

/** `unknown` is something among the chords that could not be read. */
export type DraftSegment = Segment & { unknown?: string };
export type DraftLine = {
	segments: DraftSegment[];
	/** It may be chords or lyrics. `below` is the lyric that would go under it. */
	doubt?: { raw: string; below?: string };
};
export type DraftSection = { name: string; repeats: number; lines: DraftLine[] };
export type Draft = {
	sections: DraftSection[];
	/** The fret the text says, when it says one. */
	capo?: number;
	/** Lines of tablature that were left out. */
	tabs: number;
};

const LETTER: Record<string, string> = {
	DO: "C",
	RE: "D",
	MI: "E",
	FA: "F",
	SOL: "G",
	LA: "A",
	SI: "B",
};
const NOTE = "(DO|RE|MI|FA|SOL|LA|SI|Do|Re|Mi|Fa|Sol|La|Si|[A-G])([#b♯♭]?)";
/** How each kind of chord is written around, and how it is kept. */
const KINDS: Record<string, string> = {
	M: "",
	maj: "",
	min: "m",
	min7: "m7",
	M7: "maj7",
	"7M": "maj7",
	Δ: "maj7",
	Δ7: "maj7",
	M9: "maj9",
	mM7: "mmaj7",
	mmaj7: "mmaj7",
	"m7(b5)": "m7b5",
	ø: "m7b5",
	ø7: "m7b5",
	º: "dim",
	"°": "dim",
	º7: "dim7",
	"°7": "dim7",
	"+": "aug",
	sus: "sus4",
	"2": "sus2",
	"4": "sus4",
	"7sus": "7sus4",
	"7(b9)": "7b9",
	"7(#9)": "7#9",
};
const PLAIN = new Set(
	[
		..." m 7 m7 maj7 maj9 6 m6 9 m9 11 m11 13 m13 5 dim dim7 aug sus2 sus4 7sus4 add9 add11".split(
			" ",
		),
		...["m7b5", "7b5", "7#5", "7b9", "7#9"],
	].map(String),
);
const CHORD = new RegExp(`^${NOTE}([^/]*)(?:/${NOTE})?$`);

const sign = (mark = "") => mark.replace("♯", "#").replace("♭", "b");
const root = (note: string, mark?: string) => (LETTER[note.toUpperCase()] ?? note) + sign(mark);

/** `SOL7` is `G7`, `RE/FA#` is `D/F#`. Null for anything that is not a chord. */
export function readChord(text: string): string | null {
	const found = CHORD.exec(text);
	if (!found) return null;
	const [, note = "", mark, written = "", bass, bassMark] = found;
	const kind = Object.hasOwn(KINDS, written) ? (KINDS[written] ?? "") : written;
	if (!PLAIN.has(kind)) return null;
	return root(note, mark) + kind + (bass ? `/${root(bass, bassMark)}` : "");
}

type Token = { at: number; raw: string; chord: string | null };
/** Bars, dashes, "x2" and "N.C.": they go with chords and are none. */
const NOISE = /^(?:[-–—./\\%:*~>·]+|\(?(?:[x×]\s?\d+|\d+\s?[x×])\)?|\d+|n\.?c\.?|\(?bis\)?)$/i;

function tokens(line: string): Token[] {
	return [...line.matchAll(/[^\s|]+/g)].flatMap(({ index, 0: word }): Token[] => {
		if (NOISE.test(word)) return [];
		const read = (raw: string, at: number): Token => {
			const opened = /^[([]+/.exec(raw)?.[0].length ?? 0;
			const inside = raw.slice(opened).replace(/[*.,:;]+$/, "");
			const bare = inside.includes("(") ? inside : inside.replace(/[)\]]+$/, "");
			return { at, raw, chord: readChord(raw) ?? readChord(bare) };
		};
		const whole = read(word, index);
		if (whole.chord || !/[-–—,]/.test(word)) return [whole];
		// "SOL-RE-LAm" is three chords.
		const parts = [...word.matchAll(/[^-–—,]+/g)].map((part) => read(part[0], index + part.index));
		return parts.length > 1 && parts.every(({ chord }) => chord) ? parts : [whole];
	});
}

const WORD = /^(?:do|re|mi|fa|sol|la|si|a|e)$/i;
const isLyric = (line: string | undefined) =>
	Boolean(line?.trim()) && !inline(line ?? "") && !heading(line ?? "") && !asChords(line ?? "");

/** The chords of a line, or null when it is lyrics. */
function asChords(line: string): Token[] | null {
	const found = tokens(line);
	const hits = found.filter(({ chord }) => chord).length;
	return hits && hits / found.length >= 0.6 ? found : null;
}

function inDoubt(line: string, found: Token[], below: string | undefined): boolean {
	if (found.some(({ chord }) => !chord)) return true;
	if (!found.every(({ raw }) => WORD.test(raw))) return false;
	if (found.length > 1 && new Set(found.map(({ chord }) => chord)).size === 1) return true;
	// "LA MI" in capitals is how chords are written; "La mi" may be how someone sings.
	if (found.every(({ raw }) => raw.length > 1 && raw === raw.toUpperCase())) return false;
	return !/\s{2}/.test(line.trim()) && !isLyric(below);
}

const NAMES =
	"intro|introducción|estrofa|verso|verse|pre-?estribillo|pre-?coro|pre-?chorus|estribillo|coro|chorus|puente|bridge|solo|punteo|riff|interludio|instrumental|final|outro|coda";
const TITLE = new RegExp(
	`^\\s*\\(?((?:${NAMES})(?:\\s+\\d{1,2})?)\\)?(?![\\p{L}\\d])\\s*(:?)(.*)$`,
	"iu",
);
const REPEAT = /\(?\s*(?:[x×]\s?(\d{1,2})|(\d{1,2})\s?[x×]|(bis))\s*\)?/i;

const times = (text: string) => {
	const found = REPEAT.exec(text);
	if (!found) return 1;
	return found[3] ? 2 : Math.min(20, Math.max(1, Number(found[1] ?? found[2])));
};
const tidy = (name: string) => {
	const clean = name
		.replace(REPEAT, "")
		.replace(/[()[\]:]/g, "")
		.trim();
	return (clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase()).slice(0, 60);
};

/** "[Estribillo x2]", "Coro:", "Intro: LAm SOL". `rest` is what comes after it in the same line. */
function heading(line: string): { name: string; repeats: number; rest: string } | null {
	const bracket = /^\s*\[([^\]]{1,60})\]\s*:?(.*)$/.exec(line);
	if (bracket) {
		const [, name = "", rest = ""] = bracket;
		// "[Am]" is ChordPro, and so is a line that goes on with more of them.
		if (readChord(name.trim()) || !/\p{L}/u.test(name)) return null;
		const mark = rest.replace(REPEAT, "").trim() ? "" : rest;
		return { name: tidy(name), repeats: times(name + mark), rest: mark ? "" : rest };
	}
	const title = TITLE.exec(line);
	if (!title) return null;
	const [, name = "", colon, rest = ""] = title;
	const left = rest.replace(REPEAT, "").trim();
	if (!left) return { name: tidy(name), repeats: times(rest), rest: "" };
	// "Solo tú y yo" is a verse.
	if (!colon && !asChords(rest)?.every(({ chord }) => chord)) return null;
	return { name: tidy(name), repeats: 1, rest };
}

/** ChordPro's `[Am]` inside the lyrics. */
function inline(line: string): DraftSegment[] | null {
	const marks = [...line.matchAll(/\[([^\]]+)\]/g)].flatMap(({ index, 0: all, 1: inside = "" }) => {
		const raw = inside.trim();
		const chord = readChord(raw);
		if (!chord && (!raw || NOISE.test(raw))) return [];
		return [
			{ index, end: index + all.length, ...(chord ? { chord } : { unknown: raw.slice(0, 20) }) },
		];
	});
	if (!marks[0] || !marks.some((mark) => "chord" in mark)) return null;
	const before = line.slice(0, marks[0].index);
	return [
		...(before.trim() ? [{ text: before }] : []),
		...marks.map(({ index: _, end, ...mark }, i) => ({
			...mark,
			text: line.slice(end, marks[i + 1]?.index),
		})),
	];
}

const TAB = /^\s*[a-gA-G]?[#b]?\s*[|:]?[-\d|:hpbrstvx/\\~()^*=. ]+$/;
const isTab = (line: string) => (line.match(/-/g)?.length ?? 0) > 3 && TAB.test(line);
const CAPO = /^\s*(?:capo|cejilla|cejuela|transporte)\b\D{0,24}(\d{1,2})\D{0,16}$/i;
const DIRECTIVE = /^\s*\{\s*([a-z_]+)\s*(?::\s*(.*?))?\s*\}\s*$/i;
const PARTS: Record<string, string> = {
	soc: "Estribillo",
	start_of_chorus: "Estribillo",
	chorus: "Estribillo",
	sov: "Estrofa",
	start_of_verse: "Estrofa",
	sob: "Puente",
	start_of_bridge: "Puente",
};

/** What a web page adds: odd spaces, and an empty line between every two. */
function clean(text: string): string[] {
	const lines = text
		.replace(/\r\n?/g, "\n")
		.replace(/[\u00a0\u2000-\u200a\u202f\u3000]/g, " ")
		.replace(/[\u200b-\u200d\u2060\ufeff]/g, "")
		.replace(/\t/g, "    ")
		.split("\n")
		.map((line) => line.trimEnd());
	const full = lines.filter(Boolean);
	const spaced =
		full.length > 3 && lines.every((line, i) => !line || !lines[i + 1]) && lines.includes("");
	return spaced ? full : lines;
}

/** Chords and the lyric under them, cut where each chord falls. */
function pair(found: Token[], lyric: string): DraftSegment[] {
	const first = found[0]?.at ?? 0;
	const before = lyric.slice(0, first);
	return [
		...(before.trim() ? [{ text: before }] : []),
		...found.map(({ at, raw, chord }, i) => ({
			...(chord ? { chord } : { unknown: raw.slice(0, 20) }),
			text: lyric.slice(at, found[i + 1]?.at),
		})),
	];
}

export function parseSong(text: string): Draft {
	const lines = clean(text);
	const draft: Draft = { sections: [], tabs: 0 };
	let section: DraftSection = { name: "Canción", repeats: 1, lines: [] };
	const open = (name: string, repeats = 1) => {
		section = { name: name || "Canción", repeats, lines: [] };
		draft.sections.push(section);
	};
	draft.sections.push(section);

	for (let i = 0; i < lines.length; i++) {
		let line = lines[i] ?? "";
		if (!line.trim()) continue;
		const order = DIRECTIVE.exec(line);
		if (order) {
			const [, name = "", value = ""] = order;
			const part = PARTS[name.toLowerCase()];
			const fret = Number.parseInt(value, 10);
			if (part) open(value ? tidy(value) : part);
			else if (/^(?:c|comment)$/i.test(name) && heading(value)) open(tidy(value), times(value));
			else if (/^capo$/i.test(name) && fret >= 0 && fret <= 11) draft.capo = fret;
			continue;
		}
		const fret = Number(CAPO.exec(line)?.[1] ?? Number.NaN);
		if (fret <= 11) {
			draft.capo = fret;
			continue;
		}
		if (isTab(line)) {
			draft.tabs++;
			continue;
		}
		const title = heading(line);
		if (title) {
			open(title.name, title.repeats);
			if (!title.rest.trim()) continue;
			line = title.rest.padStart(line.length);
		}
		const marked = inline(line);
		if (marked) {
			section.lines.push({ segments: marked });
			continue;
		}
		const found = asChords(line);
		if (!found) {
			section.lines.push({ segments: [{ text: line.trim() }] });
			continue;
		}
		const next = lines[i + 1];
		const lyric = isLyric(next) && next !== undefined && !isTab(next) ? next : undefined;
		section.lines.push({
			segments: pair(found, lyric ?? ""),
			...(inDoubt(line, found, next)
				? { doubt: { raw: line.trim(), ...(lyric === undefined ? {} : { below: lyric.trim() }) } }
				: {}),
		});
		if (lyric !== undefined) i++;
	}
	draft.sections = draft.sections.filter((each) => each.lines.length);
	return draft;
}

/** The learner says what a doubtful line is. */
export function settleLine(line: DraftLine, is: "chords" | "lyrics"): DraftLine[] {
	const { doubt, ...rest } = line;
	if (!doubt || is === "chords") return [rest];
	return [doubt.raw, doubt.below].flatMap((text) => (text ? [{ segments: [{ text }] }] : []));
}

export const chordsIn = (sections: readonly DraftSection[]): string[] => [
	...new Set(
		sections.flatMap(({ lines }) =>
			lines.flatMap(({ segments }) => segments.flatMap(({ chord }) => (chord ? [chord] : []))),
		),
	),
];

/** Lines to ask about, and marks among the chords that nobody has read yet. */
export const doubts = (sections: readonly DraftSection[]): number =>
	sections
		.flatMap(({ lines }) => lines)
		.reduce(
			(sum, { doubt, segments }) =>
				sum + (doubt ? 1 : segments.filter(({ unknown }) => unknown).length),
			0,
		);
