import { createFileRoute } from "@tanstack/react-router";
import { ADD_STEPS, AddSong, type AddStep } from "@/features/songs/add";

type Search = { de?: string | undefined; paso?: AddStep | undefined };

const validateSearch = (search: Record<string, unknown>): Search => ({
	de: typeof search.de === "string" ? search.de : undefined,
	paso: ADD_STEPS.find((each) => each === search.paso),
});

export const Route = createFileRoute("/cancion/nueva")({ validateSearch, component: Page });

function Page() {
	const { de, paso = "titulo" } = Route.useSearch();
	return <AddSong key={de} from={de} step={paso} />;
}
