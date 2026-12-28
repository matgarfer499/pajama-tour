import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { StepProps } from "@/features/session/step";
import { lowFridge } from "@/music/fixtures";
import { chordsIn } from "@/music/parse";
import { arrange, type Sheet } from "@/music/versions";
import { useLearner } from "@/shared/data/learner";
import { useRecords } from "@/shared/data/store";
import { button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { Screen } from "@/shared/ui/screen";
import { choicesId, keepChoices, readChoices } from "./choices";
import { Player } from "./player";

/** The song the app brings, for whoever has none. It is not a record: nobody added it. */
export const OURS = { id: "nevera", body: { ...lowFridge, sheet: lowFridge.sheet as Sheet } };

export function SongPage({ id }: { id: string }) {
	const { songs } = useRecords();
	const found = songs.find((song) => song.id === id) ?? (id === OURS.id ? OURS : undefined);
	const sheet = found?.body.sheet;
	if (!found || !sheet || !chordsIn(sheet.sections).length)
		return (
			<Screen title="Esta canción no está aquí" back>
				<div className="grid gap-4 px-5 pt-4">
					<p className="text-lilac">
						Puede que la quitaras, o que aún no haya llegado del otro dispositivo.
					</p>
					<Link to="/canciones" className={button()}>
						Ver mis canciones
					</Link>
				</div>
			</Screen>
		);
	return (
		<div className="flex h-dvh flex-col pt-[max(env(safe-area-inset-top),12px)] short:pt-1.5">
			<Player
				key={id}
				id={id}
				title={found.body.title}
				sheet={sheet}
				own={found !== OURS}
				back={
					<Link
						to="/canciones"
						className={button({ look: "icon" })}
						aria-label="Volver a la estantería"
					>
						<Icon name="back" />
					</Link>
				}
			/>
		</div>
	);
}

/** In a session: the song played least among those whose chords, as it was last played, are known. */
export function SongStep({ onDone }: StepProps) {
	const { songs, settings } = useRecords();
	const { progress } = useLearner();
	const known: readonly string[] = progress.known;
	const fits = (id: string, sheet: Sheet) => {
		const kept = readChoices(settings[choicesId(id)]);
		return arrange(sheet, kept.version, known, kept).chords.every((chord) => known.includes(chord));
	};
	const [{ id, body }] = useState(() => {
		const ready = songs.flatMap(({ id, body: { sheet, ...body } }) =>
			sheet && chordsIn(sheet.sections).length && fits(id, sheet)
				? [{ id, body: { ...body, sheet } }]
				: [],
		);
		const runs = (song: { id: string }) => progress.songs[song.id]?.runs ?? 0;
		return ready.sort((a, b) => runs(a) - runs(b))[0] ?? OURS;
	});
	const [lost] = useState(() => !fits(id, body.sheet));
	useEffect(() => {
		// Only the app's own song gets here so: back to the two chords it was written with.
		if (lost) keepChoices(id, { version: 1 });
	}, [lost, id]);
	return <Player id={id} title={body.title} sheet={body.sheet} own={false} onDone={onDone} />;
}
