/**
 * Adds a song: its title, the text pasted from another tab, a look at what was understood, and the
 * three versions. The app only opens the search; it never reads a page by itself.
 */
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { tv } from "tailwind-variants";
import { Song } from "@/contract/records";
import { keepChoices } from "@/features/player/choices";
import { PickVersion } from "@/features/player/versions";
import { chordsIn, type DraftSection, doubts, parseSong } from "@/music/parse";
import { arrange, isHard, type Version } from "@/music/versions";
import { useLearner, useNamer } from "@/shared/data/learner";
import { save, useRecords } from "@/shared/data/store";
import { Button, button } from "@/shared/ui/button";
import { ChordPoster } from "@/shared/ui/chord";
import { Icon } from "@/shared/ui/icon";
import { Screen } from "@/shared/ui/screen";
import { list } from "@/shared/words";
import { Review, type Tempo } from "./review";
import { SLEEVES, Sleeve } from "./sleeve";

export const ADD_STEPS = ["titulo", "pegar", "revisar", "versiones"] as const;
export type AddStep = (typeof ADD_STEPS)[number];

const add = tv({
	slots: {
		root: "flex h-dvh flex-col",
		pad: "mx-auto flex min-h-0 w-full max-w-150 flex-1 flex-col gap-3 px-4.5 pt-4",
		field: "h-14 w-full shrink-0 rounded-2xl bg-pit px-4 text-base text-white placeholder:text-dim",
		dock: "mx-auto grid w-full max-w-150 shrink-0 gap-3 px-4.5 pt-3 pb-[max(env(safe-area-inset-bottom),16px)] short:gap-2 short:pt-2 short:pb-2",
		paper:
			"min-h-24 w-full flex-1 resize-none overscroll-contain rounded-t-lg border-b-10 border-[#D98B62] bg-[#FFF9F0] p-3.5 font-mono text-base leading-snug whitespace-pre text-ink placeholder:whitespace-pre-wrap placeholder:text-[#6d6188]",
		wrong: "rounded-xl bg-[#FFE7AE] p-3 text-ink",
		fact: "grid content-start justify-items-center gap-1 text-center text-[15px] leading-tight font-bold [&>svg]:text-sun",
	},
});

/** One bar has one strum in the easy version, and arrows on its lights in the others. */
const STRUM: Record<Version, string> = {
	1: "Un rasgueo por compás",
	2: "Rasgueo sencillo",
	3: "Rasgueo completo",
};

