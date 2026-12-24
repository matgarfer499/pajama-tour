/**
 * The learner's records on this device. The screen reads and writes here; `sync.ts` carries them to
 * the server and back.
 *
 * shortcut: localStorage holds about 5 MB, some 200 songs. Move to IndexedDB past 3 MB (Ajustes
 * shows the size).
 */
import { useSyncExternalStore } from "react";
import type { Entry, Event } from "@/contract/records";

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

export const waiting = () => [...records.values()].filter((r) => r.state === "waiting");

/** A new version of the app or the server may accept what was refused before. */
export function retryRefused(): void {
	for (const kept of records.values()) {
		if (kept.state === "refused") keep({ ...kept, state: "waiting" });
	}
	changed();
}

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
});

export const useSummary = (): Summary =>
	useSyncExternalStore(subscribe, () => {
		if (!summary || summaryOf !== records) {
			summary = summarise();
			summaryOf = records;
		}
		return summary;
	});
