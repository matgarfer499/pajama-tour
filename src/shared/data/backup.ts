/** One file with everything the learner has. It holds their songs and never the access token. */
import { Entry } from "@/contract/records";
import { allRecords, bring } from "./store";

const APP = "pajama-tour";

export const backupText = (): string =>
	JSON.stringify({
		app: APP,
		version: 1,
		records: allRecords().flatMap(({ state: _, ...entry }) => (entry.body ? [entry] : [])),
	});

export type Plan = {
	/** Not here, or taken off the shelf here. */
	added: Entry[];
	/** Older here than in the file. */
	updated: Entry[];
	/** Records the app cannot read. */
	unread: number;
};

/** What a file would bring. Nothing is changed yet, and nothing here is ever deleted. */
export function planImport(text: string): Plan | null {
	let file: unknown;
	try {
		file = JSON.parse(text);
	} catch {
		return null;
	}
	const { app, records } = (file ?? {}) as { app?: unknown; records?: unknown };
	if (app !== APP || !Array.isArray(records)) return null;

	const here = new Map(allRecords().map((entry) => [`${entry.kind}/${entry.id}`, entry]));
	const plan: Plan = { added: [], updated: [], unread: 0 };
	for (const each of records) {
		const read = Entry.safeParse(each);
		if (!read.success) {
			plan.unread++;
			continue;
		}
		const entry = read.data;
		if (!entry.body) continue;
		const mine = here.get(`${entry.kind}/${entry.id}`);
		if (!mine) plan.added.push(entry);
		else if (entry.kind === "event") continue;
		// Opening a copy is how a song taken off by mistake comes back.
		else if (!mine.body) plan.added.push(entry);
		else if (Date.parse(entry.at) > Date.parse(mine.at)) plan.updated.push(entry);
	}
	return plan;
}

export const runImport = ({ added, updated }: Plan) => bring([...added, ...updated]);
