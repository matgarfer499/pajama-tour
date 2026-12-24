import { defineConfig } from "@playwright/test";
import { changes, guitar, minute, slackE, tunedE } from "./e2e/guitar.ts";

const port = Number(process.env.E2E_PORT) || 4183;
export const TOKEN = "e2e-token";
const state = ".wrangler/e2e";

/** Chromium takes a WAV file as its microphone: a synthetic guitar, made for each run. */
const ear = (name: string, sound: () => Float32Array) => ({
	name: `ear-${name}`,
	testMatch: /ear\.spec\.ts/,
	grep: new RegExp(`@${name}\\b`),
	use: {
		browserName: "chromium" as const,
		permissions: ["microphone"],
		launchOptions: {
			args: [
				"--use-fake-device-for-media-stream",
				"--use-fake-ui-for-media-stream",
				`--use-file-for-fake-audio-capture=${guitar(name, sound)}%noloop`,
				"--autoplay-policy=no-user-gesture-required",
			],
		},
	},
});

export default defineConfig({
	testDir: "e2e",
	forbidOnly: Boolean(process.env.CI),
	fullyParallel: true,
	workers: process.env.CI ? 2 : 4,
	retries: process.env.CI ? 1 : 0,
	use: {
		baseURL: `http://localhost:${port}`,
		viewport: { width: 393, height: 852 },
		isMobile: true,
		hasTouch: true,
		locale: "es-ES",
		timezoneId: "Europe/Madrid",
	},
	projects: [
		{
			name: "webkit",
			testIgnore: /ear\.spec\.ts/,
			use: {
				browserName: "webkit",
				// Optional wrapper for machines where WebKit's system libraries are not installed.
				launchOptions: process.env.WEBKIT_PATH ? { executablePath: process.env.WEBKIT_PATH } : {},
			},
		},
		ear("slack", slackE),
		ear("tuned", tunedE),
		ear("changes", changes),
		ear("minute", minute),
	],
	// The real Worker over a local D1, started empty: the app and the API as deployed.
	webServer: {
		command: [
			"pnpm build",
			`rm -rf ${state}`,
			`wrangler d1 migrations apply pajama-tour --local --persist-to ${state}`,
			`wrangler dev --local --port ${port} --inspector-port ${port + 1000} --persist-to ${state} --var API_TOKEN:${TOKEN} --show-interactive-dev-session=false`,
		].join(" && "),
		port,
		// Never reuse: a server left running would serve an old build and pass.
		reuseExistingServer: false,
		timeout: 120_000,
	},
});
