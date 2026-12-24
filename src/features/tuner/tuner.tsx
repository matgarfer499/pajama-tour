import { useEffect, useRef, useState } from "react";
import { tv } from "tailwind-variants";
import { hertz } from "@/music/chords";
import { noiseFloor } from "@/shared/audio/level";
import { micAllowed, slidingWindow, useMic } from "@/shared/audio/mic";
import { audio, pluck } from "@/shared/audio/output";
import { pitchReader, WINDOW } from "@/shared/audio/pitch";
import { useNamer } from "@/shared/data/learner";
import { record } from "@/shared/data/store";
import { localDay } from "@/shared/local-day";
import { Button } from "@/shared/ui/button";
import { Choice } from "@/shared/ui/choice";
import { Icon } from "@/shared/ui/icon";
import { useWakeLock } from "@/shared/wake-lock";
import { Headstock } from "./headstock";
import { Spotlight } from "./spotlight";
import {
	advice,
	finish,
	goTo,
	LETTER,
	listen,
	type Mode,
	NOTE,
	nextString,
	type StringNumber,
	startTuning,
	type Tuning,
} from "./tuning";
import { words } from "./words";

const tuner = tv({
	slots: {
		root: "flex min-h-0 flex-1 flex-col desk:flex-row desk:items-center",
		pegs: "min-h-0 desk:overflow-hidden flex-1 px-4 pt-2 desk:h-full",
		panel:
			"relative z-1 grid shrink-0 gap-2.5 rounded-t-[28px] bg-deep px-4.5 pt-4.5 pb-3.5 desk:mr-10 desk:w-105 desk:rounded-[28px] desk:p-6 short:desk:mr-4 short:desk:w-78 short:gap-1.5 short:pt-3 short:pb-2",
		say: "min-h-17 text-center short:min-h-14",
		title: "text-[21px] desk:text-2xl short:text-lg",
		note: "text-[15px] text-lilac short:text-sm short:leading-tight",
	},
});

/** Two looks at the string per 4096 samples: some 23 a second. */
const BLOCKS_PER_LOOK = 2;

export function Tuner({ onDone }: { onDone: () => void }) {
	const name = useNamer();
	const [mode, setMode] = useState<Mode>("auto");
	const [state, setState] = useState<Tuning>(() => startTuning(performance.now()));
	// iOS may ask for the mic on every launch, so the question comes on a tap, never by itself.
	const [wanted, setWanted] = useState(micAllowed);
	const finished = state.done.length === 6;
	const listening = wanted && mode !== "ear" && !finished;

	const ear = useRef<{
		rate: number;
		push: ReturnType<typeof slidingWindow>;
		read: ReturnType<typeof pitchReader>;
		floor: ReturnType<typeof noiseFloor>;
	}>(undefined);
	const blocks = useRef(0);
	const mic = useMic(listening, (block, { sampleRate }) => {
		if (ear.current?.rate !== sampleRate)
			ear.current = {
				rate: sampleRate,
				push: slidingWindow(WINDOW),
				read: pitchReader(sampleRate),
				floor: noiseFloor(sampleRate),
			};
		const { push, read, floor } = ear.current;
		const window = push(block);
		const quiet = floor(block);
		if (!window || ++blocks.current % BLOCKS_PER_LOOK) return;
		const now = performance.now();
		setState((s) => listen(s, read(window, hertz(NOTE[s.string]), quiet), now));
	});
	useWakeLock(!finished && (listening || mode === "ear"));

	// The clock for "I hear nothing" starts when the mic does.
	useEffect(() => {
		if (mic === "listening") setState((s) => ({ ...s, heardAt: performance.now(), deaf: false }));
	}, [mic]);

	// A string is done: a moment to enjoy it, then the next one.
	const isDone = state.done.includes(state.string);
	useEffect(() => {
		if (!isDone || finished || mode === "one") return;
		const timer = setTimeout(() => {
			const next = nextString(state.done);
			if (!next) return;
			setState((s) => goTo(s, next, performance.now()));
			if (mode === "ear") pluck(NOTE[next], { volume: 0.8 });
		}, 900);
		return () => clearTimeout(timer);
	}, [isDone, finished, mode, state.done]);

	// Only when it becomes finished: changing the mode afterwards is not another tuning.
	// biome-ignore lint/correctness/useExhaustiveDependencies: see above
	useEffect(() => {
		if (!finished) return;
		record({
			type: "tuned",
			day: localDay(),
			strings: [1, 2, 3, 4, 5, 6],
			by: mode === "ear" ? "ear" : "mic",
		});
	}, [finished]);

	const pick = (string: StringNumber) => {
		// Touching a string that was done checks it again.
		setState((s) =>
			goTo({ ...s, done: s.done.filter((each) => each !== string) }, string, performance.now()),
		);
		if (mode === "ear") pluck(NOTE[string], { volume: 0.8 });
	};
	const change = (next: Mode) => {
		setMode(next);
		setState((s) => goTo(s, s.string, performance.now()));
		if (next === "ear" && !finished) pluck(NOTE[state.string], { volume: 0.8 });
	};

	const what = advice(state);
	const { title, note } = words({
		mode,
		mic,
		what,
		string: state.string,
		name: name(LETTER[state.string]),
		finished,
	});
	const heard = mic === "listening" && state.cents !== null;
	const { root, pegs, panel, say, title: titleStyle, note: noteStyle } = tuner();
	return (
		<div className={root()}>
			<div className={pegs()}>
				<Headstock
					current={finished ? null : state.string}
					done={state.done}
					ringing={heard}
					tight={heard && what === "too-tight"}
					turn={heard && (what === "tighten" || what === "loosen" || what === "too-tight")}
					onPick={pick}
				/>
			</div>
			<section className={panel()}>
				<div className={say()} aria-live="polite">
					<h2 className={titleStyle()}>{title}</h2>
					<p className={noteStyle()}>{note}</p>
				</div>
				<Spotlight
					cents={heard && what !== "another" ? state.cents : null}
					found={finished || (heard && (what === "hold" || what === "ok"))}
				/>
				<Choice
					label="Modo"
					value={mode}
					onChange={change}
					options={[
						{ value: "auto", name: "Automático", icon: "mic" },
						{ value: "one", name: "Una cuerda", icon: "headstock" },
						{ value: "ear", name: "De oído", icon: "ear" },
					]}
				/>
				{finished ? (
					<Button onClick={onDone}>Listo</Button>
				) : mode === "ear" ? (
					<div className="grid grid-cols-[1fr_1.6fr] gap-2.5">
						<Button look="second" onClick={() => pluck(NOTE[state.string], { volume: 0.8 })}>
							<Icon name="sound" />
							Oírla
						</Button>
						<Button onClick={() => setState(finish)}>Suena igual</Button>
					</div>
				) : mic === "listening" ? null : (
					<Button
						disabled={mic === "asking"}
						onClick={() => {
							audio();
							// After a refusal, off and on again asks once more.
							setWanted(false);
							setTimeout(() => setWanted(true));
						}}
					>
						<Icon name="mic" />
						{mic === "denied" || mic === "missing"
							? "Probar otra vez"
							: `Escuchar la ${name(LETTER[state.string])}`}
					</Button>
				)}
			</section>
		</div>
	);
}
