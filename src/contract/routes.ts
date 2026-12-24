/** Every endpoint there is. The Worker must handle each one, and worker/api.test.ts tries them all without a token. */
export const ROUTES = ["GET /api/sync", "POST /api/sync"] as const;
export type Route = (typeof ROUTES)[number];
