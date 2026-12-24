/* ============================================================
   Robotics Exam Trainer — application logic
   Data is loaded from data/*.js before this file.
   ============================================================ */
'use strict';

/* ---------------- data & helpers ---------------- */

const DB = {
  lectures: window.LECTURES || [],
  cards: window.CARDS || [],
  quiz: window.QUIZ || [],
  oral: window.ORAL || [],
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const now = () => Date.now();
const DAY = 86400000;
const MIN = 60000;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const lectureById = Object.fromEntries(DB.lectures.map(l => [l.id, l]));
const cardById = Object.fromEntries(DB.cards.map(c => [c.id, c]));
const cardsByLecture = {};
DB.cards.forEach(c => { (cardsByLecture[c.lecture] = cardsByLecture[c.lecture] || []).push(c); });

function md(s) {
  if (s === null || s === undefined || s === '') return '';
  let t = String(s);
  t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  if (/^\s*</.test(t)) return t;
  t = t.replace(/\n\n+/g, '</p><p>');
  t = t.replace(/\n/g, '<br>');
  return '<p>' + t + '</p>';
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Read a typed numeric answer: accepts decimals (comma or dot), fractions like 1/3,
// and simple expressions such as 2/sqrt(3), pi/4, 0.5^2 or 3*0.25. Returns NaN if unreadable.
function parseAnswer(raw) {
  let t = String(raw || '').trim().toLowerCase();
  if (!t) return NaN;
  t = t.replace(/(\d),(\d)/g, '$1.$2').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
       .replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([\d.]+)/g, 'sqrt($1)').replace(/π/g, 'pi').replace(/\^/g, '**');
  if (!/^[\d.\s+\-*/()e]*$/.test(t.replace(/sqrt|pi/g, ''))) return NaN;
  t = t.replace(/sqrt/g, 'Math.sqrt').replace(/pi/g, 'Math.PI');
  try { const v = Function('"use strict";return (' + t + ');')(); return typeof v === 'number' ? v : NaN; }
  catch (e) { return NaN; }
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function dayKey(t = now()) {
  const d = new Date(t);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(dateStr + 'T00:00:00');
  if (isNaN(target)) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / DAY);
}

let toastTimer = null;
function toast(msg) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ---------------- storage ----------------
   Progress is written in several places so that closing the window, a crash,
   a second tab or cleared site data does not lose it:
     1. localStorage (same key as before, written synchronously on every change)
     2. an IndexedDB mirror (survives a corrupted / cleared localStorage entry)
     3. daily snapshots (last 14 days) that can be restored from Settings
     4. optional auto-save to a .json file on disk (Chrome / Edge)
   Unfinished study / quiz / mock-oral sessions are saved too and resumed on reload. */

const STORE_KEY = 'robotics_trainer_v1';
const LIVE_KEY = 'robotics_trainer_v1_live';
const SNAP_KEY = 'robotics_trainer_v1_snapshots';
const SNAP_KEEP = 14;

const LOG_MAX = 6000;
const SESSION_MAX = 400;

function defaultStore() {
  return {
    version: 2,
    settings: {
      examDate: '',
      newPerDay: 20,
      reviewPerDay: 80,
      theme: 'dark',
      showSource: true,
    },
    srs: {},
    stats: {
      reviews: 0,
      correct: 0,
      byDay: {},
      quizzes: [],
      orals: [],
      streak: { current: 0, best: 0, last: '' },
    },
    log: [],       // one entry per flashcard review, quiz answer and mock-oral answer
    sessions: [],  // one entry per study / quiz / mock-oral session
    meta: { created: now() },
  };
}

function normalizeStore(s) {
  const d = defaultStore();
  if (!s || typeof s !== 'object') return d;
  return {
    ...d, ...s,
    settings: { ...d.settings, ...(s.settings || {}) },
    stats: { ...d.stats, ...(s.stats || {}), streak: { ...d.stats.streak, ...((s.stats || {}).streak || {}) } },
    srs: s.srs || {},
    log: Array.isArray(s.log) ? s.log : [],
    sessions: Array.isArray(s.sessions) ? s.sessions : [],
    version: 2,
    meta: { ...d.meta, ...(s.meta || {}) },
  };
}

/* ---- study log ---- */
function newSid(kind) { return kind + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
function logEvent(e) {
  if (!Array.isArray(store.log)) store.log = [];
  store.log.push({ t: now(), ...e });
  if (store.log.length > LOG_MAX) store.log.splice(0, store.log.length - LOG_MAX);
}
function beginSessionRecord(kind, extra) {
  if (!Array.isArray(store.sessions)) store.sessions = [];
  const rec = { id: newSid(kind), kind, start: now(), end: null, ...extra };
  store.sessions.push(rec);
  if (store.sessions.length > SESSION_MAX) store.sessions.splice(0, store.sessions.length - SESSION_MAX);
  save();
  return rec.id;
}
function endSessionRecord(id, extra) {
  const rec = (store.sessions || []).find(x => x.id === id);
  if (!rec || rec.end) return;
  rec.end = now();
  Object.assign(rec, extra || {});
  save();
}
function plainText(html) {
  return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}
const GRADE_LABELS = { card: ['Again', 'Hard', 'Good', 'Easy'], oral: ['Missed', 'Weak', 'Good', 'Excellent'] };

function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }

function loadStore() {
  const raw = lsGet(STORE_KEY);
  if (!raw) return defaultStore();
  try { return normalizeStore(JSON.parse(raw)); }
  catch (e) {
    // keep the unreadable copy instead of overwriting it
    lsSet(STORE_KEY + '_corrupt_' + Date.now(), raw);
    return defaultStore();
  }
}

/* how much progress a store holds, used to pick the better of two copies */
function storeWeight(s) {
  if (!s) return -1;
  const st = s.stats || {};
  return (st.reviews || 0) + Object.keys(s.srs || {}).length + (st.quizzes || []).length + (st.orals || []).length;
}
function storeStamp(s) { return (s && s.meta && s.meta.updated) || 0; }

let store = loadStore();
const saveState = { last: 0, ok: true, idb: 0, file: 0, fileName: '', fileNeedsPermission: false, persisted: null, error: '' };

function save() {
  store.meta = store.meta || {};
  store.meta.updated = now();
  const json = JSON.stringify(store);
  saveState.ok = lsSet(STORE_KEY, json);
  saveState.last = now();
  if (!saveState.ok) toast('Browser storage is blocked here. Use the backup file in Settings so nothing is lost.');
  takeSnapshot(json);
  scheduleMirror(json);
  updateSaveIndicator();
}

/* ---- daily snapshots ---- */
function readSnapshots() {
  try { return JSON.parse(lsGet(SNAP_KEY) || '[]'); } catch (e) { return []; }
}
function takeSnapshot(json, force) {
  const day = dayKey();
  let snaps = readSnapshots();
  const i = snaps.findIndex(x => x.day === day && !x.manual);
  const slim = { ...store }; delete slim.log; delete slim.sessions;
  const entry = { day, t: now(), reviews: (store.stats || {}).reviews || 0, data: JSON.stringify(slim), manual: !!force };
  if (force) snaps.unshift(entry);
  else if (i >= 0) snaps[i] = entry;
  else snaps.unshift(entry);
  snaps.sort((a, b) => b.t - a.t);
  snaps = snaps.slice(0, SNAP_KEEP);
  if (!lsSet(SNAP_KEY, JSON.stringify(snaps))) lsSet(SNAP_KEY, JSON.stringify(snaps.slice(0, 3)));
}

/* ---- unfinished sessions ---- */
function saveLive() {
  const live = { route: currentRoute, t: now() };
  if (session) live.session = { ...session, relearned: Array.from(session.relearned || []), ahead: Array.from(session.ahead || []) };
  // Store the prepared questions (not just ids) so shuffled options and numeric
  // variants survive a reload exactly as the learner saw them.
  if (quiz) live.quiz = { ...quiz, questions: quiz.questions };
  if (oral) live.oral = { ...oral, questions: oral.questions, timerId: null };
  lsSet(LIVE_KEY, JSON.stringify(live));
}

function restoreLive() {
  let live;
  try { live = JSON.parse(lsGet(LIVE_KEY) || 'null'); } catch (e) { live = null; }
  if (!live) return false;
  let restored = false;
  try {
    if (live.session && Array.isArray(live.session.queue)) {
      session = { ...live.session, relearned: new Set(live.session.relearned || []), ahead: new Set(live.session.ahead || []) };
      restored = restored || session.index < session.queue.length;
    }
    const qById = Object.fromEntries(DB.quiz.map(q => [q.id, q]));
    if (live.quiz && Array.isArray(live.quiz.questions)) {
      // Older live saves stored only ids (plus option orders); current saves keep the prepared object.
      const qs = live.quiz.questions.map((x, i) => { if (typeof x !== 'string') return x; const q = qById[x]; const ord = (live.quiz.orders || [])[i]; if (!q) return null; if (ord && q.type === 'mcq' && ord.length === q.options.length) return Object.assign({}, q, { options: ord.map(k => q.options[k]), answer: ord.indexOf(q.answer), order: ord }); return q; }).filter(Boolean);
      if (qs.length) {
        quiz = { ...live.quiz, questions: qs }; restored = restored || quiz.index < qs.length;
        // rebuild per-question results from the answers list (older saves have none)
        quiz.rec = quiz.rec || {};
        (quiz.answers || []).forEach(a => { const i = qs.findIndex(q => q.id === a.id); if (i < 0 || (quiz.rec[i] && quiz.rec[i].checked) || i === quiz.index) return; const q = qs[i];
          quiz.rec[i] = { selected: q.type === 'numeric' ? null : a.given, checked: true, correct: !!a.correct, raw: q.type === 'numeric' && a.given != null ? String(a.given) : '', seen: true }; });
      }
    }
    const oById = Object.fromEntries(DB.oral.map(q => [q.id, q]));
    if (live.oral && Array.isArray(live.oral.questions)) {
      const qs = live.oral.questions.map(x => typeof x === 'string' ? oById[x] : x).filter(Boolean);
      if (qs.length) { oral = { ...live.oral, questions: qs, timerId: null }; restored = restored || oral.index < qs.length; }
    }
  } catch (e) { session = quiz = oral = null; return false; }
  return restored ? live.route : false;
}

/* ---- IndexedDB mirror + file auto-save ---- */
const IDB_NAME = 'robotics-trainer';
let idbPromise = null;
function idb() {
  if (idbPromise) return idbPromise;
  idbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore('kv');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch (e) { resolve(null); }
  });
  return idbPromise;
}
async function idbGet(key) {
  const db = await idb();
  if (!db) return undefined;
  return new Promise((resolve) => {
    try {
      const r = db.transaction('kv', 'readonly').objectStore('kv').get(key);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => resolve(undefined);
    } catch (e) { resolve(undefined); }
  });
}
async function idbSet(key, val) {
  const db = await idb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('kv', 'readwrite');
      tx.objectStore('kv').put(val, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch (e) { resolve(false); }
  });
}
async function idbDel(key) {
  const db = await idb();
  if (!db) return;
  try { db.transaction('kv', 'readwrite').objectStore('kv').delete(key); } catch (e) { }
}

let mirrorTimer = null;
let pendingJson = null;
function scheduleMirror(json) {
  pendingJson = json;
  clearTimeout(mirrorTimer);
  mirrorTimer = setTimeout(flushMirror, 300);
}
async function flushMirror() {
  clearTimeout(mirrorTimer);
  const json = pendingJson;
  if (!json) return;
  pendingJson = null;
  if (await idbSet('store', json)) saveState.idb = now();
  await writeBackupFile(json);
  updateSaveIndicator();
}

let fileHandle = null;
const fileApi = typeof window.showSaveFilePicker === 'function';

async function writeBackupFile(json) {
  if (!fileHandle) return;
  try {
    const perm = await fileHandle.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted') { saveState.fileNeedsPermission = true; return; }
    const w = await fileHandle.createWritable();
    let data = JSON.parse(json);
    let nowBlock = null; try { nowBlock = nowSnapshot(); } catch (e) {}
    data = Object.assign({ now: nowBlock, savedAt: new Date().toISOString() }, data);   // 'now' first, so a tutor can read just that part
    try { data.tutor = tutorReport(); } catch (e) {}
    await w.write(JSON.stringify(data, null, 2));
    await w.close();
    saveState.file = now();
    saveState.fileNeedsPermission = false;
  } catch (e) {
    saveState.error = 'Could not write the backup file: ' + (e && e.message ? e.message : e);
  }
}

// What is on screen right now, in plain text, for a tutor reading the auto-save file.
// A tutor can print only this block, e.g.  python3 -c "import json;print(json.dumps(json.load(open(F))['now'],indent=1,ensure_ascii=False))"
function nowSnapshot() {
  const P = (x) => plainText(x == null ? '' : String(x));
  const out = { at: new Date().toISOString(), screen: currentRoute };
  const recent = (store.log || []).slice(-5).map(e => ({ kind: e.kind, id: e.id, result: e.kind === 'card' ? (GRADE_LABELS.card[e.grade] || e.grade) : e.kind === 'oral' ? (GRADE_LABELS.oral[e.grade] || e.grade) : (e.correct ? 'correct' : 'wrong') }));
  if (currentRoute === 'study' && session && session.queue && session.index < session.queue.length) {
    const c = cardById[session.queue[session.index]] || {};
    Object.assign(out, { mode: 'flashcard', id: c.id, lecture: c.lecture, cardType: c.type, progress: (session.index + 1) + '/' + session.queue.length, answerShown: !!session.revealed,
      prompt: P(c.front), modelAnswer: P(c.back != null ? c.back : c.answer), explanation: P(c.explanation), source: c.source || null });
    if (c.type === 'numeric' && session.numericChecked) Object.assign(out, { myAnswer: session.numericGiven, correct: !!session.numericCorrect });
  } else if (currentRoute === 'quiz' && quiz && quiz.index < quiz.questions.length) {
    const q = quiz.questions[quiz.index], L = 'ABCDEFGH';
    Object.assign(out, { mode: 'quiz', id: q.id, lecture: q.lecture, qType: q.type, progress: (quiz.index + 1) + '/' + quiz.questions.length, answered: !!quiz.checked, prompt: P(q.question) });
    if (q.type === 'numeric') Object.assign(out, { correctValue: q.numeric ? q.numeric.value : null, unit: q.unit || null, myAnswer: quiz.checked ? (quiz.lastRaw || null) : null });
    else Object.assign(out, { options: q.options.map((o, i) => L[i] + ': ' + P(o)), correctOption: L[q.answer], mySelection: quiz.selected != null ? L[quiz.selected] : null });
    if (quiz.checked) Object.assign(out, { correct: !!quiz.lastCorrect, explanation: P(q.explanation) });
  } else if (currentRoute === 'oral' && oral && oral.index < oral.questions.length) {
    const q = oral.questions[oral.index];
    Object.assign(out, { mode: 'mock oral', id: q.id, lecture: q.lecture, topic: q.topic, progress: (oral.index + 1) + '/' + oral.questions.length, answerShown: !!oral.revealed,
      prompt: P(q.question), myAnswer: oral.answer || null, modelAnswer: P(q.modelAnswer), rubric: (q.rubric || []).map(P), followups: (q.followups || []).map(f => P(typeof f === 'string' ? f : (f.q || f.question || JSON.stringify(f)))) });
  } else if (currentRoute === 'lab' && window.LAB && window.LAB._state) {
    const st = window.LAB._state() || {}; out.mode = 'Simulation Lab'; out.lab = { robot: st.robot, scene: st.scene, thetaDeg: (st.th || {})[st.robot] || null };
  } else out.mode = 'none (not in a session)';
  out.recent = recent;
  return out;
}

