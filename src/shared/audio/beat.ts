/**
 * The pulse. Sounds are handed to the audio clock a little ahead, and the lamps read that same
 * clock, so what lights up is what is heard. With no sound (a device without an output, or one that
 * refuses it) the page's own clock keeps the beat, and the lamps go on.
 */
import { useEffect, useRef, useState } from "react";
import { audio } from "./output";

/** Seconds of sound handed over in advance: more than a busy page is late. */
const AHEAD = 0.2;
const LEAD_IN = 0.15;
/** How long the audio gets to start before the page's clock takes over. */
const PATIENCE = 0.6;

export type Pulse = {
	bpm: number;
	/** Stops after this many. */
	beats?: number;
	/** Schedules the sound of beat `n` at a moment of the audio clock. */
	sound?: (n: number, at: number) => void;
	/** Beat `n` is what is heard now. */
	show: (n: number) => void;
	end?: () => void;
};

export function startPulse({ bpm, beats = Number.POSITIVE_INFINITY, sound, show, end }: Pulse) {
	const ctx = audio();
	const page = () => performance.now() / 1000;
	const asked = page();
	const step = 60 / bpm;
	let clock: (() => number) | null = null;
	let heard = false;
	let start = 0;
	let next = 0;
	let shown = -1;

	const tick = () => {
		if (!clock) {
			heard = ctx.state === "running";
			if (!heard && page() - asked < PATIENCE) return;
			clock = heard ? () => ctx.currentTime : page;
			start = clock() + LEAD_IN;
		}
		const now = clock();
		for (; next < beats && start + next * step < now + AHEAD; next++) {
			const at = start + next * step;
			// Late: the page was asleep. Its sound would come in a burst.
			if (heard && at > now - 0.03) sound?.(next, Math.max(at, now));
		}
		const late = heard ? ctx.outputLatency || ctx.baseLatency || 0 : 0;
		const beat = Math.floor((now - late - start) / step);
		if (beat >= beats) {
			clearInterval(timer);
			end?.();
			return;
		}
		if (beat > shown) {
			shown = beat;
			show(beat);
		}
	};
	const timer = setInterval(tick, 20);
	return () => clearInterval(timer);
}

/** The beat being heard while `on`, or -1. */
export function usePulse({ on, bpm, beats, sound, end }: Omit<Pulse, "show"> & { on: boolean }) {
	const [beat, setBeat] = useState(-1);
	const latest = useRef({ sound, end });
	useEffect(() => {
		latest.current = { sound, end };
	});
	useEffect(() => {
		if (!on) return;
		const stop = startPulse({
			bpm,
			...(beats === undefined ? {} : { beats }),
			sound: (n, at) => latest.current.sound?.(n, at),
			show: setBeat,
			end: () => latest.current.end?.(),
		});
		return () => {
			stop();
			setBeat(-1);
		};
	}, [on, bpm, beats]);
	return beat;
}
