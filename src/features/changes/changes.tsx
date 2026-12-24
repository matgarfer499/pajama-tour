/** One minute of changes between two chords. The mic counts them, or the learner does. */
import { useRef, useState } from "react";
import { tv } from "tailwind-variants";
import { Play } from "@/features/rhythm/play";
import { Say, type StepProps, StepScreen, Two } from "@/features/session/step";
import type { Chord } from "@/music/chords";
import { type Pair, pairKey, triesToday } from "@/progress/progress";
import { usePulse } from "@/shared/audio/beat";
import { changeCounter } from "@/shared/audio/changes";
import { useMic } from "@/shared/audio/mic";
import { audio, click, strum } from "@/shared/audio/output";
import { setSetting, useLearner, useNamer } from "@/shared/data/learner";
import { record, useRecords } from "@/shared/data/store";
import { localDay } from "@/shared/local-day";
import { Button } from "@/shared/ui/button";
import { Choice } from "@/shared/ui/choice";
import { colorOf } from "@/shared/ui/chord";
import { Garland, Lights } from "@/shared/ui/lights";
import { Neck } from "@/shared/ui/neck";

const COUNT_IN = 5;
const MINUTE = 60;
/** Lights in the garland, and a good pace for two chords. */
const GOAL = 30;
const STUCK = 3;
const SLOW_BPM = 45;

const changes = tv({
	slots: {
		scene: "grid size-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-2",
		garland: "mx-auto w-full max-w-120 short:max-w-60",
		necks: "grid min-h-0 grid-cols-2 gap-3",
		neck: "grid min-h-0 grid-rows-[auto_minmax(0,1fr)] justify-items-center gap-1 transition-opacity",
		name: "font-display text-[32px] leading-none font-extrabold short:text-xl",
		pair: "min-h-11 flex-1 rounded-xl bg-pit px-3 font-bold text-dim aria-pressed:bg-soft aria-pressed:text-white",
	},
	variants: { away: { true: { neck: "opacity-40" } } },
});

type Phase = "ready" | "asking" | "running" | "ask" | "done" | "slow";

