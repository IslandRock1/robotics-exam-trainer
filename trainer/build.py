#!/usr/bin/env python3
"""Build the single-file offline Robotics Exam Trainer.

Reads styles.css, arena.css, data/*.js, scoring.js, gamify.js, config.json and
app.js, then writes ../Robotics.html with everything inlined.
"""
from pathlib import Path
import json

BASE = Path(__file__).resolve().parent
ROOT = BASE.parent

DATA_FILES = sorted((BASE / "data").glob("*.js"))

styles = (BASE / "styles.css").read_text(encoding="utf-8") + "\n\n" + (BASE / "arena.css").read_text(encoding="utf-8")
data = "\n\n".join(f.read_text(encoding="utf-8") for f in DATA_FILES)
scoring = (BASE / "scoring.js").read_text(encoding="utf-8")
gamify = (BASE / "gamify.js").read_text(encoding="utf-8")
app = (BASE / "app.js").read_text(encoding="utf-8")

config_path = BASE / "config.json"
config = {}
if config_path.exists():
    config = json.loads(config_path.read_text(encoding="utf-8"))
config_json = json.dumps(config, ensure_ascii=False, separators=(",", ":"))

html = f"""<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Offline exam trainer for AIS4104 Robotics and Perception with Project.">
<title>Robotics Exam Trainer — AIS4104</title>
<style>
{styles}
</style>
</head>
<body>
<header class="topbar">
  <div class="topbar-inner">
    <div class="brand">
      <div class="brand-mark">R</div>
      <div>Robotics Trainer<small>AIS4104 · exam prep</small></div>
    </div>
    <nav class="tabs" aria-label="Main navigation">
      <button class="tab" data-action="nav" data-route="dashboard">Dashboard</button>
      <button class="tab" data-action="nav" data-route="arena">Arena</button>
      <button class="tab" data-action="nav" data-route="study">Study</button>
      <button class="tab" data-action="nav" data-route="quiz">Quiz</button>
      <button class="tab" data-action="nav" data-route="oral">Oral exam</button>
      <button class="tab" data-action="nav" data-route="reference">Reference</button>
      <button class="tab" data-action="nav" data-route="progress">Progress</button>
    </nav>
    <div class="top-actions">
      <button class="xp-pill" id="xpPill" data-action="nav" data-route="arena" title="Arena" aria-label="Arena level and XP"></button>
      <button class="btn btn-icon" data-action="toggle-theme" title="Toggle light / dark" aria-label="Toggle theme">◐</button>
      <button class="btn btn-icon" data-action="nav" data-route="settings" title="Settings" aria-label="Settings">⚙</button>
    </div>
  </div>
</header>

<main id="view" class="view"></main>

<footer class="footer">
  Built from the AIS4104 reading list, quizzes, exercises and assignments. Offline-first · progress saved in this browser · leaderboard optional.
</footer>

<script>
window.TRAINER_CONFIG = {config_json};
</script>
<script>
{data}
</script>
<script>
{scoring}
</script>
<script>
{gamify}
</script>
<script>
{app}
</script>
</body>
</html>
"""

out = ROOT / "Robotics.html"
out.write_text(html, encoding="utf-8")
print(f"Wrote {out} ({out.stat().st_size:,} bytes)")
