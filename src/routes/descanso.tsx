import { createFileRoute } from "@tanstack/react-router";
import { End } from "@/features/session/end";
import { useLearner } from "@/shared/data/learner";

export const Route = createFileRoute("/descanso")({ component: Page });

/** The day ended before it began: something hurt. */
function Page() {
	return <End before={useLearner().progress} pain />;
}
