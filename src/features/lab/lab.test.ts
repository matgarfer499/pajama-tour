import { expect, it } from "vitest";
import { hertz } from "@/music/chords";
import { render } from "@/shared/audio/string";
import { pluckWatch } from "./pluck-watch";
import { wav } from "./wav";

it("sums up a pluck once, a ringing one longer than a muted one", () => {
	const listen = (seconds: number) => {
		const watch = pluckWatch(48000);
		const sound = new Float32Array(48000 * 3);
		sound.set(render(hertz(57), 48000, seconds), 12000);
		const found = [];
		for (let i = 0; i + 1024 <= sound.length; i += 1024) {
			const pluck = watch(sound.subarray(i, i + 1024), hertz(57));
			if (pluck) found.push(pluck);
		}
		return found;
	};
	const [clean, ...more] = listen(2);
	expect(more).toEqual([]);
	expect(Math.abs(clean?.cents ?? 99)).toBeLessThan(5);
	expect(clean?.soundsMs).toBeGreaterThan(800);
	expect(listen(0.12)[0]?.soundsMs ?? 0).toBeLessThan(300);
});

it("writes a WAV that says how long it is", () => {
	const file = wav([new Float32Array(1024).fill(2)], 48000);
	const view = new DataView(file);
	expect(file.byteLength).toBe(44 + 2048);
	expect(view.getUint32(24, true)).toBe(48000);
	expect(view.getInt16(44, true)).toBe(0x7fff);
});
