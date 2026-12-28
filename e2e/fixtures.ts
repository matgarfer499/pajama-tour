import { test as base, expect, type Page } from "@playwright/test";
import { TOKEN } from "../playwright.config.ts";

export const headers = { authorization: `Bearer ${TOKEN}` };

export const test = base.extend({
	page: async ({ page }, use) => {
		const errors: string[] = [];
		page.on("pageerror", (error) => errors.push(String(error)));
		await use(page);
		expect(errors, "uncaught errors in the page").toEqual([]);
	},
});
export { expect, TOKEN };

/** Nothing sticks out sideways, and every control is big enough for a finger. */
export async function expectToFit(page: Page) {
	const problems = await page.evaluate(() => {
		const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
		// Clipped by the screen's own frame: no scrolling can bring it back.
		const lost = [...document.querySelectorAll("nav a, main button, main a")].flatMap((element) => {
			if (element.closest(".overflow-y-auto")) return [];
			const { top, bottom } = element.getBoundingClientRect();
			const nav = document.querySelector("nav")?.getBoundingClientRect();
			const end = nav && nav.width > nav.height && !element.closest("nav") ? nav.top : innerHeight;
			return top >= -0.5 && bottom <= end + 0.5
				? []
				: [`${element.textContent} is cut off: ${top} to ${bottom}`];
		});
		const small = [...document.querySelectorAll("button, a, input, [role=button]")].flatMap(
			(element) => {
				const { width, height, left, right } = element.getBoundingClientRect();
				if (!width) return [];
				const fits = left >= -0.5 && right <= innerWidth + 0.5;
				// The six pegs share the headstock's height: 40 px each on the smallest screen.
				// WebKit gives 43.99998 for 44.
				const least = (element instanceof SVGElement ? 40 : 44) - 0.01;
				return width >= least && height >= least && fits
					? []
					: [`${element.ariaLabel || element.textContent?.trim()}: ${width}x${height} at ${left}`];
			},
		);
		return [...(wide > 0 ? [`${wide}px of sideways scroll`] : []), ...lost, ...small];
	});
	expect(problems).toEqual([]);
}

export const shot = async (page: Page, name: string) => {
	if (!process.env.SHOTS) return;
	// Lamps and beams take a moment to light up.
	await page.waitForTimeout(400);
	const { width = 0 } = page.viewportSize() ?? {};
	await page.screenshot({ path: `${process.env.SHOTS}/${name}-${width}.png` });
};
