import { createFileRoute } from "@tanstack/react-router";
import { Tuner } from "@/features/tuner/tuner";
import { Screen } from "@/shared/ui/screen";

export const Route = createFileRoute("/_tabs/afinador")({ component: Page });

function Page() {
	const navigate = Route.useNavigate();
	return (
		<Screen title="Afina tu guitarra">
			<Tuner onDone={() => void navigate({ to: "/" })} />
		</Screen>
	);
}
