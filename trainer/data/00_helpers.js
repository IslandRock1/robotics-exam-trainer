/* Shared helpers and global data arrays.
   Every lecture file pushes into these arrays, so file order does not matter. */
window.LECTURES = window.LECTURES || [];
window.CARDS = window.CARDS || [];
window.QUIZ = window.QUIZ || [];
window.ORAL = window.ORAL || [];

window.F = {
  frac: (a, b) => `<span class="frac"><span class="num">${a}</span><span class="den">${b}</span></span>`,
  mat: (rows) => `<span class="mat"><span class="mat-inner">${rows.map(r => `<span class="mrow">${r}</span>`).join('')}</span></span>`,
  m: (s) => `<span class="math">${s}</span>`,
  vec: (s) => `<span class="math">${s}</span>`,
};
