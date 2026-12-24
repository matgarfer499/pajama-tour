import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Entry } from "@/contract/records";
import { elevatorWaltz } from "@/music/fixtures";
import { load, receive, record, save, takeFromTab, waiting } from "./store";
import { sync, token } from "./sync";

/** The Worker's rules in a few lines, so the device's side can be tested without it. */
const server = { records: [] as (Entry & { rev: number })[], down: false, refuse: "", calls: 0 };
const kept = new Map<string, string>();

beforeEach(() => {
	Object.assign(server, { records: [], down: false, refuse: "", calls: 0 });
	kept.clear();
	vi.stubGlobal("localStorage", {
		get length() {
			return kept.size;
		},
		key: (i: number) => [...kept.keys()][i] ?? null,
		getItem: (key: string) => kept.get(key) ?? null,
		setItem: (key: string, value: string) => kept.set(key, value),
		removeItem: (key: string) => kept.delete(key),
	});
	vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
		server.calls++;
		if (server.down) throw new TypeError("offline");
		if (new Headers(init.headers).get("authorization") !== "Bearer good")
			return new Response("{}", { status: 401 });
		if (init.method !== "POST") {
			const since = Number(new URL(url, "http://x").searchParams.get("since"));
			return Response.json({ records: server.records.filter((r) => r.rev > since), more: false });
		}
		if (String(init.body).length > 500_000) return new Response("{}", { status: 413 });
		const { records } = JSON.parse(String(init.body)) as { records: Entry[] };
		const refused = records.flatMap((r, index) =>
			r.id === server.refuse ? [{ index, field: "body" }] : [],
		);
		for (const entry of records) {
			if (entry.id === server.refuse) continue;
			const rev = Math.max(0, ...server.records.map((r) => r.rev)) + 1;
			server.records = [...server.records.filter((r) => r.id !== entry.id), { ...entry, rev }];
		}
		return Response.json({ refused });
	});
	load();
	token.set("good");
});
afterEach(() => {
	vi.unstubAllGlobals();
});

const song = (title: string): Omit<Entry, "at"> =>
	({ kind: "song", id: "vals", body: { ...elevatorWaltz, title } }) as Omit<Entry, "at">;
const titleHere = () =>
	(JSON.parse(kept.get("pajama.record:song/vals") ?? "null") as { body: { title: string } }).body
		.title;

it("a change made offline waits, survives closing the app and goes out later", async () => {
	server.down = true;
	record({ type: "tuned", day: "2026-01-05", strings: [6], by: "mic" });
	await sync();
	expect(waiting()).toHaveLength(1);
	load();
	expect(waiting()).toHaveLength(1);
	server.down = false;
	await sync();
	expect(waiting()).toEqual([]);
	expect(server.records).toHaveLength(1);
	expect(server.records[0]).not.toHaveProperty("state");
});

it("a wrong token loses nothing", async () => {
	token.set("bad");
	save(song("Vals"));
	await sync();
	expect(waiting()).toHaveLength(1);
});

it("brings what the other device wrote, but keeps a newer change of its own", async () => {
	save(song("La mía"));
	receive([{ ...song("Vieja"), at: "2020-01-01T00:00:00.000Z" } as Entry]);
	expect(titleHere()).toBe("La mía");
	receive([{ ...song("Nueva"), at: "2999-01-01T00:00:00.000Z" } as Entry]);
	expect(titleHere()).toBe("Nueva");
});

it("a change made while the previous one travels is not lost", async () => {
	save(song("Primera"));
	const going = sync();
	save(song("Segunda"));
	await going;
	expect(waiting()).toEqual([]);
	expect(server.records[0]?.body).toMatchObject({ title: "Segunda" });
});

it("a refused record is set aside, and the rest go through", async () => {
	server.refuse = "vals";
	save(song("Vals"));
	record({ type: "tuned", day: "2026-01-05", strings: [6], by: "ear" });
	await sync();
	expect(waiting()).toEqual([]);
	expect(server.records.map((r) => r.kind)).toEqual(["event"]);
	expect(kept.get("pajama.record:song/vals")).toContain('"refused"');
});

it("asks only for what is new, and starts over with another token", async () => {
	save(song("Vals"));
	await sync();
	expect(kept.get("pajama.rev")).toBe("1");
	token.set("good");
	expect(kept.has("pajama.rev")).toBe(false);
});

it("a refused change is not replaced by the older copy the server has", async () => {
	receive([{ ...song("Vieja"), at: "2026-01-05T10:00:00.000Z" } as Entry]);
	server.refuse = "vals";
	save(song("Nueva"));
	await sync();
	receive([{ ...song("Vieja"), at: "2026-01-05T10:00:00.000Z" } as Entry]);
	expect(titleHere()).toBe("Nueva");
});

it("a record too large for the server does not hold back the rest", async () => {
	save(song("x".repeat(500_001)));
	record({ type: "tuned", day: "2026-01-05", strings: [6], by: "mic" });
	await sync();
	expect(waiting()).toEqual([]);
	expect(server.records.map((r) => r.kind)).toEqual(["event"]);
});

it("another tab's write does not drop what did not fit on this device", () => {
	vi.stubGlobal("localStorage", {
		...localStorage,
		setItem: () => {
			throw new Error("full");
		},
	});
	save(song("Sin sitio"));
	takeFromTab(
		"pajama.record:event/a",
		JSON.stringify({ kind: "event", id: "a", at: "2026-01-05T10:00:00.000Z", body: null }),
	);
	expect(waiting()).toHaveLength(1);
});