async function chooseBackupFile() {
  if (!fileApi) { toast('This browser cannot auto-save to a file. Use Chrome or Edge, or export manually.'); return; }
  try {
    const h = await window.showSaveFilePicker({
      suggestedName: 'robotics-trainer-progress.json',
      startIn: 'documents',
      types: [{ description: 'Progress backup', accept: { 'application/json': ['.json'] } }],
    });
    fileHandle = h;
    saveState.fileName = h.name;
    await idbSet('fileHandle', h);
    await writeBackupFile(JSON.stringify(store));
    toast('Auto-saving to ' + h.name + ' after every change.');
    render();
  } catch (e) { if (e && e.name !== 'AbortError') toast('Could not set up the backup file.'); }
}

async function resumeBackupFile() {
  if (!fileHandle) return;
  try {
    const p = await fileHandle.requestPermission({ mode: 'readwrite' });
    if (p === 'granted') {
      saveState.fileNeedsPermission = false;
      await writeBackupFile(JSON.stringify(store));
      toast('File auto-save resumed.');
    }
  } catch (e) { toast('Permission was not granted.'); }
  render();
}

async function stopBackupFile() {
  fileHandle = null;
  saveState.fileName = '';
  saveState.fileNeedsPermission = false;
  await idbDel('fileHandle');
  toast('File auto-save turned off. The file itself was kept.');
  render();
}

/* runs once at start-up: recover from IndexedDB if localStorage lost data */
async function initStorage() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      saveState.persisted = await navigator.storage.persisted();
      if (!saveState.persisted) saveState.persisted = await navigator.storage.persist();
    }
  } catch (e) { }
  try {
    const raw = await idbGet('store');
    if (raw) {
      const mirror = normalizeStore(JSON.parse(raw));
      const local = lsGet(STORE_KEY) ? store : null;
      if (!local || (storeWeight(mirror) > storeWeight(local) && storeStamp(mirror) >= storeStamp(local))) {
        store = mirror;
        lsSet(STORE_KEY, JSON.stringify(store));
        if (window.Gamify) Gamify.reinit({ importLegacy: false });
        applyTheme();
        render();
        if (storeWeight(mirror) > 0) toast('Progress recovered from the backup copy.');
      } else if (storeStamp(store) > storeStamp(mirror) || storeWeight(store) > storeWeight(mirror)) {
        scheduleMirror(JSON.stringify(store));
      }
      saveState.idb = storeStamp(mirror) || now();
    } else if (lsGet(STORE_KEY)) {
      scheduleMirror(JSON.stringify(store));
    }
  } catch (e) { }
  try {
    const h = await idbGet('fileHandle');
    if (h) {
      fileHandle = h;
      saveState.fileName = h.name;
      const perm = await h.queryPermission({ mode: 'readwrite' });
      saveState.fileNeedsPermission = perm !== 'granted';
    }
  } catch (e) { }
  if (!readSnapshots().length && lsGet(STORE_KEY)) takeSnapshot();
  updateSaveIndicator();
  if (currentRoute === 'settings') render();
}

/* another tab saved: adopt its newer progress instead of overwriting it */
window.addEventListener('storage', (e) => {
  if (e.key === STORE_KEY && e.newValue) {
    try {
      const other = normalizeStore(JSON.parse(e.newValue));
      if (storeStamp(other) >= storeStamp(store)) { store = other; updateSaveIndicator(); }
    } catch (err) { }
  }
});

function flushAll() {
  try { saveLive(); } catch (e) { }
  if (pendingJson) flushMirror();
}
window.addEventListener('pagehide', flushAll);
window.addEventListener('beforeunload', flushAll);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushAll(); });

function fmtClock(t) {
  if (!t) return '—';
  const d = new Date(t);
  const same = dayKey(t) === dayKey();
  return (same ? '' : d.toLocaleDateString() + ' ') + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function updateSaveIndicator() {
  const el = document.getElementById('saveStatus');
  if (!el) return;
  const warn = !saveState.ok || saveState.fileNeedsPermission;
  el.classList.toggle('warn', warn);
  el.textContent = !saveState.ok ? 'Not saved' : saveState.fileNeedsPermission ? 'Resume file backup' : 'Saved';
  el.title = !saveState.ok
    ? 'Browser storage is blocked. Open Settings → Saving & backups.'
    : 'Progress is saved automatically after every answer.\nLast save: ' + fmtClock(saveState.last || storeStamp(store)) +
      '\nBackup copy: ' + (saveState.idb ? 'yes' : 'pending') +
      (saveState.fileName ? '\nFile: ' + saveState.fileName + (saveState.fileNeedsPermission ? ' (click to resume)' : ' (' + fmtClock(saveState.file) + ')') : '');
}

function savingPanelHtml() {
  const snaps = readSnapshots();
  const fileLine = !fileApi
    ? '<span class="hint">Auto-save to a file needs Chrome or Edge. In other browsers, use Export now and then.</span>'
    : fileHandle
      ? (saveState.fileNeedsPermission
        ? `<div class="row"><span class="badge warn">Paused</span><span>${esc(saveState.fileName)}</span><button class="btn btn-sm btn-primary" data-action="file-resume">Resume</button></div><span class="hint">The browser asks for permission again after a restart.</span>`
        : `<div class="row"><span class="badge good">On</span><span>${esc(saveState.fileName)}</span><span class="hint">last written ${fmtClock(saveState.file)}</span></div><span class="hint">Claude can see the card you are on from this file (About › Claude help).</span>`)
      : '<span class="hint">Pick a file and every answer is written to it, including the study log and a tutor summary. Save it in <strong>Documents › NTNU › MSMECAUT - Master › AIS4104</strong> so Claude can read your latest results without an export. It also notes which card you are on, so a Claude thread can help with it without a screenshot (see About › Claude help). If browser data is ever cleared, import that file.</span>';
  return `<section class="panel">
    <h2>Saving &amp; backups</h2>
    <p class="muted" style="font-size:.9rem">Progress is saved automatically after every card, quiz answer and mock oral exam grade, and an unfinished session resumes where you left off if the window is closed.</p>
    <ul class="save-list">
      <li><span class="badge ${saveState.ok ? 'good' : 'bad'}">${saveState.ok ? 'On' : 'Blocked'}</span> Browser storage · last save ${fmtClock(saveState.last || storeStamp(store))}</li>
      <li><span class="badge ${saveState.idb ? 'good' : 'warn'}">${saveState.idb ? 'On' : '…'}</span> Second copy in IndexedDB${saveState.persisted ? ' · marked persistent' : ''}</li>
      <li><span class="badge ${snaps.length ? 'good' : 'warn'}">${snaps.length}</span> Daily snapshots kept (last ${SNAP_KEEP})</li>
    </ul>
    <h3 style="margin-top:1rem">Auto-save to a file</h3>
    <div class="stack">${fileLine}
      ${fileApi ? `<div class="row"><button class="btn btn-sm" data-action="file-choose">${fileHandle ? 'Change file…' : 'Choose backup file…'}</button>${fileHandle ? '<button class="btn btn-sm btn-ghost" data-action="file-stop">Turn off</button>' : ''}</div>` : ''}
    </div>
    ${snaps.length ? `<h3 style="margin-top:1rem">Snapshots</h3><div class="scroll-x"><table class="coverage">${snaps.map((s, i) => `<tr><td>${esc(s.day)}${s.manual ? ' <span class="badge">before change</span>' : ''}</td><td>${s.reviews} reviews</td><td><button class="btn btn-sm" data-action="snap-restore" data-index="${i}">Restore</button></td></tr>`).join('')}</table></div>` : ''}
  </section>`;
}

function restoreSnapshot(i) {
  const s = readSnapshots()[i];
  if (!s) return;
  if (!confirm('Restore progress from ' + s.day + ' (' + s.reviews + ' reviews)? Your current progress is kept as a snapshot first.')) return;
  takeSnapshot(JSON.stringify(store), true);
  const keepLog = store.log, keepSessions = store.sessions;
  store = normalizeStore(JSON.parse(s.data));
  store.log = keepLog; store.sessions = keepSessions;
  save(); applyTheme(); toast('Snapshot restored.'); render();
}

/* ---------------- SRS ---------------- */

function srsOf(id) { return store.srs[id] || null; }
function isNew(id) { return !store.srs[id]; }
function isDue(id) { const s = store.srs[id]; return !!s && s.due <= now(); }

function dueCards() { return DB.cards.filter(c => isDue(c.id)); }
function newCards() { return DB.cards.filter(c => isNew(c.id)); }
function dueCount() { return dueCards().length; }
function newCount() { return newCards().length; }

function computeNext(s, grade, t = now()) {
  const n = { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, last: 0, ...s };
  if (grade === 0) {
    n.reps = 0;
    n.lapses = (n.lapses || 0) + 1;
    n.ease = Math.max(1.3, n.ease - 0.2);
    n.interval = 0;
    n.due = t + 10 * MIN;
  } else {
    if (n.reps === 0) n.interval = 1;
    else if (n.reps === 1) n.interval = 6;
    else {
      const factor = grade === 1 ? 0.8 : grade === 3 ? 1.3 : 1;
      n.interval = Math.max(1, Math.round(n.interval * n.ease * factor));
    }
    n.ease = clamp(n.ease + (grade === 1 ? -0.15 : grade === 3 ? 0.15 : 0), 1.3, 3.0);
    n.reps = (n.reps || 0) + 1;
    // before the exam, make sure a passed card comes back at least once more
    const exam = store.settings.examDate ? new Date(store.settings.examDate + 'T00:00:00').getTime() : NaN;
    if (Number.isFinite(exam) && exam > t) {
      const daysLeft = (exam - t) / DAY;
      n.interval = Math.max(1, Math.min(n.interval, Math.floor(daysLeft / 2)));
      n.examCapped = true;
    }
    n.due = t + n.interval * DAY;
  }
  n.last = t;
  n.lastGrade = grade;
  return n;
}

function gradeCard(id, grade, opts = {}) {
  const wasNew = !store.srs[id];
  const s = store.srs[id] || { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, last: 0 };
  // keepSchedule: practice-ahead pass — leave the spaced-repetition schedule alone
  if (!opts.keepSchedule) store.srs[id] = computeNext(s, grade);
  store.stats.reviews++;
  if (grade > 0) store.stats.correct++;
  const dk = dayKey();
  store.stats.byDay[dk] = (store.stats.byDay[dk] || 0) + 1;
  updateStreak();
  save();
  if (window.Gamify) {
    Gamify.onStreak(store.stats.streak);
    Gamify.onReview(cardById[id], grade, wasNew);
  }
}

function updateStreak() {
  const today = dayKey();
  const s = store.stats.streak;
  if (s.last === today) return;
  const yesterday = dayKey(now() - DAY);
  if (s.last === yesterday) s.current = (s.current || 0) + 1;
  else s.current = 1;
  s.last = today;
  s.best = Math.max(s.best || 0, s.current);
}

function previewLabel(id, grade) {
  // practice mode and practice-ahead passes keep the card's existing schedule
  if (session && session.practice) return grade === 0 ? 'again this session' : 'schedule kept';
  if (grade > 0 && session && session.ahead && session.ahead.has(id)) return 'schedule kept';
  const s = store.srs[id] || { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, last: 0 };
  const n = computeNext(s, grade);
  if (grade === 0) return '10 min';
  if (n.interval <= 1) return '1 day';
  return n.interval + ' days';
}

function lectureMastery(lid) {
  const cards = cardsByLecture[lid] || [];
  if (!cards.length) return 0;
  let score = 0;
  for (const c of cards) {
    const s = srsOf(c.id);
    if (!s) continue;
    if (s.reps >= 3) score += 1;
    else if (s.reps >= 1) score += 0.55;
    else score += 0.2;
  }
  return score / cards.length;
}

function overallMastery() {
  if (!DB.cards.length) return 0;
  return DB.cards.reduce((acc, c) => {
    const s = srsOf(c.id);
    if (!s) return acc;
    return acc + (s.reps >= 3 ? 1 : s.reps >= 1 ? 0.55 : 0.2);
  }, 0) / DB.cards.length;
}

/* ---------------- session ---------------- */

let session = null;
let studySetup = { lectures: null, newLimit: null, reviewLimit: null, practice: false };

function shuffle(cards) {
  const a = cards.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function interleaveByLecture(cards) {
  const by = {};
  cards.forEach(c => { (by[c.lecture] = by[c.lecture] || []).push(c); });
  const keys = Object.keys(by);
  const out = [];
  let i = 0, added = true;
  while (added) {
    added = false;
    for (const k of keys) {
      if (by[k][i]) { out.push(by[k][i]); added = true; }
    }
    i++;
  }
  return out;
}

function interleave(a, b) {
  const out = [];
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i++) {
    if (a[i]) out.push(a[i]);
    if (b[i]) out.push(b[i]);
  }
  return out;
}

function buildSession(opts = {}) {
  const filter = opts.lectures || null;
  const pool = DB.cards.filter(c => !filter || filter.includes(c.lecture));
  // Practice mode: every card in the selection (new, due and learned),
  // shuffled, repeatable as often as the learner wants. Grades never
  // touch the spaced-repetition schedule — pure retrieval practice.
  if (opts.practice) {
    const practiceQueue = shuffle(pool).map(c => c.id);
    return { queue: practiceQueue, index: 0, revealed: false, numericChecked: false, results: [], relearned: new Set(), ahead: new Set(), practice: true, started: now(), lectures: filter, cardStart: now(), newLimit: opts.newLimit ?? store.settings.newPerDay, reviewLimit: opts.reviewLimit ?? store.settings.reviewPerDay };
  }
  const due = pool.filter(c => isDue(c.id)).sort((a, b) => srsOf(a.id).due - srsOf(b.id));
  const fresh = interleaveByLecture(pool.filter(c => isNew(c.id)));
  // Learned cards scheduled for later. They top the session up so studying
  // never dead-ends when everything is already learned; practicing them
  // early does not push their due date out (only Again reschedules them).
  // Shuffled so repeat sessions draw different learned cards instead of
  // always the same first slice of the deck.
  const aheadPool = shuffle(pool.filter(c => !isNew(c.id) && !isDue(c.id)));
  const maxNew = opts.newLimit ?? store.settings.newPerDay;
  const maxReview = opts.reviewLimit ?? store.settings.reviewPerDay;
  const dueSel = due.slice(0, maxReview);
  const newSel = fresh.slice(0, maxNew);
  const aheadSel = aheadPool.slice(0, Math.max(0, maxReview - dueSel.length));
  const queue = interleave(dueSel, newSel).concat(aheadSel).map(c => c.id);
  return { queue, index: 0, revealed: false, numericChecked: false, results: [], relearned: new Set(), ahead: new Set(aheadSel.map(c => c.id)), started: now(), lectures: filter, cardStart: now(), newLimit: maxNew, reviewLimit: maxReview };
}

function startStudy(opts = {}) {
  session = buildSession(opts);
  if (!session.queue.length) {
    session = null;
    toast('No flashcards in that selection.');
    render();
    return;
  }
  if (session.practice) toast('Practice mode — every card in the selection, shuffled. Grading never touches the schedule.');
  else if (session.queue.length === session.ahead.size) toast('Nothing due — practising learned cards early. Passes keep their schedule.');
  session.sid = beginSessionRecord('study', { lectures: session.lectures || null, mode: session.practice ? 'practice-all' : null, settings: { newPerDay: session.newLimit, reviewPerDay: session.reviewLimit }, planned: session.queue.length });
  navigate('study');
}

/* ---------------- router ---------------- */

const ROUTES = ['dashboard', 'arena', 'study', 'quiz', 'oral', 'reference', 'lab', 'progress', 'settings'];
let currentRoute = 'dashboard';

function navigate(route) {
  if (location.hash === '#' + route) render();
  else location.hash = route;
}

function render() {
  stopOralTimer();
  const r = (location.hash || '#dashboard').slice(1);
  currentRoute = ROUTES.includes(r) ? r : 'dashboard';
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.route === currentRoute));
  const view = $('#view');
  view.innerHTML = views[currentRoute]();
  afterRender(currentRoute);
  if (window.Gamify) Gamify.refreshTopbar();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

