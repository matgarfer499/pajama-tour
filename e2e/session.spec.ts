/** Each duration, sore fingers, pain, no microphone and no connection. */
import type { Page } from "@playwright/test";
import { expect, expectToFit, shot, test } from "./fixtures.ts";

const day = "2026-01-05";
const strings = [1, 2, 3, 4, 5, 6];
const did = {
	tuned: { type: "tuned", day, strings, by: "ear" },
	Em: { type: "chord_clean", day, chord: "Em", strings },
	Am: { type: "chord_clean", day, chord: "Am", strings: [1, 2, 3, 4, 5] },
	...Object.fromEntries(
		["parts", "open-strings", "diagrams", "strum", "in-time"].map((criterion) => [
			criterion,
			{ type: "level_check", day, level: 0, criterion, passed: true },
		]),
	),
} as Record<string, object>;

/** A learner who has done these things already. */
const having = (page: Page, names: string[]) =>
	page.addInitScript(
		(bodies) => {
			if (localStorage.getItem("seeded")) return;
			localStorage.setItem("seeded", "yes");
			bodies.forEach((body, i) => {
				localStorage.setItem(
					`pajama.record:event/past-${i}`,
					JSON.stringify({
						kind: "event",
						id: `past-${i}`,
						at: `2026-01-05T10:00:0${i}.000Z`,
						body,
					}),
				);
			});
		},
		names.map((name) => did[name]),
	);
const events = (page: Page, type: string) =>
	page.evaluate(
		(wanted) =>
			Object.entries(localStorage)
				.filter(([key]) => key.startsWith("pajama.record:event/"))
				.map(([, value]) => JSON.parse(value).body)
				.filter((body) => body.type === wanted && body.day !== "2026-01-05"),
		type,
	);
const ALL = Object.keys(did);

for (const [minutes, count] of [
	[5, 3],
	[15, 4],
	[30, 7],
] as const) {
	test(`${minutes} minutes: every step opens, fits and can be left`, async ({ page }) => {
		await having(page, ["parts", "tuned", "Em"]);
		await page.goto("/");
		await page.getByRole("radio", { name: `${minutes} minutos`, exact: true }).click();
		await expectToFit(page);
		await shot(page, `hoy-${minutes}`);
		await page.getByRole("link", { name: `Empezar, ${minutes} minutos` }).click();
		for (let step = 1; step <= count; step++) {
			await expect(page.getByRole("img", { name: `Paso ${step} de ${count}` })).toBeVisible();
			await expectToFit(page);
			await shot(page, `sesion-${minutes}-${step}`);
			await page.getByRole("button", { name: "Salir de la sesión" }).click();
			await page
				.getByRole("button", { name: step < count ? "Saltar este paso" : "Terminar por hoy" })
				.click();
		}
		// Nothing was done: no day is made up.
		await expect(page.getByRole("link", { name: "Hoy" })).toBeVisible();
		expect(await events(page, "session")).toEqual([]);
	});
}

test("sore fingertips: nothing is pressed, and it can be said halfway", async ({ page }) => {
	await having(page, ["parts", "tuned", "Em"]);
	await page.goto("/");
	await page.getByRole("button", { name: "Me duelen los dedos" }).click();
	await shot(page, "dolor");
	await page.getByRole("button", { name: "Me escuecen las yemas" }).click();
	const title = page.getByRole("heading", { level: 1 });
	await expect(title).toHaveText("Hoy descansan los dedos");
	await page.getByRole("button", { name: "Me duelen los dedos" }).click();
	await expect(title).not.toHaveText("Hoy descansan los dedos");

	await page.getByRole("radio", { name: "15 minutos" }).click();
	await page.getByRole("link", { name: "Empezar, 15 minutos" }).click();
	await page.getByRole("button", { name: "Salir de la sesión" }).click();
	await page.getByRole("button", { name: "Saltar este paso" }).click();
	await expect(title).toHaveText("El acorde Em");
	await page.getByRole("button", { name: "Me duelen los dedos" }).click();
	await page.getByRole("button", { name: "Me escuecen las yemas" }).click();
	await expect(title).not.toHaveText("El acorde Em");
});

