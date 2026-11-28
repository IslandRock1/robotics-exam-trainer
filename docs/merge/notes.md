# Merge notes from newdaynewslay

These notes were written for newdaynewslay's fork. The fork has now been merged
into this repository's modular source (`trainer/`), and the built app is
`Robotics.html`. The original common-base file is kept here as
`original-index-original.html`.

## Original merge notes (historical)

This fork was based on the original AIS4104 exam trainer by **oysteinmb**
(<https://roboticsleaderboard.oysteinmb.no/>). The notes below describe the fork
before it was merged; the merge is complete.

- `docs/merge/original-index-original.html`: the original file this fork started from (the common base).
- `trainer/`: the merged modular source; the built app is `Robotics.html`.
- The fork's `index.html` is no longer kept separately — its content is in the
  merged source and the built app.

Suggested merge approach (used for the merge): diff the base against the fork **section by section**
(see the map below). Don't feed the whole file to a model at once. The KaTeX block (~0.35 MB of base64 fonts) and
`window.BOOK` (~0.25 MB of base64 figures) are opaque blobs: copy them unchanged, don't edit them.

## File map (the fork's `index.html`, approximate lines)

| Lines | What |
|---|---|
| 8–800 | Main CSS (theme tokens in `:root` / `[data-theme="light"]`) |
| 802–844 | KaTeX CSS + JS (v0.16.11, fonts inlined) + auto-render. **Opaque, keep as is.** |
| 845–8475 | Data script: `window.LECTURES`, `CARDS`, `QUIZ`, `ORAL` (pushed per lecture), plus `window.BOOK` on line 852 |
| 8476–10296 | App script (routing, views, SRS, storage, quiz, oral, settings) |
| 10297–10698 | 3D Lab script (`window.LAB`, self-contained, canvas renderer) |

## What changed vs. the original

1. **Math rendering:** all math in data strings is LaTeX inside `\( … \)` / `\[ … \]`, rendered with KaTeX after each render (`renderMath()`).
   - Data strings are single-quoted JS, so backslashes are doubled: `'\\(T_{sb}\\)'`.
   - Never put `*` inside LaTeX: the app's `md()` turns `*…*` into `<em>`. Use `^{\ast}` / `\cdot`.
2. **Saving** (keys are backwards compatible, old JSON exports import fine):
   - `localStorage['robotics_trainer_v1']`: main store (unchanged key). Store `version: 2` adds `log` (per-answer events, max 6000) and `sessions`.
   - `robotics_trainer_v1_live`: unfinished session, resumed after the window closes.
   - `robotics_trainer_v1_snapshots`: 14 daily snapshots.
   - IndexedDB `robotics-trainer` (kv: `store`, `fileHandle`): mirror copy + optional Chrome auto-save file (File System Access API).
   - `robotics_trainer_lab`: 3D Lab view state.
3. **Scheduling:** SM-2 style (`computeNext`). If `settings.examDate` is set, intervals are capped at half the days left.
4. **Study log and tutor export:** Export JSON adds `tutor` (weak items + prompts/rubrics). The oral exam has an optional answer textbox.
5. **Book references:** if an item's `source` mentions `Example/Figure/Table/Exercise X.Y` from Modern Robotics, a collapsible "In the book" box shows section, printed page and PDF page (+ figure). Data in `window.BOOK`. Optional per-item `bookNote`. Figures are reused with citation as the MR preprint allows ("Original figures … may be reused provided proper citation is given").
6. **3D Lab** (new tab `#lab`): KR6 R900 sixx, UR3e, LBR Med 14 R820 and planar 2R/3R with joint sliders, screw axes, ω×r, ellipsoids, statics (τ = JᵀF) and guided "Try this" steps.
7. **UI:** dark-mode fixes, SVG theme/settings icons, About page with fork credit, "Download offline copy" button.

## Content edits (card ids)

- **Removed:** `L5-21`, `Q-L5-09`, `Q-L5-11` (near-duplicates merged into `L5-20`, `Q-L5-08`, `Q-L5-10`).
- **Rewritten:** `L5-18`, `L5-19`, `L5-20`, `Q-L5-08`, `Q-L5-10` (near/at singularity merged; `L5-19` is now the reciprocal-ellipsoid card), `L4-23` (tool offset, no graphics transform), `L6-08` (optimization Jacobian), `L5-03` (T_sb explanation), plus wording and math-only fixes across many items.
- **Kept ids stable everywhere else**, so saved progress keeps working. If you add cards, use new ids. Never reuse a removed id.

## Merge checklist

- [ ] Keep `STORE_KEY` and the other storage keys unchanged.
- [ ] New/changed math follows the LaTeX rules above (doubled backslashes, no `*`).
- [ ] Copy the KaTeX block and `window.BOOK` unchanged.
- [ ] After merging, open the file offline and check: a flashcard, a quiz, a mock oral, the Reference page and the 3D Lab all render with no red KaTeX errors and no console errors.
