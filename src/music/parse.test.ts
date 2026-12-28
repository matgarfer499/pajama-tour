import { describe, expect, it } from "vitest";
import { elevatorWaltz, umbrellaText } from "./fixtures.ts";
import { chordsIn, type Draft, doubts, parseSong, readChord, settleLine } from "./parse.ts";

/** Chords in brackets, a doubt as "?". */
const say = ({ sections }: Draft) =>
	sections.map(({ name, repeats, lines }) => [
		repeats > 1 ? `${name} x${repeats}` : name,
		...lines.map(
			({ segments, doubt }) =>
				(doubt ? "? " : "") +
				segments
					.map(({ chord, unknown, text }) =>
						chord ? `[${chord}]${text}` : unknown ? `[${unknown}?]${text}` : text,
					)
					.join(""),
		),
	]);

describe("one chord", () => {
	it.each([
		["SOL7", "G7"],
		["RE/FA#", "D/F#"],
		["SIb", "Bb"],
		["Bm7", "Bm7"],
		["LAm", "Am"],
		["Lam7", "Am7"],
		["FA#m7b5", "F#m7b5"],
		["Cmaj7", "Cmaj7"],
		["DO7M", "Cmaj7"],
		["DM7", "Dmaj7"],
		["Emin", "Em"],
		["SIº", "Bdim"],
		["G+", "Gaug"],
		["MIsus", "Esus4"],
		["B♭", "Bb"],
	])("%s is %s", (text, chord) => expect(readChord(text)).toBe(chord));
	it.each(["casa", "Solo", "Dolor", "Amor", "Mira", "Fama", "Rey", "la", "H", ""])(
		"%s is a word",
		(text) => expect(readChord(text)).toBeNull(),
	);
});

describe("a whole song", () => {
	it("reads chords over the lyrics, in Do-Re-Mi", () => {
		const draft = parseSong(umbrellaText);
		expect(say(draft)).toEqual([
			[
				"Estrofa",
				"[Cadd9]Paraguas abie[G]rto en agosto",
				"[Am]la gente me mira a[F]l pasar",
				"[C]yo espero una[G/B] nube pequeña",
				"[Am]que venga conm[F]igo a bailar",
			],
			[
				"Estribillo",
				"[F]Llueve, que [C]llueva por dentro",
				"[G]que afuera y[Am]a sobra calor",
				"? [A][A][A][A]",
				"[F]abro el para[C]guas y canto",
				"[G]goteras en clave [C]de sol",
			],
		]);
		expect(doubts(draft.sections)).toBe(1);
	});
	it("reads ChordPro, with its directives", () => {
		const text = `{title: Vals del ascensor}\n{capo: 2}\n{soc}\n${elevatorWaltz.sheet?.pasted}\n{eoc}`;
		const draft = parseSong(text);
		expect(draft.capo).toBe(2);
		expect(say(draft)).toEqual([
			["Estribillo", "[A]Subo al quinto en [D]zapatillas", "[A]con la guitarra a la [E]espalda"],
		]);
	});
	it("asks about a ChordPro mark it cannot read", () => {
		const draft = parseSong("[Am]hola [Hm]vecino [x2]");
		expect(say(draft)).toEqual([["Canción", "[Am]hola [Hm?]vecino [x2]"]]);
		expect(doubts(draft.sections)).toBe(1);
	});
	it("finds the parts, how often they repeat and the chords beside their name", () => {
		const text =
			"Capo: 3er traste\nIntro: LAm  SOL\n\nCoro x2\nDO\nhola\n[Final]\nSolo tú y yo\n(Puente)\nRE - LA - RE";
		const draft = parseSong(text);
		expect(draft.capo).toBe(3);
		expect(say(draft)).toEqual([
			["Intro", "[Am][G]"],
			["Coro x2", "[C]hola"],
			["Final", "Solo tú y yo"],
			["Puente", "[D][A][D]"],
		]);
	});
	it("keeps what a web page adds out of the way", () => {
		const text =
			"DO\u00a0\u00a0\u00a0\u00a0SOL\r\n\r\nhola, vecino\r\n\r\n| LAm | FA |  x2\r\n\r\nadiós";
		expect(say(parseSong(text))).toEqual([["Canción", "[C]hola, [G]vecino", "ad[Am]iós[F]"]]);
	});
	it("leaves tablature out, and counts it", () => {
		const draft = parseSong("e|--0--2--3--|\nB|--1-----0--|\nDO\nhola");
		expect(draft.tabs).toBe(2);
		expect(say(draft)).toEqual([["Canción", "[C]hola"]]);
	});
	it("a text without chords has none", () => {
		expect(chordsIn(parseSong("solo letra\nsin acordes").sections)).toEqual([]);
		expect(parseSong("  \n\n").sections).toEqual([]);
	});
});

describe("words that are also chords", () => {
	it.each([
		"La casa de mi vecino",
		"Si no vienes",
		"A casa",
		"Mi amor",
		"Sol, sol, sol",
		"la la la la",
		"A mi manera",
	])("%s is a lyric", (line) => {
		const draft = parseSong(line);
		expect(chordsIn(draft.sections)).toEqual([]);
		expect(doubts(draft.sections)).toBe(0);
	});
	it.each(["LAm    FA", "MI", "E    A    E", "LA  MI  LA", "DO SOL"])(
		"%s over a lyric is chords",
		(line) => {
			const draft = parseSong(`${line}\ncanto en la escalera`);
			expect(chordsIn(draft.sections).length).toBeGreaterThan(0);
			expect(doubts(draft.sections)).toBe(0);
		},
	);
	it.each(["La La La La", "La Si", "Sol", "LAm FA raro"])("%s alone is asked", (line) => {
		expect(doubts(parseSong(line).sections)).toBe(1);
	});
	it("said to be a lyric, neither it nor the line below is lost", () => {
		const [line] = parseSong("La La La\ncanto en la escalera").sections[0]?.lines ?? [];
		if (!line) throw new Error("no line");
		expect(settleLine(line, "lyrics")).toEqual([
			{ segments: [{ text: "La La La" }] },
			{ segments: [{ text: "canto en la escalera" }] },
		]);
		const [chords] = settleLine(line, "chords");
		expect(chords?.segments.map(({ chord }) => chord)).toEqual(["A", "A", "A"]);
		expect(chords?.doubt).toBeUndefined();
	});
	it("a mark it cannot read is still pending once the line is chords", () => {
		const draft = parseSong("LAm   FA   Zrk\ncanto en la escalera");
		const [section] = draft.sections;
		if (!section) throw new Error("no section");
		section.lines = section.lines.flatMap((line) => settleLine(line, "chords"));
		expect(doubts(draft.sections)).toBe(1);
	});
});
