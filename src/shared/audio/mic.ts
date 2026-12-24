import { useEffect, useRef, useState } from "react";
import { audio, setSession } from "./output";

export type MicState = "off" | "asking" | "listening" | "denied" | "missing";
export type MicInfo = { sampleRate: number; settings: MediaTrackSettings };
type OnBlock = (block: Float32Array, info: MicInfo) => void;

const FILTERS_OFF = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };

/** Opens the mic and calls `onBlock` with every 1024 samples. The answer closes it. */
async function open(onBlock: OnBlock, signal: AbortSignal, onEnd: () => void): Promise<void> {
	const ctx = audio();
	setSession("play-and-record");
	const stream = await navigator.mediaDevices.getUserMedia({ audio: FILTERS_OFF });
	const stop = () => {
		for (const track of stream.getTracks()) track.stop();
	};
	// The learner left while iOS was asking.
	if (signal.aborted) return stop();
	signal.addEventListener("abort", stop);
	// A call or another app took the mic. Our own stop() does not fire this.
	stream.getAudioTracks()[0]?.addEventListener("ended", onEnd);

	await ctx.audioWorklet.addModule("/mic-worklet.js");
	if (signal.aborted) return;
	const source = ctx.createMediaStreamSource(stream);
	const blocks = new AudioWorkletNode(ctx, "mic-blocks", { numberOfOutputs: 1 });
	const info = {
		sampleRate: ctx.sampleRate,
		settings: stream.getAudioTracks()[0]?.getSettings() ?? {},
	};
	blocks.port.onmessage = ({ data }: MessageEvent<Float32Array>) => onBlock(data, info);
	// Safari only runs a node that leads somewhere; this one gives out silence.
	source.connect(blocks).connect(ctx.destination);
	signal.addEventListener("abort", () => {
		blocks.port.onmessage = null;
		source.disconnect();
		blocks.disconnect();
	});
}

/** Whether the learner already let the mic in since the app was opened. */
let allowed = false;
export const micAllowed = () => allowed;

/** Listens while `on`, and lets the mic go as soon as it is not, or the screen is left. */
export function useMic(on: boolean, onBlock: OnBlock): MicState {
	const [state, setState] = useState<MicState>("off");
	const latest = useRef(onBlock);
	useEffect(() => {
		latest.current = onBlock;
	});
	useEffect(() => {
		if (!on) return;
		if (!navigator.mediaDevices?.getUserMedia) {
			setState("missing");
			return;
		}
		const leave = new AbortController();
		setState("asking");
		const ended = () => {
			leave.abort();
			setSession("playback");
			setState("off");
		};
		open((block, info) => latest.current(block, info), leave.signal, ended).then(
			() => {
				allowed = true;
				if (!leave.signal.aborted) setState("listening");
			},
			(error: unknown) => {
				if (leave.signal.aborted) return;
				const refused = error instanceof DOMException && error.name === "NotAllowedError";
				setState(refused ? "denied" : "missing");
				leave.abort();
				setSession("playback");
			},
		);
		return () => {
			leave.abort();
			setSession("playback");
			setState("off");
		};
	}, [on]);
	return state;
}

/** Keeps the last `size` samples of a stream of blocks. */
export function slidingWindow(size: number) {
	const kept = new Float32Array(size);
	let seen = 0;
	return (block: Float32Array): Float32Array | null => {
		kept.copyWithin(0, block.length);
		kept.set(block, size - block.length);
		seen += block.length;
		return seen >= size ? kept : null;
	};
}
