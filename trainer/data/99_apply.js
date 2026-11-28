/* Apply quiz option rewrites after all lecture data and polish files are loaded.
   Keep this file last in lexical order so it sees the complete quiz bank. */
if (window.QUIZ_OPTION_REWRITES) {
  for (const q of window.QUIZ || []) {
    const r = window.QUIZ_OPTION_REWRITES[q.id];
    if (r && Array.isArray(r.options) && Number.isInteger(r.answer)) {
      q.options = r.options;
      q.answer = r.answer;
    }
  }
}
