import { createFileRoute } from "@tanstack/react-router";
import { SongPage } from "@/features/player/song";

export const Route = createFileRoute("/cancion/$id")({ component: Page });

function Page() {
	return <SongPage id={Route.useParams().id} />;
}