test("tingling ends the session, and the day still counts", async ({ page }) => {
	await having(page, ["parts", "tuned", "Em"]);
	await page.goto("/sesion?minutos=15");
	await page.getByRole("button", { name: "Me duelen los dedos" }).click();
	await page.getByRole("button", { name: /^Hormigueo/ }).click();
	await expect(page.getByRole("dialog", { name: "Hoy no toques más" })).toBeVisible();
	await page.getByRole("button", { name: "Terminar por hoy" }).click();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hoy, a descansar");
	await expect(page.getByText("Este día también cuenta. 2 días practicados.")).toBeVisible();
	expect(await events(page, "session")).toMatchObject([{ stopped: "pain" }]);
	await page.goto("/");
	await page.getByRole("button", { name: "Me duelen los dedos" }).click();
	await page.getByRole("button", { name: /^Hormigueo/ }).click();
	await page.getByRole("button", { name: "Terminar por hoy" }).click();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hoy, a descansar");
});

test("the phone closes the app halfway: what was done is not lost", async ({ page }) => {
	await having(page, ["parts", "tuned", "Em"]);
	await page.goto("/sesion?minutos=15");
	await page.getByRole("button", { name: "De oído" }).click();
	for (const string of [6, 5, 4, 3, 2, 1]) {
		await expect(
			page.getByRole("heading", { name: new RegExp(`Haz que la ${string}ª`) }),
		).toBeVisible();
		await page.getByRole("button", { name: "Suena igual" }).click();
	}
	await page.getByRole("button", { name: "Listo" }).click();
	await expect(page.getByRole("img", { name: "Paso 2 de 4" })).toBeVisible();
	await page.goto("/");
	await expect(page.getByText("2 días practicados.")).toBeVisible();
	expect(await events(page, "session")).toMatchObject([{ steps: ["tune"], stopped: "left" }]);
});

test("a minute of changes, counted by hand when the mic is denied", async ({ page }) => {
	test.setTimeout(110_000);
	await having(page, ALL);
	await page.addInitScript(() => {
		navigator.mediaDevices.getUserMedia = () =>
			Promise.reject(new DOMException("no", "NotAllowedError"));
	});
	await page.goto("/sesion?solo=changes");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Un minuto de cambios");
	await expectToFit(page);
	await shot(page, "cambios");
	await page.getByRole("button", { name: "Un minuto" }).click();
	await expect(page.getByRole("heading", { name: "No puedo escuchar" })).toBeVisible();
	await page.getByRole("button", { name: "Cuento yo" }).click();
	await expect(page.getByText("Cuenta tú")).toBeVisible({ timeout: 10_000 });
	await shot(page, "cambios-minuto");
	await expect(page.getByRole("heading", { name: "¿Cuántos te han salido?" })).toBeVisible({
		timeout: 70_000,
	});
	await page.getByRole("button", { name: "5 más" }).click();
	await page.getByRole("button", { name: "1 más" }).click();
	await expectToFit(page);
	await shot(page, "cambios-cuantos");
	await page.getByRole("button", { name: "Guardar" }).click();
	await expect(page.getByRole("heading", { name: "Nuevo récord: 6" })).toBeVisible();
	expect(await events(page, "changes")).toMatchObject([
		{ pair: ["Em", "Am"], count: 6, by: "self" },
	]);
	await page.getByRole("button", { name: "Seguir" }).click();
	await expect(page.getByText("6 cambios Am–Em")).toBeVisible();
});

test("changes in time: a minute at sixty, and the learner judges", async ({ page }) => {
	test.setTimeout(130_000);
	await having(
		page,
		ALL.filter((name) => name !== "in-time"),
	);
	await page.goto("/sesion?solo=in-time");
	await page.getByRole("button", { name: "Empezar" }).click();
	await expect(page.getByText("Cuenta hasta cuatro")).toBeVisible();
	await expect(page.getByText("Ahora viene")).toBeVisible({ timeout: 10_000 });
	await shot(page, "a-tiempo");
	// A bar is not the minute: stopping starts it over, with no way on.
	await page.getByRole("button", { name: "Parar" }).click();
	await expect(page.getByRole("button", { name: "Empezar" })).toBeVisible();
	await expect(page.getByRole("button", { name: "Con esto me vale" })).toBeHidden();
	await page.getByRole("button", { name: "Empezar" }).click();
	await expect(page.getByText("Tiempo.")).toBeVisible({ timeout: 70_000 });
	await page.getByRole("button", { name: "Seguir" }).click();
	await page.getByRole("button", { name: "Sí" }).click();
	expect(await events(page, "level_check")).toMatchObject([{ criterion: "in-time", passed: true }]);
	await page.getByRole("link", { name: "Ver la gira" }).click();
	// What is left for the living room is a whole song.
	await expect(page.getByText("tocar una canción entera")).toBeVisible();
});

