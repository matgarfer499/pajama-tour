import { Link } from "@tanstack/react-router";
import { tv } from "tailwind-variants";
import type { Progress } from "@/progress/progress";
import { useLearner, useNamer } from "@/shared/data/learner";
import { Bedroom, VENUE_BOX } from "@/shared/stage/venues";
import { button } from "@/shared/ui/button";
import { ChordPoster } from "@/shared/ui/chord";
import { Garland } from "@/shared/ui/lights";
import { plural } from "@/shared/words";

export type Today = { before: Progress; pain: boolean };

const end = tv({
	slots: {
		root: "grid h-dvh grid-rows-[minmax(0,1fr)_auto] desk:grid-cols-[minmax(0,1fr)_420px] desk:grid-rows-1 desk:items-center short:desk:grid-cols-[minmax(0,1fr)_310px]",
		scene: "size-full min-h-0 p-4 pt-[max(env(safe-area-inset-top),16px)]",
		dock: "grid gap-3.5 px-5 pt-3 pb-[max(env(safe-area-inset-bottom),18px)] desk:mr-10 desk:rounded-[28px] desk:bg-deep desk:p-6 short:desk:mr-3",
		lit: "flex flex-wrap items-center gap-4",
	},
});

/** What changed today lights up in the room. */
export function End({ before, pain }: Today) {
	const name = useNamer();
	const { days, known, records } = useLearner().progress;
	const fresh = known.find((chord) => !before.known.includes(chord));
	const better = Object.entries(records).find(
		([pair, count]) => count > (before.records[pair] ?? 0),
	);
	const { root, scene, dock, lit } = end();
	return (
		<main className={root()}>
			<svg
				viewBox={`0 0 ${VENUE_BOX.width} ${VENUE_BOX.height}`}
				className={scene()}
				role="img"
				aria-label="Tu cuarto, con las luces encendidas"
			>
				<Bedroom known={known} fresh={fresh} />
			</svg>
			<div className={dock()}>
				<div>
					<h1 className="text-[27px]">{pain ? "Hoy, a descansar" : "Por hoy, a dormir"}</h1>
					<p className="text-lilac">
						{pain && "Este día también cuenta. "}
						{plural(days.length, "día practicado", "días practicados")}.
					</p>
				</div>
				{fresh && (
					<div className={lit()}>
						<ChordPoster chord={fresh} />
						<p className="min-w-0 flex-1">
							<b>{name(fresh)} ya suena.</b> Su póster queda en tu cuarto.
						</p>
					</div>
				)}
				{better && (
					<div className={lit()}>
						<Garland lit={better[1]} className="w-32" />
						<p className="min-w-0 flex-1">
							<b>
								{plural(better[1], "cambio", "cambios")} {better[0].split("-").map(name).join("–")}
							</b>
							, tu récord.
						</p>
					</div>
				)}
				<Link to="/gira" className={button()}>
					Ver la gira
				</Link>
				<Link to="/" className={button({ look: "link", className: "justify-self-center" })}>
					Volver a mi cuarto
				</Link>
			</div>
		</main>
	);
}
