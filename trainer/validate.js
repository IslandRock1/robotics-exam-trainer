const fs = require('fs');
const path = require('path');

global.window = global;
const dataDir = path.join(__dirname, 'data');
const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.js')).sort();
for (const f of files) {
  const code = fs.readFileSync(path.join(dataDir, f), 'utf8');
  try {
    new Function('window', code)(global.window);
  } catch (e) {
    console.error(`SYNTAX/RUNTIME ERROR in ${f}: ${e.message}`);
    process.exit(1);
  }
}

const { LECTURES, CARDS, QUIZ, ORAL } = global.window;
const errors = [];
const warn = [];

function check(cond, msg) { if (!cond) errors.push(msg); }

check(LECTURES.length === 8, `Expected 8 lectures, got ${LECTURES.length}`);
const lecIds = new Set();
for (const l of LECTURES) {
  check(!lecIds.has(l.id), `Duplicate lecture id ${l.id}`);
  lecIds.add(l.id);
  for (const k of ['num', 'title', 'short', 'tagline', 'weight', 'examFocus', 'coverage', 'keyTakeaways', 'sections', 'formulas', 'cheatSheet']) {
    check(l[k] !== undefined && l[k] !== null, `${l.id} missing ${k}`);
  }
  check(Array.isArray(l.sections) && l.sections.length > 0, `${l.id} has no sections`);
  const secIds = new Set();
  for (const s of l.sections || []) {
    check(!secIds.has(s.id), `${l.id} duplicate section ${s.id}`);
    secIds.add(s.id);
    check(Array.isArray(s.concepts) && s.concepts.length > 0, `${l.id}/${s.id} has no concepts`);
    for (const c of s.concepts || []) {
      check(!!c.term, `${l.id}/${s.id} concept missing term`);
      check(!!c.definition, `${l.id}/${s.id} concept "${c.term}" missing definition`);
    }
  }
}

const cardIds = new Set();
for (const c of CARDS) {
  check(!cardIds.has(c.id), `Duplicate card id ${c.id}`);
  cardIds.add(c.id);
  check(lecIds.has(c.lecture), `Card ${c.id} bad lecture ${c.lecture}`);
  check(!!c.front && !!c.back, `Card ${c.id} missing front/back`);
  const lec = LECTURES.find(l => l.id === c.lecture);
  check(lec && lec.sections.some(s => s.id === c.section), `Card ${c.id} bad section ${c.section}`);
  if (c.type === 'numeric') {
    check(typeof c.answer === 'number' || typeof c.numeric?.value === 'number', `Numeric card ${c.id} has no numeric answer`);
  }
}

const quizIds = new Set();
for (const q of QUIZ) {
  check(!quizIds.has(q.id), `Duplicate quiz id ${q.id}`);
  quizIds.add(q.id);  check(lecIds.has(q.lecture), `Quiz ${q.id} bad lecture ${q.lecture}`);
  check(!!q.question && !!q.explanation, `Quiz ${q.id} missing question/explanation`);
  if (q.type === 'mcq') {
    check(Array.isArray(q.options) && q.options.length >= 2, `Quiz ${q.id} bad options`);
    check(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `Quiz ${q.id} answer index out of range`);
    const seenOptions = new Set();
    for (const o of q.options || []) {
      check(!seenOptions.has(o), `Quiz ${q.id} has duplicate option text`);
      seenOptions.add(o);
    }
  } else if (q.type === 'numeric') {
    check(q.numeric && typeof q.numeric.value === 'number', `Numeric quiz ${q.id} missing numeric.value`);
    const variants = global.window.NUMERIC_VARIANTS ? global.window.NUMERIC_VARIANTS[q.id] : null;
    if (variants) {
      check(Array.isArray(variants) && variants.length >= 5, `Numeric quiz ${q.id} should have at least 5 variants`);
      for (let i = 0; i < (variants || []).length; i++) {
        const v = variants[i];
        check(!!v.question, `Numeric variant ${q.id}[${i}] missing question`);
        check(v.numeric && typeof v.numeric.value === 'number', `Numeric variant ${q.id}[${i}] missing numeric.value`);
        if (v.numeric && v.numeric.tolerance != null) check(typeof v.numeric.tolerance === 'number', `Numeric variant ${q.id}[${i}] bad tolerance`);
        if (q.numeric.unit) check(v.numeric && v.numeric.unit === q.numeric.unit, `Numeric variant ${q.id}[${i}] unit mismatch`);
      }
    }
  }
  if (q.type === 'mcq') {
    const len = q.options.map(o => o.replace(/<[^>]*>/g, '').length);
    const correct = len[q.answer];
    const others = len.filter((_, i) => i !== q.answer);
    const avgOther = others.reduce((a, b) => a + b, 0) / others.length;
    if (correct > 35 && correct > Math.max(...others) && correct > avgOther * 1.3) {
      warn.push(`Quiz ${q.id} correct option is much longer than the distractors (${correct} vs avg ${Math.round(avgOther)})`);
    }
    const maxLen = Math.max(...len);
    const minLen = Math.min(...len);
    if (maxLen > 35 && maxLen > minLen * 1.8) {
      warn.push(`Quiz ${q.id} option lengths are uneven (${minLen}–${maxLen})`);
    }
  }
}

