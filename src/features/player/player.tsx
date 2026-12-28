/** Plays a song: its words and chords, the chord now and the next one, on the clock of the sound. */
import { useNavigate } from "@tanstack/react-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { tv } from "tailwind-variants";
import { notesOf, shapeOf } from "@/music/chords";
import { arrange, barsOf, type Sheet as SongSheet, type Stroke } from "@/music/versions";
import { usePulse } from "@/shared/audio/beat";
import { audio, click, strumNotes } from "@/shared/audio/output";
import { setSetting, useLearner, useNamer } from "@/shared/data/learner";
import { record, save, useRecords } from "@/shared/data/store";
import { localDay } from "@/shared/local-day";
import { Button } from "@/shared/ui/button";
import { colorOf } from "@/shared/ui/chord";
import { Icon } from "@/shared/ui/icon";
import { Can, Lights } from "@/shared/ui/lights";
import { Neck } from "@/shared/ui/neck";
import { Sheet } from "@/shared/ui/sheet";
import { Stars } from "@/shared/ui/stars";
import { useWakeLock } from "@/shared/wake-lock";
import { choicesId, type Kept, keepChoices, useChoices } from "./choices";
import { Lyrics, type Size } from "./lyrics";
import { CapoSheet, SpeedSheet, VersionSheet, VoiceSheet } from "./sheets";
import { VERSIONS } from "./versions";

const player = tv({
	slots: {
		root: "flex min-h-0 flex-1 flex-col",
		head: "flex shrink-0 items-center gap-2.5 px-4.5 desk:px-10 short:desk:px-4",
		title:
			"line-clamp-2 min-w-0 flex-1 text-xl break-words desk:text-[34px] short:text-lg max-[350px]:text-[17px]",
		body: "relative grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)_auto] desk:grid-cols-[minmax(0,1fr)_minmax(0,46vw)] desk:grid-rows-[minmax(0,1fr)_auto] desk:gap-x-8 desk:px-10 desk:pt-4 short:desk:gap-x-3 short:desk:px-3 short:desk:pt-1",
		top: "grid grid-cols-2 gap-x-3.5 gap-y-1.5 px-4 pt-1 pb-2.5 desk:col-start-2 desk:row-start-1 desk:min-h-0 desk:grid-rows-[minmax(0,1fr)_auto] desk:px-0",
		neck: "grid h-[clamp(96px,25dvh,212px)] grid-rows-[auto_minmax(0,1fr)] justify-items-center transition-opacity desk:h-full desk:max-h-105 desk:min-h-0 desk:self-center",
		name: "font-display text-[32px] leading-none font-extrabold desk:text-5xl short:text-xl",
		when: "font-sans text-sm font-semibold text-lilac",
		beats: "col-span-2 flex min-h-11 items-center gap-3 text-sm leading-tight text-lilac",
		hint: "min-w-0 flex-1",
		words: "min-h-0 desk:col-start-1 desk:row-span-2 desk:row-start-1 desk:grid grid [&>*]:h-full",
		dock: "grid gap-2 bg-night px-4 pt-1.5 pb-[max(env(safe-area-inset-bottom),14px)] desk:col-start-2 desk:row-start-2 desk:px-0 short:gap-1 short:pb-2",
		parts: "flex h-11.5 gap-1 overflow-x-auto overscroll-contain [scrollbar-width:none]",
		part: "relative min-w-14 truncate px-1 pb-3 text-[13.5px] font-semibold text-lilac after:absolute after:inset-x-0 after:bottom-1.5 after:h-1.5 after:rounded-full after:bg-[#5B489C] aria-current:text-white aria-current:after:bg-line",
		controls: "grid grid-cols-[1fr_74px_1fr] items-center gap-3 max-[350px]:gap-1.5",
		side: "flex gap-2 max-[350px]:gap-1",
		tool: "grid h-14.5 min-w-11 flex-1 content-center justify-items-center rounded-[17px] bg-deep px-0.5 text-[12.5px] font-semibold text-lilac tabular-nums aria-pressed:bg-sun aria-pressed:text-ink short:h-11.5",
		go: "grid size-18.5 place-items-center rounded-[26px] bg-peach text-[#3a1420] shadow-[inset_0_-5px_0_#0000001f] transition-transform active:scale-[0.97] short:h-13",
		count:
			"absolute inset-0 z-10 grid place-items-center content-center gap-3 rounded-[28px] bg-pit/85 text-center font-display text-xl font-[780] desk:inset-auto desk:top-4 desk:left-10 desk:h-[calc(100%-1rem)] desk:w-[calc(54vw-6rem)] short:desk:left-3 short:desk:w-[calc(54vw-2rem)]",
	},
	variants: {
		// Beside the capo there is no room for the words on a small screen; the arrows say it too.
		capo: { true: { hint: "max-[350px]:invisible max-[350px]:h-0 short:invisible short:h-0" } },
		/** On a phone, playing leaves only what is read from the music stand. */
		on: {
			true: {
				head: "hidden desk:flex",
				parts: "hidden desk:flex",
				side: "invisible desk:visible",
				top: "pt-[max(env(safe-area-inset-top),8px)] desk:pt-0",
			},
		},
		later: { true: { neck: "opacity-80" } },
		none: { true: { neck: "opacity-15" } },
		loop: { true: { part: "aria-current:after:bg-sun" } },
	},
});

