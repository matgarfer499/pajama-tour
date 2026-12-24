import { createFileRoute, Outlet } from "@tanstack/react-router";
import { TabBar } from "@/shared/ui/tab-bar";

export const Route = createFileRoute("/_tabs")({
	component: () => (
		<div className="flex h-dvh flex-col overflow-hidden desk:flex-row">
			<Outlet />
			<TabBar />
		</div>
	),
});
