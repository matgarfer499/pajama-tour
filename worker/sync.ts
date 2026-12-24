import {
	Batch,
	Entry,
	MAX_BATCH_BYTES,
	MAX_SONG_BYTES,
	type PushAnswer,
	type Refusal,
} from "../src/contract/records.ts";
import type { Route } from "../src/contract/routes.ts";

const headers = { "cache-control": "no-store", "x-content-type-options": "nosniff" };
export const json = (body: unknown, status = 200) => Response.json(body, { status, headers });
export const fail = (status: number, error: string) => json({ error }, status);

const PAGE = 50;

/** `GET /api/sync?since=<rev>`: what changed after `rev`, oldest first, in pages. */
async function pull(request: Request, db: D1Database): Promise<Response> {
	const since = Number(new URL(request.url).searchParams.get("since") ?? "0");
	if (!Number.isSafeInteger(since) || since < 0) return fail(400, "bad since");
	const { results } = await db
		.prepare("SELECT kind, id, at, rev, body FROM records WHERE rev > ? ORDER BY rev LIMIT ?")
		.bind(since, PAGE + 1)
		.all<{ kind: string; id: string; at: string; rev: number; body: string | null }>();
	const page = results.slice(0, PAGE);
	// `body` is stored as JSON: pasted in as it is, without paying to read and write it again.
	const records = page.map(
		({ body, ...row }) => `${JSON.stringify(row).slice(0, -1)},"body":${body ?? "null"}}`,
	);
	return new Response(`{"records":[${records.join(",")}],"more":${results.length > PAGE}}`, {
		headers: { ...headers, "content-type": "application/json" },
	});
}

/** Reads at most `max` bytes: a body without a length must not fill the memory. */
async function text(request: Request, max: number): Promise<string | null> {
	if (Number(request.headers.get("content-length")) > max) return null;
	const chunks: Uint8Array[] = [];
	let size = 0;
	for await (const chunk of request.body ?? []) {
		size += chunk.byteLength;
		if (size > max) return null;
		chunks.push(chunk);
	}
	return new TextDecoder().decode(await new Blob(chunks).arrayBuffer());
}

/**
 * `POST /api/sync`: stores a batch. Per record the later `at` wins, and an event is written once,
 * so sending the same batch again changes nothing. A record out of contract is named in the answer
 * by its place and field, never by its content.
 */
async function push(request: Request, db: D1Database): Promise<Response> {
	const sent = await text(request, MAX_BATCH_BYTES);
	if (sent === null) return fail(413, "too large");
	let input: unknown;
	try {
		input = JSON.parse(sent);
	} catch {
		return fail(400, "not JSON");
	}
	const batch = Batch.safeParse(input);
	if (!batch.success) return fail(400, "does not match the contract");

	const refused: Refusal[] = [];
	const rows: { kind: string; id: string; at: string; body: string | null }[] = [];
	batch.data.records.forEach((record, index) => {
		const entry = Entry.safeParse(record);
		if (!entry.success) {
			refused.push({ index, field: entry.error.issues[0]?.path.join(".") ?? "" });
			return;
		}
		const { kind, id, body } = entry.data;
		const stored = body === null ? null : JSON.stringify(body);
		if (stored && new TextEncoder().encode(stored).length > MAX_SONG_BYTES) {
			refused.push({ index, field: "body" });
			return;
		}
		// Never later than now: a clock ahead would own the record until real time caught up.
		const at = new Date(Math.min(Date.parse(entry.data.at), Date.now())).toISOString();
		rows.push({ kind, id, at, body: stored });
	});

	if (rows.length) {
		await db
			.prepare(
				`INSERT INTO records (kind, id, at, rev, body)
				SELECT value ->> 'kind', value ->> 'id', value ->> 'at',
					(SELECT COALESCE(MAX(rev), 0) FROM records) + key + 1, value ->> 'body'
				FROM json_each(?) WHERE true
				ON CONFLICT (kind, id) DO UPDATE SET at = excluded.at, rev = excluded.rev, body = excluded.body
				WHERE excluded.at > records.at AND records.kind <> 'event'`,
			)
			.bind(JSON.stringify(rows))
			.run();
	}
	return json({ refused } satisfies PushAnswer);
}

type Handler = (request: Request, db: D1Database) => Promise<Response>;

export const routes: Record<Route, Handler> = {
	"GET /api/sync": pull,
	"POST /api/sync": push,
};