const MATH_OPTS = {
  delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }],
  throwOnError: false,
  strict: 'ignore',
  ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'input'],
};
function renderMath(root) {
  if (!root || typeof renderMathInElement !== 'function') return;
  try { renderMathInElement(root, MATH_OPTS); } catch (e) { console.warn('math render', e); }
}

function afterRender(route) {
  renderMath($('#view'));
  saveLive();
  if (fileHandle && route !== 'lab') scheduleMirror(JSON.stringify(store));   // keep the auto-save file's 'now' block current
  updateSaveIndicator();
  if (route === 'oral') startOralTimer();
  if (window.Gamify) Gamify.onRoute(route);
  if (route === 'lab' && window.LAB) window.LAB.mount($('#view'));
  if (route === 'reference') {
    const inp = $('#refSearch');
    if (inp && refQuery) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
}

/* ---------------- shared render helpers ---------------- */

function lectureChips(selected, action) {
  const all = !selected || !selected.length;
  let h = '<button class="chip ' + (all ? 'active' : '') + '" data-action="' + action + '" data-lecture="__all">All lectures</button>';
  for (const l of DB.lectures) {
    const on = selected && selected.includes(l.id);
    h += '<button class="chip ' + (on ? 'active' : '') + '" data-action="' + action + '" data-lecture="' + l.id + '">' + esc(l.id) + ' · ' + esc(l.short || l.title) + '</button>';
  }
  return h;
}

const BOOK_RE = /\b(Example|Figure|Table|Exercise) (\d+\.\d+)\b/g;
function bookKeys(src) {
  const B = window.BOOK || { refs: {} }, out = [];
  String(src || '').replace(BOOK_RE, (m) => { if (B.refs[m] && !out.includes(m)) out.push(m); return m; });
  return out;
}
function bookBox(item, compact) {
  const B = window.BOOK; if (!B || !item) return '';
  const keys = bookKeys(item.source); if (!keys.length) return '';
  const shown = new Set();
  const parts = keys.map(k => {
    const r = B.refs[k];
    const figs = (r.figs || []).filter(f => B.figs[f] && !shown.has(f));
    figs.forEach(f => shown.add(f));
    return `<div class="bookref-item"><div class="bookref-head"><strong>${esc(k)}</strong> · ${esc(r.sec)} · book p. ${r.page} <span class="muted">(PDF p. ${r.pdf})</span></div>${r.look ? `<div class="bookref-look">${r.look}</div>` : ''}${figs.map(f => { const F = B.figs[f]; return `<figure class="bookfig"><img src="${F.src}" alt="${esc(f)} from Modern Robotics" loading="lazy"><figcaption><strong>${esc(f)}</strong> (book p. ${F.page}, PDF p. ${F.pdf}). ${F.cap}<br><span class="bookfig-credit">From K. M. Lynch and F. C. Park, <em>Modern Robotics: Mechanics, Planning, and Control</em>, Cambridge University Press, 2017. Reused with citation, as the authors permit.</span></figcaption></figure>`; }).join('')}</div>`;
  });
  const label = keys.map(k => `${k} (p. ${B.refs[k].page})`).join(', ');
  return `<details class="bookref${compact ? ' compact' : ''}"><summary>📖 In the book: ${esc(label)}</summary>${item.bookNote ? `<div class="bookref-note">${item.bookNote}</div>` : ''}${parts.join('')}<div class="hint">Page numbers are the printed book pages. The PDF page is for MR-preprint.pdf (May 2017 preprint).</div></details>`;
}

function sourceTag(c) {
  if (!store.settings.showSource || !c.source) return '';
  return '<span class="badge">' + esc(c.source) + '</span>';
}

function typeLabel(t) {
  return { basic: 'Recall', cloze: 'Fill the gap', formula: 'Formula', explain: 'Explain', numeric: 'Calculation', list: 'List' }[t] || 'Recall';
}

/* ---------------- dashboard ---------------- */

const PLAN = [
  { label: 'Days 1–2', task: 'Configuration space + rotations', sub: 'L1 C-space and DOF · L2 rotation matrices and Euler angles', lectures: ['L1', 'L2'] },
  { label: 'Days 3–4', task: 'Transforms + forward kinematics', sub: 'L3 twists and screws · L4 Product of Exponentials', lectures: ['L3', 'L4'] },
  { label: 'Days 5–6', task: 'Velocity kinematics', sub: 'L5 Jacobians, statics, singularities and ellipsoids', lectures: ['L5'] },
  { label: 'Day 7', task: 'Optimization', sub: 'L6 derivatives, Newton-Raphson and gradient descent', lectures: ['L6'] },
  { label: 'Days 8–9', task: 'Inverse kinematics', sub: 'L7 analytic IK and numerical IK', lectures: ['L7'] },
  { label: 'Days 10–11', task: 'Trajectory generation', sub: 'L8 paths, time scaling and via points', lectures: ['L8'] },
  { label: 'Days 12–13', task: 'Mixed review + quizzes', sub: 'Official reading-list questions, weak spots, calculations', lectures: [] },
  { label: 'Final 2 days', task: 'Mock oral exams only', sub: 'Explain every key idea aloud', lectures: [] },
];

function viewDashboard() {
  const due = dueCount(), fresh = newCount(), total = DB.cards.length;
  const learned = total - fresh;
  const examDays = daysUntil(store.settings.examDate);
  const streak = store.stats.streak.current || 0;
  const accuracy = store.stats.reviews ? Math.round(100 * store.stats.correct / store.stats.reviews) : 0;

  const nextPlan = PLAN.find(p => !p.lectures.length || p.lectures.reduce((a, l) => a + lectureMastery(l), 0) / p.lectures.length < 0.7) || PLAN[PLAN.length - 1];

  return `
  <div class="stack" style="gap:1.1rem">
    <section class="hero">
      <div class="row-between" style="align-items:flex-start">
        <div>
          <div class="row" style="gap:.45rem;margin-bottom:.5rem">
            <span class="badge accent">AIS4104 · Robotics</span>
            ${examDays !== null ? `<span class="badge ${examDays < 0 ? 'bad' : examDays <= 7 ? 'warn' : 'good'}">${examDays < 0 ? 'Exam date passed' : examDays + ' days to exam'}</span>` : ''}
            ${streak ? `<span class="badge gold">🔥 ${streak}-day streak</span>` : ''}
          </div>
          <h1>Your exam trainer</h1>
          <p class="lead">Preparation for AIS4104: configuration space, rigid-body motions, forward and velocity kinematics, optimization, inverse kinematics and trajectory generation — with every reading-list quiz covered.</p>
        </div>
        <div class="stack" style="min-width:180px">
          <button class="btn btn-primary btn-lg" data-action="start-study">Start today's review</button>
          <button class="btn" data-action="nav" data-route="oral">Mock oral exam</button>
        </div>
      </div>
    </section>

    <div class="grid grid-4">
      <div class="stat accent"><div class="k">${due}</div><div class="l">Due now</div></div>
      <div class="stat"><div class="k">${fresh}</div><div class="l">New cards</div></div>
      <div class="stat good"><div class="k">${learned}</div><div class="l">Cards started</div></div>
      <div class="stat"><div class="k">${accuracy}%</div><div class="l">Review accuracy</div></div>
    </div>

    ${window.Gamify ? Gamify.dashboardPanel() : ''}

    <div class="dash-grid">
      <div class="stack">
        <section class="panel">
          <div class="panel-head">
            <div><h2>Lecture mastery</h2><div class="panel-sub">Click a lecture to browse its notes.</div></div>
            <span class="badge">${Math.round(overallMastery() * 100)}% overall</span>
          </div>
          <div class="lecture-grid">
            ${DB.lectures.map(l => {
              const m = lectureMastery(l.id);
              const lc = (cardsByLecture[l.id] || []).length;
              const d = (cardsByLecture[l.id] || []).filter(c => isDue(c.id)).length;
              return `<div class="lecture-card" data-action="ref-lecture" data-lecture="${l.id}">
                <div class="lc-top"><span class="lc-title">${esc(l.id)} · ${esc(l.short || l.title)}</span><span class="badge ${m > .7 ? 'good' : m > .3 ? 'warn' : ''}">${Math.round(m * 100)}%</span></div>
                <div class="progress ${m > .7 ? 'good' : ''}"><span style="width:${Math.round(m * 100)}%"></span></div>
                <div class="lc-meta"><span>${lc} cards</span><span>${d} due</span></div>
              </div>`;
            }).join('')}
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div><h2>Suggested 3-week plan</h2><div class="panel-sub">Follow it in order, or jump to what you need.</div></div></div>
          ${PLAN.map(p => {
            const m = p.lectures.length ? p.lectures.reduce((a, l) => a + lectureMastery(l), 0) / p.lectures.length : 0;
            const done = p.lectures.length && m > 0.7;
            return `<div class="plan-day ${done ? 'done' : ''}">
              <div class="pd-num">${esc(p.label)}</div>
              <div><div class="pd-task">${esc(p.task)}</div><div class="pd-sub">${esc(p.sub)}</div></div>
              ${p.lectures.length ? `<button class="btn btn-sm" data-action="plan-study" data-lectures="${p.lectures.join(',')}">${done ? 'Review' : 'Study'}</button>` : `<button class="btn btn-sm" data-action="nav" data-route="oral">Mock oral exam</button>`}
            </div>`;
          }).join('')}
        </section>
      </div>

      <div class="stack">
        <section class="panel">
          <div class="panel-head"><h2>Quick start</h2></div>
          <div class="quick-actions">
            <button class="quick-action" data-action="start-study"><span class="qa-ico">🃏</span><span class="qa-title">Flashcards</span><span class="qa-sub">Spaced repetition</span></button>
            <button class="quick-action" data-action="nav" data-route="quiz"><span class="qa-ico">✅</span><span class="qa-title">Quiz</span><span class="qa-sub">MCQ + calculations</span></button>
            <button class="quick-action" data-action="nav" data-route="oral"><span class="qa-ico">🎤</span><span class="qa-title">Mock oral exam</span><span class="qa-sub">Timed Q&amp;A</span></button>
            <button class="quick-action" data-action="nav" data-route="reference"><span class="qa-ico">📚</span><span class="qa-title">Reference</span><span class="qa-sub">Notes + formulas</span></button>
          </div>
        </section>

        <section class="panel accent">
          <div class="panel-head"><h2>Today's focus</h2></div>
          <p style="font-size:1.02rem;font-weight:700;margin-bottom:.25rem">${esc(nextPlan.task)}</p>
          <p class="muted" style="font-size:.88rem">${esc(nextPlan.sub)}</p>
          ${nextPlan.lectures.length ? `<button class="btn btn-primary btn-block" data-action="plan-study" data-lectures="${nextPlan.lectures.join(',')}">Study this block</button>` : `<button class="btn btn-primary btn-block" data-action="nav" data-route="oral">Start a mock oral exam</button>`}
        </section>

        <section class="panel">
          <div class="panel-head"><h2>How to use it</h2></div>
          <ol style="font-size:.88rem;color:var(--muted);margin:0;padding-left:1.1em">
            <li><strong>Read</strong> the lecture notes in Reference.</li>
            <li><strong>Recall</strong> with flashcards — grade honestly.</li>
            <li><strong>Apply</strong> with quizzes and calculation drills.</li>
            <li><strong>Speak</strong> in the oral simulator; use the rubric.</li>
            <li><strong>Review</strong> weak spots daily.</li>
          </ol>
        </section>
      </div>
    </div>
  </div>`;
}

/* ---------------- study ---------------- */

function studySetupView() {
  const sel = studySetup.lectures;
  const pool = DB.cards.filter(c => !sel || !sel.length || sel.includes(c.lecture));
  const due = pool.filter(c => isDue(c.id)).length;
  const fresh = pool.filter(c => isNew(c.id)).length;
  const learned = pool.length - due - fresh;
  const newLimit = studySetup.newLimit ?? store.settings.newPerDay;
  const reviewLimit = studySetup.reviewLimit ?? store.settings.reviewPerDay;

  return `<div class="study-shell stack">
    <section class="panel pad-lg">
      <div class="panel-head"><div><h1 style="margin:0">Flashcards</h1><div class="panel-sub">Retrieval practice with SM-2 spaced repetition. Grade yourself honestly; the schedule does the rest.</div></div></div>
      <div class="grid grid-4" style="margin-bottom:1rem">
        <div class="stat accent"><div class="k">${due}</div><div class="l">Due in selection</div></div>
        <div class="stat"><div class="k">${fresh}</div><div class="l">New in selection</div></div>
        <div class="stat"><div class="k">${learned}</div><div class="l">Learned, not due</div></div>
        <div class="stat good"><div class="k">${store.stats.streak.current || 0}</div><div class="l">Day streak</div></div>
      </div>
      <h3>Lecture filter</h3>
      <div class="row" style="margin-bottom:1rem">${lectureChips(sel, 'study-filter')}</div>
      <div class="grid grid-2">
        <div class="field"><label for="newLimit">New cards this session</label><input id="newLimit" type="number" min="0" max="200" value="${newLimit}"></div>
        <div class="field"><label for="reviewLimit">Review cards this session</label><input id="reviewLimit" type="number" min="0" max="500" value="${reviewLimit}"></div>
      </div>
      <div class="field" style="margin:.2rem 0 .6rem"><label class="row" style="gap:.5rem;font-weight:600"><input type="checkbox" id="practiceAll" ${studySetup.practice ? 'checked' : ''}> Practice everything — all cards (new, due and learned), shuffled. Schedules untouched; repeat as often as you like.</label></div>
      <button class="btn btn-primary btn-lg btn-block" data-action="start-study-filtered">Start session</button>
      <p class="hint center" style="margin-top:.6rem">${studySetup.practice ? 'Practice mode is on: the session uses the whole selection and ignores the limits above. Grading never changes any schedule.' : due + fresh ? 'When due and new cards run out, the session continues with learned cards — passes keep their schedule, Again reschedules.' : 'Nothing due or new right now — the session will practice your learned cards early, or tick Practice everything to drill the whole deck. Passes keep their schedule, Again reschedules.'}<br>Keyboard: <span class="kbd">Space</span> reveal · <span class="kbd">1</span>–<span class="kbd">4</span> grade</p>
    </section>
  </div>`;
}

function viewStudy() {
  if (!session) return studySetupView();
  if (session.index >= session.queue.length) return sessionSummaryView();

  const hist = Array.isArray(session.history) ? session.history : [];
  const vb = Math.min(session.viewBack || 0, hist.length), he = vb ? hist[hist.length - vb] : null;
  const card = he ? cardById[he.id] : cardById[session.queue[session.index]];
  if (!card) { if (he) { session.viewBack = 0; return viewStudy(); } session.index++; return viewStudy(); }
  const V = he ? { revealed: true, numericChecked: he.numericChecked, numericCorrect: he.numericCorrect } : session;
  const lec = lectureById[card.lecture];
  const pct = Math.round(100 * session.index / session.queue.length);

  let front = `<div class="fc-front">${card.front}</div>`;
  let body = '';
  let actions = '';

  if (!V.revealed) {
    if (card.type === 'numeric') {
      body = `<div class="numeric-box">
        <input id="numericAnswer" type="text" inputmode="text" placeholder="e.g. 0.33, 1/3 or sqrt(2)/2" autocomplete="off">
        ${card.unit ? `<span class="badge">${esc(card.unit)}</span>` : ''}
        <button class="btn btn-primary" data-action="check-numeric">Check</button>
      </div>`;
      if (card.hint) body += `<p class="hint" style="margin-top:.5rem">Hint: ${esc(card.hint)}</p>`;
    } else {
      actions = `<div class="fc-actions"><button class="btn btn-primary btn-lg" data-action="reveal">${card.type === 'explain' ? 'Reveal model answer' : 'Show answer'}</button></div>`;
    }
  } else {
    if (card.type === 'numeric' && V.numericChecked) {
      body += `<div class="feedback ${V.numericCorrect ? 'ok' : 'no'}">${V.numericCorrect ? 'Correct.' : 'Not quite.'} Correct answer: <strong>${esc(String(card.answer))}${card.unit ? ' ' + esc(card.unit) : ''}</strong></div>`;
    }
    body += `<div class="fc-back">${card.back || ''}${card.solution ? `<div class="formula left" style="margin-top:.7rem">${card.solution}</div>` : ''}</div>`;
    if (card.type === 'explain' && Array.isArray(card.rubric) && card.rubric.length) {
      body += `<div style="margin-top:.9rem"><div class="tiny muted" style="font-weight:800;text-transform:uppercase;letter-spacing:.06em;margin-bottom:.3rem">Did you say…</div><ul class="rubric">${card.rubric.map((r, i) => `<li><input type="checkbox" id="rub-${i}"><label for="rub-${i}">${r}</label></li>`).join('')}</ul></div>`;
    }
    if (card.explanation) body += `<div class="explanation"><strong>Why:</strong> ${card.explanation}</div>`;
    body = `<div class="fc-answer ${session.blurred ? 'is-blurred' : ''}"><div class="fc-answer-inner" ${session.blurred ? 'aria-hidden="true"' : ''}>${body}</div>${session.blurred ? '<button class="btn btn-sm fc-unblur" data-action="toggle-blur">👁 Click to unblur</button>' : ''}</div>`;
    actions = `<div class="fc-actions"><div class="fc-blurbar"><span>${session.blurred ? 'Practising from memory: answer blurred' : 'Want to say it again from memory?'}</span><button class="btn btn-sm ${session.blurred ? 'btn-primary' : 'btn-ghost'}" data-action="toggle-blur" title="Keyboard: B">${session.blurred ? 'Unblur answer' : 'Blur answer'} <kbd>B</kbd></button></div><div class="grade-row">
      <button class="grade-btn g0 ${he && he.grade === 0 ? 'chosen' : ''}" data-action="grade" data-grade="0">Again<small>${he && he.grade === 0 ? '✓ your grade' : previewLabel(card.id, 0)}</small></button>
      <button class="grade-btn g1 ${he && he.grade === 1 ? 'chosen' : ''}" data-action="grade" data-grade="1">Hard<small>${he && he.grade === 1 ? '✓ your grade' : previewLabel(card.id, 1)}</small></button>
      <button class="grade-btn g2 ${he && he.grade === 2 ? 'chosen' : ''}" data-action="grade" data-grade="2">Good<small>${he && he.grade === 2 ? '✓ your grade' : previewLabel(card.id, 2)}</small></button>
      <button class="grade-btn g3 ${he && he.grade === 3 ? 'chosen' : ''}" data-action="grade" data-grade="3">Easy<small>${he && he.grade === 3 ? '✓ your grade' : previewLabel(card.id, 3)}</small></button>
    </div></div>`;
  }

  return `<div class="study-shell">
    <div class="study-top">
      <button class="btn btn-sm btn-ghost" data-action="end-session">✕ End</button>
      <button class="btn btn-sm btn-ghost" data-action="prev-card" ${vb < hist.length ? '' : 'disabled'} title="Look at the previous card (keyboard ←)">← Previous</button>
      ${vb ? `<button class="btn btn-sm btn-primary" data-action="next-card" title="Back towards your current card (keyboard →)">Next →</button>` : ''}
      <div class="study-progress"><div class="progress"><span style="width:${pct}%"></span></div></div>
      <span class="badge">${vb ? `${session.index - vb + 1} / ${session.queue.length} · looking back` : `${session.index + 1} / ${session.queue.length}`}</span>
    </div>
    <div class="flashcard">
      <div class="fc-meta">
        <span class="badge accent">${esc(card.lecture)} · ${esc(lec ? (lec.short || lec.title) : '')}</span>
        <span class="badge">${typeLabel(card.type)}</span>
        ${card.difficulty ? `<span class="badge ${card.difficulty === 3 ? 'bad' : card.difficulty === 2 ? 'warn' : 'good'}">${'●'.repeat(card.difficulty)}</span>` : ''}
        ${sourceTag(card)}
      </div>
      ${front}
      ${bookBox(card)}
      ${body}
      ${actions}
    </div>
    <p class="hint center" style="margin-top:.8rem">${he ? `Looking back: you graded this card <strong>${GRADE_LABELS.card[he.grade]}</strong>. Press another grade to change it, or Next → to go on.` : session.practice ? 'Practice mode — grading never changes the card\'s schedule. Again brings it back once more this session.' : session.relearned.has(card.id) ? 'Relearning — this card will return once more.' : session.ahead && session.ahead.has(card.id) ? 'Practice ahead — not due yet. Passing keeps its schedule; Again reschedules it.' : 'Answer out loud before revealing. That is what the oral exam asks for.'}</p>
  </div>`;
}

function sessionSummaryView() {
  if (window.Gamify) Gamify.onStudySession(session);
  const total = session.results.length;
  const good = session.results.filter(g => g > 0).length;
  if (session.sid && !session.recorded) { session.recorded = true; endSessionRecord(session.sid, { reviewed: total, recalled: good }); }
  const pct = total ? Math.round(100 * good / total) : 0;
  const mins = Math.max(1, Math.round((now() - session.started) / MIN));
  return `<div class="study-shell">
    <div class="session-summary panel pad-lg">
      <div class="big-score">${pct}%</div>
      <h2 style="margin-top:.4rem">Session complete</h2>
      <p class="muted">${good} of ${total} recalled · ${mins} min · ${dueCount()} cards now due overall</p>
      <div class="grid grid-3" style="margin:1.2rem 0">
        <div class="stat good"><div class="k">${good}</div><div class="l">Recalled</div></div>
        <div class="stat bad"><div class="k">${total - good}</div><div class="l">To relearn</div></div>
        <div class="stat accent"><div class="k">${store.stats.streak.current || 0}</div><div class="l">Day streak</div></div>
      </div>
      <div class="row" style="justify-content:center">
        <button class="btn btn-primary" data-action="new-session">Finish session</button>
        <button class="btn" data-action="nav" data-route="dashboard">Dashboard</button>
        <button class="btn" data-action="nav" data-route="oral">Mock oral exam</button>
      </div>
    </div>
  </div>`;
}

function prevCard() {
  if (!session || !Array.isArray(session.history)) return;
  const vb = session.viewBack || 0; if (vb >= session.history.length) return;
  session.viewBack = vb + 1; session.blurred = false; render();
}
function nextCard() {
  if (!session || !session.viewBack) return;
  session.viewBack--; session.blurred = false; render();
}
// change the grade of a card you looked back at; only that card's schedule is recomputed
function regrade(grade) {
  const H = session.history, k = H.length - session.viewBack, he = H[k]; if (!he) return;
  if (he.grade === grade) { nextCard(); return; }
  const old = he.grade; he.grade = grade;
  if ((grade > 0) !== (old > 0)) store.stats.correct += grade > 0 ? 1 : -1;
  if (he.resIdx != null && he.resIdx < session.results.length) session.results[he.resIdx] = grade;
  if (he.logEntry) { he.logEntry.grade = grade; he.logEntry.label = GRADE_LABELS.card[grade]; he.logEntry.regradedFrom = old; }
  // Practice mode never touches schedules. Practice-ahead cards keep
  // their schedule on passes; switching to Again opts them back into
  // normal scheduling.
  const practiceCard = !!session.practice;
  const aheadCard = !practiceCard && !!(session.ahead && session.ahead.has(he.id));
  if (aheadCard && grade === 0) session.ahead.delete(he.id);
  if (practiceCard) {
    // practice mode: schedules are never touched, nothing to replay
  } else if (aheadCard && old > 0 && grade > 0) {
    // pass → pass on a practice card: schedule stays untouched
  } else {
    // replay this card's grades from this point on
    let st0 = he.srs ? { ...he.srs } : { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, last: 0 };
    for (let i = k; i < H.length; i++) if (H[i].id === he.id) { H[i].srs = i === k ? he.srs : { ...st0 }; st0 = computeNext(st0, H[i].grade); }
    store.srs[he.id] = st0;
  }
  // the extra in-session repeat follows the Again grade
  const later = () => session.queue.lastIndexOf(he.id) >= session.index;
  if (old === 0 && he.relearn && later()) { session.queue.splice(session.queue.lastIndexOf(he.id), 1); session.relearned.delete(he.id); he.relearn = false; }
  else if (grade === 0 && !session.relearned.has(he.id)) { session.relearned.add(he.id); session.queue.push(he.id); he.relearn = true; }
  save();
  toast(`Changed to ${GRADE_LABELS.card[grade]}.`);
  nextCard();
}

function toggleBlur() {
  if (!session || !(session.revealed || session.viewBack)) return;
  session.blurred = !session.blurred;
  render();
}

function revealCard() {
  if (!session) return;
  session.revealed = true;
  render();
}

function checkNumeric() {
  if (!session) return;
  const card = cardById[session.queue[session.index]];
  const inp = $('#numericAnswer');
  const raw = inp ? inp.value.trim() : '';
  const val = parseAnswer(raw);
  if (raw && !Number.isFinite(val)) { toast('Could not read that answer. Use a number, a fraction like 1/3, or e.g. sqrt(2)/2.'); return; }
  const tol = card.tolerance != null ? card.tolerance : Math.max(Math.abs(card.answer) * 0.01, 1e-9);
  session.numericChecked = true;
  session.numericCorrect = Number.isFinite(val) && Math.abs(val - card.answer) <= tol;
  session.numericGiven = raw;
  session.revealed = true;
  render();
}

function doGrade(grade) {
  if (!session) return;
  if (session.viewBack) { regrade(grade); return; }
  const id = session.queue[session.index];
  const card = cardById[id] || {};
  const rub = $$('input[id^="rub-"]');
  const before = store.srs[id] ? { ...store.srs[id] } : null;
  // Practice mode and practice-ahead cards: a pass keeps the existing
  // schedule; in practice mode Again only repeats the card in-session.
  const practiceCard = !!session.practice;
  const aheadCard = !practiceCard && !!(session.ahead && session.ahead.has(id));
  const practicePass = practiceCard || (aheadCard && grade > 0);
  if (aheadCard && grade === 0) session.ahead.delete(id);
  const after = practicePass ? (before || { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, last: 0 }) : computeNext(before || { ease: 2.5, interval: 0, reps: 0, lapses: 0, due: 0, last: 0 }, grade);
  const entry = {
    kind: 'card', sid: session.sid || null, id, lecture: card.lecture, type: card.type,
    grade, label: GRADE_LABELS.card[grade], isNew: !before, repeat: session.relearned.has(id),
    ms: session.cardStart ? now() - session.cardStart : null,
    interval: after.interval, due: after.due, ease: Math.round(after.ease * 100) / 100, lapses: after.lapses,
  };
  if (card.type === 'numeric' && session.numericChecked) { entry.answer = session.numericGiven; entry.correct = !!session.numericCorrect; }
  if (rub.length) { entry.rubricTicked = rub.map((x, i) => x.checked ? i : -1).filter(i => i >= 0); entry.rubricTotal = rub.length; }
  if (practicePass) entry.practice = true;
  if (!Array.isArray(session.history)) session.history = [];
  session.history.push({ id, grade, resIdx: session.results.length,
    relearn: grade === 0 && !session.relearned.has(id), numericChecked: !!session.numericChecked, numericCorrect: session.numericCorrect, numericGiven: session.numericGiven });
  if (session.history.length > 100) session.history.shift();
  logEvent(entry);
  session.history[session.history.length - 1].logEntry = store.log[store.log.length - 1];
  gradeCard(id, grade, { keepSchedule: practicePass });
  session.results.push(grade);
  if (grade === 0 && !session.relearned.has(id)) {
    session.relearned.add(id);
    session.queue.push(id);
  }
  session.index++;
  session.revealed = false;
  session.blurred = false;
  session.numericChecked = false;
  session.numericCorrect = null;
  session.cardStart = now();
  render();
}

/* ---------------- quiz ---------------- */

let quiz = null;
let quizSetup = { lectures: null, count: 10, type: 'mixed', order: 'random' };

function viewQuiz() {
  if (!quiz) return quizSetupView();
  if (quiz.index >= quiz.questions.length) return quizSummaryView();
  return quizQuestionView();
}

function quizSetupView() {
  const sel = quizSetup.lectures;
  const pool = DB.quiz.filter(q => (!sel || !sel.length || sel.includes(q.lecture)) && (quizSetup.type === 'mixed' || q.type === quizSetup.type));
  return `<div class="quiz-shell stack">
    <section class="panel pad-lg">
      <div class="panel-head"><div><h1 style="margin:0">Quiz</h1><div class="panel-sub">Multiple choice and calculation drills, with instant explanations.</div></div></div>
      <h3>Lecture filter</h3>
      <div class="row" style="margin-bottom:1rem">${lectureChips(sel, 'quiz-filter')}</div>
      <div class="grid grid-2">
        <div class="field"><label for="quizCount">Questions</label>
          <select id="quizCount">${[5, 10, 15, 20, 30, 40].map(n => `<option value="${n}" ${n === quizSetup.count ? 'selected' : ''}>${n}</option>`).join('')}</select>
        </div>
        <div class="field"><label for="quizType">Type</label>
          <select id="quizType">
            <option value="mixed" ${quizSetup.type === 'mixed' ? 'selected' : ''}>Mixed</option>
            <option value="mcq" ${quizSetup.type === 'mcq' ? 'selected' : ''}>Multiple choice</option>
            <option value="numeric" ${quizSetup.type === 'numeric' ? 'selected' : ''}>Calculations</option>
          </select>
        </div>
      </div>
      <div class="field" style="margin:.2rem 0 .6rem"><label class="row" style="gap:.5rem;font-weight:600"><input type="checkbox" id="quizTheme" ${quizSetup.order === 'theme' ? 'checked' : ''}> Theme by theme (L1 → L8) instead of random order</label></div>
      <p class="hint" style="margin-bottom:1rem">${pool.length} questions available in this selection. Multiple-choice options are shuffled, and calculation questions draw a random numeric variant.</p>
      <button class="btn btn-primary btn-lg btn-block" data-action="start-quiz" ${pool.length ? '' : 'disabled'}>Start quiz</button>
    </section>
  </div>`;
}

// Present MCQ options in random order so the answer position gives nothing away.
// order[i] = original index of the option shown at position i; logs keep original indices.
function shuffleOptions(q) {
  if (q.type !== 'mcq' || !Array.isArray(q.options)) return q;
  const order = shuffle(q.options.map((_, i) => i));
  return Object.assign({}, q, { options: order.map(i => q.options[i]), answer: order.indexOf(q.answer), order });
}

// Shuffle MCQ options; give calculation questions a random numeric variant when available.
function prepareQuizQuestion(q) {
  if (q.type === 'mcq') return shuffleOptions(q);
  if (q.type === 'numeric' && window.NUMERIC_VARIANTS && Array.isArray(window.NUMERIC_VARIANTS[q.id]) && window.NUMERIC_VARIANTS[q.id].length) {
    const variants = window.NUMERIC_VARIANTS[q.id];
    const v = variants[Math.floor(Math.random() * variants.length)];
    return { ...q, question: v.question, numeric: v.numeric, explanation: v.explanation || q.explanation, source: v.source || q.source };
  }
  return q;
}

function startQuiz() {
  const sel = quizSetup.lectures;
  const pool = DB.quiz.filter(q => (!sel || !sel.length || sel.includes(q.lecture)) && (quizSetup.type === 'mixed' || q.type === quizSetup.type));
  let qs = shuffle(pool).slice(0, quizSetup.count).map(prepareQuizQuestion);
  if (quizSetup.order === 'theme') { const li = (q) => { const k = (window.LECTURES || []).findIndex(l => l.id === q.lecture); return k < 0 ? 99 : k; }, ix = (q) => DB.quiz.findIndex(d => d.id === q.id); qs = qs.slice().sort((a, b) => li(a) - li(b) || ix(a) - ix(b)); }
  if (!qs.length) { toast('No questions in that selection.'); return; }
  quiz = { questions: qs, index: 0, selected: null, checked: false, answers: [], started: now(), recorded: false, qStart: now() };
  quiz.sid = beginSessionRecord('quiz', { lectures: sel && sel.length ? sel : null, settings: { count: quizSetup.count, type: quizSetup.type, order: quizSetup.order }, planned: qs.length });
  navigate('quiz');
}

function quizQuestionView() {
  const q = quiz.questions[quiz.index];
  const pct = Math.round(100 * quiz.index / quiz.questions.length);
  let body = '';
  if (q.type === 'numeric') {
    body = `<div class="numeric-box">
      ${quiz.checked
        ? `<input id="quizNumeric" type="text" class="locked ${quiz.lastCorrect ? 'ok' : 'no'}" value="${esc(quiz.lastRaw || '')}" disabled aria-label="Your answer (locked)"><span class="lock-note">🔒 Answer locked</span>`
        : `<input id="quizNumeric" type="text" inputmode="text" placeholder="e.g. 0.33, 1/3 or sqrt(2)/2" autocomplete="off" value="${esc(quiz.lastRaw || '')}">`}
      ${(q.numeric && q.numeric.unit) || q.unit ? `<span class="badge">${esc((q.numeric && q.numeric.unit) || q.unit)}</span>` : ''}
      ${quiz.checked ? '' : '<button class="btn btn-primary" data-action="quiz-submit">Submit</button>'}
    </div>`;
  } else {
    body = `<div class="quiz-options">${q.options.map((o, i) => {
      let cls = 'quiz-option';
      if (quiz.checked) {
        if (i === q.answer) cls += ' correct';
        else if (i === quiz.selected) cls += ' wrong';
      } else if (i === quiz.selected) cls += ' selected';
      return `<button type="button" class="${cls}" data-action="quiz-select" data-index="${i}" ${quiz.checked ? 'disabled' : ''}><span class="qo-key">${'ABCDEFGH'[i]}</span><span class="qo-text">${o}</span></button>`;
    }).join('')}</div>`;
  }
  const allDone = quizAllAnswered();
  const onlyOpen = !quiz.checked && quiz.questions.every((_, i) => i === quiz.index || quizAnswered(i));
  const nextLabel = quiz.checked ? (allDone ? 'See results' : 'Next question') : 'Skip for now ›';
  const showNext = !onlyOpen;
  const main = quiz.checked ? '' : (q.type === 'numeric' ? '' : `<button class="btn btn-primary" data-action="quiz-submit" ${quiz.selected === null ? 'disabled' : ''}>Submit</button>`);
  const actions = `<div class="quiz-nav-row">${quiz.index > 0 ? '<button class="btn btn-ghost" data-action="quiz-prev">‹ Previous</button>' : '<span></span>'}<span class="row">${main}${showNext ? `<button class="btn ${quiz.checked ? 'btn-primary' : 'btn-ghost'}" data-action="quiz-next">${nextLabel}</button>` : ''}</span></div>`;
  const segs = quiz.questions.map((qq, i) => {
    const r = i === quiz.index ? { checked: quiz.checked, correct: quiz.lastCorrect, seen: true } : ((quiz.rec && quiz.rec[i]) || {});
    const st = r.checked ? (r.correct ? 'ok' : 'no') : (r.seen ? 'seen' : '');
    const label = 'Question ' + (i + 1) + (r.checked ? (r.correct ? ', correct' : ', wrong') : (r.seen ? ', skipped' : ''));
    return `<button type="button" class="qseg ${st} ${i === quiz.index ? 'cur' : ''}" data-action="quiz-go" data-index="${i}" title="${label}" aria-label="${label}"></button>`;
  }).join('');

  return `<div class="quiz-shell">
    <div class="study-top"><button class="btn btn-sm btn-ghost" data-action="quit-quiz">✕ End</button><div class="qnav">${segs}</div><span class="badge">${quiz.index + 1} / ${quiz.questions.length}</span></div>
    <div class="panel pad-lg">
      <div class="fc-meta"><span class="badge accent">${esc(q.lecture)}</span><span class="badge">${q.type === 'numeric' ? 'Calculation' : 'Multiple choice'}</span>${sourceTag(q)}</div>
      <div class="quiz-question">${q.question}</div>
      ${bookBox(q)}
      ${body}
      ${quiz.checked ? `<div class="explanation"><strong>${quiz.lastCorrect ? 'Correct.' : 'Not quite.'}</strong> ${q.type === 'numeric' && quiz.lastRaw ? `You entered <code>${esc(quiz.lastRaw)}</code> = ${esc(String(+parseAnswer(quiz.lastRaw).toPrecision(4)))}. ` : ''}${q.explanation || ''}</div>` : ''}
      ${actions}
    </div>
  </div>`;
}

function submitQuiz() {
  if (!quiz || quiz.checked) return;
  const q = quiz.questions[quiz.index];
  let correct = false;
  let given = null;
  if (q.type === 'numeric') {
    const inp = $('#quizNumeric');
    const raw = inp ? inp.value.trim() : '';
    given = parseAnswer(raw);
    if (raw && !Number.isFinite(given)) { toast('Could not read that answer. Use a number, a fraction like 1/3, or e.g. sqrt(2)/2.'); return; }
    quiz.lastRaw = raw;
    const tol = q.numeric && q.numeric.tolerance != null ? q.numeric.tolerance : Math.max(Math.abs(q.numeric ? q.numeric.value : 0) * 0.01, 1e-9);
    const target = q.numeric ? q.numeric.value : NaN;
    correct = Number.isFinite(given) && Math.abs(given - target) <= tol;
  } else {
    given = quiz.selected;
    correct = given === q.answer;
  }
  quiz.checked = true;
  quiz.lastCorrect = correct;
  quiz.answers.push({ id: q.id, correct, given });
  if (window.Gamify) Gamify.onQuizAnswer(q, correct);
  logEvent({
    kind: 'quiz', sid: quiz.sid || null, id: q.id, lecture: q.lecture, type: q.type,
    chosen: q.type === 'numeric' ? (Number.isFinite(given) ? given : null) : (q.order && given != null ? q.order[given] : given),
    answer: q.type === 'numeric' ? (q.numeric ? q.numeric.value : null) : (q.order ? q.order[q.answer] : q.answer),
    typed: q.type === 'numeric' ? (quiz.lastRaw || null) : undefined,
    correct, ms: quiz.qStart ? now() - quiz.qStart : null,
  });
  quizStash();
  save();
  render();
}

// Per-question state so the quiz can move back and forth: quiz.rec[i] = { selected, checked, correct, raw, seen }
function quizStash() {
  if (!quiz || quiz.index >= quiz.questions.length) return;
  quiz.rec = quiz.rec || {};
  let raw = quiz.lastRaw || '';
  if (!quiz.checked) { const inp = $('#quizNumeric'); if (inp) raw = inp.value; }
  quiz.rec[quiz.index] = { selected: quiz.selected, checked: !!quiz.checked, correct: quiz.checked ? !!quiz.lastCorrect : null, raw, seen: true };
}
function quizGo(i) {
  if (!quiz) return;
  const n = quiz.questions.length; i = Math.max(0, Math.min(n - 1, i));
  quizStash(); quiz.index = i;
  const r = (quiz.rec && quiz.rec[i]) || {};
  quiz.selected = r.selected != null ? r.selected : null;
  quiz.checked = !!r.checked; quiz.lastCorrect = r.checked ? r.correct : null; quiz.lastRaw = r.raw || '';
  quiz.qStart = now();
  render();
}
function quizAnswered(i) { return i === quiz.index ? !!quiz.checked : !!(quiz.rec && quiz.rec[i] && quiz.rec[i].checked); }
function quizAllAnswered() { return quiz.questions.every((_, i) => quizAnswered(i)); }
function nextQuiz() {
  const n = quiz.questions.length;
  if (quiz.index + 1 < n) { quizGo(quiz.index + 1); return; }
  const open = quiz.questions.findIndex((_, i) => !quizAnswered(i));
  if (open >= 0 && open !== quiz.index) { quizGo(open); return; }
  if (open < 0) { quizStash(); quiz.index = n; render(); }
}

function quizSummaryView() {
  const total = quiz.answers.length;
  const correct = quiz.answers.filter(a => a.correct).length;
  const pct = total ? Math.round(100 * correct / total) : 0;
  const wrong = quiz.answers.filter(a => !a.correct).map(a => quiz.questions.find(q => q.id === a.id)).filter(Boolean);
  if (!quiz.recorded) {
    store.stats.quizzes.unshift({ date: now(), total, correct, pct, sid: quiz.sid || null });
    if (quiz.sid) endSessionRecord(quiz.sid, { answered: total, correct, pct });
    store.stats.quizzes = store.stats.quizzes.slice(0, 60);
    save();
    quiz.recorded = true;
    if (window.Gamify) Gamify.onQuizComplete(quiz);
  }
  return `<div class="quiz-shell">
    <div class="panel pad-lg">
      <div class="center"><div class="big-score">${pct}%</div><h2 style="margin-top:.4rem">Quiz complete</h2><p class="muted">${correct} of ${total} correct</p></div>
      ${wrong.length ? `<h3 style="margin-top:1.2rem">Review these</h3>${wrong.map(q => `<div class="concept"><div class="c-term">${q.question}</div><div class="c-why">${q.explanation || ''}</div><div class="c-src">${esc(q.lecture)} ${q.source ? '· ' + esc(q.source) : ''}</div>${bookBox(q, true)}</div>`).join('')}` : '<p class="center muted" style="margin-top:1rem">Perfect score. Move to the oral simulator.</p>'}
      <div class="row" style="justify-content:center;margin-top:1.2rem">
        <button class="btn btn-primary" data-action="restart-quiz">Finish quiz</button>
        <button class="btn" data-action="nav" data-route="oral">Mock oral exam</button>
        <button class="btn" data-action="nav" data-route="dashboard">Dashboard</button>
      </div>
    </div>
  </div>`;
}

/* ---------------- oral ---------------- */

let oral = null;
let oralSetup = { lectures: null, count: 6, projectOnly: false, order: 'random' };
// remember the setup screens (filters, counts) across tabs and reloads, even before Start is pressed
const SETUP_KEY = 'robotics_trainer_setups';
try { const sv = JSON.parse(localStorage.getItem(SETUP_KEY) || 'null'); if (sv) { Object.assign(studySetup, sv.study || {}); Object.assign(quizSetup, sv.quiz || {}); Object.assign(oralSetup, sv.oral || {}); } } catch (e) {}
function saveSetups() { try { localStorage.setItem(SETUP_KEY, JSON.stringify({ study: studySetup, quiz: quizSetup, oral: oralSetup })); } catch (e) {} }
function setupInput(e) {
  const t = e.target; if (!t || !t.id) return;
  const num = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : null; };
  let rerender = false;
  switch (t.id) {
    case 'practiceAll': studySetup.practice = t.checked; rerender = e.type === 'change'; break;
    case 'newLimit': studySetup.newLimit = num(t.value); break;
    case 'reviewLimit': studySetup.reviewLimit = num(t.value); break;
    case 'quizCount': quizSetup.count = num(t.value) || 10; break;
    case 'quizType': quizSetup.type = t.value; rerender = e.type === 'change'; break;
    case 'quizTheme': quizSetup.order = t.checked ? 'theme' : 'random'; break;
    case 'oralCount': oralSetup.count = num(t.value) || 6; break;
    case 'oralTheme': oralSetup.order = t.checked ? 'theme' : 'random'; break;
    case 'projectOnly': oralSetup.projectOnly = t.checked; rerender = e.type === 'change'; break;
    default: return;
  }
  saveSetups(); if (rerender) render();
}
document.addEventListener('input', setupInput);
document.addEventListener('change', setupInput);

