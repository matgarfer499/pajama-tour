import { expect, it } from "vitest";
import { ENOUGH, QUESTIONS, quiz } from "./quiz";

it("asks ten different questions, each with its right answer once among the options", () => {
	for (let round = 0; round < 200; round++) {
		const questions = quiz();
		expect(questions).toHaveLength(QUESTIONS);
		expect(new Set(questions.map((each) => JSON.stringify(each))).size).toBe(QUESTIONS);
		for (const { options, right, why } of questions) {
			expect(options.filter((each) => each === right)).toHaveLength(1);
			expect(why).toBeTruthy();
		}
	}
	expect(ENOUGH / QUESTIONS).toBe(0.9);
});
