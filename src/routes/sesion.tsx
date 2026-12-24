import { createFileRoute } from "@tanstack/react-router";
import { Session } from "@/features/session/session";
import { MINUTES, type Minutes, STEP_IDS, type StepId } from "@/progress/session";

type Search = { minutos?: Minutes; dolor?: true; solo?: StepId };

/** Anyone can type an address: what is not known here is left out. */
function validateSearch(search: Record<string, unknown>): Search {
	const minutos = MINUTES.find((each) => each === search.minutos);
	const solo = STEP_IDS.find((each) => each === search.solo);
	return {
		...(minutos ? { minutos } : {}),
		...(search.dolor === true ? { dolor: true } : {}),
		...(solo ? { solo } : {}),
	};
}

export const Route = createFileRoute("/sesion")({ validateSearch, component: Page });

function Page() {
	const { minutos = 15, dolor = false, solo } = Route.useSearch();
	return <Session minutes={minutos} sore={dolor} {...(solo ? { only: solo } : {})} />;
}