const COUNT_IN_BARS = 2;
const SIZE = "lyrics-size";
const EASY = "Pulgar hacia abajo, solo en la primera luz.";

const Arrow = ({ up = false }: { up?: boolean }) => (
	<svg
		viewBox="0 0 12 16"
		width="11"
		height="15"
		className={up ? "rotate-180" : undefined}
		aria-hidden="true"
	>
		<path
			d="M6,1v13M1.5,9.5L6,14l4.5,-4.5"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.6"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

/** The strum lives on the lights of the beat: an arrow under one says when the hand falls. */
const Beats = ({ strum, now }: { strum: Stroke[]; now: number }) => (
	<div className="flex shrink-0 gap-0.5" role="img" aria-label="Las luces del compás">
		{strum.map((stroke, i) => (
			// biome-ignore lint/suspicious/noArrayIndexKey: a light is its place in the bar
			<span key={i} className="grid justify-items-center gap-px text-sun">
				<svg viewBox="-13 -11 26 28" width="30" height="32" aria-hidden="true">
					<Can lit={i === now} />
				</svg>
				<span className="flex h-4 gap-px">
					{stroke && <Arrow />}
					{stroke === "du" && <Arrow up />}
				</span>
			</span>
		))}
	</div>
);

type Open = "capo" | "voice" | "speed" | "version" | "asking" | "star" | "stopped" | "part";

type Props = {
	id: string;
	title: string;
	sheet: SongSheet;
	/** The learner may change it or take it off the shelf. */
	own: boolean;
	/** In a session: goes on with the next step. */
	onDone?: () => void;
	/** At the left of the title. */
	back?: ReactNode;
};

export function Player({ id, title, sheet, own, onDone, back }: Props) {
	const navigate = useNavigate();
	const name = useNamer();
	const { known } = useLearner().progress;
	const choices = useChoices(id);
	const { version, voice = 0 } = choices;
	const arrangement = arrange(sheet, version, known, choices);
	const { capo, bpm, strum, chordOf } = arrangement;
	const { beats, sections } = sheet;
	const bars = barsOf(sections, chordOf);
	const saved = Number(useRecords().settings[SIZE]);
	const size = (saved === 1 || saved === 2 ? saved : 0) as Size;

	const [on, setOn] = useState(false);
	/** The bar where it starts, or where it was stopped. */
	const [from, setFrom] = useState(0);
	const [loop, setLoop] = useState(false);
	const [open, setOpen] = useState<Open>();
	/** The fret of the capo the learner has already put on. */
	const [placed, setPlaced] = useState(0);
	const strip = useRef<HTMLDivElement>(null);
	useWakeLock();

	const start = Math.min(from, Math.max(0, bars.length - 1));
	const within = bars.flatMap((bar, i) => (bar.section === bars[start]?.section ? [i] : []));
	const first = within[0] ?? 0;
	/** The bar played `n` bars after the start; round and round when a part repeats. */
	const after = (n: number) =>
		loop ? first + ((start - first + n) % Math.max(1, within.length)) : start + n;

	const countIn = COUNT_IN_BARS * beats;
	const halt = (at: number) => {
		setOn(false);
		setFrom(at);
	};
	const beat = usePulse({
		on,
		bpm,
		...(loop ? {} : { beats: countIn + (bars.length - start) * beats }),
		sound: (n, at) => {
			const played = n - countIn;
			const inBar = n % beats;
			const bar = played < 0 ? undefined : bars[after(Math.floor(played / beats))];
			const stroke = strum[inBar];
			if (!bar || !stroke) return click(at, inBar === 0);
			const notes = notesOf(bar.chord, capo);
			strumNotes(notes, { at, volume: inBar ? 0.12 : 0.2 });
			if (stroke === "du")
				strumNotes(notes.slice(-4).reverse(), { at: at + 30 / bpm, volume: 0.09 });
		},
		end: () => {
			halt(bars.length - 1);
			setOpen("asking");
		},
	});
	const played = beat - countIn;
	const counting = on && played < 0;
	const at = on && played >= 0 ? after(Math.floor(played / beats)) : start;
	const bar = bars[at];
	const inBar = beat % beats;

	// The chord that comes after this one, not the next bar of the same.
	const ahead = (bar?.of ?? 1) - (bar?.nth ?? 0);
	const nextAt = loop ? first + ((at - first + ahead) % Math.max(1, within.length)) : at + ahead;
	const next = bars[nextAt];

	const choose = (more: Partial<Kept>) => {
		// What is undefined is left out of the text: it means "whatever suits best".
		keepChoices(id, { ...choices, ...more });
	};
	const show = (what: Open) => {
		if (on) halt(at);
		setOpen(what);
	};
	const close = () => setOpen(undefined);
	const begin = () => {
		audio();
		// Played to the end: from the top again.
		if (!loop && start === bars.length - 1) setFrom(0);
		setOn(true);
	};
	const toggle = () => {
		if (on) halt(at);
		else if (capo && placed !== capo) setOpen("capo");
		else begin();
	};
	const go = (to: number) => {
		if (on) setOn(false);
		if (to >= 0) setFrom(to);
	};
	const ran = (stopped: boolean) =>
		record({
			type: "song_run",
			day: localDay(),
			song: id,
			version,
			whole: !loop,
			bpm: Math.min(250, Math.max(20, bpm)),
			stopped,
		});
	const leave = () => (onDone ? onDone() : void navigate({ to: "/canciones" }));

	const press = useRef(toggle);
	useEffect(() => {
		press.current = toggle;
	});
	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			const busy = (event.target as Element | null)?.closest("button, a, input, dialog");
			if (event.code !== "Space" || busy || document.querySelector("dialog[open]")) return;
			event.preventDefault();
			press.current();
		};
		addEventListener("keydown", onKey);
		return () => removeEventListener("keydown", onKey);
	}, []);

	const section = bar?.section;
	useEffect(() => {
		const box = strip.current;
		const now = box?.children[section ?? 0] as HTMLElement | undefined;
		if (box && now) box.scrollLeft = now.offsetLeft - box.offsetLeft - box.clientWidth / 3;
	}, [section]);

	const style = player({ on, loop, capo: capo > 0 });
	const neck = (chord: string | undefined, when: string, later: boolean) => {
		const as = chord && shapeOf(chord)?.as;
		return (
			<figure className={player({ later, none: !chord }).neck()}>
				<figcaption className={style.name()} style={chord ? { color: colorOf(chord) } : undefined}>
					{chord && name(chord)}{" "}
					<small className={style.when()}>
						{!chord ? "Última" : as ? `${when}, como ${name(as)}` : when}
					</small>
				</figcaption>
				<Neck {...(chord ? { chord } : {})} capo={capo > 0} className="size-full min-h-0" />
			</figure>
		);
	};

	return (
		<main className={style.root()}>
			<header className={style.head()}>
				{back}
				<h1 className={style.title()}>{title}</h1>
				<Button
					look="icon"
					className="w-auto px-2.5"
					aria-label={`Versión ${VERSIONS[version].toLowerCase()}. Cambiar`}
					onClick={() => show("version")}
				>
					<Stars lit={version} size={15} />
				</Button>
				<Button
					look="icon"
					className="font-display font-extrabold text-white"
					aria-label="Tamaño de la letra"
					onClick={() => setSetting(SIZE, String((size + 1) % 3))}
				>
					Aa
				</Button>
			</header>
			<div className={style.body()}>
				<div className={style.top()}>
					{neck(bar?.chord, "ahora", false)}
					{neck(next?.chord, "luego", true)}
					<div className={style.beats()}>
						<Beats strum={strum} now={on ? inBar : -1} />
						<p className={style.hint()}>
							{version === 1 ? EASY : "Abajo y arriba, según las flechas."}
						</p>
						{capo > 0 && (
							<Button look="small" className="gap-1.5 px-2.5 text-sm" onClick={() => show("capo")}>
								<Icon name="capo" size={20} /> Cejilla {capo}
							</Button>
						)}
					</div>
				</div>
				<div className={style.words()}>
					<Lyrics
						sections={sections}
						chordOf={chordOf}
						bar={bar}
						done={on && bar && !counting ? (bar.nth + (inBar + 1) / beats) / bar.of : 0}
						size={size}
						onLine={(line) => go(bars.findIndex((each) => each.line === line))}
					/>
				</div>
				{counting && (
					<div className={style.count()} role="status">
						<Lights
							of={beats}
							size={54}
							lit={(i) => beat >= 0 && i <= inBar}
							label="Cuenta de entrada"
						/>
						<p>Coloca {name(bar?.chord ?? "")}</p>
					</div>
				)}
				<div className={style.dock({ class: on ? "z-20" : undefined })}>
					<div ref={strip} className={style.parts()}>
						{sections.map((each, i) => {
							const length = bars.filter((one) => one.section === i).length;
							return (
								<button
									// biome-ignore lint/suspicious/noArrayIndexKey: the order of a song does not change here
									key={i}
									type="button"
									className={style.part()}
									style={{ flex: `${length || 1} 0 0` }}
									aria-current={i === section || undefined}
									onClick={() => go(bars.findIndex((one) => one.section === i))}
								>
									{each.name}
								</button>
							);
						})}
					</div>
					<div className={style.controls()}>
						<div className={style.side()}>
							<button
								type="button"
								className={style.tool()}
								aria-pressed={loop}
								aria-label="Repetir esta parte"
								onClick={() => {
									if (on) halt(at);
									setLoop(!loop);
								}}
							>
								<Icon name="loop" />
								Repetir
							</button>
							<button type="button" className={style.tool()} onClick={() => show("voice")}>
								<Icon name="capo" />
								Tono
							</button>
						</div>
						<button
							type="button"
							className={style.go()}
							aria-label={on ? "Parar" : "Tocar"}
							onClick={toggle}
						>
							<Icon name={on ? "pause" : "play"} size={38} />
						</button>
						<div className={style.side()}>
							<button
								type="button"
								className={style.tool()}
								aria-label={`Velocidad: ${bpm} pulsos por minuto`}
								onClick={() => show("speed")}
							>
								<Icon name="metronome" />
								{bpm}
							</button>
							<button
								type="button"
								className={style.tool()}
								onClick={() => show(loop ? "part" : "asking")}
							>
								<Icon name="check" />
								Hecha
							</button>
						</div>
					</div>
				</div>
			</div>

			{open === "capo" && (
				<CapoSheet
					fret={capo}
					onClose={close}
					onReady={() => {
						setPlaced(capo);
						close();
						begin();
					}}
				/>
			)}
			{open === "voice" && (
				<VoiceSheet
					arrangement={arrangement}
					shift={voice}
					onShift={(shift) => choose({ voice: shift || undefined, capo: undefined })}
					onCapo={(fret) => choose({ capo: fret })}
					onClose={close}
				/>
			)}
			{open === "speed" && (
				<SpeedSheet
					bpm={bpm}
					original={sheet.bpm}
					onChange={(to) => choose({ bpm: to })}
					onClose={close}
				/>
			)}
			{open === "version" && (
				<VersionSheet
					version={version}
					song={own ? id : undefined}
					// Each version has its own capo and tempo.
					onChange={(to) => {
						choose({ version: to, capo: undefined, bpm: undefined });
						close();
					}}
					onRemove={() => {
						save({ kind: "song", id, body: null });
						save({ kind: "setting", id: choicesId(id), body: null });
						void navigate({ to: "/canciones" });
					}}
					onClose={close}
				/>
			)}
			{open === "asking" && (
				<Sheet title="¿Cómo ha ido?" onClose={close}>
					<p className="text-lilac">
						Si la has tocado entera sin parar, te llevas la estrella de la versión{" "}
						{VERSIONS[version].toLowerCase()}.
					</p>
					<Button
						onClick={() => {
							ran(false);
							setFrom(0);
							setOpen("star");
						}}
					>
						Entera, sin parar
					</Button>
					<Button
						look="link"
						className="justify-self-center"
						onClick={() => {
							ran(true);
							setOpen("stopped");
						}}
					>
						Me he parado
					</Button>
				</Sheet>
			)}
			{open === "star" && (
				<Sheet
					title={version === 3 ? "Es tuya" : `Versión ${VERSIONS[version].toLowerCase()}, hecha`}
					onClose={close}
				>
					<div className="flex justify-center">
						<Stars lit={version} size={46} label={`${version} de 3 estrellas`} />
					</div>
					<Button onClick={leave}>{onDone ? "Seguir" : "Volver a la estantería"}</Button>
					{!onDone && version < 3 && (
						<Button
							look="link"
							className="justify-self-center"
							onClick={() => {
								choose({
									version: version === 1 ? 2 : 3,
									capo: undefined,
									bpm: undefined,
								});
								close();
							}}
						>
							Probar la {version === 1 ? "intermedia" : "original"}
						</Button>
					)}
				</Sheet>
			)}
			{open === "stopped" && (
				<Sheet title="Pasa siempre al principio" onClose={close}>
					<p className="text-lilac">
						Repite solo la parte que se atasca, más despacio si hace falta.
					</p>
					<Button
						onClick={() => {
							setLoop(true);
							close();
						}}
					>
						Repetir esta parte
					</Button>
					<Button look="link" className="justify-self-center" onClick={leave}>
						{onDone ? "Seguir con la sesión" : "Volver a la estantería"}
					</Button>
				</Sheet>
			)}
			{open === "part" && (
				<Sheet title="¿Ya suena esta parte?" onClose={close}>
					<Button
						onClick={() => {
							ran(false);
							setLoop(false);
							setFrom(0);
							close();
						}}
					>
						Sí, a por la canción entera
					</Button>
					<Button
						look="link"
						className="justify-self-center"
						onClick={() => {
							ran(false);
							leave();
						}}
					>
						Lo dejo por ahora
					</Button>
				</Sheet>
			)}
		</main>
	);
}
