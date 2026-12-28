/** Builds "Hoy toca": what to practise with the time there is. Pure, so every case can be tested. */
import { CHORDS, type Chord } from "../music/chords.ts";
import { CRITERIA, type Criterion, hasPlayed, type Progress } from "./progress.ts";

export const MINUTES = [5, 15, 30] as const;
export type Minutes = (typeof MINUTES)[number];

export type StepId =
	| Criterion
	| `chord-${Chord}`
	| "tune"
	/** One minute of changes. */
	| "changes"
	/** Strumming along with the chords that are known. */
	| "backing"
	/** A whole song: the learner's own, or the one the app brings. */
	| "song"
	/** Strumming the open strings to the pulse, before the first chord. */
	| "pulse"
	/** Strumming with the strings muted: rests the fingertips. */
	| "rhythm"
	| "rest";

export const STEP_IDS: StepId[] = [
	...(Object.keys(CRITERIA) as Criterion[]),
	...CHORDS.map((chord) => `chord-${chord}` as const),
	"tune",
	"changes",
	"backing",
	"song",
	"pulse",
	"rhythm",
	"rest",
];

export type Step = { id: StepId; minutes: number };

/** Steps that press strings: in the first levels they add up to 15 minutes at most. */
const PRESSING = new Set<StepId>(["changes", "backing", "song", "in-time"]);
export const presses = (id: StepId) => id.startsWith("chord-") || PRESSING.has(id);

/** The chords a step asks for. "all" are the ones known by then. */
export const chordsOf = (id: StepId): readonly Chord[] | "all" => {
	if (id.startsWith("chord-")) return [id.slice("chord-".length) as Chord];
	// The song the app brings has these two; one of the learner's is only picked when they know it.
	if (id === "changes" || id === "in-time" || id === "song") return ["Em", "Am"];
	return id === "backing" ? "all" : [];
};

/** What is still to be learnt, in order. */
function pending({ known, passed, songs }: Progress): StepId[] {
	const all: StepId[] = [
		"parts",
		"chord-Em",
		"open-strings",
		"diagrams",
		"strum",
		"chord-Am",
		"in-time",
		"song",
	];
	return all.filter((id) => {
		if (id === "song") return !hasPlayed({ songs });
		return id.startsWith("chord-")
			? !known.includes(id.slice("chord-".length) as Chord)
			: !passed.has(id as Criterion);
	});
}

/** With sore fingertips nothing is pressed: rhythm, and reading diagrams. */
function sore(minutes: Minutes, started: boolean): Step[] {
	const theory: StepId = started ? "diagrams" : "parts";
	if (minutes === 5)
		return started ? [step("tune", 1), step("rhythm", 4)] : [step("parts", 3), step("tune", 2)];
	return minutes === 15
		? [step("tune", 3), step(theory, 5), step("rhythm", 7)]
		: [step("tune", 4), step(theory, 6), step("rhythm", 10), step("pulse", 10)];
}

const step = (id: StepId, minutes: number): Step => ({ id, minutes });

export function buildSession(progress: Progress, minutes: Minutes, soreFingers = false): Step[] {
	const started = progress.passed.has("parts");
	if (soreFingers) return sore(minutes, started);
	if (!started) {
		if (minutes === 5) return [step("parts", 3), step("tune", 2)];
		const first = [step("parts", 4), step("tune", 5)];
		if (progress.known.includes("Em"))
			return minutes === 15
				? [...first, step("backing", 6)]
				: [
						...first,
						step("open-strings", 4),
						step("diagrams", 5),
						step("rest", 2),
						step("backing", 10),
					];
		return minutes === 15
			? [...first, step("chord-Em", 6)]
			: [
					...first,
					step("chord-Em", 7),
					step("rest", 2),
					step("open-strings", 4),
					step("diagrams", 4),
					step("backing", 4),
				];
	}

	const { known } = progress;
	const both = known.includes("Em") && known.includes("Am");
	const last = known.at(-1);
	const review: StepId | undefined = both ? "changes" : last && `chord-${last}`;
	const [next, after] = pending(progress);
	/** What closes the session: a song, or as near to one as the chords allow. */
	const song = (...soFar: StepId[]): StepId => {
		if (both && !soFar.includes("song")) return "song";
		return known.length > 0 || soFar.some((id) => id.startsWith("chord-")) ? "backing" : "pulse";
	};

	if (minutes === 5) {
		if (next) return [step("tune", 1), step(next, 3), step(song(next), 1)];
		return [step("tune", 1), step("changes", 2), step("song", 2)];
	}
	// Nothing new: a chord again, string by string.
	const fresh = next ?? (last ? (`chord-${last}` as const) : "diagrams");
	if (minutes === 15)
		return review
			? [step("tune", 2), step(review, 3), step(fresh, 5), step(song(fresh), 5)]
			: [step("tune", 2), step(fresh, 6), step(song(fresh), 7)];

	// Only one new thing that presses strings: two would go past the 15 minutes.
	const second = after && !(presses(fresh) && presses(after)) ? after : "diagrams";
	const third = second === fresh ? "strum" : second;
	return [
		step("tune", 2),
		...(review ? [step(review, 4)] : [step("pulse", 4)]),
		step(fresh, 5),
		step("rest", 3),
		step(third, 5),
		step("rhythm", 5),
		step(song(fresh, third), 6),
	];
}

/** Halfway through, the fingertips say enough: what is left stops pressing strings. */
export function soothe(steps: readonly Step[], from: number): Step[] {
	const left = steps.slice(from);
	const pressed = left.filter(({ id }) => presses(id));
	const rest = left.filter(({ id }) => !presses(id) && id !== "rest" && id !== "rhythm");
	const spare = left
		.filter((each) => !rest.includes(each))
		.reduce((sum, { minutes }) => sum + minutes, 0);
	if (!pressed.length) return [...steps];
	return [...steps.slice(0, from), ...rest, step("rhythm", spare)];
}
