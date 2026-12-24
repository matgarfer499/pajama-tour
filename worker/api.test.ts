/** The API in workerd with a local D1, through Wrangler's test harness. */
import { mkdirSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestHarness, experimental_readRawConfig } from "wrangler";
import type { PullAnswer, PushAnswer } from "../src/contract/records.ts";
import { ROUTES } from "../src/contract/routes.ts";
import { elevatorWaltz } from "../src/music/fixtures.ts";

const TOKEN = "test-token";
const { rawConfig } = experimental_readRawConfig({ config: "./wrangler.jsonc" });
const { secrets: _secrets, env: _env, ...config } = rawConfig;
// An empty root keeps a developer's own .dev.vars out, so the paths are made absolute.
const harness = (token: string) =>
	createTestHarness({
		root: mkdtempSync(join(tmpdir(), "pajama-api-test-")),
		workers: [
			{
				config: {
					...config,
					main: resolve(config.main ?? ""),
					assets: { ...config.assets, directory: resolve("dist") },
					d1_databases: (config.d1_databases ?? []).map((db) => ({
						...db,
						migrations_dir: resolve("migrations"),
					})),
					vars: { API_TOKEN: token },
				},
			},
		],
	});
const server = harness(TOKEN);

const call = (method: string, path: string, body?: unknown, token: string | null = TOKEN) =>
	server.fetch(path, {
		method,
		headers: token ? { authorization: `Bearer ${token}` } : {},
		...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
	});
const push = async (...records: unknown[]) =>
	(await (await call("POST", "/api/sync", { records })).json()) as PushAnswer;
const pull = async (since = 0) =>
	(await (await call("GET", `/api/sync?since=${since}`)).json()) as PullAnswer;

const T1 = "2026-01-05T10:00:00.000Z";
const T2 = "2026-01-05T11:00:00.000Z";
const song = (at = T1, title = elevatorWaltz.title) => ({
	kind: "song",
	id: "vals",
	at,
	body: { ...elevatorWaltz, title },
});
const tuned = (id: string, strings = [6]) => ({
	kind: "event",
	id,
	at: T1,
	body: { type: "tuned", day: "2026-01-05", strings, by: "mic" },
});

beforeAll(async () => {
	mkdirSync("dist", { recursive: true });
	await server.listen();
});
beforeEach(async () => {
	await server.getWorker().applyD1Migrations("DB");
});
afterEach(async () => {
	await server.reset();
});
afterAll(async () => {
	await server.close();
});

describe("S1: no song without the token", () => {
	for (const route of ROUTES) {
		const [method = "", path = ""] = route.split(" ");
		for (const [name, token] of [
			["no token", null],
			["a wrong token", "wrong"],
			["a token that only starts right", `${TOKEN}x`],
		] as const) {
			it(`${route} refuses ${name}`, async () => {
				await push(song());
				const body = method === "GET" ? undefined : { records: [song(T2, "Otra")] };
				const response = await call(method, path, body, token);
				expect(response.status).toBe(401);
				expect(await response.text()).toBe('{"error":"unauthorised"}');
				// And the refused call left no trace.
				expect((await pull()).records).toHaveLength(1);
				expect((await pull()).records[0]?.body).toMatchObject({ title: elevatorWaltz.title });
			});
		}
		it(`${route} is never cached`, async () => {
			const response = await call(method, path, method === "GET" ? undefined : { records: [] });
			expect(response.status).toBe(200);
			expect(response.headers.get("cache-control")).toBe("no-store");
		});
	}

	it("an unset secret refuses everyone, on every route", async () => {
		const unset = harness("");
		await unset.listen();
		for (const route of ROUTES) {
			const [method = "", path = ""] = route.split(" ");
			for (const authorization of ["Bearer ", "Bearer undefined", "Bearer null"]) {
				const response = await unset.fetch(path, { method, headers: { authorization } });
				expect(response.status, `${route} ${authorization}`).toBe(401);
			}
		}
		await unset.close();
	});

	it("an unknown route asks for the token before saying it does not exist", async () => {
		expect((await call("GET", "/api/songs", undefined, null)).status).toBe(401);
		expect((await call("GET", "/api/songs")).status).toBe(404);
	});
});

