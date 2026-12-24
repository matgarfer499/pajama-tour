/**
 * Keeps songs out of a public repo (docs/plan.md, S5 and S6): no tab, score or audio file outside
 * the app's own sounds, and nothing under private/. Staged files by default, every tracked file
 * with --all. A lyric in a text file is beyond it: REVIEW.md covers that.
 */
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const SONG_FILE = /\.(gp[^./]*|musicxml|mxl|mp3|m4a|wav)$/i;
const OWN_SOUNDS = "src/assets/audio/";

export const forbidden = (paths: string[]): string[] =>
	paths.filter(
		(path) =>
			/(^|\/)private\//i.test(path) || (SONG_FILE.test(path) && !path.startsWith(OWN_SOUNDS)),
	);

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
	const args = process.argv.includes("--all")
		? ["ls-files", "-z"]
		: ["diff", "--cached", "--name-only", "--diff-filter=d", "-z"];
	const found = forbidden(execFileSync("git", args, { encoding: "utf8" }).split("\0"));
	if (found.length) {
		process.stderr.write(`Song files do not belong in this repo:\n  ${found.join("\n  ")}\n`);
		process.exit(1);
	}
}