if (global.window.QUIZ_OPTION_REWRITES) {
  for (const id of Object.keys(global.window.QUIZ_OPTION_REWRITES)) {
    check(quizIds.has(id), `Option rewrite for unknown quiz id ${id}`);
  }
}

const oralIds = new Set();
for (const o of ORAL) {
  check(!oralIds.has(o.id), `Duplicate oral id ${o.id}`);
  oralIds.add(o.id);
  check(lecIds.has(o.lecture), `Oral ${o.id} bad lecture ${o.lecture}`);
  check(!!o.question && !!o.modelAnswer, `Oral ${o.id} missing question/modelAnswer`);
  check(Array.isArray(o.rubric) && o.rubric.length >= 3, `Oral ${o.id} rubric too short`);
  check(Array.isArray(o.followups) && o.followups.length >= 1, `Oral ${o.id} no followups`);
  check(typeof o.time === 'number' && o.time > 0, `Oral ${o.id} bad time`);
}

const per = {};
for (const l of LECTURES) {
  per[l.id] = {
    title: l.short,
    concepts: l.sections.reduce((a, s) => a + s.concepts.length, 0),
    formulas: (l.formulas || []).length,
    cards: CARDS.filter(c => c.lecture === l.id).length,
    quiz: QUIZ.filter(q => q.lecture === l.id).length,
    oral: ORAL.filter(o => o.lecture === l.id).length,
  };
}
console.table(per);
const numericQuiz = QUIZ.filter(q => q.type === 'numeric');
const variantCount = numericQuiz.reduce((a, q) => a + ((global.window.NUMERIC_VARIANTS && global.window.NUMERIC_VARIANTS[q.id]) ? global.window.NUMERIC_VARIANTS[q.id].length : 0), 0);
const withVariants = numericQuiz.filter(q => global.window.NUMERIC_VARIANTS && global.window.NUMERIC_VARIANTS[q.id]).length;
for (const q of numericQuiz) {
  if (!global.window.NUMERIC_VARIANTS || !global.window.NUMERIC_VARIANTS[q.id]) warn.push(`Numeric quiz ${q.id} has no randomized variants`);
}
console.log(`TOTAL: ${LECTURES.length} lectures, ${CARDS.length} cards, ${QUIZ.length} quiz, ${ORAL.length} oral`);
console.log(`NUMERIC VARIANTS: ${withVariants}/${numericQuiz.length} questions covered, ${variantCount} alternatives`);

if (warn.length) console.log('WARNINGS:\n' + warn.join('\n'));
if (errors.length) {
  console.error(`\n${errors.length} ERROR(S):\n` + errors.join('\n'));
  process.exit(1);
}
console.log('All integrity checks passed.');
