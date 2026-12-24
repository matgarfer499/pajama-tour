/**
 * The audio test of Phase 1 (docs/plan.md): it answers, on the owner's iPhone and guitar, what no
 * test here can. The numbers stay on the device until the owner copies them.
 */
import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { LETTER, NOTE, STRINGS, type StringNumber } from "@/features/tuner/tuning";
import { hertz } from "@/music/chords";
import { changeCounter } from "@/shared/audio/changes";
import { type MicInfo, type MicState, useMic } from "@/shared/audio/mic";
import { audio, audioState, click } from "@/shared/audio/output";
import { pluckWatch } from "@/shared/audio/pluck-watch";
import { Button } from "@/shared/ui/button";
import { Choice } from "@/shared/ui/choice";
import { Screen } from "@/shared/ui/screen";
import { useWakeLock } from "@/shared/wake-lock";
import { QUESTIONS, type Question } from "./questions";
import { add, answer, clear, report, useResults } from "./results";
import { wav } from "./wav";

/** Which trial has the mic. One at a time: two would write down each other's sound. */
const Open = createContext<{ now: string | null; set: (trial: string | null) => void }>({
	now: null,
	set: () => {},
});
function useOpen(trial: string): [boolean, (on: boolean) => void] {
	const { now, set } = useContext(Open);
	return [now === trial, (on) => set(on ? trial : null)];
}

function Trial({ title, how, children }: { title: string; how: ReactNode; children: ReactNode }) {
	return (
		<section className="grid gap-3 rounded-3xl bg-deep p-5">
			<h2 className="text-xl">{title}</h2>
			<p className="text-lilac">{how}</p>
			{children}
		</section>
	);
}

const MIC_WORDS: Partial<Record<MicState, string>> = {
	asking: "Pidiendo permiso…",
	denied: "Sin permiso para el micrófono.",
	missing: "No encuentro el micrófono.",
};

/** Notes, once per session of the mic, which of its voice filters are really off. */
const noteFilters = ({ sampleRate, settings }: MicInfo) =>
	answer("filtros", {
		sampleRate,
		eco: settings.echoCancellation ?? "no lo dice",
		ruido: settings.noiseSuppression ?? "no lo dice",
		ganancia: settings.autoGainControl ?? "no lo dice",
	});

/** The mic for one trial, with the tool it needs, made anew each time it is opened. */
function useTool<T>(
	on: boolean,
	make: (rate: number) => T,
	use: (tool: T, block: Float32Array) => void,
) {
	const tool = useRef<T | null>(null);
	useEffect(() => {
		if (!on) tool.current = null;
	}, [on]);
	return useMic(on, (block, info) => {
		if (tool.current === null) {
			tool.current = make(info.sampleRate);
			noteFilters(info);
		}
		use(tool.current, block);
	});
}

function StringsTrial() {
	const [on, setOn] = useOpen("strings");
	const [string, setString] = useState<StringNumber>(6);
	const all = useResults();
	const key = `cuerda-${string}`;
	const seen = (all[key] ?? []) as number[];
	const mic = useTool(on, pluckWatch, (watch, block) => {
		const pluck = watch(block, hertz(NOTE[string]));
		if (!pluck) return;
		add(key, Number.isNaN(pluck.cents) ? "nada" : pluck.cents);
		add(`nivel-${string}`, { cuerda: pluck.peak, sala: pluck.floor });
	});
	return (
		<Trial
			title="Las seis cuerdas"
			how="Afina antes con tu otro afinador, el de confianza. Después toca cada cuerda cinco veces y déjala sonar."
		>
			<Choice
				label="Cuerda"
				value={String(string)}
				onChange={(value) => setString(Number(value) as StringNumber)}
				options={STRINGS.map((s) => ({ value: String(s), name: `${s}ª` }))}
			/>
			<p className="font-display text-2xl font-[780]">
				{string}ª cuerda ({LETTER[string]}): {seen.length} de 5
			</p>
			<p className="min-h-6 text-lilac">{MIC_WORDS[mic] ?? seen.join(" · ")}</p>
			<div className="grid grid-cols-2 gap-2.5">
				<Button
					look="second"
					onClick={() => {
						clear(key);
						clear(`nivel-${string}`);
					}}
				>
					Repetir
				</Button>
				<Button
					onClick={() => {
						audio();
						setOn(!on);
					}}
				>
					{on ? "Parar" : "Escuchar"}
				</Button>
			</div>
		</Trial>
	);
}

const TAKES = {
	changes: {
		name: "20 cambios",
		how: "Alterna A y D hasta hacer 20 cambios justos. Son 21 rasgueos.",
	},
	same: { name: "20 veces A", how: "Rasguea A 20 veces seguidas, sin cambiar." },
};

