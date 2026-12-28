import { createFileRoute } from "@tanstack/react-router";
import { Songs } from "@/features/songs/songs";

type Search = { ver?: "quiero" | undefined };

const validateSearch = (search: Record<string, unknown>): Search => ({
	ver: search.ver === "quiero" ? "quiero" : undefined,
});

export const Route = createFileRoute("/_tabs/canciones")({ validateSearch, component: Page });

function Page() {
	return <Songs wanted={Route.useSearch().ver === "quiero"} />;
}
