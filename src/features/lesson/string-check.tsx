/** One string at a time: does it ring? Used for a new chord and for the open strings. */
import { useRef, useState } from "react";
import { CAUSES } from "@/content/words";
import { Say, StepScreen, Two } from "@/features/session/step";
import { Term } from "@/features/session/term";
import { type Chord, OPEN, type Played, stringsOf } from "@/music/chords";
import { useMic } from "@/shared/audio/mic";
import { audio, pluck } from "@/shared/audio/output";
import { pluckWatch } from "@/shared/audio/pluck-watch";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Neck, type StringLook } from "@/shared/ui/neck";
import { Sheet } from "@/shared/ui/sheet";

const OPEN_STRINGS: Played[] = OPEN.map((midi, i) => ({
	string: 6 - i,
	fret: 0,
	finger: 0,
	midi,
}));
/** Near enough to be this string and not its neighbour: whether it is in tune is the tuner's job. */
const SAME_STRING = 80;

type Props = {
	title: string;
	chord?: Chord;
	/** The mic hears an open string ring. Of a pressed one it cannot tell a buzz. */
	mic?: boolean;
	/** The strings that rang, once all have been tried. */
	onDone: (rang: number[]) => void;
};

export function StringCheck({ title, chord, mic: withMic = false, onDone }: Props) {
	const strings = chord ? stringsOf(chord) : OPEN_STRINGS;
	const [tried, setTried] = useState(0);
	const [rang, setRang] = useState<number[]>([]);
	const [help, setHelp] = useState(false);
	const [listen, setListen] = useState(false);
	const current = strings[tried];

	const next = (good: boolean) => {
		setHelp(false);
		if (!current) return;
		const all = good ? [...rang, current.string] : rang;
		setRang(all);
		if (tried + 1 === strings.length) onDone(all);
		else setTried(tried + 1);
	};

	const ear = useRef<{ rate: number; watch: ReturnType<typeof pluckWatch> }>(undefined);
	const mic = useMic(listen && !help, (block, { sampleRate }) => {
		if (ear.current?.rate !== sampleRate)
			ear.current = { rate: sampleRate, watch: pluckWatch(sampleRate) };
		if (!current) return;
		const heard = ear.current.watch(block, 440 * 2 ** ((current.midi - 69) / 12));
		if (heard && Math.abs(heard.cents) < SAME_STRING) next(true);
	});
	const deaf = mic === "denied" || mic === "missing";

	if (!current) return null;
	const looks: Partial<Record<number, StringLook>> = { [current.string]: "ask" };
	for (const string of rang) looks[string] = "good";
	return (
		<StepScreen
			title={title}
			note={`Cuerda ${tried + 1} de ${strings.length}`}
			scene={<Neck {...(chord ? { chord } : {})} edges looks={looks} />}
		>
			<Say title={`Toca solo la ${current.string}ª cuerda`}>
				{mic === "listening" ? (
					"Te escucho. En cuanto suene, paso a la siguiente."
				) : deaf ? (
					"No puedo usar el micrófono. Dímelo tú: ¿suena clara?"
				) : current.fret ? (
					"¿Suena clara y dura un momento?"
				) : (
					<>
						Va <Term id="aire">al aire</Term>, sin dedo. ¿Suena clara?
					</>
				)}
			</Say>
			<Two>
				<Button look="second" onClick={() => setHelp(true)}>
					Zumba o no suena
				</Button>
				<Button onClick={() => next(true)}>Suena clara</Button>
			</Two>
			<div className="flex justify-center">
				{!listen && (
					<Button look="link" onClick={() => pluck(current.midi, { volume: 0.8 })}>
						Oír cómo suena
					</Button>
				)}
				{withMic && !listen && (
					<Button
						look="link"
						className="flex"
						onClick={() => {
							audio();
							setListen(true);
						}}
					>
						<Icon name="mic" size={20} /> Que escuche el micro
					</Button>
				)}
				{listen && !deaf && (
					<Button look="link" onClick={() => setListen(false)}>
						Apagar el micro
					</Button>
				)}
			</div>
			{help && (
				<Sheet title="Casi siempre es una de estas tres" onClose={() => setHelp(false)}>
					{current.fret ? (
						CAUSES.map(([what, fix]) => (
							<p key={what}>
								<b>{what}:</b> {fix}
							</p>
						))
					) : (
						<>
							<p>
								<b>Suena apagada:</b> un dedo de la izquierda la está rozando. Apártalo.
							</p>
							<p>
								<b>Zumba:</b> tócala más suave y mira que esté bien afinada.
							</p>
							<p>
								<b>Suena otra:</b> pulsa solo esa, con el pulgar, sobre la boca.
							</p>
						</>
					)}
					<Button onClick={() => setHelp(false)}>Probar otra vez</Button>
					<Button look="link" className="justify-self-center" onClick={() => next(false)}>
						Dejarla para otro día
					</Button>
				</Sheet>
			)}
		</StepScreen>
	);
}