test("a single step from the tour brings the chords it needs first", async ({ page }) => {
	await having(page, ["parts", "tuned", "Em"]);
	await page.goto("/sesion?solo=in-time");
	await expect(page.getByRole("img", { name: "Paso 1 de 2" })).toBeVisible();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("El acorde Am");
	// Skipping it does not lead to an exercise that needs it.
	await page.getByRole("button", { name: "Salir de la sesión" }).click();
	await page.getByRole("button", { name: "Saltar este paso" }).click();
	await expect(page.getByRole("link", { name: "Hoy" })).toBeVisible();
	await page.goto("/sesion?solo=nonsense&minutos=999");
	await expect(page.getByRole("img", { name: "Paso 1 de 4" })).toBeVisible();
});

test("the quiz passes with nine and tells the right answer", async ({ page }) => {
	await having(page, ["parts", "tuned", "Em"]);
	await page.goto("/sesion?solo=diagrams");
	for (let i = 0; i < 10; i++) {
		await expect(page.getByText(`Pregunta ${i + 1} de 10`)).toBeVisible();
		await page.locator(".grid-cols-3 button").first().click();
		await expect(page.getByText(/^(Eso es|Casi)\. /)).toBeVisible();
		await page.getByRole("button", { name: i < 9 ? "Siguiente" : "Ver cómo ha ido" }).click();
	}
	const score = Number((await page.getByRole("heading", { name: /de 10$/ }).innerText())[0]);
	expect(await events(page, "level_check")).toMatchObject([
		{ criterion: "diagrams", passed: score === 9 },
	]);
});

test("offline, a session works and is sent later", async ({ page, context }) => {
	await having(page, ["parts", "tuned", "Em"]);
	await page.goto("/");
	await page.evaluate(() => navigator.serviceWorker.ready);
	await page.reload();
	await expect
		.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
		.toBe(true);
	await context.setOffline(true);
	await page.goto("/sesion?solo=chord-Am");
	for (let i = 0; i < 2; i++)
		await page.getByRole("button", { name: "Puesto, siguiente dedo" }).click();
	await page.getByRole("button", { name: "Puesto, a probarlo" }).click();
	for (let i = 0; i < 5; i++) await page.getByRole("button", { name: "Suena clara" }).click();
	await page.getByRole("button", { name: "Seguir" }).click();
	await expect(page.getByText("Am ya suena.")).toBeVisible();
	expect(await events(page, "chord_clean")).toHaveLength(1);
});

test("a title goes on the list, comes off it, and is only text", async ({ page }) => {
	await page.goto("/canciones?ver=quiero");
	const title = "Vals <img src=x onerror=alert(1)> del ascensor";
	await page.getByLabel("Título de la canción").fill(title);
	await page.getByRole("button", { name: "Apuntar" }).click();
	await expect(page.getByRole("listitem")).toContainText(title);
	await expect(page.locator("li img")).toHaveCount(0);
	await expectToFit(page);
	await shot(page, "canciones-lista");
	await page.reload();
	await page.getByRole("button", { name: /^Quitar/ }).click();
	await expect(page.getByRole("listitem")).toHaveCount(0);
});

test("chords can be called Do, Re, Mi", async ({ page }) => {
	await having(page, ["parts", "tuned", "Em"]);
	await page.goto("/ajustes");
	await page.getByRole("button", { name: "Do, Re, Mi" }).click();
	await page.goto("/sesion?solo=chord-Am");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("El acorde Lam");
	await page.goto("/afinador");
	await expect(page.getByRole("button", { name: "6ª cuerda, Mi" })).toBeVisible();
	await expect(page.getByRole("button", { name: "Escuchar la Mi" })).toBeVisible();
	await shot(page, "afinador-do-re-mi");
});

for (const [width, height] of [
	[320, 568],
	[667, 375],
	[1440, 900],
] as const) {
	test(`each step fits ${width}x${height}`, async ({ page }) => {
		await having(page, ALL);
		await page.setViewportSize({ width, height });
		await page.goto("/");
		await page.getByRole("radio", { name: "30 minutos" }).click();
		await expectToFit(page);
		await shot(page, "hoy-30");
		for (const step of [
			"parts",
			"tune",
			"open-strings",
			"diagrams",
			"strum",
			"in-time",
			"changes",
			"backing",
			"song",
			"rhythm",
			"rest",
			"chord-Em",
		]) {
			await page.goto(`/sesion?solo=${step}`);
			await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
			await page.evaluate(() => document.fonts.ready);
			await expectToFit(page);
			await shot(page, `paso-${step}`);
		}
		await page.goto("/descanso");
		await expectToFit(page);
		await shot(page, "fin");
	});
}
