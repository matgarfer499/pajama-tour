/** Everything the app knows of the learner, worked out from what they did. Nothing here is stored. */
import type { Event } from "../contract/records.ts";
import { CHORDS, type Chord, stringsOf } from "../music/chords.ts";

/** What a level asks for, besides tuning and chords. The number is its level. */
export const CRITERIA = {
	parts: 0,
	"open-strings": 0,
	diagrams: 0,
	strum: 1,
	"in-time": 1,
} as const;
export type Criterion = keyof typeof CRITERIA;

export type Pair = readonly [Chord, Chord];
/** The same pair, whichever chord comes first. */
export const pairKey = (pair: readonly [string, string]) => [...pair].sort().join("-");

export type Need = { name: "tune" | "song" | Criterion | `chord-${Chord}`; done: boolean };

export type Progress = {
	/** Days with practice, in order. */
	days: string[];
	/** Chords that rang, all but one string at least, in the order they came. */
	known: Chord[];
	tuned: boolean;
	passed: ReadonlySet<Criterion>;
	/** Most changes in a minute, by pair. */
	records: Readonly<Record<string, number>>;
	/** Songs by id: how often each was played, and the hardest version played whole. */
	songs: Readonly<Record<string, { runs: number; stars: 0 | 1 | 2 | 3 }>>;
};

const isChord = (name: string): name is Chord => (CHORDS as string[]).includes(name);
const isCriterion = (name: string): name is Criterion => Object.hasOwn(CRITERIA, name);

/** `events` in the order they happened. */
export function progress(events: readonly Event[]): Progress {
	const days = new Set<string>();
	const known = new Set<Chord>();
	const passed = new Set<Criterion>();
	const records: Record<string, number> = {};
	const songs: Record<string, { runs: number; stars: 0 | 1 | 2 | 3 }> = {};
	let tuned = false;
	for (const event of events) {
		// Tuning alone is not a day of practice.
		if (event.type !== "tuned") days.add(event.day);
		if (event.type === "tuned" && event.strings.length === 6) tuned = true;
		if (
			event.type === "chord_clean" &&
			isChord(event.chord) &&
			event.strings.length >= stringsOf(event.chord).length - 1
		)
			known.add(event.chord);
		if (event.type === "level_check" && event.passed && isCriterion(event.criterion))
			passed.add(event.criterion);
		if (event.type === "song_run") {
			const { runs, stars } = songs[event.song] ?? { runs: 0, stars: 0 };
			const earned = event.whole && !event.stopped && event.version > stars;
			songs[event.song] = { runs: runs + 1, stars: earned ? event.version : stars };
		}
		if (event.type === "changes") {
			const key = pairKey(event.pair);
			records[key] = Math.max(records[key] ?? 0, event.count);
		}
	}
	return { days: [...days].sort(), known: [...known], tuned, passed, records, songs };
}

/** Goes at the pair today since the last time it got better. Three are a sign to slow down. */
export function triesToday(events: readonly Event[], pair: Pair, day: string): number {
	let best = 0;
	let tries = 0;
	for (const event of events) {
		if (event.type !== "changes" || pairKey(event.pair) !== pairKey(pair)) continue;
		if (event.count > best) {
			best = event.count;
			tries = 0;
		} else if (event.day === day) tries++;
	}
	return tries;
}

/** A whole song without stopping, in any version. */
export const hasPlayed = ({ songs }: Pick<Progress, "songs">) =>
	Object.values(songs).some(({ stars }) => stars);

/** What each venue asks before playing there. */
export function needs({
	known,
	passed,
	tuned,
	songs,
}: Progress): [bedroom: Need[], livingRoom: Need[]] {
	const criterion = (name: Criterion): Need => ({ name, done: passed.has(name) });
	const chord = (name: Chord): Need => ({ name: `chord-${name}`, done: known.includes(name) });
	return [
		[
			criterion("parts"),
			{ name: "tune", done: tuned },
			criterion("open-strings"),
			criterion("diagrams"),
		],
		[
			chord("Em"),
			chord("Am"),
			criterion("strum"),
			criterion("in-time"),
			{ name: "song", done: hasPlayed({ songs }) },
		],
	];
}

/** 0 in the bedroom, 1 in the living room, 2 with both behind. */
export function level(state: Progress): 0 | 1 | 2 {
	const [bedroom, livingRoom] = needs(state);
	if (!bedroom.every((need) => need.done)) return 0;
	return livingRoom.every((need) => need.done) ? 2 : 1;
}
