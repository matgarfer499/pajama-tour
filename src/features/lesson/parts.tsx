/** Day one: the guitar, its strings, both hands and how to read what comes next. */
import { type ReactNode, useState } from "react";
import { tv } from "tailwind-variants";
import { MARKS, PARTS } from "@/content/words";
import { passed } from "@/features/rhythm/steps";
import { Say, type StepProps, StepScreen } from "@/features/session/step";
import { OPEN } from "@/music/chords";
import { pluck } from "@/shared/audio/output";
import { useNamer } from "@/shared/data/learner";
import { Button } from "@/shared/ui/button";
import { Neck } from "@/shared/ui/neck";
import { Player } from "@/shared/ui/player";
import { Hand } from "./hands";
import { Tab } from "./tab";

const parts = tv({
	slots: {
		spot: "absolute size-11 -translate-1/2 cursor-pointer place-items-center grid after:size-4 after:rounded-full after:border-2 after:border-ink after:bg-white after:transition-transform aria-pressed:after:scale-150 aria-pressed:after:bg-sun",
		mark: "min-h-11 min-w-11 flex-1 rounded-xl bg-pit px-2 text-[15px] font-bold text-dim aria-pressed:bg-soft aria-pressed:text-white",
	},
});

const BOX = { x: 22, y: -4, width: 246, height: 256 };

type Page = { title: string; scene: ReactNode; words: ReactNode; next: string };

export function Parts({ onDone }: StepProps) {
	const name = useNamer();
	const [page, setPage] = useState(0);
	const [part, setPart] = useState<number>();
	const [string, setString] = useState<number>();
	const [mark, setMark] = useState(0);
	const { spot, mark: markStyle } = parts();
	const shown = part === undefined ? undefined : PARTS[part];
	const legend = MARKS[mark];

	const pages: Page[] = [
		{
			title: "Así se coge",
			scene: (
				<div className="@container-size grid size-full place-items-center">
					<div className="relative aspect-[246/256] w-[min(100cqw,100cqh*.96)]">
						<svg
							viewBox={`${BOX.x} ${BOX.y} ${BOX.width} ${BOX.height}`}
							className="size-full"
							role="img"
							aria-label="Alguien en pijama, sentado, con la guitarra en la pierna izquierda"
						>
							<ellipse cx="112" cy="240" rx="88" ry="13" fill="#FFB35C" />
							<Player />
						</svg>
						{PARTS.map(({ name: label, x, y }, i) => (
							<button
								key={label}
								type="button"
								className={spot()}
								style={{
									left: `${((x - BOX.x) / BOX.width) * 100}%`,
									top: `${((y - BOX.y) / BOX.height) * 100}%`,
								}}
								aria-label={label}
								aria-pressed={i === part}
								onClick={() => setPart(i)}
							/>
						))}
					</div>
				</div>
			),
			words: shown ? (
				<Say title={shown.name}>{shown.text}</Say>
			) : (
				<Say title="Siéntate al borde de la silla">
					La guitarra descansa en la pierna izquierda y toca tu pecho, con el mástil hacia arriba.
					Toca los puntos para ver cada parte.
				</Say>
			),
			next: "Ya la tengo así",
		},
		{
			title: "Seis cuerdas de nailon",
			scene: (
				<Neck
					edges
					looks={string ? { [string]: "ask" } : {}}
					label="El mástil visto de frente: la 6ª cuerda a la izquierda y la 1ª a la derecha"
					onString={(each) => {
						setString(each);
						pluck(OPEN[6 - each] ?? 40, { volume: 0.7 });
					}}
				/>
			),
			words: (
				<>
					<Say
						title={
							string
								? `${string}ª cuerda: ${name("EADGBE"[6 - string] ?? "")}`
								: "Se cuentan desde la más fina"
						}
					>
						Toca cada una en el dibujo para oírla. No le pongas nunca cuerdas de acero a esta
						guitarra: tiran mucho más y pueden doblar el mástil.
					</Say>
					<div className="flex gap-1.5">
						{[6, 5, 4, 3, 2, 1].map((each) => (
							<button
								key={each}
								type="button"
								className={markStyle({ class: "px-0" })}
								aria-pressed={each === string}
								aria-label={`Oír la ${each}ª cuerda`}
								onClick={() => {
									setString(each);
									pluck(OPEN[6 - each] ?? 40, { volume: 0.7 });
								}}
							>
								{each}ª
							</button>
						))}
					</div>
				</>
			),
			next: "Entendido",
		},
		{
			title: "Tus dedos tienen número",
			scene: <Hand side="left" />,
			words: (
				<Say title="La mano izquierda pisa">
					Índice 1, corazón 2, anular 3 y meñique 4. El pulgar se queda detrás del mástil, sin
					apretar. En esta mano, uñas cortas.
				</Say>
			),
			next: "Entendido",
		},
		{
			title: "La derecha tiene letras",
			scene: <Hand side="right" />,
			words: (
				<Say title="De momento, solo el pulgar">
					Pulgar p, índice i, corazón m (de «medio») y anular a. Las letras saldrán cuando toques
					cuerda a cuerda. Para empezar basta con el pulgar.
				</Say>
			),
			next: "Entendido",
		},
		{
			title: "Así se lee un acorde",
			scene: <Neck chord="Am" edges only={legend?.mark} />,
			words: (
				<>
					<Say title={legend?.name ?? ""}>{legend?.text}</Say>
					<div className="flex gap-1.5">
						{MARKS.map(({ name: label }, i) => (
							<button
								key={label}
								type="button"
								className={markStyle()}
								aria-pressed={i === mark}
								onClick={() => setMark(i)}
							>
								{label}
							</button>
						))}
					</div>
				</>
			),
			next: "Entendido",
		},
		{
			title: "Y así una melodía",
			scene: <Tab string={2} fret={3} names />,
			words: (
				<Say title="Es una tablatura">
					Cada línea es una cuerda, con la 1ª arriba. El número dice en qué traste pisas: aquí, la
					2ª cuerda en el traste 3. Un 0 es la cuerda al aire.
				</Say>
			),
			next: "Listo",
		},
	];
	const current = pages[page];
	if (!current) return null;
	return (
		<StepScreen title={current.title} note={`${page + 1} de ${pages.length}`} scene={current.scene}>
			{current.words}
			<Button
				onClick={() => {
					if (page < pages.length - 1) return setPage(page + 1);
					passed("parts", true);
					onDone();
				}}
			>
				{current.next}
			</Button>
			{page > 0 && (
				<Button
					look="link"
					className="justify-self-center short:hidden"
					onClick={() => setPage(page - 1)}
				>
					Volver a la anterior
				</Button>
			)}
		</StepScreen>
	);
}
