/** The only songs a test may use. Every one is invented: never a real lyric or chord sheet. */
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
