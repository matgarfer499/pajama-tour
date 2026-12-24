import { createFileRoute } from "@tanstack/react-router";
import { Session } from "@/features/session/session";
import { MINUTES, type Minutes, STEP_IDS, type StepId } from "@/progress/session";

type Search = {
	minutos?: Minutes | undefined;
	dolor?: true | undefined;
	solo?: StepId | undefined;
};

/** Anyone can type an address. The router keeps what is left out, so what is unknown is overwritten. */
const validateSearch = (search: Record<string, unknown>): Search => ({
	minutos: MINUTES.find((each) => each === search.minutos),
	dolor: search.dolor === true || undefined,
	solo: STEP_IDS.find((each) => each === search.solo),
});

export const Route = createFileRoute("/sesion")({ validateSearch, component: Page });

function Page() {
	const { minutos = 15, dolor = false, solo } = Route.useSearch();
	return <Session minutes={minutos} sore={dolor} {...(solo ? { only: solo } : {})} />;
}
