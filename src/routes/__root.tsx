import { createRootRoute, Outlet } from "@tanstack/react-router";
import { useSync } from "@/shared/data/sync";

export const Route = createRootRoute({ component: Root });

function Root() {
	useSync();
	return <Outlet />;
}
