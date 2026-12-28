/** The song as it was read, on paper: every chord can be changed, and every doubt is asked. */
import { useState } from "react";
import { tv } from "tailwind-variants";
import { shapeOf } from "@/music/chords";
import {
	chordsIn,
	type DraftLine,
	type DraftSection,
	type DraftSegment,
	readChord,
	settleLine,
} from "@/music/parse";
import { useNamer } from "@/shared/data/learner";
import { Button } from "@/shared/ui/button";
import { Choice } from "@/shared/ui/choice";
import { colorOf } from "@/shared/ui/chord";
import { Icon } from "@/shared/ui/icon";
import { Can } from "@/shared/ui/lights";
import { Sheet } from "@/shared/ui/sheet";
import { tap, tapped } from "./tap";

export type Tempo = { bpm?: number | undefined; beats: 3 | 4 | 6; capo: number };

const review = tv({
	slots: {
		paper:
			"mx-4.5 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-lg bg-[#FFF9F0] p-3 text-ink desk:mx-auto desk:w-full desk:max-w-180 desk:p-6",
		pulse: "grid gap-2.5 rounded-xl bg-[#E9E0FF] p-3",
		row: "flex items-center gap-3 text-[15px] leading-snug",
		tapper:
			"flex min-h-13 shrink-0 items-center gap-2 rounded-xl bg-deep px-3 font-bold text-white transition-transform active:scale-[0.97]",
		part: "mt-4 mb-1 text-[17px] text-[#6A48C0]",
		line: "py-0.5 leading-snug",
		segment: "inline-block max-w-full min-w-3 align-bottom break-words whitespace-pre-wrap",
		slot: "block min-h-11",
		chip: "inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-[11px] px-2.5 font-display text-lg leading-none font-[780] text-ink",
		ask: "my-2 grid gap-2.5 rounded-xl bg-[#FFE7AE] p-3 text-[15px]",
	},
	variants: {
		unknown: { true: { chip: "border-2 border-dashed border-[#C2413A] bg-white text-[#A3322C]" } },
	},
});

const COMMON = ["C", "D", "E", "F", "G", "A", "Am", "Bm", "Dm", "Em"];

function ChangeChord({
	segment,
	others,
	onChange,
	onClose,
}: {
	segment: DraftSegment;
	others: string[];
	onChange: (segment: DraftSegment) => void;
	onClose: () => void;
}) {
	const name = useNamer();
	const { chip } = review();
	const [text, setText] = useState("");
	const [wrong, setWrong] = useState(false);
	const { unknown: _, ...known } = segment;
	const set = (chord: string) => onChange({ ...known, chord });
	return (
		<Sheet
			title={
				segment.chord ? `Cambiar ${name(segment.chord)}` : `¿Qué acorde es «${segment.unknown}»?`
			}
			onClose={onClose}
		>
			<div className="flex flex-wrap gap-2">
				{[...new Set([...others, ...COMMON])].map((chord) => (
					<button
						key={chord}
						type="button"
						className={chip()}
						style={{ background: colorOf(chord) }}
						aria-pressed={chord === segment.chord}
						onClick={() => set(chord)}
					>
						{name(chord)}
					</button>
				))}
			</div>
			<form
				className="flex gap-2.5"
				onSubmit={(event) => {
					event.preventDefault();
					const chord = readChord(text.trim());
					if (chord && shapeOf(chord)) set(chord);
					else setWrong(true);
				}}
			>
				<input
					value={text}
					onChange={(event) => {
						setText(event.target.value);
						setWrong(false);
					}}
					maxLength={20}
					aria-label="Otro acorde"
					aria-invalid={wrong}
					placeholder="Otro: SOL7, F#m…"
					autoCapitalize="none"
					autoCorrect="off"
					autoComplete="off"
					spellCheck={false}
					enterKeyHint="done"
					className="h-13 min-w-0 flex-1 rounded-2xl bg-pit px-4 text-base text-white placeholder:text-dim"
				/>
				<Button type="submit" look="small">
					Poner
				</Button>
			</form>
			{wrong && <p role="alert">No conozco ese acorde. Prueba como «LAm» o «Am».</p>}
			{segment.chord && (
				<Choice
					label="Cuánto dura"
					value={String(segment.bars ?? 1)}
					onChange={(bars) => onChange({ ...segment, bars: Number(bars) })}
					options={["1", "2", "4"].map((value) => ({
						value,
						name: value === "1" ? "1 compás" : `${value} compases`,
					}))}
				/>
			)}
			<Button
				look="link"
				className="justify-self-center"
				onClick={() => {
					const { chord: _chord, bars: _bars, ...words } = known;
					onChange(words);
				}}
			>
				Quitar este acorde
			</Button>
		</Sheet>
	);
}

type Place = { section: number; line: number };

