import { expect, it } from "vitest";
import { advice, goTo, listen, nextString, startTuning, type Tuning } from "./tuning";

const reading = (cents: number) => ({ hz: 82.4, cents, clarity: 0.99 });
/** Feeds the same reading every 40 ms for a while. */
function hear(state: Tuning, cents: number | null, ms: number, from: number): Tuning {
	let next = state;
	for (let t = 0; t < ms; t += 40)
		next = listen(next, cents === null ? null : reading(cents), from + t);
	return next;
}

it("says what to do with the string", () => {
	const start = startTuning(0);
	expect(advice(start)).toBe("play");
	expect(advice(hear(start, -30, 300, 0))).toBe("tighten");
	expect(advice(hear(start, 30, 300, 0))).toBe("loosen");
	expect(advice(hear(start, 2, 300, 0))).toBe("hold");
	expect(advice(hear(start, 500, 300, 0))).toBe("another");
	expect(advice(hear(start, -1200, 300, 0))).toBe("another");
});

it("warns before a string snaps", () => {
	expect(advice(hear(startTuning(0), 80, 300, 0))).toBe("too-tight");
});

it("a string counts only after holding in tune", () => {
	const brief = hear(startTuning(0), 2, 400, 0);
	expect(brief.done).toEqual([]);
	const held = hear(startTuning(0), 2, 900, 0);
	expect(held.done).toEqual([6]);
	expect(advice(held)).toBe("ok");
	expect(nextString(held.done)).toBe(5);
});

it("one wild reading changes nothing", () => {
	const held = hear(startTuning(0), 2, 400, 0);
	expect(advice(listen(held, reading(1200), 401))).toBe("hold");
});

it("a string that drifts is not done any more", () => {
	const held = hear(startTuning(0), 2, 900, 0);
	expect(hear(held, -25, 400, 1000).done).toEqual([]);
});

it("says it hears nothing, and forgets an old reading", () => {
	expect(advice(hear(startTuning(0), null, 7500, 0))).toBe("deaf");
	const old = hear(startTuning(0), -30, 300, 0);
	expect(advice(hear(old, null, 3000, 300))).toBe("play");
});

it("changing string keeps the ones that are done", () => {
	const held = hear(startTuning(0), 2, 900, 0);
	expect(goTo(held, 5, 1000)).toMatchObject({ string: 5, done: [6], cents: null });
});

it("the string before, still ringing, is not taken for a mistake", () => {
	const ringing = { hz: 82.4, cents: -500, clarity: 0.99 };
	const next = goTo(startTuning(0), 5, 1000);
	expect(advice(listen(next, ringing, 2000))).toBe("play");
	expect(advice(listen(next, ringing, 6000))).toBe("another");
});
