import { afterEach, expect, it, vi } from "vitest";
import { closeDraft, keepDraft } from "./draft";
import { load, waiting } from "./store";

const kept = new Map<string, string>();
const storage = {
	get length() {
		return kept.size;
	},
	key: (i: number) => [...kept.keys()][i] ?? null,
	getItem: (key: string) => kept.get(key) ?? null,
	setItem: (key: string, value: string) => void kept.set(key, value),
	removeItem: (key: string) => void kept.delete(key),
};
vi.stubGlobal("localStorage", storage);
afterEach(() => {
	kept.clear();
	load();
});

const session = (practised_s: number) => ({
	type: "session" as const,
	day: "2026-01-05",
	planned_s: 900,
	practised_s,
	steps: [],
});
const recorded = () => waiting().map(({ body }) => (body as { practised_s: number }).practised_s);

it("becomes one event, once", () => {
	keepDraft(session(60));
	keepDraft(session(120));
	closeDraft();
	closeDraft();
	expect(recorded()).toEqual([120]);
});

it("with no room left, the last one still counts", () => {
	keepDraft(session(60));
	const full = vi.spyOn(storage, "setItem").mockImplementation(() => {
		throw new DOMException("full", "QuotaExceededError");
	});
	keepDraft(session(120));
	closeDraft();
	expect(recorded()).toEqual([120]);
	full.mockRestore();
});
