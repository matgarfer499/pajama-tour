# Pajama Tour: product brief

Written 2026-12-24 from an interview with the owner, a five-agent council (guitar teacher, habit and
game design, web audio on iOS, song import, existing apps) and App Store listings. It is the input for the design and plan.
Nothing here was tested on a device. "Judgement" marks opinions; URLs mark sourced claims.

## The owner and the goal

- Adult, absolute beginner: no notation, no note names, no guitar vocabulary. UI text in Spanish.
- **Nylon-string classical guitar, right-handed.** Starts with thumb and fingers, not a pick. The wide neck
  makes barre chords harder, so they come late.
- Success in six months: **playing their own songs, and singing while playing**.
- Taste in music: a bit of everything, picked up from a playlist as they listen. Songs arrive one
  at a time and unplanned.
- Practice time varies a lot from day to day.
- Uses an iPhone (app added to the Home Screen) and a PC.

## Decisions

Decided by the owner:

- PWA, no App Store, no developer account. Personal use, single user.
- Progress and songs sync between iPhone and PC.
- Running cost: strictly 0 €. Deterministic code; no LLM feature in scope.
- Public repo.
- Lessons: our own short text, animated diagrams and sound, plus linked YouTube videos where seeing
  a real hand matters.
- Theme: **a concert tour**. You start in your bedroom and end up filling a stadium; each "boss" is
  a concert.
- No notifications or reminders.

Settled by the owner in Phase 0 (2026-12-24):

| Topic | Decision |
|---|---|
| Name | **Pajama Tour**: home practice plus the concert tour. The name is English; UI text stays Spanish |
| Song input | Paste chords first; Guitar Pro / MusicXML import in a later phase |
| Chord names | C, D, E on screen, with the Spanish name one tap away (C = Do); a setting switches it |
| Who validates an exercise | Mic for single notes; for strummed chords the mic only hints and the learner confirms |
| Build | **Several phases in a row**, not one session per phase. The owner tests on the iPhone less often, so (judgement) whatever only a real device can prove comes first |

## Features

### MUST

1. **"Hoy toca"**: one button. Asks how much time there is today (5 / 15 / 30 min) and builds the
   session: tune, review something weak, one new thing, a song.
2. **Tuner**: guided string by string; says which string, "tighten" or "loosen", and warns before
   going too far (beginners snap strings). Auto mode, fixed-string mode, and a reference tone to
   tune by ear.
3. **Learning path** with an objective pass criterion per level (see Curriculum).
4. **Chord and neck diagrams**: large, animated, readable from a music stand, with sound. Fixed
   colour per chord, always paired with its name.
5. **Metronome and strumming backing**, with count-in and a visual beat.
6. **Chord-change trainer**: one-minute challenge, personal record per chord pair.
7. **Songs in three levels** from pasted chords (see Songs).
8. **Song player**: lyrics with chords, auto-scroll, next-chord preview, free speed, one-tap loop of
   a section, capo and transpose to fit the singer's voice.
9. **"Quiero tocarla" list**: capture a title in seconds when a song comes up in the playlist. Each
   song shows how far away it is ("te faltan 2 acordes: Dm y F") and the path favours the chords
   that unlock most of the list.
10. **Tour progression, achievements and forgiving streak** (see Game).
11. **Glossary on tap**: any term (traste, cejilla, tablatura) opens a drawing and one sentence.
12. **"Me duelen los dedos"**: swaps the session for muted rhythm, ear or theory; it still counts.
13. **Screen stays on** while practising; works offline for lessons, tuner and saved songs.
14. **Export / import a JSON backup.**

### LATER

- Guitar Pro / MusicXML import: the only route to real riffs and solos.
- Play along with the original: official YouTube embed with speed, loop and a manual offset. Check
  the IFrame API and its policies first; never cover the player, extract audio or download.
- Record yourself and compare "then and now". Ear training. Strummed-chord recognition.

### Leave out

