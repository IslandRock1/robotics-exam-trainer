
/* ---------------- Simulation Lab: robot viewer and demos ---------------- */
(function () {
  const D2R = Math.PI / 180;
  // ---- small linear algebra ----
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.sqrt(dot(a, a));
  const unit = (a) => { const n = norm(a); return n > 1e-12 ? mul(a, 1 / n) : [0, 0, 0]; };
  const I4 = () => [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
  function mm4(A, B) { const C = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += A[i][k] * B[k][j]; C[i][j] = s; } return C; }
  const apply = (T, p) => [T[0][0] * p[0] + T[0][1] * p[1] + T[0][2] * p[2] + T[0][3], T[1][0] * p[0] + T[1][1] * p[1] + T[1][2] * p[2] + T[1][3], T[2][0] * p[0] + T[2][1] * p[1] + T[2][2] * p[2] + T[2][3]];
  const rot = (T, v) => [T[0][0] * v[0] + T[0][1] * v[1] + T[0][2] * v[2], T[1][0] * v[0] + T[1][1] * v[1] + T[1][2] * v[2], T[2][0] * v[0] + T[2][1] * v[1] + T[2][2] * v[2]];
  const col = (T, j) => [T[0][j], T[1][j], T[2][j]];
  // revolute screw (w unit, v = -w x q): matrix exponential (Rodrigues + MR eq. 3.88)
  function expScrew(w, v, th) {
    const W = [[0, -w[2], w[1]], [w[2], 0, -w[0]], [-w[1], w[0], 0]];
    const W2 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let s = 0; for (let k = 0; k < 3; k++) s += W[i][k] * W[k][j]; W2[i][j] = s; }
    const s = Math.sin(th), c = 1 - Math.cos(th), T = I4();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) T[i][j] = (i === j ? 1 : 0) + s * W[i][j] + c * W2[i][j];
    for (let i = 0; i < 3; i++) { let acc = 0; for (let j = 0; j < 3; j++) acc += ((i === j ? th : 0) + c * W[i][j] + (th - s) * W2[i][j]) * v[j]; T[i][3] = acc; }
    return T;
  }
  // symmetric eigen-decomposition (Jacobi), returns {vals, vecs (columns)}
  function eigSym(A0) {
    const n = A0.length, A = A0.map(r => r.slice()), V = A0.map((r, i) => r.map((_, j) => (i === j ? 1 : 0)));
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j];
      if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
        const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
        for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
        for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
      }
    }
    return { vals: A.map((r, i) => r[i]), vecs: V };
  }

  // ---- robots (zero configuration, space frame, metres) ----
  // joints: {q: point on axis, w: unit direction}; skel: [point, k] where k = number of joints that move the point
  function R(name, joints, M, skel, extra) { return Object.assign({ name, joints: joints.map(j => ({ q: j[0], w: unit(j[1]) })), M, skel }, extra || {}); }
  const Mpos = (p, Rm) => { const T = I4(); if (Rm) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) T[i][j] = Rm[i][j]; T[0][3] = p[0]; T[1][3] = p[1]; T[2][3] = p[2]; return T; };
  // UR3e: same layout as MR Example 4.5 (UR5) with UR3e dimensions
  const U = { H1: 0.15185, L1: 0.24355, L2: 0.2132, W1: 0.13105, H2: 0.08535, W2: 0.0921 };
  const ROBOTS = {
    planar2r: R('Planar 2R arm (vertical plane)', [[[0, 0, 0], [0, -1, 0]], [[0.6, 0, 0], [0, -1, 0]]], Mpos([1.05, 0, 0]),
      [[[0, 0, -0.18], 0], [[0, 0, 0], 0], [[0.6, 0, 0], 1], [[1.05, 0, 0], 2]], { planar: true, jd: [[[0, 0, 0], 0], [[0.6, 0, 0], 1]], view: { yaw: 0, pitch: 0.02, scale: 1.25, c: [0.25, 0, 0.3] }, poses: { example: [30, 45], singular: [40, 0], folded: [30, 180] }, src: 'Simple 2R arm (link lengths 0.6 m and 0.45 m) for intuition' }),
    planar3r: R('Planar 3R arm (MR Figure 4.1)', [[[0, 0, 0], [0, -1, 0]], [[0.5, 0, 0], [0, -1, 0]], [[0.9, 0, 0], [0, -1, 0]]], Mpos([1.15, 0, 0]),
      [[[0, 0, -0.18], 0], [[0, 0, 0], 0], [[0.5, 0, 0], 1], [[0.9, 0, 0], 2], [[1.15, 0, 0], 3]], { planar: true, task3: true, jd: [[[0, 0, 0], 0], [[0.5, 0, 0], 1], [[0.9, 0, 0], 2]], view: { yaw: 0, pitch: 0.02, scale: 1.2, c: [0.3, 0, 0.3] }, poses: { example: [20, 40, -30], singular: [35, 0, 40] }, src: 'Same shape as the book’s 3R example (link lengths 0.5, 0.4, 0.25 m)' }),
    kr6: R('KUKA KR6 R900 sixx', [
      [[0, 0, 0], [0, 0, -1]], [[0.025, 0, 0.4], [0, 1, 0]], [[0.48, 0, 0.4], [0, 1, 0]],
      [[0, 0, 0.435], [-1, 0, 0]], [[0.9, 0, 0.435], [0, 1, 0]], [[0.9, 0, 0.435], [-1, 0, 0]]],
      Mpos([0.98, 0, 0.435], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]]),
      [[[0, 0, 0], 0], [[0, 0, 0.4], 1], [[0.025, 0, 0.4], 1], [[0.48, 0, 0.4], 2], [[0.48, 0, 0.435], 3], [[0.9, 0, 0.435], 4], [[0.98, 0, 0.435], 6]],
      { jd: [[[0, 0, 0.2], 0], [[0.025, 0, 0.4], 1], [[0.48, 0, 0.4], 2], [[0.62, 0, 0.435], 3], [[0.9, 0, 0.435], 4], [[0.95, 0, 0.435], 5]], view: { yaw: -0.7, pitch: 0.35, scale: 1.75, c: [0.3, 0, 0.38] }, poses: { example: [20, -30, 40, 30, 50, 0], singular: [20, -30, 4.7636, 0, 30, 0], wrist: [20, -30, 40, 30, 0, 0] }, src: 'Screw axes and M from your Assignment 2 code (modules/modeling/chains.cpp)' }),
    ur3e: R('Universal Robots UR3e', [
      [[0, 0, 0], [0, 0, 1]], [[0, 0, U.H1], [0, 1, 0]], [[U.L1, 0, U.H1], [0, 1, 0]], [[U.L1 + U.L2, 0, U.H1], [0, 1, 0]],
      [[U.L1 + U.L2, U.W1, 0], [0, 0, -1]], [[U.L1 + U.L2, 0, U.H1 - U.H2], [0, 1, 0]]],
      Mpos([U.L1 + U.L2, U.W1 + U.W2, U.H1 - U.H2], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]]),
      [[[0, 0, 0], 0], [[0, 0, U.H1], 1], [[U.L1, 0, U.H1], 2], [[U.L1 + U.L2, 0, U.H1], 3], [[U.L1 + U.L2, U.W1, U.H1], 4], [[U.L1 + U.L2, U.W1, U.H1 - U.H2], 5], [[U.L1 + U.L2, U.W1 + U.W2, U.H1 - U.H2], 6]],
      { jd: [[[0, 0, 0.07], 0], [[0, 0, U.H1], 1], [[U.L1, 0, U.H1], 2], [[U.L1 + U.L2, 0, U.H1], 3], [[U.L1 + U.L2, U.W1, U.H1], 4], [[U.L1 + U.L2, U.W1, U.H1 - U.H2], 5]], view: { yaw: -0.9, pitch: 0.4, scale: 3.4, c: [0.2, 0.1, 0.1] }, poses: { example: [0, -60, 80, -110, -90, 0], singular: [0, -60, 0, -110, -90, 0], wrist: [0, -60, 80, -110, 0, 0] }, src: 'UR5 layout from MR Example 4.5 with the UR3e dimensions from your Exercise 4 (H1 151.85, L1 243.55, L2 213.2, W1 131.05, H2 85.35, W2 92.1 mm)' }),
    lbr: R('KUKA LBR Med 14 R820 (7 joints)', [
      [[0, 0, 0], [0, 0, 1]], [[0, 0, 0.3595], [0, 1, 0]], [[0, 0, 0], [0, 0, 1]], [[0, 0, 0.7795], [0, -1, 0]],
      [[0, 0, 0], [0, 0, 1]], [[0, 0, 1.1795], [0, 1, 0]], [[0, 0, 0], [0, 0, 1]]],
      Mpos([0, 0, 1.3055]),
      [[[0, 0, 0], 0], [[0, 0, 0.3595], 1], [[0, 0, 0.7795], 3], [[0, 0, 1.1795], 5], [[0, 0, 1.3055], 7]],
      { jd: [[[0, 0, 0.15], 0], [[0, 0, 0.3595], 1], [[0, 0, 0.57], 2], [[0, 0, 0.7795], 3], [[0, 0, 0.98], 4], [[0, 0, 1.1795], 5], [[0, 0, 1.25], 6]], view: { yaw: -0.7, pitch: 0.3, scale: 1.25, c: [0.2, 0, 0.6] }, poses: { example: [20, 40, 0, -60, 0, 50, 0], singular: [0, 0, 0, 0, 0, 0, 0], elbow: [20, 40, 30, -60, -30, 50, 0] }, src: 'Screw axes and M from your Assignment 2 code (modules/modeling/chains.cpp)' }),
  };
  for (const r of Object.values(ROBOTS)) r.joints.forEach(j => { j.v = mul(cross(j.w, j.q), -1); });

  // ---- kinematics ----
  function kin(robot, thDeg) {
    const n = robot.joints.length, th = thDeg.map(d => d * D2R);
    const cum = [I4()]; // cum[k] = e^[S1]θ1 ... e^[Sk]θk
    for (let k = 0; k < n; k++) cum.push(mm4(cum[k], expScrew(robot.joints[k].w, robot.joints[k].v, th[k])));
    const T = mm4(cum[n], robot.M), p = col(T, 3);
    const axes = robot.joints.map((j, k) => { const C = cum[k]; const w = rot(C, j.w), q = apply(C, j.q); return { w, q, v: mul(cross(w, q), -1) }; });
    const Js = axes.map(a => [...a.w, ...a.v]);            // columns (ω, v) of the space Jacobian
    const Jp = axes.map(a => add(a.v, cross(a.w, p)));       // columns of ṗ = J_p θ̇ (velocity of the tool point)
    const skel = robot.skel.map(([pt, k]) => apply(cum[k], pt));
    const jp = robot.jd.map(([pt, k]) => apply(cum[k], pt));
    // rank of J_s (6×n) from singular values
    const G = Js.map(a => Js.map(b => a.reduce((s, x, i) => s + x * b[i], 0)));
    const sv = eigSym(G).vals.map(x => Math.sqrt(Math.max(0, x))).sort((a, b) => b - a);
    const rank = sv.filter(s => s > 1e-6 * Math.max(1, sv[0])).length;
    // linear manipulability (position of the tool point)
    const dims = robot.planar ? [0, 2] : [0, 1, 2];
    const A = dims.map(a => dims.map(b => Jp.reduce((s, c) => s + c[a] * c[b], 0)));
    const e = eigSym(A);
    const ell = e.vals.map((lam, i) => ({ lam: Math.max(0, lam), dir: (() => { const d = [0, 0, 0]; dims.forEach((ax, r) => { d[ax] = e.vecs[r][i]; }); return d; })() }));
    // planar task singular values: (x, z) for 2R, (x, z, φ) for 3R
    let psv = null;
    if (robot.planar) {
      const rows = robot.task3 ? [c => c[0], c => c[2], (c, i) => -axes[i].w[1]] : [c => c[0], c => c[2]];
      const Jt = rows.map(f => Jp.map((c, i) => f(c, i)));
      const B = Jt.map(a => Jt.map(b => a.reduce((s2, x, i) => s2 + x * b[i], 0)));
      psv = eigSym(B).vals.map(x => Math.sqrt(Math.max(0, x))).sort((a, b) => b - a);
    }
    return { T, p, axes, Js, Jp, skel, jp, sv, psv, rank, ell, cum };
  }

  // ---- state ----
  const LS_KEY = 'robotics_trainer_lab';
  let st = null;
  const defaults = () => ({ robot: 'kr6', scene: 'free', th: {}, show: { axes: true, frames: true, manip: false, force: false, cross: false, torque: false }, crossJoint: 0, weight: 20, view: null, ikT: {}, ikInit: 'current', ikMethod: 'pinv' });
  function load() { try { const s = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); if (s && ROBOTS[s.robot]) return Object.assign(defaults(), s, { show: Object.assign(defaults().show, s.show || {}) }); } catch (e) {} return defaults(); }
  function persist() { try { localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch (e) {} }
  const thetas = () => { const r = ROBOTS[st.robot]; const t = st.th[st.robot]; return (t && t.length === r.joints.length) ? t : (r.poses.example || r.joints.map(() => 0)).slice(); };

  const SCENES = {
    free: { title: 'Free play', robot: null, text: 'Pick a robot, move the joints and switch the overlays on and off. Drag the picture to rotate it, scroll (or pinch) to zoom, double-click to reset the view.' },
    screw: { title: 'Screw axes and PoE', robot: 'kr6', pose: 'example', show: { axes: true, frames: true }, text: 'Each coloured line is a joint’s <strong>screw axis</strong> where it is right now. Move joint 2 and watch: the axes of joints 3–6 move with it, but joint 1’s axis never moves. That is the space Jacobian in one picture: column \\(i\\) is axis \\(i\\) moved only by the joints before it, so \\(J_{s1} = \\mathcal{S}_1\\) is constant.' },
    cross: { title: 'ω × (p − q): velocity of a point', robot: 'kr6', pose: 'example', show: { axes: true, frames: false, cross: true }, crossJoint: 0, text: 'Spin only the chosen joint at 1 rad/s. The tool point moves on a circle around that joint’s axis. Its velocity is <strong>\\(\\dot p = \\omega \\times (p - q)\\)</strong> (MR eq. 3.49 with the axis moved to pass through \\(q\\)): \\(\\omega\\) along the axis (right-hand rule), \\(q\\) a point on the axis (here the one closest to the tool point \\(p\\)), so \\(p - q\\) is the arrow <em>from the axis to the point</em>. The velocity is perpendicular to both, and longer when the point is further from the axis. The dashed arrow at the {s} origin is \\(v_i = -\\omega_i \\times q_i\\): the same rule applied to the point at the origin (the arrow from \\(q_i\\) to the origin is \\(-q_i\\)).' },
    singular: { title: 'Singularity and ellipsoids', robot: 'planar2r', pose: 'example', show: { axes: false, frames: false, manip: true, force: true }, text: 'The <strong>blue</strong> ellipse shows how easily the tool can move in each direction (manipulability), the <strong>orange</strong> one how easily it resists force. Drag joint 2 towards 0° (arm stretched): the blue one goes flat, because the tip cannot move outwards, and the orange one gets very long in that same direction, because the structure carries those forces. They have the same axes with reciprocal lengths. Rank drops at exactly 0°.' },
    ik: { title: 'Inverse kinematics (Newton–Raphson)', robot: 'planar2r', pose: 'example', show: { axes: false, frames: true }, text: 'Numerical IK, body-twist form (MR 6.2). Each <strong>Step</strong> computes the error twist \\(\\mathcal{V}_b\\) from \\([\\mathcal{V}_b] = \\log (T_{sb}^{-1}(\\theta ^{i})\\,T_{sd})\\) and updates \\(\\theta ^{i+1} = \\theta ^{i} + J_b^{\\dagger}(\\theta ^{i})\\,\\mathcal{V}_b\\). It stops when \\(\\|\\omega _b\\| < 0.001\\) rad and \\(\\|v_b\\| < 0.0001\\) m. The pink frame is the target \\(T_{sd}\\) and the dashed grey arm is the previous iterate. The 2R arm only matches the target position (2 joints, 2 coordinates), the 3R arm matches x, z and the tool angle φ, and the spatial arms match the full pose.' },
    statics: { title: 'Statics: τ = Jᵀ F', robot: 'planar2r', pose: 'example', show: { axes: false, frames: false, torque: true }, text: 'A weight hangs from the tool. The bars show the joint torques needed to hold it, \\(\\tau = J^{T}F\\). It is torque = force × lever arm: the dashed lines show each joint’s horizontal lever arm. Stretch the arm out horizontally and the torques are biggest; point it straight up (joint 1 at 90°, joint 2 at 0°) and they drop to zero, because the links carry the load. That force is in the null space of \\(J^{T}\\).' },
  };

  const TRIES = {}; // filled in below, after the helpers

  // ---- inverse kinematics: Newton–Raphson, body-twist form (MR 6.2) ----
  const EPS_W = 1e-3, EPS_V = 1e-4, IK_MAX = 40, DLS_LAMBDA = 0.2;
  const ik = { hist: [], prev: null, start: null, timer: 0, done: false, lastStep: 0, smin: null };
  const wrapDeg = (d) => { const x = ((d + 180) % 360 + 360) % 360 - 180; return Math.round(x * 100) / 100; };
  const transInv = (T) => { const S = I4(), p = col(T, 3); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) S[i][j] = T[j][i]; S[i][3] = -(T[0][i] * p[0] + T[1][i] * p[1] + T[2][i] * p[2]); } return S; };
  const adj = (T, V) => { const w = rot(T, V.slice(0, 3)); return [...w, ...add(cross(col(T, 3), w), rot(T, V.slice(3)))]; };
  function logSE3(T) {
    const p = col(T, 3), tr = T[0][0] + T[1][1] + T[2][2], th = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
    if (th < 1e-7) return [0, 0, 0, ...p];
    let w;
    if (Math.PI - th < 1e-6) { const k = [0, 1, 2].reduce((a, i) => (T[i][i] > T[a][a] ? i : a), 0); const d = Math.sqrt(2 * (1 + T[k][k])); w = [0, 1, 2].map(i => (T[i][k] + (i === k ? 1 : 0)) / d); }
    else { const s2 = 2 * Math.sin(th); w = [(T[2][1] - T[1][2]) / s2, (T[0][2] - T[2][0]) / s2, (T[1][0] - T[0][1]) / s2]; }
    const wp = cross(w, p), wwp = cross(w, wp), a = 1 / th - 0.5 / Math.tan(th / 2);
    const v = add(add(mul(p, 1 / th), mul(wp, -0.5)), mul(wwp, a)); // G^{-1}(θ) p
    return [...mul(w, th), ...mul(v, th)];
  }
  const ikRows = (robot) => (robot.planar ? (robot.task3 ? [1, 3, 5] : [3, 5]) : [0, 1, 2, 3, 4, 5]);
  const Ry = (phi) => [[Math.cos(phi), 0, -Math.sin(phi)], [0, 1, 0], [Math.sin(phi), 0, Math.cos(phi)]]; // rotation about −y by φ
  function ikTarget() {
    const robot = ROBOTS[st.robot]; st.ikT = st.ikT || {};
    let T = st.ikT[st.robot];
    if (!T) { const base = (robot.poses.example || robot.joints.map(() => 0)); T = kin(robot, base.map((x, i) => x + (i === 0 ? 25 : (i === 1 ? -15 : 10)))).T; st.ikT[st.robot] = T; }
    return T;
  }
  function ikError(robot, th) {
    const K = kin(robot, th); let Td = ikTarget();
    if (robot.planar && !robot.task3) { Td = Td.map(r => r.slice()); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) Td[i][j] = K.T[i][j]; } // 2R: position only
    const Vb = logSE3(mm4(transInv(K.T), Td)), rows = ikRows(robot);
    const ew = Math.sqrt(rows.filter(r => r < 3).reduce((s2, r) => s2 + Vb[r] * Vb[r], 0)), ev = Math.sqrt(rows.filter(r => r >= 3).reduce((s2, r) => s2 + Vb[r] * Vb[r], 0));
    return { K, Vb, ew, ev, ok: ew < EPS_W && ev < EPS_V };
  }
  function ikClear() { stopRun(); ik.hist = []; ik.prev = null; ik.start = null; ik.done = false; ik.lastStep = 0; ik.smin = null; }
  function ikBegin() {
    const robot = ROBOTS[st.robot]; let th = thetas().slice();
    if (st.ikInit === 'zero') th = robot.joints.map(() => 0);
    else if (st.ikInit === 'random') th = robot.joints.map(() => Math.round(Math.random() * 360 - 180));
    st.th[st.robot] = th; ik.start = th.slice(); ik.prev = null; ik.done = false;
    const E = ikError(robot, th); ik.hist = [{ w: E.ew, v: E.ev }]; ik.done = E.ok;
  }
  function ikStep() {
    const robot = ROBOTS[st.robot];
    if (!ik.hist.length) ikBegin();
    if (ik.done || ik.hist.length > IK_MAX) { stopRun(); ikRefresh(); return; }
    const th = thetas().slice(), E = ikError(robot, th), rows = ikRows(robot), Tbs = transInv(E.K.T);
    const Jb = E.K.Js.map(c => adj(Tbs, c));               // columns of the body Jacobian J_b = [Ad_{T_bs}] J_s
    const J = rows.map(r => Jb.map(c => c[r])), V = rows.map(r => E.Vb[r]), m = rows.length;
    const A = J.map(a => J.map(b => a.reduce((s2, x, i) => s2 + x * b[i], 0)));   // J Jᵀ
    const eg = eigSym(A), lmax = Math.max(1e-12, ...eg.vals), lam2 = st.ikMethod === 'dls' ? DLS_LAMBDA * DLS_LAMBDA : 0;
    ik.smin = Math.sqrt(Math.max(0, Math.min(...eg.vals)));
    const UtV = eg.vals.map((_, k) => { let s2 = 0; for (let i = 0; i < m; i++) s2 += eg.vecs[i][k] * V[i]; return s2; });
    const g = eg.vals.map(l => (lam2 > 0 ? 1 / (l + lam2) : (l > 1e-10 * lmax ? 1 / l : 0)));
    const y = Array.from({ length: m }, (_, i) => eg.vals.reduce((s2, _, k) => s2 + eg.vecs[i][k] * g[k] * UtV[k], 0));
    const dth = J[0].map((_, j) => J.reduce((s2, row, i) => s2 + row[j] * y[i], 0)); // Δθ = Jᵀ (J Jᵀ + λ²I)⁻¹ V  (λ = 0: pseudoinverse)
    ik.prev = th.slice(); ik.lastStep = Math.sqrt(dth.reduce((s2, x) => s2 + x * x, 0)) / D2R;
    const nt = th.map((t, j) => wrapDeg(t + dth[j] / D2R)); st.th[st.robot] = nt;
    const E2 = ikError(robot, nt); ik.hist.push({ w: E2.ew, v: E2.ev }); ik.done = E2.ok;
    if (ik.done || ik.hist.length > IK_MAX) stopRun();
    ikRefresh();
  }
  function stopRun() { if (ik.timer) { clearInterval(ik.timer); ik.timer = 0; } const b = document.getElementById('labIkRun'); if (b) b.textContent = 'Run'; }
  function ikRun() {
    if (ik.timer) { stopRun(); return; }
    if (ik.done || ik.hist.length > IK_MAX) ikClear();
    ikStep(); if (ik.done || ik.hist.length > IK_MAX) return;
    ik.timer = setInterval(() => { if (!canvas || !canvas.isConnected || st.scene !== 'ik') { stopRun(); return; } ikStep(); }, 450);
    const b = document.getElementById('labIkRun'); if (b) b.textContent = 'Stop';
  }
  function ikRestart() { stopRun(); const start = ik.start; ikClear(); if (start && st.ikInit === 'current') st.th[st.robot] = start.slice(); ikBegin(); ikRefresh(); }
  function ikRefresh() { const sl = document.getElementById('labSliders'); if (sl) sl.innerHTML = slidersHtml(); const t = document.getElementById('labIkTarget'); if (t) t.innerHTML = ikTargetInputs(); persist(); schedule(); }
  function ikTargetInputs() {
    const robot = ROBOTS[st.robot], T = ikTarget(), p = col(T, 3);
    const f = (k, l, v, step) => `<label class="lab-ik-in">${l}<input type="number" step="${step}" value="${Math.round(v * 1000) / 1000}" data-lab-ikt="${k}"></label>`;
    let h = f('x', 'x (m)', p[0], 0.05) + (robot.planar ? '' : f('y', 'y (m)', p[1], 0.05)) + f('z', 'z (m)', p[2], 0.05);
    if (robot.task3) h += f('phi', 'φ (°)', Math.atan2(T[2][0], T[0][0]) / D2R, 5);
    return h + `<div class="hint" style="margin:0">${robot.planar ? (robot.task3 ? 'Tap the picture to move the target point (φ is kept).' : 'Tap the picture to move the target point. The 2R arm ignores the target orientation.') : 'The orientation stays as it is when you change x, y, z.'}</div>`;
  }
  function ikSetTarget(k, val) {
    const robot = ROBOTS[st.robot], T = ikTarget().map(r => r.slice());
    if (!Number.isFinite(val)) return;
    if (k === 'x') T[0][3] = val; else if (k === 'y') T[1][3] = val; else if (k === 'z') T[2][3] = val;
    else if (k === 'phi') { const Rm = Ry(val * D2R); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) T[i][j] = Rm[i][j]; }
    if (robot.planar) T[1][3] = 0;
    st.ikT[st.robot] = T; ikClear(); ikRefresh();
  }
  function ikToolbarHtml() {
    if (st.scene !== 'ik') return '';
    return `<div class="lab-toolbar"><button class="btn btn-sm btn-primary" data-lab-ik="step">Step</button><button class="btn btn-sm btn-primary" data-lab-ik="run" id="labIkRun">${ik.timer ? 'Stop' : 'Run'}</button><button class="btn btn-sm btn-ghost" data-lab-ik="restart" title="Restart from initial guess">Restart</button><span class="lab-toolbar-info" id="labIkMini"></span></div>`;
  }
  function ikMini(robot) {
    const el = document.getElementById('labIkMini'); if (!el) return;
    const hs = ik.hist, useW = !(robot.planar && !robot.task3);
    if (!hs.length) { el.textContent = 'Press Step or Run'; return; }
    const l = hs[hs.length - 1];
    el.innerHTML = `Iteration ${hs.length - 1}${useW ? ' · ‖ω_b‖ ' + fmt(l.w, 4) : ''} · ‖v_b‖ ${fmt(l.v, 4)} m${ik.done ? ' · <strong class="lab-good">converged</strong>' : (hs.length > IK_MAX ? ' · <strong class="lab-bad">not converged</strong>' : '')}`;
  }
  function ikPanelHtml() {
    if (st.scene !== 'ik') return '';
    const opt = (v, l, cur) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`;
    return `<div class="lab-ik">
      <div class="lab-tries-head">Newton–Raphson IK settings</div>
      <div class="lab-ik-sel"><div class="field"><label for="labIkInit">Initial guess</label><select id="labIkInit">${opt('current', 'Current pose', st.ikInit)}${opt('zero', 'Zero pose', st.ikInit)}${opt('random', 'Random pose', st.ikInit)}</select></div>
      <div class="field"><label for="labIkMethod">Method</label><select id="labIkMethod">${opt('pinv', 'Pseudoinverse J†', st.ikMethod)}${opt('dls', 'Damped least squares (λ = 0.2)', st.ikMethod)}</select></div></div>
      <div class="lab-tries-head">Target</div>
      <div class="lab-poses"><button class="btn btn-sm" data-lab-ik="random">Random reachable target</button><button class="btn btn-sm" data-lab-ik="here">Target = current pose</button></div>
      <div class="lab-ik-target" id="labIkTarget">${ikTargetInputs()}</div>
    </div>`;
  }
  function ikPlot() {
    const hs = ik.hist; if (!hs.length) return '';
    const W = 260, H = 96, L = 30, n = Math.max(5, hs.length - 1), lo = -7, hi = 1;
    const X = (i) => L + (W - L - 6) * i / n, Y = (e) => 6 + (H - 20) * (hi - Math.max(lo, Math.min(hi, Math.log10(Math.max(e, 1e-12))))) / (hi - lo);
    const line = (key, c) => `<polyline fill="none" stroke="${c}" stroke-width="2" points="${hs.map((h, i) => X(i).toFixed(1) + ',' + Y(h[key]).toFixed(1)).join(' ')}"/>` + hs.map((h, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(h[key]).toFixed(1)}" r="2.2" fill="${c}"/>`).join('');
    const robot = ROBOTS[st.robot], useW = !(robot.planar && !robot.task3);
    let g = '';
    for (let e = lo; e <= hi; e += 2) g += `<line x1="${L}" x2="${W - 6}" y1="${Y(Math.pow(10, e))}" y2="${Y(Math.pow(10, e))}" stroke="currentColor" stroke-opacity=".12"/><text x="${L - 4}" y="${Y(Math.pow(10, e)) + 3}" text-anchor="end" font-size="9" fill="currentColor" fill-opacity=".6">1e${e}</text>`;
    g += `<line x1="${L}" x2="${W - 6}" y1="${Y(EPS_V)}" y2="${Y(EPS_V)}" stroke="#3182ce" stroke-dasharray="3 3" stroke-opacity=".6"/>`;
    if (useW) g += `<line x1="${L}" x2="${W - 6}" y1="${Y(EPS_W)}" y2="${Y(EPS_W)}" stroke="#e53e3e" stroke-dasharray="3 3" stroke-opacity=".6"/>`;
    g += `<text x="${(L + W) / 2}" y="${H - 3}" text-anchor="middle" font-size="9" fill="currentColor" fill-opacity=".6">iteration</text>`;
    return `<svg class="lab-ik-plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="error versus iteration">${g}${useW ? line('w', '#e53e3e') : ''}${line('v', '#3182ce')}</svg><div class="lab-ik-legend">${useW ? '<span style="color:#e53e3e">● ‖ω_b‖ (rad)</span>' : ''}<span style="color:#3182ce">● ‖v_b‖ (m)</span> · dashed = stop threshold</div>`;
  }
  function ikReadout(robot) {
    const hs = ik.hist, it = Math.max(0, hs.length - 1), last = hs[hs.length - 1], useW = !(robot.planar && !robot.task3);
    let h = '<div class="lab-ro-sub">Newton–Raphson IK</div>';
    if (!hs.length) { const E = ikError(robot, thetas()); return h + `<div class="lab-ro-row"><span>Error now</span><strong>${useW ? '‖ω_b‖ = ' + fmt(E.ew, 4) + ' rad · ' : ''}‖v_b‖ = ${fmt(E.ev, 4)} m</strong></div><div class="lab-ik-msg">Press <strong>Step</strong> for one iteration or <strong>Run</strong> to iterate until it converges.</div>`; }
    h += `<div class="lab-ro-row"><span>Iteration</span><strong>${it}</strong></div>`;
    if (useW) h += `<div class="lab-ro-row"><span>‖ω_b‖ angle error</span><strong>${fmt(last.w, 5)} rad (${fmt(last.w / D2R, 2)}°)</strong></div>`;
    h += `<div class="lab-ro-row"><span>‖v_b‖ position error</span><strong>${fmt(last.v, 5)} m</strong></div>`;
    if (it > 0) h += `<div class="lab-ro-row"><span>Last step ‖Δθ‖</span><strong class="${ik.lastStep > 60 ? 'lab-bad' : ''}">${fmt(ik.lastStep, 1)}°</strong></div><div class="lab-ro-row"><span>Smallest singular value of J</span><strong class="${ik.smin < 0.02 ? 'lab-bad' : ik.smin < 0.08 ? 'lab-warn' : ''}">${fmt(ik.smin, 4)}</strong></div>`;
    h += ikPlot();
    let msg;
    if (ik.done) msg = `<strong class="lab-good">Converged</strong> after ${it} iteration${it === 1 ? '' : 's'}. Solution θ = (${thetas().map(x => fmt(x, 1)).join(', ')})°.`;
    else if (it >= IK_MAX) msg = `<strong class="lab-bad">Not converged</strong> after ${IK_MAX} iterations. Is the target out of reach, or is the arm stuck at a singularity?`;
    else if (ik.lastStep > 60) msg = `<strong class="lab-warn">Big step.</strong> J is close to singular here, so \\(J^{\\dagger}\\) turns a small error into a large joint change.`;
    else msg = ik.timer ? 'Running…' : 'Press Step again, or Run.';
    return h + `<div class="lab-ik-msg">${msg}</div>`;
  }

  // ---- extra scenes: rotations, analytic / all IK, self-motion, trajectories ----
  const R2D = 180 / Math.PI, FC = ['#e53e3e', '#38a169', '#3182ce'], PINK = '#d53f8c', ORANGE = '#dd6b20', BLUE = '#3182ce';
  const wrapD = (d) => ((d + 180) % 360 + 360) % 360 - 180;
  const dotN = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const SXc = {}; // per-scene caches (not saved)
  const XS = () => { st.x = st.x || {}; const X = SX[st.scene]; if (!X) return {}; if (!st.x[st.scene]) st.x[st.scene] = X.init(); return st.x[st.scene]; };
  let anim = 0, animLast = 0;
  function animStop() { if (anim) cancelAnimationFrame(anim); anim = 0; SXc.rotAnim = null; }
  function animStart(tick) {
    if (anim) cancelAnimationFrame(anim); animLast = 0;
    const loop = (ts) => {
      if (!canvas || !canvas.isConnected) { anim = 0; return; }
      const dt = animLast ? Math.min(0.1, (ts - animLast) / 1000) : 0; animLast = ts;
      const go = tick(dt) !== false; draw();
      anim = go ? requestAnimationFrame(loop) : 0; if (!go) { refreshPanel(); persist(); }
    };
    anim = requestAnimationFrame(loop);
  }
  function setPlayBtn() { const b = document.querySelector('[data-lab-x="play"]'); if (b) b.textContent = anim ? '❚❚ Pause' : '▶ Play'; }
  function setTimeUi(X) { const x = XS(), T = X.dur(), el = document.querySelector('[data-lab-xin="t"]'), o = document.getElementById('labXo-t'); if (el) { el.max = T; el.value = Math.min(x.t, T); } if (o) o.textContent = Math.min(x.t, T).toFixed(2) + ' s'; }
  function playToggle(X) {
    const x = XS(); if (anim) { animStop(); x.playing = false; setPlayBtn(); return; }
    if (x.t >= X.dur() - 1e-6) x.t = 0; x.edit = false; x.playing = true;
    animStart((dt) => { x.t = Math.min(X.dur(), x.t + dt); setTimeUi(X); if (x.t >= X.dur()) { x.playing = false; return false; } });
    setPlayBtn();
  }
  function refreshPanel() { const X = SX[st.scene], el = document.getElementById('labXPanel'); if (!X || !el) return; el.innerHTML = X.panel(); if (typeof renderMath === 'function') { try { renderMath(el); } catch (e) {} } }
  function syncSliders(th) { th.forEach((v, i) => { const s = document.querySelector(`[data-lab-joint="${i}"]`); if (s) s.value = v; const o = document.getElementById('labOut' + i); if (o) o.textContent = Math.round(v * 10) / 10 + '°'; }); }
  // panel widgets
  const rng = (name, label, min, max, step, unit, dec, opt) => { opt = opt || {}; const v = opt.val != null ? opt.val : XS()[name]; return `<label class="lab-xrow"><span>${label}</span><input type="range" data-lab-xin="${name}" min="${min}" max="${max}" step="${step}" value="${v}" data-unit="${unit}" data-dec="${dec}" ${opt.dis ? 'disabled' : ''}><output id="labXo-${name}">${(+v).toFixed(dec)}${unit}</output></label>`; };
  const segc = (name, opts) => { const v = XS()[name]; return `<div class="lab-xseg">${opts.map(([k, l]) => `<button class="chip ${String(v) === String(k) ? 'active' : ''}" data-lab-x="set:${name}:${k}">${l}</button>`).join('')}</div>`; };
  const selc = (name, label, opts) => `<label class="lab-xrow lab-xsel"><span>${label}</span><select data-lab-xin="${name}">${opts.map(([k, l]) => `<option value="${k}" ${String(XS()[name]) === String(k) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const xhead = (s) => `<div class="lab-tries-head">${s}</div>`;
  const xlab = (s) => `<div class="lab-xlabel">${s}</div>`;
  const xnote = (s) => `<div class="lab-xnote">${s}</div>`;
  const timeRow = (X) => { const x = XS(), T = X.dur(), t = Math.min(x.t || 0, T); return `<label class="lab-xrow"><span>Time t</span><input type="range" data-lab-xin="t" min="0" max="${T}" step="0.01" value="${t}" data-unit=" s" data-dec="2"><output id="labXo-t">${t.toFixed(2)} s</output></label><div class="lab-xbtns"><button class="btn btn-sm btn-primary" data-lab-x="play">${anim ? '❚❚ Pause' : '▶ Play'}</button></div>`; };
  const row = (a, b, cls) => `<div class="lab-ro-row"><span>${a}</span><strong class="${cls || ''}">${b}</strong></div>`;

  // small linear algebra
  function gauss(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; if (Math.abs(d) < 1e-14) return null;
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / d; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  }
  function pinvSolve(Jc, V, lam2) { // Jc = list of columns
    const n = Jc.length, m = V.length;
    if (n <= m) { const A = Jc.map(a => Jc.map(b => dotN(a, b))); A.forEach((r, i) => { r[i] += lam2; }); return gauss(A, Jc.map(a => dotN(a, V))); }
    const A = []; for (let i = 0; i < m; i++) { A.push([]); for (let j = 0; j < m; j++) { let s = 0; for (let k = 0; k < n; k++) s += Jc[k][i] * Jc[k][j]; A[i].push(s + (i === j ? lam2 : 0)); } }
    const y = gauss(A, V); return y && Jc.map(c => dotN(c, y));
  }
  function kinLite(robot, thDeg) {
    let C = I4(); const Js = [], cum = [C];
    robot.joints.forEach((j, k) => { const w = rot(C, j.w), q = apply(C, j.q); Js.push([...w, ...mul(cross(w, q), -1)]); C = mm4(C, expScrew(j.w, j.v, thDeg[k] * D2R)); cum.push(C); });
    return { T: mm4(C, robot.M), Js, cum };
  }
  const skelOf = (robot, th) => { const K = kinLite(robot, th); return robot.skel.map(([pt, k]) => apply(K.cum[k], pt)); };
  const toolOf = (robot, th) => col(kinLite(robot, th).T, 3);
  function nrIter(robot, Td, th, its, tol) {
    for (let k = 0; k < its; k++) {
      const K = kinLite(robot, th), Ti = transInv(K.T), Vb = logSE3(mm4(Ti, Td));
      if (tol && Math.hypot(...Vb) < tol) return { th, ok: true };
      const d = pinvSolve(K.Js.map(c => adj(Ti, c)), Vb, 1e-10); if (!d) return { th, ok: false };
      const mx = Math.max(...d.map(Math.abs)), sc = mx > 0.6 ? 0.6 / mx : 1;
      th = th.map((v, i) => v + d[i] * sc * R2D);
    }
    return { th, ok: !tol };
  }
  const poseErr = (robot, th, Td) => { const K = kinLite(robot, th), e = logSE3(mm4(transInv(K.T), Td)); return Math.hypot(...e); };
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // planar 2R analytic IK (links 0.6 and 0.45, angles in the x–z plane); elbow down = θ2 > 0
  const L1 = 0.6, L2 = 0.45;
  function ik2r(x, z, up, tol) {
    let c2 = (x * x + z * z - L1 * L1 - L2 * L2) / (2 * L1 * L2); const t = tol || 1e-9;
    if (c2 > 1 + t || c2 < -1 - t) return null; c2 = Math.max(-1, Math.min(1, c2));
    const s2 = (up ? -1 : 1) * Math.sqrt(1 - c2 * c2), t2 = Math.atan2(s2, c2), t1 = Math.atan2(z, x) - Math.atan2(L2 * s2, L1 + L2 * c2);
    return [wrapD(t1 * R2D), t2 * R2D];
  }
  // tiny SVG plot
  function svgPlot(o) {
    const w = 320, h = 128, ml = 38, mr = 8, mt = 18, mb = 16, x0 = o.x[0], x1 = Math.max(o.x[1], x0 + 1e-6);
    let lo = Infinity, hi = -Infinity;
    o.series.forEach(S => S.pts.forEach(p => { if (isFinite(p[1])) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } }));
    (o.lines || []).forEach(L => { lo = Math.min(lo, L.y); hi = Math.max(hi, L.y); });
    if (o.y) { lo = o.y[0]; hi = o.y[1]; }
    if (o.cap != null) { hi = Math.min(hi, o.cap); lo = Math.max(lo, -o.cap); }
    if (!isFinite(lo)) { lo = 0; hi = 1; } if (hi - lo < 1e-9) { hi += 0.5; lo -= 0.5; }
    if (!o.y) { const pad = (hi - lo) * 0.08; hi += pad; if (lo < 0) lo -= pad; }
    const X = (t) => (ml + (t - x0) / (x1 - x0) * (w - ml - mr)).toFixed(1), Y = (v) => (mt + (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo) * (h - mt - mb)).toFixed(1);
    const tk = (v) => (Math.abs(v) >= 100 ? Math.round(v) : Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(Math.abs(v) >= 1 ? 1 : 2));
    const dmap = JSON.stringify({ w, h, l: ml, r: w - mr, t: mt, b: h - mb, x0, x1, y0: lo, y1: hi });
    let s = `<svg viewBox="0 0 ${w} ${h}" class="lab-plot-svg" role="img" aria-label="${o.title.replace(/<[^>]+>/g, '')}" data-map='${dmap}'>`;
    s += `<line x1="${ml}" y1="${mt}" x2="${ml}" y2="${h - mb}" class="lp-axis"/>`;
    if (lo < 0 && hi > 0) s += `<line x1="${ml}" y1="${Y(0)}" x2="${w - mr}" y2="${Y(0)}" class="lp-axis"/>`; else s += `<line x1="${ml}" y1="${h - mb}" x2="${w - mr}" y2="${h - mb}" class="lp-axis"/>`;
    s += `<text x="${ml - 4}" y="${mt + 4}" text-anchor="end" class="lp-tick">${tk(hi)}</text><text x="${ml - 4}" y="${h - mb}" text-anchor="end" class="lp-tick">${tk(lo)}</text>`;
    s += `<text x="${ml}" y="${h - 3}" class="lp-tick">0</text><text x="${w - mr}" y="${h - 3}" text-anchor="end" class="lp-tick">${x1.toFixed(1)} s</text>`;
    (o.lines || []).forEach(L => { if (L.zone) { const yl = +Y(L.y), y0 = L.zone === 'above' ? mt : yl, y1 = L.zone === 'above' ? yl : h - mb; if (y1 > y0) s += `<rect x="${ml}" y="${y0}" width="${w - mr - ml}" height="${y1 - y0}" class="lp-zone"/>`; } });
    (o.lines || []).forEach(L => { s += `<line x1="${ml}" y1="${Y(L.y)}" x2="${w - mr}" y2="${Y(L.y)}" stroke-dasharray="4 3" style="stroke:${L.color}" stroke-width="1.2"/>`; if (L.label) s += `<text x="${w - mr - 2}" y="${+Y(L.y) - 3}" text-anchor="end" class="lp-tick" style="fill:${L.color}">${L.label}</text>`; });
    o.series.forEach(S => {
      const parts = []; let cur = [];
      S.pts.forEach(p => { if (isFinite(p[1])) cur.push(X(p[0]) + ',' + Y(p[1])); else if (cur.length) { parts.push(cur); cur = []; } }); if (cur.length) parts.push(cur);
      parts.forEach(c => { s += `<polyline points="${c.join(' ')}" fill="none" style="stroke:${S.color}" stroke-width="${S.width || 1.8}" ${S.dash ? `stroke-dasharray="${S.dash}"` : ''} stroke-linejoin="round"/>`; });
      if (S.bad) { let run = []; const flush = () => { if (run.length > 1) s += `<polyline points="${run.join(' ')}" fill="none" style="stroke:${S.color}" stroke-width="4" stroke-linecap="round"/>`; run = []; };
        S.pts.forEach(p => { if (isFinite(p[1]) && S.bad(p[1])) run.push(X(p[0]) + ',' + Y(p[1])); else flush(); }); flush(); }
    });
    (o.dots || []).forEach(d => { s += d[3] ? `<circle cx="${X(d[0])}" cy="${Y(d[1])}" r="4.5" style="fill:${d[2] || 'var(--text)'};stroke:var(--panel,#111)" stroke-width="1.2"/><circle cx="${X(d[0])}" cy="${Y(d[1])}" r="10" class="lab-dragdot" data-svgdrag="${d[3]}"/>` : `<circle cx="${X(d[0])}" cy="${Y(d[1])}" r="3" style="fill:${d[2] || 'var(--text)'}"/>`; });
    if (o.cursor != null) s += `<line x1="${X(o.cursor)}" y1="${mt}" x2="${X(o.cursor)}" y2="${h - mb}" class="lp-cursor"/>`;
    return `<div class="lab-plot"><div class="lp-title">${o.title}</div>${s}</svg></div>`;
  }
  const RX = String.raw;
  const num = (v, n) => { const t = fmt(v, n || 2); return t[0] === '-' ? t : RX`\phantom{-}` + t; }; // same width for + and −, so matrices do not jump
  const mat = (T, colored, n) => RX`\begin{bmatrix}` + [0, 1, 2].map(i => [0, 1, 2].map(j => colored ? RX`\color{${FC[j]}}{${num(T[i][j], n)}}` : num(T[i][j], n)).join(' & ')).join(RX` \\ `) + RX`\end{bmatrix}`;
  const vec = (v, n) => RX`\begin{bmatrix}` + v.map(x => num(x, n)).join(RX` \\ `) + RX`\end{bmatrix}`;

  // ---- scene 7: rotation and screw playground ----
  const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], xyz: unit([1, 1, 1]), yz: unit([0, 1, 1]) };
  const ROT_T0 = (() => { const T = mm4(expScrew([0, 0, 1], [0, 0, 0], 30 * D2R), expScrew([1, 0, 0], [0, 0, 0], -40 * D2R)); T[0][3] = 0.45; T[1][3] = 0.15; T[2][3] = 0.2; return T; })();
  // ---- time scaling ----
  function profileOf(x) {
    if (x.prof === 'cubic' || x.prof === 'quintic') {
      const T = x.T, q = x.prof === 'quintic';
      const f = (t) => { const u = Math.max(0, Math.min(1, t / T)); return q ? [10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5, (30 * u * u - 60 * u ** 3 + 30 * u ** 4) / T, (60 * u - 180 * u * u + 120 * u ** 3) / (T * T)] : [3 * u * u - 2 * u ** 3, (6 * u - 6 * u * u) / T, (6 - 12 * u) / (T * T)]; };
      return { T, f, peakV: (q ? 1.875 : 1.5) / T, peakA: (q ? 5.7735 : 6) / (T * T) };
    }
    const k = x.prof === 'scurve' ? 0.25 : 0, a = x.a; let v = x.v; const vlim = Math.sqrt(a * (1 - k)), tri = v > vlim; if (tri) v = vlim;
    const ta = v / (a * (1 - k)), tj = k * ta, tc = Math.max(0, (1 - v * ta) / v), T = 2 * ta + tc;
    const accP = (u) => (k === 0 ? a : u < tj ? a * u / tj : u < ta - tj ? a : a * Math.max(0, ta - u) / tj);
    const acc = (t) => (t < 0 ? 0 : t < ta ? accP(t) : t < ta + tc ? 0 : t <= T ? -accP(t - ta - tc) : 0);
    const N = 3000, dt = T / N, Sv = [0], Vv = [0];
    for (let i = 1; i <= N; i++) { Vv.push(Vv[i - 1] + acc((i - 0.5) * dt) * dt); Sv.push(Sv[i - 1] + (Vv[i - 1] + Vv[i]) / 2 * dt); }
    const sN = Sv[N];
    const f = (t) => { const u = Math.max(0, Math.min(N, t / dt)), i = Math.min(N - 1, Math.floor(u)), r = u - i; return [(Sv[i] + r * (Sv[i + 1] - Sv[i])) / sN, (Vv[i] + r * (Vv[i + 1] - Vv[i])) / sN, acc(t) / sN]; };
    return { T, f, peakV: v, peakA: a, tri };
  }
  // ---- self-motion of the 7-joint LBR ----
  function nullVec(Js) { const G = Js.map(a => Js.map(b => dotN(a, b))), e = eigSym(G); let k = 0; e.vals.forEach((v, i) => { if (v < e.vals[k]) k = i; }); return e.vecs.map(r => r[k]); }
  function selfPath() {
    const r = ROBOTS.lbr, th0 = r.poses.example.slice(), T0 = kinLite(r, th0).T;
    const pts = (th) => { const K = kinLite(r, th); return { S: [0, 0, 0.3595], E: apply(K.cum[3], [0, 0, 0.7795]), W: apply(K.cum[5], [0, 0, 1.1795]) }; };
    const p0 = pts(th0), u = unit(sub(p0.W, p0.S)), perp = (E) => { const d = sub(E, p0.S); return sub(d, mul(u, dot(d, u))); }, ref = unit(perp(p0.E));
    const psiOf = (th) => { const e = perp(pts(th).E); return Math.atan2(dot(cross(ref, e), u), dot(ref, e)) * R2D; };
    const walk = (dir) => {
      const out = []; let th = th0.slice(), pn = null, last = 0;
      for (let i = 0; i < 900; i++) {
        let n = nullVec(kinLite(r, th).Js);
        if (pn) { if (dotN(n, pn) < 0) n = n.map(v => -v); }
        else if ((psiOf(th.map((v, k) => v + n[k])) - last) * dir < 0) n = n.map(v => -v);
        pn = n; th = nrIter(r, T0, th.map((v, k) => v + n[k] * 1.0), 2).th;
        let p = psiOf(th); p = last + wrapD(p - last); if ((p - last) * dir <= 0) break; last = p;
        out.push({ psi: p, th: th.slice(), E: pts(th).E }); if (Math.abs(p) >= 150) break;
      }
      return out;
    };
    const s = walk(-1).reverse().concat([{ psi: 0, th: th0, E: p0.E }], walk(1));
    return { s, T0, S: p0.S, W: p0.W, p0: col(T0, 3) };
  }
  function selfAt(d, psi) {
    const s = d.s; if (psi <= s[0].psi) return s[0].th.slice(); if (psi >= s[s.length - 1].psi) return s[s.length - 1].th.slice();
    let i = 0; while (i < s.length - 2 && s[i + 1].psi < psi) i++;
    const r = (psi - s[i].psi) / (s[i + 1].psi - s[i].psi); return s[i].th.map((v, k) => v + r * (s[i + 1].th[k] - v));
  }
  // ---- all IK solutions of a 6R arm ----
  function solveAll(r, th) {
    const Td = kinLite(r, th).T, out = [], rnd = mulberry(11);
    const same = (a, b) => a.every((v, i) => Math.abs(wrapD(v - b[i])) < 1);
    const take = (q) => { if (!q) return; q = q.map(wrapD); if (poseErr(r, q, Td) > 1e-6) return; if (!out.some(o => same(o, q))) out.push(q); };
    const tryFrom = (q) => { const res = nrIter(r, Td, q, 80, 1e-9); if (res.ok) take(res.th); };
    take(th.slice());
    for (let i = 0; i < 120 && out.length < 8; i++) tryFrom(th.map(() => rnd() * 360 - 180));
    for (let pass = 0; pass < 3 && out.length < 8; pass++) out.slice().forEach(q => { // flip shoulder, elbow and wrist of every solution found so far
      tryFrom([q[0], q[1], q[2], q[3] + 180, -q[4], q[5] + 180]); tryFrom([q[0] + 180, -q[1], -q[2], q[3], q[4], q[5]]); tryFrom([q[0], q[1] + q[2], -q[2], q[3], q[4], q[5]]); tryFrom([q[0] + 180, q[1], q[2], q[3] + 180, -q[4], q[5]]);
    });
    const e0 = st.robot === 'kr6' ? 4.7636 : 0;
    out.sort((a, b) => (a[0] - b[0]) || (a[2] - b[2]) || (a[4] - b[4]));
    const ref = out[0] ? out[0][0] : 0;
    return { Td, list: out.map(q => ({ th: q, label: `θ1 ${Math.abs(wrapD(q[0] - ref)) < 90 ? 'A' : 'B'} · elbow ${q[2] > e0 ? '+' : '−'} · wrist ${q[4] > 0 ? '+' : '−'}` })) };
  }
  // ---- via points ----
  const VIADEF = { planar2r: [[-20, 60], [30, 20], [80, 70], [130, 30]], planar3r: [[0, 40, -30], [40, 20, 30], [90, 40, -40], [120, 10, 20]], ur3e: [[0, -60, 80, -110, -90, 0], [40, -80, 60, -70, -60, 20], [80, -50, 90, -120, -90, 40], [120, -70, 50, -60, -60, 0]] };
  function viaTraj(P, T, avg) {
    const n = P.length, h = T / (n - 1), nj = P[0].length;
    const V = P.map((p, k) => p.map((_, j) => { if (k === 0 || k === n - 1) return 0; const m0 = (P[k][j] - P[k - 1][j]) / h, m1 = (P[k + 1][j] - P[k][j]) / h; return avg || m0 * m1 > 0 ? (m0 + m1) / 2 : 0; }));
    const ev = (t) => {
      const k = Math.max(0, Math.min(n - 2, Math.floor(t / h))), u = Math.max(0, Math.min(1, (t - k * h) / h)), u2 = u * u, u3 = u2 * u;
      const q = [], qd = [], qdd = [];
      for (let j = 0; j < nj; j++) {
        const a = P[k][j], b = P[k + 1][j], va = V[k][j] * h, vb = V[k + 1][j] * h;
        q.push((2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * va + (-2 * u3 + 3 * u2) * b + (u3 - u2) * vb);
        qd.push(((6 * u2 - 6 * u) * a + (3 * u2 - 4 * u + 1) * va + (-6 * u2 + 6 * u) * b + (3 * u2 - 2 * u) * vb) / h);
        qdd.push(((12 * u - 6) * a + (6 * u - 4) * va + (-12 * u + 6) * b + (6 * u - 2) * vb) / (h * h));
      }
      return { q, qd, qdd };
    };
    const N = 300, smp = []; for (let i = 0; i <= N; i++) { const t = T * i / N; smp.push(Object.assign({ t }, ev(t))); }
    const pv = [], pa = []; for (let j = 0; j < nj; j++) { pv.push(Math.max(...smp.map(s => Math.abs(s.qd[j])))); pa.push(Math.max(...smp.map(s => Math.abs(s.qdd[j])))); }
    return { ev, smp, pv, pa, h, n };
  }

  // ---- B-spline (clamped, uniform knots) ----
  const BSDEF = { planar2r: [[-20, 60], [10, 5], [55, 110], [100, 15], [140, 70]], ur3e: [[0, -60, 80, -110, -90, 0], [40, -100, 30, -40, -60, 40], [70, -30, 110, -150, -90, -20], [110, -90, 40, -60, -50, 30], [140, -60, 80, -110, -90, 0]], kr6: [[-30, -40, 60, 0, 40, 0], [10, -80, 120, 40, 80, 60], [50, -20, 40, -40, 20, -30], [90, -70, 110, 30, 70, 40], [120, -40, 60, 0, 40, 0]] };
  function bsplTraj(P, T, deg) {
    const n = P.length - 1, p = Math.max(1, Math.min(deg, n)), nj = P[0].length, m = n + p + 1, U = [];
    for (let i = 0; i <= m; i++) U.push(i <= p ? 0 : i >= m - p ? 1 : (i - p) / (n - p + 1));
    const N = (i, k, u) => { if (k === 0) return (U[i] <= u && u < U[i + 1]) || (u >= 1 && U[i] < 1 && U[i + 1] >= 1) ? 1 : 0; let a = 0, b = 0; if (U[i + k] > U[i]) a = (u - U[i]) / (U[i + k] - U[i]) * N(i, k - 1, u); if (U[i + k + 1] > U[i + 1]) b = (U[i + k + 1] - u) / (U[i + k + 1] - U[i + 1]) * N(i + 1, k - 1, u); return a + b; };
    const qAt = (u) => { u = Math.max(0, Math.min(1, u)); const q = new Array(nj).fill(0); for (let i = 0; i <= n; i++) { const w = N(i, p, u); if (w) for (let j = 0; j < nj; j++) q[j] += w * P[i][j]; } return q; };
    const ev = (t) => { const u = t / T, d = 1e-4, a = qAt(u - d), b = qAt(u), c = qAt(u + d), lo = Math.max(0, u - d), hi = Math.min(1, u + d);
      return { q: b, qd: b.map((_, j) => (c[j] - a[j]) / ((hi - lo) * T || 1)), qdd: b.map((_, j) => (u - d < 0 || u + d > 1) ? NaN : (c[j] - 2 * b[j] + a[j]) / ((d * T) ** 2)) }; };
    const G = P.map((_, i) => { let g = 0; for (let k = 1; k <= p; k++) g += U[i + k]; return g / p * T; }); // Greville times: where each point "pulls" hardest
    const S = 240, smp = []; for (let k = 0; k <= S; k++) { const t = T * k / S; smp.push(Object.assign({ t }, ev(t))); }
    smp[0].qdd = smp[1].qdd.slice(); smp[S].qdd = smp[S - 1].qdd.slice();
    const miss = P.map((pt, i) => { const q = qAt(G[i] / T); return Math.max(...pt.map((v, j) => Math.abs(v - q[j]))); });
    return { ev, smp, G, miss, p, n };
  }
  function hull2(pts) { const P = pts.map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = []; P.forEach(q => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }); P.slice().reverse().forEach(q => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }); return lo.slice(0, -1).concat(up.slice(0, -1)); }
  function jointPlane(P, curve, cmp, cur) { // θ1–θ2 plane for the planar arm
    const w = 320, h = 220, m = 30, all = P.concat(curve, cmp || []); let x0 = Math.min(...all.map(q => q[0])), x1 = Math.max(...all.map(q => q[0])), y0 = Math.min(...all.map(q => q[1])), y1 = Math.max(...all.map(q => q[1]));
    const px = (x1 - x0) * 0.08 + 1, py = (y1 - y0) * 0.08 + 1; x0 -= px; x1 += px; y0 -= py; y1 += py;
    const X = (v) => (m + (v - x0) / (x1 - x0) * (w - m - 8)).toFixed(1), Y = (v) => (8 + (y1 - v) / (y1 - y0) * (h - m - 8)).toFixed(1), pl = (A) => A.map(q => X(q[0]) + ',' + Y(q[1])).join(' ');
    let s = `<svg viewBox="0 0 ${w} ${h}" class="lab-plot-svg" role="img" aria-label="joint space plane" data-map='${JSON.stringify({ w, h, l: m, r: w - 8, t: 8, b: h - m, x0, x1, y0, y1 })}'>`;
    s += `<polygon points="${pl(hull2(P))}" style="fill:rgba(56,161,105,0.16);stroke:#38a169" stroke-dasharray="4 3"/>`;
    s += `<polyline points="${pl(P)}" fill="none" style="stroke:var(--muted)" stroke-dasharray="2 3"/>`;
    if (cmp) s += `<polyline points="${pl(cmp)}" fill="none" style="stroke:#3182ce" stroke-width="1.6" stroke-dasharray="5 3"/>`;
    s += `<polyline points="${pl(curve)}" fill="none" style="stroke:${PINK}" stroke-width="2.2"/>`;
    P.forEach((q, i) => { s += `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="4.5" style="fill:var(--text)"/><text x="${+X(q[0]) + 6}" y="${+Y(q[1]) - 6}" class="lp-tick">P${i}</text><circle cx="${X(q[0])}" cy="${Y(q[1])}" r="11" class="lab-dragdot" data-svgdrag="p:${i}"/>`; });
    if (cur) s += `<circle cx="${X(cur[0])}" cy="${Y(cur[1])}" r="5" style="fill:none;stroke:${PINK}" stroke-width="2"/>`;
    s += `<line x1="${m}" y1="${h - m}" x2="${w - 8}" y2="${h - m}" class="lp-axis"/><line x1="${m}" y1="8" x2="${m}" y2="${h - m}" class="lp-axis"/>`;
    s += `<text x="${w - 8}" y="${h - m + 14}" text-anchor="end" class="lp-tick">θ1 (°) ${Math.round(x0)} … ${Math.round(x1)}</text><text x="${m + 4}" y="${h - m - 4}" class="lp-tick">θ2 ↑</text>`;
    return `<div class="lab-plot"><div class="lp-title">Joint space \\((\\theta_1, \\theta_2)\\): green = convex hull of the control points</div>${s}</svg></div>`;
  }

  const SX = {
    rot: {
      ui: { sliders: 'off' }, noRobot: true, robots: null, math: true,
      view: { yaw: -0.65, pitch: 0.38, scale: 1.55, c: [0.22, 0.1, 0.25] },
      init: () => ({ axis: 'z', th: 90, h: 0, about: 's', start: 'aligned' }),
      calc() {
        const x = XS(), w = AXES[x.axis] || AXES.z, thv = SXc.rotAnim != null ? SXc.rotAnim : x.th, E = expScrew(w, mul(w, x.h), thv * D2R), T0 = x.start === 'moved' ? ROT_T0 : I4();
        return { x, w, thv, E, T0, T1: x.about === 's' ? mm4(E, T0) : mm4(T0, E) };
      },
      draw(G) {
        const c = this.calc(), o0 = col(c.T0, 3), o1 = col(c.T1, 3);
        ['x̂s', 'ŷs', 'ẑs'].forEach((n, i) => G.arrow([0, 0, 0], mul(AXES['xyz'[i]], 0.55), FC[i], 1.2, n, [2, 3]));
        G.label([0, 0, 0], '{s}', G.muted, -26, 14);
        if (c.x.start === 'moved' || Math.abs(c.thv) > 0.5 || c.x.h) [0, 1, 2].forEach(i => G.arrow(o0, add(o0, mul(col(c.T0, i), 0.22)), FC[i], 1.4, '', [4, 4]));
        const q = c.x.about === 's' ? [0, 0, 0] : o0, wd = c.x.about === 's' ? c.w : rot(c.T0, c.w);
        G.seg(add(q, mul(wd, -0.5)), add(q, mul(wd, 0.8)), PINK, 2, [7, 5]);
        G.arrow(q, add(q, mul(wd, 0.5)), PINK, 3, 'ω̂');
        const u0 = unit(cross(wd, Math.abs(wd[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), v0 = cross(wd, u0), cc = add(q, mul(wd, 0.62)), rr = 0.08;
        const n = Math.max(2, Math.ceil(Math.abs(c.thv) / 8)); let prev = null;
        for (let i = 0; i <= n; i++) { const a = c.thv * D2R * i / n, pt = add(cc, add(mul(u0, rr * Math.cos(a)), mul(v0, rr * Math.sin(a)))); if (prev) { if (i === n) G.arrow(prev, pt, PINK, 2); else G.seg(prev, pt, PINK, 2); } prev = pt; }
        if (Math.abs(c.thv) > 3) G.label(add(cc, mul(u0, rr * 1.4)), 'θ', PINK);
        const path = []; for (let i = 0; i <= 72; i++) { const a = c.thv * D2R * i / 72, E = expScrew(c.w, mul(c.w, c.x.h), a); path.push(col(c.x.about === 's' ? mm4(E, c.T0) : mm4(c.T0, E), 3)); }
        let len = 0; for (let i = 1; i < path.length; i++) len += norm(sub(path[i], path[i - 1]));
        if (len > 0.01) G.chain(path, PINK, 1.6, [2, 4], 0.85);
        ['x̂b (col 1)', 'ŷb (col 2)', 'ẑb (col 3)'].forEach((nm, i) => G.arrow(o1, add(o1, mul(col(c.T1, i), 0.3)), FC[i], 3.5, nm));
        G.dot3(o1, 4, G.text); G.label(o1, '{b}', G.text, -26, 14);
      },
      readout() {
        const c = this.calc(), w = c.w, x = c.x, f = (v) => num(v, 2);
        let h = `<div class="lab-xfocus"><div class="lab-xmath">\\(R_{sb}' = ${mat(c.T1, true)}\\)</div><div class="lab-xnote">Each <strong>column</strong> of \\(R_{sb}'\\) is the arrow of the same colour: the new axes \\(\\hat x_b, \\hat y_b, \\hat z_b\\) written in {s}.</div></div>`;
        h += row('Rule', x.about === 's' ? RX`\(T_{sb}' = e^{[\mathcal{S}]\theta}\,T_{sb}\): axis fixed in {s}, pre-multiply` : RX`\(T_{sb}' = T_{sb}\,e^{[\mathcal{S}]\theta}\): axis fixed in {b}, post-multiply`);
        if (x.h) h += row('Screw', RX`turns \(\theta\) and slides \(h\theta = ${fmt(x.h * c.thv * D2R, 3)}\) m along the axis`);
        h += `<button class="lab-about-toggle" data-lab-x="more" aria-expanded="${x.more ? 'true' : 'false'}"><span class="lab-about-caret">▸</span> More: \\([\\hat\\omega]\\), \\(e^{[\\hat\\omega]\\theta}\\) and \\(p_{sb}'\\)</button>`;
        if (x.more) {
          const sk = RX`[\hat\omega] = \begin{bmatrix} \phantom{-}0 & ${f(-w[2])} & ${f(w[1])} \\ ${f(w[2])} & \phantom{-}0 & ${f(-w[0])} \\ ${f(-w[1])} & ${f(w[0])} & \phantom{-}0 \end{bmatrix}`;
          h += `<div class="lab-xmath-row"><div>\\(${sk}\\)</div><div>\\(e^{[\\hat\\omega]\\theta} = ${mat(c.E)}\\)</div><div>\\(p_{sb}' = ${vec(col(c.T1, 3))}\\)</div></div>`;
          h += xnote(x.start === 'aligned' ? RX`{b} starts on top of {s}, so \(R_{sb}' = e^{[\hat\omega]\theta}\).` : RX`\(\theta = ${fmt(c.thv, 0)}^\circ = ${fmt(c.thv * D2R, 3)}\) rad. ${x.about === 's' ? 'The axis goes through the origin of {s}, so {b} swings around it.' : 'The axis goes through the origin of {b}, so {b} turns on the spot.'}`);
        }
        return h;
      },
      panel() {
        return xhead('Rotation and screw') + selc('axis', 'Axis \\(\\hat\\omega\\)', [['x', 'x axis (1, 0, 0)'], ['y', 'y axis (0, 1, 0)'], ['z', 'z axis (0, 0, 1)'], ['xyz', '(1, 1, 1)/√3'], ['yz', '(0, 1, 1)/√2']])
          + rng('th', 'Angle θ', -360, 360, 1, '°', 0) + rng('h', 'Pitch h', 0, 0.1, 0.005, ' m/rad', 3)
          + xlab('Rotate about') + segc('about', [['s', '{s}: pre-multiply'], ['b', '{b}: post-multiply']])
          + xlab('Start frame {b}') + segc('start', [['aligned', 'Same as {s}'], ['moved', 'Moved and tilted']])
          + `<div class="lab-xbtns"><button class="btn btn-sm btn-primary" data-lab-x="play">▶ Play 0 → θ</button></div>`;
      },
      act(a) { const x = XS(); if (a === 'more') { x.more = !x.more; return; } if (a !== 'play') return; let t = 0; animStart((dt) => { t += dt; SXc.rotAnim = x.th * Math.min(1, t / 2); if (t >= 2) { SXc.rotAnim = null; return false; } }); },
    },
    time: {
      ui: { sliders: 'lock' }, math: true, robots: ['planar2r', 'planar3r', 'kr6', 'ur3e', 'lbr'],
      init: () => ({ prof: 'cubic', T: 2, v: 1, a: 2, t: 0 }),
      prof() { const x = XS(), key = [x.prof, x.T, x.v, x.a].join(); if (!SXc.prof || SXc.prof.key !== key) SXc.prof = Object.assign(profileOf(x), { key }); return SXc.prof; },
      dur() { return this.prof().T; },
      ends(robot) { const a = robot.poses.example || robot.joints.map(() => 0), d = [70, -60, 50, -40, 30, -20, 10]; return [a, a.map((v, i) => Math.max(-175, Math.min(175, v + d[i])))]; },
      th(robot) { const x = XS(), p = this.prof(), [a, b] = this.ends(robot), s = p.f(Math.min(x.t, p.T))[0]; return a.map((v, i) => v + s * (b[i] - v)); },
      changed(n) { const x = XS(); if (n === 't') return; x.t = Math.min(x.t, this.dur()); setTimeUi(this); const o = document.getElementById('labXo-T'); if (o && (x.prof === 'trap' || x.prof === 'scurve')) o.textContent = this.dur().toFixed(2) + ' s'; },
      draw(G) {
        const [a, b] = this.ends(G.robot), sa = skelOf(G.robot, a), sb = skelOf(G.robot, b);
        G.chain(sa, G.muted, 4, [7, 5], 0.6); G.chain(sb, G.muted, 4, [7, 5], 0.6);
        G.label(sa[sa.length - 1], 'start', G.muted); G.label(sb[sb.length - 1], 'end', G.muted);
        const tr = []; for (let i = 0; i <= 40; i++) tr.push(toolOf(G.robot, a.map((v, k) => v + i / 40 * (b[k] - v)))); G.chain(tr, PINK, 1.6, [2, 4], 0.8);
      },
      readout() {
        const x = XS(), p = this.prof(), t = Math.min(x.t, p.T), cur = p.f(t), lim = x.prof === 'trap' || x.prof === 'scurve', N = 180, pts = [[], [], []];
        for (let i = 0; i <= N; i++) { const tt = p.T * i / N, f = p.f(tt); for (let k = 0; k < 3; k++) pts[k].push([tt, f[k]]); }
        const notes = { cubic: 'Cubic: \\(\\dot s\\) starts and ends at 0, but \\(\\ddot s\\) jumps to ±6/T² at the ends (infinite jerk).', quintic: 'Quintic: \\(\\ddot s\\) also starts and ends at 0, so the start is smooth. Peak \\(\\dot s\\) = 1.875/T instead of 1.5/T.',
          trap: p.tri ? 'v max cannot be reached (v²/a > 1), so the trapezoid becomes a triangle (bang-bang): T = 2/√a.' : 'Trapezoid: accelerate at a, cruise at v, brake at a. T = (a + v²)/(v·a).',
          scurve: 'S-curve: the acceleration ramps up and down instead of jumping (limited jerk), 7 phases.' + (p.tri ? ' v max is not reached, so there is no cruise phase.' : '') };
        let h = row('Duration T', p.T.toFixed(2) + ' s') + row('Now', `t = ${t.toFixed(2)} s · s = ${fmt(cur[0], 3)} · \\(\\dot s\\) = ${fmt(cur[1], 2)} /s · \\(\\ddot s\\) = ${fmt(cur[2], 2)} /s²`) + row('Peaks', `\\(\\dot s\\) max = ${fmt(p.peakV, 2)} /s · \\(\\ddot s\\) max = ${fmt(p.peakA, 2)} /s²`);
        h += xnote(notes[x.prof]);
        h += `<div class="lab-plots">${svgPlot({ title: 's(t): how far along the path', x: [0, p.T], y: [0, 1], series: [{ pts: pts[0], color: BLUE }], cursor: t })}`
          + svgPlot({ title: '\\(\\dot s\\)(t): speed (1/s)', x: [0, p.T], series: [{ pts: pts[1], color: ORANGE }], lines: lim ? [{ y: x.v, color: '#e53e3e', label: 'v' }] : [], cursor: t })
          + svgPlot({ title: '\\(\\ddot s\\)(t): acceleration (1/s²)', x: [0, p.T], series: [{ pts: pts[2], color: '#805ad5' }], lines: lim ? [{ y: x.a, color: '#e53e3e', label: 'a' }, { y: -x.a, color: '#e53e3e' }] : [], cursor: t }) + '</div>';
        return h;
      },
      panel() {
        const x = XS(), lim = x.prof === 'trap' || x.prof === 'scurve';
        return xhead('Time scaling s(t)') + segc('prof', [['cubic', 'Cubic'], ['quintic', 'Quintic'], ['trap', 'Trapezoid'], ['scurve', 'S-curve']])
          + rng('T', 'Duration T', 0.5, 6, 0.1, ' s', 2, lim ? { val: this.dur(), dis: true } : null)
          + rng('v', 'v max (\\(\\dot s\\))', 0.2, 3, 0.05, ' /s', 2, lim ? null : { dis: true }) + rng('a', 'a max (\\(\\ddot s\\))', 0.5, 10, 0.1, ' /s²', 1, lim ? null : { dis: true })
          + xnote(lim ? 'Trapezoid and S-curve: you set the limits, T follows.' : 'Cubic and quintic: you set T. v and a are used by the trapezoid and S-curve.') + timeRow(this);
      },
    },
    path: {
      ui: { sliders: 'off' }, math: true, robots: ['planar2r'],
      init: () => ({ Ax: 0.75, Az: 0.55, Bx: 0.75, Bz: -0.35, elbow: 'down', T: 3, t: 0 }),
      dur() { return XS().T; },
      calc() {
        const x = XS(), key = [x.Ax, x.Az, x.Bx, x.Bz, x.elbow, x.T].join(); if (SXc.path && SXc.path.key === key) return SXc.path;
        const up = x.elbow === 'up', qa = ik2r(x.Ax, x.Az, up), qb = ik2r(x.Bx, x.Bz, up), N = 240, T = x.T, o = { key, ok: !!(qa && qb), N, T, J: [], Tk: [], bad: [], vJ: [], vT: [] };
        if (o.ok) {
          const d = [wrapD(qb[0] - qa[0]), qb[1] - qa[1]]; let prev = qa;
          for (let i = 0; i <= N; i++) {
            const u = i / N, s = 10 * u ** 3 - 15 * u ** 4 + 6 * u ** 5; o.J.push([qa[0] + s * d[0], qa[1] + s * d[1]]);
            const q = ik2r(x.Ax + s * (x.Bx - x.Ax), x.Az + s * (x.Bz - x.Az), up);
            if (q) { q[0] = prev[0] + wrapD(q[0] - prev[0]); prev = q; o.Tk.push(q); o.bad.push(false); } else { o.Tk.push(prev.slice()); o.bad.push(true); }
          }
          const sp = (A, i) => { const i0 = Math.max(0, i - 1), i1 = Math.min(N, i + 1), dt = (i1 - i0) * T / N; return [Math.abs(A[i1][0] - A[i0][0]) / dt, Math.abs(A[i1][1] - A[i0][1]) / dt]; };
          for (let i = 0; i <= N; i++) { o.vJ.push(sp(o.J, i)); const nb = o.bad[i] || o.bad[Math.max(0, i - 1)] || o.bad[Math.min(N, i + 1)]; o.vT.push(nb ? [NaN, NaN] : sp(o.Tk, i)); }
        }
        SXc.path = o; return o;
      },
      idx() { const c = this.calc(); return Math.round(Math.min(1, XS().t / c.T) * c.N); },
      th() { const c = this.calc(); return c.ok ? c.Tk[this.idx()] : null; },
      handles() { const x = XS(); return [{ id: 'A', p: [x.Ax, 0, x.Az] }, { id: 'B', p: [x.Bx, 0, x.Bz] }]; },
      moveHandle(id, px, pz) { const x = XS(); x[id + 'x'] = Math.round(px * 100) / 100; x[id + 'z'] = Math.round(pz * 100) / 100; },
      draw(G) {
        const x = XS(), c = this.calc(), r = G.robot;
        G.circleXZ(L1 + L2, G.muted, 1, [3, 5]); G.circleXZ(L1 - L2, G.muted, 1, [3, 5]);
        const A = [x.Ax, 0, x.Az], B = [x.Bx, 0, x.Bz];
        if (c.ok) {
          for (let i = 0; i < c.N; i += 4) { const j = Math.min(c.N, i + 4), pa = add(A, mul(sub(B, A), i / c.N)), pb = add(A, mul(sub(B, A), j / c.N)); G.seg(pa, pb, c.bad[i] || c.bad[j] ? '#e53e3e' : ORANGE, c.bad[i] || c.bad[j] ? 4 : 2.5); }
          const tj = []; for (let i = 0; i <= c.N; i += 4) tj.push(toolOf(r, c.J[i])); G.chain(tj, BLUE, 2.5, [5, 4], 0.9);
          const k = this.idx(), sk = skelOf(r, c.J[k]); G.chain(sk, BLUE, 12, null, 0.35); G.dot3(sk[sk.length - 1], 5, BLUE);
          if (c.bad[k]) G.label(add(A, mul(sub(B, A), k / c.N)), 'out of reach!', '#e53e3e', 8, 18);
        } else G.seg(A, B, '#e53e3e', 2, [4, 4]);
        G.dot3(A, 7, PINK, G.text); G.label(A, 'A', PINK, 10, -8); G.dot3(B, 7, PINK, G.text); G.label(B, 'B', PINK, 10, -8);
      },
      readout() {
        const x = XS(), c = this.calc(); if (!c.ok) return row('Path', 'A or B is outside the reachable ring. Drag it back inside.', 'lab-bad');
        const k = this.idx(), t = Math.min(x.t, c.T), mx = (v) => Math.max(v[0], v[1]);
        const pj = Math.max(...c.vJ.map(mx)), pt = Math.max(...c.vT.map(v => (isFinite(v[0]) ? mx(v) : 0))), anyBad = c.bad.some(b => b);
        const sp = (v) => (isFinite(v[0]) ? `\\(\\dot\\theta_1\\) = ${fmt(v[0], 0)}, \\(\\dot\\theta_2\\) = ${fmt(v[1], 0)} °/s` : 'out of reach');
        let h = `<div class="lab-ro-row"><span><span style="color:${BLUE}">■</span> Joint-space path (see-through arm)</span><strong>${sp(c.vJ[k])}</strong></div>`;
        h += `<div class="lab-ro-row"><span><span style="color:${ORANGE}">■</span> Straight line in task space (solid arm)</span><strong class="${isFinite(c.vT[k][0]) ? '' : 'lab-bad'}">${sp(c.vT[k])}</strong></div>`;
        h += row('Peak joint speed', `joint space ${fmt(pj, 0)} °/s · straight line ${fmt(pt, 0)} °/s${pt > 2.5 * pj ? ' (spike!)' : ''}`, pt > 2.5 * pj ? 'lab-warn' : '');
        if (anyBad) h += xnote('<strong class="lab-bad">Part of the straight line leaves the reachable ring</strong>, so no joint angles exist there (red). The joint-space path does not care.');
        const s1 = c.vJ.map((v, i) => [c.T * i / c.N, mx(v)]), s2 = c.vT.map((v, i) => [c.T * i / c.N, isFinite(v[0]) ? mx(v) : NaN]);
        h += `<div class="lab-plots">${svgPlot({ title: 'Fastest joint speed (°/s)', x: [0, c.T], series: [{ pts: s1, color: BLUE }, { pts: s2, color: ORANGE }], cursor: t, cap: Math.max(60, pj * 6) })}</div>`;
        return h;
      },
      panel() {
        return xhead('Path from A to B') + segc('elbow', [['down', 'Elbow down'], ['up', 'Elbow up']]) + rng('T', 'Duration T', 1, 8, 0.1, ' s', 1)
          + rng('Ax', 'A: x', -1.1, 1.1, 0.01, ' m', 2) + rng('Az', 'A: z', -1.1, 1.1, 0.01, ' m', 2) + rng('Bx', 'B: x', -1.1, 1.1, 0.01, ' m', 2) + rng('Bz', 'B: z', -1.1, 1.1, 0.01, ' m', 2)
          + xnote('Or drag A and B in the picture.') + timeRow(this);
      },
      changed(n) { if (n === 'T') setTimeUi(this); },
    },
    ik2r: {
      ui: { sliders: 'lock' }, robots: ['planar2r'], math: true,
      init: () => ({ x: 0.7, z: 0.45, pick: 'down' }),
      calc() {
        const x = XS(), r = Math.hypot(x.x, x.z), lo = Math.abs(L1 - L2), hi = L1 + L2, tol = 0.004;
        const n = r > hi + tol || r < lo - tol ? 0 : (Math.abs(r - hi) <= tol || Math.abs(r - lo) <= tol ? 1 : 2);
        const gamma = Math.atan2(x.z, x.x) * R2D, cb = Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - r * r) / (2 * L1 * L2))), ca = r > 1e-9 ? Math.max(-1, Math.min(1, (L1 * L1 + r * r - L2 * L2) / (2 * L1 * r))) : 1;
        const raw = (L1 * L1 + L2 * L2 - r * r) / (2 * L1 * L2);
        return { x, r, n, gamma, beta: Math.acos(cb) * R2D, alpha: Math.acos(ca) * R2D, raw, down: n ? ik2r(x.x, x.z, false, 0.02) : null, up: n ? ik2r(x.x, x.z, true, 0.02) : null };
      },
      th() { const c = this.calc(); if (c.n) return c[c.x.pick]; return [c.gamma, c.r > L1 + L2 ? 0 : 180]; },
      handles() { const x = XS(); return [{ id: 'T', p: [x.x, 0, x.z] }]; },
      moveHandle(id, px, pz) { const x = XS(); x.x = Math.round(px * 100) / 100; x.z = Math.round(pz * 100) / 100; },
      tap(px, pz) { this.moveHandle('T', px, pz); },
      draw(G) {
        const c = this.calc(), r = G.robot, P = [c.x.x, 0, c.x.z], col0 = c.n ? PINK : '#e53e3e';
        G.annulusXZ(L1 - L2, L1 + L2, 'rgba(56,161,105,0.13)'); G.circleXZ(L1 + L2, '#38a169', 1.2, [4, 4]); G.circleXZ(L1 - L2, '#38a169', 1.2, [4, 4]);
        G.label([0.72, 0, 0.78], 'reachable: |L1 − L2| ≤ r ≤ L1 + L2', '#38a169', 0, 0);
        if (c.n === 2) { const other = c[c.x.pick === 'down' ? 'up' : 'down']; G.chain(skelOf(r, other).slice(1), G.muted, 5, [8, 6], 0.8); const sk = skelOf(r, other); G.label(sk[2], c.x.pick === 'down' ? 'elbow up' : 'elbow down', G.muted, 8, -8); }
        const th = this.th(), sk = skelOf(r, th), E = sk[2];
        G.seg([0, 0, 0], P, col0, 1.6, [5, 4]); G.label(mul(P, 0.5), 'r', col0, -14, -6);
        G.label(mul(E, 0.5), 'L1', G.text, -22, -6); G.label(add(E, mul(sub(sk[3], E), 0.5)), 'L2', G.text, 6, -6);
        if (c.n) {
          const ang = (v) => Math.atan2(v[2], v[0]);
          G.arcXZ(E, ang(sub([0, 0, 0], E)), ang(sub(P, E)), 0.09, ORANGE, 'β');
          G.arcXZ([0, 0, 0], ang(P), th[0] * D2R, 0.16, '#805ad5', 'α');
          G.arcXZ([0, 0, 0], 0, ang(P), 0.27, '#38a169', 'γ');
        }
        G.dot3(P, 8, 'rgba(0,0,0,0)', col0); G.label(P, `target (${fmt(c.x.x, 2)}, ${fmt(c.x.z, 2)})`, col0, 10, 16);
      },
      readout() {
        const c = this.calc(), f = (v, d) => fmt(v, d == null ? 2 : d);
        let h = row('Solutions', c.n === 2 ? '2 (elbow down and elbow up)' : c.n === 1 ? '1 (on the edge of the ring: the arm is straight or folded)' : `0 (${c.r > L1 + L2 ? 'r > L1 + L2: too far' : 'r < |L1 − L2|: too close'})`, c.n === 2 ? 'lab-good' : c.n ? 'lab-warn' : 'lab-bad');
        const x = c.x, bad = Math.abs(c.raw) > 1.0001;
        h += `<table class="lab-xtable lab-steps"><tbody>
          <tr><td>1</td><td>Distance to target</td><td>\\(r = ${f(c.r, 3)}\\) m <span class="muted">(reach ${f(Math.abs(L1 - L2))} to ${f(L1 + L2)} m)</span></td></tr>
          <tr><td>2</td><td>Elbow, law of cosines</td><td>${bad ? '<strong class="lab-bad">no triangle: cos β is outside −1…1</strong>' : `\\(\\beta = ${f(c.beta, 1)}^\\circ \\;\\Rightarrow\\; \\theta_2 = \\pm(180^\\circ - \\beta) = \\pm${f(180 - c.beta, 1)}^\\circ\\)`}</td></tr>
          ${c.n ? `<tr><td>3</td><td>Shoulder</td><td>\\(\\gamma = ${f(c.gamma, 1)}^\\circ,\\ \\alpha = ${f(c.alpha, 1)}^\\circ \\;\\Rightarrow\\; \\theta_1 = \\gamma \\mp \\alpha\\)</td></tr>` : ''}
        </tbody></table>`;
        if (c.n) h += `<table class="lab-xtable lab-sols"><thead><tr><th></th><th>θ1</th><th>θ2</th></tr></thead><tbody>
          <tr class="${x.pick === 'down' ? 'active' : ''}" data-lab-x="set:pick:down"><td>Elbow down \\((\\gamma - \\alpha)\\)</td><td>${f(c.down[0], 1)}°</td><td>${f(c.down[1], 1)}°</td></tr>
          <tr class="${x.pick === 'up' ? 'active' : ''}" data-lab-x="set:pick:up"><td>Elbow up \\((\\gamma + \\alpha)\\)</td><td>${f(c.up[0], 1)}°</td><td>${f(c.up[1], 1)}°</td></tr></tbody></table>`;
        h += `<button class="lab-about-toggle" data-lab-x="more" aria-expanded="${x.more ? 'true' : 'false'}"><span class="lab-about-caret">▸</span> More: the formulas with numbers</button>`;
        if (x.more) {
          h += `<div class="lab-xmath-col">`;
          h += `<div>\\(r = \\sqrt{x^2 + z^2} = \\sqrt{${f(x.x)}^2 + ${f(x.z)}^2} = ${f(c.r, 3)}\\) m</div>`;
          h += `<div>\\(\\cos\\beta = \\dfrac{L_1^2 + L_2^2 - r^2}{2 L_1 L_2} = ${f(c.raw, 3)}\\)</div>`;
          h += `<div>\\(\\gamma = \\operatorname{atan2}(z, x) = ${f(c.gamma, 1)}^\\circ\\)</div>`;
          h += `<div>\\(\\cos\\alpha = \\dfrac{L_1^2 + r^2 - L_2^2}{2 L_1 r}\\), \\(\\alpha = ${f(c.alpha, 1)}^\\circ\\)</div>`;
          h += `<div class="lab-xnote">\\(L_1 = ${f(L1)}\\) m, \\(L_2 = ${f(L2)}\\) m. β is the inner angle at the elbow, α the angle at the shoulder between the upper arm and the line to the target.</div>`;
          h += `</div>`;
        }
        return h;
      },
      act(a) { if (a === 'more') { XS().more = !XS().more; } },
      panel() { return xhead('Target') + rng('x', 'Target x', -1.2, 1.2, 0.01, ' m', 2) + rng('z', 'Target z', -1.2, 1.2, 0.01, ' m', 2) + xlab('Show solid') + segc('pick', [['down', 'Elbow down (θ2 > 0)'], ['up', 'Elbow up (θ2 < 0)']]) + xnote('Tap or drag in the picture to move the target.'); },
      changed() { const p = this.calc(); if (p) refreshPanelLater(); },
    },
    self: {
      ui: { sliders: 'lock' }, robots: ['lbr'], math: true,
      init: () => ({ psi: 0 }),
      data() { if (!SXc.self) SXc.self = selfPath(); return SXc.self; },
      th() { return selfAt(this.data(), XS().psi); },
      draw(G) {
        const d = this.data(), K = kinLite(G.robot, this.th()), E = apply(K.cum[3], [0, 0, 0.7795]);
        const u = unit(sub(d.W, d.S)); G.seg(add(d.S, mul(u, -0.15)), add(d.W, mul(u, 0.15)), G.muted, 1.5, [6, 4]);
        G.chain(d.s.map(s => s.E), '#805ad5', 2, [3, 4], 0.9);
        G.dot3(d.S, 5, G.text); G.label(d.S, 'S (shoulder)', G.muted, -84, 4); G.dot3(d.W, 5, G.text); G.label(d.W, 'W (wrist)', G.muted, 8, -6);
        G.dot3(E, 6, '#805ad5', G.text); G.label(E, 'elbow', '#805ad5', 8, 14);
        const o = col(d.T0, 3); [0, 1, 2].forEach(i => G.arrow(o, add(o, mul(col(d.T0, i), 0.16)), FC[i], 2.5, '', [4, 3])); G.label(o, 'tool stays here', PINK, 10, -14);
      },
      readout(robot, K) {
        const d = this.data(), x = XS(), th = this.th(), dp = norm(sub(K.p, d.p0)) * 1000;
        const Rr = mm4(transInv(d.T0), K.T), ang = Math.acos(Math.max(-1, Math.min(1, (Rr[0][0] + Rr[1][1] + Rr[2][2] - 1) / 2))) * R2D;
        const n = nullVec(kinLite(robot, th).Js), Jn = Math.hypot(...kinLite(robot, th).Js.reduce((acc, c, i) => acc.map((v, k) => v + c[k] * n[i]), [0, 0, 0, 0, 0, 0]));
        let h = row('Elbow swivel ψ', fmt(x.psi, 0) + '°') + row('Tool position error', fmt(dp, 3) + ' mm', 'lab-good') + row('Tool angle error', fmt(ang, 3) + '°', 'lab-good');
        h += row('Joint angles θ', '(' + th.map(v => fmt(v, 0)).join(', ') + ')°');
        h += `<div class="lab-xmath-col"><div>Null-space direction now: \\(n = ${RX`\begin{bmatrix}` + n.map(v => fmt(v, 2)).join(' & ') + RX`\end{bmatrix}^T`}\\), \\(\\lVert J_s\\,n\\rVert = ${fmt(Jn, 6)}\\)</div><div>Joint speeds \\(\\dot\\theta = c\\,n\\) satisfy \\(J\\dot\\theta = 0\\): the joints move, the tool does not.</div></div>`;
        return h;
      },
      panel() {
        const d = this.data(), lo = Math.ceil(d.s[0].psi), hi = Math.floor(d.s[d.s.length - 1].psi);
        return xhead('Self-motion') + rng('psi', 'Elbow swivel ψ', lo, hi, 1, '°', 0) + `<div class="lab-xbtns"><button class="btn btn-sm btn-primary" data-lab-x="play">▶ Play (swing the elbow)</button></div>` + xnote('The joint sliders follow the scene, so you can see all seven joints move.');
      },
      act(a) {
        if (a !== 'play') return; const d = this.data(), x = XS(), lo = d.s[0].psi, hi = d.s[d.s.length - 1].psi, amp = Math.min(-lo, hi) * 0.95; let t = 0;
        animStart((dt) => { t += dt; x.psi = Math.round(amp * Math.sin(2 * Math.PI * t / 6)); const el = document.querySelector('[data-lab-xin="psi"]'); if (el) el.value = x.psi; const o = document.getElementById('labXo-psi'); if (o) o.textContent = x.psi + '°'; if (t >= 6) { x.psi = 0; return false; } });
      },
    },
    allik: {
      ui: { sliders: 'on', poses: true }, robots: ['ur3e', 'kr6'],
      init: () => ({ split: 'off' }),
      linkColor(i) { return st.robot === 'kr6' && XS().split === 'on' ? (i < 5 ? '#3182ce' : '#dd6b20') : null; },
      enter(keepTh) { const x = XS(); if (!x.split) x.split = 'off'; SXc.allik = null; SXc.allikStale = false; if (!keepTh && ALLIK_TH[st.robot]) st.th[st.robot] = ALLIK_TH[st.robot].slice(); },
      sols() { if (!SXc.allik || SXc.allik.robot !== st.robot) { SXc.allik = solveAll(ROBOTS[st.robot], thetas()); SXc.allik.robot = st.robot; } return SXc.allik; },
      cur() { const S = this.sols(), th = thetas(); return S.list.findIndex(s => s.th.every((v, i) => Math.abs(wrapD(v - th[i])) < 0.5)); },
      onJoint() { SXc.allikStale = true; clearTimeout(SXc.allikT); SXc.allikT = setTimeout(() => { SXc.allik = null; SXc.allikStale = false; refreshPanel(); schedule(); }, 350); },
      draw(G) {
        if (SXc.allikStale) return; const S = this.sols(), ci = this.cur(), pal = ['#e53e3e', '#dd6b20', '#d69e2e', '#38a169', '#3182ce', '#805ad5', '#d53f8c', '#319795'];
        S.list.forEach((s, i) => { if (i === ci) return; const sk = skelOf(G.robot, s.th); G.chain(sk, pal[i % 8], 2.5, [6, 4], 0.8); G.label(sk[3], String(i + 1), pal[i % 8], 6, -4); });
        const o = col(S.Td, 3); [0, 1, 2].forEach(i => G.arrow(o, add(o, mul(col(S.Td, i), 0.09)), FC[i], 2.5, '', [4, 3])); G.dot3(o, 4, PINK); G.label(o, 'target', PINK, 8, 16);
        if (st.robot === 'kr6') {
          const wc = apply(G.K.cum[3], [0.9, 0, 0.435]), p = G.K.p; G.dot3(wc, 9, 'rgba(0,0,0,0)', PINK); G.label(wc, 'wrist centre p_w', PINK, 12, -10);
          G.arrow(p, wc, PINK, 2.5, '', [5, 3]); 
          if (XS().split === 'on') { const el = apply(G.K.cum[2], [0.48, 0, 0.4]); G.label(el, 'θ1–θ3: position', '#3182ce', -130, 4); G.label(wc, 'θ4–θ6: orientation', '#dd6b20', 12, 26); }
        }
      },
      readout() {
        if (SXc.allikStale) return row('Solutions', 'solving for the new tool pose…');
        const S = this.sols(), ci = this.cur();
        let h = row('Solutions for this tool pose', `${S.list.length}${S.list.length === 8 ? ' (2 shoulder × 2 elbow × 2 wrist)' : ''}`, 'lab-good');
        h += `<table class="lab-xtable"><thead><tr><th>#</th>${G6(ROBOTS[st.robot])}<th>type</th></tr></thead><tbody>${S.list.map((s, i) => `<tr class="${i === ci ? 'active' : ''}" data-lab-x="pick:${i}"><td>${i + 1}</td>${s.th.map(v => `<td>${fmt(v, 0)}°</td>`).join('')}<td>${s.label}</td></tr>`).join('')}</tbody></table>`;
        if (st.robot === 'kr6') { const T = thetas(), K = kin(ROBOTS.kr6, T), z = col(K.T, 2), wc = sub(K.p, mul(z, 0.08)); h += row('Wrist centre p<sub>w</sub> = p − d ẑ<sub>b</sub> (dashed pink arrow)', `d = 0.08 m, p<sub>w</sub> = (${wc.map(v => fmt(v, 3)).join(', ')}) m`); }
        h += xnote(st.robot === 'kr6' ? 'The ring marks the wrist centre: it is in the same spot for all solutions, so θ1–θ3 place the wrist and θ4–θ6 turn the tool (Pieper).' : 'The UR3e has no spherical wrist, but it still has up to 8 solutions: shoulder left/right, elbow up/down, wrist flipped or not.');
        return h;
      },
      panel() {
        if (SXc.allikStale) return xhead('IK solutions') + xnote('Solving…');
        const S = this.sols(), ci = this.cur();
        return xhead(`IK solutions (${S.list.length})`) + `<div class="lab-xseg">${S.list.map((s, i) => `<button class="chip ${i === ci ? 'active' : ''}" data-lab-x="pick:${i}" title="${s.label}">Solution ${i + 1}</button>`).join('')}</div>`
          + (st.robot === 'kr6' ? xlab('Position / orientation split') + segc('split', [['off', 'Normal colours'], ['on', 'Colour θ1–θ3 vs θ4–θ6']]) : '') + xnote('Click a solution (or a table row) to jump to it. Move the joint sliders or press a pose to pick a new tool pose: the solutions are found again.');
      },
      act(a) { if (!a.startsWith('pick:')) return; const S = this.sols(), s = S.list[+a.slice(5)]; if (!s) return; st.th[st.robot] = s.th.slice(); syncSliders(s.th); },
    },
    bspl: {
      ui: { sliders: 'on', poses: false }, robots: ['planar2r', 'ur3e', 'kr6'], math: true,
      init: () => ({ T: 5, t: 0, deg: 3, cmp: 'on', ed: 'off', pts: {} }),
      pts() { const x = XS(); return x.pts[st.robot] || BSDEF[st.robot]; },
      dur() { return XS().T; },
      traj() { const x = XS(), P = this.pts(), key = JSON.stringify([P, x.T, x.deg]); if (!SXc.bspl || SXc.bspl.key !== key) SXc.bspl = Object.assign(bsplTraj(P, x.T, x.deg), { key, via: viaTraj(P, x.T, true) }); return SXc.bspl; },
      th() { const x = XS(); return x.ed !== 'off' ? null : this.traj().ev(Math.min(x.t, x.T)).q; },
      enter() { const x = XS(); x.ed = 'off'; },
      changed(n) { const x = XS(); if (n === 't') x.ed = 'off'; if (n === 'ed' && x.ed !== 'off') { animStop(); setPlayBtn(); const q = this.pts()[+x.ed]; if (q) { st.th[st.robot] = q.slice(); syncSliders(q); } } if (n === 'T') setTimeUi(this); },
      onJoint() { const x = XS(); if (x.ed === 'off') return; const P = this.pts().map(q => q.slice()); P[+x.ed] = thetas().slice(); x.pts[st.robot] = P; refreshPanelLater(); },
      setPt(i, q) { const x = XS(), P = this.pts().map(v => v.slice()); P[i] = q.map(v => Math.max(-180, Math.min(180, Math.round(v)))); x.pts[st.robot] = P; },
      handles() { if (st.robot !== 'planar2r') return []; return this.pts().map((q, i) => ({ id: 'P' + i, p: toolOf(ROBOTS.planar2r, q) })); },
      moveHandle(id, px, pz) { const i = +id.slice(1), P = this.pts(), r = Math.hypot(px, pz), lo = Math.abs(L1 - L2) + 0.002, hi = L1 + L2 - 0.002, k = r < lo ? lo / Math.max(r, 1e-6) : r > hi ? hi / r : 1;
        const q = ik2r(px * k, pz * k, P[i][1] < 0, 0.01); if (q) this.setPt(i, q); },
      svgDrag(id, vx, vy) { const a = id.split(':'), i = +a[1], P = this.pts(); if (a[0] === 'p') this.setPt(i, [vx, vy]); else if (a[0] === 'a') { const q = P[i].slice(); q[+a[2]] = vy; this.setPt(i, q); } },
      draw(G) {
        const x = XS(), P = this.pts(), tr = this.traj(), r = G.robot;
        P.forEach((q, k) => { const sk = skelOf(r, q); const on = String(k) === String(x.ed); G.chain(sk, on ? PINK : G.muted, on ? 4 : 2.5, [6, 5], on ? 0.9 : 0.45); G.dot3(sk[sk.length - 1], 4, G.text); G.label(sk[sk.length - 1], 'P' + k, on ? PINK : G.muted, 8, -6); });
        G.chain(P.map(q => toolOf(r, q)), G.muted, 1.2, [2, 4], 0.7);
        const path = [], vp = []; for (let i = 0; i <= 120; i++) { const t = x.T * i / 120; path.push(toolOf(r, tr.ev(t).q)); if (x.cmp === 'on') vp.push(toolOf(r, tr.via.ev(t).q)); }
        if (x.cmp === 'on') G.chain(vp, '#3182ce', 1.6, [5, 4], 0.85);
        G.chain(path, PINK, 2.4, null, 0.95);
      },
      readout() {
        const x = XS(), P = this.pts(), tr = this.traj(), nj = P[0].length, t = Math.min(x.t, x.T), inner = tr.miss.slice(1, -1), worst = Math.max(...inner);
        let h = row('Passes through the control points?', tr.p === 1 ? 'yes: degree 1 is just straight lines between them' : `start and end only. The inner points are missed by up to ${fmt(worst, 1)}°`, tr.p === 1 ? 'lab-warn' : 'lab-good');
        const out = []; for (let j = 0; j < nj; j++) { const lo = Math.min(...P.map(q => q[j])), hi = Math.max(...P.map(q => q[j])), a = Math.min(...tr.smp.map(s => s.q[j])), b = Math.max(...tr.smp.map(s => s.q[j])); if (a < lo - 0.01 || b > hi + 0.01) out.push(j + 1); }
        const vout = []; if (x.cmp === 'on') for (let j = 0; j < nj; j++) { const lo = Math.min(...P.map(q => q[j])), hi = Math.max(...P.map(q => q[j])); if (tr.via.smp.some(s => s.q[j] < lo - 0.5 || s.q[j] > hi + 0.5)) vout.push(j + 1); }
        h += row('Stays inside the convex hull?', out.length ? 'no (should not happen)' : `yes: every joint stays between its smallest and largest control value${x.cmp === 'on' ? (vout.length ? `. The blue interpolation overshoots on θ${vout.join(', θ')}` : '. The blue interpolation stays inside here too') : ''}`, out.length ? 'lab-bad' : 'lab-good');
        h += `<div class="lab-legend"><span style="color:${PINK}">━ B-spline (degree ${tr.p})</span>${x.cmp === 'on' ? ' <span style="color:#3182ce">┅ cubic through the points</span>' : ''} · ${x.ed !== 'off' ? `<em>editing P${x.ed}: move the joint sliders</em>` : 'dots = control points at their pull times'}</div>`;
        const ser = (key, tj) => { const S = []; for (let j = 0; j < nj; j++) { S.push({ pts: tj.smp.map(s => [s.t, s[key][j]]), color: JC[j % JC.length], width: 1.8 }); } return S; };
        const showJ = st.robot === 'planar2r' ? [0, 1] : [0, 1, 2];
        const angle = ser('q', tr).filter((_, j) => showJ.includes(j)), lines = []; showJ.forEach(j => { const lo = Math.min(...P.map(q => q[j])), hi = Math.max(...P.map(q => q[j])); lines.push({ y: lo, color: JC[j % JC.length] }, { y: hi, color: JC[j % JC.length] }); });
        if (x.cmp === 'on') showJ.forEach(j => angle.push({ pts: tr.via.smp.map(s => [s.t, s.q[j]]), color: JC[j % JC.length], width: 1.1, dash: '4 3' }));
        const dots = []; P.forEach((q, i) => showJ.forEach(j => dots.push([tr.G[i], q[j], JC[j % JC.length], `a:${i}:${j}`])));
        const acc = ser('qdd', tr).filter((_, j) => showJ.includes(j)); if (x.cmp === 'on') showJ.forEach(j => acc.push({ pts: tr.via.smp.map(s => [s.t, s.qdd[j]]), color: JC[j % JC.length], width: 1.1, dash: '4 3' }));
        h += `<div class="lab-plots">${svgPlot({ title: `Joint angles ${showJ.map(j => 'θ' + (j + 1)).join(', ')} (°): dashed lines = min and max of the control points`, x: [0, x.T], series: angle, lines, dots, cursor: x.ed !== 'off' ? null : t })}`;
        h += svgPlot({ title: RX`Joint accelerations \(\ddot\theta\) (°/s²): solid = B-spline, dashed = cubic through points`, x: [0, x.T], series: acc, cursor: x.ed !== 'off' ? null : t });
        if (st.robot === 'planar2r') h += jointPlane(P, tr.smp.map(s => s.q), x.cmp === 'on' ? tr.via.smp.map(s => s.q) : null, x.ed !== 'off' ? null : tr.ev(t).q);
        return h + '</div>';
      },
      panel() {
        const x = XS(), P = this.pts();
        return xhead('B-spline through control points') + xlab('Degree') + segc('deg', [[1, '1 (straight lines)'], [2, '2 (quadratic)'], [3, '3 (cubic)']])
          + xlab('Compare with') + segc('cmp', [['on', 'Cubic through the points (blue)'], ['off', 'Nothing']])
          + rng('T', 'Duration T', 1, 15, 0.1, ' s', 1) + timeRow(this)
          + xlab('Move a control point') + segc('ed', [['off', 'Off (play)']].concat(P.map((_, i) => [i, 'P' + i])))
          + `<div class="lab-xbtns"><button class="btn btn-sm btn-ghost" data-lab-x="resetpts">Reset control points</button></div>`
          + xnote(x.ed !== 'off' ? `Editing P${x.ed}: the joint sliders now move this control point. Press “Off (play)” when done.` : `Drag the control points with the mouse: the dots in the joint-angle plot${st.robot === 'planar2r' ? ', the dots in the θ1–θ2 plot, or the tool tips P0–P4 in the picture' : ''}. Or pick one here and use the joint sliders.`);
      },
      act(a) { const x = XS(); if (a === 'resetpts') { delete x.pts[st.robot]; x.ed = 'off'; } },
    },
    via: {
      ui: { sliders: 'on' }, math: true, robots: ['planar2r', 'planar3r', 'ur3e'],
      init: () => ({ T: 4, vmax: 90, amax: 180, t: 0, edit: false, pts: {} }),
      pts() { const x = XS(); return x.pts[st.robot] || VIADEF[st.robot]; },
      dur() { return XS().T; },
      traj() { const x = XS(), P = this.pts(), key = JSON.stringify([P, x.T]); if (!SXc.via || SXc.via.key !== key) SXc.via = Object.assign(viaTraj(P, x.T), { key }); return SXc.via; },
      th() { const x = XS(); return x.edit ? null : this.traj().ev(Math.min(x.t, x.T)).q; },
      onJoint() { const x = XS(); x.edit = true; animStop(); setPlayBtn(); },
      changed(n) { if (n === 'T') setTimeUi(this); },
      draw(G) {
        const P = this.pts(), tr = this.traj(), r = G.robot;
        P.forEach((p, k) => { const sk = skelOf(r, p); G.chain(sk, G.muted, 3, [6, 5], 0.5); G.label(sk[sk.length - 1], k === 0 ? 'start' : k === P.length - 1 ? 'end' : 'via ' + k, G.muted, 8, -6); G.dot3(sk[sk.length - 1], 4, G.muted); });
        const path = []; for (let i = 0; i <= 100; i++) path.push(toolOf(r, tr.ev(tr.n > 1 ? XS().T * i / 100 : 0).q)); G.chain(path, PINK, 2, null, 0.85);
      },
      readout() {
        const x = XS(), tr = this.traj(), nj = tr.pv.length, t = Math.min(x.t, x.T);
        const badV = tr.pv.map(v => v > x.vmax + 1e-9), badA = tr.pa.map(a => a > x.amax + 1e-9);
        const worst = []; tr.pv.forEach((v, j) => { if (badV[j]) worst.push(`θ${j + 1} speed ${fmt(v, 0)} > ${x.vmax} °/s`); }); tr.pa.forEach((a, j) => { if (badA[j]) worst.push(`θ${j + 1} acceleration ${fmt(a, 0)} > ${x.amax} °/s²`); });
        let h = row('Limit check', worst.length ? '✗ ' + worst.slice(0, 3).join(' · ') + (worst.length > 3 ? ' …' : '') : '✓ every joint is within its limits', worst.length ? 'lab-bad' : 'lab-good');
        const k = Math.max(...tr.pv.map(v => v / x.vmax), ...tr.pa.map(a => Math.sqrt(a / x.amax)));
        h += row('Fit factor k = max(v/v<sub>max</sub>, √(a/a<sub>max</sub>))', `${fmt(k, 2)} → T would be ${fmt(x.T * k, 2)} s`);
        h += `<div class="lab-legend">${tr.pv.map((_, j) => `<span style="color:${JC[j % JC.length]}">■ θ${j + 1}</span>`).join(' ')}${x.edit ? ' · <em>editing: the arm shows the slider pose. Press Play to see the trajectory.</em>' : ''}</div>`;
        const ser = (key) => [...Array(nj).keys()].map(j => ({ pts: tr.smp.map(s => [s.t, s[key][j]]), color: JC[j % JC.length], width: 1.6 }));
        const sv = ser('qd'); sv.forEach(S => { S.bad = (v) => Math.abs(v) > x.vmax; }); const sa = ser('qdd'); sa.forEach(S => { S.bad = (v) => Math.abs(v) > x.amax; });
        const dots = []; this.pts().forEach((p, i) => p.forEach((v, j) => dots.push([i * tr.h, v, JC[j % JC.length]])));
        h += `<div class="lab-plots">${svgPlot({ title: 'Joint angles θ (°), dots = via points', x: [0, x.T], series: ser('q'), dots, cursor: x.edit ? null : t })}`
          + svgPlot({ title: 'Joint speeds \\(\\dot\\theta\\) (°/s), shaded = over the limit', x: [0, x.T], series: sv, lines: [{ y: x.vmax, color: 'var(--muted)', label: 'limit', zone: 'above' }, { y: -x.vmax, color: 'var(--muted)', zone: 'below' }], cursor: x.edit ? null : t })
          + svgPlot({ title: 'Joint accelerations \\(\\ddot\\theta\\) (°/s²), shaded = over', x: [0, x.T], series: sa, lines: [{ y: x.amax, color: 'var(--muted)', label: 'limit', zone: 'above' }, { y: -x.amax, color: 'var(--muted)', zone: 'below' }], cursor: x.edit ? null : t }) + '</div>';
        return h;
      },
      panel() {
        const P = this.pts();
        return xhead(`Trajectory through ${P.length - 2} via point${P.length === 3 ? '' : 's'}`) + rng('T', 'Duration T', 1, 30, 0.1, ' s', 1) + rng('vmax', 'Speed limit', 20, 360, 5, ' °/s', 0) + rng('amax', 'Accel. limit', 20, 1440, 10, ' °/s²', 0)
          + `<div class="lab-xbtns"><button class="btn btn-sm" data-lab-x="fit">Fit T to limits</button><button class="btn btn-sm" data-lab-x="addvia">Add current pose as via point</button><button class="btn btn-sm" data-lab-x="delvia" ${P.length <= 2 ? 'disabled' : ''}>Remove last via point</button><button class="btn btn-sm btn-ghost" data-lab-x="resetpts">Reset points</button></div>`
          + timeRow(this);
      },
      act(a) {
        const x = XS(), P = this.pts().map(p => p.slice());
        if (a === 'fit') { const tr = this.traj(), k = Math.max(...tr.pv.map(v => v / x.vmax), ...tr.pa.map(q => Math.sqrt(q / x.amax))); x.T = Math.min(30, Math.max(1, Math.ceil(x.T * k * 20) / 20)); x.t = Math.min(x.t, x.T); }
        else if (a === 'addvia') { P.splice(P.length - 1, 0, thetas().slice()); x.pts[st.robot] = P; x.edit = false; }
        else if (a === 'delvia') { if (P.length > 2) { P.splice(P.length - 2, 1); x.pts[st.robot] = P; } }
        else if (a === 'resetpts') { delete x.pts[st.robot]; x.edit = false; }
      },
    },
  };
  const ALLIK_TH = { ur3e: [20, -105, 93, -83, -75, 0], kr6: [32, -47, 122, 0, 90, 0] };
  const G6 = (r) => r.joints.map((_, i) => `<th>θ${i + 1}</th>`).join('');
  let refreshT = 0; function refreshPanelLater() { clearTimeout(refreshT); refreshT = setTimeout(() => { const a = document.activeElement; if (a && a.dataset && a.dataset.labXin) return; refreshPanel(); }, 250); }
  function xInput(el, committed) {
    const X = SX[st.scene]; if (!X) return; const x = XS(), name = el.dataset.labXin;
    if (el.type === 'range') { if (committed) { persist(); return; } } else if (!committed) return;
    const v = el.type === 'range' || el.type === 'number' ? parseFloat(el.value) : el.value;
    if (name === 't') { animStop(); x.playing = false; x.edit = false; setPlayBtn(); }
    x[name] = v; const o = document.getElementById('labXo-' + name); if (o) o.textContent = (+v).toFixed(+el.dataset.dec || 0) + (el.dataset.unit || '');
    if (X.changed) X.changed(name, committed);
    if (el.tagName === 'SELECT') { persist(); refreshPanel(); }
    schedule();
  }
  function xAct(a, el) {
    const X = SX[st.scene]; if (!X) return; const x = XS();
    if (a.startsWith('set:')) { const [, k, v] = a.split(':'); x[k] = isNaN(+v) ? v : +v; if (X.changed) X.changed(k, true); }
    else if (a === 'play' && X.dur) { playToggle(X); persist(); return; }
    else if (X.act) X.act(a, el);
    persist(); refreshPanel(); schedule();
  }

  Object.assign(SCENES, {
    rot: { title: 'Rotations and screws', robot: 'kr6', show: {}, text: RX`A rotation is an axis \(\hat\omega\) and an angle \(\theta\): \(R = e^{[\hat\omega]\theta}\). The thick arrows are the new axes of {b}, and they are exactly the <strong>columns of R</strong> written in the space frame {s}. Choose whether the axis is fixed in {s} (pre-multiply, \(R_{sb}' = e^{[\hat\omega]\theta}R_{sb}\)) or in the body frame {b} (post-multiply, \(R_{sb}' = R_{sb}\,e^{[\hat\omega]\theta}\)). Add a pitch \(h\) and it becomes a <strong>screw motion</strong>: turn \(\theta\) about the axis and slide \(h\theta\) along it. Chasles–Mozzi: every rigid-body motion is a screw motion.` },
    ik2r: { title: '2R analytic IK', robot: 'planar2r', show: {}, text: RX`Analytic IK for the 2R arm (MR 6.1). The target is at distance \(r\) from the shoulder. The triangle with sides \(L_1, L_2, r\) gives the elbow by the law of cosines, \(\cos\beta = \frac{L_1^2+L_2^2-r^2}{2L_1L_2}\), so \(\theta_2 = \pm(\pi-\beta)\). Then \(\theta_1 = \gamma \mp \alpha\) with \(\gamma = \operatorname{atan2}(z, x)\). The green ring is everything the tool can reach: inside it there are 2 solutions (elbow down and elbow up), on its edges 1, outside 0. Tap or drag the target.` },
    allik: { title: 'All IK solutions (6R)', robot: 'ur3e', show: { frames: false }, text: RX`A 6R arm usually has <strong>up to 8</strong> joint solutions for one tool pose: 2 for the shoulder × 2 for the elbow × 2 for the wrist. The solid arm is the selected solution, the dashed arms are the others, all with the tool on the same pink target frame. The KR6 is a PUMA-type arm (MR Figure 6.4 layout): its last three axes meet in one point, the <strong>wrist centre</strong> \(p_w\) (pink ring). The dashed pink arrow is the step back from the tool to it, \(p_w = p - d\,\hat z_b\). The wrist centre sits in the same place in every solution, which is why position (θ1–θ3) and orientation (θ4–θ6) can be solved separately. “Colour θ1–θ3 vs θ4–θ6” paints the position part blue and the wrist orange. The solutions are found numerically from many starting guesses.` },
    self: { title: 'Self-motion (7 joints)', robot: 'lbr', pose: 'example', show: { frames: false }, text: RX`The LBR has 7 joints, but a tool pose needs only 6 numbers, so one joint is spare (<strong>redundancy</strong>). The <strong>Elbow swivel ψ</strong> slider swings the elbow around the line from shoulder S to wrist W while the tool frame stays still. These joint motions satisfy \(J(\theta)\,\dot\theta = 0\): they lie in the <strong>null space</strong> of the 6×7 Jacobian. So there are infinitely many IK solutions, one for every ψ.` },
    path: { title: 'Joint vs task-space path', robot: 'planar2r', show: {}, text: RX`Two ways to go from A to B in the same time T (quintic time scaling). <strong>Joint-space path</strong> (blue, see-through arm): every joint moves evenly from start to end, but the tool swings along a curve. <strong>Task-space path</strong> (solid arm, orange line): the tool moves on the straight line, found with IK at every instant. Near a singularity, or where the line leaves the reachable ring, the straight line needs huge joint speeds or is impossible (red). Drag A and B.` },
    time: { title: 'Time scaling', robot: 'planar2r', show: {}, text: RX`A path \(\theta(s)\) says where to go. The time scaling \(s(t)\) says how fast, going from \(s = 0\) to \(s = 1\) in time T (MR 9.2). The plots show \(s\), \(\dot s\) and \(\ddot s\). The arm follows a straight line in joint space, so every joint speed is \(\dot\theta = (\theta_{end}-\theta_{start})\,\dot s\). Cubic and quintic polynomials take a duration T. Trapezoid and S-curve take the limits \(v\) and \(a\) and give the shortest time.` },
    bspl: { title: 'B-spline trajectories', robot: 'planar2r', show: {}, text: RX`A B-spline (MR 9.3) is a smooth curve built from <strong>control points</strong> \(P_0, \dots, P_n\), here joint vectors. Each point pulls on the curve for a while, with weights (basis functions) that are never negative and always add up to 1. So the curve is a weighted average of the control points and stays inside their <strong>convex hull</strong>: no joint goes past its smallest or largest control value, which helps respect joint limits. The price: it starts at \(P_0\) and ends at \(P_n\) but generally does <strong>not</strong> pass through the inner points. A degree-3 (cubic) B-spline has continuous acceleration. The pink path is the B-spline, the dashed blue path is the cubic through the same points from the via-point scene. On the planar arm the θ1–θ2 plot shows the hull directly. Drag the control points with the mouse in the plots (and on the planar arm, the tool tips in the picture).` },
    via: { title: 'Via points and limits', robot: 'planar2r', show: {}, text: RX`A trajectory through via points (MR 9.3): cubic pieces joined so that position and velocity are continuous. At each via point the velocity is the average of the slopes on either side, or 0 where a joint turns around. The plots show every joint's angle, speed and acceleration. The <strong>red shaded bands</strong> are over the limits, and any curve that enters them is drawn thicker. Stretching the duration by a factor k divides speeds by k and accelerations by k², so <strong>Fit T to limits</strong> uses \(k = \max(\dot\theta_{peak}/v_{max},\ \sqrt{\ddot\theta_{peak}/a_{max}})\).` },
  });
  const SCENE_ORDER = ['free', 'rot', 'screw', 'cross', 'singular', 'ik', 'ik2r', 'allik', 'self', 'statics', 'path', 'time', 'via', 'bspl'];
  const TOPICS = [['rigid', 'L2–L3 Rigid motions', ['rot']], ['fk', 'L4 Forward kinematics', ['screw']], ['vel', 'L5 Velocity and statics', ['cross', 'singular', 'statics']], ['ik', 'L6–L7 Inverse kinematics', ['ik', 'ik2r', 'allik', 'self']], ['traj', 'L8 Trajectories', ['path', 'time', 'via', 'bspl']], ['free', 'Free play', ['free']]];
  const topicOf = (k) => (TOPICS.find(t => t[2].includes(k)) || TOPICS[5]);
  function sceneNavHtml() {
    const cur = topicOf(st.scene);
    return `<div class="chips lab-topics">${TOPICS.map(t => `<button class="chip ${t === cur ? 'active' : ''}" data-lab-topic="${t[0]}">${t[1]}</button>`).join('')}</div>`
      + (cur[2].length > 1 || cur[0] !== 'free' ? `<div class="chips lab-scenes">${cur[2].filter(k => SCENES[k]).map(k => `<button class="chip ${st.scene === k ? 'active' : ''}" data-lab-scene="${k}">${SCENES[k].title}</button>`).join('')}</div>` : '');
  }
  // Try-this cards: head = concept, why = the idea, Do it = start state, task = what you do, ask = predict first, see = answer (hidden until opened)
  Object.assign(TRIES, {
    screw: [
      { head: 'Zero configuration: reading Sᵢ = (ωᵢ, −ωᵢ × qᵢ)', why: RX`PoE needs only the screw axes at the zero configuration and the home pose \(M\). Each axis is a direction \(\omega_i\) and any point \(q_i\) on it.`, set: { robot: 'kr6', th: [0, 0, 0, 0, 0, 0] }, task: 'Look at S2 and S3: both point along \\(\\hat y\\). Find a point q on each axis in the picture.', ask: RX`Which one has the bigger linear part \(v = -\omega \times q\)? Why?`, see: RX`S3. \(v_2 = (-0.4, 0, 0.025)\), \(v_3 = (-0.4, 0, 0.48)\): both axes are 0.4 m up, so they share the x part, but S3 sits 0.48 m out along x, which gives the big z part. \(v\) grows with the axis’ distance from the {s} origin.` },
      { head: 'Space Jacobian: column i depends only on θ1 … θi−1', why: RX`Column \(i\) of \(J_s\) is screw axis \(i\) where it is now. Only joints <em>before</em> it can move it.`, set: { robot: 'kr6', th: [20, -30, 40, 30, 50, 0] }, task: 'Slide θ6, then θ4, and watch the dashed axes S1–S6.', ask: 'Which axes move when you slide θ4?', see: RX`Only S5 and S6 (they come after joint 4). S1–S4 stay put, and S4 only spins about its own line. That is why \(J_{s4}\) depends on \(\theta_1\)–\(\theta_3\) only.` },
      { head: 'Column 1 of J_s never changes', why: 'Nothing comes before joint 1, so nothing can move its axis.', set: { robot: 'kr6', th: [20, -30, 40, 30, 50, 0] }, task: 'Slide θ1 all the way from −180° to 180°.', ask: 'What happens to S1, and to the others?', see: RX`S1 stays exactly where it is: \(J_{s1} = S_1\) is constant. Every other axis swings around it.` },
      { head: 'Wrist singularity: two columns become equal', why: 'J loses rank when two columns become dependent. On a spherical wrist that happens when S4 and S6 lie on the same line.', set: { robot: 'kr6', th: [20, -30, 40, 30, 40, 0] }, task: 'Slide θ5 slowly to 0° and watch the Rank row.', ask: 'At which θ5 does the rank drop, and which two axes are on the same line then?', see: 'At θ5 = 0°, S4 and S6 coincide: two joints make the same twist, so the rank drops from 6 to 5. The tool can no longer turn about one direction.' },
    ],
    cross: [
      { head: 'Speed grows with the distance from the axis', why: RX`\(|\dot p| = |\omega|\,|p - q|\): a door handle moves faster than a point near the hinge.`, set: { robot: 'kr6', th: [20, -60, 40, 30, 50, 0], show: { cross: true, axes: true }, crossJoint: 0 }, task: 'Slide θ2 from −60° towards 0°, stretching the arm out.', ask: RX`What happens to \(|p - q|\) and \(|\dot p|\) in the readout?`, see: RX`They grow together (at 1 rad/s, \(|\dot p| = |p - q|\)): the tool moves away from the joint‑1 axis, so the same spin traces a bigger circle.` },
      { head: 'Direction: \\(\\dot p\\) ⟂ ω and \\(\\dot p\\) ⟂ (p − q)', why: 'A cross product is perpendicular to both arrows. The right-hand rule gives the sign.', set: { robot: 'kr6', th: [20, -30, 40, 30, 50, 0], show: { cross: true, axes: true }, crossJoint: 1 }, task: 'Point your right thumb along ω on axis 2 and curl your fingers. Drag the view to see it from the side.', ask: 'Do your fingers point the same way as the orange \\(\\dot p\\) arrow?', see: 'Yes: \\(\\dot p\\) is tangent to the dashed circle, at right angles to both ω and p − q.' },
      { head: 'Linear part of a twist: v = −ω × q', why: RX`In a twist \((\omega, v)\), \(v\) is the velocity of the point at the {s} origin, as if it were glued to the moving link. It is <em>not</em> the tool’s velocity.`, set: { robot: 'kr6', th: [20, -30, 40, 30, 50, 0], show: { cross: true, axes: true }, crossJoint: 1 }, task: 'Compare the dashed orange arrow at the {s} origin with the solid orange arrow at the tool.', ask: 'Why are they different when they come from the same joint motion?', see: RX`Both are \(\omega \times (\text{point} - q)\), but for different points: the origin gives \(v = \omega \times (0 - q) = -\omega \times q\), the tool gives \(\dot p = v + \omega \times p\).` },
      { head: 'Tool on the joint axis: it cannot move', why: 'If p lies on the axis, p − q = 0, so that joint can only spin the tool, not move it.', set: { robot: 'kr6', th: [20, -30, 40, 30, 30, 0], show: { cross: true, axes: true }, crossJoint: 3 }, task: 'Slide θ5 to 0° and watch |p − q| for joint 4.', ask: 'What do you expect when the tool point reaches axis 4?', see: 'It drops to 0: joint 4 only turns the tool, exactly like joint 6. Two joints doing the same thing is the wrist singularity.' },
    ],
    singular: [
      { head: 'Manipulability ellipse: easy and hard directions', why: RX`The blue ellipse is every tool velocity you get from unit joint speeds. Its semi-axes are \(\sqrt{\lambda_i}\) of \(JJ^T\): long axis = easy direction.`, set: { robot: 'planar2r', th: [0, 90] }, task: 'Slide θ2 slowly from 90° towards 0°.', ask: 'Which semi-axis shrinks: the one along the arm or the one across it?', see: 'The one along the arm (in and out). Stretched out, the tool can only move sideways.' },
      { head: 'At a singularity the ellipse becomes a line', why: RX`A singularity is where \(J\) loses rank: some tool direction needs infinite joint speed.`, set: { robot: 'planar2r', th: [0, 25] }, task: 'Slide θ2 all the way to 0°.', ask: 'What do Rank, the smallest √λ and the condition number show at 0°?', see: RX`Rank 1, smallest \(\sqrt\lambda = 0\), condition number ∞. \(\det J = L_1L_2\sin\theta_2 = 0\).` },
      { head: 'Force ellipse is the inverse of the velocity ellipse', why: RX`The orange force ellipse has semi-axes \(1/\sqrt{\lambda_i}\): easy to move in a direction ⇒ weak there, and the other way round.`, set: { robot: 'planar2r', th: [0, 25] }, task: 'Slide θ2 between 25° and 3° and compare blue with orange.', ask: 'Nearly stretched: in which direction can the arm push hardest?', see: 'Along the arm. The orange ellipse grows huge in and out while the blue one shrinks, like holding a suitcase with a straight arm. The product of their areas stays constant.' },
      { head: 'Folded back is singular too', why: RX`\(\sin\theta_2 = 0\) at \(\theta_2 = 0^\circ\) and \(180^\circ\).`, set: { robot: 'planar2r', th: [0, 140] }, task: 'Slide θ2 to 180°.', ask: 'Is this pose singular? Which way can the tool still move?', see: 'Yes, rank 1 again. Folded, the tool is near the shoulder and can only move sideways, on a circle round the shoulder.' },
      { head: 'Singularity depends on θ2 only', why: RX`For a 2R arm \(\det J = L_1L_2\sin\theta_2\): no \(\theta_1\) in it.`, set: { robot: 'planar2r', th: [0, 40] }, task: 'Slide θ1 through its whole range.', ask: 'Does the shape of the ellipses change?', see: 'No, the ellipses just turn with the arm. Rank and condition number do not change.' },
    ],
    statics: [
      { head: 'τ = Jᵀ F is torque = force × lever arm', why: 'For a weight hanging from the tool, each joint torque is weight × horizontal distance to the joint (dashed lines).', set: { robot: 'planar2r', th: [0, 0], weight: 20 }, task: 'Slide θ1 slowly from 0° to 90°.', ask: 'What happens to τ1? What is it at 0°?', see: 'It falls from 20 N × 1.05 m = 21 N·m to 0. The horizontal lever arm shrinks like cos θ1; straight up, the weight goes through the joint.' },
      { head: 'Every joint has its own lever arm', why: 'Joint 2 only feels the part of the arm beyond it.', set: { robot: 'planar2r', th: [0, 90], weight: 20 }, task: 'Look at τ1 and τ2, then slide θ2 to 0°.', ask: 'Why is τ2 about 0 at θ2 = 90° but not at 0°?', see: 'With the forearm pointing up, the tool sits straight above joint 2: no lever arm. Stretched out, the lever arm is L2 = 0.45 m, so τ2 = 9 N·m.' },
      { head: 'τ = Jᵀ F is linear in F', why: 'J depends only on the pose, not on the load.', set: { robot: 'planar2r', th: [30, 30], weight: 20 }, task: 'Change the weight from 20 N to 40 N (box next to “Weight at the tool”).', ask: 'Predict the new torques before you look.', see: 'Both exactly double.' },
      { head: 'At a singularity some forces need no torque', why: RX`At a singularity \(J^T\) has a null space: some wrenches are carried by the structure alone.`, set: { robot: 'planar2r', th: [90, 0], weight: 20 }, task: 'The arm points straight up. Slide θ2 a few degrees away from 0°.', ask: 'Why do the torques jump up from 0?', see: RX`Straight up, the weight pushes along the arm, through both joints: it is in the null space of \(J^T\). Bend the elbow and the force line misses the joints, so they must work.` },
    ],
    ik: [
      { head: 'Newton–Raphson converges quadratically', why: 'Close to the solution, each step roughly squares the error: 10⁻² → 10⁻⁴ → 10⁻⁸.', set: { robot: 'planar2r', th: [0, 90], ikTarget: { p: [0.55, 0, 0.6] }, init: 'current', method: 'pinv' }, task: 'Press Step, one press at a time, and read ‖v_b‖.', ask: 'How many correct digits do you gain per step near the end?', see: 'They roughly double each step: the log plot gets steeper. Converged in 3–4 steps.' },
      { head: 'The initial guess decides which solution you get', why: 'Newton–Raphson finds one root: the one whose “basin” you start in.', set: { robot: 'planar2r', th: [90, -90], ikTarget: { p: [0.55, 0, 0.6] }, init: 'current', method: 'pinv' }, task: 'Press Run.', ask: 'Elbow up or elbow down: which do you expect it to end in?', see: 'Elbow up (θ2 < 0), the one closest to where it started. Card 1 started elbow down and stayed there.' },
      { head: 'No solution: Newton–Raphson does not converge', why: 'If the target is out of reach, no θ makes the error 0.', set: { robot: 'planar2r', th: [0, 90], ikTarget: { p: [1.3, 0, 0.3] }, init: 'current', method: 'pinv' }, task: 'Press Run and watch the error plot.', ask: 'What should happen to ‖v_b‖?', see: 'It never reaches the dashed stop line. The arm stretches towards the target, J becomes singular, and the steps jump about until it gives up.' },
      { head: 'Damped least squares near a singularity', why: RX`DLS adds \(\lambda^2 I\) to \(JJ^T\), which limits the step size where \(J\) is nearly singular.`, set: { robot: 'planar2r', th: [0, 90], ikTarget: { p: [1.3, 0, 0.3] }, init: 'current', method: 'dls' }, task: 'Press Run and compare with the previous card.', ask: 'Will it reach the target?', see: 'No, nothing can. But it settles calmly at the closest point instead of jumping about. The price is a little accuracy.' },
      { head: 'Near-singular J: a tiny error, a huge step', why: RX`\(J^\dagger\) contains \(1/\sigma_{min}\). When \(\sigma_{min} \approx 0\), small errors become huge joint changes.`, set: { robot: 'planar2r', th: [0, 2], ikTarget: { p: [0.3, 0, 0.5] }, init: 'current', method: 'pinv' }, task: 'Press Step once. Read Last step ‖Δθ‖ and the smallest singular value.', ask: 'Why is the step so big?', see: 'σ_min is close to 0 (the arm is almost straight), so J† blows up. This is why singularities break plain Newton–Raphson.' },
      { head: 'Square Jacobian: 3 joints, 3 coordinates', why: 'The 3R arm controls x, z and the tool angle φ: J is 3 × 3.', set: { robot: 'planar3r', th: [20, 40, -20], ikTarget: { th: [40, 50, -60] }, init: 'current', method: 'pinv' }, task: 'Press Run.', ask: 'How many solutions can the 3R arm have for one (x, z, φ)?', see: 'Up to 2 (elbow up and down), just like the 2R. Both errors go to 0 in a few iterations.' },
      { head: '6D target: the body twist V_b as the error', why: RX`For a full pose the error is \([\mathcal V_b] = \log(T_{sb}^{-1}T_{sd})\): rotation and position error in one six-vector.`, set: { robot: 'ur3e', th: [0, -60, 80, -110, -90, 0], ikTarget: { th: [30, -80, 60, -70, -60, 20] }, init: 'current', method: 'pinv' }, task: 'Press Run.', ask: 'From a nearby start, roughly how many iterations do you expect?', see: 'About 4: quadratic convergence once it is close.' },
      { head: 'A bad seed: starting at a singularity', why: 'The UR3e zero pose is stretched out, so it is singular.', set: { robot: 'ur3e', th: [0, -60, 80, -110, -90, 0], ikTarget: { th: [30, -80, 60, -70, -60, 20] }, init: 'zero', method: 'pinv' }, task: 'Press Run and compare the final θ with the previous card.', ask: 'Same target: will it land on the same joint angles?', see: 'No: the first steps are wild and it ends on a different one of the 8 solutions. The seed matters.' },
      { head: 'Redundancy: the pseudoinverse picks one solution', why: RX`7 joints, 6 constraints: infinitely many solutions. \(J^\dagger\) takes the smallest joint step each iteration.`, set: { robot: 'lbr', th: [0, 30, 0, -40, 0, 40, 0], ikTarget: { th: [20, 40, 0, -60, 0, 50, 0] }, init: 'current', method: 'pinv' }, task: 'Press Run and write down θ3 at the end.', ask: 'Which of the infinitely many solutions will it find?', see: 'One close to the start, because every step is the minimum-norm step. Now try the next card.' },
      { head: 'Same tool pose, different joint angles', why: 'Start somewhere else along the self-motion and you end somewhere else.', set: { robot: 'lbr', th: [0, 30, 40, -40, 0, 40, 0], ikTarget: { th: [20, 40, 0, -60, 0, 50, 0] }, init: 'current', method: 'pinv' }, task: 'Press Run and compare θ3 with the previous card.', ask: 'Will the final joint angles match?', see: 'No: the same tool pose with a different elbow. The Self-motion scene (L6–L7 tab) shows the whole family.' },
    ],
    kr6: [
      { head: 'Wrist singularity (rank 5)', why: 'When joints 4 and 6 line up they do the same thing.', set: { th: [20, -30, 40, 30, 40, 0] }, task: 'Slide θ5 to 0°.', ask: 'What happens to Rank, and which two screw axes overlap?', see: 'Rank 6 → 5 at θ5 = 0°: S4 and S6 coincide.' },
      { head: 'Elbow singularity', why: 'With the forearm in line with the upper arm, the wrist cannot move further out.', set: { th: [20, -30, 30, 0, 30, 0] }, task: 'Slide θ3 down towards 4.8° (Singular pose gives the exact value).', ask: 'Why 4.8° and not 0°?', see: 'The forearm has a small offset (35 mm), so the arm is straight, measured to the wrist centre, at θ3 ≈ 4.8°. The rank drops to 5 there.' },
    ],
    ur3e: [
      { head: 'Elbow singularity', why: 'Two long links in line: the tool cannot move further out.', set: { th: [0, -60, 50, -110, -90, 0] }, task: 'Slide θ3 to 0°.', ask: 'What does the Rank row show at 0°?', see: '5 of 6: elbow singularity.' },
      { head: 'Wrist singularity', why: 'S4 and S6 become parallel when θ5 = 0°.', set: { th: [0, -60, 80, -110, -40, 0] }, task: 'Slide θ5 to 0°.', ask: 'Which two screw axes become parallel?', see: 'S4 and S6: rank 5. The UR wrist is not spherical, but the same thing happens.' },
    ],
    lbr: [
      { head: 'Aligned axes drop the rank', why: 'Collinear joint axes make the same twist.', set: { th: [0, 30, 0, -30, 0, 30, 0] }, task: 'Slide θ2, θ4 and θ6 to 0° (straight up).', ask: 'How low will the rank go?', see: 'Rank 3: joints 1, 3, 5 and 7 all spin about the same vertical line, and joints 2, 4, 6 are parallel.' },
      { head: '7 joints, rank 6: one joint is spare', why: 'Redundancy: more joints than the 6 a pose needs.', set: { th: [20, 40, 0, -60, 0, 50, 0] }, task: 'Compare Rank with the number of sliders.', ask: 'What can the 7th joint be used for?', see: 'Moving the elbow while the tool stays still (self-motion), for example to avoid obstacles or joint limits. Try the Self-motion scene.' },
    ],
    planar2r: [
      { head: 'Singularities and ellipsoids', why: 'Guided cards for the 2R arm’s ellipses.', scene: 'singular', task: 'Press Do it to open the scene.', see: 'The Singularity scene with its own cards.' },
      { head: 'Statics: τ = Jᵀ F', why: 'Guided cards for joint torques under a load.', scene: 'statics', task: 'Press Do it to open the scene.', see: 'The Statics scene with its own cards.' },
    ],
    planar3r: [
      { head: 'Not every straight pair of links is singular', why: RX`For the 3R arm controlling \((x, z, \varphi)\), \(\det J = L_1L_2\sin\theta_2\): only \(\theta_2\) matters.`, set: { th: [20, 40, 40] }, task: 'Slide θ3 to 0°.', ask: 'Will the rank drop?', see: 'No, still 3. Joint 3 sets the tool angle and joints 1–2 can still move joint 3 in any direction.' },
      { head: 'Singularity: links 1 and 2 in line', why: 'Same as the 2R arm.', set: { th: [35, 30, 40] }, task: 'Slide θ2 to 0°.', ask: 'What does the Rank row show at 0°?', see: 'Rank 2, whatever θ3 is.' },
    ],
    rot: [
      { head: 'Columns of R are the new axes', why: RX`Column \(j\) of \(R_{sb}\) is the \(j\)-th axis of {b}, written in {s}.`, set: { x: { axis: 'z', th: 0, h: 0, about: 's', start: 'aligned', more: false } }, task: 'Slide Angle θ to 90°.', ask: 'Before looking at the matrix: where does \\(\\hat x_b\\) point now, and what is column 1 of R?', see: RX`\(\hat x_b\) points along \(\hat y_s\), so column 1 is \((0, 1, 0)\). Column 2 is \(\hat y_b = (-1, 0, 0)\).` },
      { head: 'Rows vs columns of R', why: RX`Columns: {b}’s axes in {s}. Rows: {s}’s axes in {b}. That is why \(R^{-1} = R^T\).`, set: { x: { axis: 'z', th: 90, h: 0, about: 's', start: 'aligned', more: false } }, task: 'Read row 1 of R.', ask: 'Which axis does row 1 describe, and in which frame?', see: RX`Row 1 = \((0, -1, 0)\) is \(\hat x_s\) written in {b}: \(\hat x_s\) points along \(-\hat y_b\). Check it in the picture.` },
      { head: 'The skew-symmetric matrix [\\(\\hat\\omega\\)]', why: RX`\([\hat\omega]\) is the cross product as a matrix: \([\hat\omega]p = \hat\omega \times p\). It is the “spin” in \(R = e^{[\hat\omega]\theta}\). (Square → Cross → Spin.)`, set: { x: { axis: 'x', th: 30, h: 0, about: 's', start: 'aligned', more: true } }, task: 'Look under More, and switch Axis between \\(\\hat x\\), \\(\\hat y\\) and \\(\\hat z\\).', ask: 'Where do the components of \\(\\hat\\omega\\) appear in [\\(\\hat\\omega\\)], and what is on the diagonal?', see: RX`The diagonal is 0. Each \(\omega_i\) appears twice with opposite signs, so \([\hat\omega]^T = -[\hat\omega]\). For \(\hat z\): −1 in row 1, column 2 and +1 in row 2, column 1.` },
      { head: 'Exponential coordinates: axis × angle', why: RX`\(\hat\omega\theta\) (3 numbers) describes any rotation. Rodrigues’ formula turns it into \(R\); the matrix log goes back.`, set: { x: { axis: 'xyz', th: 0, h: 0, about: 's', start: 'aligned', more: false } }, task: 'Axis (1, 1, 1)/√3: slide θ to 120°.', ask: 'What will R look like? Use tr R = 1 + 2 cos θ to check.', see: RX`A permutation: \(\hat x \to \hat y \to \hat z \to \hat x\). The diagonal is 0, so \(\operatorname{tr} R = 0 = 1 + 2\cos\theta\), giving \(\theta = 120^\circ\).` },
      { head: 'The matrix log returns θ in [0, π]', why: 'Going past 180° is the same as a smaller turn the other way.', set: { x: { axis: 'z', th: 160, h: 0, about: 's', start: 'aligned', more: false } }, task: 'Slide θ from 160° to 200°.', ask: 'A turn of 200° about +\\(\\hat z\\): what would the log give back?', see: RX`200° about \(+\hat z\) = 160° about \(-\hat z\): the log reports that. At exactly 180° there are two answers (\(\pm\hat\omega\)).` },
      { head: 'Axis fixed in {s} vs in {b}', why: RX`Pre-multiply \(R\,R_{sb}\): the axis is fixed in {s}. Post-multiply \(R_{sb}R\): the axis is fixed in {b}.`, set: { x: { axis: 'z', th: 0, h: 0, about: 's', start: 'moved', more: false } }, task: 'Slide θ to 90°, then switch Rotate about between {s} and {b}.', ask: 'Which one moves the origin of {b}?', see: 'About {s}: the axis goes through the {s} origin, so {b} swings around on a circle. About {b}: the axis goes through {b}, so it turns on the spot. Same R, multiplied on the other side.' },
      { head: 'Chasles–Mozzi: every motion is a screw', why: 'Any rigid motion is a rotation about some axis plus a slide along that same axis.', set: { x: { axis: 'z', th: 360, h: 0, about: 's', start: 'moved', more: false } }, task: 'Slide Pitch h up to 0.05 m/rad, then press Play.', ask: 'How far along the axis does one full turn move {b}?', see: RX`\(h \cdot 2\pi = 0.31\) m: a helix. With \(h = 0\) it is a pure rotation; as \(h \to \infty\) it becomes a pure translation.` },
    ],
    ik2r: [
      { head: 'Law of cosines gives the elbow angle', why: RX`The triangle \(L_1, L_2, r\) fixes \(\beta\), and \(\theta_2 = \pm(180^\circ - \beta)\).`, set: { x: { x: 0.8, z: 0.45, pick: 'down' } }, task: 'Slide Target x slowly towards 0.', ask: 'As the target comes closer to the shoulder, does the elbow bend more or less?', see: RX`More: smaller \(r\) ⇒ larger \(\cos\beta\) ⇒ smaller \(\beta\) ⇒ larger \(|\theta_2|\).` },
      { head: 'Two solutions: elbow down and elbow up', why: 'Inside the ring the triangle can be flipped about the line to the target.', set: { x: { x: 0.7, z: 0.45, pick: 'down' } }, task: 'Switch Show solid between Elbow down and Elbow up.', ask: 'What stays the same and what changes?', see: RX`\(\theta_2\) keeps its size but flips sign. \(\theta_1\) goes from \(\gamma - \alpha\) to \(\gamma + \alpha\). The tool point is the same.` },
      { head: 'Workspace edge: one solution, and singular', why: 'On the outer edge the triangle is flat.', set: { x: { x: 0.95, z: 0, pick: 'down' } }, task: 'Slide Target x up to 1.05.', ask: 'What happens to the two arms at the edge of the green ring?', see: RX`They merge into one straight arm: \(\beta = 180^\circ\), \(\theta_2 = 0\). One solution, and it is a singularity.` },
      { head: 'Out of reach: no solution', why: RX`If \(r > L_1 + L_2\), no triangle exists.`, set: { x: { x: 1.0, z: 0.3, pick: 'down' } }, task: 'Slide Target x past the ring.', ask: RX`What does \(\cos\beta\) do?`, see: RX`It drops below −1, so \(\beta\) does not exist: 0 solutions. The arm just points at the target.` },
      { head: 'The hole around the shoulder', why: RX`If \(r < |L_1 - L_2|\), even fully folded the arm reaches too far.`, set: { x: { x: 0.3, z: 0.05, pick: 'down' } }, task: 'Slide Target x down to 0.1.', ask: 'Why can’t the arm reach it?', see: RX`\(r < 0.15\) m: folded completely back, the tool is still 0.15 m from the shoulder.` },
      { head: 'Why atan2 and not atan', why: RX`\(\gamma = \operatorname{atan2}(z, x)\) gets the quadrant right. \(\arctan(z/x)\) cannot tell \((x, z)\) from \((-x, -z)\).`, set: { x: { x: 0.7, z: 0.45, pick: 'down' } }, task: 'Slide Target x to −0.7.', ask: RX`What is \(\gamma\) now, and what would \(\arctan(z/x)\) give?`, see: RX`\(\gamma \approx 147^\circ\), but \(\arctan(0.45/{-0.7}) = -33^\circ\): off by 180°, which would put the arm on the wrong side.` },
    ],
    allik: [
      { head: 'Up to 8 IK solutions for a 6R arm', why: '2 shoulder × 2 elbow × 2 wrist choices can all put the tool on the same pose.', set: { robot: 'ur3e', th: [20, -105, 93, -83, -75, 0] }, task: 'Click the table rows 1–8, one by one.', ask: 'Before clicking: which joints will differ between neighbouring rows?', see: 'The type column tells you: rows differ in θ1 (shoulder), the sign of θ3 (elbow) or the sign of θ5 (wrist). The tool never moves.' },
      { head: 'Wrist centre: position and orientation decouple', why: 'On a spherical wrist the last three axes meet in one point. The tool pose fixes that point.', set: { robot: 'kr6', th: [32, -47, 122, 0, 90, 0] }, task: 'Click through the solutions and watch the pink ring.', ask: 'Does the wrist centre move?', see: 'No. θ1–θ3 place the wrist centre (4 ways), θ4–θ6 turn the tool (2 ways each): 4 × 2 = 8. That is Pieper’s decoupling.' },
      { head: 'Wrist flip', why: RX`Two wrist settings give the same orientation: \((\theta_4, \theta_5, \theta_6)\) and \((\theta_4 + 180^\circ, -\theta_5, \theta_6 + 180^\circ)\).`, set: { robot: 'kr6', th: [32, -47, 122, 0, 90, 0] }, task: 'Find two rows that differ only in “wrist + / −” and click between them.', ask: 'Which joints change, and by how much?', see: RX`\(\theta_1\)–\(\theta_3\) stay, \(\theta_4\) and \(\theta_6\) move by 180°, and \(\theta_5\) flips sign.` },
      { head: 'Step back from the tool to the wrist centre', why: RX`Analytic IK for a PUMA-type arm starts by finding the wrist centre from the tool pose alone: \(p_w = p - d\,\hat z_b\).`, set: { robot: 'kr6', th: [32, -47, 122, 0, 90, 0] }, task: 'Move θ5 and θ6 and watch the dashed pink arrow from the tool to the ring.', ask: RX`Which column of \(R_{sb}\) does the arrow run along, and does its length change?`, see: RX`It always runs back along \(\hat z_b\), the third column of \(R_{sb}\), and is always \(d = 0.08\) m long (see the “Wrist centre” readout row). So the tool pose \(T_{sb}\) alone tells you \(p_w\), before you know any joint angle.` },
      { head: 'Position part vs orientation part', why: 'θ1–θ3 put the wrist centre in place (inverse position), θ4–θ6 turn the tool about it (inverse orientation).', set: { robot: 'kr6', th: [32, -47, 122, 0, 90, 0], x: { split: 'on' } }, task: 'Click through solutions 1–8 with the colours on.', ask: 'Which coloured part changes shape between the rows, and where does the blue part always end?', see: 'The blue part (θ1–θ3) takes 4 shapes (shoulder left/right × elbow up/down), and all of them end at the same pink ring. The orange part (θ4–θ6) then has 2 ways (wrist flip) to give the same tool frame: 4 × 2 = 8.' },
      { head: 'Why the UR3e cannot split like this', why: 'Pieper’s split needs three wrist axes that meet in one point. The UR3e’s wrist axes are offset.', set: { robot: 'ur3e', th: [20, -105, 93, -83, -75, 0] }, task: 'Look at the last three joints (θ4, θ5, θ6) on the UR3e, then switch to the KR6 with the robot picker.', ask: 'Do the UR3e’s last three axes meet in one point?', see: 'No: the axes of θ4, θ5 and θ6 are offset from each other, so there is no single point the tool pose fixes. The UR3e still has up to 8 solutions, but it is solved with other geometric steps, not by first finding a wrist centre.' },
      { head: '“Up to 8” is a maximum', why: 'Some shoulder/elbow combinations cannot reach every pose.', set: { robot: 'ur3e', th: [20, -105, 93, -83, -75, 0] }, task: 'Slide θ2 slowly towards −60° and watch the solution count.', ask: 'Why does the count change?', see: 'As the tool moves, some combinations go out of reach, or meet at a singularity. 8 is only the maximum.' },
    ],
    self: [
      { head: 'Redundancy: self-motion', why: '7 joints for 6 pose numbers leaves one free motion.', set: { x: { psi: 0 } }, task: 'Drag Elbow swivel ψ back and forth.', ask: 'What happens to the tool position and angle error?', see: 'They stay at about 0: the elbow swings round the dashed shoulder–wrist line while the tool frame does not move.' },
      { head: 'Null space of the Jacobian', why: RX`Joint speeds with \(J\dot\theta = 0\) move the joints but not the tool.`, set: { x: { psi: 0 } }, task: 'Press Play and watch the seven joint sliders and ‖J_s n‖.', ask: 'Which joints move?', see: RX`All seven together, in the direction \(n\), while \(\lVert J_s n\rVert \approx 0\): \(n\) spans the null space of \(J\).` },
      { head: 'Infinitely many IK solutions', why: 'A 6R arm has a handful of separate solutions. A 7R arm has whole families.', set: { x: { psi: 0 } }, task: 'Set ψ to −90°, then to +90°.', ask: 'How many IK solutions does this tool pose have?', see: 'Infinitely many: one for every ψ (within the joint limits).' },
    ],
    path: [
      { head: 'Straight in joint space ≠ straight for the tool', why: 'Interpolating θ is simple and stays away from trouble, but the tool path is a curve.', set: { x: { Ax: 0.75, Az: 0.55, Bx: 0.75, Bz: -0.35, elbow: 'down', T: 3, t: 0 } }, task: 'Press Play.', ask: 'Which arm’s tool follows the straight orange line?', see: 'The solid arm (task-space path, IK at every instant). The see-through arm moves its joints evenly, and its tool swings along the blue curve.' },
      { head: 'A straight tool line near a singularity', why: 'Near a singularity, small tool motions need big joint motions.', set: { x: { Ax: 0.5, Az: 0.2, Bx: -0.5, Bz: 0.2, elbow: 'down', T: 3, t: 0 } }, task: 'Press Play and watch the speed plot.', ask: 'Where do you expect a spike in joint speed?', see: 'In the middle, where the line passes close to the shoulder: the elbow is almost folded (close to singular) and θ1 has to swing fast. The blue joint-space path has no spike.' },
      { head: 'A straight line can leave the workspace', why: 'Both ends reachable does not mean the whole line is.', set: { x: { Ax: 0.5, Az: 0.05, Bx: -0.5, Bz: 0.05, elbow: 'down', T: 3, t: 0 } }, task: 'Press Play.', ask: 'What happens to the solid arm in the middle?', see: 'The line goes through the hole around the shoulder: that part turns red, and no joint angles exist there. The joint-space path still works.' },
      { head: 'Drag it yourself', why: 'Get a feel for where straight lines are easy and where they are hard.', set: { x: { Ax: 0.75, Az: 0.55, Bx: 0.75, Bz: -0.35, elbow: 'down', T: 3, t: 0 } }, task: 'Drag B slowly towards the shoulder (about x = 0.15, z = 0.1), then press Play.', ask: 'When does the orange curve in the plot start to spike?', see: 'When the line gets close to the inner circle (near singular). Far from the circles, both paths need similar speeds.' },
    ],
    time: [
      { head: 'Cubic: smooth speed, jumpy acceleration', why: RX`\(s = 3\tau^2 - 2\tau^3\) starts and stops with \(\dot s = 0\), but not with \(\ddot s = 0\).`, set: { x: { prof: 'cubic', T: 2, t: 0 } }, task: 'Press Play and watch the \\(\\ddot s\\) plot.', ask: 'What is \\(\\ddot s\\) at t = 0 and at t = T?', see: RX`\(\pm 6/T^2 = \pm 1.5\): it jumps from 0, which means infinite jerk. Peak \(\dot s = 1.5/T\).` },
      { head: 'Quintic: smooth acceleration too', why: RX`The quintic also makes \(\ddot s = 0\) at both ends.`, set: { x: { prof: 'quintic', T: 2, t: 0 } }, task: 'Press Play and compare the peaks with the cubic (card 1).', ask: 'Which has the higher peak speed, cubic or quintic?', see: RX`The quintic: \(1.875/T\) against \(1.5/T\). Smoother ends cost a higher peak.` },
      { head: 'Scaling the duration T', why: RX`\(\dot s \propto 1/T\) and \(\ddot s \propto 1/T^2\).`, set: { x: { prof: 'cubic', T: 2, t: 0 } }, task: 'Halve Duration T, from 2 s to 1 s.', ask: 'By how much do the peak \\(\\dot s\\) and \\(\\ddot s\\) grow?', see: 'Peak \\(\\dot s\\) doubles (0.75 → 1.5 /s) and peak \\(\\ddot s\\) quadruples (1.5 → 6 /s²).' },
      { head: 'Trapezoid: accelerate, cruise, brake', why: RX`With limits \(v\) and \(a\): \(T = \frac{a + v^2}{va}\).`, set: { x: { prof: 'trap', v: 1, a: 2, t: 0 } }, task: 'Work out T with the formula first, then press Play.', ask: 'What T do you get for v = 1, a = 2?', see: RX`\((2 + 1)/(1 \cdot 2) = 1.5\) s, as the readout says. Constant \(a\), then constant \(\dot s = v\), then \(-a\).` },
      { head: 'Bang-bang: when v max is never reached', why: RX`If \(v^2/a > 1\), the arm is already braking before it reaches \(v\).`, set: { x: { prof: 'trap', v: 1, a: 2, t: 0 } }, task: 'Slide v max up from 1 towards 3.', ask: 'Does T keep getting shorter as v grows?', see: RX`Only until \(v = \sqrt a \approx 1.41\). After that the profile is a triangle and \(T = 2/\sqrt a = 1.41\) s, however big \(v\) is.` },
      { head: 'S-curve: limited jerk', why: RX`The trapezoid’s \(\ddot s\) jumps, which shakes the robot. An S-curve ramps it.`, set: { x: { prof: 'scurve', v: 1, a: 2, t: 0 } }, task: 'Press Play and compare \\(\\ddot s\\) with the trapezoid (card 4).', ask: 'What is different in the \\(\\ddot s\\) plot, and what does it cost?', see: 'The acceleration ramps up and down instead of jumping (7 phases). It takes a little longer: 1.67 s against 1.5 s.' },
    ],
    bspl: [
      { head: 'Convex hull property', why: RX`A B-spline is a weighted average of its control points, with weights that are never negative and add up to 1. So it can never leave their convex hull.`, set: { robot: 'planar2r', x: { T: 5, t: 0, deg: 3, cmp: 'on', ed: 'off', pts: {} } }, task: 'Press Play and watch the θ1–θ2 plot and the joint-angle plot.', ask: 'Will the pink curve ever leave the green hull, or go past the dashed min/max lines?', see: 'Never. Every joint stays between its smallest and largest control value, which is why B-splines help respect joint limits. The blue cubic through the points has no such guarantee and can overshoot.' },
      { head: 'It does not pass through the inner points', why: 'Only the first and last control points are hit. The inner ones only pull the curve towards them.', set: { robot: 'planar2r', x: { T: 5, t: 0, deg: 3, cmp: 'on', ed: 'off', pts: {} } }, task: 'Compare the dots P1–P3 with the pink curve in the joint-angle plot, and read the first readout row.', ask: 'Does the arm ever reach pose P2 exactly?', see: 'No: it passes near P2 but misses it by the amount in the readout. That is the trade-off against via-point interpolation (blue), which passes through every point but can overshoot.' },
      { head: 'Degree and smoothness', why: RX`Degree 1 is the control polygon itself. Higher degree gives more continuous derivatives: a cubic B-spline has continuous \(\ddot\theta\).`, set: { robot: 'planar2r', x: { T: 5, t: 0, deg: 1, cmp: 'off', ed: 'off', pts: {} } }, task: 'Switch Degree between 1, 2 and 3 and watch the path and the acceleration plot.', ask: 'Which degree has an acceleration plot with no jumps?', see: RX`Degree 1: straight lines through the points, with velocity jumps (huge \(\ddot\theta\) spikes). Degree 2: smooth path, but \(\ddot\theta\) jumps. Degree 3: \(\ddot\theta\) is continuous, at the cost of passing further from the points.` },
      { head: 'Local control', why: 'Each control point only pulls on a part of the curve (its basis function is zero elsewhere).', set: { robot: 'planar2r', x: { T: 5, t: 0, deg: 3, cmp: 'off', ed: 'off', pts: {} } }, task: 'Drag P1 a long way (in the picture, the θ1–θ2 plot or the joint-angle plot).', ask: 'Which part of the curve moves: all of it, or only part?', see: 'Only the first part, around where P1 pulls. The end of the curve near P4 does not move at all. Moving one via point in a global interpolation can change the whole curve.' },
      { head: 'Joint-space hull ≠ straight tool path (3D)', why: 'The hull guarantee is for the joint values. The tool goes through nonlinear forward kinematics.', set: { robot: 'ur3e', x: { T: 5, t: 0, deg: 3, cmp: 'on', ed: 'off', pts: {} } }, task: 'Press Play and look at the pink tool path and the ghost arms P0–P4.', ask: 'Does the tool stay inside the hull of the five tool positions?', see: 'Not necessarily: each joint stays inside its range (see the plot), but the tool path in space curves through FK. To get a hull guarantee for the tool, put the control points in task space instead.' },
    ],
    via: [
      { head: 'Velocity at a via point', why: 'Cubic segments need a speed at every via point. A common rule: the average of the slopes either side, or 0 where the joint turns around.', set: { robot: 'planar2r', x: { T: 4, vmax: 90, amax: 180, t: 0, edit: false, pts: {} } }, task: 'Press Play and look at the speed plot at the via points (t = T/3 and 2T/3).', ask: 'At which via point is a joint’s speed exactly 0?', see: 'θ2 (orange) turns around at both via points (60° → 20° → 70° → 30°), so its speed is 0 there. θ1 (red) keeps increasing, so it gets the average of the two slopes.' },
      { head: 'Acceleration jumps at via points', why: 'Cubic via-point segments match position and velocity, but not acceleration.', set: { robot: 'planar2r', x: { T: 4, vmax: 90, amax: 180, t: 0, edit: false, pts: {} } }, task: 'Look at the acceleration plot at t = T/3.', ask: 'Is \\(\\ddot\\theta\\) continuous there?', see: 'No: it jumps. That is why a cubic via-point trajectory does not guarantee smooth acceleration (B-splines or quintics fix that).' },
      { head: 'Joint limits: which bites first?', why: RX`Shortening \(T\) scales speed by \(1/T\) but acceleration by \(1/T^2\).`, set: { robot: 'planar2r', x: { T: 4, vmax: 90, amax: 180, t: 0, edit: false, pts: {} } }, task: 'Drag Duration T slowly down to 2 s.', ask: 'Which limit is broken first, speed or acceleration?', see: 'Acceleration: the curves enter the red bands in the acceleration plot first, because it grows with 1/T².' },
      { head: 'Time scaling to meet the limits', why: RX`Stretching time by \(k\): speed \(/k\), acceleration \(/k^2\). The smallest safe \(k = \max(\dot\theta_{peak}/v_{max}, \sqrt{\ddot\theta_{peak}/a_{max}})\).`, set: { robot: 'planar2r', x: { T: 2, vmax: 90, amax: 180, t: 0, edit: false, pts: {} } }, task: 'Read the Fit factor row, then press Fit T to limits.', ask: 'What new T do you predict?', see: 'T × k, as the row said. Afterwards the worst joint just touches its limit and no curve enters the shaded bands.' },
      { head: 'Adding a via point', why: 'More via points means more bends, often at higher speeds.', set: { robot: 'planar2r', th: [100, 100], x: { T: 5, vmax: 90, amax: 180, t: 0, edit: true, pts: {} } }, task: 'Press Add current pose as via point, then Play.', ask: 'What happens to the peak speeds and accelerations?', see: 'The new ghost appears before the end. The segments get shorter in time, so the peaks usually go up.' },
    ],
  });

  // ---- rendering ----
  let canvas, ctx, raf = 0, dragging = null, dpr = 1;
  const css = (name, fb) => { try { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return v || fb; } catch (e) { return fb; } };
  const JC = ['#e53e3e', '#dd6b20', '#d69e2e', '#38a169', '#3182ce', '#805ad5', '#d53f8c'];
  function project(p, cam, W, H) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const c = cam.c || [0, 0, 0], q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    const x1 = cy * q[0] - sy * q[1], y1 = sy * q[0] + cy * q[1], z1 = q[2];
    const y2 = cp * y1 - sp * z1, z2 = sp * y1 + cp * z1;
    const s = cam.scale * Math.min(W, H) * 0.42, f = cam.flat ? 1 : 3.2 / (3.2 + y2 * cam.scale);
    return [W / 2 + x1 * s * f, H / 2 - z2 * s * f, y2, f];
  }
  function draw() {
    raf = 0; if (!canvas || !canvas.isConnected) return;
    const X = SX[st.scene], robot = ROBOTS[st.robot]; let th = thetas();
    const xth = X && X.th ? X.th(robot) : null; if (xth) { th = xth; if (X.ui.sliders !== 'off') syncSliders(th); }
    const K = kin(robot, th);
    const W = canvas.width / dpr, H = canvas.height / dpr;
    const cam = baseCam();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const text = css('--text', '#222'), muted = css('--muted', '#666'), border = css('--border', '#ccc');
    const prims = [];
    const P = (p) => project(p, cam, W, H);
    const seg = (a, b, color, width, dash, alpha) => { const A = P(a), B = P(b); prims.push({ z: (A[2] + B[2]) / 2, f: () => { ctx.save(); ctx.globalAlpha = alpha || 1; ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore(); } }); };
    const arrow = (a, b, color, width, label, dash) => {
      const A = P(a), B = P(b); const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 2) return;
      prims.push({ z: Math.min(A[2], B[2]) - 0.01, f: () => {
        ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; if (dash) ctx.setLineDash(dash);
        const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, h = Math.min(12, L * 0.4);
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0] - ux * h * 0.8, B[1] - uy * h * 0.8); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.moveTo(B[0], B[1]); ctx.lineTo(B[0] - ux * h - uy * h * 0.45, B[1] - uy * h + ux * h * 0.45); ctx.lineTo(B[0] - ux * h + uy * h * 0.45, B[1] - uy * h - ux * h * 0.45); ctx.closePath(); ctx.fill();
        if (label) { ctx.font = '600 13px system-ui, sans-serif'; ctx.fillText(label, B[0] + 6, B[1] - 6); }
        ctx.restore(); } });
    };
    const dot3 = (p, r, color, ring) => { const A = P(p); prims.push({ z: A[2] - 0.005, f: () => { ctx.save(); ctx.beginPath(); ctx.arc(A[0], A[1], r, 0, 2 * Math.PI); ctx.fillStyle = color; ctx.fill(); if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 2; ctx.stroke(); } ctx.restore(); } }); };
    const label = (p, s, color, dx, dy) => { const A = P(p); prims.push({ z: -1e9, f: () => { ctx.save(); ctx.font = '600 12px system-ui, sans-serif'; ctx.fillStyle = color; ctx.fillText(s, A[0] + (dx == null ? 6 : dx), A[1] + (dy == null ? -6 : dy)); ctx.restore(); } }); };
    const ring = (c, u, v, color, width, dash) => { let prev = null; for (let i = 0; i <= 64; i++) { const t = i / 64 * 2 * Math.PI; const pt = add(c, add(mul(u, Math.cos(t)), mul(v, Math.sin(t)))); if (prev) seg(prev, pt, color, width, dash); prev = pt; } };
    // ground grid
    const gs = robot.planar ? 0 : 1, gz = robot.planar ? -0.18 : 0;
    if (gs) for (let i = -4; i <= 4; i++) { seg([i * 0.25, -1, gz], [i * 0.25, 1, gz], border, 1, null, 0.6); seg([-1, i * 0.25, gz], [1, i * 0.25, gz], border, 1, null, 0.6); }
    else seg([-1.3, 0, gz], [1.3, 0, gz], border, 2);
    const frame = (T, s, name) => { const o = col(T, 3); arrow(o, add(o, mul(col(T, 0), s)), '#e53e3e', 2); arrow(o, add(o, mul(col(T, 1), s)), '#38a169', 2); arrow(o, add(o, mul(col(T, 2), s)), '#3182ce', 2); label(o, name, muted); };
    const S = robot.planar ? 0.15 : 0.12;
    if (st.show.frames) { frame(I4(), S, '{s}'); frame(K.T, S * 0.8, '{b}'); }
    const chain = (pts, color, width, dash, alpha) => { for (let i = 0; i + 1 < pts.length; i++) seg(pts[i], pts[i + 1], color, width, dash, alpha); };
    const circleXZ = (r, color, width, dash) => ring([0, 0, 0], [r, 0, 0], [0, 0, r], color, width, dash);
    const arcXZ = (c, a0, a1, r, color, lab) => { let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const n = 24; let prev = null; for (let i = 0; i <= n; i++) { const a = a0 + d * i / n, pt = add(c, [r * Math.cos(a), 0, r * Math.sin(a)]); if (prev) seg(prev, pt, color, 2); prev = pt; } if (lab) { const am = a0 + d / 2; label(add(c, [r * 1.35 * Math.cos(am), 0, r * 1.35 * Math.sin(am)]), lab, color, -4, 4); } };
    const annulusXZ = (r0, r1, fill) => { const o = [], i2 = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * 2 * Math.PI; o.push(P([r1 * Math.cos(a), 0, r1 * Math.sin(a)])); i2.push(P([r0 * Math.cos(a), 0, r0 * Math.sin(a)])); } prims.push({ z: 1e9, f: () => { ctx.save(); ctx.fillStyle = fill; ctx.beginPath(); o.forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); i2.slice().reverse().forEach((q, k) => (k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill('evenodd'); ctx.restore(); } }); };
    if (!(X && X.noRobot)) {
    // links
    const fade = (a, b) => { const z = (P(a)[2] + P(b)[2]) / 2; return Math.max(0.4, Math.min(1, 0.85 - 0.9 * z)); };
    if (!robot.planar) for (let i = 0; i + 1 < K.skel.length; i++) { const a = K.skel[i], b = K.skel[i + 1]; const A = P([a[0], a[1], 0]), B = P([b[0], b[1], 0]); prims.push({ z: 1e8, f: () => { ctx.save(); ctx.globalAlpha = document.documentElement.getAttribute('data-theme') === 'light' ? 0.2 : 0.16; ctx.strokeStyle = document.documentElement.getAttribute('data-theme') === 'light' ? '#000' : muted; ctx.lineWidth = 8 * (A[3] + B[3]) / 2; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore(); } }); }
    const linkC = X && X.linkColor; for (let i = 0; i + 1 < K.skel.length; i++) { const a = K.skel[i], b = K.skel[i + 1]; seg(a, b, (linkC && linkC(i)) || css('--link', '#7b8aa3'), (robot.planar ? 14 : 11) * (P(a)[3] + P(b)[3]) / 2, null, robot.planar ? 1 : fade(a, b)); }
    // joints
    K.axes.forEach((a, i) => { dot3(K.jp[i], 6, JC[i % JC.length], text); });
    dot3(K.p, 5, text);
    }
    // screw axes
    if (st.show.axes) K.axes.forEach((a, i) => { const c = K.jp[i]; seg(add(c, mul(a.w, -0.22)), add(c, mul(a.w, 0.22)), JC[i % JC.length], 2, [6, 4]); arrow(c, add(c, mul(a.w, 0.16)), JC[i % JC.length], 2, robot.planar ? '' : 'S' + (i + 1)); });
    // ellipsoids at the tool point
    const ups = robot.planar ? 0.35 : (st.robot === 'ur3e' ? 0.35 : 0.3);
    const axesOf = (f) => K.ell.map(e => mul(e.dir, f(e.lam)));
    const ellipsoid = (ax, color) => { if (robot.planar) ring(K.p, ax[0], ax[1], color, 2.5); else { ring(K.p, ax[0], ax[1], color, 2); ring(K.p, ax[1], ax[2], color, 2); ring(K.p, ax[0], ax[2], color, 2); } };
    if (st.show.manip) ellipsoid(axesOf(l => Math.sqrt(l) * ups), '#3182ce');
    if (st.show.force) ellipsoid(axesOf(l => Math.min(1.6, (robot.planar ? 0.12 : 0.05) / Math.sqrt(Math.max(l, 1e-6)))), '#dd6b20');
    // cross product demo
    if (st.show.cross) {
      const j = Math.min(st.crossJoint, K.axes.length - 1), a = K.axes[j], c = JC[j % JC.length];
      const foot = add(a.q, mul(a.w, dot(sub(K.p, a.q), a.w))), r = sub(K.p, foot), vel = cross(a.w, r);
      seg(add(foot, mul(a.w, -0.35)), add(foot, mul(a.w, 0.35)), c, 3);
      arrow(foot, add(foot, mul(a.w, 0.2)), c, 3, 'ω');
      arrow(foot, K.p, '#805ad5', 3, 'p − q'); dot3(foot, 4, c); label(foot, 'q', c, -14, 14);
      if (norm(r) > 1e-4) { ring(foot, r, mul(unit(cross(a.w, r)), norm(r)), c, 1.2, [3, 4]); arrow(K.p, add(K.p, mul(vel, 0.35)), '#dd6b20', 3.5, 'ṗ = ω × (p − q)'); }
      if (norm(a.v) > 1e-4) arrow([0, 0, 0], mul(a.v, 0.6), '#dd6b20', 2.5, 'v_i = −ω × q', [5, 4]);
    }
    // statics demo
    if (st.show.torque) {
      const f = [0, 0, st.weight]; // force the robot must apply to hold the weight
      arrow(K.p, add(K.p, [0, 0, -0.25]), '#e53e3e', 3, st.weight + ' N');
      K.axes.forEach((a, i) => { if (Math.abs(a.w[2]) > 0.99) return; const pt = K.jp[i]; const fp = [K.p[0], K.p[1], pt[2]]; if (robot.planar) seg(pt, [K.p[0], pt[1], pt[2]], JC[i % JC.length], 1.5, [4, 4]); else seg(pt, fp, JC[i % JC.length], 1.5, [4, 4]); });
      K.tau = K.Jp.map(c => dot(c, f));
    }
    // IK: target frame and previous iterate (ghost)
    if (st.scene === 'ik') {
      const Td = ikTarget(), o = col(Td, 3), pink = '#d53f8c';
      if (ik.prev) { const Kp = kin(robot, ik.prev); for (let i = 0; i + 1 < Kp.skel.length; i++) seg(Kp.skel[i], Kp.skel[i + 1], muted, 4, [7, 5], 0.75); }
      if (robot.planar && !robot.task3) { dot3(o, 7, 'rgba(0,0,0,0)', pink); label(o, 'target', pink, -46, 18); }
      else { const s2 = S * 1.1; arrow(o, add(o, mul(col(Td, 0), s2)), '#e53e3e', 2.5, '', [5, 3]); if (!robot.planar) arrow(o, add(o, mul(col(Td, 1), s2)), '#38a169', 2.5, '', [5, 3]); arrow(o, add(o, mul(col(Td, 2), s2)), '#3182ce', 2.5, '', [5, 3]); dot3(o, 5, pink); label(o, 'target', pink, -46, 18); }
    }
    if (X && X.draw) X.draw({ P, seg, arrow, dot3, label, ring, frame, chain, circleXZ, arcXZ, annulusXZ, K, robot, th, cam, S, text, muted, border });
    prims.sort((a, b) => b.z - a.z).forEach(p => p.f());
    // orientation gizmo (world x, y, z) in the bottom-left corner
    { const g = { yaw: cam.yaw, pitch: cam.pitch, scale: 1, c: [0, 0, 0], flat: true }, ox = 44, oy = H - 44, L = 26;
      const pr = (v) => { const q = project(v, g, 2, 2); return [q[0] - 1, q[1] - 1, q[2]]; };
      const k = Math.min(2, 2) * 0.42;
      ctx.save(); ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(ox, oy, 36, 0, 2 * Math.PI); ctx.fillStyle = css('--surface', 'rgba(127,127,127,.12)'); ctx.fill();
      [[[1, 0, 0], '#e53e3e', 'x'], [[0, 1, 0], '#38a169', 'y'], [[0, 0, 1], '#3182ce', 'z']].map(([v, c, n]) => [pr(v), c, n]).sort((a, b) => b[0][2] - a[0][2]).forEach(([q, c, n]) => {
        const ex = ox + q[0] / k * L, ey = oy + q[1] / k * L, away = q[2] > 0.05;
        ctx.globalAlpha = away ? 0.45 : 1; ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = away ? 2 : 3; ctx.setLineDash(away ? [3, 3] : []); ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(ex, ey, away ? 2.5 : 4.5, 0, 2 * Math.PI); ctx.fill();
        ctx.font = '700 12px system-ui, sans-serif'; ctx.fillText(n, ex + (ex - ox) * 0.22 - 3, ey + (ey - oy) * 0.22 + 4); });
      ctx.globalAlpha = 1; ctx.font = '600 10px system-ui, sans-serif'; ctx.fillStyle = muted; ctx.fillText('dashed = pointing away', ox - 36, oy - 42);
      ctx.restore(); }
    updateReadout(robot, th, K);
  }
  const fmt = (x, d = 3) => (Math.abs(x) < 5 * Math.pow(10, -d - 1) ? 0 : x).toFixed(d);
  function updateReadout(robot, th, K) {
    const el = document.getElementById('labReadout'); if (!el) return;
    const X = SX[st.scene];
    if (X && X.readout) { const hx = X.readout(robot, K); if (el._last !== hx) { el._last = hx; el.innerHTML = hx; if (X.math && typeof renderMath === 'function') { try { renderMath(el); } catch (e) {} } } return; }
    el._last = null;
    const n = robot.joints.length, full = robot.planar ? (robot.task3 ? 3 : 2) : 6;
    const sl = K.ell.map(e => Math.sqrt(e.lam)).sort((a, b) => b - a);
    const cond = sl[sl.length - 1] > 1e-6 ? (sl[0] / sl[sl.length - 1]) : Infinity;
    const prank = robot.planar ? K.psv.filter(s => s > 1e-6).length : K.rank;
    const singular = prank < Math.min(full, n);
    const svs = robot.planar ? K.psv : K.sv.slice(0, Math.min(full, n));
    const near = !singular && svs[svs.length - 1] / svs[0] < 0.03;
    let h = `<div class="lab-ro-row"><span>Rank of J${robot.planar ? (robot.task3 ? ' (x, z, φ)' : ' (x, z)') : ''}</span><strong class="${singular ? 'lab-bad' : near ? 'lab-warn' : 'lab-good'}">${prank} of ${Math.min(full, n)}${singular ? ' · singular' : near ? ' · close to singular' : ''}</strong></div>`;
    h += `<div class="lab-ro-row"><span>Tool point (m)</span><strong>(${fmt(K.p[0], 2)}, ${fmt(K.p[1], 2)}, ${fmt(K.p[2], 2)})</strong></div>`;
    if (st.show.manip || st.show.force || st.scene === 'singular') h += `<div class="lab-ro-row"><span>Ellipse semi-axes √λ</span><strong>${sl.map(s => fmt(s, 3)).join(', ')}</strong></div><div class="lab-ro-row"><span>Condition number</span><strong>${cond === Infinity ? '∞' : fmt(cond, 1)}</strong></div>`;
    if (st.show.cross) { const j = Math.min(st.crossJoint, n - 1), a = K.axes[j]; const foot = add(a.q, mul(a.w, dot(sub(K.p, a.q), a.w))); const r = norm(sub(K.p, foot)); h += `<div class="lab-ro-row"><span>|p − q| (distance from axis ${j + 1} to the tool point)</span><strong>${fmt(r, 3)} m → |ṗ| = ${fmt(r, 3)} m/s</strong></div>`; }
    if (st.scene === 'ik') { h += ikReadout(robot); ikMini(robot); }
    if (st.show.torque && K.tau) { const mx = Math.max(1e-9, ...K.tau.map(Math.abs)); h += `<div class="lab-ro-sub">Joint torques to hold ${st.weight} N</div>` + K.tau.map((t, i) => `<div class="lab-bar"><span>τ${i + 1}</span><div class="lab-bar-track"><div class="lab-bar-fill" style="width:${Math.abs(t) / Math.max(mx, st.weight * 1.2) * 100}%;background:${JC[i % JC.length]}"></div></div><strong>${fmt(t, 1)} N·m</strong></div>`).join(''); }
    el.innerHTML = h;
    if (st.scene === 'ik' && typeof renderMath === 'function') { try { renderMath(el); } catch (e) {} }
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(draw); }
  function resize() {
    if (!canvas || !canvas.isConnected) return; dpr = window.devicePixelRatio || 1;
    canvas.style.width = '100%';
    const w = Math.max(200, canvas.clientWidth), h = Math.max(300, Math.min(560, Math.round(w * 0.72)));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.height = h + 'px'; schedule();
  }

  // ---- UI ----
  function slidersHtml() {
    const r = ROBOTS[st.robot], X = SX[st.scene], xth = X && X.th ? X.th(r) : null, th = xth || thetas(), dis = X && X.ui.sliders === 'lock' ? 'disabled' : '';
    return r.joints.map((_, i) => `<label class="lab-slider"><span style="color:${JC[i % JC.length]}">θ${i + 1}</span><input type="range" min="-180" max="180" step="${X ? 0.1 : 1}" value="${th[i]}" data-lab-joint="${i}" ${dis}><output id="labOut${i}" data-lab-jout="${i}" title="Click to type an angle">${Math.round(th[i] * 10) / 10}°</output></label>`).join('');
  }
  function poseButtons() {
    const r = ROBOTS[st.robot], names = { example: 'Example pose', singular: 'Singular pose', wrist: 'Wrist singularity', folded: 'Folded', elbow: 'Elbow swivel' };
    return `<button class="btn btn-sm" data-lab-pose="zero">Zero pose</button>` + Object.keys(r.poses).map(k => `<button class="btn btn-sm" data-lab-pose="${k}">${names[k] || k}</button>`).join('');
  }
  function html() {
    st = st || load();
    const r = ROBOTS[st.robot], sc = SCENES[st.scene] || SCENES.free, X = SX[st.scene], robotList = Object.entries(ROBOTS).filter(([k]) => !X || !X.robots || X.robots.includes(k));
    return `<div class="lab">
      <section class="panel">
        <h2>Simulation Lab</h2>
        ${sceneNavHtml()}
        <div class="lab-about"><button class="lab-about-toggle" data-lab-info="toggle" aria-expanded="${infoOpen() ? 'true' : 'false'}" id="labAboutBtn"><span class="lab-about-caret">▸</span> About this scene</button><div class="lab-explain" id="labInfo" ${st.infoOpen ? '' : 'hidden'}>${sc.text}</div></div>

      </section>
      <div class="lab-grid">
        <section class="panel lab-canvas-panel"><div class="lab-canvas-wrap"><canvas id="labCanvas" aria-label="3D robot view"></canvas>${ikToolbarHtml()}</div><div class="lab-readout" id="labReadout"></div>${triesHtml()}<div class="hint">${esc(r.src)} · drag to rotate · shift-drag or right-drag to pan · scroll to zoom · double-click to reset</div></section>
        <section class="panel lab-controls">
          ${X ? `<div id="labXPanel" class="lab-xpanel">${X.panel()}</div>` : ''}
          ${X && X.ui.sliders === 'off' ? '' : `<div class="lab-tries-head">Joint angles${X && X.ui.sliders === 'lock' ? ' <span class="lab-tries-count">(follow the scene)</span>' : ''}</div>
          <div class="lab-sliders" id="labSliders">${slidersHtml()}</div>`}
          ${ikPanelHtml()}
          ${X && (!X.robots || X.robots.length < 2) ? '' : `<div class="field"><label for="labRobot">Robot</label><select id="labRobot">${robotList.map(([k, x]) => `<option value="${k}" ${k === st.robot ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>`}
          <div class="lab-poses">${X && !X.ui.poses ? '' : poseButtons()}<button class="btn btn-sm btn-ghost" data-lab-view="reset">Reset view</button></div>
          <div class="lab-toggles" ${X ? 'hidden' : ''}>
            ${[['axes', 'Screw axes'], ['frames', 'Frames {s} and {b}'], ['manip', 'Manipulability ellipsoid'], ['force', 'Force ellipsoid'], ['cross', 'ω × (p − q) for joint'], ['torque', 'Weight at the tool']].map(([k, l]) => `<label class="lab-toggle"><input type="checkbox" data-lab-show="${k}" ${st.show[k] ? 'checked' : ''}> ${l}${k === 'cross' ? ` <select id="labCrossJoint">${r.joints.map((_, i) => `<option value="${i}" ${i === st.crossJoint ? 'selected' : ''}>${i + 1}</option>`).join('')}</select>` : ''}${k === 'torque' ? ` <input type="number" id="labWeight" min="0" max="500" step="5" value="${st.weight}" style="width:4.5em"> N` : ''}</label>`).join('')}
          </div>
        </section>
      </div>
    </div>`;
  }
  function infoOpen() { return !!st.infoOpen; }
  function setInfo(open) { st.infoOpen = open; persist(); const el = document.getElementById('labInfo'); if (el) el.hidden = !open; const b = document.getElementById('labAboutBtn'); if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  function triesList() { return TRIES[st.scene] || (st.scene === 'free' ? TRIES[st.robot] : null) || []; }
  function triesHtml() {
    const list = triesList(); if (!list.length) return '';
    return `<div class="lab-tries"><div class="lab-tries-top"><span class="lab-tries-head">Try this${st.scene === 'free' ? ' with the ' + esc(ROBOTS[st.robot].name) : ''} <span class="lab-tries-count">(${list.length})</span></span><span class="lab-tries-nav"><button class="btn btn-sm btn-ghost" data-lab-scroll="-1" aria-label="Previous">‹</button><button class="btn btn-sm btn-ghost" data-lab-scroll="1" aria-label="Next">›</button></span></div>
      <div class="lab-tries-strip" id="labTriesStrip">${list.map((t, i) => t.why ? `<div class="lab-try-card ${st.lastTry === i ? 'done' : ''}"><div class="lab-try-num">${i + 1}</div><strong class="lab-try-head">${t.head}</strong><div class="lab-try-why">${t.why}</div><button class="btn btn-sm btn-primary" data-lab-try="${i}">Do it</button>${t.task ? `<div class="lab-try-step"><span class="lab-try-k">Your move</span>${t.task}</div>` : ''}${t.ask ? `<div class="lab-try-step"><span class="lab-try-k">Predict</span>${t.ask}</div>` : ''}${t.see ? `<details class="lab-try-ans"><summary>Show what happens</summary><div>${t.see}</div></details>` : ''}</div>` : `<div class="lab-try-card ${st.lastTry === i ? 'done' : ''}"><div class="lab-try-num">${i + 1}</div>${t.head ? `<strong class="lab-try-head">${t.head}</strong><div class="lab-try-do">${t.do}</div>` : `<strong>${t.do}</strong>`}<div class="lab-see">→ You should see: ${t.see}</div><button class="btn btn-sm btn-primary" data-lab-try="${i}">Do it</button></div>`).join('')}</div></div>`;
  }
  function applyTry(i) {
    const t = triesList()[i]; if (!t) return;
    if (t.scene) { setScene(t.scene); return; }
    if (SX[st.scene]) {
      const X = SX[st.scene], s = t.set || {}; animStop();
      if (s.robot && s.robot !== st.robot) { st.robot = s.robot; st.view = null; if (X.enter) X.enter(); }
      if (s.th) st.th[st.robot] = s.th.slice();
      if (s.x) Object.assign(XS(), JSON.parse(JSON.stringify(s.x)));
      if (X.enter && st.scene === 'allik') X.enter(true);
      st.lastTry = i; persist(); render();
      if (t.act) setTimeout(() => xAct(t.act), 60);
      return;
    }
    const s = t.set || {}; const robotChanged = s.robot && s.robot !== st.robot;
    if (s.robot) st.robot = s.robot;
    if (s.th) st.th[st.robot] = s.th.slice();
    if (s.show) Object.assign(st.show, s.show);
    if (s.crossJoint !== undefined) st.crossJoint = s.crossJoint;
    if (s.weight !== undefined) st.weight = s.weight;
    if (st.scene === 'ik') {
      if (s.init) st.ikInit = s.init; if (s.method) st.ikMethod = s.method;
      if (s.ikTarget) { const r = ROBOTS[st.robot]; st.ikT = st.ikT || {}; if (s.ikTarget.th) st.ikT[st.robot] = kin(r, s.ikTarget.th).T; else { const T = ikTarget().map(row => row.slice()); T[0][3] = s.ikTarget.p[0]; T[1][3] = s.ikTarget.p[1]; T[2][3] = s.ikTarget.p[2]; st.ikT[st.robot] = T; } }
      ikClear(); if (st.ikInit !== 'current') ikBegin(); st.lastTry = i; persist(); render(); return;
    }
    persist();
    if (robotChanged) { render(); return; }
    const sl = document.getElementById('labSliders'); if (sl) sl.innerHTML = slidersHtml();
    document.querySelectorAll('[data-lab-show]').forEach(c => { c.checked = !!st.show[c.dataset.labShow]; });
    const cj = document.getElementById('labCrossJoint'); if (cj) cj.value = String(st.crossJoint);
    const w = document.getElementById('labWeight'); if (w) w.value = st.weight;
    st.lastTry = i; document.querySelectorAll('.lab-try-card').forEach((c, k) => c.classList.toggle('done', k === i));
    schedule();
  }
  function setScene(k) {
    const sc = SCENES[k]; if (!sc) return; animStop(); st.scene = k; st.lastIn = st.lastIn || {}; st.lastIn[topicOf(k)[0]] = k; ikClear(); st.lastTry = null; st.infoOpen = false;
    if (sc.robot) st.robot = sc.robot;
    if (sc.show) st.show = Object.assign({ axes: false, frames: false, manip: false, force: false, cross: false, torque: false }, sc.show);
    if (sc.crossJoint !== undefined) st.crossJoint = sc.crossJoint;
    if (sc.pose) { const r = ROBOTS[st.robot]; st.th[st.robot] = (r.poses[sc.pose] || r.joints.map(() => 0)).slice(); }
    const X = SX[k]; if (X) { if (X.robots && !X.robots.includes(st.robot)) st.robot = X.robots[0]; if (X.enter) X.enter(); }
    st.view = null; persist(); render();
  }
  function baseCam() { const X = SX[st.scene]; return Object.assign({}, (X && X.view) || ROBOTS[st.robot].view, st.view || {}); }
  function mount(root) {
    st = st || load();
    canvas = root.querySelector('#labCanvas'); if (!canvas) return; ctx = canvas.getContext('2d');
    { const sEl = root.querySelector('#labTriesStrip'), d = sEl && sEl.querySelector('.lab-try-card.done'); if (d) sEl.scrollLeft = Math.max(0, d.offsetLeft - sEl.offsetLeft - 8); }
    resize();
    const wrap = root.querySelector('.lab');
    // drag dots in readout plots (scene.svgDrag)
    let sdrag = null;
    wrap.addEventListener('pointerdown', (e) => { const c = e.target.closest('[data-svgdrag]'); if (!c) return; const X = SX[st.scene]; if (!X || !X.svgDrag) return; const svg = c.closest('svg'); sdrag = { id: c.dataset.svgdrag, M: JSON.parse(svg.dataset.map), rc: svg.getBoundingClientRect() }; animStop(); setPlayBtn(); e.preventDefault(); });
    window.addEventListener('pointermove', (e) => { if (!sdrag) return; const { M, rc } = sdrag, vx = (e.clientX - rc.left) * M.w / rc.width, vy = (e.clientY - rc.top) * M.h / rc.height;
      SX[st.scene].svgDrag(sdrag.id, M.x0 + (vx - M.l) / (M.r - M.l) * (M.x1 - M.x0), M.y1 - (vy - M.t) / (M.b - M.t) * (M.y1 - M.y0)); schedule(); });
    window.addEventListener('pointerup', () => { if (!sdrag) return; sdrag = null; persist(); refreshPanel(); schedule(); });
    // click a θ value to type an angle; Enter/blur applies, Escape cancels
    wrap.addEventListener('click', (e) => {
      const o = e.target.closest('[data-lab-jout]'); if (!o || o.querySelector('input')) return;
      const j = +o.dataset.labJout, sl = wrap.querySelector(`[data-lab-joint="${j}"]`); if (!sl || sl.disabled) return;
      e.preventDefault(); e.stopPropagation();
      const old = o.textContent, inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.className = 'lab-numedit'; inp.value = String(+sl.value); inp.setAttribute('aria-label', 'θ' + (j + 1) + ' in degrees');
      o.textContent = ''; o.appendChild(inp); inp.focus(); inp.select();
      let done = false;
      const finish = (apply) => { if (done) return; done = true; const v = parseFloat(inp.value.replace(',', '.').replace('°', ''));
        o.textContent = old;
        if (apply && isFinite(v)) { const c = Math.round(Math.max(-180, Math.min(180, v)) * 10) / 10, stp = sl.step; sl.step = 'any'; sl.value = c; sl.dispatchEvent(new Event('input', { bubbles: true })); sl.step = stp; o.textContent = c + '°'; } };
      inp.addEventListener('keydown', (k) => { if (k.key === 'Enter') { k.preventDefault(); finish(true); } else if (k.key === 'Escape') { k.preventDefault(); finish(false); } k.stopPropagation(); });
      inp.addEventListener('blur', () => finish(true));
      inp.addEventListener('click', (k) => { k.preventDefault(); k.stopPropagation(); });
    }, true);
    wrap.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.labXin !== undefined) { xInput(t, false); return; }
      if (t.dataset.labJoint !== undefined) { if (st.scene === 'ik') ikClear(); const th = thetas().slice(); th[+t.dataset.labJoint] = +t.value; st.th[st.robot] = th; const o = document.getElementById('labOut' + t.dataset.labJoint); if (o) o.textContent = t.value + '°'; const X = SX[st.scene]; if (X && X.onJoint) X.onJoint(); persist(); schedule(); }
      else if (t.id === 'labWeight') { st.weight = Math.max(0, +t.value || 0); persist(); schedule(); }
    });
    wrap.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.labXin !== undefined) { xInput(t, true); return; }
      if (t.id === 'labRobot') { ikClear(); st.lastTry = null; st.robot = t.value; st.crossJoint = Math.min(st.crossJoint, ROBOTS[st.robot].joints.length - 1); st.view = null; animStop(); { const X = SX[st.scene]; if (X && X.enter) X.enter(); } persist(); render(); }
      else if (t.dataset.labShow) { st.show[t.dataset.labShow] = t.checked; persist(); schedule(); }
      else if (t.id === 'labCrossJoint') { st.crossJoint = +t.value; persist(); schedule(); }
      else if (t.id === 'labIkInit') { st.ikInit = t.value; ikClear(); if (st.ikInit !== 'current') ikBegin(); ikRefresh(); }
      else if (t.id === 'labIkMethod') { st.ikMethod = t.value; ikClear(); persist(); schedule(); }
      else if (t.dataset.labIkt) ikSetTarget(t.dataset.labIkt, parseFloat(t.value));
    });
    wrap.addEventListener('click', (e) => {
      const info = document.getElementById('labInfo');
      if (e.target.closest('[data-lab-info]')) { const a = e.target.closest('[data-lab-info]').dataset.labInfo; setInfo(a === 'toggle' ? !!(info && info.hidden) : false); return; }
      const b = e.target.closest('[data-lab-scene],[data-lab-pose],[data-lab-view],[data-lab-try],[data-lab-ik],[data-lab-scroll],[data-lab-x],[data-lab-topic]'); if (!b) return;
      if (b.dataset.labTopic) { const t = TOPICS.find(x => x[0] === b.dataset.labTopic); if (!t || t[2].includes(st.scene)) return; st.lastIn = st.lastIn || {}; const k = st.lastIn[t[0]] && t[2].includes(st.lastIn[t[0]]) ? st.lastIn[t[0]] : t[2][0]; setScene(k); return; }
      if (b.dataset.labX !== undefined) { xAct(b.dataset.labX, b); return; }
      if (b.dataset.labScroll) { const sEl = document.getElementById('labTriesStrip'); if (sEl) { const c = sEl.querySelector('.lab-try-card'); const w = c ? c.getBoundingClientRect().width + 10 : 280; sEl.scrollBy({ left: +b.dataset.labScroll * w, behavior: 'smooth' }); } return; }
      if (b.dataset.labIk) {
        const a = b.dataset.labIk, r = ROBOTS[st.robot];
        if (a === 'step') { stopRun(); ikStep(); }
        else if (a === 'run') ikRun();
        else if (a === 'restart') ikRestart();
        else if (a === 'random') { st.ikT[st.robot] = kin(r, r.joints.map(() => Math.random() * 300 - 150)).T; ikClear(); ikRefresh(); }
        else if (a === 'here') { st.ikT[st.robot] = kin(r, thetas()).T; ikClear(); ikRefresh(); }
        return;
      }
      if (b.dataset.labTry !== undefined) { applyTry(+b.dataset.labTry); return; }
      if (b.dataset.labView) { st.view = null; persist(); schedule(); return; }
      if (b.dataset.labScene) { setScene(b.dataset.labScene); return; }
      const r = ROBOTS[st.robot], k = b.dataset.labPose;
      if (st.scene === 'ik') ikClear();
      st.th[st.robot] = (k === 'zero' ? r.joints.map(() => 0) : r.poses[k]).slice();
      { const X = SX[st.scene]; if (X && X.onJoint) X.onJoint(); }
      const slEl = document.getElementById('labSliders'); if (slEl) slEl.innerHTML = slidersHtml(); persist(); schedule();
    });
    const ptrs = new Map(); let pinch = null, tap = null, hdrag = null;
    const curView = baseCam;
    const local = (e) => { const rc = canvas.getBoundingClientRect(); return [e.clientX - rc.left, e.clientY - rc.top]; };
    const planeAt = (sx, sy) => { const W = canvas.width / dpr, H = canvas.height / dpr, cam = curView(); let x = (cam.c || [0, 0, 0])[0], z = (cam.c || [0, 0, 0])[2];
      for (let k = 0; k < 20; k++) { const f0 = project([x, 0, z], cam, W, H), fx = project([x + 1e-4, 0, z], cam, W, H), fz = project([x, 0, z + 1e-4], cam, W, H);
        const a = (fx[0] - f0[0]) / 1e-4, b = (fz[0] - f0[0]) / 1e-4, c = (fx[1] - f0[1]) / 1e-4, d = (fz[1] - f0[1]) / 1e-4, det = a * d - b * c;
        if (Math.abs(det) < 1e-9) break; const ex = sx - f0[0], ey = sy - f0[1]; x += (d * ex - b * ey) / det; z += (-c * ex + a * ey) / det; }
      return [x, z]; };
    const pickHandle = (e) => { const X = SX[st.scene]; if (!X || !X.handles) return null; const [sx, sy] = local(e), W = canvas.width / dpr, H = canvas.height / dpr, cam = curView();
      let best = null, bd = 16; X.handles().forEach(h => { const q = project(h.p, cam, W, H), d = Math.hypot(q[0] - sx, q[1] - sy); if (d < bd) { bd = d; best = h.id; } }); return best; };
    const panBy = (v, dx, dy) => { const W = canvas.width / dpr, H = canvas.height / dpr, s = v.scale * Math.min(W, H) * 0.42, cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
      const right = [cy, -sy, 0], up = [sp * sy, sp * cy, cp], c = v.c || [0, 0, 0]; return Object.assign({}, v, { c: add(c, add(mul(right, -dx / s), mul(up, dy / s))) }); };
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('pointerdown', (e) => {
      ptrs.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v: curView() }; dragging = null; hdrag = null; }
      else if (ptrs.size === 1) { hdrag = pickHandle(e); dragging = hdrag ? null : { x: e.clientX, y: e.clientY, v: curView(), pan: e.button === 2 || e.button === 1 || e.shiftKey }; }
      tap = ptrs.size === 1 ? { x: e.clientX, y: e.clientY } : null;
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const v1 = Object.assign({}, pinch.v, { scale: Math.max(0.2, Math.min(6, pinch.v.scale * d / Math.max(10, pinch.d))) }); st.view = panBy(v1, m[0] - pinch.m[0], m[1] - pinch.m[1]); schedule(); return; }
      if (hdrag) { const [sx, sy] = local(e), [x, z] = planeAt(sx, sy); SX[st.scene].moveHandle(hdrag, x, z); if (SX[st.scene].changed) SX[st.scene].changed('handle'); schedule(); return; }
      if (!dragging) return; const v = dragging.v;
      if (dragging.pan) { st.view = panBy(v, e.clientX - dragging.x, e.clientY - dragging.y); schedule(); return; }
      st.view = Object.assign({}, v, { yaw: v.yaw + (e.clientX - dragging.x) * 0.01, pitch: Math.max(-1.45, Math.min(1.45, v.pitch + (e.clientY - dragging.y) * 0.01)) }); schedule();
    });
    const end = (e) => {
      if (hdrag) { hdrag = null; tap = null; persist(); refreshPanel(); }
      if (tap && e.type === 'pointerup' && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 5 && SX[st.scene] && SX[st.scene].tap) { const [sx, sy] = local(e), [x, z] = planeAt(sx, sy); SX[st.scene].tap(x, z); persist(); refreshPanel(); schedule(); }
      if (tap && e.type === 'pointerup' && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 5 && st.scene === 'ik' && ROBOTS[st.robot].planar) {
        const rc = canvas.getBoundingClientRect(), sx = e.clientX - rc.left, sy = e.clientY - rc.top, W = canvas.width / dpr, H = canvas.height / dpr, cam = curView();
        let x = (cam.c || [0, 0, 0])[0], z = (cam.c || [0, 0, 0])[2];
        for (let k = 0; k < 20; k++) { // solve project([x,0,z]) = (sx, sy) with Newton's method
          const f0 = project([x, 0, z], cam, W, H), fx = project([x + 1e-4, 0, z], cam, W, H), fz = project([x, 0, z + 1e-4], cam, W, H);
          const a = (fx[0] - f0[0]) / 1e-4, b = (fz[0] - f0[0]) / 1e-4, c = (fx[1] - f0[1]) / 1e-4, d = (fz[1] - f0[1]) / 1e-4, det = a * d - b * c;
          if (Math.abs(det) < 1e-9) break; const ex = sx - f0[0], ey = sy - f0[1]; x += (d * ex - b * ey) / det; z += (-c * ex + a * ey) / det;
        }
        const T = ikTarget().map(r => r.slice()); T[0][3] = Math.round(x * 1000) / 1000; T[1][3] = 0; T[2][3] = Math.round(z * 1000) / 1000; st.ikT[st.robot] = T; ikClear(); ikRefresh();
      }
      tap = null;
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (ptrs.size === 0 && dragging !== undefined) { dragging = null; persist(); } };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); const v = baseCam(); v.scale = Math.max(0.2, Math.min(6, v.scale * Math.exp(-e.deltaY * 0.0015))); st.view = v; persist(); schedule(); }, { passive: false });
    canvas.addEventListener('dblclick', () => { st.view = null; persist(); schedule(); });
    if (!window.__labResize) { window.__labResize = true; window.addEventListener('resize', () => resize()); }
    if (!window.__labTheme) { window.__labTheme = true; new MutationObserver(() => schedule()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }
    schedule();
  }
  window.LAB = { html, mount, kin, ROBOTS, _ik: ik, _ikStep: () => ikStep(), _logSE3: logSE3, _applyTry: (i) => applyTry(i), _state: () => st, _SX: SX, _solveAll: (k, th) => solveAll(ROBOTS[k], th).list.length, _dbg: { nrIter, poseErr, kinLite, logSE3, transInv }, _xAct: (a) => xAct(a), _XS: () => XS(), _set: (s) => { st = Object.assign(defaults(), s); } };
  try { if (typeof currentRoute !== 'undefined' && currentRoute === 'lab') render(); } catch (e) {}
})();

