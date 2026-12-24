/** The tour so far: the bedroom, and the living room that lights up when the bedroom is done. */
import { type ReactNode, useState } from "react";
import { tv } from "tailwind-variants";
import { needName } from "@/content/words";
import { practise } from "@/features/session/session";
import { level, needs } from "@/progress/progress";
import { useLearner, useNamer } from "@/shared/data/learner";
import { Bedroom, LivingRoom, VENUE_BOX } from "@/shared/stage/venues";
import { Lights } from "@/shared/ui/lights";
import { Screen } from "@/shared/ui/screen";

const tour = tv({
	slots: {
		root: "flex min-h-0 flex-1 flex-col desk:flex-row desk:items-center",
		map: "@container-size grid min-h-0 flex-1 place-items-center desk:h-full",
		stage: "relative aspect-square w-[min(100cqw,100cqh)]",
		venue:
			"absolute grid w-[52%] justify-items-center text-dim transition-transform aria-pressed:text-white active:scale-98",
		card: "grid shrink-0 gap-3 rounded-t-[28px] bg-deep px-5 pt-4 pb-4 desk:mr-10 desk:w-95 desk:rounded-[28px] desk:p-6 short:gap-1.5 short:pt-2.5 short:pb-2.5 short:desk:mr-3 short:desk:w-76",
		here: "rounded-full bg-sun px-2.5 py-0.5 text-[13px] font-bold text-ink",
	},
});

const NAMES = ["Tu cuarto", "El salón"] as const;
const BULBS = 12;

export function Tour() {
	const name = useNamer();
	const { progress } = useLearner();
	const here = level(progress);
	const [chosen, setChosen] = useState<0 | 1>();
	const venue = chosen ?? (here === 0 ? 0 : 1);
	const asked = needs(progress);
	const [bedroom] = asked;
	const list = asked[venue];
	const next = list.find((need) => !need.done);
	// The cable between both rooms carries what the first one has lit.
	const lit = Math.round((bedroom.filter((need) => need.done).length / bedroom.length) * BULBS);
	const { root, map, stage, venue: venueStyle, card, here: hereStyle } = tour();
	const rooms: ReactNode[] = [
		<Bedroom key="bedroom" known={progress.known} />,
		<LivingRoom key="living" lit={here > 0} />,
	];
	return (
		<Screen title="Tu gira">
			<div className={root()}>
				<div className={map()}>
					<div className={stage()}>
						<svg viewBox="0 0 400 400" className="absolute inset-0 size-full" aria-hidden="true">
							<path
								d="M104,180Q60,50 215,85"
								fill="none"
								strokeWidth="2.5"
								className={here > 0 ? "stroke-[#B98A4E]" : "stroke-line"}
							/>
							{Array.from({ length: BULBS }, (_, i) => {
								const t = (i + 1) / (BULBS + 1);
								const x = (1 - t) ** 2 * 104 + 2 * t * (1 - t) * 60 + t * t * 215;
								const y = (1 - t) ** 2 * 180 + 2 * t * (1 - t) * 50 + t * t * 85 + 6;
								return (
									<circle
										key={x}
										cx={x}
										cy={y}
										r="5.5"
										className={i < lit ? "fill-glow" : "fill-soft"}
									/>
								);
							})}
						</svg>
						{([0, 1] as const).map((i) => (
							<button
								key={i}
								type="button"
								className={venueStyle({ class: i ? "top-0 right-0" : "bottom-0 left-0" })}
								aria-pressed={venue === i}
								onClick={() => setChosen(i)}
							>
								<svg
									viewBox={`0 0 ${VENUE_BOX.width} ${VENUE_BOX.height}`}
									className="w-full"
									aria-hidden="true"
								>
									{rooms[i]}
								</svg>
								<b className="font-display">{NAMES[i]}</b>
								{Math.min(here, 1) === i && <span className={hereStyle()}>Estás aquí</span>}
							</button>
						))}
					</div>
				</div>
				<section className={card()}>
					<h2 className="text-[21px] short:text-lg">
						{next
							? `Para llenar de luz ${venue ? "el salón" : "tu cuarto"}`
							: `${NAMES[venue]}, encendido`}
					</h2>
					<Lights
						of={list.length}
						size={30}
						lit={(i) => Boolean(list[i]?.done)}
						label={`${list.filter((need) => need.done).length} de ${list.length}`}
					/>
					<p className="text-lilac short:text-[15px]">
						{next
							? `Lo siguiente: ${needName(next.name, name)}.`
							: venue
								? "Después viene la azotea, con A, D y E. Llega en una próxima versión."
								: "Ya puedes subir al salón."}
					</p>
					{next && (venue <= here ? practise(next.name, "Practicarlo") : null)}
					{next && venue > here && (
						<p className="text-[15px] text-dim">Antes, enciende tu cuarto.</p>
					)}
				</section>
			</div>
		</Screen>
	);
}
