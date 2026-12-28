import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { umbrellaText } from "../src/music/fixtures.ts";
import { expect, expectToFit, shot, TOKEN, test } from "./fixtures.ts";

const TITLE = "Paraguas en agosto";
const SIZES = [
	[393, 852],
	[320, 568],
	[667, 375],
	[1440, 900],
] as const;

/** The screen as it is at each size, and back to the phone. */
async function looks(page: Page, name: string) {
	for (const [width, height] of [...SIZES.slice(1), SIZES[0]]) {
		await page.setViewportSize({ width, height });
		await page.evaluate(() => document.fonts.ready);
		await expectToFit(page);
		await shot(page, name);
	}
}

async function addSong(page: Page) {
	await page.goto("/canciones");
	await page.getByRole("link", { name: "Añadir canción" }).click();
	await page.getByRole("button", { name: "Seguir" }).click();
	await expect(page.getByRole("alert")).toHaveText("Escribe el título para buscarla.");
	await page.getByLabel("Título").fill(TITLE);
	await looks(page, "add-1-title");
	await page.getByRole("button", { name: "Seguir" }).click();

	const search = page.getByRole("link", { name: "Buscar sus acordes" });
	await expect(search).toHaveAttribute("href", /^https:\/\/duckduckgo\.com\/\?q=acordes%20/);
	await expect(search).toHaveAttribute("rel", "noopener noreferrer");
	await page.getByLabel("Letra con acordes").fill("solo la letra\nsin nada encima");
	await page.getByRole("button", { name: "Ver cómo queda" }).click();
	await expect(page.getByRole("alert")).toContainText("No encuentro acordes");
	await page.getByLabel("Letra con acordes").fill(umbrellaText);
	await looks(page, "add-2-paste");
	await page.getByRole("button", { name: "Ver cómo queda" }).click();

	// The line that could be either stops the way until it is answered.
	await expect(page.getByText("«La La La La» puede ser letra o acordes")).toBeVisible();
	await looks(page, "add-3-review");
	await page.getByRole("button", { name: "Queda una duda por aclarar" }).click();
	await expect(page.getByRole("button", { name: "Es letra" })).toBeInViewport();
	await shot(page, "add-3-doubt");
	await page.getByRole("button", { name: "Es letra" }).click();
	await page.getByRole("button", { name: "Cambiar Cadd9" }).click();
	await page.getByLabel("Otro acorde").fill("patata");
	await page.getByRole("button", { name: "Poner" }).click();
	await expect(page.getByText("No conozco ese acorde")).toBeVisible();
	await looks(page, "add-3-change");
	await page.getByLabel("Otro acorde").fill("DO");
	await page.getByRole("button", { name: "Poner" }).click();
	await expect(page.getByRole("button", { name: "Cambiar Cadd9" })).toBeHidden();
	await page.getByRole("button", { name: "Está bien" }).click();

	await expect(page.getByText("Cejilla en el 5")).toBeVisible();
	await expect(page.getByText("Velocidad aproximada")).toBeVisible();
	await looks(page, "add-4-versions");
	await page.getByRole("button", { name: "Guardar en mi estantería" }).click();
	await expect(page.getByRole("link", { name: new RegExp(TITLE) })).toBeVisible();
	await looks(page, "shelf");
}

test("a pasted song is saved, played offline with a capo and found on the other device", async ({
	page,
	context,
	browser,
}) => {
	test.setTimeout(90_000);
	await page.addInitScript((token) => localStorage.setItem("pajama.token", token), TOKEN);
	await addSong(page);

	await page.evaluate(() => navigator.serviceWorker.ready);
	await page.reload();
	await expect
		.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
		.toBe(true);
	await expect
		.poll(() =>
			page.evaluate(() =>
				Object.entries(localStorage)
					.filter(([key]) => key.startsWith("pajama.record:"))
					.some(([, text]) => text.includes("waiting")),
			),
		)
		.toBe(false);

	await context.setOffline(true);
	await page.reload();
	await page.getByRole("link", { name: new RegExp(TITLE) }).click();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLE);
	await looks(page, "player");
	await page.getByRole("button", { name: "Tocar", exact: true }).click();
	await expect(page.getByRole("dialog", { name: "Pon la cejilla en el traste 5" })).toBeVisible();
	await looks(page, "player-capo");
	await page.getByRole("button", { name: "Ya está puesta" }).click();
	await expect(page.getByText("Coloca G")).toBeVisible();
	await looks(page, "player-count");
	await expect(page.getByText("Coloca G")).toBeHidden({ timeout: 15_000 });
	await looks(page, "player-playing");
	await expect(page.locator("[aria-current]").filter({ hasText: "la gente" })).toBeVisible({
		timeout: 15_000,
	});
	await page.getByRole("button", { name: "Parar" }).click();
	await page.getByRole("button", { name: "Tono" }).click();
	await page.getByRole("button", { name: "Más aguda" }).click();
	await expect(page.getByText("si las pones juntas, chocan")).toBeVisible();
	await looks(page, "player-voice");
	await page.getByRole("button", { name: "Más grave" }).click();
	await page.getByRole("button", { name: "Listo" }).click();
	// The original has no capo: it has to come off first.
	await page.getByRole("button", { name: /^Versión básica/ }).click();
	await page.getByRole("radio", { name: "Original" }).click();
	await page.getByRole("button", { name: "Tocar", exact: true }).click();
	await expect(page.getByRole("dialog", { name: "Quita la cejilla" })).toBeVisible();

	const other = await browser.newContext();
	const second = await other.newPage();
	await second.addInitScript((token) => localStorage.setItem("pajama.token", token), TOKEN);
	await second.goto("/canciones");
	await second.getByRole("link", { name: new RegExp(TITLE) }).click();
	await expect(second.getByRole("main")).toContainText("a sobra calor");
	await other.close();
});

