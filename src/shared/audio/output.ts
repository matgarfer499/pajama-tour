import { type Chord, hertz, notesOf } from "@/music/chords";
import { pluckedString } from "./string";

type SessionType = "playback" | "play-and-record";
/** Safari's audio session: without it, the silent switch mutes the app. */
type WithSession = Navigator & { audioSession?: { type: string } };

export function setSession(type: SessionType): void {
	const session = (navigator as WithSession).audioSession;
	if (session) session.type = type;
}

let context: AudioContext | undefined;

/** The app's one AudioContext. The first call must come from a tap: iOS gives no sound otherwise. */
export function audio(): AudioContext {
	if (!context) {
		setSession("playback");
		context = new AudioContext({ latencyHint: "interactive" });
		// A call, another app or the lock screen stop it; coming back is the moment to try again.
		document.addEventListener("visibilitychange", () => {
			if (document.visibilityState === "visible") void context?.resume().catch(() => {});
		});
	}
	if (context.state !== "running") void context.resume().catch(() => {});
	return context;
}

/** What the audio is doing, for the test page. */
export const audioState = () => context?.state ?? "none";

const strings = new Map<number, { buffer: AudioBuffer; rate: number }>();

/** `at` is a moment of the audio clock; without it, now. */
type How = { at?: number; delay?: number; volume?: number };

export function pluck(midi: number, { at, delay = 0, volume = 0.5 }: How = {}): void {
	const ctx = audio();
	let string = strings.get(midi);
	if (!string) {
		const { samples, rate } = pluckedString(hertz(midi), ctx.sampleRate);
		const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
		buffer.copyToChannel(samples, 0);
		string = { buffer, rate };
		strings.set(midi, string);
	}
	const source = new AudioBufferSourceNode(ctx, {
		buffer: string.buffer,
		playbackRate: string.rate,
	});
	source.connect(new GainNode(ctx, { gain: volume })).connect(ctx.destination);
	source.start((at ?? ctx.currentTime) + delay);
}

/** Thumb down through the strings, thickest first. */
export const strumNotes = (notes: readonly number[], { volume = 0.25, ...how }: How = {}) =>
	notes.forEach((midi, i) => {
		pluck(midi, { ...how, delay: i * 0.018, volume });
	});
export const strum = (chord: Chord, how?: How) => strumNotes(notesOf(chord), how);

/** One click of the metronome, at an exact moment of the audio clock. */
export function click(at: number, accent = false): void {
	const ctx = audio();
	const tone = new OscillatorNode(ctx, { frequency: accent ? 1500 : 1050 });
	const gain = new GainNode(ctx, { gain: 0.2 });
	gain.gain.setValueAtTime(0.2, at);
	gain.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
	tone.connect(gain).connect(ctx.destination);
	tone.start(at);
	tone.stop(at + 0.06);
}