Social features and rankings, hearts/lives, gems and shops, long theory up front, staff notation as
a requirement, chord extraction from audio, push notifications, Spotify sync (its policy forbids
syncing with visuals and making games: https://developer.spotify.com/policy.md).

## What popular freemium apps do that is worth adapting

US App Store rating counts, 2026-12-24. Features come from the store listings, not from testing.
Individual user reviews could not be retrieved in this pass.

| App | Ratings | Adapt |
|---|---|---|
| Ultimate Guitar | 487k · 4.7 | Personal tabs you can edit, playlists, font size, offline favourites |
| Simply Guitar | 407k · 4.7 | A real song from the first days, tuner inside the course |
| Fender Tune | 153k · 4.8 | Auto and manual tuning, drawn headstock, tap a string to hear it |
| GuitarTuna | 151k · 4.8 | Songs chosen by skill level; chords sync with your pace |
| Yousician | 140k · 4.6 | Exercises aimed at weak spots, one course from first chord to improvising |
| Simply Tune | 111k · 4.8 | Tuning order and safe adjustment, step by step |
| Songsterr | 51k · 4.7 | Speed control and loop (paid there) |
| Chordify | 34k · 4.7 | Chord grid that follows the song, capo and slow-down (paid there) |
| Justin Guitar | 28k · 4.8 | 10-minute daily routine, one-minute changes, colour per chord, filter songs by chords you know, next-chord preview |

Complaints gathered by the council (store pages, blogs and aggregators; Reddit was not reachable):
tiny chords on a phone, a mic that approves wrong playing or misses right playing, paywalls in the
middle of a session, no feedback at all. JustinGuitar's website already teaches a solid free course,
so this app's own value is "what do I do today", progress, and the owner's songs.

## Curriculum

Re-cut for nylon strings, accompaniment and singing from the council's generic version. Thresholds
and times are judgement; one-minute changes (30, then 60) come from JustinGuitar
(https://justinguitar.com/guitar-lessons/one-minute-changes-exercise-b1-110).

| Level | Content | Pass criterion | Time |
|---|---|---|---|
| 0 | Parts, posture, finger numbers (right hand p-i-m-a), short nails, reading a chord diagram and tab, tuning | Diagram quiz 9/10; tune all six strings; each string rings clean | 3-5 days |
| 1 | Em, easy Am, pulse, thumb or finger down-strum | 4 beats per chord at 60 BPM for 1 min; a first one- or two-chord song | 1-2 weeks |
| 2 | A, D, E | A-D 30 changes/min | 2-4 weeks |
| 3 | C, G, Dm; down-up strum; using a capo | 3 pairs at 30/min; a 2-3 chord song at 70 BPM | 1-2 months |
| 4 | Syncopated patterns; **singing over a steady strum** | A whole song without stopping at 80 BPM, then humming, then singing | 1-2 months |
| 5 | p-i-m-a arpeggios, Fmaj7 and small F, 7ths and sus | Arpeggio at 70 BPM; progression with small F, 4 clean rounds | 2-3 months |
| 6 | Full barre: F, Bm | 8/8 clean | 2-4 months |
| 7 | Melody and scales, free and rest stroke, hammer-on, pull-off, slide; rumba strumming as an optional branch | Scale in eighths at 80 BPM; a simple melody | 3-6 months |
| 8 | Notes on the neck, chords of a key, inversions, muting and percussive hits | Find a note on strings 5-6 in 3 s; reharmonise a song | 6 months |
| 9 | Working songs out by ear, chord-melody arranging, improvising | Transcribe a chorus; improvise 2 min | 1 year or more |

Levels 7-9 were not checked against a syllabus. Check a classical-guitar source for posture and
right hand when writing lessons.

First week, the moments that make people quit: day 1 holding and tuning it; day 2 what a fret is and
that string 1 is the thinnest; day 3 dots in diagrams vs numbers in tabs; day 4 sore fingertips;
day 5 buzzing or muted strings (check string by string, with the cause); day 6 slow changes; day 7
"this isn't music" (give them a recognisable song).

Safety: at first, at most 10-15 min pressing strings. Fingertip soreness is normal; tingling,
numbness, swelling or wrist pain means stop. Never fit steel strings on a classical guitar.

## Songs

"Any song" honestly means: any song whose chords can be found and pasted. Three difficulty levels
come from the chords; original riffs and solos need a tab and are never invented.

**Flow.** Title, then a button that opens a chord-site search in a new tab, then the owner copies and
pastes, then an editable preview, then three versions.

**The app opens links only. It never fetches, scrapes or proxies a chord site.**

- LaCuerda.net shows chords over lyrics as plain text without an account, in Do-Re-Mi. Its legal
  notice says transcriptions are for private use only and forbids copying and reproduction
  (https://lacuerda.net/Extras/legal.php). Pasting for oneself is the owner's call.
- Songsterr's terms (2026-12-11) forbid bulk downloads by automated tools or AI agents
  (https://www.songsterr.com/a/wa/terms). Ultimate Guitar forbids scrapers
  (https://www.ultimate-guitar.com/about/tos.htm).
- Cifra Club and Chordify refused the fetch (403), so their terms are unread.
- No free API was found that returns a song's chords by title.

**Hard rules for song content** (the repo is public and the songs sync over the internet):

1. Songs are readable only with the owner's access token. Every song endpoint rejects a request
   without it, with a test per endpoint; no public link, share page or shared cache holds a song.
2. No lyrics, chord sheet or tab copied from a site or a real song ever enters the repo: not as
   an example, fixture, seed, screenshot, prototype content or commit message. Tests and prototypes use
   invented songs. Real exports and imports stay in a gitignored `private/`, and a lefthook and CI
   check rejects tab, score and audio files (`.gp*`, `.musicxml`, `.mxl`, `.mp3`, `.m4a`, `.wav` outside the
   app's own sound assets).

How LaCuerda's "private use" and its ban on copying fit together for one person pasting one song is
unclear; publishing a song plainly breaks the notice.

**Parser traps.** Accept chords-over-lyrics and ChordPro, in both notations (`SOL7`, `RE/FA#`, `SIb`,
`Bm7`). "La", "Si", "Mi", "Sol" and English "A" are also words: decide per line, not per token.
Alignment depends on monospaced columns. Pasted chords carry no durations: default to one bar per
chord, tap for tempo, fix in the preview.

**Data model.** Song: title, artist, source URL, verified flag, key, capo, BPM, time signature.
Sections: name, order, repeats. Bars: chords with start beat and length, optional lyric. Optional
notes (string, fret, length) only from an imported tab. A curated fingering dictionary. Arrangements
per level are derived, never stored as the source.

**Rules, all deterministic code (judgement):**

| | Básico | Intermedio | Avanzado |
|---|---|---|---|
| Chords | Open shapes; drop extensions and bass notes (Cadd9→C, D/F#→D); one per bar at most | All changes, 7ths and sus, small F | Original chords, inversions, barres |
| Rhythm | One strum per bar, or quarters | One pattern per section | Full pattern or arpeggio, muting, dynamics |
| Tempo | 60-70 % | 85 % | 100 % |

- Capo: try frets 0-7 and keep the one that uses the most open chords already learned; on a tie, the
  lowest fret. The sounding key stays the original.
- Transposing without a capo no longer matches the recording: say so.
- A chord not learned yet gets an easier substitute (F→Fmaj7, Bm→small Bm7) or is shown as a challenge.
- Some songs have no easy version that sounds alike: say so instead of faking it.

## Game

- XP only for results: a personal record, a passed test, a song section played at tempo. Never for
  minutes or taps; repeating what is mastered gives almost nothing.
- XP alone does not raise the level. Each venue on the tour ends in a concert: one whole song, no stopping.
- The three versions of a song are its 1-3 stars.
- What is mastered comes back at growing intervals.
- Streak minimum is 3 minutes, separate from the daily goal, with two automatic freezes. Duolingo
  saw +3.3 % relative 14-day retention from separating them (https://blog.duolingo.com/improving-the-streak).
  A missed day reads "sigues teniendo X días practicados".
- After three tries without improvement: slow down, split the exercise or switch.
- Achievements to start from: first tuning; 3 days; 7 days; coming back after 3+ days off; 30 days
  practised, not in a row; first clean chord; 30 changes/min; 2 min with the metronome; first clean
  barre; first full song; five-song setlist; one song from básico to avanzado.

## Platform facts to verify on the owner's iPhone

| Capability in a Home Screen app | Status |
|---|---|
| Microphone | Works; asks for permission again on each launch (open bug, https://bugs.webkit.org/show_bug.cgi?id=327237) |
| AudioWorklet, Web Share, offline | Work |
| Turning off echo cancellation | Works; noise suppression and auto gain unconfirmed |
| Screen Wake Lock | Works from iOS 18.4 (https://bugs.webkit.org/show_bug.cgi?id=254545) |
| Sound with the silent switch on | Needs `navigator.audioSession.type`: `playback`, or `play-and-record` with the mic (https://bugs.webkit.org/show_bug.cgi?id=237322) |
| Vibration, orientation lock, Web MIDI, share target | Not available: do not design around them |
| Background audio | Web Audio is suspended; expect silence after returning and resume it |
| IndexedDB | Works; not a backup |

- Tuner: McLeod pitch method via `pitchy` (MIT). `pitchfinder` is GPL-3 and `essentia.js` AGPL:
  avoid both in an MIT repo. Low E is 82.4 Hz, so about a 4096-sample window at 48 kHz; a plain FFT is too
  coarse. Target ±5 cents, unproven. Octave jumps drop when the target string is fixed.
- Single notes against an expected note: solid in a quiet room. Strummed chords: only "does the C I
  asked for sound?", never which finger failed. Timing: only after calibration; a third party measured
  about 78 ms round trip on iOS 18.7 (https://superpowered.com/webbrowserlatency).
- The metronome leaks into the mic: use a visual beat or wired headphones while listening.
- **A missed detection never blocks progress.** The learner can always confirm by hand.

## Reuse

`~/dev/tanda` (same owner) already solves: Vite + React PWA, TanStack Router, `tailwind-variants`,
one Cloudflare Worker serving app and API, D1 migrations, bearer token, CI deploy, Playwright WebKit
checks. Take those patterns. Do not take its "Cristal" look, push notifications, Durable Objects or
AI binding.

## Design taste

The owner rejects static typographic minimalism, dense colour legends, iOS settings-style lists and
poster-size type. Wants imagery, drawn icons that carry information, primary actions within thumb
reach, fluid motion, and interactive prototypes to judge.
