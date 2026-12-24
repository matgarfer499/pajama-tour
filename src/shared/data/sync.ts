/** Carries the records to the server and brings what the other device wrote. */
import { useEffect, useSyncExternalStore } from "react";
import { MAX_BATCH_BYTES, type PullAnswer, type PushAnswer } from "@/contract/records";
import {
	type Kept,
	load,
	receive,
	retryRefused,
	settle,
	subscribe,
	takeFromTab,
	waiting,
} from "./store";

const TOKEN = "pajama.token";
const REV = "pajama.rev";

export const token = {
	get: () => localStorage.getItem(TOKEN) ?? "",
	set(value: string) {
		localStorage.setItem(TOKEN, value.trim());
		// Another token may be another database: read it from the start.
		localStorage.removeItem(REV);
	},
};

export type SyncState = "idle" | "no-token" | "syncing" | "done" | "offline" | "refused" | "broken";
let state: SyncState = "idle";
const watchers = new Set<() => void>();
function setState(next: SyncState): void {
	state = next;
	for (const watcher of watchers) watcher();
}
export const useSyncState = () =>
	useSyncExternalStore(
		(watcher) => {
			watchers.add(watcher);
			return () => watchers.delete(watcher);
		},
		() => state,
	);

class Refused extends Error {
	constructor(readonly status: number) {
		super(`API ${status}`);
	}
}

/** The token travels in the header only: never in a URL, so never in a log or the history. */
async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
	const response = await fetch(path, {
		...init,
		headers: { authorization: `Bearer ${token.get()}` },
		signal: AbortSignal.timeout(20_000),
	});
	if (!response.ok) throw new Refused(response.status);
	return (await response.json()) as T;
}

/** As many records as fit in one request. One alone always goes. */
function batch(all: Kept[]): Kept[] {
	const encoder = new TextEncoder();
	let size = 100;
	const taken: Kept[] = [];
	for (const record of all.slice(0, 100)) {
		size += encoder.encode(JSON.stringify(record)).length + 1;
		if (taken.length && size > MAX_BATCH_BYTES) break;
		taken.push(record);
	}
	return taken;
}

async function push(): Promise<void> {
	for (let sent = batch(waiting()); sent.length; sent = batch(waiting())) {
		const records = sent.map(({ state: _state, ...entry }) => entry);
		const { refused } = await call<PushAnswer>("/api/sync", {
			method: "POST",
			body: JSON.stringify({ records }),
		}).catch((error: unknown) => {
			// Too large on its own: set aside, or it would hold back everything behind it.
			if (error instanceof Refused && error.status === 413 && sent.length === 1)
				return { refused: [{ index: 0, field: "" }] };
			throw error;
		});
		const bad = new Set(refused.map(({ index }) => index));
		settle(sent.filter((_, i) => !bad.has(i)));
		settle(
			sent.filter((_, i) => bad.has(i)),
			"refused",
		);
	}
}

async function pull(): Promise<void> {
	for (let more = true; more; ) {
		const since = localStorage.getItem(REV) ?? "0";
		const answer = await call<PullAnswer>(`/api/sync?since=${since}`);
		receive(answer.records.map(({ rev: _rev, ...entry }) => entry));
		const last = answer.records.at(-1)?.rev;
		if (last !== undefined) localStorage.setItem(REV, String(last));
		more = answer.more && last !== undefined;
	}
}

let running: Promise<void> | undefined;
let again = false;

/** Sends first, then reads. Asked for while it runs, it runs once more afterwards. */
export function sync(): Promise<void> {
	if (!token.get()) {
		setState("no-token");
		return Promise.resolve();
	}
	if (running) {
		again = true;
		return running;
	}
	running = (async () => {
		do {
			again = false;
			setState("syncing");
			try {
				await push();
				await pull();
				setState("done");
			} catch (error) {
				// Whatever it was, what was not sent keeps waiting here.
				if (error instanceof Refused) setState(error.status === 401 ? "refused" : "broken");
				else setState("offline");
			}
		} while (again);
	})().finally(() => {
		running = undefined;
	});
	return running;
}

/** Syncs on opening, on coming back, on reconnecting and shortly after each change. */
export function useSync(): void {
	useEffect(() => {
		load();
		retryRefused();
		void sync();
		let timer: ReturnType<typeof setTimeout> | undefined;
		const stop = subscribe(() => {
			clearTimeout(timer);
			if (waiting().length) timer = setTimeout(() => void sync(), 800);
		});
		const back = () => {
			if (document.visibilityState === "visible") void sync();
		};
		// Another tab of the app on the PC wrote something.
		const other = (event: StorageEvent) => takeFromTab(event.key, event.newValue);
		document.addEventListener("visibilitychange", back);
		addEventListener("online", back);
		addEventListener("storage", other);
		return () => {
			clearTimeout(timer);
			stop();
			document.removeEventListener("visibilitychange", back);
			removeEventListener("online", back);
			removeEventListener("storage", other);
		};
	}, []);
}