export function Changes({ minutes, onDone }: StepProps) {
	const name = useNamer();
	const { events, progress } = useLearner();
	const setting = useRecords().settings["count-by"] === "self" ? "self" : "mic";
	const { known, records } = progress;
	// The last four learned: more pairs than that do not fit.
	const latest = known.slice(-4);
	const pairs = latest.flatMap((a, i) => latest.slice(i + 1).map((b): Pair => [a, b]));
	const [chosen, setChosen] = useState(0);
	const pair: Pair = pairs[chosen] ?? ["Em", "Am"];
	const best = records[pairKey(pair)] ?? 0;
	const stuck = triesToday(events, pair, localDay()) >= STUCK;

	const [phase, setPhase] = useState<Phase>("ready");
	const [count, setCount] = useState(0);
	const [now, setNow] = useState<Chord>(pair[0]);
	const [result, setResult] = useState({ count: 0, before: 0 });
	const heard = useRef<number>(undefined);
	const counter = useRef<ReturnType<typeof changeCounter>>(undefined);

	const going = phase === "asking" || phase === "running";
	const byMic = setting === "mic";
	// The mic opens before the count, so the question of iOS does not eat into the minute.
	const mic = useMic(byMic && going, (block, { sampleRate }) => {
		if (phase !== "running" || beat < COUNT_IN) return;
		counter.current ??= changeCounter(pair, sampleRate);
		const strummed = counter.current.hear(block);
		if (!strummed) return;
		setNow(strummed.chord);
		setCount(counter.current.changes);
		heard.current = counter.current.changes;
	});
	const deaf = mic === "denied" || mic === "missing";
	if (phase === "asking" && (!byMic || mic === "listening")) setPhase("running");

	const beat = usePulse({
		on: phase === "running",
		bpm: 60,
		beats: COUNT_IN + MINUTE,
		// With the mic open the app keeps quiet, or it would hear itself.
		sound: (n, at) => {
			if (!byMic && n < COUNT_IN) click(at, n === 0);
		},
		end: () => {
			setPhase("ask");
			if (!byMic) setCount(best);
		},
	});
	const left = COUNT_IN + MINUTE - Math.max(beat, COUNT_IN);

	const begin = () => {
		audio();
		counter.current = undefined;
		heard.current = undefined;
		setCount(0);
		setNow(pair[0]);
		setPhase("asking");
	};
	const keep = () => {
		setResult({ count, before: best });
		if (count > best) strum(pair[0]);
		record({
			type: "changes",
			day: localDay(),
			pair: [...pair],
			count,
			by: byMic && heard.current === count ? "mic" : "self",
		});
		setPhase("done");
	};

	if (phase === "slow")
		return (
			<Play
				title="Despacio"
				note="Sin contar ni correr"
				chords={pair}
				bpm={SLOW_BPM}
				seconds={Math.min(minutes, 2) * 60}
				onDone={() => setPhase("ready")}
				onBack={() => setPhase("ready")}
			>
				<p>
					Mira qué dedos se mueven y mueve los que puedas a la vez. Los cambios rápidos llegan
					después.
				</p>
			</Play>
		);

	const { scene, garland, necks, neck, name: nameStyle, pair: pairStyle } = changes();
	const lit = phase === "ready" ? best : phase === "done" ? result.count : count;
	const better = result.count > result.before;
	return (
		<StepScreen
			title="Un minuto de cambios"
			note={best ? `Tu récord: ${best}` : "Aún sin récord"}
			scene={
				<div className={scene()}>
					<div className={garland()}>
						<Garland lit={Math.min(GOAL, lit)} />
					</div>
					<div className={necks()}>
						{pair.map((chord) => (
							<figure
								key={chord}
								className={neck({
									away: phase === "running" && byMic && beat >= COUNT_IN && chord !== now,
								})}
							>
								<figcaption className={nameStyle()} style={{ color: colorOf(chord) }}>
									{name(chord)}
								</figcaption>
								<Neck chord={chord} className="h-auto max-h-full w-full self-start" />
							</figure>
						))}
					</div>
				</div>
			}
		>
			{phase === "ready" && (
				<>
					{stuck ? (
						<Say title="Tres intentos en el mismo número">
							Hoy toca ir despacio: los cambios rápidos llegan después.
						</Say>
					) : (
						pairs.length > 1 && (
							<div className="flex flex-wrap gap-1.5">
								{pairs.map((each, i) => (
									<button
										key={pairKey(each)}
										type="button"
										className={pairStyle()}
										aria-pressed={i === chosen}
										onClick={() => setChosen(i)}
									>
										{each.map(name).join("–")}
									</button>
								))}
							</div>
						)
					)}
					<Choice
						label="Quién cuenta los cambios"
						value={setting}
						onChange={(by) => setSetting("count-by", by)}
						options={[
							{ value: "mic", name: "Cuenta el micro", icon: "mic" },
							{ value: "self", name: "Cuento yo", icon: "ear" },
						]}
					/>
					<Two>
						<Button look={stuck ? "main" : "second"} onClick={() => setPhase("slow")}>
							Despacio
						</Button>
						<Button look={stuck ? "second" : "main"} onClick={begin}>
							Un minuto
						</Button>
					</Two>
				</>
			)}
			{going && (
				<>
					{phase === "asking" && deaf ? (
						<Say title="No puedo escuchar">
							El micrófono no tiene permiso o no está. Puedes contar tú los cambios.
						</Say>
					) : (
						<>
							<Lights
								of={beat < COUNT_IN ? COUNT_IN : 6}
								lit={(i) => phase === "running" && (beat < COUNT_IN ? i <= beat : left > i * 10)}
								label={beat < COUNT_IN ? "Preparado" : `Quedan ${left} segundos`}
							/>
							<p className="text-center text-lilac">
								{phase === "asking"
									? "Un momento, abro el micrófono."
									: beat < COUNT_IN
										? `Coloca los dedos en ${name(pair[0])}`
										: byMic
											? `Te escucho: ${count}. Quedan ${left} s`
											: `Cuenta tú: un cambio, un número. Quedan ${left} s`}
							</p>
						</>
					)}
					{phase === "asking" && deaf ? (
						<Button
							onClick={() => {
								setSetting("count-by", "self");
								begin();
							}}
						>
							Cuento yo
						</Button>
					) : (
						<Button look="second" onClick={() => setPhase("ready")}>
							Parar
						</Button>
					)}
				</>
			)}
			{phase === "ask" && (
				<>
					<Say title="¿Cuántos te han salido?">
						{byMic
							? `He oído unos ${heard.current ?? 0}. Con acordes puedo equivocarme.`
							: "Pon los que hayas contado."}
					</Say>
					<div className="grid grid-cols-[1fr_1fr_1.4fr_1fr_1fr] items-center gap-1.5">
						{([-5, -1, 0, 1, 5] as const).map((by) =>
							by === 0 ? (
								<output
									key={by}
									className="text-center font-display text-[40px] leading-none font-extrabold tabular-nums"
								>
									{count}
								</output>
							) : (
								<Button
									key={by}
									look="small"
									className="px-0"
									aria-label={`${Math.abs(by)} ${by > 0 ? "más" : "menos"}`}
									onClick={() => setCount(Math.max(0, count + by))}
								>
									{by > 0 ? `+${by}` : `−${-by}`}
								</Button>
							),
						)}
					</div>
					<Button onClick={keep}>Guardar</Button>
				</>
			)}
			{phase === "done" && (
				<>
					<Say
						title={
							better ? `Nuevo récord: ${result.count}` : `${result.count} cambios en un minuto`
						}
					>
						{better
							? result.count >= GOAL
								? "Toda la guirnalda encendida."
								: `Antes hacías ${result.before}. Te quedan ${GOAL - result.count} para encenderla entera.`
							: stuck
								? "Llevas tres intentos parecidos. Vamos a ir despacio."
								: `Tu récord sigue en ${best}. Hoy también cuenta.`}
					</Say>
					<Button onClick={onDone}>Seguir</Button>
					<Button look="link" className="justify-self-center" onClick={() => setPhase("ready")}>
						Otra vez
					</Button>
				</>
			)}
		</StepScreen>
	);
}
