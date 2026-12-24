import { expect, it } from "vitest";
import { forbidden } from "./check-song-files.ts";

it("rejects tab, score and audio files in any letter case, and anything private", () => {
	const bad = ["a.gp", "x/b.gp5", "c.GPX", "d.musicxml", "e.mxl", "f.MP3", "g.m4a", "docs/h.wav"];
	expect(forbidden([...bad, "private/copia.json"])).toEqual([...bad, "private/copia.json"]);
});

it("lets the app's own sounds and everything else through", () => {
	expect(forbidden(["src/assets/audio/e2.wav", "src/app/main.tsx", "docs/plan.md", ""])).toEqual(
		[],
	);
});
