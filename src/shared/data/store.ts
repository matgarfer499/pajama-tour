/**
 * The learner's records on this device. The screen reads and writes here; `sync.ts` carries them to
 * the server and back.
 *
 * shortcut: localStorage holds about 5 MB, some 200 songs. Move to IndexedDB past 3 MB (Ajustes
 * shows the size).
 */
import { useSyncExternalStore } from "react";
import type { Entry, Event, Song } from "@/contract/records";

const PREFIX = "pajama.record:";
/** `waiting` has not reached the server; `refused` reached it and was out of contract. */
export type Kept = Entry & { state?: "waiting" | "refused" };

const keyOf = ({ kind, id }: Pick<Entry, "kind" | "id">) => `${PREFIX}${kind}/${id}`;

let records = new Map<string, Kept>();
let full = false;
const listeners = new Set<() => void>();
const changed = () => {
	for (const listener of listeners) listener();
};

function parse(text: string | null): Kept | null {
	try {
		return text === null ? null : (JSON.parse(text) as Kept);
	} catch {
		return null;
	}
}

export function load(): void {
	records = new Map();
	for (let i = 0; i < localStorage.length; i++) {
		const key = localStorage.key(i);
		const kept = key?.startsWith(PREFIX) ? parse(localStorage.getItem(key)) : null;
		if (key && kept) records.set(key, kept);
	}
	changed();
}

/** Another tab wrote this one. Only this one: what did not fit in localStorage lives here alone. */
export function takeFromTab(key: string | null, value: string | null): void {
	const kept = key?.startsWith(PREFIX) ? parse(value) : null;
	if (!key || !kept) return;
	records.set(key, kept);
	changed();
}

function keep(record: Kept): void {
	const key = keyOf(record);
	records.set(key, record);
	try {
		localStorage.setItem(key, JSON.stringify(record));
		full = false;
	} catch {
		// Still on screen and on its way to the server; Ajustes says this device is full.
		full = true;
	}
}

/** Saves something the learner did. It waits here until the server has it. */
export function save(entry: Omit<Entry, "at">): void {
	const before = records.get(keyOf(entry));
	// Never earlier than what it replaces, or a clock that stepped back would lose the write.
	const at = new Date(Math.max(Date.now(), before ? Date.parse(before.at) + 1 : 0)).toISOString();
	keep({ ...entry, at, state: "waiting" } as Kept);
	changed();
}

export const record = (event: Event) =>
	save({ kind: "event", id: crypto.randomUUID(), body: event } as Omit<Entry, "at">);

/** The server has these, unless the learner changed them again meanwhile. */
export function settle(sent: Kept[], state?: "refused"): void {
	for (const { state: _state, ...entry } of sent) {
		if (records.get(keyOf(entry))?.at !== entry.at) continue;
		keep(state ? { ...entry, state } : entry);
	}
	changed();
}

/** What another device wrote. A newer change the server does not have stays. */
export function receive(entries: Entry[]): void {
	for (const entry of entries) {
		const here = records.get(keyOf(entry));
		if (here?.state && here.at > entry.at) continue;
		keep(entry);
	}
	changed();
}

export const allRecords = (): Kept[] => [...records.values()];

/** From a backup: as written there, or later than the deletion it undoes. The server gets it too. */
export function bring(entries: Entry[]): void {
	for (const entry of entries) {
		const before = records.get(keyOf(entry));
		const after = before ? Date.parse(before.at) + 1 : 0;
		const at = new Date(Math.max(Date.parse(entry.at), after)).toISOString();
		keep({ ...entry, at, state: "waiting" });
	}
	changed();
}

export const waiting = () => [...records.values()].filter((r) => r.state === "waiting");

/** A new version of the app or the server may accept what was refused before. */
export function retryRefused(): void {
	for (const kept of records.values()) {
		if (kept.state === "refused") keep({ ...kept, state: "waiting" });
	}
	changed();
}

type Happened = { at: string; body: Event };
export type Records = {
	/** In the order they happened. */
	events: Happened[];
	/** Newest first. */
	songs: { id: string; at: string; body: Song }[];
	settings: Readonly<Record<string, string | boolean>>;
};
let all: Records | undefined;

function sorted(): Records {
	const found: Records & { settings: Record<string, string | boolean> } = {
		events: [],
		songs: [],
		settings: {},
	};
	for (const { kind, id, at, body } of records.values()) {
		if (!body) continue;
		if (kind === "event") found.events.push({ at, body });
		if (kind === "song") found.songs.push({ id, at, body });
		if (kind === "setting") found.settings[id] = body.value;
	}
	found.events.sort((a, b) => a.at.localeCompare(b.at));
	found.songs.sort((a, b) => b.body.added_at.localeCompare(a.body.added_at));
	return found;
}

/** Everything the learner has, as it is on this device. */
export const useRecords = (): Records =>
	useSyncExternalStore(subscribe, () => {
		all ??= sorted();
		return all;
	});

export type Summary = {
	total: number;
	waiting: number;
	refused: number;
	full: boolean;
	bytes: number;
};
let summary: Summary | undefined;
let summaryOf: Map<string, Kept> | undefined;

function summarise(): Summary {
	const all = [...records.values()];
	return {
		total: all.length,
		waiting: all.filter((r) => r.state === "waiting").length,
		refused: all.filter((r) => r.state === "refused").length,
		full,
		bytes: all.reduce((sum, r) => sum + JSON.stringify(r).length * 2, 0),
	};
}

export function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}
listeners.add(() => {
	summaryOf = undefined;
	all = undefined;
});

export const useSummary = (): Summary =>
	useSyncExternalStore(subscribe, () => {
		if (!summary || summaryOf !== records) {
			summary = summarise();
			summaryOf = records;
		}
		return summary;
	});
