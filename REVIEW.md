# Review guide

What matters when reviewing this repo. Reviewers read this before reporting.

## What counts as a failure here

- **A real song in the repo.** Lyrics, a chord sheet or a tab copied from a site or a real song, in
  any file, screenshot or commit message. No machine check can recognise one: read every new text
  that looks like a song. Invented songs come from `src/music/fixtures.ts`.
- **A song readable without the token.** An endpoint missing from `src/contract/routes.ts`, a public
  link, a share page, or an answer that a cache may keep.
- **Song text or the token in a log, a URL or an error message.**
- **The app calling another site.** It opens links; it never fetches, scrapes or proxies one.
- **Lost progress.** Something the learner did that never reaches the server and is not shown as
  waiting, or an old change that overwrites a newer one.
- **The mic open when it should be closed**: after leaving the screen, or while the app plays sound.
- **A claim of accuracy that was only tried with synthetic sound**, written as if it held for a real
  guitar.

## How to report

- Report correctness, security and behaviour regressions; style, naming and formatting belong to
  the linters.
- Cite `file:line` from code you opened for every finding.
- Mark findings that predate this change as **pre-existing**.
- Open with a summary: the number of findings, or the line "No issues found."

## Ignore

- `design/` (the approved prototype, not shipped), `pnpm-lock.yaml`, `src/routeTree.gen.ts`,
  `worker-configuration.d.ts`.
