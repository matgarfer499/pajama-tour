/** Day one, from an empty app to lights out, all of it confirmed by hand. */
import { expect, expectToFit, shot, test } from "./fixtures.ts";

test("the first day: the guitar, tuning by ear and Em", async ({ page }) => {
	test.setTimeout(60_000);
	await page.goto("/");
	const title = page.getByRole("heading", { level: 1 });
	await expect(title).toHaveText("Hoy conoces tu guitarra");
	await shot(page, "dia1-hoy");
	await page.getByRole("link", { name: "Empezar, 15 minutos" }).click();

	await expect(page.getByRole("img", { name: "Paso 1 de 3" })).toBeVisible();
	await page.getByRole("button", { name: "Pala" }).click();
	await expect(page.getByRole("heading", { name: "Pala" })).toBeVisible();
	for (const [name, next] of [
		["Así se coge", "Ya la tengo así"],
		["Seis cuerdas de nailon", "Entendido"],
		["Tus dedos tienen número", "Entendido"],
		["La derecha tiene letras", "Entendido"],
		["Así se lee un acorde", "Entendido"],
		["Y así una melodía", "Listo"],
	] as const) {
		await expect(title).toHaveText(name);
		if (name.startsWith("Seis"))
			await expect(page.getByText("No le pongas nunca cuerdas de acero")).toBeVisible();
		await expectToFit(page);
		await shot(page, `dia1-${name}`);
		await page.getByRole("button", { name: next }).click();
	}

	await expect(title).toHaveText("Afina tu guitarra");
	await expectToFit(page);
	await page.getByRole("button", { name: "De oído" }).click();
	for (const string of [6, 5, 4, 3, 2, 1]) {
		await expect(
			page.getByRole("heading", { name: new RegExp(`Haz que la ${string}ª`) }),
		).toBeVisible();
		await page.getByRole("button", { name: "Suena igual" }).click();
	}
	await page.getByRole("button", { name: "Listo" }).click();

	await expect(title).toHaveText("El acorde Em");
	await expect(page.getByRole("heading", { name: "dedo 2 (corazón)" })).toBeVisible();
	await shot(page, "dia1-em");
	await page.getByRole("button", { name: "traste" }).click();
	await expect(page.getByRole("dialog", { name: "Traste" })).toBeVisible();
	await page.getByRole("button", { name: "Entendido" }).click();
	await page.getByRole("button", { name: "Puesto, siguiente dedo" }).click();
	await page.getByRole("button", { name: "Puesto, a probarlo" }).click();
	await page.getByRole("button", { name: "Zumba o no suena" }).click();
	await shot(page, "dia1-zumba");
	await page.getByRole("button", { name: "Probar otra vez" }).click();
	for (const string of [6, 5, 4, 3, 2, 1]) {
		await expect(page.getByRole("heading", { name: `la ${string}ª cuerda` })).toBeVisible();
		await page.getByRole("button", { name: "Suena clara" }).click();
	}
	await expect(page.getByRole("heading", { name: "Em ya es tuyo" })).toBeVisible();
	await page.getByRole("button", { name: "Seguir" }).click();

	await expect(title).toHaveText("Por hoy, a dormir");
	await expect(page.getByText("1 día practicado.")).toBeVisible();
	await expect(page.getByText("Em ya suena.")).toBeVisible();
	await expectToFit(page);
	await shot(page, "dia1-fin");

	await page.getByRole("link", { name: "Ver la gira" }).click();
	await expect(page.getByRole("img", { name: "2 de 4" })).toBeVisible();
	await page.reload();
	await expect(page.getByRole("img", { name: "2 de 4" })).toBeVisible();
	await page.getByRole("link", { name: "Hoy" }).click();
	await expect(page.getByText("1 día practicado.")).toBeVisible();
});