function viewOral() {
  if (!oral) return oralSetupView();
  if (oral.index >= oral.questions.length) return oralSummaryView();
  return oralQuestionView();
}

function oralSetupView() {
  const sel = oralSetup.lectures;
  const pool = DB.oral.filter(o => (!sel || !sel.length || sel.includes(o.lecture)) && (!oralSetup.projectOnly || o.projectLink));
  return `<div class="oral-shell stack">
    <section class="panel pad-lg">
      <div class="panel-head"><div><h1 style="margin:0">Mock oral exam</h1><div class="panel-sub">A question, a timer, then the model answer and a rubric. Speak your answer out loud before revealing.</div></div></div>
      <h3>Lecture filter</h3>
      <div class="row" style="margin-bottom:1rem">${lectureChips(sel, 'oral-filter')}</div>
      <div class="grid grid-2">
        <div class="field"><label for="oralCount">Questions</label>
          <select id="oralCount">${[4, 6, 8, 10, 12].map(n => `<option value="${n}" ${n === oralSetup.count ? 'selected' : ''}>${n}</option>`).join('')}</select>
        </div>
        <div class="field"><label>Focus</label>
          <label class="row" style="gap:.5rem;font-weight:600"><input type="checkbox" id="projectOnly" ${oralSetup.projectOnly ? 'checked' : ''}> Project-linked questions only</label>
          <label class="row" style="gap:.5rem;font-weight:600;margin-top:.4rem"><input type="checkbox" id="oralTheme" ${oralSetup.order === 'theme' ? 'checked' : ''}> Theme by theme (L1 → L8) instead of random order</label>
        </div>
      </div>
      <p class="hint" style="margin-bottom:1rem">${pool.length} questions available. A 10–15 minute Q&amp;A is roughly 6–10 questions.</p>
      <button class="btn btn-primary btn-lg btn-block" data-action="start-oral" ${pool.length ? '' : 'disabled'}>Start mock oral exam</button>
    </section>
    <section class="panel">
      <h3>How to answer</h3>
      <ol style="font-size:.9rem;color:var(--muted);margin:0;padding-left:1.2em">
        <li><strong>Define</strong> the concept in one sentence.</li>
        <li><strong>Explain</strong> the mechanism or equation.</li>
        <li><strong>Connect</strong> it to a robot or assignment you have worked on.</li>
        <li><strong>Mention</strong> one limitation or trade-off.</li>
      </ol>
    </section>
  </div>`;
}