function ChangesTrial() {
	const [on, setOn] = useOpen("changes");
	const [take, setTake] = useState<keyof typeof TAKES>("changes");
	const [beat, setBeat] = useState<"no" | "yes">("no");
	const [count, setCount] = useState(0);
	const all = useResults();
	const key = `cambios-${take === "changes" ? "20" : "0"}${beat === "yes" ? "-con-pulso" : ""}`;
	const mic = useTool(
		on,
		(rate) => changeCounter(["A", "D"], rate),
		(counter, block) => {
			if (counter.hear(block)) setCount(counter.changes);
		},
	);
	// A click each second while listening, scheduled on the audio clock a little ahead.
	useEffect(() => {
		if (mic !== "listening" || beat === "no") return;
		let next = audio().currentTime + 0.2;
		const timer = setInterval(() => {
			while (next < audio().currentTime + 0.3) {
				click(next);
				next += 1;
			}
		}, 100);
		return () => clearInterval(timer);
	}, [mic, beat]);
	return (
		<Trial title="Contar cambios" how={`${TAKES[take].how} Repítelo cinco veces.`}>
			<Choice
				label="Prueba"
				value={take}
				disabled={on}
				onChange={setTake}
				options={[
					{ value: "changes", name: TAKES.changes.name },
					{ value: "same", name: TAKES.same.name },
				]}
			/>
			<Choice
				label="Pulso"
				value={beat}
				disabled={on}
				onChange={setBeat}
				options={[
					{ value: "no", name: "Sin pulso" },
					{ value: "yes", name: "Con pulso" },
				]}
			/>
			<p className="font-display text-5xl font-[780] tabular-nums" aria-live="polite">
				{count}
			</p>
			<p className="min-h-6 text-lilac">
				{MIC_WORDS[mic] ?? `Hechas: ${(all[key] ?? []).join(" · ") || "ninguna"}`}
			</p>
			<div className="grid grid-cols-2 gap-2.5">
				<Button look="second" onClick={() => clear(key)}>
					Borrar estas
				</Button>
				<Button
					onClick={() => {
						if (on && mic === "listening") add(key, count);
						if (!on) {
							audio();
							setCount(0);
						}
						setOn(!on);
					}}
				>
					{on ? "Ya está" : "Empezar"}
				</Button>
			</div>
		</Trial>
	);
}

function CleanTrial() {
	const [on, setOn] = useOpen("clean");
	const [kind, setKind] = useState<"limpia" | "apagada">("limpia");
	const all = useResults();
	const key = `nota-${kind}`;
	const seen = (all[key] ?? []) as number[];
	const mic = useTool(on, pluckWatch, (watch, block) => {
		// 3rd string, 2nd fret.
		const pluck = watch(block, hertz(57));
		if (pluck) add(key, pluck.soundsMs);
	});
	return (
		<Trial
			title="Limpia o apagada"
			how="Pisa la 3ª cuerda en el traste 2. Tócala diez veces limpia y diez apagada, sin apretar del todo."
		>
			<Choice
				label="Cómo la tocas"
				value={kind}
				onChange={setKind}
				options={[
					{ value: "limpia", name: "Limpia" },
					{ value: "apagada", name: "Apagada" },
				]}
			/>
			<p className="font-display text-2xl font-[780]">{seen.length} de 10</p>
			<p className="min-h-6 text-lilac">
				{MIC_WORDS[mic] ?? seen.map((ms) => `${ms} ms`).join(" · ")}
			</p>
			<div className="grid grid-cols-2 gap-2.5">
				<Button look="second" onClick={() => clear(key)}>
					Repetir
				</Button>
				<Button
					onClick={() => {
						audio();
						setOn(!on);
					}}
				>
					{on ? "Parar" : "Escuchar"}
				</Button>
			</div>
		</Trial>
	);
}

function Ask({ question }: { question: Question }) {
	const { id, title, how, options, play, withMic } = question;
	const [open, setOpen] = useOpen(id);
	const all = useResults();
	const given = (all[id]?.[0] as { respuesta: string } | undefined)?.respuesta ?? "";
	const mic = useMic(open, () => {});
	const sound = useRef(play?.sound);
	const close = useRef(setOpen);
	useEffect(() => {
		if (mic !== "listening") return;
		sound.current?.();
		const timer = setTimeout(() => close.current(false), 3500);
		return () => clearTimeout(timer);
	}, [mic]);
	return (
		<Trial title={title} how={how}>
			{play && (
				<Button
					look="second"
					onClick={() => {
						audio();
						if (withMic) setOpen(true);
						else play.sound();
					}}
				>
					{play.name}
				</Button>
			)}
			{withMic && MIC_WORDS[mic] && <p className="text-lilac">{MIC_WORDS[mic]}</p>}
			<fieldset className="flex flex-wrap gap-2" aria-label={title}>
				{options.map((option) => (
					<Button
						key={option}
						look="small"
						aria-pressed={given === option}
						className="aria-pressed:bg-glow aria-pressed:text-ink"
						onClick={() => answer(id, { respuesta: option, audio: audioState() })}
					>
						{option}
					</Button>
				))}
			</fieldset>
		</Trial>
	);
}

