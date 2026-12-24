/** "Quiero tocarla": titles to come back to. The player arrives with Phase 3 of docs/plan.md. */
import { useRef, useState } from "react";
import { save, useRecords } from "@/shared/data/store";
import { Bedroom, VENUE_BOX } from "@/shared/stage/venues";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Screen } from "@/shared/ui/screen";
import { SLEEVES, Sleeve } from "./sleeve";

/** The contract's limit. */
const LONGEST = 200;

export function Songs() {
	const { songs } = useRecords();
	const [title, setTitle] = useState("");
	const field = useRef<HTMLInputElement>(null);
	return (
		<Screen title="Tus canciones" note="El atril para tocarlas está en camino.">
			{songs.length ? (
				<ul className="mx-auto grid min-h-0 w-full max-w-150 flex-1 auto-rows-min gap-3 overflow-y-auto overscroll-contain px-5 pt-4">
					{songs.map(({ id, body }) => (
						<li key={id} className="flex items-center gap-3.5 rounded-2xl bg-deep p-2.5">
							<Sleeve art={body.art} />
							<b className="min-w-0 flex-1 font-display text-lg break-words">{body.title}</b>
							{/* A song with its chords is worth more than one tap. */}
							{!body.sheet && (
								<Button
									look="icon"
									aria-label={`Quitar ${body.title}`}
									onClick={() => save({ kind: "song", id, body: null })}
								>
									<Icon name="close" />
								</Button>
							)}
						</li>
					))}
				</ul>
			) : (
				<div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-8 text-center">
					<svg
						viewBox={`0 0 ${VENUE_BOX.width} ${VENUE_BOX.height}`}
						className="min-h-0 max-h-60 w-full shrink"
						aria-hidden="true"
					>
						<Bedroom known={[]} lit={false} />
					</svg>
					<h2 className="text-xl">¿Qué canción te ronda?</h2>
					<p className="max-w-80 text-lilac short:hidden">
						Apunta el título cuando suene. Más adelante verás qué acordes te faltan.
					</p>
				</div>
			)}
			<form
				className="mx-auto flex w-full max-w-150 shrink-0 gap-2.5 px-5 py-3.5 short:py-2"
				onSubmit={(event) => {
					event.preventDefault();
					const wanted = title.trim();
					if (!wanted) return field.current?.focus();
					save({
						kind: "song",
						id: crypto.randomUUID(),
						body: {
							title: wanted,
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
					maxLength={LONGEST}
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
		</Screen>
	);
}
