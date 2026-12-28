# Pajama Tour

Phone-first PWA that teaches one adult beginner to play and sing their own songs on a nylon-string
guitar. UI text is Spanish; code, commits and docs are English. `docs/brief.md` holds the decisions,
`docs/plan.md` the build in phases. This repo is public.

## Checks

In this order:

```bash
pnpm check       # Biome, and no song, score or audio file is tracked
pnpm typecheck   # the app and the Worker
pnpm test        # units, and the API in workerd
pnpm e2e         # WebKit, and Chromium with a synthetic guitar as its microphone
```

`docs/dev-setup.md` says how to run WebKit where its system libraries are missing.

## Sensitive paths

Stop and explain before merging a change to any of these:

- `worker/auth.ts`, `worker/index.ts`, `src/shared/data/sync.ts` (the token)
- `src/contract/`, `migrations/` (the shape of stored data)
- `scripts/check-song-files.ts`, `lefthook.yml` (what keeps real songs out)
- `.github/`, `wrangler.jsonc`, the `Content-Security-Policy` in `vite.config.ts`

## Invariants

- **No real song in the repo**, in any form: not as an example, fixture, seed, screenshot or commit
  message. Use `src/music/fixtures.ts`. Real exports and mic samples stay in `private/` (gitignored).
- **Songs only with the token.** Every endpoint is listed in `src/contract/routes.ts`, and
  `worker/api.test.ts` tries each one without it.
- **The app opens links only.** It never fetches, scrapes or proxies a chord site.
- **Local first.** The device's copy is what the screens read; `src/shared/data/sync.ts` sends it later.
  A change the server refuses stays on the device and is shown in Ajustes.
- **Never a chord out of turn.** A session asks only for chords known or taught earlier in it, and presses
  strings for 15 minutes at most (`src/progress/progress.test.ts`).
- **One `AudioContext`**, in `src/shared/audio/output.ts`. The mic closes when its screen goes, and
  while the app plays a reference sound.

## Layout

- `src/routes/`: TanStack Router file routes, kept thin.
- `src/features/<name>/`: a feature's components, logic and tests.
- `src/shared/`: what two or more features use. `src/music/`: notes and chords. `@/` is `src/`.
- `src/progress/`: pure logic: the session of the day, and what follows from the events (days, records,
  known chords, levels). Nothing derived is stored.
- `src/content/`: the words of the lessons. A claim needs its source in `docs/sources.md`.
- `src/music/parse.ts` reads a pasted song and `versions.ts` works out its three versions, which are
  never stored.
- `worker/`: the API, one Worker that also serves the app.
- `src/contract/`, `src/music/`, `src/progress/` and `src/shared/audio/` use relative imports with `.ts`, so Node and
  the Worker can run them.
- Styles: `tailwind-variants` in object form, one `tv` per component.

## Design

"La maqueta": the approved prototype is in `design/`. Match its screens. Stage lights are controls
(they show a state, never decorate) and icons come from the guitar's own parts.
