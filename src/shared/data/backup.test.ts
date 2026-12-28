import { afterEach, expect, it, vi } from "vitest";
import { elevatorWaltz } from "@/music/fixtures";
import { backupText, planImport, runImport } from "./backup";
import { allRecords, load, record, save, settle, waiting } from "./store";
import { token } from "./sync";

const kept = new Map<string, string>();
vi.stubGlobal("localStorage", {
	get length() {
		return kept.size;
	},
	key: (i: number) => [...kept.keys()][i] ?? null,
	getItem: (key: string) => kept.get(key) ?? null,
	setItem: (key: string, value: string) => void kept.set(key, value),
	removeItem: (key: string) => void kept.delete(key),
});
const clear = () => {
	kept.clear();
	load();
};
afterEach(clear);

const song = (title: string) =>
	save({ kind: "song", id: "vals", body: { ...elevatorWaltz, title } } as Parameters<
		typeof save
	>[0]);
const fill = () => {
	song("Vals del ascensor");
	save({ kind: "setting", id: "chord-names", body: { value: "syllables" } });
	record({ type: "tuned", day: "2026-01-05", strings: [6], by: "ear" });
};
const read = (text: string) => {
	const plan = planImport(text);
	if (!plan) throw new Error("not a backup");
	return plan;
};

it("everything comes back to an empty device, and goes on to the server", () => {
	fill();
	const before = allRecords();
	const text = backupText();
	clear();
	const plan = read(text);
	expect(plan).toMatchObject({ updated: [], unread: 0 });
	expect(allRecords()).toEqual([]);
	runImport(plan);
	expect(allRecords()).toEqual(before);
	expect(waiting()).toHaveLength(3);
	expect(read(text)).toEqual({ added: [], updated: [], unread: 0 });
});

it("never carries the token", () => {
	localStorage.setItem("pajama.token", "invented-token-0123456789");
	expect(token.get()).toBe("invented-token-0123456789");
	fill();
	expect(backupText()).not.toContain("invented-token");
});

it("what is newer here stays, also when the server already has it", () => {
	song("La de antes");
	const text = backupText();
	song("La de ahora");
	settle(waiting());
	expect(read(text)).toEqual({ added: [], updated: [], unread: 0 });
	const newer = backupText();
	clear();
	runImport(read(text));
	const plan = read(newer);
	expect(plan.updated).toHaveLength(1);
	runImport(plan);
	expect(allRecords()).toMatchObject([{ body: { title: "La de ahora" } }]);
});

it("brings back a song taken off by mistake", () => {
	song("Vals del ascensor");
	const text = backupText();
	save({ kind: "song", id: "vals", body: null });
	const [gone] = allRecords();
	runImport(read(text));
	const [back] = allRecords();
	expect(back?.body).toMatchObject({ title: "Vals del ascensor" });
	expect((back?.at ?? "") > (gone?.at ?? "")).toBe(true);
});

it("leaves out what it cannot read, and any other file", () => {
	fill();
	const file = JSON.parse(backupText()) as { records: unknown[] };
	file.records.push({ kind: "song", id: "../x", at: "ayer", body: { title: 1 } }, null);
	clear();
	expect(read(JSON.stringify(file))).toMatchObject({ added: { length: 3 }, unread: 2 });
	for (const text of ["", "hola", "null", "[]", '{"app":"otra","records":[]}'])
		expect(planImport(text)).toBeNull();
});