export function AddSong({ from, step }: { from: string | undefined; step: AddStep }) {
	const navigate = useNavigate();
	const name = useNamer();
	const { songs } = useRecords();
	const known: readonly string[] = useLearner().progress.known;
	/** A wish that gets its chords, or a song to review again. */
	const [before] = useState(() => songs.find(({ id }) => id === from));
	const saved = before?.body.sheet;

	const [title, setTitle] = useState(before?.body.title ?? "");
	const [artist, setArtist] = useState(before?.body.artist ?? "");
	const [text, setText] = useState(saved?.pasted ?? "");
	/** The text `sections` came from. */
	const [read, setRead] = useState(saved?.pasted);
	const [sections, setSections] = useState<DraftSection[]>(saved?.sections ?? []);
	const [tabs, setTabs] = useState(0);
	const [tempo, setTempo] = useState<Tempo>({
		bpm: saved?.bpm,
		beats: saved?.beats ?? 4,
		capo: saved?.capo ?? 0,
	});
	const [version, setVersion] = useState<Version>(1);
	const [wrong, setWrong] = useState<string>();
	const [art] = useState(
		() => before?.body.art ?? SLEEVES[songs.length % SLEEVES.length] ?? "moon",
	);

	const go = (paso: AddStep) => {
		setWrong(undefined);
		void navigate({ to: "/cancion/nueva", search: { de: from, paso } });
	};
	const chords = chordsIn(sections);
	const pending = doubts(sections);
	// Typed by hand, or reloaded halfway: back to the first thing missing.
	const now: AddStep = !title.trim()
		? "titulo"
		: !chords.length && !pending && step !== "titulo"
			? "pegar"
			: pending && step === "versiones"
				? "revisar"
				: step;

	const { root, pad, field, dock, paper, wrong: wrongStyle, fact } = add();
	const alert = wrong && (
		<p role="alert" className={wrongStyle()}>
			{wrong}
		</p>
	);

	if (now === "titulo")
		return (
			<form
				className={root()}
				onSubmit={(event) => {
					event.preventDefault();
					if (title.trim()) go("pegar");
					else setWrong("Escribe el título para buscarla.");
				}}
			>
				<Screen title="¿Qué canción traes?" back>
					<div className={pad()}>
						<div className="grid min-h-0 flex-1 place-items-center content-center gap-3 overflow-hidden short:hidden">
							<Sleeve art={art} className="size-[min(46vw,30dvh)] rounded-md" />
							<p className="line-clamp-2 text-center font-display text-lg font-[780] break-words">
								{title.trim() || "Tu próxima canción"}
							</p>
						</div>
						{alert}
						<input
							className={field()}
							value={title}
							maxLength={200}
							onChange={(event) => {
								setTitle(event.target.value);
								setWrong(undefined);
							}}
							aria-label="Título"
							placeholder="Título"
							autoComplete="off"
							enterKeyHint="next"
						/>
						<input
							className={field()}
							value={artist}
							maxLength={200}
							onChange={(event) => setArtist(event.target.value)}
							aria-label="Artista (opcional)"
							placeholder="Artista (opcional)"
							autoComplete="off"
							enterKeyHint="next"
						/>
					</div>
					<div className={dock()}>
						<Button type="submit">Seguir</Button>
					</div>
				</Screen>
			</form>
		);

	if (now === "pegar")
		return (
			<div className={root()}>
				<Screen title="Pega la letra con acordes" back>
					<div className={pad()}>
						<a
							className={button({ look: "second", class: "shrink-0 short:min-h-11" })}
							target="_blank"
							rel="noopener noreferrer"
							href={`https://duckduckgo.com/?q=${encodeURIComponent(`acordes ${title} ${artist}`.trim())}`}
						>
							<Icon name="link" /> Buscar sus acordes
						</a>
						{alert}
						<textarea
							className={paper()}
							value={text}
							maxLength={100_000}
							onChange={(event) => {
								setText(event.target.value);
								setWrong(undefined);
							}}
							aria-label="Letra con acordes"
							placeholder={
								"Copia la letra con sus acordes en la otra pestaña y pégala aquí.\n\nVale Do, Re, Mi o C, D, E."
							}
							autoCapitalize="off"
							autoCorrect="off"
							spellCheck={false}
						/>
					</div>
					<div className={dock()}>
						<Button
							onClick={() => {
								// Read again only if it changed: the corrections already made are worth keeping.
								if (text === read && chords.length) return go("revisar");
								const draft = parseSong(text);
								if (!chordsIn(draft.sections).length)
									return setWrong(
										text.trim()
											? "No encuentro acordes en este texto. Parece solo la letra: copia también las líneas con los acordes."
											: "Aún no has pegado nada. Copia la letra con acordes y pégala en la hoja.",
									);
								setRead(text);
								setSections(draft.sections);
								setTabs(draft.tabs);
								setTempo({ ...tempo, capo: draft.capo ?? 0 });
								go("revisar");
							}}
						>
							Ver cómo queda
						</Button>
					</div>
				</Screen>
			</div>
		);

	if (now === "revisar")
		return (
			<div className={root()}>
				<Screen title="Revisa los acordes" note="Toca uno para cambiarlo." back>
					<div className="flex min-h-0 flex-1 flex-col pt-3">
						<Review
							sections={sections}
							tabs={tabs}
							tempo={tempo}
							onSections={setSections}
							onTempo={setTempo}
						/>
					</div>
					<div className={dock()}>
						<Button
							onClick={() => {
								if (!pending) return go("versiones");
								document
									.querySelector("[data-doubt]")
									?.scrollIntoView({ block: "center", behavior: "smooth" });
							}}
						>
							{pending
								? pending === 1
									? "Queda una duda por aclarar"
									: `Quedan ${pending} dudas por aclarar`
								: "Está bien"}
						</Button>
					</div>
				</Screen>
			</div>
		);

	const { bpm, beats, capo } = tempo;
	const sheet = {
		pasted: read ?? "",
		verified: true,
		capo,
		beats,
		...(bpm ? { bpm } : {}),
		sections,
	};
	const played = arrange(sheet, version, known);
	const hard = played.chords.filter((chord) => isHard(chord) && !known.includes(chord));
	const keep = () => {
		const body = Song.safeParse({
			...before?.body,
			title: title.trim(),
			artist: artist.trim() || undefined,
			art,
			added_at: before?.body.added_at ?? new Date().toISOString(),
			sheet,
		});
		if (!body.success)
			return setWrong(
				"Este texto es demasiado largo para guardarlo. Quita lo que no sea la canción.",
			);
		const id = before?.id ?? crypto.randomUUID();
		save({ kind: "song", id, body: body.data });
		keepChoices(id, { version });
		void navigate({ to: "/canciones" });
	};
	return (
		<div className={root()}>
			<Screen title={title} note="Tres maneras de tocarla. Cámbiala cuando quieras." back>
				<div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
					<div className="mx-auto grid min-h-full max-w-150 content-center gap-6 px-4.5 py-6 short:gap-3 short:py-3">
						<div className="flex flex-wrap justify-center gap-2.5">
							{played.chords.map((chord) => (
								<ChordPoster key={chord} chord={chord} isNew={!known.includes(chord)} />
							))}
						</div>
						<div className="grid grid-cols-3 gap-2">
							<p className={fact()}>
								<Icon name="capo" size={30} />
								{played.capo ? `Cejilla en el ${played.capo}` : "Sin cejilla"}
							</p>
							<p className={fact()}>
								<Icon name="metronome" size={30} />
								{bpm ? `${played.bpm} pulsos por minuto` : "Velocidad aproximada"}
							</p>
							<p className={fact()}>
								<Icon name="guitar" size={30} />
								{STRUM[version]}
							</p>
						</div>
						{hard.length > 0 && (
							<p className="text-center text-lilac">
								{list.format(hard.map(name))}: con el índice tumbado. Es todo un reto.
							</p>
						)}
						{played.loses.length > 0 && (
							<p className="text-center text-lilac">
								{list.format(played.loses.map(name))} no tiene versión fácil: esta no sonará igual
								que la original.
							</p>
						)}
						{alert}
					</div>
				</div>
				<div className={dock()}>
					<PickVersion value={version} onChange={setVersion} />
					<Button onClick={keep}>Guardar en mi estantería</Button>
				</div>
			</Screen>
		</div>
	);
}

export const AddLink = () => (
	<Link to="/cancion/nueva" className={button()}>
		<Icon name="plus" size={26} /> Añadir canción
	</Link>
);
