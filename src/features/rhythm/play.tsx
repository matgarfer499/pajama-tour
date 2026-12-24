/** Playing along with the pulse: chords, open strings or muted ones, for the time there is. */
import { type ReactNode, useState } from "react";
import { tv } from "tailwind-variants";
import { StepScreen } from "@/features/session/step";
import { type Chord, notesOf, OPEN } from "@/music/chords";
import { usePulse } from "@/shared/audio/beat";
import { audio, click, pluck, strumNotes } from "@/shared/audio/output";
import { useNamer } from "@/shared/data/learner";
import { Button } from "@/shared/ui/button";
import { CHORD_COLOR, ChordChip } from "@/shared/ui/chord";
import { Icon } from "@/shared/ui/icon";
import { Lights } from "@/shared/ui/lights";
import { Neck } from "@/shared/ui/neck";
import { StrumHand } from "./strum-hand";

const BEATS = 4;
/** One go lasts two minutes at most: hands need the pause. */
const TAKE_SECONDS = 120;
const SLOWEST = 40;
const FASTEST = 100;

const play = tv({
	slots: {
		chord: "grid size-full min-h-0 grid-rows-[auto_minmax(0,1fr)] justify-items-center gap-1",
		name: "font-display text-[38px] leading-none font-extrabold short:text-2xl",
		next: "flex h-9 items-center justify-center gap-2 text-[15px] text-lilac short:h-7",
		tempo: "flex items-center justify-between gap-2 text-lilac",
	},
});

export function clock(left: number): string {
	const seconds = Math.ceil(left);
	return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

type Props = {
	title: string;
	note?: string;
	/** What to do, before the first beat. */
	children: ReactNode;
	/** A bar each, over and over. Without any, the strings are open or muted. */
	chords?: readonly Chord[];
	/** What the app plays along with the clicks. */
	backing?: "strum" | "none";
	bpm?: number;
	/** The tempo and the time are the exercise: played in one go. */
	fixed?: boolean;
	seconds: number;
	/** The time is over, or the learner says it is enough. */
	onDone: () => void;
	/** Leaves without having played. In a session, its own button does that. */
	onBack?: () => void;
};

export function Play({
	title,
	note,
	children,
	chords = [],
	backing = "strum",
	bpm: firstBpm = 60,
	fixed = false,
	seconds,
	onDone,
	onBack,
}: Props) {
	const name = useNamer();
	const [bpm, setBpm] = useState(firstBpm);
	const [on, setOn] = useState(false);
	const [played, setPlayed] = useState(0);
	const left = Math.max(0, seconds - played);
	const barSeconds = (BEATS * 60) / bpm;
	// Whole bars, and one more to count in.
	const bars = Math.max(1, Math.round((Math.min(left, TAKE_SECONDS) * bpm) / 60 / BEATS));
	const chordAt = (bar: number) => chords[Math.max(0, bar) % chords.length];

	const stop = (beats: number) => {
		setOn(false);
		const more = (Math.max(0, beats - BEATS) * 60) / bpm;
		setPlayed((sum) => (fixed && more <= seconds - barSeconds ? 0 : sum + more));
	};
	const beat = usePulse({
		on,
		bpm,
		beats: (bars + 1) * BEATS,
		sound: (n, at) => {
			click(at, n % BEATS === 0);
			if (n < BEATS || backing === "none") return;
			const chord = chordAt(Math.floor(n / BEATS) - 1);
			const notes = chord ? notesOf(chord) : OPEN;
			if (n % BEATS === 0) strumNotes(notes, { at, volume: 0.16 });
			if (n % BEATS === 2 && notes[0]) pluck(notes[0], { at, volume: 0.2 });
		},
		end: () => stop((bars + 1) * BEATS),
	});

	const counting = beat < BEATS;
	const bar = Math.floor(beat / BEATS) - 1;
	const chord = chordAt(bar);
	// The next one shows up two beats before it is due: the hand has to get there.
	const next = chordAt(on && !counting ? bar + 1 : 0);
	const { chord: chordStyle, name: nameStyle, next: nextStyle, tempo } = play();
	// Less than a bar is not worth another go.
	const over = left < barSeconds;
	return (
		<StepScreen
			title={title}
			note={note}
			scene={
				chord ? (
					<div className={chordStyle()}>
						<span className={nameStyle()} style={{ color: CHORD_COLOR[chord] }}>
							{name(chord)}
						</span>
						<Neck chord={chord} />
					</div>
				) : (
					<StrumHand beat={on && beat >= 0 ? beat : null} />
				)
			}
		>
			<Lights
				of={BEATS}
				lit={(i) => on && beat >= 0 && i === beat % BEATS}
				label={on && beat >= 0 ? `Golpe ${(beat % BEATS) + 1} de ${BEATS}` : "Cuatro golpes"}
				under={(i) => <b className="text-[15px] short:hidden">{i + 1}</b>}
			/>
			{on ? (
				<>
					<div className={nextStyle()}>
						{counting ? (
							<p>Cuenta hasta cuatro y entras.</p>
						) : (
							<>
								{chords.length > 1 && next && beat % BEATS >= 2 && (
									<span className="flex items-center gap-2">
										Ahora viene <ChordChip chord={next} />
									</span>
								)}
								<span className="ml-auto tabular-nums">
									{clock(Math.max(0, left - ((beat - BEATS) * 60) / bpm))}
								</span>
							</>
						)}
					</div>
					<Button look="second" onClick={() => stop(beat)}>
						Parar
					</Button>
				</>
			) : over ? (
				<>
					<p className="text-center text-lilac">Tiempo. Sacude las manos antes de seguir.</p>
					<Button onClick={onDone}>Seguir</Button>
				</>
			) : (
				<>
					<div className="text-lilac short:text-[15px] short:leading-snug">{children}</div>
					{!fixed && (
						<div className={tempo()}>
							<Button
								look="small"
								aria-label="Más lento"
								disabled={bpm <= SLOWEST}
								onClick={() => setBpm(bpm - 5)}
							>
								<Icon name="minus" size={20} />
							</Button>
							<span className="flex items-center gap-2" aria-live="polite">
								<Icon name="metronome" size={22} /> {bpm} por minuto
							</span>
							<Button
								look="small"
								aria-label="Más rápido"
								disabled={bpm >= FASTEST}
								onClick={() => setBpm(bpm + 5)}
							>
								<Icon name="plus" size={20} />
							</Button>
						</div>
					)}
					<Button
						onClick={() => {
							audio();
							setOn(true);
						}}
					>
						{played ? `Otra vuelta, quedan ${clock(left)}` : "Empezar"}
					</Button>
					{(played > 0 || onBack) && (
						<Button look="link" className="justify-self-center" onClick={played ? onDone : onBack}>
							{played ? "Con esto me vale" : "Volver"}
						</Button>
					)}
				</>
			)}
		</StepScreen>
	);
}
