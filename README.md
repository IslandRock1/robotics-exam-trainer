# Robotics Exam Trainer — AIS4104

An offline-first exam trainer for **AIS4104 Robotics and Perception with
Project**, with an optional class leaderboard.

- **Study app:** `Robotics.html` — flashcards, quizzes, mock orals, reference
  notes, a 3D Lab and progress tracking, all in one file.
- **Math:** every formula is typeset with KaTeX, embedded in the file so it
  renders without internet.
- **Saving:** progress is written to localStorage and mirrored to IndexedDB,
  with 14 daily snapshots, optional auto-save to a `.json` file and automatic
  resume of unfinished sessions.
- **Arena:** XP, levels, badges, daily quests and all-time/weekly/per-lecture
  leaderboards.
- **Server:** zero-dependency Node + SQLite, default port **8085**.
- **Hosted instance:** <https://roboticsleaderboard.oysteinmb.no> — the app and
  the shared leaderboard.

> The course handouts, lecture PDFs and the programming-assignment solutions
> are not included in this repository. What is here is the trainer, its source
> and the optional Arena server.

## Thanks

Special thanks to **[@newdaynewslay](https://github.com/newdaynewslay)**, whose
fork contributed a large part of this version:

- KaTeX math rendering and the LaTeX content rewrite
- automatic progress backups (localStorage + IndexedDB mirror, daily snapshots,
  optional file auto-save, unfinished-session resume)
- the interactive 3D Lab (KR6, UR3e, LBR Med and planar arms)
- Modern Robotics book references and figure citations
- many content refinements, duplicate merges and UI/theme fixes

His original merge notes and the common-base file are archived in
[`docs/merge/`](docs/merge/). The Arena, leaderboards, extra question banks and
numeric quiz variants were merged in from this repository.

## Requirements

- **Python 3.8+** to build the single-file app.
- **Node.js 24+** for the leaderboard server and the tests.

## Quick start

**Hosted:** open <https://roboticsleaderboard.oysteinmb.no>. The app and the
leaderboard API are served from the same host, so no setup is needed.

**Local:** build and run your own copy:

```powershell
# Build the single-file app
python trainer/build.py

# Start the leaderboard server (optional admin key recommended)
$env:ADMIN_KEY = "choose-a-long-secret"
node server/server.js
```

Then open <http://localhost:8085>. On other devices, open
`http://YOUR-MACHINE-IP:8085` and allow TCP port 8085 through the firewall.

The trainer still works without the server. XP is queued locally and syncs when
the server comes back.

## Layout

| Path | Contents |
|---|---|
| `Robotics.html` | Built app (generated; do not edit by hand) |
| `trainer/` | Source data, styles, app logic, scoring, 3D Lab, build and validator |
| `trainer/vendor/` | KaTeX 0.16.11 and auto-render (MIT), inlined at build time |
| `server/` | Node leaderboard server, SQLite storage and tests |
| `ReadingList/` | Per-topic reading lists (`Syllabus.txt`) |
| `docs/merge/` | newdaynewslay's merge notes and the original common-base file |

## Documentation

- [Trainer source, build, math, backups and Arena details](trainer/README.md)
- [Server setup, LAN, admin, backup and troubleshooting](server/README.md)
- [Merge notes from newdaynewslay](docs/merge/notes.md)

## Tests

```powershell
node trainer/validate.js
node --test server/test
```
