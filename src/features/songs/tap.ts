/** Beats per minute from the taps, in milliseconds. Undefined until there are three. */
export function tapped(taps: readonly number[]): number | undefined {
	const [first] = taps;
	const last = taps.at(-1);
	if (first === undefined || last === undefined || taps.length < 3) return undefined;
	const bpm = Math.round((60_000 * (taps.length - 1)) / (last - first));
	return Math.min(250, Math.max(30, bpm));
}

/** A pause starts over, and only the last taps count: the hand settles as it goes. */
export function tap(taps: readonly number[], now: number): number[] {
	const last = taps.at(-1);
	return last !== undefined && now - last > 2500 ? [now] : [...taps, now].slice(-8);
}