const WAIT_S = 300;

function ScreenTrial() {
	const [left, setLeft] = useState<number | null>(null);
	const running = left !== null && left > 0;
	useWakeLock(running);
	useEffect(() => {
		if (!running) return;
		const end = Date.now() + WAIT_S * 1000;
		const timer = setInterval(() => {
			const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
			setLeft(seconds);
			if (seconds === 0) answer("pantalla", "encendida 5 min");
		}, 500);
		const hidden = () => {
			if (document.visibilityState === "visible") return;
			answer(
				"pantalla",
				`se apagó a los ${Math.round((Date.now() - (end - WAIT_S * 1000)) / 1000)} s`,
			);
			setLeft(null);
		};
		document.addEventListener("visibilitychange", hidden);
		return () => {
			clearInterval(timer);
			document.removeEventListener("visibilitychange", hidden);
		};
	}, [running]);
	const all = useResults();
	return (
		<Trial
			title="La pantalla sigue encendida"
			how="Empieza y deja el móvil cinco minutos sin tocarlo."
		>
			<p className="font-display text-2xl font-[780] tabular-nums">
				{running
					? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`
					: String(all.pantalla?.[0] ?? "Sin hacer")}
			</p>
			<Button onClick={() => setLeft(running ? null : WAIT_S)}>
				{running ? "Parar" : "Empezar"}
			</Button>
		</Trial>
	);
}

const SAMPLE_S = 10;

function SampleTrial() {
	const [on, setOn] = useOpen("sample");
	const [file, setFile] = useState<File | null>(null);
	const blocks = useRef<Float32Array[]>([]);
	const mic = useMic(on, (block, { sampleRate }) => {
		blocks.current.push(block);
		if (blocks.current.length * block.length < SAMPLE_S * sampleRate) return;
		setFile(new File([wav(blocks.current, sampleRate)], "muestra.wav", { type: "audio/wav" }));
		blocks.current = [];
		setOn(false);
	});
	const share = async () => {
		if (!file) return;
		if (navigator.canShare?.({ files: [file] })) {
			// Closing the share sheet is not a failure.
			await navigator.share({ files: [file] }).catch(() => {});
			return;
		}
		const link = document.createElement("a");
		link.href = URL.createObjectURL(file);
		link.download = file.name;
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
	};
	return (
		<Trial
			title="Una muestra"
			how="Graba diez segundos cambiando de A a D. Sirve para mejorar el oído de la app si falla. No sale del móvil si no la compartes."
		>
			<p className="min-h-6 text-lilac">
				{MIC_WORDS[mic] ?? (mic === "listening" ? "Grabando…" : file ? "Muestra lista." : "")}
			</p>
			<div className="grid grid-cols-2 gap-2.5">
				<Button
					look="second"
					disabled={on}
					onClick={() => {
						audio();
						blocks.current = [];
						setFile(null);
						setOn(true);
					}}
				>
					Grabar
				</Button>
				<Button disabled={!file} onClick={() => void share()}>
					Compartir
				</Button>
			</div>
		</Trial>
	);
}

export function Lab() {
	const all = useResults();
	const [now, set] = useState<string | null>(null);
	const open = useMemo(() => ({ now, set }), [now]);
	const [copied, setCopied] = useState<"yes" | "no" | null>(null);
	const text = report(all);
	return (
		<div className="flex h-dvh flex-col">
			<Screen
				title="Prueba de audio"
				note="Con la guitarra, en una habitación tranquila."
				back
				scroll
			>
				<div className="mx-auto grid w-full max-w-130 gap-4 px-4 pt-5 pb-8">
					<Open value={open}>
						<StringsTrial />
						<ChangesTrial />
						<CleanTrial />
						{QUESTIONS.map((question) => (
							<Ask key={question.id} question={question} />
						))}
						<ScreenTrial />
						<SampleTrial />
					</Open>
					<Trial title="Los resultados" how="Cópialos y pégalos en el chat.">
						<Button
							onClick={() => {
								navigator.clipboard.writeText(text).then(
									() => setCopied("yes"),
									() => setCopied("no"),
								);
							}}
						>
							Copiar resultados
						</Button>
						<p role="status" className="text-lilac">
							{copied === "yes"
								? "Copiados."
								: copied === "no"
									? "No he podido copiarlos. Selecciona el texto de abajo."
									: ""}
						</p>
						<pre className="overflow-x-auto rounded-2xl bg-pit p-4 text-[13px] whitespace-pre-wrap select-text wrap-anywhere">
							{text}
						</pre>
					</Trial>
				</div>
			</Screen>
		</div>
	);
}
