import { expect, it } from "vitest";
import { readChoices } from "./choices";

it("reads what was kept, and starts afresh from anything else", () => {
	const kept = { version: 2, voice: -1, capo: 3, bpm: 70 } as const;
	expect(readChoices(JSON.stringify(kept))).toEqual(kept);
	const fresh = { version: 1 };
	for (const text of [undefined, true, "", "null", "[1]", '{"version":9,"capo":-1,"bpm":1e9}'])
		expect(readChoices(text)).toEqual(fresh);
});
