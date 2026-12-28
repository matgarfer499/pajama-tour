/** The shelf: the songs with their chords, and "Quiero tocarla", what is still out of reach. */
import { Link, useNavigate } from "@tanstack/react-router";
import { type ReactNode, useRef, useState } from "react";
import { tv } from "tailwind-variants";
import type { Song } from "@/contract/records";
import { OURS } from "@/features/player/song";
import { CHORDS, type Chord } from "@/music/chords";
import { chordsIn } from "@/music/parse";
import { bestNext, missing } from "@/music/versions";
import { useLearner, useNamer } from "@/shared/data/learner";
import { save, useRecords } from "@/shared/data/store";
import { Button, button } from "@/shared/ui/button";
import { Choice } from "@/shared/ui/choice";
import { ChordChip, ChordPoster } from "@/shared/ui/chord";
import { Icon } from "@/shared/ui/icon";
import { Sheet } from "@/shared/ui/sheet";
import { Stars } from "@/shared/ui/stars";
import { plural } from "@/shared/words";
import { AddLink } from "./add";
import { SLEEVES, Sleeve } from "./sleeve";

const shelf = tv({
	slots: {
		root: "flex min-h-0 flex-1 flex-col pt-[max(env(safe-area-inset-top),10px)]",
		tabs: "mx-auto w-full max-w-150 shrink-0 px-4.5",
		scroll:
			"mx-auto grid min-h-0 w-full max-w-250 flex-1 content-start gap-5 overflow-y-auto overscroll-contain px-4.5 py-4",
		records:
			"grid grid-cols-2 gap-x-5 gap-y-5 desk:grid-cols-[repeat(auto-fill,minmax(170px,1fr))]",
		record: "relative min-w-0",
		cover: "block w-full text-left",
		board: "relative block border-b-8 border-[#D98B62] pr-[14%]",
		disc: "absolute inset-y-[7%] right-0 aspect-square rounded-full border-3 border-[#3E2D6E] bg-pit",
		title: "mt-2 line-clamp-2 leading-tight font-bold break-words",
		state: "mt-1 flex min-h-7 flex-wrap items-center gap-1 text-[14px] text-lilac",
		tip: "mx-auto flex w-full max-w-130 items-center gap-4 rounded-[20px] bg-deep p-3 text-left",
		dock: "mx-auto flex w-full max-w-150 shrink-0 gap-2.5 px-4.5 py-3.5 short:py-2",
	},
	variants: { dim: { true: { board: "opacity-75" } } },
});

type Item = { id: string; body: Song; needs: string[] | undefined };

function Cover({ item, dim, children }: { item: Item; dim?: boolean; children: ReactNode }) {
	const { board, disc, title, state } = shelf({ dim });
	return (
		<>
			<span className={board()}>
				<span className={disc()} aria-hidden="true" />
				<Sleeve art={item.body.art} className="relative block aspect-square w-full" />
			</span>
			<span className={title()}>{item.body.title}</span>
			<span className={state()}>{children}</span>
		</>
	);
}

/** The way the lessons teach them, and last the ones no lesson has. */
const inOrder = (chords: string[]) => {
	const place = (chord: string) => (CHORDS as string[]).indexOf(chord) + 1 || CHORDS.length + 1;
	return chords.sort((a, b) => place(a) - place(b));
};

const Missing = ({ chords }: { chords: string[] }) => (
	<>
		{chords.length > 1 ? "Te faltan" : "Te falta"}
		{chords.map((chord) => (
			<ChordChip key={chord} chord={chord} />
		))}
	</>
);

