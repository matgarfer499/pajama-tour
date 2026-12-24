import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { startPulse } from "./beat";

const ctx = { state: "running", currentTime: 10, outputLatency: 0.1, baseLatency: 0 };
vi.mock("./output", () => ({ audio: () => ctx }));

beforeEach(() => {
	vi.useFakeTimers();
	Object.assign(ctx, { state: "running", currentTime: 10 });
});
afterEach(() => {
	vi.useRealTimers();
});
/** Real time passes for the page, and for the audio only while it runs. */
function pass(seconds: number, audioToo = true) {
	for (let i = 0; i < Math.round(seconds * 100); i++) {
		if (audioToo) ctx.currentTime += 0.01;
		vi.advanceTimersByTime(10);
	}
}

it("hands over each sound ahead, exactly a beat apart, and lights the lamp when it is heard", () => {
	const sounds: number[] = [];
	const lights: number[] = [];
	const end = vi.fn();
	startPulse({
		bpm: 60,
		beats: 4,
		sound: (_, at) => {
			expect(at).toBeGreaterThan(ctx.currentTime);
			sounds.push(at);
		},
		show: () => lights.push(ctx.currentTime),
		end,
	});
	pass(6);
	expect(sounds).toHaveLength(4);
	sounds.slice(1).forEach((at, i) => {
		expect(at - (sounds[i] ?? 0)).toBeCloseTo(1, 6);
	});
	lights.forEach((at, i) => {
		const heard = (sounds[i] ?? 0) + ctx.outputLatency;
		expect(Math.abs(at - heard)).toBeLessThan(0.04);
	});
	expect(end).toHaveBeenCalledOnce();
});

it("a call stops the beat instead of letting it run on in silence", () => {
	const show = vi.fn();
	startPulse({ bpm: 60, show });
	pass(2.5);
	const before = show.mock.calls.length;
	pass(5, false);
	expect(show).toHaveBeenCalledTimes(before);
	pass(1);
	expect(show.mock.calls.length).toBe(before + 1);
});

it("without sound the lamps still keep the beat", () => {
	ctx.state = "suspended";
	const show = vi.fn();
	const sound = vi.fn();
	const end = vi.fn();
	startPulse({ bpm: 120, beats: 8, show, sound, end });
	pass(6, false);
	expect(show).toHaveBeenCalledTimes(8);
	expect(sound).not.toHaveBeenCalled();
	expect(end).toHaveBeenCalledOnce();
});
