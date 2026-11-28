# Robotics Exam Trainer — AIS4104

An offline-first exam trainer for **AIS4104 Robotics and Perception with
Project**, with an optional class leaderboard.

- **Study app:** `Robotics.html` — flashcards, quizzes, mock orals, notes and
  progress tracking, all in one file.
- **Arena:** XP, levels, badges, daily quests and all-time/weekly/per-lecture
  leaderboards.
- **Server:** zero-dependency Node + SQLite, default port **8085**.

> The course handouts, lecture PDFs and the programming-assignment solutions
> are not included in this repository. What is here is the trainer, its source
> and the optional Arena server.

## Requirements

- **Python 3.8+** to build the single-file app.
- **Node.js 24+** for the leaderboard server and the tests.

## Quick start

```powershell
# Build the single-file app
python trainer/build.py

# Start the leaderboard server (optional admin key recommended)
$env:ADMIN_KEY = "choose-a-long-secret"
node server/server.js
```

Open <http://localhost:8085>. On other devices, open
`http://YOUR-MACHINE-IP:8085` and allow TCP port 8085 through the firewall.

The trainer still works without the server. XP is queued locally and syncs when
the server comes back.

## Layout

| Path | Contents |
|---|---|
| `Robotics.html` | Built app (generated; do not edit by hand) |
| `trainer/` | Source data, styles, app logic, scoring, build and validator |
| `server/` | Node leaderboard server, SQLite storage and tests |
| `ReadingList/` | Per-topic reading lists (`Syllabus.txt`) |

## Documentation

- [Trainer source, build and Arena details](trainer/README.md)
- [Server setup, LAN, admin, backup and troubleshooting](server/README.md)

## Tests

```powershell
node trainer/validate.js
node --test server/test
```
