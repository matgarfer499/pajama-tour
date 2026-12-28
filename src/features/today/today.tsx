/** "Hoy toca": the room, and three groups of lamps to say how long there is. */
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { tv } from "tailwind-variants";
import { stepName } from "@/content/words";
import { SoreSheet } from "@/features/session/sore";
import type { Chord } from "@/music/chords";
import { hasPlayed } from "@/progress/progress";
import { buildSession, MINUTES, type Minutes, type Step } from "@/progress/session";
import { audio } from "@/shared/audio/output";
import { useLearner, useNamer } from "@/shared/data/learner";
import { record } from "@/shared/data/store";
import { localDay } from "@/shared/local-day";
import { Bedroom, VENUE_BOX } from "@/shared/stage/venues";
import { Button, button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Can } from "@/shared/ui/lights";
import { Screen } from "@/shared/ui/screen";
import { list, plural } from "@/shared/words";

const WIDTH = 393;
const HEIGHT = 548;

const today = tv({
	slots: {
		root: "flex min-h-0 flex-1 flex-col desk:flex-row desk:items-center",
		scene: "@container-size grid min-h-0 flex-1 place-items-center desk:h-full",
		stage: "relative aspect-[393/548] w-[min(100cqw,100cqh*.717)]",
		beam: "opacity-0 transition-opacity duration-350",
		tag: "absolute grid min-h-11 -translate-x-1/2 content-center rounded-[13px] bg-white px-2.5 py-1 text-[13.5px] leading-tight font-bold whitespace-nowrap text-ink active:opacity-85",
		lamp: "absolute bottom-0 grid h-[19%] min-h-11 w-[32%] cursor-pointer place-items-end justify-center text-[15px] font-bold text-dim aria-checked:text-glow",
		dock: "grid shrink-0 gap-2 px-4.5 pt-3 pb-3 desk:mr-10 desk:w-90 desk:rounded-[28px] desk:bg-deep desk:p-6 short:gap-1 short:pt-1.5 short:pb-1.5 short:desk:mr-3 short:desk:w-64 short:desk:p-3",
	},
	variants: { on: { true: { beam: "opacity-100" } } },
});

/** Where each group of lamps stands: one, three and six of them. */
const LAMPS: Record<Minutes, [x: number, y: number][]> = {
	5: [[72, 498]],
	15: [-25, 0, 25].map((d) => [196 + d, 498]),
	30: [498, 467].flatMap((y) => [-25, 0, 25].map((d): [number, number] => [320 + d, y])),
};
const CENTRE: Record<Minutes, number> = { 5: 72, 15: 196, 30: 320 };
const SHADE: Record<Minutes, number> = { 5: 0.4, 15: 0.16, 30: 0 };

/** Four things of the session have a place in the room; the rest are named under the title.
 * On a small screen only the first two fit without covering the lamps. */
const PLACES = [
	{ x: 66, y: 98, from: [178, 252], line: [72, 98], up: true },
	{ x: 322, y: 98, from: [297, 152], line: [318, 98], up: true },
	{ x: 62, y: 386, from: [188, 282], line: [84, 388], up: false },
	{ x: 332, y: 386, from: [300, 242], line: [326, 388], up: false },
] as const;

function place(steps: Step[], isFresh: (step: Step) => boolean) {
	const tune = steps.find(({ id }) => id === "tune");
	const last = steps.at(-1);
	const song = last && ["song", "backing", "pulse", "rhythm"].includes(last.id) ? last : undefined;
	const middle = steps.filter((step) => step !== tune && step !== song && step.id !== "rest");
	const fresh = middle.find((step) => isFresh(step) && step.id !== "parts");
	const first = middle.find((step) => step !== fresh);
	return [first, fresh, tune, song];
}

