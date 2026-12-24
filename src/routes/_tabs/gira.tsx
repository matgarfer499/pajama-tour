import { createFileRoute } from "@tanstack/react-router";
import { Coming } from "@/shared/ui/coming";
import { Icon } from "@/shared/ui/icon";
import { Screen } from "@/shared/ui/screen";

export const Route = createFileRoute("/_tabs/gira")({
	component: () => (
		<Screen title="Tu gira">
			<Coming
				drawing={<Icon name="case" size={132} className="text-sun" />}
				title="La funda aún está vacía"
			>
				Aquí verás la gira, del cuarto al estadio. Empieza con tus primeros acordes, en una próxima
				versión.
			</Coming>
		</Screen>
	),
});
