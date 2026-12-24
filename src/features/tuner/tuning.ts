/** What the tuner thinks, apart from how it hears or looks, so it can be tested without a mic. */
import type { Reading } from "@/shared/audio/pitch";

/** Strings by their number: 6 is the thickest. They are tuned in this order. */
export const STRINGS = [6, 5, 4, 3, 2, 1] as const;
export type StringNumber = (typeof STRINGS)[number];
export const NOTE: Record<StringNumber, number> = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 };
export const LETTER: Record<StringNumber, string> = {
	6: "E",
	5: "A",
	4: "D",
	3: "G",
	2: "B",
	1: "E",
};

export type Mode = "auto" | "one" | "ear";

export const IN_TUNE = 6;
/** Beyond this the string is close to snapping. */
export const TOO_TIGHT = 75;
/** Farther than this it is probably another string. */
const ANOTHER_STRING = 350;
/** How long it must stay in tune before it counts. */
const HOLD_MS = 650;
/** With no sound for this long, the last reading is forgotten. */
const FORGET_MS = 2500;
const DEAF_MS = 7000;
/** The string before goes on ringing this long: it is not a mistake of the learner. */
const RINGING_MS = 6000;

export type Tuning = {
	string: StringNumber;
	done: readonly StringNumber[];
	/** Cents away from the note; null until the string has been heard. */
	cents: number | null;
	recent: readonly number[];
	changedAt: number;
	heardAt: number;
	/** Since when it has been in tune, or null. */
	since: number | null;
	/** Nothing heard for a while: time to say so. */
	deaf: boolean;
};

export const startTuning = (now: number, string: StringNumber = 6): Tuning => ({
	string,
	done: [],
	cents: null,
	recent: [],
	// Nothing was ringing before the first one.
	changedAt: Number.NEGATIVE_INFINITY,
	heardAt: now,
	since: null,
	deaf: false,
});

export const goTo = (state: Tuning, string: StringNumber, now: number): Tuning => ({
	...startTuning(now, string),
	changedAt: now,
	done: state.done,
});

export const nextString = (done: readonly StringNumber[]) => STRINGS.find((s) => !done.includes(s));

const middle = (values: readonly number[]) =>
	[...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;

/** One look at the mic: a reading of the current string, or null when nothing clear sounds. */
export function listen(state: Tuning, reading: Reading | null, now: number): Tuning {
	if (!reading) {
		const quiet = now - state.heardAt;
		if (quiet > FORGET_MS && state.cents !== null)
			return { ...state, cents: null, recent: [], since: null };
		if (quiet > DEAF_MS && !state.deaf) return { ...state, deaf: true };
		return state;
	}
	if (Math.abs(reading.cents) > ANOTHER_STRING && now - state.changedAt < RINGING_MS) return state;
	// The middle of the last five: one wild reading does not move the light.
	const recent = [...state.recent, reading.cents].slice(-5);
	const cents = middle(recent);
	const good = recent.length >= 3 && Math.abs(cents) < IN_TUNE;
	const since = good ? (state.since ?? now) : null;
	const next = { ...state, recent, cents, since, heardAt: now, deaf: false };
	if (since === null || now - since < HOLD_MS) {
		// A string that has drifted is no longer done.
		const drifted = !good && recent.length >= 5 && Math.abs(cents) > IN_TUNE * 2;
		return drifted ? { ...next, done: state.done.filter((s) => s !== state.string) } : next;
	}
	return finish(next);
}

/** The learner says so, or the mic has held it long enough. */
export const finish = (state: Tuning): Tuning =>
	state.done.includes(state.string) ? state : { ...state, done: [...state.done, state.string] };

export type Advice =
	"play" | "deaf" | "another" | "too-tight" | "hold" | "tighten" | "loosen" | "ok";

export function advice({ cents, deaf, done, string }: Tuning): Advice {
	if (cents === null) return done.includes(string) ? "ok" : deaf ? "deaf" : "play";
	if (Math.abs(cents) > ANOTHER_STRING) return "another";
	if (cents > TOO_TIGHT) return "too-tight";
	if (Math.abs(cents) < IN_TUNE) return done.includes(string) ? "ok" : "hold";
	return cents < 0 ? "tighten" : "loosen";
}
