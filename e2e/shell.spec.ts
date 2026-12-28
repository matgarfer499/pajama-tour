import { elevatorWaltz } from "../src/music/fixtures.ts";
import { expect, expectToFit, headers, shot, TOKEN, test } from "./fixtures.ts";

const SCREENS = {
	hoy: "/",
	gira: "/gira",
	canciones: "/canciones",
	quiero: "/canciones?ver=quiero",
	nueva: "/cancion/nueva",
	tocar: "/cancion/nevera",
	"no-esta": "/cancion/ninguna",
	afinador: "/afinador",
	ajustes: "/ajustes",
	laboratorio: "/laboratorio",
};

for (const [width, height] of [
	[393, 852],
	[320, 568],
	[852, 393],
	[667, 375],
	[1440, 900],
] as const) {
	test(`every screen fits ${width}x${height}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		for (const [name, path] of Object.entries(SCREENS)) {
			await page.goto(path);
			await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
			await page.evaluate(() => document.fonts.ready);
			await expectToFit(page);
			await shot(page, name);
		}
	});
}

test("the four tabs open, and say which one is open", async ({ page }) => {
	await page.goto("/");
	const tabs = page.getByRole("navigation", { name: "Principal" });
	for (const [name, title] of [
		["Gira", "Tu gira"],
		["Canciones", "Tus canciones"],
		["Afinador", "Afina tu guitarra"],
		["Hoy", "Hoy conoces tu guitarra"],
	] as const) {
		await tabs.getByRole("link", { name }).click();
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
		await expect(tabs.getByRole("link", { name })).toHaveAttribute("aria-current", "page");
	}
});

test("a wrong token is told apart from a right one", async ({ page }) => {
	await page.goto("/ajustes");
	await expect(page.getByRole("status")).toContainText("Pega tu clave");
	await page.getByLabel("Tu clave").fill("wrong");
	await page.getByRole("button", { name: "Guardar la clave" }).click();
	await expect(page.getByRole("status")).toContainText("La clave no es correcta");
	await page.getByLabel("Tu clave").fill(TOKEN);
	await page.getByRole("button", { name: "Guardar la clave" }).click();
	await expect(page.getByRole("status")).toContainText("Todo está guardado y al día");
});

test("the installed app opens with no connection, also on a screen never visited", async ({
	page,
	context,
}) => {
	await page.goto("/");
	await page.evaluate(() => navigator.serviceWorker.ready);
	await page.reload();
	await expect
		.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
		.toBe(true);
	await context.setOffline(true);
	await page.goto("/afinador");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Afina tu guitarra");
	// The mic's own file is among the ones kept.
	expect(await page.evaluate(async () => (await fetch("/mic-worklet.js")).ok)).toBe(true);
});

test("S2: a synced song is on the device but in no cache", async ({ page, request }) => {
	const saved = await request.post("/api/sync", {
		headers,
		data: {
			records: [{ kind: "song", id: "vals", at: "2026-01-05T10:00:00.000Z", body: elevatorWaltz }],
		},
	});
	expect(await saved.json()).toEqual({ refused: [] });
	await page.addInitScript((token) => localStorage.setItem("pajama.token", token), TOKEN);
	await page.goto("/");
	await page.evaluate(() => navigator.serviceWorker.ready);
	await expect
		.poll(() => page.evaluate(() => localStorage.getItem("pajama.record:song/vals")))
		.toContain("Vals del ascensor");
	const cached = await page.evaluate(async () => {
		const found: { url: string; text: string }[] = [];
		for (const name of await caches.keys()) {
			const cache = await caches.open(name);
			for (const { url } of await cache.keys())
				found.push({ url, text: (await (await cache.match(url))?.text()) ?? "" });
		}
		return found;
	});
	expect(cached.length).toBeGreaterThan(5);
	expect(cached.filter(({ url, text }) => /\/api\//.test(url) || /ascensor/.test(text))).toEqual(
		[],
	);
});

test("S7: the page can talk to its own server and to nobody else", async ({ page }) => {
	await page.goto("/");
	const blocked = await page.evaluate(
		() =>
			new Promise<string>((resolve) => {
				document.addEventListener("securitypolicyviolation", (event) =>
					resolve(event.effectiveDirective),
				);
				fetch("https://example.com/").catch(() => {});
				setTimeout(() => resolve("nothing was blocked"), 3000);
			}),
	);
	expect(blocked).toBe("connect-src");
});
