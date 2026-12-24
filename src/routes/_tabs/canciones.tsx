import { createFileRoute } from "@tanstack/react-router";
import { Coming } from "@/shared/ui/coming";
import { Icon } from "@/shared/ui/icon";
import { Screen } from "@/shared/ui/screen";

export const Route = createFileRoute("/_tabs/canciones")({
	component: () => (
		<Screen title="Tus canciones">
			<Coming
				drawing={<Icon name="sheet" size={132} className="text-sun" />}
				title="El atril está libre"
			>
				Aquí guardarás las canciones que quieras tocar. Llega en una próxima versión.
			</Coming>
		</Screen>
	),
});
