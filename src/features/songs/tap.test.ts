import { expect, it } from "vitest";
import { tap, tapped } from "./tap";

it("needs three taps, follows the last ones and starts over after a pause", () => {
	const every = (ms: number, times: number, from = 0) =>
		Array.from({ length: times }, (_, i) => from + i * ms);
	const all = (times: number[]) => times.reduce<number[]>(tap, []);
	expect(tapped(all(every(500, 2)))).toBeUndefined();
	expect(tapped(all(every(500, 3)))).toBe(120);
	expect(tapped(all([...every(1000, 8), ...every(500, 8, 7500)]))).toBe(120);
	expect(tapped(all([...every(500, 4), 9000]))).toBeUndefined();
	expect(tapped([0, 1, 2])).toBe(250);
});