function startOral() {
  const sel = oralSetup.lectures;
  const pool = DB.oral.filter(o => (!sel || !sel.length || sel.includes(o.lecture)) && (!oralSetup.projectOnly || o.projectLink));
  let qs = shuffle(pool).slice(0, oralSetup.count);
  if (oralSetup.order === 'theme') { const li = (q) => { const k = (window.LECTURES || []).findIndex(l => l.id === q.lecture); return k < 0 ? 99 : k; }; qs = qs.slice().sort((a, b) => li(a) - li(b) || String(a.topic || '').localeCompare(String(b.topic || '')) || DB.oral.indexOf(a) - DB.oral.indexOf(b)); }
  if (!qs.length) { toast('No questions in that selection.'); return; }
  oral = { questions: qs, index: 0, results: [], started: now(), revealed: false, elapsed: 0, timerId: null, timerStart: 0, recorded: false, answer: '', followups: [] };
  oral.sid = beginSessionRecord('oral', { lectures: sel && sel.length ? sel : null, settings: { count: oralSetup.count, projectOnly: oralSetup.projectOnly, order: oralSetup.order }, planned: qs.length });
  navigate('oral');
}

function startOralTimer() {
  stopOralTimer();
  if (!oral || oral.revealed || oral.index >= oral.questions.length) return;
  oral.timerStart = Date.now() - (oral.elapsed || 0) * 1000;
  oral.timerId = setInterval(() => {
    const el = $('#oralTimer');
    if (!el) return;
    const sec = Math.floor((Date.now() - oral.timerStart) / 1000);
    oral.elapsed = sec;
    el.textContent = fmtTime(sec);
    const q = oral.questions[oral.index];
    el.classList.toggle('over', sec > (q.time || 90));
    if (sec % 5 === 0) saveLive();
  }, 250);
}

