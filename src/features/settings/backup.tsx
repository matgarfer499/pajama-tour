import { useRef, useState } from "react";
import { backupText, type Plan, planImport, runImport } from "@/shared/data/backup";
import { handOver } from "@/shared/hand-over";
import { localDay } from "@/shared/local-day";
import { Button } from "@/shared/ui/button";
import { Sheet } from "@/shared/ui/sheet";
import { plural } from "@/shared/words";

const songsIn = (entries: Plan["added"]) => entries.filter(({ kind }) => kind === "song").length;

/** "3 canciones y 12 datos" */
function count(entries: Plan["added"]): string {
	const songs = songsIn(entries);
	const rest = entries.length - songs;
	return [
		songs ? plural(songs, "canción", "canciones") : "",
		rest ? plural(rest, "dato de tu progreso", "datos de tu progreso") : "",
	]
		.filter(Boolean)
		.join(" y ");
}

export function Backup() {
	const file = useRef<HTMLInputElement>(null);
	const [plan, setPlan] = useState<Plan>();
	const [said, setSaid] = useState("");
	const nothing = plan && !plan.added.length && !plan.updated.length;
	return (
		<div className="grid gap-3">
			<h2 className="text-xl">Copia de seguridad</h2>
			<p className="text-lilac">
				Un archivo con tus canciones y tu progreso. Tu clave no va dentro.
			</p>
			<Button
				look="second"
				onClick={() =>
					void handOver(
						new File([backupText()], `pajama-tour-${localDay()}.json`, {
							type: "application/json",
						}),
					)
				}
			>
				Guardar una copia
			</Button>
			<Button look="second" onClick={() => file.current?.click()}>
				Recuperar una copia
			</Button>
			<input
				ref={file}
				type="file"
				accept="application/json,.json"
				hidden
				aria-label="Archivo de la copia"
				onChange={async (event) => {
					const { files } = event.target;
					const text = await files?.[0]?.text().catch(() => "");
					// The same file can be chosen again.
					if (file.current) file.current.value = "";
					if (text === undefined) return;
					const found = planImport(text);
					setSaid(found ? "" : "Este archivo no es una copia de Pajama Tour.");
					setPlan(found ?? undefined);
				}}
			/>
			<p role="alert">{said}</p>
			{plan && (
				<Sheet
					title={nothing ? "Ya lo tienes todo" : "Esto trae la copia"}
					onClose={() => setPlan(undefined)}
				>
					{plan.added.length > 0 && <p>Añade {count(plan.added)}.</p>}
					{plan.updated.length > 0 && <p>Pone al día {count(plan.updated)}.</p>}
					{plan.unread > 0 && (
						<p>No entiendo {plural(plan.unread, "dato", "datos")} del archivo: se queda fuera.</p>
					)}
					<p className="text-lilac">No borra nada de lo que hay aquí.</p>
					{nothing ? (
						<Button onClick={() => setPlan(undefined)}>Entendido</Button>
					) : (
						<Button
							onClick={() => {
								runImport(plan);
								setPlan(undefined);
								setSaid("Copia recuperada.");
							}}
						>
							Recuperar
						</Button>
					)}
				</Sheet>
			)}
		</div>
	);
}
