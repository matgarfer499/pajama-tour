import { useState } from "react";
import { tv } from "tailwind-variants";
import { passed } from "@/features/rhythm/steps";
import { Say, type StepProps, StepScreen } from "@/features/session/step";
import { Button } from "@/shared/ui/button";
import { Neck } from "@/shared/ui/neck";
import { ENOUGH, QUESTIONS, quiz } from "./quiz";
import { Tab } from "./tab";

const answer = tv({
	base: "min-h-12 rounded-xl bg-soft px-2 font-bold text-white disabled:opacity-40 short:min-h-11",
	variants: {
		is: {
			right: "bg-ok text-ink disabled:opacity-100",
			wrong: "bg-alarm text-ink disabled:opacity-100",
			plain: "",
		},
	},
});

export function Diagrams({ onDone }: StepProps) {
	const [questions, setQuestions] = useState(() => quiz());
	const [at, setAt] = useState(0);
	const [right, setRight] = useState(0);
	const [chosen, setChosen] = useState<string>();
	const question = questions[at];

	if (!question) {
		const ok = right >= ENOUGH;
		return (
			<StepScreen title="Leer los dibujos" scene={<Neck chord="C" edges />}>
				<Say title={`${right} de ${QUESTIONS}`}>
					{ok
						? "Ya sabes leer un acorde y una tablatura."
						: `Con ${ENOUGH} pasas. Puedes repetirlo ahora o dejarlo para otro día.`}
				</Say>
				<Button onClick={onDone}>Seguir</Button>
				{!ok && (
					<Button
						look="link"
						className="justify-self-center"
						onClick={() => {
							setQuestions(quiz());
							setAt(0);
							setRight(0);
						}}
					>
						Otra ronda
					</Button>
				)}
			</StepScreen>
		);
	}
	const { show, ask, options, right: good, why } = question;
	return (
		<StepScreen
			title="Leer los dibujos"
			note={`Pregunta ${at + 1} de ${QUESTIONS}`}
			scene={
				"chord" in show ? (
					<Neck chord={show.chord} edges label="Dibujo de un acorde" />
				) : (
					<Tab {...show} />
				)
			}
		>
			<Say title={ask}>
				{chosen === undefined ? undefined : chosen === good ? `Eso es. ${why}` : `Casi. ${why}`}
			</Say>
			<div className="grid grid-cols-3 gap-2">
				{options.map((option) => (
					<button
						key={option}
						type="button"
						disabled={chosen !== undefined}
						className={answer({
							is:
								chosen === undefined
									? "plain"
									: option === good
										? "right"
										: option === chosen
											? "wrong"
											: "plain",
						})}
						onClick={() => {
							setChosen(option);
							if (option === good) setRight(right + 1);
						}}
					>
						{option}
					</button>
				))}
			</div>
			<Button
				disabled={chosen === undefined}
				onClick={() => {
					setChosen(undefined);
					setAt(at + 1);
					// `right` already counts this answer.
					if (at + 1 === QUESTIONS) passed("diagrams", right >= ENOUGH);
				}}
			>
				{at + 1 === QUESTIONS ? "Ver cómo ha ido" : "Siguiente"}
			</Button>
		</StepScreen>
	);
}
