import { createFileRoute } from "@tanstack/react-router";
import { Tuner } from "@/features/tuner/tuner";
import { Screen } from "@/shared/ui/screen";

export const Route = createFileRoute("/_tabs/afinador")({
	component: () => (
		<Screen title="Afina tu guitarra">
			<Tuner />
		</Screen>
	),
});
