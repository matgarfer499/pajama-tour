/** The mic's whole way: sound in, words on the screen. The guitar is synthetic (e2e/guitar.ts). */
import { expect, shot, test } from "./fixtures.ts";

test("@slack a slack string is told to tighten", async ({ page }) => {
	await page.goto("/afinador");
	await page.getByRole("button", { name: "Escuchar la E" }).click();
	await expect(page.getByRole("heading", { name: "Aprieta la 6ª cuerda (E)" })).toBeVisible();
	await shot(page, "afinador-floja");
});

test("@tuned a string in tune is ticked off, and the next one comes", async ({ page }) => {
	await page.goto("/afinador");
	await page.getByRole("button", { name: "Escuchar la E" }).click();
	await expect(page.getByRole("button", { name: "6ª cuerda, E, afinada" })).toBeVisible();
	// The 6th goes on sounding while the 5th is asked for: that is no mistake, until it goes on too long.
	await expect(page.getByRole("heading", { name: "Toca la 5ª cuerda (A)" })).toBeVisible();
	await expect(page.getByRole("heading", { name: "¿Es la 5ª cuerda (A)?" })).toBeVisible({
		timeout: 10_000,
	});
	await expect(page.getByRole("button", { name: "5ª cuerda, A", exact: true })).toBeVisible();
});

test("@tuned the mic is let go on leaving, and all six can be tuned by ear", async ({ page }) => {
	await page.addInitScript(() => {
		const open = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
		navigator.mediaDevices.getUserMedia = async (wanted) => {
			const stream = await open(wanted);
			(window as unknown as { mic: MediaStream }).mic = stream;
			return stream;
		};
	});
	await page.goto("/afinador");
	await page.getByRole("button", { name: "Escuchar la E" }).click();
	await expect(page.getByRole("button", { name: "Escuchar la E" })).toHaveCount(0);
	await page.getByRole("button", { name: "De oído" }).click();
	const mic = () =>
		page.evaluate(() => (window as unknown as { mic: MediaStream }).mic.getTracks()[0]?.readyState);
	await expect.poll(mic).toBe("ended");
	await page.getByRole("button", { name: /^1ª cuerda/ }).click();
	for (const string of [1, 6, 5, 4, 3, 2]) {
		await expect(
			page.getByRole("heading", { name: new RegExp(`Haz que la ${string}ª cuerda`) }),
		).toBeVisible();
		await page.getByRole("button", { name: "Suena igual" }).click();
	}
	await expect(page.getByRole("heading", { name: "Las seis cuerdas suenan bien" })).toBeVisible();
	const events = await page.evaluate(() =>
		Object.entries(localStorage).filter(([key]) => key.startsWith("pajama.record:event/")),
	);
	expect(events).toHaveLength(1);
	expect(events[0]?.[1]).toContain('"by":"ear"');
});

test("@minute the trainer counts by ear and asks before saving", async ({ page }) => {
	test.setTimeout(100_000);
	await page.addInitScript(() => {
		for (const chord of ["Em", "Am"]) {
			const id = chord.toLowerCase();
			const body = { type: "chord_clean", day: "2026-01-05", chord, strings: [1, 2, 3, 4, 5] };
			const kept = { kind: "event", id, at: "2026-01-05T10:00:00.000Z", body };
			localStorage.setItem(`pajama.record:event/${id}`, JSON.stringify(kept));
		}
	});
	await page.goto("/sesion?solo=changes");
	await page.getByRole("button", { name: "Un minuto" }).click();
	await expect(page.getByText(/Te escucho: \d+\. Quedan/)).toBeVisible({ timeout: 15_000 });
	await expect(page.getByRole("heading", { name: "¿Cuántos te han salido?" })).toBeVisible({
		timeout: 70_000,
	});
	// 40 strums, one a second from the start: the first five or six fall in the count-in.
	const heard = Number(/unos (\d+)/.exec(await page.getByText(/He oído unos/).innerText())?.[1]);
	expect(heard).toBeGreaterThanOrEqual(30);
	expect(heard).toBeLessThanOrEqual(39);
	await page.getByRole("button", { name: "Guardar" }).click();
	const saved = await page.evaluate(() =>
		Object.values(localStorage).filter((value) => value.includes('"type":"changes"')),
	);
	expect(saved).toHaveLength(1);
	expect(saved[0]).toContain('"by":"mic"');
});

test("@tuned the mic hears an open string and moves on", async ({ page }) => {
	await page.goto("/sesion?solo=open-strings");
	await page.getByRole("button", { name: "Que escuche el micro" }).click();
	await expect(page.getByRole("heading", { name: "Toca solo la 5ª cuerda" })).toBeVisible();
	// Only the 6th sounds: the 5th is not taken for it.
	await page.waitForTimeout(5000);
	await expect(page.getByRole("heading", { name: "Toca solo la 5ª cuerda" })).toBeVisible();
});

test("@changes the test page counts twenty changes", async ({ page }) => {
	test.setTimeout(60_000);
	await page.goto("/laboratorio");
	const trial = page.locator("section", {
		has: page.getByRole("heading", { name: "Contar cambios" }),
	});
	await trial.getByRole("button", { name: "Empezar" }).click();
	await page.waitForTimeout(26_000);
	await trial.getByRole("button", { name: "Ya está" }).click();
	const counted = await page.evaluate(() => JSON.parse(localStorage.getItem("pajama.lab") ?? "{}"));
	expect(counted["cambios-20"][0]).toBeGreaterThanOrEqual(18);
	expect(counted["cambios-20"][0]).toBeLessThanOrEqual(22);
	expect(counted.filtros[0].sampleRate).toBeGreaterThan(0);
});

test("@tuned without permission it says so and offers the ear", async ({ browser, baseURL }) => {
	const context = await browser.newContext({ baseURL: baseURL ?? "", permissions: [] });
	const page = await context.newPage();
	await page.addInitScript(() => {
		navigator.mediaDevices.getUserMedia = () =>
			Promise.reject(new DOMException("no", "NotAllowedError"));
	});
	await page.goto("/afinador");
	await page.getByRole("button", { name: "Escuchar la E" }).click();
	await expect(page.getByRole("heading", { name: "No puedo escuchar" })).toBeVisible();
	await expect(page.getByRole("button", { name: "Probar otra vez" })).toBeVisible();
	await context.close();
});