function stopOralTimer() {
  if (oral && oral.timerId) { clearInterval(oral.timerId); oral.timerId = null; }
}

function oralQuestionView() {
  const q = oral.questions[oral.index];
  const pct = Math.round(100 * oral.index / oral.questions.length);
  const lec = lectureById[q.lecture];
  let body = '';
  if (!oral.revealed) {
    body = `<div class="row" style="margin-top:1.2rem"><button class="btn btn-primary btn-lg" data-action="oral-reveal">Reveal model answer</button><span class="hint">Aim for ${Math.round((q.time || 90) / 60 * 10) / 10} min</span></div>`;
  } else {
    body = `<div class="model-answer">
      <div class="ma-label">Model answer</div>
      <div>${q.modelAnswer}</div>
      ${q.rubric && q.rubric.length ? `<div style="margin-top:.9rem"><div class="ma-label">Rubric — tick what you said</div><ul class="rubric">${q.rubric.map((r, i) => `<li><input type="checkbox" id="orub-${i}"><label for="orub-${i}">${r}</label></li>`).join('')}</ul></div>` : ''}
      ${q.followups && q.followups.length ? `<div style="margin-top:1rem"><div class="ma-label">Likely follow-ups</div>${q.followups.map((f, i) => `<details class="followup" data-fu="${i}"><summary>${f.q}</summary><div class="fu-body">${f.a}</div></details>`).join('')}</div>` : ''}
    </div>
    <div class="fc-actions"><div class="grade-row">
      <button class="grade-btn g0" data-action="oral-grade" data-grade="0">Missed<small>0</small></button>
      <button class="grade-btn g1" data-action="oral-grade" data-grade="1">Weak<small>1</small></button>
      <button class="grade-btn g2" data-action="oral-grade" data-grade="2">Good<small>2</small></button>
      <button class="grade-btn g3" data-action="oral-grade" data-grade="3">Excellent<small>3</small></button>
    </div></div>`;
  }
  return `<div class="oral-shell">
    <div class="study-top"><button class="btn btn-sm btn-ghost" data-action="quit-oral">✕ End</button><div class="study-progress"><div class="progress"><span style="width:${pct}%"></span></div></div><span class="badge">${oral.index + 1} / ${oral.questions.length}</span></div>
    <div class="oral-card">
      <div class="oral-meta"><span class="badge accent">${esc(q.lecture)} · ${esc(lec ? (lec.short || lec.title) : '')}</span>${q.topic ? `<span class="badge">${esc(q.topic)}</span>` : ''}${q.projectLink ? '<span class="badge gold">Project</span>' : ''}${q.difficulty ? `<span class="badge ${q.difficulty === 3 ? 'bad' : q.difficulty === 2 ? 'warn' : 'good'}">${'●'.repeat(q.difficulty)}</span>` : ''}<span class="spacer"></span><span class="timer" id="oralTimer">${fmtTime(oral.elapsed || 0)}</span></div>
      <div class="oral-q">${q.question}</div>
      ${bookBox(q)}
      <div class="field" style="margin-top:1rem"><label for="oralAnswer">Your answer (optional: type or dictate it, it is saved with your progress)</label><textarea id="oralAnswer" rows="4" placeholder="Say it out loud, then jot down the key points here…">${esc(oral.answer || '')}</textarea></div>
      ${body}
    </div>
  </div>`;
}

function revealOral() {
  if (!oral) return;
  const ta = $('#oralAnswer');
  if (ta) oral.answer = ta.value;
  stopOralTimer();
  oral.revealed = true;
  render();
}

function gradeOral(grade) {
  if (!oral) return;
  const q = oral.questions[oral.index];
  const boxes = $$('input[id^="orub-"]');
  const rub = boxes.filter(x => x.checked).length;
  const ta = $('#oralAnswer');
  if (ta) oral.answer = ta.value;
  oral.results.push({ id: q.id, grade, time: oral.elapsed || 0, rubric: rub });
  logEvent({
    kind: 'oral', sid: oral.sid || null, id: q.id, lecture: q.lecture, topic: q.topic || null,
    grade, label: GRADE_LABELS.oral[grade],
    rubricTicked: boxes.map((x, i) => x.checked ? i : -1).filter(i => i >= 0),
    rubricMissed: boxes.map((x, i) => x.checked ? -1 : i).filter(i => i >= 0),
    rubricTotal: boxes.length,
    seconds: oral.elapsed || 0, target: q.time || 90,
    followupsOpened: (oral.followups || []).slice().sort((a, b) => a - b),
    answer: (oral.answer || '').trim() || null,
  });
  save();
  oral.answer = '';
  oral.followups = [];
  oral.index++;
  oral.revealed = false;
  oral.elapsed = 0;
  if (window.Gamify) Gamify.onOralAnswer(q, grade);
  render();
}

function oralSummaryView() {
  const total = oral.results.length;
  const avg = total ? oral.results.reduce((a, r) => a + r.grade, 0) / total : 0;
  const pct = Math.round(100 * avg / 3);
  const time = oral.results.reduce((a, r) => a + r.time, 0);
  if (!oral.recorded) {
    store.stats.orals.unshift({ date: now(), total, pct, time, sid: oral.sid || null, items: oral.results.map(r => ({ id: r.id, grade: r.grade })) });
    if (oral.sid) endSessionRecord(oral.sid, { answered: total, pct, seconds: time });
    store.stats.orals = store.stats.orals.slice(0, 60);
    save();
    oral.recorded = true;
    if (window.Gamify) Gamify.onOralComplete(oral);
  }
  return `<div class="oral-shell">
    <div class="panel pad-lg">
      <div class="center"><div class="big-score">${pct}%</div><h2 style="margin-top:.4rem">Mock oral exam complete</h2><p class="muted">${total} questions · ${fmtTime(time)} speaking time · average ${avg.toFixed(1)}/3</p></div>
      <div class="grid grid-3" style="margin:1.2rem 0">
        <div class="stat good"><div class="k">${oral.results.filter(r => r.grade >= 2).length}</div><div class="l">Good or better</div></div>
        <div class="stat warn"><div class="k">${oral.results.filter(r => r.grade === 1).length}</div><div class="l">Weak</div></div>
        <div class="stat bad"><div class="k">${oral.results.filter(r => r.grade === 0).length}</div><div class="l">Missed</div></div>
      </div>
      <div class="row" style="justify-content:center"><button class="btn btn-primary" data-action="restart-oral">Finish mock oral exam</button><button class="btn" data-action="nav" data-route="progress">Progress</button><button class="btn" data-action="nav" data-route="dashboard">Dashboard</button></div>
    </div>
  </div>`;
}

/* ---------------- reference ---------------- */

let refLecture = DB.lectures[0] ? DB.lectures[0].id : null;
let refQuery = '';

function viewReference() {
  const search = `<div class="row" style="margin-bottom:1rem"><input class="text-input" id="refSearch" placeholder="Search all lectures, formulas, concepts…" value="${esc(refQuery)}" style="flex:1"><button class="btn" data-action="print">Print / PDF</button></div>`;
  return `<div class="stack">
    ${search}
    <div class="ref-layout">
      <aside class="ref-side">
        <div class="panel flat" style="padding:.6rem">
          <div class="ref-nav">
            ${DB.lectures.map(l => `<button class="${refLecture === l.id && !refQuery ? 'active' : ''}" data-action="ref-lecture" data-lecture="${l.id}"><span>${esc(l.id)} · ${esc(l.short || l.title)}</span><span class="badge">${(cardsByLecture[l.id] || []).length}</span></button>`).join('')}
          </div>
        </div>
      </aside>
      <main id="refMain">${refMainHtml()}</main>
    </div>
  </div>`;
}

function refMainHtml() {
  if (refQuery.trim()) return refSearchHtml(refQuery.trim());
  const l = lectureById[refLecture];
  if (!l) return '<div class="empty">No lecture selected.</div>';
  const cards = cardsByLecture[l.id] || [];
  return `<div class="stack">
    <section class="panel pad-lg">
      <div class="row" style="margin-bottom:.4rem"><span class="badge accent">Lecture ${esc(l.id)}</span><span class="badge">${cards.length} cards</span><span class="badge">${Math.round(lectureMastery(l.id) * 100)}% mastery</span></div>
      <h1 style="margin-bottom:.3rem">${esc(l.title)}</h1>
      <p class="lead muted">${esc(l.tagline || '')}</p>
      ${l.examFocus ? `<div class="explanation" style="margin-top:.6rem"><strong>Exam focus:</strong> ${l.examFocus}</div>` : ''}
      <div class="row" style="margin-top:1rem">
        <button class="btn btn-primary" data-action="start-study-lecture" data-lecture="${l.id}">Study this lecture</button>
        <button class="btn" data-action="start-quiz-lecture" data-lecture="${l.id}">Quiz this lecture</button>
        <button class="btn" data-action="start-oral-lecture" data-lecture="${l.id}">Mock oral exam</button>
      </div>
    </section>

    ${l.keyTakeaways && l.keyTakeaways.length ? `<section class="panel"><h2>Key takeaways</h2><ul>${l.keyTakeaways.map(x => `<li>${x}</li>`).join('')}</ul></section>` : ''}

    ${l.coverage && l.coverage.length ? `<section class="panel"><h2>Coverage map</h2><p class="panel-sub">Every reading-list section is mapped to the notes below.</p><div class="scroll-x"><table class="coverage">${l.coverage.map(c => `<tr><td>${esc(c.slides)}</td><td>${esc(c.topic)}</td></tr>`).join('')}</table></div></section>` : ''}

    ${(l.sections || []).map(s => `<section class="panel">
      <h2>${esc(s.title)}</h2>
      ${(s.concepts || []).map(c => `<div class="concept">
        <div class="c-term">${esc(c.term)} ${c.source && store.settings.showSource ? `<span class="badge">${esc(c.source)}</span>` : ''}</div>
        <div class="c-def">${md(c.definition)}</div>
        ${c.formula ? `<div class="formula">${c.formula}</div>` : ''}
        ${c.why ? `<div class="c-why"><strong>Why it matters:</strong> ${md(c.why)}</div>` : ''}
        ${c.project ? `<div class="c-project"><strong>In your project or assignment:</strong> ${md(c.project)}</div>` : ''}
        ${c.pitfalls && c.pitfalls.length ? `<div class="c-pit"><strong>Watch out:</strong> ${c.pitfalls.map(p => esc(p)).join(' · ')}</div>` : ''}
        ${bookBox(c, true)}
      </div>`).join('')}
    </section>`).join('')}

    ${l.formulas && l.formulas.length ? `<section class="panel"><h2>Formula sheet</h2><div class="scroll-x"><table class="formula-table"><thead><tr><th>Name</th><th>Expression</th><th>Meaning / when to use</th></tr></thead><tbody>${l.formulas.map(f => `<tr><td><strong>${esc(f.name)}</strong></td><td>${f.expr}</td><td>${f.meaning || ''}${f.when ? `<br><span class="hint">${esc(f.when)}</span>` : ''}</td></tr>`).join('')}</tbody></table></div></section>` : ''}

    ${l.cheatSheet && l.cheatSheet.length ? `<section class="panel"><h2>One-page cheat sheet</h2><div class="cheat">${l.cheatSheet.map(b => `<div class="cheat-block"><h4>${esc(b.heading)}</h4><ul>${b.points.map(p => `<li>${p}</li>`).join('')}</ul></div>`).join('')}</div></section>` : ''}
  </div>`;
}