test("the song the app brings, whole, gives its star", async ({ page }) => {
	await page.addInitScript(() =>
		localStorage.setItem(
			"pajama.record:setting/play-nevera",
			JSON.stringify({
				kind: "setting",
				id: "play-nevera",
				at: "2026-01-05T10:00:00.000Z",
				body: { value: JSON.stringify({ version: 1, bpm: 200 }) },
			}),
		),
	);
	await page.goto("/canciones");
	await page.getByRole("link", { name: /La nevera canta bajito/ }).click();
	await expect(page.getByRole("button", { name: "Tocar", exact: true })).toBeVisible();
	await page.keyboard.press("Space");
	await expect(page.getByRole("dialog", { name: "¿Cómo ha ido?" })).toBeVisible({
		timeout: 25_000,
	});
	await looks(page, "player-asking");
	await page.getByRole("button", { name: "Entera, sin parar" }).click();
	await expect(page.getByRole("img", { name: "1 de 3 estrellas" })).toBeVisible();
	await looks(page, "player-star");
	await page.getByRole("button", { name: "Volver a la estantería" }).click();
	await expect(page.getByRole("img", { name: "1 de 3 estrellas" })).toBeVisible();
	await page.goto("/gira");
	await expect(page.getByText("tocar una canción entera")).toHaveCount(0);
});

test("a session never opens a song with chords still to learn", async ({ page }) => {
	await page.addInitScript(() => {
		const put = (kind: string, id: string, body: object) =>
			localStorage.setItem(
				`pajama.record:${kind}/${id}`,
				JSON.stringify({ kind, id, at: "2026-01-05T10:00:00.000Z", body }),
			);
		const rang = { type: "chord_clean", day: "2026-01-05" };
		put("event", "em", { ...rang, chord: "Em", strings: [6, 5, 4, 3, 2, 1] });
		put("event", "am", { ...rang, chord: "Am", strings: [5, 4, 3, 2, 1] });
		const segments = [
			{ chord: "Em", text: "" },
			{ chord: "Am7", text: "" },
		];
		const sheet = { pasted: "", verified: true, capo: 0, beats: 4 };
		put("song", "gotera", {
			title: "La gotera",
			art: "moon",
			added_at: "2026-01-05T10:00:00.000Z",
			sheet: { ...sheet, sections: [{ name: "Todo", repeats: 1, lines: [{ segments }] }] },
		});
		// Am7 is not known; the easy version makes it Am.
		const version = localStorage.getItem("version") ?? "1";
		put("setting", "play-gotera", { value: `{"version":${version}}` });
		// With the capo there, the app's own song asks for barre chords.
		put("setting", "play-nevera", { value: '{"version":3,"capo":3}' });
	});
	await page.goto("/sesion?solo=song");
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("La gotera");
	await page.evaluate(() => localStorage.setItem("version", "3"));
	await page.reload();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("La nevera canta bajito");
	await expect(page.locator("[data-line]").first()).toHaveText("EmLa nevera canta baAmjito");
});

test("a part repeats until it is stopped, and gives no star", async ({ page }) => {
	await page.goto("/cancion/nevera");
	await page.getByRole("button", { name: "Repetir esta parte" }).click();
	await page.getByRole("button", { name: /^Velocidad/ }).click();
	await looks(page, "player-speed");
	await page.getByRole("button", { name: "Más rápido" }).click();
	await expect(page.getByRole("dialog").getByText("56", { exact: true })).toBeVisible();
	await page.getByRole("button", { name: "Listo" }).click();
	await page.getByRole("button", { name: "Hecha" }).click();
	await page.getByRole("button", { name: "Sí, a por la canción entera" }).click();
	await page.goto("/canciones");
	await expect(page.getByRole("img", { name: "0 de 3 estrellas" })).toBeVisible();
});

test("a copy brings everything back to an empty device", async ({ page }) => {
	await addSong(page);
	await page.goto("/canciones?ver=quiero");
	await expect(page.getByRole("link", { name: /Aprende Em/ })).toBeVisible();
	await looks(page, "wishes");
	await page.getByRole("button", { name: new RegExp(TITLE) }).click();
	await expect(page.getByRole("link", { name: "Aprender Em" })).toBeVisible();
	await looks(page, "wish");
	await page.goto("/ajustes");
	const saving = page.waitForEvent("download");
	await page.getByRole("button", { name: "Guardar una copia" }).click();
	const path = await (await saving).path();
	expect(JSON.parse(await readFile(path, "utf8")).records.length).toBeGreaterThan(1);

	await page.evaluate(() => localStorage.clear());
	await page.goto("/canciones");
	await expect(page.getByText("La nevera canta bajito")).toBeVisible();
	await page.goto("/ajustes");
	await page.getByLabel("Archivo de la copia").setInputFiles(path);
	await expect(page.getByText("Añade 1 canción")).toBeVisible();
	await looks(page, "import");
	await page.getByRole("button", { name: "Recuperar", exact: true }).click();
	await page.goto("/canciones");
	await expect(page.getByRole("link", { name: new RegExp(TITLE) })).toBeVisible();
});