export function Songs({ wanted }: { wanted: boolean }) {
	const navigate = useNavigate();
	const name = useNamer();
	const { songs } = useRecords();
	const { progress } = useLearner();
	const { known } = progress;
	const [title, setTitle] = useState("");
	const [opened, setOpened] = useState<Item>();
	const field = useRef<HTMLInputElement>(null);

	const all = songs.map(({ id, body }): Item => {
		const { sheet } = body;
		const has = sheet && chordsIn(sheet.sections).length;
		return { id, body, needs: has ? inOrder(missing(sheet, known)) : undefined };
	});
	const ready = all.filter(({ needs }) => needs);
	const wishes = all.filter(({ needs }) => !needs || needs.length);
	const shown = wanted ? wishes : ready.length ? ready : [{ ...OURS, needs: [] }];

	const teaches = (chord: string): chord is Chord => (CHORDS as string[]).includes(chord);
	const reachable = wishes.flatMap(({ needs }) => (needs?.every(teaches) ? [needs] : []));
	const next = bestNext(reachable);
	const closer = all.filter(({ needs }) => next && needs?.includes(next));
	const unlocked = closer.find(({ needs }) => needs?.length === 1);
	const others = closer.length - (unlocked ? 1 : 0);

	const { root, tabs, scroll, records, record, cover, tip, dock } = shelf();
	const learn = opened?.needs?.find(teaches);
	return (
		<main className={root()}>
			<h1 className="sr-only">Tus canciones</h1>
			<div className={tabs()}>
				<Choice
					label="Qué canciones ver"
					value={wanted ? "quiero" : "tocar"}
					onChange={(value) =>
						void navigate({
							to: "/canciones",
							search: { ver: value === "quiero" ? value : undefined },
							replace: true,
						})
					}
					options={[
						{ value: "tocar", name: "Para tocar" },
						{ value: "quiero", name: "Quiero tocarla" },
					]}
				/>
			</div>
			<div className={scroll()}>
				{wanted && next && (
					<Link to="/sesion" search={{ solo: `chord-${next as Chord}` }} className={tip()}>
						<ChordPoster chord={next} />
						<span className="min-w-0 flex-1">
							<b className="block font-display text-lg">Aprende {name(next)}</b>
							<span className="text-lilac">
								{unlocked
									? `Podrás tocar «${unlocked.body.title}»${others ? ` y te acercas a ${others === 1 ? "otra" : `otras ${others}`}` : ""}.`
									: `Te acercas a ${plural(others, "canción", "canciones")}.`}
							</span>
						</span>
					</Link>
				)}
				{shown.length ? (
					<ul className={records()}>
						{shown.map((item) => {
							const { id, body, needs } = item;
							const played = progress.songs[id];
							const stars = played?.stars ?? 0;
							return (
								<li key={id} className={record()}>
									{!wanted ? (
										<Link to="/cancion/$id" params={{ id }} className={cover()}>
											<Cover item={item}>
												{needs?.length ? (
													<Missing chords={needs} />
												) : (
													<Stars lit={stars} label={`${stars} de 3 estrellas`} />
												)}
											</Cover>
										</Link>
									) : needs ? (
										<button type="button" className={cover()} onClick={() => setOpened(item)}>
											<Cover item={item} dim>
												<Missing chords={needs} />
											</Cover>
										</button>
									) : (
										<>
											<Link
												to="/cancion/nueva"
												search={{ de: id, paso: "pegar" }}
												className={cover()}
											>
												<Cover item={item} dim>
													Pegar sus acordes
												</Cover>
											</Link>
											<Button
												look="icon"
												className="absolute top-1.5 left-1.5"
												aria-label={`Quitar ${body.title}`}
												onClick={() => save({ kind: "song", id, body: null })}
											>
												<Icon name="close" />
											</Button>
										</>
									)}
								</li>
							);
						})}
					</ul>
				) : (
					<div className="grid justify-items-center gap-2 px-4 pt-6 text-center">
						<h2 className="text-xl">¿Qué canción te ronda?</h2>
						<p className="max-w-80 text-lilac">
							Apunta el título cuando suene. Con sus acordes verás cuáles te faltan.
						</p>
					</div>
				)}
				{!wanted && !ready.length && (
					<p className="max-w-130 text-lilac">
						Esta la pongo yo, para empezar. Añade la primera tuya: es más fácil desde el PC.
					</p>
				)}
			</div>
			{wanted ? (
				<form
					className={dock()}
					onSubmit={(event) => {
						event.preventDefault();
						const wish = title.trim();
						if (!wish) return field.current?.focus();
						save({
							kind: "song",
							id: crypto.randomUUID(),
							body: {
								title: wish,
								art: SLEEVES[songs.length % SLEEVES.length] ?? "moon",
								added_at: new Date().toISOString(),
							},
						});
						setTitle("");
					}}
				>
					<input
						ref={field}
						value={title}
						// The contract's limit.
						maxLength={200}
						onChange={(event) => setTitle(event.target.value)}
						aria-label="Título de la canción"
						placeholder="Título de la canción"
						enterKeyHint="done"
						autoComplete="off"
						className="h-14 min-w-0 flex-1 rounded-2xl bg-pit px-4 text-base text-white placeholder:text-dim"
					/>
					<Button type="submit" className="size-14 min-h-0 px-0" aria-label="Apuntar">
						<Icon name="plus" size={26} />
					</Button>
				</form>
			) : (
				<div className={dock()}>
					<AddLink />
				</div>
			)}
			{opened && (
				<Sheet title={opened.body.title} onClose={() => setOpened(undefined)}>
					<p className="text-lilac">
						{opened.needs && opened.needs.length > 1 ? "Te faltan:" : "Te falta:"}
					</p>
					<div className="flex flex-wrap gap-3.5">
						{opened.needs?.map((chord) => (
							<ChordPoster key={chord} chord={chord} />
						))}
					</div>
					{learn ? (
						<Link to="/sesion" search={{ solo: `chord-${learn}` }} className={button()}>
							Aprender {name(learn)}
						</Link>
					) : (
						<p>Es un acorde con el índice tumbado: todo un reto. No hay lección para él todavía.</p>
					)}
					<Link
						to="/cancion/$id"
						params={{ id: opened.id }}
						className={button({ look: "link", class: "justify-self-center" })}
					>
						Verla de todas formas
					</Link>
				</Sheet>
			)}
		</main>
	);
}