function refSearchHtml(q) {
  const needle = q.toLowerCase();
  const hits = [];
  for (const l of DB.lectures) {
    for (const s of l.sections || []) {
      for (const c of s.concepts || []) {
        const hay = [c.term, c.definition, c.why, c.project].join(' ').toLowerCase();
        if (hay.includes(needle)) hits.push({ lecture: l, section: s, concept: c });
      }
    }
    for (const f of l.formulas || []) {
      if ([f.name, f.meaning, f.when].join(' ').toLowerCase().includes(needle)) hits.push({ lecture: l, formula: f });
    }
  }
  const cardHits = DB.cards.filter(c => [c.front, c.back, c.explanation].join(' ').toLowerCase().includes(needle)).slice(0, 30);
  if (!hits.length && !cardHits.length) return `<div class="empty"><div class="e-ico">🔍</div>No matches for “${esc(q)}”.</div>`;
  return `<div class="stack">
    ${hits.length ? `<section class="panel"><h2>Concepts &amp; formulas <span class="badge">${hits.length}</span></h2>${hits.map(h => `<div class="concept"><div class="c-term">${esc(h.concept ? h.concept.term : h.formula.name)} <span class="badge accent">${esc(h.lecture.id)}</span></div>${h.concept ? `<div class="c-def">${md(h.concept.definition)}</div>${h.concept.formula ? `<div class="formula">${h.concept.formula}</div>` : ''}` : `<div class="formula">${h.formula.expr}</div><div class="c-def">${md(h.formula.meaning)}</div>`}</div>`).join('')}</section>` : ''}
    ${cardHits.length ? `<section class="panel"><h2>Flashcards <span class="badge">${cardHits.length}</span></h2>${cardHits.map(c => `<div class="concept"><div class="c-term">${c.front} <span class="badge accent">${esc(c.lecture)}</span></div><div class="c-def">${c.back || ''}</div></div>`).join('')}</section>` : ''}
  </div>`;
}

/* ---------------- progress ---------------- */

function viewProgress() {
  const total = DB.cards.length;
  const started = total - newCount();
  const mature = DB.cards.filter(c => (srsOf(c.id) || {}).reps >= 3).length;
  const due = dueCount();
  const accuracy = store.stats.reviews ? Math.round(100 * store.stats.correct / store.stats.reviews) : 0;
  const weak = DB.cards.filter(c => (srsOf(c.id) || {}).lapses > 0).sort((a, b) => (srsOf(b.id).lapses || 0) - (srsOf(a.id).lapses || 0)).slice(0, 10);
  const lastQuiz = store.stats.quizzes[0];
  const lastOral = store.stats.orals[0];

  return `<div class="stack">
    <section class="hero"><h1 style="margin-bottom:.2rem">Progress</h1><p class="lead">What is solid, what is due, and what to fix next.</p></section>
    <div class="grid grid-4">
      <div class="stat accent"><div class="k">${Math.round(overallMastery() * 100)}%</div><div class="l">Overall mastery</div></div>
      <div class="stat"><div class="k">${started}/${total}</div><div class="l">Cards started</div></div>
      <div class="stat good"><div class="k">${mature}</div><div class="l">Mature cards</div></div>
      <div class="stat ${due ? 'warn' : ''}"><div class="k">${due}</div><div class="l">Due now</div></div>
    </div>

    <div class="dash-grid">
      <div class="stack">
        <section class="panel">
          <div class="panel-head"><h2>Mastery by lecture</h2><span class="badge">${accuracy}% review accuracy</span></div>
          ${DB.lectures.map(l => { const m = lectureMastery(l.id); return `<div class="mastery-row"><div class="mr-name">${esc(l.id)} · ${esc(l.short || l.title)}</div><div class="progress ${m > .7 ? 'good' : m < .3 ? 'warn' : ''}"><span style="width:${Math.round(m * 100)}%"></span></div><div class="mr-val">${Math.round(m * 100)}%</div></div>`; }).join('')}
        </section>

        <section class="panel">
          <div class="panel-head"><div><h2>Weak spots</h2><div class="panel-sub">Cards you have lapsed on. Review these first.</div></div>${weak.length ? `<button class="btn btn-sm" data-action="study-weak">Review weak</button>` : ''}</div>
          ${weak.length ? weak.map(c => `<div class="history-item"><span class="badge bad">${(srsOf(c.id) || {}).lapses}×</span><span style="flex:1">${c.front}</span><span class="badge">${esc(c.lecture)}</span></div>`).join('') : '<div class="empty" style="padding:1rem"><div class="e-ico">✨</div>No lapses recorded yet.</div>'}
        </section>
      </div>

      <div class="stack">
        <section class="panel">
          <div class="panel-head"><h2>Recent sessions</h2></div>
          ${lastQuiz ? `<div class="history-item"><span class="badge accent">Quiz</span><span style="flex:1">${lastQuiz.correct}/${lastQuiz.total}</span><span class="badge ${lastQuiz.pct >= 70 ? 'good' : 'warn'}">${lastQuiz.pct}%</span></div>` : ''}
          ${lastOral ? `<div class="history-item"><span class="badge gold">Mock oral exam</span><span style="flex:1">${lastOral.total} questions</span><span class="badge ${lastOral.pct >= 70 ? 'good' : 'warn'}">${lastOral.pct}%</span></div>` : ''}
          ${!lastQuiz && !lastOral ? '<div class="empty" style="padding:1rem"><div class="e-ico">📈</div>Complete a quiz or mock oral exam to see results here.</div>' : ''}
          <div class="divider"></div>
          <div class="row"><span class="badge">Reviews: ${store.stats.reviews}</span><span class="badge">Streak: ${store.stats.streak.current || 0}</span><span class="badge">Best: ${store.stats.streak.best || 0}</span></div>
        </section>

        <section class="panel">
          <div class="panel-head"><h2>Data</h2></div>
          <div class="stack">
            <button class="btn btn-block" data-action="export">Export progress (.json)</button>
            <button class="btn btn-block" data-action="import">Import progress</button>
            <button class="btn btn-block btn-danger" data-action="reset">Reset all progress</button>
          </div>
          <p class="hint" style="margin-top:.6rem">Progress is stored in this browser only. Export before changing device.</p>
        </section>
      </div>
    </div>
  </div>`;
}

/* ---------------- settings ---------------- */

function viewSettings() {
  const s = store.settings;
  return `<div class="stack">
    <section class="hero"><h1 style="margin-bottom:.2rem">Settings</h1><p class="lead">Tune the schedule, appearance and backups.</p></section>
    <div class="settings-grid">
      <section class="panel">
        <h2>Study schedule</h2>
        <div class="field"><label for="examDate">Exam date</label><input id="examDate" type="date" value="${esc(s.examDate || '')}"><span class="hint">Used for the countdown on the dashboard.</span></div>
        <div class="field"><label for="setNew">New cards per day</label><input id="setNew" type="number" min="0" max="200" value="${s.newPerDay}"></div>
        <div class="field"><label for="setReview">Review cards per session</label><input id="setReview" type="number" min="0" max="500" value="${s.reviewPerDay}"></div>
        <button class="btn btn-primary" data-action="save-settings">Save settings</button>
      </section>
      <section class="panel">
        <h2>Appearance</h2>
        <div class="field"><label for="setTheme">Theme</label><select id="setTheme"><option value="dark" ${s.theme === 'dark' ? 'selected' : ''}>Dark</option><option value="light" ${s.theme === 'light' ? 'selected' : ''}>Light</option></select></div>
        <div class="field"><label>Source tags</label><label class="row" style="gap:.5rem;font-weight:600"><input type="checkbox" id="setSource" ${s.showSource ? 'checked' : ''}> Show source references on cards</label></div>
        <button class="btn btn-primary" data-action="save-settings">Save settings</button>
      </section>
      ${window.Gamify ? Gamify.settingsPanel() : ''}
      <section class="panel">
        <h2>About</h2>
        <p class="muted" style="font-size:.9rem">Built from the AIS4104 reading list, the official reading-list quizzes and exercises, Modern Robotics (Lynch &amp; Park, 2019), Algorithms for Optimization (Kochenderfer &amp; Wheeler), and the assignment handouts: configuration space; rotations and orientations; rigid-body motions; forward kinematics; velocity kinematics and statics; optimization; inverse kinematics; trajectory generation.</p>
        <p style="font-size:.9rem;margin-top:.6rem"><strong>Credits:</strong> original trainer by Øystein (<strong>oysteinmb</strong>) at <a href="https://roboticsleaderboard.oysteinmb.no/" target="_blank" rel="noopener">roboticsleaderboard.oysteinmb.no</a>. Many thanks to <strong>newdaynewslay</strong>, whose fork contributed KaTeX math rendering, automatic progress backups, the Simulation Lab, Modern Robotics book references and many content refinements. Arena, leaderboards and the extra question banks are merged in from this repository.</p>
        <ul class="save-list" style="margin-top:.6rem">
          <li><span class="badge accent">Content</span> ${DB.cards.length} flashcards · ${DB.quiz.length} quiz questions · ${DB.oral.length} oral questions · ${DB.lectures.length} lectures</li>
          <li><span class="badge accent">Book</span> <span>Cards that refer to an example, figure or table in Modern Robotics have an <strong>In the book</strong> box with the section, printed page and PDF page. Figures are reproduced from K. M. Lynch and F. C. Park, <em>Modern Robotics</em>, Cambridge University Press, 2017, which the authors allow with citation</span></li>
          <li><span class="badge accent">Simulation Lab</span> <span>Interactive KR6, UR3e and LBR Med models (screw axes and \\(M\\) from your assignment code) with demos of screw axes, \\(\\omega \\times r\\), singularities, \\(\\tau = J^{T}F\\) and Newton–Raphson inverse kinematics</span></li>
          <li><span class="badge accent">Claude help</span> <span>With <strong>Auto-save to a file</strong> turned on (below), the file starts with a small <code>now</code> section describing what is on screen: the card or question, the model answer, the options and your choice, your typed answer and your last five results. It updates every time you move on. A Claude thread with access to that folder can read only this section, about 200–400 tokens, so you can just ask “help with this card” without a screenshot or an export. Claude won’t reveal an answer you haven’t flipped yet unless you ask.</span></li>
          <li><span class="badge accent">Math</span> Formulas typeset with KaTeX, built into the page so they render offline</li>
          <li><span class="badge accent">Progress</span> Saved automatically in this browser after every answer. The Arena is optional: only a nickname and XP are sent, and only when you join a leaderboard</li>
          <li><span class="badge accent">Access</span> <span>Online at <a href="https://roboticsleaderboard.oysteinmb.no/" target="_blank" rel="noopener">roboticsleaderboard.oysteinmb.no</a>, or offline as a downloaded copy (see below)</span></li>
        </ul>
        <p class="hint" style="margin-top:.6rem">Version 3.2 · merged 2 Dec 2026</p>
      </section>
      <section class="panel">
        <h2>Use it offline</h2>
        ${location.protocol === 'file:'
          ? `<p class="muted" style="font-size:.9rem">You are using the offline copy right now (opened from <code>${esc(decodeURIComponent(location.pathname.split('/').pop() || 'this file'))}</code>). It needs no internet connection.</p>`
          : `<p class="muted" style="font-size:.9rem">The whole trainer is one HTML file, so you can keep a copy on your computer and study without internet.</p>
        <button class="btn btn-primary btn-block" data-action="download-offline">Download offline copy</button>`}
        <ol class="offline-steps">
          <li>${location.protocol === 'file:' ? 'To get the newest version, open the website and click <strong>Download offline copy</strong> in Settings.' : 'Click <strong>Download offline copy</strong>. The file <code>robotics-trainer.html</code> is saved to your Downloads folder.'}</li>
          <li>Move it somewhere you will find it, for example your Desktop or Documents.</li>
          <li>Double-click the file. It opens in your browser (on a Mac, right-click → Open With → Google Chrome to pick Chrome).</li>
          <li>Bookmark the page in the browser so you can reopen it quickly.</li>
        </ol>
        <p class="hint">Progress is stored per place you open it: the website and the downloaded file each keep their own. To move progress, use <strong>Export progress</strong> in one and <strong>Import progress</strong> in the other (Data section below). Keep opening the file from the same folder so the browser finds its progress again.</p>
      </section>
      ${savingPanelHtml()}
      <section class="panel">
        <h2>Data</h2>
        <div class="stack">
          <button class="btn btn-block" data-action="export">Export progress</button>
          <button class="btn btn-block" data-action="import">Import progress</button>
          <button class="btn btn-block btn-danger" data-action="reset">Reset all progress</button>
        </div>
      </section>
    </div>
  </div>`;
}

/* ---------------- views map ---------------- */

const views = {
  lab: () => (window.LAB ? window.LAB.html() : '<section class="panel"><p>The Simulation Lab could not load.</p></section>'),
  dashboard: viewDashboard,
  arena: () => (window.Gamify ? Gamify.arenaView() : '<div class="empty">Arena is not loaded.</div>'),
  study: viewStudy,
  quiz: viewQuiz,
  oral: viewOral,
  reference: viewReference,
  progress: viewProgress,
  settings: viewSettings,
};

/* ---------------- events ---------------- */

function toggleIn(list, id) {
  if (id === '__all') return null;
  const cur = list ? list.slice() : [];
  const i = cur.indexOf(id);
  if (i >= 0) cur.splice(i, 1);
  else cur.push(id);
  return cur.length ? cur : null;
}

