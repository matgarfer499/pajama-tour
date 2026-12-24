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

export const Event = z.discriminatedUnion("type", [
	z.strictObject({
		type: z.literal("tuned"),
		/** The learner's own day: the server's is another one. */
		day: z.iso.date(),
		strings: z.array(z.int().min(1).max(6)).max(6),
		by: z.enum(["mic", "ear"]),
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
