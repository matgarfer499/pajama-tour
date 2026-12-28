/**
 * What the app and the Worker exchange (docs/plan.md, "Data model"). Relative imports only: the
 * Worker and Node read this file too.
 */
import { z } from "zod";

export const MAX_SONG_BYTES = 200_000;
export const MAX_BATCH_BYTES = 500_000;
export const MAX_BATCH_RECORDS = 100;

const at = z.iso.datetime({ offset: false });
const id = z.string().regex(/^[a-z0-9-]{1,64}$/);

const Segment = z.strictObject({
	chord: z.string().max(20).optional(),
	/** Whole bars; one when absent. */
	bars: z.int().min(1).max(16).optional(),
	text: z.string().max(500),
});

export const Song = z.strictObject({
	title: z.string().min(1).max(200),
	artist: z.string().max(200).optional(),
	source_url: z.url({ protocol: /^https?$/ }).optional(),
	art: z.string().max(40),
	added_at: at,
	/** Absent while the song is only a wish. */
	sheet: z
		.strictObject({
			/** The text as pasted, to read it again after a parser fix. */
			pasted: z.string().max(100_000),
			verified: z.boolean(),
			key: z.string().max(10).optional(),
			capo: z.int().min(0).max(11),
			beats: z.union([z.literal(3), z.literal(4), z.literal(6)]),
			/** Absent when nobody tapped it: never invented. */
			bpm: z.number().min(30).max(250).optional(),
			sections: z
				.array(
					z.strictObject({
						name: z.string().max(60),
						repeats: z.int().min(1).max(20),
						lines: z.array(z.strictObject({ segments: z.array(Segment).max(60) })).max(300),
					}),
				)
				.max(60),
		})
		.optional(),
});
export type Song = z.infer<typeof Song>;

/** Settings that follow the learner across devices. */
export const Setting = z.strictObject({ value: z.union([z.string().max(200), z.boolean()]) });

/** The learner's own day, in every event: the server's is another one. */
const day = z.iso.date();
const ChordName = z.string().min(1).max(20);
const count = z.int().min(0).max(1000);
const seconds = z.int().min(0).max(86_400);

/** What happened. Days, records, known chords and levels are derived from here (src/progress). */
export const Event = z.discriminatedUnion("type", [
	z.strictObject({
		type: z.literal("tuned"),
		day,
		strings: z.array(z.int().min(1).max(6)).max(6),
		by: z.enum(["mic", "ear"]),
	}),
	/** One minute of changes between two chords. */
	z.strictObject({
		type: z.literal("changes"),
		day,
		pair: z.tuple([ChordName, ChordName]),
		count,
		by: z.enum(["mic", "self"]),
	}),
	/** A chord checked string by string: those that rang. */
	z.strictObject({
		type: z.literal("chord_clean"),
		day,
		chord: ChordName,
		strings: z.array(z.int().min(1).max(6)).max(6),
	}),
	z.strictObject({
		type: z.literal("level_check"),
		day,
		level: z.int().min(0).max(9),
		criterion: z.string().regex(/^[a-z0-9-]{1,40}$/),
		passed: z.boolean(),
	}),
	/** A song played, or a part of it. The stars of a song come from here. */
	z.strictObject({
		type: z.literal("song_run"),
		day,
		song: id,
		version: z.union([z.literal(1), z.literal(2), z.literal(3)]),
		whole: z.boolean(),
		bpm: z.int().min(20).max(250),
		stopped: z.boolean(),
	}),
	z.strictObject({
		type: z.literal("session"),
		day,
		planned_s: seconds,
		practised_s: seconds,
		/** The steps finished, by their id in src/progress/session.ts. */
		steps: z.array(z.string().regex(/^[a-zA-Z0-9-]{1,40}$/)).max(30),
		/** Absent when it was finished. */
		stopped: z.enum(["left", "pain"]).optional(),
	}),
]);
export type Event = z.infer<typeof Event>;

export const Entry = z.discriminatedUnion("kind", [
	z.strictObject({ kind: z.literal("song"), id, at, body: Song.nullable() }),
	z.strictObject({ kind: z.literal("setting"), id, at, body: Setting.nullable() }),
	// Written once: no deleting, and the Worker ignores a second write.
	z.strictObject({ kind: z.literal("event"), id, at, body: Event }),
]);
export type Entry = z.infer<typeof Entry>;

/** Only the envelope: each record is checked on its own, so a bad one does not hold the rest. */
export const Batch = z.strictObject({ records: z.array(z.unknown()).max(MAX_BATCH_RECORDS) });

export type Refusal = { index: number; field: string };
export type PushAnswer = { refused: Refusal[] };
export type PullAnswer = { records: (Entry & { rev: number })[]; more: boolean };
