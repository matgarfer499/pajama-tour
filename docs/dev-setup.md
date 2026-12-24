# Working on it

Node 22 (`.nvmrc`) and pnpm.

```bash
pnpm install
pnpm exec playwright install webkit chromium
pnpm dev                                             # the app, on http://localhost:5173
```

The app works with no server. For sync, put `API_TOKEN=anything` in `.dev.vars` (gitignored) and run
the Worker beside it; Vite passes `/api` on to it:

```bash
pnpm exec wrangler d1 migrations apply pajama-tour --local
pnpm exec wrangler dev
```

## WebKit on Linux without its system libraries

`pnpm e2e` accepts a wrapper that sets the library path before starting WebKit:

```bash
WEBKIT_PATH=/path/to/wrapper PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS=1 pnpm e2e
```

`SHOTS=/some/folder pnpm e2e` also saves a picture of each screen.

## Deploying

A merge to `main` deploys, from `.github/workflows/deploy.yml`, once CI is green. It needs two
repository secrets: `CLOUDFLARE_ACCOUNT_ID`, and `CLOUDFLARE_API_TOKEN` with permission to edit Workers
scripts and D1. The app's own token is the Worker secret `API_TOKEN`, set with
`wrangler secret put API_TOKEN`.
