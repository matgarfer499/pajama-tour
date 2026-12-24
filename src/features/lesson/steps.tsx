import { useState } from "react";
import { FINGER } from "@/content/words";
import { passed } from "@/features/rhythm/steps";
import { Say, type StepProps, StepScreen } from "@/features/session/step";
import { Term } from "@/features/session/term";
import { type Chord, stringsOf } from "@/music/chords";
import { nameOf } from "@/music/names";
import { strum } from "@/shared/audio/output";
import { useNamer, useNames } from "@/shared/data/learner";
import { record } from "@/shared/data/store";
import { localDay } from "@/shared/local-day";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Neck } from "@/shared/ui/neck";
import { StringCheck } from "./string-check";

export function OpenStrings({ onDone }: StepProps) {
	const [silent, setSilent] = useState<number>();
	if (silent !== undefined)
		return (
			<StepScreen title="Las seis cuerdas" scene={<Neck edges />}>
				<Say title={silent ? "Vas por buen camino" : "Suenan las seis"}>
					{silent
						? "Las que faltan las volverás a probar otro día."
						: "Así suena tu guitarra sin pisar nada."}
				</Say>
				<Button onClick={onDone}>Seguir</Button>
			</StepScreen>
		);
	return (
		<StringCheck
			title="Las seis cuerdas"
			mic
			onDone={(rang) => {
				passed("open-strings", rang.length === 6);
				setSilent(6 - rang.length);
			}}
		/>
	);
}

/** A chord, one finger at a time and then one string at a time. */
export function ChordLesson({ chord, onDone }: StepProps & { chord: Chord }) {
	const name = useNamer();
	const names = useNames();
	const fingers = stringsOf(chord)
		.filter(({ finger }) => finger)
		.sort((a, b) => a.finger - b.finger);
	const [placed, setPlaced] = useState(0);
	const [rang, setRang] = useState<number[]>();
	const title = `El acorde ${name(chord)}`;
	const other = nameOf(chord, names === "letters" ? "syllables" : "letters");
	const both = names === "letters" ? `En español, ${other}` : `En inglés, ${other}`;

	if (rang) {
		const missing = stringsOf(chord).length - rang.length;
		return (
			<StepScreen title={title} note={both} scene={<Neck chord={chord} edges />}>
				<Say title={missing ? `${name(chord)} va cogiendo forma` : `${name(chord)} ya es tuyo`}>
					{missing
						? "Que alguna cuerda zumbe al principio es normal. Lo repasarás otro día."
						: "Lo tendrás en tus próximos repasos."}
				</Say>
				<Button onClick={onDone}>Seguir</Button>
				<Button look="link" className="justify-self-center" onClick={() => strum(chord)}>
					<Icon name="sound" size={20} /> Oír cómo suena
				</Button>
			</StepScreen>
		);
	}

	const now = fingers[placed];
	if (!now)
		return (
			<StringCheck
				title={title}
				chord={chord}
				onDone={(clean) => {
					record({ type: "chord_clean", day: localDay(), chord, strings: clean });
					setRang(clean);
				}}
			/>
		);
	return (
		<StepScreen
			title={title}
			note={both}
			scene={
				<Neck
					chord={chord}
					edges
					fingers={fingers.slice(0, placed + 1).map(({ finger }) => finger)}
				/>
			}
		>
			<Say title={`Mano izquierda, dedo ${now.finger} (${FINGER[now.finger]})`}>
				{now.string}ª cuerda, <Term id="traste">traste</Term> {now.fret}. Pisa con la punta, justo
				detrás de la barrita, del lado de la caja.
			</Say>
			<Button onClick={() => setPlaced(placed + 1)}>
				{placed + 1 < fingers.length ? "Puesto, siguiente dedo" : "Puesto, a probarlo"}
			</Button>
			<Button look="link" className="justify-self-center" onClick={() => strum(chord)}>
				<Icon name="sound" size={20} /> Oír cómo suena
			</Button>
		</StepScreen>
	);
}
