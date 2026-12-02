#!/usr/bin/env python3
"""Build the single-file offline Robotics Exam Trainer.

Reads styles.css, arena.css, the KaTeX vendor files, data/*.js, scoring.js,
gamify.js, lab.js, config.json and app.js, then writes ../Robotics.html with
everything inlined.
"""
from pathlib import Path
import json

BASE = Path(__file__).resolve().parent
ROOT = BASE.parent

DATA_FILES = sorted((BASE / "data").glob("*.js"))

styles = (BASE / "styles.css").read_text(encoding="utf-8") + "\n\n" + (BASE / "arena.css").read_text(encoding="utf-8")
katex_css = (BASE / "vendor" / "katex.min.css").read_text(encoding="utf-8")
katex_js = (BASE / "vendor" / "katex.min.js").read_text(encoding="utf-8")
auto_render_js = (BASE / "vendor" / "auto-render.min.js").read_text(encoding="utf-8")
data = "\n\n".join(f.read_text(encoding="utf-8") for f in DATA_FILES)
scoring = (BASE / "scoring.js").read_text(encoding="utf-8")
gamify = (BASE / "gamify.js").read_text(encoding="utf-8")
lab = (BASE / "lab.js").read_text(encoding="utf-8")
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
<style>
{katex_css}
</style>
</head>
<body>
<header class="topbar">
  <div class="topbar-inner">
    <div class="brand" data-action="nav" data-route="dashboard" role="link" tabindex="0" title="Go to the dashboard">
      <div class="brand-mark">R</div>
      <div>Robotics Trainer<small>AIS4104 · exam prep</small></div>
    </div>
    <nav class="tabs" aria-label="Main navigation">
      <button class="tab" data-action="nav" data-route="dashboard">Dashboard</button>
      <button class="tab" data-action="nav" data-route="arena">Arena</button>
      <button class="tab" data-action="nav" data-route="study">Study</button>
      <button class="tab" data-action="nav" data-route="quiz">Quiz</button>
      <button class="tab" data-action="nav" data-route="oral">Mock oral</button>
      <button class="tab" data-action="nav" data-route="reference">Reference</button>
      <button class="tab" data-action="nav" data-route="lab">Simulation Lab</button>
      <button class="tab" data-action="nav" data-route="progress">Progress</button>
    </nav>
    <div class="top-actions">
      <button class="xp-pill" id="xpPill" data-action="nav" data-route="arena" title="Arena" aria-label="Arena level and XP"></button>
      <button class="save-status" id="saveStatus" data-action="save-status" title="Progress is saved automatically">Saved</button>
      <button class="btn btn-icon" data-action="toggle-theme" title="Switch light / dark mode" aria-label="Toggle theme"><svg class="ico ico-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></svg><svg class="ico ico-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg></button>
      <button class="btn btn-icon" data-action="nav" data-route="settings" title="Settings" aria-label="Settings"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>
    </div>
  </div>
</header>

<main id="view" class="view"></main>

<footer class="footer">
  Original trainer by oysteinmb · merged improvements by newdaynewslay · offline-first · progress saved in this browser · leaderboard optional.
</footer>

<script>
{katex_js}
</script>
<script>
{auto_render_js}
</script>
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
{lab}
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
