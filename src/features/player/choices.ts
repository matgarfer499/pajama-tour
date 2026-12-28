/** How the learner plays each song. It follows them to the other device, as a setting. */
import type { Choices, Version } from "@/music/versions";
import { setSetting } from "@/shared/data/learner";
import { useRecords } from "@/shared/data/store";

export type Kept = Choices & { version: Version };

export const choicesId = (song: string) => `play-${song}`.slice(0, 64);

const whole = (value: unknown, from: number, to: number) =>
	Number.isInteger(value) && Number(value) >= from && Number(value) <= to
		? Number(value)
		: undefined;

/** Written by any version of the app, so nothing in it is taken for granted. */
export function readChoices(text: unknown): Kept {
	let found: Record<string, unknown> = {};
	try {
		const parsed: unknown = typeof text === "string" ? JSON.parse(text) : null;
		if (parsed && typeof parsed === "object") found = parsed as Record<string, unknown>;
	} catch {
		// Not ours: the song starts from its first version.
	}
	return {
		version: (whole(found.version, 1, 3) ?? 1) as Version,
		voice: whole(found.voice, -6, 6),
		capo: whole(found.capo, 0, 7),
		bpm: whole(found.bpm, 30, 200),
	};
}

export const keepChoices = (song: string, kept: Kept) =>
	setSetting(choicesId(song), JSON.stringify(kept));

export const useChoices = (song: string): Kept =>
	readChoices(useRecords().settings[choicesId(song)]);
