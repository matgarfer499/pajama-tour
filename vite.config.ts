import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

/** Emits sw.js with the list of files the build wrote, so the app opens without a connection. */
function serviceWorker(): Plugin {
	return {
		name: "pajama-service-worker",
		apply: "build",
		generateBundle(_options, bundle) {
			const files = [
				"/",
				...[...Object.keys(bundle), ...readdirSync("public")].map((f) => `/${f}`),
			];
			const list = JSON.stringify(files.sort());
			// public/ files keep their name when they change, so their content counts too.
			const hash = createHash("sha256").update(list);
			for (const f of readdirSync("public").sort()) hash.update(readFileSync(`public/${f}`));
			// The page itself and its content policy.
			for (const f of ["index.html", "vite.config.ts"]) hash.update(readFileSync(f));
			const source = readFileSync("src/app/sw.js", "utf8")
				.replace("__FILES__", list)
				.replace("__VERSION__", hash.digest("hex").slice(0, 12));
			this.emitFile({ type: "asset", fileName: "sw.js", source });
		},
	};
}

/**
 * The page may talk to its own server and nobody else (docs/plan.md, S7). In a meta tag because the
 * HTML is a static file that never passes through the Worker. Not in `vite dev`, which needs more.
 */
function contentPolicy(): Plugin {
	const policy = [
		"default-src 'self'",
		"connect-src 'self'",
		"style-src 'self' 'unsafe-inline'",
		"img-src 'self' data:",
		"object-src 'none'",
		"base-uri 'none'",
		"form-action 'none'",
	].join("; ");
	return {
		name: "pajama-content-policy",
		apply: "build",
		transformIndexHtml: () => [
			{
				tag: "meta",
				attrs: { "http-equiv": "Content-Security-Policy", content: policy },
				injectTo: "head-prepend",
			},
		],
	};
}

export default defineConfig({
	plugins: [
		// Must come before react(), or route generation fails silently.
		tanstackRouter({ target: "react", autoCodeSplitting: true }),
		react(),
		tailwindcss(),
		serviceWorker(),
		contentPolicy(),
	],
	resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
	server: { proxy: { "/api": "http://localhost:8787" } },
	test: { include: ["{src,worker,scripts}/**/*.test.ts?(x)"] },
});