function tutorReport() {
  const log = store.log || [];
  const qById = Object.fromEntries(DB.quiz.map(q => [q.id, q]));
  const oById = Object.fromEntries(DB.oral.map(q => [q.id, q]));
  const items = {};
  const perItem = {};
  for (const e of log) {
    const key = e.kind + ':' + e.id;
    if (!items[key]) {
      if (e.kind === 'card' && cardById[e.id]) { const c = cardById[e.id]; items[key] = { kind: 'card', id: e.id, lecture: c.lecture, type: c.type, prompt: plainText(c.front) }; }
      if (e.kind === 'quiz' && qById[e.id]) { const q = qById[e.id]; items[key] = { kind: 'quiz', id: e.id, lecture: q.lecture, type: q.type, prompt: plainText(q.question), options: (q.options || []).map(plainText), answer: q.type === 'numeric' ? (q.numeric || {}).value : q.answer }; }
      if (e.kind === 'oral' && oById[e.id]) { const q = oById[e.id]; items[key] = { kind: 'oral', id: e.id, lecture: q.lecture, topic: q.topic || null, prompt: plainText(q.question), rubric: (q.rubric || []).map(plainText), followups: (q.followups || []).map(f => plainText(f.q)), targetSeconds: q.time || 90 }; }
    }
    const pi = perItem[key] = perItem[key] || { kind: e.kind, id: e.id, lecture: e.lecture, attempts: 0, fails: 0, last: null, lastT: 0 };
    pi.attempts++;
    const failed = e.kind === 'quiz' ? !e.correct : e.grade <= (e.kind === 'oral' ? 1 : 0);
    if (failed) pi.fails++;
    pi.last = e.kind === 'quiz' ? (e.correct ? 'correct' : 'wrong') : e.label;
    pi.lastT = e.t;
  }
  const weak = Object.values(perItem).filter(x => x.fails > 0).sort((a, b) => (b.fails / b.attempts) - (a.fails / a.attempts) || b.lastT - a.lastT)
    .map(x => ({ ...x, lastAt: new Date(x.lastT).toISOString(), prompt: (items[x.kind + ':' + x.id] || {}).prompt || '' }));
  return {
    note: 'Generated for a tutor. "log" lists every flashcard review, quiz answer and mock-oral answer. Card grades: 0 Again, 1 Hard, 2 Good, 3 Easy. Mock oral grades: 0 Missed, 1 Weak, 2 Good, 3 Excellent. Rubric / follow-up / option indices refer to the lists in "items".',
    generated: new Date().toISOString(),
    examDate: store.settings.examDate || null,
    counts: { cardReviews: log.filter(e => e.kind === 'card').length, quizAnswers: log.filter(e => e.kind === 'quiz').length, oralAnswers: log.filter(e => e.kind === 'oral').length, sessions: (store.sessions || []).length },
    weakItems: weak,
    items,
  };
}

async function downloadOfflineCopy() {
  try {
    const res = await fetch(location.href.split('#')[0], { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const html = await res.text();
    const blob = new Blob([html], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'robotics-trainer.html';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('Saved robotics-trainer.html. Double-click it to study offline.');
  } catch (e) {
    toast('Download failed. Save the page with Cmd+S (Ctrl+S) instead, choosing "Webpage, Single File" or "HTML only".');
  }
}

function exportProgress() {
  const blob = new Blob([JSON.stringify({ ...store, tutor: tutorReport() }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'robotics-trainer-progress-' + dayKey() + '.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast('Progress exported.');
}

function importProgress() {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'application/json,.json';
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(String(r.result));
        if (!data || typeof data !== 'object' || !data.srs) throw new Error('bad file');
        takeSnapshot(JSON.stringify(store), true);
        delete data.tutor;
        const keepLog = store.log, keepSessions = store.sessions;
        store = normalizeStore(data);
        if (!Array.isArray(data.log)) { store.log = keepLog; store.sessions = keepSessions; }
        save();
        if (window.Gamify) Gamify.reinit({ importLegacy: !data.gamify });
        applyTheme();
        toast('Progress imported.');
        render();
      } catch (e) { toast('That file does not look like a progress export.'); }
    };
    r.readAsText(f);
  };
  inp.click();
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', store.settings.theme === 'light' ? 'light' : 'dark');
}

document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('brand')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  const lec = el.dataset.lecture;

  if (a.startsWith('gamify-')) {
    if (window.Gamify) Gamify.handleAction(a, el);
    return;
  }

  switch (a) {
    case 'nav': navigate(el.dataset.route); break;
    case 'ref-lecture':
      refLecture = lec; refQuery = ''; navigate('reference'); break;
    case 'study-filter': studySetup.lectures = toggleIn(studySetup.lectures, lec); saveSetups(); render(); break;
    case 'quiz-filter': quizSetup.lectures = toggleIn(quizSetup.lectures, lec); saveSetups(); render(); break;
    case 'oral-filter': oralSetup.lectures = toggleIn(oralSetup.lectures, lec); saveSetups(); render(); break;
    case 'start-study': session = null; startStudy({}); break;
    case 'start-study-filtered': {
      const n = parseInt($('#newLimit') ? $('#newLimit').value : store.settings.newPerDay, 10);
      const r = parseInt($('#reviewLimit') ? $('#reviewLimit').value : store.settings.reviewPerDay, 10);
      if ($('#practiceAll')) { studySetup.practice = $('#practiceAll').checked; saveSetups(); }
      startStudy({ lectures: studySetup.lectures, newLimit: Number.isFinite(n) ? n : store.settings.newPerDay, reviewLimit: Number.isFinite(r) ? r : store.settings.reviewPerDay, practice: studySetup.practice });
      break;
    }
    case 'plan-study': startStudy({ lectures: (el.dataset.lectures || '').split(',').filter(Boolean) }); break;
    case 'start-study-lecture': startStudy({ lectures: [lec] }); break;
    case 'start-quiz-lecture': quiz = null; quizSetup.lectures = [lec]; saveSetups(); navigate('quiz'); break;
    case 'start-oral-lecture': oral = null; oralSetup.lectures = [lec]; saveSetups(); navigate('oral'); break;
    case 'reveal': revealCard(); break;
    case 'toggle-blur': toggleBlur(); break;
    case 'prev-card': prevCard(); break;
    case 'next-card': nextCard(); break;
    case 'check-numeric': checkNumeric(); break;
    case 'grade': doGrade(parseInt(el.dataset.grade, 10)); break;
    case 'end-session': if (confirm('End this study session?')) { if (session && session.sid) endSessionRecord(session.sid, { reviewed: session.results.length, recalled: session.results.filter(g => g > 0).length, endedEarly: true }); session = null; render(); } break;
    case 'new-session': session = null; render(); break;
    case 'study-weak': {
      const weak = DB.cards.filter(c => (srsOf(c.id) || {}).lapses > 0).map(c => c.id);
      if (!weak.length) { toast('No weak cards yet.'); break; }
      session = { queue: weak, index: 0, revealed: false, numericChecked: false, results: [], relearned: new Set(), ahead: new Set(), started: now(), lectures: null, cardStart: now() };
      session.sid = beginSessionRecord('study', { lectures: null, mode: 'weak-cards', planned: weak.length });
      navigate('study');
      break;
    }
    case 'start-quiz': {
      quizSetup.count = parseInt($('#quizCount') ? $('#quizCount').value : 10, 10) || 10;
      if ($('#quizTheme')) { quizSetup.order = $('#quizTheme').checked ? 'theme' : 'random'; saveSetups(); }
      quizSetup.type = $('#quizType') ? $('#quizType').value : 'mixed';
      startQuiz();
      break;
    }
    case 'quiz-select': if (!quiz || quiz.checked) break; quiz.selected = parseInt(el.dataset.index, 10); render(); break;
    case 'quiz-submit': submitQuiz(); break;
    case 'quiz-next': nextQuiz(); break;
    case 'quiz-prev': if (quiz) quizGo(quiz.index - 1); break;
    case 'quiz-go': if (quiz) quizGo(parseInt(el.dataset.index, 10)); break;
    case 'quit-quiz': if (confirm('End this quiz?')) { if (quiz && quiz.sid) endSessionRecord(quiz.sid, { answered: quiz.answers.length, correct: quiz.answers.filter(a => a.correct).length, endedEarly: true }); quiz = null; render(); } break;
    case 'restart-quiz': quiz = null; render(); break;
    case 'start-oral': {
      oralSetup.count = parseInt($('#oralCount') ? $('#oralCount').value : 6, 10) || 6;
      oralSetup.projectOnly = $('#projectOnly') ? $('#projectOnly').checked : false;
      if ($('#oralTheme')) oralSetup.order = $('#oralTheme').checked ? 'theme' : 'random';
      saveSetups();
      startOral();
      break;
    }
    case 'oral-reveal': revealOral(); break;
    case 'oral-grade': gradeOral(parseInt(el.dataset.grade, 10)); break;
    case 'quit-oral': if (confirm('End this mock oral exam?')) { stopOralTimer(); if (oral && oral.sid) endSessionRecord(oral.sid, { answered: oral.results.length, endedEarly: true }); oral = null; render(); } break;
    case 'restart-oral': oral = null; render(); break;
    case 'save-settings': {
      const date = $('#examDate') ? $('#examDate').value : '';
      const n = parseInt($('#setNew') ? $('#setNew').value : store.settings.newPerDay, 10);
      const r = parseInt($('#setReview') ? $('#setReview').value : store.settings.reviewPerDay, 10);
      const theme = $('#setTheme') ? $('#setTheme').value : store.settings.theme;
      const src = $('#setSource') ? $('#setSource').checked : store.settings.showSource;
      store.settings.examDate = date;
      store.settings.newPerDay = Number.isFinite(n) ? n : store.settings.newPerDay;
      store.settings.reviewPerDay = Number.isFinite(r) ? r : store.settings.reviewPerDay;
      store.settings.theme = theme;
      store.settings.showSource = src;
      save(); applyTheme(); toast('Settings saved.'); render();
      break;
    }
    case 'export': exportProgress(); break;
    case 'download-offline': downloadOfflineCopy(); break;
    case 'file-choose': chooseBackupFile(); break;
    case 'file-resume': resumeBackupFile(); break;
    case 'file-stop': stopBackupFile(); break;
    case 'snap-restore': restoreSnapshot(parseInt(el.dataset.index, 10)); break;
    case 'save-status':
      if (saveState.fileNeedsPermission) resumeBackupFile();
      else navigate('settings');
      break;
    case 'import': importProgress(); break;
    case 'reset':
      if (confirm('Delete all local progress, scheduling and history? Your leaderboard profile stays on the server unless you delete it in the Arena. This cannot be undone.')) {
        takeSnapshot(JSON.stringify(store), true);
        store = defaultStore();
        if (window.Gamify) Gamify.resetLocal(); else save();
        applyTheme(); toast('Progress reset.'); render();
      }
      break;
    case 'print': window.print(); break;
    case 'toggle-theme':
      store.settings.theme = store.settings.theme === 'light' ? 'dark' : 'light';
      save(); applyTheme(); render();
      break;
  }
});

let oralAnswerTimer = null;
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (oral && d && d.matches && d.matches('details.followup') && d.open) {
    const i = parseInt(d.dataset.fu, 10);
    if (Number.isFinite(i) && !(oral.followups || []).includes(i)) { (oral.followups = oral.followups || []).push(i); saveLive(); }
  }
}, true);

document.addEventListener('input', (e) => {
  if (e.target && e.target.id === 'oralAnswer' && oral) {
    oral.answer = e.target.value;
    clearTimeout(oralAnswerTimer);
    oralAnswerTimer = setTimeout(() => { saveLive(); if (fileHandle) scheduleMirror(JSON.stringify(store)); }, 800);
    return;
  }
  if (e.target && e.target.id === 'refSearch') {
    refQuery = e.target.value;
    const main = $('#refMain');
    if (main) { main.innerHTML = refMainHtml(); renderMath(main); }
    $$('.ref-nav button').forEach(b => b.classList.remove('active'));
  }
});

document.addEventListener('keydown', (e) => {
  if (currentRoute === 'quiz' && quiz) {
    const typing = e.target && e.target.matches && e.target.matches('input,textarea,select');
    if (typing) {
      if (e.key === 'Enter' && !quiz.checked) { e.preventDefault(); submitQuiz(); }
      return;
    }
    const q = quiz.questions[quiz.index];
    if (e.key === 'ArrowLeft' && quiz.index > 0) { e.preventDefault(); quizGo(quiz.index - 1); return; }
    if (e.key === 'ArrowRight' && quiz.index + 1 < quiz.questions.length) { e.preventDefault(); quizGo(quiz.index + 1); return; }
    if (!quiz.checked) {
      let idx = -1;
      if (/^[a-h]$/i.test(e.key)) idx = e.key.toLowerCase().charCodeAt(0) - 97;
      else if (/^[1-8]$/.test(e.key)) idx = parseInt(e.key, 10) - 1;
      if (idx >= 0 && q.type !== 'numeric' && idx < q.options.length) {
        e.preventDefault(); quiz.selected = idx; render(); return;
      }
      if (e.key === 'Enter') { e.preventDefault(); submitQuiz(); }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); nextQuiz();
    }
    return;
  }
  if (currentRoute !== 'study' || !session) return;
  if (e.target && e.target.matches && e.target.matches('input,textarea,select')) return;
  if (e.key === ' ' || e.key === 'Enter') {
    if (session.viewBack) { e.preventDefault(); nextCard(); return; }
    if (!session.revealed) { e.preventDefault(); revealCard(); }
  }
  if (e.key === 'ArrowLeft') { e.preventDefault(); prevCard(); return; }
  if (e.key === 'ArrowRight') { e.preventDefault(); nextCard(); return; }
  if ((session.revealed || session.viewBack) && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); doGrade(parseInt(e.key, 10) - 1); return; }
  if ((session.revealed || session.viewBack) && (e.key === 'b' || e.key === 'B') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); toggleBlur(); return; }
  if (session.revealed && ['1', '2', '3', '4'].includes(e.key)) {
    e.preventDefault();
    doGrade(parseInt(e.key, 10) - 1);
  }
});

/* ---------------- init ---------------- */

window.addEventListener('hashchange', render);

(function init() {
  applyTheme();
  if (!location.hash) location.hash = 'dashboard';
  if (window.Gamify) {
    Gamify.init({
      getStore: () => store,
      save,
      toast,
      DB,
      lectureById,
      srsOf,
      lectureMastery,
      overallMastery,
      esc,
      dayKey,
      now,
      navigate,
      currentRoute: () => currentRoute,
      render,
    });
  }

  const resumeRoute = restoreLive();
  if (resumeRoute && ['study', 'quiz', 'oral'].includes(resumeRoute)) {
    if (location.hash !== '#' + resumeRoute) history.replaceState(null, '', '#' + resumeRoute);
    render();
    toast('Welcome back. Your unfinished session was restored.');
  } else {
    if (!location.hash) location.hash = 'dashboard';
    render();
  }
  initStorage();
})();