export function Today() {
	const navigate = useNavigate();
	const name = useNamer();
	const { progress } = useLearner();
	const { known, passed, days } = progress;
	const [minutes, setMinutes] = useState<Minutes>(15);
	const [sore, setSore] = useState(false);
	const [asking, setAsking] = useState(false);

	const steps = buildSession(progress, minutes, sore);
	const knows = ({ id }: Step) =>
		id.startsWith("chord-")
			? known.includes(id.slice("chord-".length) as Chord)
			: id === "song"
				? hasPlayed(progress)
				: (passed as ReadonlySet<string>).has(id);
	const isNew = (step: Step) =>
		!knows(step) && !["tune", "changes", "backing", "pulse", "rhythm", "rest"].includes(step.id);
	const placed = place(steps, isNew);
	const others = steps.filter((step) => !placed.includes(step));
	const star =
		steps.find((step) => step.id.startsWith("chord-") && isNew(step)) ?? steps.find(isNew);

	const title = !passed.has("parts")
		? "Hoy conoces tu guitarra"
		: sore
			? "Hoy descansan los dedos"
			: star
				? stepName(star.id, name).title
				: "Hoy, un buen repaso";
	const also = list.format(
		others.map((step) => {
			const { short } = stepName(step.id, name, knows(step));
			return short.charAt(0).toLowerCase() + short.slice(1);
		}),
	);
	const note = (
		<>
			{days.length
				? `${plural(days.length, "día practicado", "días practicados")}.`
				: "Primer día de gira."}
			{also && <span className="short:hidden"> También: {also}.</span>}
		</>
	);
	const fresh = star?.id.startsWith("chord-")
		? (star.id.slice("chord-".length) as Chord)
		: undefined;

	const { root, scene, stage, beam, tag, lamp, dock } = today();
	return (
		<Screen
			title={title}
			note={note}
			action={
				<Link to="/ajustes" className={button({ look: "icon" })} aria-label="Ajustes">
					<Icon name="machine" />
				</Link>
			}
		>
			<div className={root()}>
				<div className={scene()}>
					<div className={stage()}>
						<svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="size-full" aria-hidden="true">
							<defs>
								<linearGradient id="beam" x1="0" y1="1" x2="0" y2="0">
									<stop stopColor="#FFE7AE" stopOpacity=".6" />
									<stop offset="1" stopColor="#FFE7AE" stopOpacity="0" />
								</linearGradient>
							</defs>
							<svg
								aria-hidden="true"
								x="21.5"
								y="49"
								width="350"
								height={VENUE_BOX.height}
								viewBox={`0 0 ${VENUE_BOX.width} ${VENUE_BOX.height}`}
							>
								<Bedroom known={known} fresh={fresh} />
							</svg>
							<path
								d="M196.5,49L363,145V294L196.5,387L36,294V145Z"
								className="fill-[#1B1040] transition-opacity duration-350"
								opacity={SHADE[minutes]}
							/>
							{MINUTES.map((each) => (
								<g key={each} className={beam({ on: each === minutes })}>
									{LAMPS[each].map(([x, y]) => {
										const lean = (x - CENTRE[each]) * 1.5;
										return (
											<path
												key={`${x}-${y}`}
												d={`M${x - 7},${y - 6}L${150 + lean},278L${250 + lean},278L${x + 7},${y - 6}Z`}
												fill="url(#beam)"
												opacity={{ 5: 0.75, 15: 0.42, 30: 0.3 }[each]}
											/>
										);
									})}
								</g>
							))}
							{PLACES.map(
								({ from, line, up }, i) =>
									placed[i] && (
										<g
											key={from.join()}
											className={up ? undefined : "short:hidden"}
											stroke="#fff"
											strokeWidth="2"
											fill="#fff"
										>
											<path d={`M${line[0]},${line[1]}L${from[0]},${from[1]}`} />
											<circle cx={from[0]} cy={from[1]} r="4.5" />
										</g>
									),
							)}
							{MINUTES.map((each) =>
								LAMPS[each].map(([x, y]) => (
									<g
										key={`${x}-${y}`}
										transform={`translate(${x},${y}) rotate(${(196 - x) * 0.09})`}
									>
										<Can lit={each === minutes} />
									</g>
								)),
							)}
						</svg>
						{PLACES.map(({ x, y, up }, i) => {
							const step = placed[i];
							return (
								step && (
									<Link
										key={x}
										to="/sesion"
										search={{ solo: step.id }}
										className={tag({ class: up ? "-translate-y-full" : "short:hidden" })}
										style={{ left: `${(x / WIDTH) * 100}%`, top: `${(y / HEIGHT) * 100}%` }}
										onClick={() => audio()}
									>
										{stepName(step.id, name, knows(step)).short}
										<span className="text-[13px] font-medium text-[#5F5190]">
											{step.minutes} min
										</span>
									</Link>
								)
							);
						})}
						<div role="radiogroup" aria-label="¿Cuánto rato tienes?">
							{MINUTES.map((each) => (
								// biome-ignore lint/a11y/useSemanticElements: the lamps are the control, drawn above
								<button
									key={each}
									type="button"
									role="radio"
									aria-checked={each === minutes}
									aria-label={`${each} minutos`}
									className={lamp()}
									style={{ left: `${(CENTRE[each] / WIDTH) * 100 - 16}%` }}
									onClick={() => setMinutes(each)}
								>
									{each} min
								</button>
							))}
						</div>
					</div>
				</div>
				<div className={dock()}>
					<Link
						to="/sesion"
						search={{ minutos: minutes, ...(sore ? { dolor: true as const } : {}) }}
						className={button()}
						// The first sound has to come from a tap: iOS gives none otherwise.
						onClick={() => audio()}
					>
						Empezar, {minutes} minutos
					</Link>
					<Button
						look="link"
						className="justify-self-center no-underline aria-pressed:text-glow"
						aria-pressed={sore}
						onClick={() => (sore ? setSore(false) : setAsking(true))}
					>
						<Icon name="fingertip" size={22} /> Me duelen los dedos
					</Button>
				</div>
			</div>
			{asking && (
				<SoreSheet
					onClose={() => setAsking(false)}
					onSore={() => {
						setSore(true);
						setAsking(false);
					}}
					onPain={() => {
						record({
							type: "session",
							day: localDay(),
							planned_s: 0,
							practised_s: 0,
							steps: [],
							stopped: "pain",
						});
						void navigate({ to: "/descanso" });
					}}
				/>
			)}
		</Screen>
	);
}
