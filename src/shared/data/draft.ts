/**
 * The session under way. It is kept here after each step and becomes one event when it ends, or the
 * next time the app opens if the phone closed it halfway: a day of practice is not lost.
 */
import type { Event } from "@/contract/records";
import { record } from "./store";

const KEY = "pajama.session";
type Session = Extract<Event, { type: "session" }>;

export function keepDraft(session: Session): void {
	try {
		localStorage.setItem(KEY, JSON.stringify(session));
	} catch {
		// No room: only the safety net is lost, not the session.
	}
}

export function closeDraft(): void {
	const text = localStorage.getItem(KEY);
	if (text === null) return;
	localStorage.removeItem(KEY);
	try {
		record(JSON.parse(text) as Session);
	} catch {
		// Not JSON: nothing of ours.
	}
}
