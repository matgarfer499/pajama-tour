/**
 * The session under way. It is kept here after each step and becomes one event when it ends, or the
 * next time the app opens if the phone closed it halfway: a day of practice is not lost.
 */
import type { Event } from "@/contract/records";
import { record } from "./store";

const KEY = "pajama.session";
type Session = Extract<Event, { type: "session" }>;

/** What did not fit in localStorage. */
let unsaved: Session | undefined;

export function keepDraft(session: Session): void {
	try {
		localStorage.setItem(KEY, JSON.stringify(session));
		unsaved = undefined;
	} catch {
		unsaved = session;
	}
}

export function closeDraft(): void {
	const text = localStorage.getItem(KEY);
	localStorage.removeItem(KEY);
	if (unsaved) {
		// Newer than whatever is in localStorage.
		record(unsaved);
		unsaved = undefined;
		return;
	}
	if (text === null) return;
	try {
		record(JSON.parse(text) as Session);
	} catch {
		// Not JSON: nothing of ours.
	}
}
