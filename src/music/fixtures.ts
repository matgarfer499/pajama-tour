/**
 * The only songs of this repo, for tests and for the one the app ships with. Every one is invented:
 * never a real lyric or chord sheet.
 */
import type { Song } from "../contract/records.ts";

export const elevatorWaltz: Song = {
	title: "Vals del ascensor",
	artist: "Los del Quinto",
	art: "lift",
	added_at: "2026-01-05T10:00:00.000Z",
	sheet: {
		pasted: "[A]Subo al quinto en [D]zapatillas\n[A]con la guitarra a la [E]espalda",
		verified: true,
		capo: 0,
		beats: 3,
		bpm: 96,
		sections: [
			{
				name: "Estrofa",
				repeats: 1,
				lines: [
					{
						segments: [
							{ chord: "A", text: "Subo al quinto en " },
							{ chord: "D", text: "zapatillas" },
						],
					},
					{
						segments: [
							{ chord: "A", text: "con la guitarra a la " },
							{ chord: "E", text: "espalda" },
						],
					},
				],
			},
		],
	},
};

/** Two chords: what the app gives to play to whoever has added no song. */
export const lowFridge: Song = {
	title: "La nevera canta bajito",
	artist: "Hielo Seco",
	art: "fridge",
	added_at: "2026-01-05T10:00:00.000Z",
	sheet: {
		pasted: "",
		verified: true,
		capo: 0,
		beats: 4,
		bpm: 80,
		sections: [
			{
				name: "Estrofa",
				repeats: 1,
				lines: [
					{
						segments: [
							{ chord: "Em", text: "La nevera canta ba" },
							{ chord: "Am", text: "jito" },
						],
					},
					{
						segments: [
							{ chord: "Em", text: "una nota que no sé " },
							{ chord: "Am", text: "cuál" },
						],
					},
				],
			},
			{
				name: "Estribillo",
				repeats: 1,
				lines: [
					{
						segments: [
							{ chord: "Am", text: "Mmm, dice, y yo le con" },
							{ chord: "Em", text: "testo" },
						],
					},
					{
						segments: [
							{ chord: "Am", text: "mmm, y dormimos i" },
							{ chord: "Em", text: "gual" },
						],
					},
				],
			},
		],
	},
};

/** As a web page gives it: chords over the lyrics, in Do-Re-Mi, with a line that could be either. */
export const umbrellaText = `[Estrofa]
DOadd9       SOL
Paraguas abierto en agosto
LAm               FA
la gente me mira al pasar
DO           SOL/SI
yo espero una nube pequeña
LAm           FA
que venga conmigo a bailar

[Estribillo]
FA          DO
Llueve, que llueva por dentro
SOL         LAm
que afuera ya sobra calor
La La La La
FA          DO
abro el paraguas y canto
SOL              DO
goteras en clave de sol`;
