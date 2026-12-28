import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { NAMES, setSetting, useNames } from "@/shared/data/learner";
import { type Summary, useSummary } from "@/shared/data/store";
import { type SyncState, sync, token, useSyncState } from "@/shared/data/sync";
import { Button, button } from "@/shared/ui/button";
import { Choice } from "@/shared/ui/choice";
import { Screen } from "@/shared/ui/screen";
import { plural } from "@/shared/words";
import { Backup } from "./backup";

const STATUS: Record<SyncState, string> = {
	idle: "Todavía no he sincronizado.",
	"no-token": "Pega tu clave para guardar tu progreso y verlo también en el PC.",
	syncing: "Sincronizando…",
	done: "Todo está guardado y al día.",
	offline: "No hay conexión. Lo tuyo está guardado aquí y se enviará al volver.",
	refused: "La clave no es correcta. Lo tuyo sigue guardado aquí.",
	broken: "El servidor no responde bien. Lo tuyo sigue guardado aquí.",
};

function details({ waiting, refused, full }: Summary): string[] {
	return [
		waiting ? `${plural(waiting, "cambio", "cambios")} por enviar.` : "",
		refused ? `El servidor no acepta ${plural(refused, "cambio", "cambios")}. Se queda aquí.` : "",
		full ? "Este dispositivo no tiene más sitio: lo nuevo solo se guarda en el servidor." : "",
	].filter(Boolean);
}

export function Settings() {
	const [text, setText] = useState(token.get);
	const status = useSyncState();
	const summary = useSummary();
	const names = useNames();
	return (
		<div className="flex h-dvh flex-col">
			<Screen title="Ajustes" back scroll>
				<div className="mx-auto grid w-full max-w-130 gap-7 px-5 pt-6 pb-10">
					<form
						className="grid gap-3"
						onSubmit={(event) => {
							event.preventDefault();
							token.set(text);
							void sync();
						}}
					>
						<label htmlFor="token" className="font-display text-xl font-[780]">
							Tu clave
						</label>
						<input
							id="token"
							type="password"
							value={text}
							onChange={(event) => setText(event.target.value)}
							autoComplete="current-password"
							autoCapitalize="none"
							autoCorrect="off"
							spellCheck={false}
							enterKeyHint="done"
							className="h-14 w-full rounded-2xl bg-pit px-4 text-base text-white"
						/>
						<Button type="submit" disabled={!text.trim()}>
							Guardar la clave
						</Button>
						<div role="status" className="text-lilac">
							<p>{STATUS[status]}</p>
							{details(summary).map((line) => (
								<p key={line}>{line}</p>
							))}
						</div>
					</form>
					<div className="grid gap-3">
						<h2 className="text-xl">Nombre de los acordes</h2>
						<Choice
							label="Nombre de los acordes"
							value={names}
							onChange={(value) => setSetting(NAMES, value)}
							options={[
								{ value: "letters", name: "C, D, E" },
								{ value: "syllables", name: "Do, Re, Mi" },
							]}
						/>
					</div>
					<Backup />
					<div className="grid gap-3">
						<h2 className="text-xl">Prueba de audio</h2>
						<p className="text-lilac">
							Comprueba qué oye este móvil. Hace falta una vez, con la guitarra afinada.
						</p>
						<Link to="/laboratorio" className={button({ look: "second" })}>
							Hacer la prueba
						</Link>
					</div>
					<p className="text-[15px] text-dim">
						{plural(summary.total, "dato guardado", "datos guardados")} aquí,{" "}
						{Math.ceil(summary.bytes / 1024)} KB.
					</p>
				</div>
			</Screen>
		</div>
	);
}
