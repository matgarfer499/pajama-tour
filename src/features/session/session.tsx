/** Runs the steps one after another, and leaves one event behind when it ends. */
import { Link, useNavigate } from "@tanstack/react-router";
import { type ComponentType, useEffect, useRef, useState } from "react";
import { tv } from "tailwind-variants";
import { Changes } from "@/features/changes/changes";
import { Diagrams } from "@/features/lesson/diagrams";
import { Parts } from "@/features/lesson/parts";
import { ChordLesson, OpenStrings } from "@/features/lesson/steps";
import { SongStep } from "@/features/player/song";
import { Backing, InTime, Pulse, Rhythm, Strum } from "@/features/rhythm/steps";
import { Tuner } from "@/features/tuner/tuner";
import type { Chord } from "@/music/chords";
import {
	buildSession,
	chordsOf,
	type Minutes,
	type Step,
	type StepId,
	soothe,
} from "@/progress/session";
import { closeDraft, keepDraft } from "@/shared/data/draft";
import { useLearner } from "@/shared/data/learner";
import { localDay } from "@/shared/local-day";
import { Button, button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Sheet } from "@/shared/ui/sheet";
import { useWakeLock } from "@/shared/wake-lock";
import { End, type Today } from "./end";
import { Rest } from "./rest";
import { SoreSheet } from "./sore";
import type { StepProps } from "./step";

const session = tv({
	slots: {
		root: "flex h-dvh flex-col",
		bar: "flex shrink-0 items-center gap-3 px-5 pt-[max(env(safe-area-inset-top),14px)] short:pt-2 desk:px-10",
		steps: "flex h-11.5 flex-1 items-center gap-1.5",
		step: "h-1.75 flex-1 rounded-full bg-pit",
	},
	variants: {
		is: {
			done: { step: "bg-sun" },
			now: { step: "bg-linear-to-r from-sun from-45% to-pit to-45%" },
			next: { step: "" },
		},
	},
});

const TuneStep = ({ onDone }: StepProps) => (
	<main className="flex min-h-0 flex-1 flex-col">
		<h1 className="px-5 pt-2 text-[25px] desk:px-10 short:sr-only">Afina tu guitarra</h1>
		<Tuner onDone={onDone} />
	</main>
);

const STEPS: Record<Exclude<StepId, `chord-${string}`>, ComponentType<StepProps>> = {
	parts: Parts,
	tune: TuneStep,
	"open-strings": OpenStrings,
	diagrams: Diagrams,
	strum: Strum,
	"in-time": InTime,
	changes: Changes,
	backing: Backing,
	song: SongStep,
	pulse: Pulse,
	rhythm: Rhythm,
	rest: Rest,
};

/** Less than this and nothing done is opening it by mistake, not practising. */
const COUNTS_FROM = 60;

type Props = { minutes: Minutes; sore?: boolean; only?: StepId };

/** One step on its own, with the chords it needs before it. */
function alone(id: StepId, known: readonly Chord[]): Step[] {
	const asked = chordsOf(id);
	const missing = asked === "all" ? [] : asked.filter((chord) => !known.includes(chord));
	return [
		...missing.filter((chord) => id !== `chord-${chord}`).map((chord) => `chord-${chord}` as const),
		id,
	].map((step) => ({ id: step, minutes: 5 }));
}

export function Session({ minutes, sore = false, only }: Props) {
	const navigate = useNavigate();
	const { progress } = useLearner();
	const [steps, setSteps] = useState(() =>
		only ? alone(only, progress.known) : buildSession(progress, minutes, sore),
	);
	const [before] = useState(progress);
	const [at, setAt] = useState(0);
	const [open, setOpen] = useState<"leave" | "sore">();
	const [today, setToday] = useState<Today>();
	const done = useRef<StepId[]>([]);
	const practised = useRef(0);
	const since = useRef(Date.now());
	useWakeLock(!today);

	// Leaving by the phone's own back gesture counts the same as the button.
	useEffect(() => closeDraft, []);

	const step = steps[at];
	const total = steps.reduce((sum, each) => sum + each.minutes, 0);

	const keep = (stopped?: "left" | "pain") => {
		if (step && step.id !== "rest")
			// A phone forgotten on the table is not practice.
			practised.current += Math.min((Date.now() - since.current) / 1000, step.minutes * 60 * 2);
		since.current = Date.now();
		if (stopped !== "pain" && !done.current.length && practised.current < COUNTS_FROM) return false;
		keepDraft({
			type: "session",
			day: localDay(),
			planned_s: total * 60,
			practised_s: Math.round(practised.current),
			steps: done.current,
			...(stopped ? { stopped } : {}),
		});
		return true;
	};
	const end = (stopped?: "left" | "pain") => {
		const counts = keep(stopped);
		closeDraft();
		setOpen(undefined);
		if (counts) setToday({ before, pain: stopped === "pain" });
		else void navigate({ to: "/" });
	};
	const next = () => {
		setOpen(undefined);
		// A chord that was skipped, or did not ring yet, is not asked for later.
		const can = ({ id }: Step) => {
			const asked = chordsOf(id);
			return (
				asked === "all" ||
				id.startsWith("chord-") ||
				asked.every((chord) => progress.known.includes(chord))
			);
		};
		const to = steps.findIndex((each, i) => i > at && can(each));
		if (to < 0) return end(done.current.length ? undefined : "left");
		// Until it ends well, it is one that was left.
		keep("left");
		setAt(to);
	};
	const finish = () => {
		if (step) done.current = [...done.current, step.id];
		next();
	};

	if (today) return <End {...today} />;
	if (!step) return null;
	const props: StepProps = { minutes: step.minutes, onDone: finish };
	const Screen = STEPS[step.id as keyof typeof STEPS];
	const { root, bar, steps: strip, step: light } = session();
	return (
		<div className={root()}>
			<div className={bar()}>
				<Button look="icon" aria-label="Salir de la sesión" onClick={() => setOpen("leave")}>
					<Icon name="close" />
				</Button>
				<div className={strip()} role="img" aria-label={`Paso ${at + 1} de ${steps.length}`}>
					{steps.map(({ id }, i) => (
						<span key={id} className={light({ is: i < at ? "done" : i === at ? "now" : "next" })} />
					))}
				</div>
				<Button look="icon" aria-label="Me duelen los dedos" onClick={() => setOpen("sore")}>
					<Icon name="fingertip" />
				</Button>
			</div>
			{step.id.startsWith("chord-") ? (
				<ChordLesson key={step.id} chord={step.id.slice("chord-".length) as Chord} {...props} />
			) : (
				<Screen key={step.id} {...props} />
			)}
			{open === "leave" && (
				<Sheet title="¿Lo dejamos aquí?" onClose={() => setOpen(undefined)}>
					<p>Lo que ya has practicado cuenta.</p>
					<Button onClick={() => setOpen(undefined)}>Seguir practicando</Button>
					{at + 1 < steps.length && (
						<Button look="second" onClick={next}>
							Saltar este paso
						</Button>
					)}
					<Button look="link" className="justify-self-center" onClick={() => end("left")}>
						Terminar por hoy
					</Button>
				</Sheet>
			)}
			{open === "sore" && (
				<SoreSheet
					onClose={() => setOpen(undefined)}
					onPain={() => end("pain")}
					onSore={() => {
						// What is left stops pressing strings, this step included.
						keep("left");
						setSteps(soothe(steps, at));
						setOpen(undefined);
					}}
				/>
			)}
		</div>
	);
}

export const practise = (only: StepId, text: string) => (
	<Link to="/sesion" search={{ solo: only }} className={button()}>
		{text}
	</Link>
);
