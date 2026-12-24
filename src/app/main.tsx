import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { routeTree } from "@/routeTree.gen";
import { closeDraft } from "@/shared/data/draft";
import { load } from "@/shared/data/store";
import "./styles.css";

const router = createRouter({ routeTree, scrollRestoration: true });

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}

// iOS Safari applies `:active` on touch only where something listens to touches.
document.addEventListener("touchstart", () => {}, { passive: true });

// Before the first paint: without it, the first screen would greet a learner of weeks as a new one.
load();
closeDraft();

const root = document.getElementById("root");
if (!root) throw new Error("#root is missing from index.html");
createRoot(root).render(
	<StrictMode>
		<RouterProvider router={router} />
	</StrictMode>,
);

// Asks the browser not to evict what is kept here. No answer is needed.
void navigator.storage?.persist?.().catch(() => {});

if (import.meta.env.PROD && "serviceWorker" in navigator) {
	window.addEventListener("load", () => {
		// Not registered: the app works, only not without a connection. The next opening tries again.
		navigator.serviceWorker.register("/sw.js").catch(() => {});
	});
}