describe("S3 and S7: what the Worker says and calls", () => {
	it("a refusal names the field, never its content", async () => {
		const bad = song();
		const response = await call("POST", "/api/sync", {
			records: [{ ...bad, body: { ...bad.body, secreto: "letra pegada" } }, tuned("a")],
		});
		const text = await response.text();
		expect(JSON.parse(text)).toEqual({ refused: [{ index: 0, field: "body" }] });
		expect(text).not.toMatch(/letra|secreto|Vals/);
		// The good record in the same batch went in.
		expect((await pull()).records.map((r) => r.id)).toEqual(["a"]);
	});

	it("the Worker makes no outgoing request", () => {
		for (const file of readdirSync("worker").filter((f) => /(?<!test)\.ts$/.test(f))) {
			expect(readFileSync(`worker/${file}`, "utf8"), file).not.toMatch(/\bfetch\s*\(/);
		}
	});
});

describe("sync", () => {
	it("gives back what was stored, only what is new since a rev", async () => {
		await push(song(), tuned("a"));
		const all = await pull();
		expect(all.more).toBe(false);
		expect(all.records.map((r) => r.id)).toEqual(["vals", "a"]);
		expect(all.records[0]?.body).toEqual(elevatorWaltz);
		const last = all.records.at(-1)?.rev ?? 0;
		expect((await pull(last)).records).toEqual([]);
		await push(tuned("b"));
		expect((await pull(last)).records.map((r) => r.id)).toEqual(["b"]);
	});

	it("the later write wins, whatever the order of arrival", async () => {
		await push(song(T2, "Nueva"));
		await push(song(T1, "Vieja"));
		expect((await pull()).records[0]?.body).toMatchObject({ title: "Nueva" });
	});

	it("deleting a song removes its content and tells the other device", async () => {
		await push(song());
		const seen = (await pull()).records[0]?.rev ?? 0;
		await push({ ...song(T2), body: null });
		const { records } = await pull(seen);
		expect(records).toHaveLength(1);
		expect(records[0]).toMatchObject({ id: "vals", body: null });
	});

	it("an event is written once", async () => {
		await push(tuned("a", [6]));
		await push({ ...tuned("a", [1]), at: T2 });
		expect((await pull()).records[0]?.body).toMatchObject({ strings: [6] });
	});

	it("a clock ahead does not own the record", async () => {
		await push(song("2099-01-01T00:00:00.000Z", "Del futuro"));
		const at = (await pull()).records[0]?.at ?? "";
		expect(Date.parse(at)).toBeLessThanOrEqual(Date.now());
		await push(song(new Date(Date.now() + 5).toISOString(), "De hoy"));
		expect((await pull()).records[0]?.body).toMatchObject({ title: "De hoy" });
	});

	it("pages through more than one page without losing any", async () => {
		const ids = Array.from({ length: 100 }, (_, i) => `e${i}`);
		await push(...ids.map((id) => tuned(id)));
		await push(tuned("last"));
		const seen: string[] = [];
		for (let since = 0, more = true; more; ) {
			const page = await pull(since);
			seen.push(...page.records.map((r) => r.id));
			since = page.records.at(-1)?.rev ?? since;
			more = page.more;
		}
		expect(seen).toEqual([...ids, "last"]);
	});

	it("refuses what is not a batch, or is too large", async () => {
		expect((await call("POST", "/api/sync", "nope")).status).toBe(400);
		expect((await call("POST", "/api/sync", { songs: [] })).status).toBe(400);
		expect((await call("POST", "/api/sync", "x".repeat(500_001))).status).toBe(413);
		expect((await call("GET", "/api/sync?since=-1")).status).toBe(400);
	});
});
