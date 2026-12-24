/** What the audio test found, kept on this device until the owner copies it. Never sent anywhere. */
import { useSyncExternalStore } from "react";

const KEY = "pajama.lab";
export type Results = Record<string, unknown[]>;

function load(): Results {
	try {
		return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Results;
	} catch {
		return {};
	}
}

let results = load();
const listeners = new Set<() => void>();
function set(next: Results): void {
	results = next;
	localStorage.setItem(KEY, JSON.stringify(results));
	for (const listener of listeners) listener();
}

export const add = (trial: string, value: unknown) =>
	set({ ...results, [trial]: [...(results[trial] ?? []), value] });
/** Replaces the answer to a question that has only one. */
export const answer = (trial: string, value: unknown) => set({ ...results, [trial]: [value] });
export const clear = (trial: string) =>
	set(Object.fromEntries(Object.entries(results).filter(([key]) => key !== trial)));

export const useResults = () =>
	useSyncExternalStore(
		(listener) => {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		() => results,
	);

/** One line per trial, to paste in the chat. */
export function report(all: Results): string {
	const device = {
		navegador: navigator.userAgent,
		instalada: matchMedia("(display-mode: standalone)").matches,
	};
	return [
		"Pajama Tour, prueba de audio",
		JSON.stringify(device),
		...Object.entries(all).map(([trial, values]) => `${trial}: ${JSON.stringify(values)}`),
	].join("\n");
}
