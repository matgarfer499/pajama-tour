import { describe, expect, it } from "vitest";
import { Event } from "../contract/records.ts";
import type { Chord } from "../music/chords.ts";
import { CRITERIA, type Criterion, hasPlayed, level, progress, triesToday } from "./progress.ts";
import { buildSession, chordsOf, MINUTES, presses, type StepId, soothe } from "./session.ts";

const day = "2026-01-05";
const chord = (name: Chord): Event => ({
	type: "chord_clean",
	day,
	chord: name,
	strings: [1, 2, 3, 4, 5, 6],
});
const pass = (criterion: Criterion): Event => ({
	type: "level_check",
	day,
	level: CRITERIA[criterion],
	criterion,
	passed: true,
});
const tuned: Event = { type: "tuned", day, strings: [1, 2, 3, 4, 5, 6], by: "mic" };
const changes = (count: number, on = day): Event => ({
	type: "changes",
	day: on,
	pair: ["Em", "Am"],
	count,
	by: "self",
});

const run = (more: Partial<Extract<Event, { type: "song_run" }>> = {}): Event => ({
	type: "song_run",
	day,
	song: "vals",
	version: 1,
	whole: true,
	bpm: 62,
	stopped: false,
	...more,
});

/** Every state a learner can be in: any mix of what has been done. */
const DOABLE = [
	pass("parts"),
	tuned,
	chord("Em"),
	pass("open-strings"),
	pass("diagrams"),
	pass("strum"),
	chord("Am"),
	pass("in-time"),
	run(),
];
const STATES = Array.from({ length: 2 ** DOABLE.length }, (_, mask) =>
	progress(DOABLE.filter((_, i) => mask & (1 << i))),
);

describe("a session, for every state, duration and sore or not", () => {
	const all = STATES.flatMap((state) =>
		MINUTES.flatMap((minutes) =>
			[false, true].map((sore) => ({
				state,
				minutes,
				sore,
				steps: buildSession(state, minutes, sore),
			})),
		),
	);
	const say = (steps: { id: StepId; minutes: number }[]) =>
		steps.map(({ id, minutes }) => `${id} ${minutes}`).join(", ");

	it("never asks for a chord neither known nor taught earlier in it", () => {
		for (const { state, steps } of all) {
			const known = new Set(state.known);
			for (const { id } of steps) {
				const asked = chordsOf(id);
				if (id.startsWith("chord-")) for (const each of asked) known.add(each as Chord);
				else if (asked === "all") expect(known.size, say(steps)).toBeGreaterThan(0);
				else for (const each of asked) expect(known.has(each), say(steps)).toBe(true);
			}
		}
	});
	it("lasts what was asked", () => {
		for (const { steps, minutes } of all)
			expect(
				steps.reduce((sum, each) => sum + each.minutes, 0),
				say(steps),
			).toBe(minutes);
	});
	it("presses strings for 15 minutes at most, and rests in the long one", () => {
		for (const { steps, minutes, sore } of all) {
			const pressed = steps.filter(({ id }) => presses(id));
			expect(
				pressed.reduce((sum, each) => sum + each.minutes, 0),
				say(steps),
			).toBeLessThanOrEqual(sore ? 0 : 15);
			if (minutes === 30 && !sore) expect(say(steps)).toContain("rest");
		}
	});
	it("tunes, and never repeats a step", () => {
		for (const { steps } of all) {
			const ids = steps.map(({ id }) => id);
			expect(ids).toContain("tune");
			expect(new Set(ids).size, say(steps)).toBe(ids.length);
		}
	});
	it("teaches something new while there is something to learn", () => {
		for (const { state, steps, sore } of all) {
			if (sore || state.passed.size + state.known.length + Number(hasPlayed(state)) === 8) continue;
			const fresh = steps.some(({ id }) =>
				id === "song"
					? !hasPlayed(state)
					: id.startsWith("chord-")
						? !state.known.includes(chordsOf(id)[0] as Chord)
						: id in CRITERIA && !state.passed.has(id as Criterion),
			);
			expect(fresh, say(steps)).toBe(true);
		}
	});
	it("once the fingers hurt, what is left presses nothing and lasts the same", () => {
		for (const { steps } of all)
			for (let from = 0; from < steps.length; from++) {
				const eased = soothe(steps, from);
				expect(eased.slice(from).some(({ id }) => presses(id))).toBe(false);
				const sum = (of: typeof steps) => of.reduce((total, each) => total + each.minutes, 0);
				expect(sum(eased)).toBe(sum(steps));
			}
	});
});

describe("what is derived", () => {
	it("counts days of practice once, and tuning alone is not one", () => {
		const stopped: Event = {
			type: "session",
			day: "2026-01-07",
			planned_s: 900,
			practised_s: 0,
			steps: [],
			stopped: "pain",
		};
		const events = [tuned, { ...tuned, day: "2026-01-06" }, changes(3), changes(4), stopped];
		expect(progress(events as Event[]).days).toEqual(["2026-01-05", "2026-01-07"]);
	});
	it("keeps the best of a pair, whichever chord is named first", () => {
		const other = { ...changes(12), pair: ["Am", "Em"] } as Event;
		expect(progress([changes(9), other, changes(7)]).records).toEqual({ "Am-Em": 12 });
	});
	it("counts tries since the last record, today's only", () => {
		const events = [changes(9, "2026-01-04"), changes(8, "2026-01-04"), changes(8), changes(9)];
		expect(triesToday(events, ["Em", "Am"], day)).toBe(2);
		expect(triesToday([...events, changes(10)], ["Em", "Am"], day)).toBe(0);
	});
	it("goes from the bedroom to the living room", () => {
		expect(level(progress([]))).toBe(0);
		expect(level(progress(DOABLE.filter((_, i) => i !== 7)))).toBe(1);
		expect(level(progress(DOABLE))).toBe(2);
	});
	it("a song keeps the stars of the hardest version played whole", () => {
		const runs = [run({ version: 2 }), run(), run({ version: 3, stopped: true })];
		expect(progress(runs).songs).toEqual({ vals: { runs: 3, stars: 2 } });
		expect(progress([run({ version: 3, whole: false })]).songs.vals?.stars).toBe(0);
		expect(hasPlayed(progress([run({ stopped: true })]))).toBe(false);
	});
	it("the living room asks for a whole song", () => {
		expect(level(progress(DOABLE.slice(0, -1)))).toBe(1);
	});
	it("a chord is known with one string still buzzing, not with two", () => {
		const with4 = { ...chord("Em"), strings: [1, 2, 3, 4] } as Event;
		expect(progress([with4]).known).toEqual([]);
		expect(progress([with4, { ...with4, strings: [1, 2, 3, 4, 5] } as Event]).known).toEqual([
			"Em",
		]);
	});
	it("a chord this version does not know is ignored, not a crash", () => {
		expect(progress([{ ...chord("Em"), chord: "F#m7b5" } as Event]).known).toEqual([]);
	});
	it("every event here is one the server takes", () => {
		for (const event of [...DOABLE, changes(3)]) expect(Event.safeParse(event).success).toBe(true);
	});
});
