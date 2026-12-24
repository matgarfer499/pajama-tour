# Incidents

Bugs that reached `main`: what broke, and which layer should have caught it.

## 2026-12-24: the app did not hear soft playing

- **What broke:** the tuner ignored any string below a fixed loudness, and the change counter missed
  strums that were soft, slow or played over a chord still ringing. The owner noticed on the first real
  test with the guitar.
- **Should have caught it:** `src/shared/audio/audio.test.ts`. It only tried loud, even, quick strums.
  It now also tries strings 30 and 100 times softer, slow thumbs and uneven strums.
