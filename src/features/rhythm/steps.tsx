/** The steps of a session that go with the pulse. */
import { useState } from "react";
import { type StepProps, StepScreen, Two } from "@/features/session/step";
import { Term } from "@/features/session/term";
import type { Chord } from "@/music/chords";
import { CRITERIA, type Criterion } from "@/progress/progress";
import { useLearner, useNamer } from "@/shared/data/learner";
import { record } from "@/shared/data/store";
import { localDay } from "@/shared/local-day";
import { Button } from "@/shared/ui/button";
import { Lamp } from "@/shared/ui/lamp";
import { list } from "@/shared/words";
import { Play } from "./play";

export const passed = (criterion: Criterion, ok: boolean) =>
	record({
		type: "level_check",
		day: localDay(),
		level: CRITERIA[criterion],
		criterion,
		passed: ok,
	});

export function Pulse({ minutes, ...props }: StepProps) {
	return (
		<Play title="Cuerdas al aire" note="Sin pisar nada" seconds={minutes * 60} {...props}>
			<p>
				Baja el pulgar por las seis cuerdas en cada golpe. Van <Term id="aire">al aire</Term>: la
				mano izquierda descansa.
			</p>
		</Play>
	);
}

export function Rhythm({ minutes, ...props }: StepProps) {
	return (
		<Play
			title="Ritmo sin pisar"
			note="Los dedos descansan"
			backing="none"
			seconds={minutes * 60}
			{...props}
		>
			<p>
				Apoya la mano izquierda sobre las cuerdas, sin apretar, para que no suenen. Baja el pulgar
				en cada golpe y cuenta en voz alta.
			</p>
		</Play>
	);
}

export function Backing({ minutes, ...props }: StepProps) {
	const name = useNamer();
	const { known } = useLearner().progress;
	if (!known.length) return <Pulse minutes={minutes} {...props} />;
	return (
		<Play title="Toca conmigo" chords={known} seconds={minutes * 60} {...props}>
			<p>
				{known.length === 1
					? `Yo toco ${name(known[0] ?? "")} suave por debajo. Baja el pulgar en cada golpe.`
					: `Cuatro golpes de cada acorde: ${list.format(known.map(name))}. Si un cambio se te escapa, entra en el siguiente.`}
			</p>
		</Play>
	);
}

/** Asked after playing, since only the learner knows. */
function Ask({
	title,
	question,
	yes,
	no,
	onAnswer,
}: {
	title: string;
	question: string;
	yes: string;
	no: string;
	onAnswer: (ok: boolean) => void;
}) {
	return (
		<StepScreen
			title={title}
			scene={
				<svg viewBox="-20 -20 40 40" className="size-full max-h-50" aria-hidden="true">
					<Lamp lit />
				</svg>
			}
		>
			<h2 className="text-center text-[21px]">{question}</h2>
			<Two>
				<Button look="second" onClick={() => onAnswer(false)}>
					{no}
				</Button>
				<Button onClick={() => onAnswer(true)}>{yes}</Button>
			</Two>
		</StepScreen>
	);
}

export function Strum({ minutes, onDone }: StepProps) {
	const [asking, setAsking] = useState(false);
	const title = "El pulgar baja al pulso";
	if (asking)
		return (
			<Ask
				title={title}
				question="¿Ha bajado el pulgar con cada golpe?"
				yes="Sí, casi siempre"
				no="Aún no"
				onAnswer={(ok) => {
					passed("strum", ok);
					onDone();
				}}
			/>
		);
	return (
		<Play title={title} seconds={Math.min(minutes, 2) * 60} fixed onDone={() => setAsking(true)}>
			<p>
				Para <Term id="rasguear">rasguear</Term>, deja caer el pulgar de la 6ª cuerda a la 1ª,
				suelto y sin apretar. Un golpe por cada luz: eso es el <Term id="pulso">pulso</Term>.
			</p>
		</Play>
	);
}

const PAIR: readonly Chord[] = ["Em", "Am"];

/** The last thing before the living room is left behind: a minute at 60, a chord every four beats. */
export function InTime({ onDone }: StepProps) {
	const name = useNamer();
	const [asking, setAsking] = useState(false);
	const title = "Cambios a tiempo";
	if (asking)
		return (
			<Ask
				title={title}
				question="¿Has llegado a tiempo a casi todos los cambios?"
				yes="Sí"
				no="Aún no"
				onAnswer={(ok) => {
					passed("in-time", ok);
					onDone();
				}}
			/>
		);
	return (
		<Play
			title={title}
			note="Un minuto, sin parar"
			chords={PAIR}
			backing="none"
			fixed
			seconds={60}
			onDone={() => setAsking(true)}
		>
			<p>
				Cuatro golpes de {name("Em")}, cuatro de {name("Am")}. Aquí solo suenan los golpes: el
				acorde lo pones tú. Si fallas uno, sigue.
			</p>
		</Play>
	);
}