export function Review({
	sections,
	tabs,
	tempo,
	onSections,
	onTempo,
}: {
	sections: DraftSection[];
	/** Lines of tablature that were left out. */
	tabs: number;
	tempo: Tempo;
	onSections: (sections: DraftSection[]) => void;
	onTempo: (tempo: Tempo) => void;
}) {
	const name = useNamer();
	const [taps, setTaps] = useState<number[]>([]);
	const [open, setOpen] = useState<Place & { segment: number }>();
	const {
		paper,
		pulse,
		row,
		tapper,
		part,
		line: lineStyle,
		segment: segmentStyle,
		slot,
		ask,
	} = review();
	const { bpm, beats, capo } = tempo;

	const replace = (at: Place, lines: DraftLine[]) =>
		onSections(
			sections.map((section, s) =>
				s === at.section
					? {
							...section,
							lines: section.lines.flatMap((each, l) => (l === at.line ? lines : [each])),
						}
					: section,
			),
		);
	const opened = open && sections[open.section]?.lines[open.line];
	const changing = open && opened?.segments[open.segment];

	return (
		<div className={paper()}>
			<div className={pulse()}>
				<div className={row()}>
					<button
						type="button"
						className={tapper()}
						onClick={() => {
							const next = tap(taps, performance.now());
							setTaps(next);
							const found = tapped(next);
							if (found) onTempo({ ...tempo, bpm: found });
						}}
					>
						<svg viewBox="-13 -11 26 24" width="30" height="28" aria-hidden="true">
							<Can lit={taps.length % 2 === 1} />
						</svg>
						{bpm ? `${bpm} pulsos` : "Marca el pulso"}
					</button>
					<p>
						{bpm ? "Sigue tocando para afinarlo." : "Pon la canción y toca aquí con cada golpe."}
					</p>
				</div>
				<Choice
					label="Golpes por compás"
					value={String(beats)}
					onChange={(value) => onTempo({ ...tempo, beats: Number(value) as Tempo["beats"] })}
					options={[
						{ value: "3", name: "De 3" },
						{ value: "4", name: "De 4" },
					]}
				/>
				<div className={row({ class: "justify-between" })}>
					<span aria-live="polite">{capo ? `Va con cejilla en el ${capo}` : "Va sin cejilla"}</span>
					<span className="flex gap-2">
						<Button
							look="small"
							aria-label="Cejilla un traste antes"
							disabled={capo === 0}
							onClick={() => onTempo({ ...tempo, capo: capo - 1 })}
						>
							<Icon name="minus" />
						</Button>
						<Button
							look="small"
							aria-label="Cejilla un traste después"
							disabled={capo === 11}
							onClick={() => onTempo({ ...tempo, capo: capo + 1 })}
						>
							<Icon name="plus" />
						</Button>
					</span>
				</div>
			</div>
			{tabs > 0 && (
				<p className="mt-3 text-[15px]">
					He dejado fuera {tabs === 1 ? "una línea" : `${tabs} líneas`} de tablatura.
				</p>
			)}
			{sections.map((section, s) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: a part is its place in the song
				<section key={s}>
					<h2 className={part()}>
						{section.name}
						{section.repeats > 1 && ` ×${section.repeats}`}
					</h2>
					{section.lines.map((line, l) => {
						const { segments, doubt } = line;
						const at = { section: s, line: l };
						if (doubt)
							return (
								// biome-ignore lint/suspicious/noArrayIndexKey: as above
								<div key={l} className={ask()} data-doubt>
									<p>«{doubt.raw}» puede ser letra o acordes. ¿Qué es?</p>
									<div className="grid grid-cols-2 gap-2">
										<Button look="small" onClick={() => replace(at, settleLine(line, "lyrics"))}>
											Es letra
										</Button>
										<Button look="small" onClick={() => replace(at, settleLine(line, "chords"))}>
											Son acordes
										</Button>
									</div>
									{doubt.below && <p>{doubt.below}</p>}
								</div>
							);
						const sung = segments.some(({ chord, unknown }) => chord || unknown);
						return (
							// biome-ignore lint/suspicious/noArrayIndexKey: as above
							<div key={l} className={lineStyle()}>
								{segments.map(({ chord, bars = 1, unknown, text }, i) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: as above
									<span key={i} className={segmentStyle()}>
										{sung && (
											<span className={slot()}>
												{(chord || unknown) && (
													<button
														type="button"
														data-doubt={unknown ? true : undefined}
														className={review({ unknown: Boolean(unknown) }).chip()}
														style={chord ? { background: colorOf(chord) } : undefined}
														aria-label={chord ? `Cambiar ${name(chord)}` : `Aclarar «${unknown}»`}
														onClick={() => setOpen({ ...at, segment: i })}
													>
														{chord ? name(chord) : `${unknown}?`}
														{bars > 1 && <small className="text-sm">×{bars}</small>}
													</button>
												)}
											</span>
										)}
										{text.trim() ? text : "\u00a0"}
									</span>
								))}
							</div>
						);
					})}
				</section>
			))}
			{open && opened && changing && (
				<ChangeChord
					segment={changing}
					others={chordsIn(sections)}
					onClose={() => setOpen(undefined)}
					onChange={(next) => {
						const segments = opened.segments
							.map((each, i) => (i === open.segment ? next : each))
							.filter((each) => each.chord || each.unknown || each.text.trim());
						replace(open, segments.length ? [{ segments }] : []);
						setOpen(undefined);
					}}
				/>
			)}
		</div>
	);
}
