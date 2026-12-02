# Robotics Exam Trainer — AIS4104

Offline, single-file study app for **AIS4104 Robotics and Perception with Project**.

It follows the same structure as the Cybernetics trainer:

- **Dashboard** — progress, lecture mastery and a suggested 3-week plan.
- **Arena** — optional leaderboard with XP, levels, badges, daily quests and titles.
- **Study** — SM-2 spaced-repetition flashcards with keyboard grading.
- **Quiz** — multiple-choice and calculation questions with explanations.
- **Mock oral** — timed mock oral exam questions, model answers, rubrics and follow-ups.
- **Reference** — full lecture notes, key takeaways, formulas and cheat sheets.
- **Simulation Lab** — interactive KR6, UR3e, LBR Med and planar arms with screw axes,
  velocity/force ellipsoids, statics, Newton–Raphson IK, all IK solutions and
  B-spline trajectory demos.
- **Progress** — weak spots, recent sessions, import/export and reset.

## Math, saving and the Simulation Lab

- **Math:** content uses LaTeX delimiters (`\( … \)` / `\[ … \]`). KaTeX
  0.16.11 and its auto-render extension are in `vendor/` (MIT) and are inlined
  by the build. Data strings are single-quoted JS, so backslashes are doubled:
  `'\\(T_{sb}\\)'`. Avoid `*` inside LaTeX — the study app turns `*…*` into
  emphasis.
- **Saving:** `localStorage['robotics_trainer_v1']` is the main store;
  `robotics_trainer_v1_live` holds an unfinished session,
  `robotics_trainer_v1_snapshots` keeps 14 daily snapshots, and IndexedDB
  (`robotics-trainer`) holds a mirror plus an optional file handle. Old exports
  still import.
- **Simulation Lab:** `lab.js` is self-contained and exposes `window.LAB`; the app
  mounts it for the `#lab` route.

## Credits

The original trainer is by **oysteinmb**. The math rewrite, backup system, 3D
Lab, book references and many content/UI refinements came from
**newdaynewslay**'s fork. See `../docs/merge/notes.md` for the merge details.

## Arena and gamification

The trainer remains offline-first. The Arena is optional and only needs the
small server in `../server/`.

- **XP** from reviews, quiz answers, orals, daily quests and session bonuses.
- **Levels** with a smooth curve and robotics-themed titles.
- **Badges** for study, quiz, oral, mastery and streak milestones.
- **Daily quests** that rotate each day.
- **Leaderboard** boards for all-time XP, this week, per lecture, accuracy and
  streak, with a top-three podium.
- **Offline queue** — XP earned while the server is down is stored locally and
  synced when it returns.
- **Nickname + recovery code** — no passwords. The recovery code restores the
  profile on another device.

Existing progress is imported as **streak and badges only**; it does not earn
retroactive XP. XP starts from the first time you use the gamified build.

Scores are trusted by the server. It deduplicates and validates events, but it
does not verify that the XP was actually earned. It is an honor-system board.

> The progress export includes your leaderboard token and recovery code. Treat
> the exported JSON as a secret and do not post it publicly.

### Joining

If the app is served by the server, the API URL is detected automatically. That
is the case for the hosted instance at
<https://roboticsleaderboard.oysteinmb.no>. If you open `Robotics.html` as a
local file, enter `https://roboticsleaderboard.oysteinmb.no` (or your own
server URL) in **Settings → Arena & leaderboard**.

## Content

The eight modules follow the reading list, not the directory numbers:

| Module | Topic | Source |
|---|---|---|
| L1 | Configuration Space | Modern Robotics Ch. 1–2 (except 2.4) |
| L2 | Rotations and Orientations | Ch. 3.1–3.2; App. B.1–B.3 |
| L3 | Transformations and Twists | Ch. 3.3 (plus wrenches) |
| L4 | Forward Kinematics | Ch. 4; URDF; assignment 2 |
| L5 | Velocity Kinematics and Statics | Ch. 5; exercise 5 |
| L6 | Optimization | Algorithms for Optimization Ch. 1–2; exercise 6; assignment 3 |
| L7 | Inverse Kinematics | Ch. 6; analytic IK paper; assignment 3 |
| L8 | Trajectory Generation | Ch. 9.1–9.3; supplementary book; assignment 3 |

Every official reading-list quiz question is represented in the quiz and/or oral banks. The quiz numbering is preserved in the `source` fields (`Quiz 1 Q…`, `Quiz 2 Q…`, …, `Quiz 6 Q…`). Each lecture also has a set of additional practice questions, flashcards and oral prompts that drill the same syllabus from different angles.

## Question randomization

- Multiple-choice options are shuffled for every quiz, so the correct answer does not sit in a fixed position.
- Options are written to be similar in length and plausibility, so the correct answer cannot be spotted from its wording alone.
- Calculation questions have five numeric variants. The quiz picks one at random each time, so repeated attempts use different numbers while testing the same formula.

## Build

```powershell
python build.py
```

This reads `styles.css`, `arena.css`, `vendor/` (KaTeX), `data/*.js`,
`scoring.js`, `gamify.js`, `lab.js`, `config.json` and `app.js`, then writes
`../Robotics.html` with everything inlined. The study app needs no server,
account or internet connection.

`config.json` can set a default API base:

```json
{
  "apiBase": "https://roboticsleaderboard.oysteinmb.no"
}
```

Leave it blank to use the page origin automatically (as the hosted instance
does), or override it in Settings. The default server port is **8085**.

## Server

```powershell
# from the project root
node server/server.js
```

Then open <http://localhost:8085> — or the hosted instance at
<https://roboticsleaderboard.oysteinmb.no>. See `server/README.md` for the LAN
setup, firewall rule, admin key, backup and troubleshooting.

## Validate

```powershell
node validate.js
```

The validator checks lecture/card/quiz/oral IDs, section references, answer indices, numeric answers, option-length balance and numeric-variant coverage, then prints a per-lecture count table.

## Tests

```powershell
node --test server/test
```

This covers the server API and the shared scoring rules (levels, XP, quests,
badges). It uses an in-memory database.

