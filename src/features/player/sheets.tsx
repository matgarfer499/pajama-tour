/** What opens over the player: the capo, the voice, the speed and the version. */
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { tv } from "tailwind-variants";
import { Term } from "@/features/session/term";
import { type Arrangement, isHard, LAST_FRET, type Version } from "@/music/versions";
import { useNamer } from "@/shared/data/learner";
import { Button, button } from "@/shared/ui/button";
import { ChordChip } from "@/shared/ui/chord";
import { Icon } from "@/shared/ui/icon";
import { Sheet } from "@/shared/ui/sheet";
import { list } from "@/shared/words";
import { CapoNeck } from "./capo-neck";
import { PickVersion } from "./versions";

export function CapoSheet({
	fret,
	onReady,
	onClose,
}: {
	fret: number;
	onReady: () => void;
	onClose: () => void;
}) {
	if (!fret)
		return (
			<Sheet title="Quita la cejilla" onClose={onClose}>
				<p className="text-lilac">Así como la vas a tocar ahora, esta canción va sin ella.</p>
				<Button onClick={onReady}>Ya está quitada</Button>
			</Sheet>
		);
	return (
		<Sheet title={`Pon la cejilla en el traste ${fret}`} onClose={onClose}>
			<CapoNeck fret={fret} />
			<p className="text-lilac">
				Justo detrás de la barrita de metal, sin ponerla encima. Los acordes se tocan igual, como si
				la guitarra empezara ahí.
			</p>
			<Button onClick={onReady}>Ya está puesta</Button>
		</Sheet>
	);
}

const voice = tv({
	slots: {
		row: "flex min-h-12 flex-wrap items-center gap-2.5",
		frets:
			"grid grid-cols-8 overflow-hidden rounded-[10px] bg-[#5B3550] font-bold text-[#F6E3D3] max-[390px]:grid-cols-4",
		fret: "min-h-14 border-r-3 border-[#D9C2A8] text-sm first:bg-[#2A1A3E] aria-checked:bg-sun aria-checked:text-ink",
	},
});

const FARTHEST = 6;

export function VoiceSheet({
	arrangement: { capo, chords },
	shift,
	onShift,
	onCapo,
	onClose,
}: {
	arrangement: Arrangement;
	/** Semitones from the recording. */
	shift: number;
	onShift: (shift: number) => void;
	onCapo: (fret: number) => void;
	onClose: () => void;
}) {
	const name = useNamer();
	const { row, frets, fret } = voice();
	const hard = chords.filter(isHard);
	return (
		<Sheet title="Que te quede cómoda para cantar" onClose={onClose}>
			<div className="grid grid-cols-2 gap-2.5">
				<Button look="small" disabled={shift <= -FARTHEST} onClick={() => onShift(shift - 1)}>
					Más grave
				</Button>
				<Button look="small" disabled={shift >= FARTHEST} onClick={() => onShift(shift + 1)}>
					Más aguda
				</Button>
			</div>
			<p aria-live="polite" className="text-lilac">
				{shift
					? `Ahora suena más ${shift > 0 ? "aguda" : "grave"} que la grabación: si las pones juntas, chocan.`
					: "Suena en el tono de la grabación."}
			</p>
			<div className={row()}>
				{capo ? `Cejilla en el ${capo} y tocas` : "Sin cejilla, tocas"}
				{chords.map((chord) => (
					<ChordChip key={chord} chord={chord} />
				))}
			</div>
			{hard.length > 0 && (
				<p className="rounded-xl bg-pit p-3 text-glow">
					<b>{list.format(hard.map(name))}: con el índice tumbado.</b> Cuesta bastante. Prueba otro
					traste.
				</p>
			)}
			<p>
				<Term id="cejilla">Cejilla</Term>: {capo ? `traste ${capo}` : "sin poner"}
			</p>
			<div className={frets()} role="radiogroup" aria-label="Traste de la cejilla">
				{Array.from({ length: LAST_FRET + 1 }, (_, i) => (
					// biome-ignore lint/a11y/useSemanticElements: the neck itself is the control
					<button
						// biome-ignore lint/suspicious/noArrayIndexKey: frets are numbered
						key={i}
						type="button"
						role="radio"
						aria-checked={i === capo}
						aria-label={i ? `Traste ${i}` : "Sin cejilla"}
						className={fret()}
						onClick={() => onCapo(i)}
					>
						{i || "no"}
					</button>
				))}
			</div>
			<Button onClick={onClose}>Listo</Button>
		</Sheet>
	);
}

export const SLOWEST = 30;
export const FASTEST = 200;

export function SpeedSheet({
	bpm,
	original,
	onChange,
	onClose,
}: {
	bpm: number;
	/** Absent when nobody tapped it. */
	original: number | undefined;
	onChange: (bpm: number) => void;
	onClose: () => void;
}) {
	const change = (by: number) => onChange(Math.min(FASTEST, Math.max(SLOWEST, bpm + by)));
	return (
		<Sheet title="Velocidad" onClose={onClose}>
			<div className="flex items-center justify-center gap-6">
				<Button look="small" aria-label="Más lento" onClick={() => change(-4)}>
					<Icon name="minus" />
				</Button>
				<output className="min-w-24 text-center font-display text-5xl font-extrabold tabular-nums">
					{bpm}
				</output>
				<Button look="small" aria-label="Más rápido" onClick={() => change(4)}>
					<Icon name="plus" />
				</Button>
			</div>
			<p className="text-center text-lilac">
				{original
					? `Pulsos por minuto. La original va a ${original}.`
					: "Pulsos por minuto. No sé a qué velocidad va la original: márcala al revisar la canción."}
			</p>
			<Button onClick={onClose}>Listo</Button>
		</Sheet>
	);
}

export function VersionSheet({
	version,
	song,
	onChange,
	onRemove,
	onClose,
}: {
	version: Version;
	/** Its id, when it is the learner's to change. */
	song: string | undefined;
	onChange: (version: Version) => void;
	onRemove: () => void;
	onClose: () => void;
}) {
	const [sure, setSure] = useState(false);
	if (sure)
		return (
			<Sheet title="¿Quitar esta canción?" onClose={onClose}>
				<p className="text-lilac">
					Se borran su letra y sus acordes, aquí y en tus otros dispositivos.
				</p>
				<Button onClick={onClose}>Dejarla</Button>
				<Button look="link" className="justify-self-center" onClick={onRemove}>
					Quitarla
				</Button>
			</Sheet>
		);
	return (
		<Sheet title="¿Cómo la quieres tocar?" onClose={onClose}>
			<PickVersion value={version} onChange={onChange} />
			<p className="text-lilac">Cada versión que toques entera te da su estrella.</p>
			{song && (
				<div className="flex flex-wrap justify-center gap-x-3">
					<Link
						to="/cancion/nueva"
						search={{ de: song, paso: "revisar" }}
						className={button({ look: "link" })}
					>
						Revisar sus acordes
					</Link>
					<Button look="link" onClick={() => setSure(true)}>
						Quitar la canción
					</Button>
				</div>
			)}
		</Sheet>
	);
}
