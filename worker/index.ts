/** The API. Static files never reach this code: wrangler.jsonc sends only /api/* here. */
import type { Route } from "../src/contract/routes.ts";
import { authorised } from "./auth.ts";
import { fail, routes } from "./sync.ts";

/** One line per request: route, status and error code. Never a body, a header or a query. */
function log(route: string, status: number, code?: string): void {
	// biome-ignore lint/suspicious/noConsole: the Worker's log
	console.log(JSON.stringify({ route, status, ...(code ? { code } : {}) }));
}

async function answer(request: Request, env: Env): Promise<Response> {
	const route = `${request.method} ${new URL(request.url).pathname}`;
	// Before anything else, also for routes that do not exist.
	if (!(await authorised(request, env.API_TOKEN))) {
		log("-", 401);
		return fail(401, "unauthorised");
	}
	const handler = Object.hasOwn(routes, route) ? routes[route as Route] : undefined;
	if (!handler) {
		log("-", 404);
		return fail(404, "not found");
	}
	try {
		const response = await handler(request, env.DB);
		log(route, response.status);
		return response;
	} catch (error) {
		log(route, 500, error instanceof Error ? error.name : "unknown");
		return fail(500, "internal error");
	}
}

export default { fetch: answer } satisfies ExportedHandler<Env>;
