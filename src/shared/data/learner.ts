import { useMemo } from "react";
import { type Names, nameOf } from "@/music/names";
import { progress } from "@/progress/progress";
import { save, useRecords } from "./store";

/** What the learner has done and what follows from it. */
export function useLearner() {
	const { events } = useRecords();
	return useMemo(() => {
		const happened = events.map(({ body }) => body);
		return { events: happened, progress: progress(happened) };
	}, [events]);
}

export function setSetting(id: string, value: string | boolean): void {
	save({ kind: "setting", id, body: { value } });
}

export const NAMES = "chord-names";
export const useNames = (): Names =>
	useRecords().settings[NAMES] === "syllables" ? "syllables" : "letters";
/** Names a chord or a string the way the learner chose. */
export function useNamer(): (chord: string) => string {
	const names = useNames();
	return (chord) => nameOf(chord, names);
}
