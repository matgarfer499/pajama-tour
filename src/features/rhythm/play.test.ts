import { expect, it } from "vitest";
import { clock } from "./play";

it("never shows sixty seconds", () => {
	expect([119.5, 120, 60.2, 59.1, 0].map(clock)).toEqual(["2:00", "2:00", "1:01", "1:00", "0:00"]);
});
