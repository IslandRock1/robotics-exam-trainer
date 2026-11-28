
/* ---------------- 3D Lab: robot viewer and demos ---------------- */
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
  const defaults = () => ({ robot: 'kr6', scene: 'free', th: {}, show: { axes: true, frames: true, manip: false, force: false, cross: false, torque: false }, crossJoint: 0, weight: 20, view: null });
  function load() { try { const s = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); if (s && ROBOTS[s.robot]) return Object.assign(defaults(), s, { show: Object.assign(defaults().show, s.show || {}) }); } catch (e) {} return defaults(); }
  function persist() { try { localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch (e) {} }
  const thetas = () => { const r = ROBOTS[st.robot]; const t = st.th[st.robot]; return (t && t.length === r.joints.length) ? t : (r.poses.example || r.joints.map(() => 0)).slice(); };

  const SCENES = {
    free: { title: 'Free play', robot: null, text: 'Pick a robot, move the joints and switch the overlays on and off. Drag the picture to rotate it, scroll (or pinch) to zoom, double-click to reset the view.' },
    screw: { title: 'Screw axes and PoE', robot: 'kr6', pose: 'example', show: { axes: true, frames: true }, text: 'Each coloured line is a joint’s <strong>screw axis</strong> where it is right now. Move joint 2 and watch: the axes of joints 3–6 move with it, but joint 1’s axis never moves. That is the space Jacobian in one picture: column \\(i\\) is axis \\(i\\) moved only by the joints before it, so \\(J_{s1} = \\mathcal{S}_1\\) is constant.' },
    cross: { title: 'ω × r: velocity of a point', robot: 'kr6', pose: 'example', show: { axes: true, frames: false, cross: true }, crossJoint: 0, text: 'Spin only the chosen joint at 1 rad/s. The tool point moves on a circle around that joint’s axis. Its velocity is <strong>\\(\\omega \\times r\\)</strong>: \\(\\omega\\) along the axis (right-hand rule), \\(r\\) the arrow <em>from the axis to the point</em>. The velocity is perpendicular to both, and longer when the point is further from the axis. The dashed arrow at the {s} origin is \\(v_i = -\\omega_i \\times q_i\\): the same rule applied to the point at the origin (the arrow from \\(q_i\\) to the origin is \\(-q_i\\)).' },
    singular: { title: 'Singularity and ellipsoids', robot: 'planar2r', pose: 'example', show: { axes: false, frames: false, manip: true, force: true }, text: 'The <strong>blue</strong> ellipse shows how easily the tool can move in each direction (manipulability), the <strong>orange</strong> one how easily it resists force. Drag joint 2 towards 0° (arm stretched): the blue one goes flat, because the tip cannot move outwards, and the orange one gets very long in that same direction, because the structure carries those forces. They have the same axes with reciprocal lengths. Rank drops at exactly 0°.' },
    statics: { title: 'Statics: τ = Jᵀ F', robot: 'planar2r', pose: 'example', show: { axes: false, frames: false, torque: true }, text: 'A weight hangs from the tool. The bars show the joint torques needed to hold it, \\(\\tau = J^{T}F\\). It is torque = force × lever arm: the dashed lines show each joint’s horizontal lever arm. Stretch the arm out horizontally and the torques are biggest; point it straight up (joint 1 at 90°, joint 2 at 0°) and they drop to zero, because the links carry the load. That force is in the null space of \\(J^{T}\\).' },
  };

  const TRIES = {
    screw: [
      { do: 'Set θ1 to 90°', set: { robot: 'kr6', th: [90, -30, 40, 30, 50, 0] }, see: 'the whole arm swings round, and axes S2–S6 swing with it. S1 stays exactly where it was: nothing comes before joint 1, so its column never changes.' },
      { do: 'Set θ2 to −60° (lift the upper arm)', set: { robot: 'kr6', th: [20, -60, 40, 30, 50, 0] }, see: 'S3–S6 move up with the arm. S1 and S2 stay put: a joint only moves the axes that come after it.' },
      { do: 'Set θ5 to 0°', set: { robot: 'kr6', th: [20, -30, 40, 30, 0, 0] }, see: 'S4 and S6 fall onto the same line. Two joints now spin the tool about the same axis, so one direction is lost: the rank drops to 5 (wrist singularity).' },
      { do: 'Press Zero pose', set: { robot: 'kr6', th: [0, 0, 0, 0, 0, 0] }, see: 'the robot is at M. S4 and S6 are lined up here too, so the KR6’s zero pose is already a wrist singularity (rank 5).' },
    ],
    cross: [
      { do: 'Stretch the arm out: θ2 = 0°, θ3 = 0°', set: { robot: 'kr6', th: [20, 0, 0, 0, 30, 0], show: { cross: true, axes: true }, crossJoint: 0 }, see: '|r| grows to about 0.97 m, so the velocity arrow gets longer. Same spin, bigger circle, faster point.' },
      { do: 'Fold the arm in: θ3 = 120°', set: { robot: 'kr6', th: [20, -30, 120, 30, 50, 0], show: { cross: true, axes: true }, crossJoint: 0 }, see: '|r| shrinks to about 0.40 m and the arrow gets shorter. Speed = spin × distance from the axis.' },
      { do: 'Switch to joint 2', set: { robot: 'kr6', th: [20, -30, 40, 30, 50, 0], show: { cross: true, axes: true }, crossJoint: 1 }, see: 'joint 2’s axis is horizontal, so the circle stands upright and the velocity points up or down. The dashed arrow at the origin is \\(-\\omega_2 \\times q_2\\): how the point at the base would move if it were glued to link 2.' },
      { do: 'Joint 4 with θ5 = 0°', set: { robot: 'kr6', th: [20, -30, 40, 30, 0, 0], show: { cross: true, axes: true }, crossJoint: 3 }, see: 'the tool point sits on joint 4’s axis, so r = 0 and v = 0. It just spins in place, which is exactly why this pose is singular.' },
    ],
    singular: [
      { do: 'Set θ2 to 90° (elbow at a right angle)', set: { robot: 'planar2r', th: [0, 90] }, see: 'the blue ellipse is at its roundest: the tip moves easily in both directions.' },
      { do: 'Set θ2 to 20°', set: { robot: 'planar2r', th: [0, 20] }, see: 'the blue ellipse gets thin along the arm (the tip can hardly move outwards) and the orange one gets long in the same direction. The condition number shoots up.' },
      { do: 'Set θ2 to 0° (stretched)', set: { robot: 'planar2r', th: [0, 0] }, see: 'the blue ellipse is a flat line and the rank drops to 1. The tip cannot move along the arm at all.' },
      { do: 'Set θ2 to 180° (folded back)', set: { robot: 'planar2r', th: [0, 180] }, see: 'also singular: the links lie on one line again, just doubled back.' },
      { do: 'Now change only θ1', set: { robot: 'planar2r', th: [60, 20] }, see: 'the ellipses just turn with the arm; their shape does not change. For a 2R arm, singularity depends only on θ2.' },
    ],
    statics: [
      { do: 'Stretch the arm out horizontally: θ1 = 0°, θ2 = 0°', set: { robot: 'planar2r', th: [0, 0] }, see: 'the biggest torques: τ1 = 20 N × 1.05 m = 21 N·m, τ2 = 20 N × 0.45 m = 9 N·m. Longest lever arms.' },
      { do: 'Point it straight up: θ1 = 90°, θ2 = 0°', set: { robot: 'planar2r', th: [90, 0] }, see: 'both torques are 0. The weight pulls straight down the links, so the structure carries it.' },
      { do: 'Tilt it to θ1 = 45°, θ2 = 0°', set: { robot: 'planar2r', th: [45, 0] }, see: 'τ1 drops to about 14.8 N·m: the horizontal lever arm shrinks with cos 45°.' },
      { do: 'Upper arm out, forearm up: θ1 = 0°, θ2 = 90°', set: { robot: 'planar2r', th: [0, 90] }, see: 'τ2 = 0 (the forearm is vertical, so joint 2 has no lever arm) but τ1 = 12 N·m (the weight is 0.6 m out from joint 1).' },
      { do: 'Double the weight to 40 N', set: { robot: 'planar2r', th: [0, 0], weight: 40 }, see: 'every torque doubles. \\(\\tau = J^{T}F\\) is linear in the force.' },
    ],
    kr6: [
      { do: 'Press Wrist singularity (θ5 = 0°)', set: { th: [20, -30, 40, 30, 0, 0] }, see: 'S4 and S6 line up and the rank drops to 5.' },
      { do: 'Press Singular pose (θ3 = 4.76°)', set: { th: [20, -30, 4.7636, 0, 30, 0] }, see: 'the forearm is exactly in line with the upper arm (elbow singularity): the wrist cannot move further out.' },
    ],
    ur3e: [
      { do: 'Set θ3 to 0° (elbow straight)', set: { th: [0, -60, 0, -110, -90, 0] }, see: 'the two long links are in line and the rank drops to 5 (elbow singularity).' },
      { do: 'Set θ5 to 0°', set: { th: [0, -60, 80, -110, 0, 0] }, see: 'S4 and S6 become parallel, so two joints spin the tool the same way: rank 5 (wrist singularity).' },
    ],
    lbr: [
      { do: 'Press Zero pose', set: { th: [0, 0, 0, 0, 0, 0, 0] }, see: 'the arm points straight up. Joints 1, 3, 5 and 7 all spin about the same vertical line, so the rank drops to 3.' },
      { do: 'Press Example pose', set: { th: [20, 40, 0, -60, 0, 50, 0] }, see: 'rank 6 with 7 joints: one joint is spare. That spare joint is what lets the LBR move its elbow while the tool stays still (redundancy).' },
    ],
    planar2r: [
      { do: 'Open the Singularity scene', scene: 'singular', see: 'guided steps for the 2R arm’s ellipses and singularity.' },
      { do: 'Open the Statics scene', scene: 'statics', see: 'guided steps for joint torques with a weight at the tool.' },
    ],
    planar3r: [
      { do: 'Set θ3 to 0° (links 2 and 3 in line)', set: { th: [20, 40, 0] }, see: 'still rank 3: links 1 and 2 can move joint 3 in any direction, and joint 3 sets the tool angle.' },
      { do: 'Set θ2 to 0° (links 1 and 2 in line)', set: { th: [35, 0, 40] }, see: 'rank 2: singular, whatever θ3 is (\\(\\det J = L_1 L_2 \\sin\\theta_2\\)).' },
    ],
  };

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
    const robot = ROBOTS[st.robot], th = thetas(), K = kin(robot, th);
    const W = canvas.width / dpr, H = canvas.height / dpr;
    const cam = Object.assign({}, robot.view, st.view || {});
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
    const label = (p, s, color) => { const A = P(p); prims.push({ z: -1e9, f: () => { ctx.save(); ctx.font = '600 12px system-ui, sans-serif'; ctx.fillStyle = color; ctx.fillText(s, A[0] + 6, A[1] - 6); ctx.restore(); } }); };
    const ring = (c, u, v, color, width, dash) => { let prev = null; for (let i = 0; i <= 64; i++) { const t = i / 64 * 2 * Math.PI; const pt = add(c, add(mul(u, Math.cos(t)), mul(v, Math.sin(t)))); if (prev) seg(prev, pt, color, width, dash); prev = pt; } };
    // ground grid
    const gs = robot.planar ? 0 : 1, gz = robot.planar ? -0.18 : 0;
    if (gs) for (let i = -4; i <= 4; i++) { seg([i * 0.25, -1, gz], [i * 0.25, 1, gz], border, 1, null, 0.6); seg([-1, i * 0.25, gz], [1, i * 0.25, gz], border, 1, null, 0.6); }
    else seg([-1.3, 0, gz], [1.3, 0, gz], border, 2);
    const frame = (T, s, name) => { const o = col(T, 3); arrow(o, add(o, mul(col(T, 0), s)), '#e53e3e', 2); arrow(o, add(o, mul(col(T, 1), s)), '#38a169', 2); arrow(o, add(o, mul(col(T, 2), s)), '#3182ce', 2); label(o, name, muted); };
    const S = robot.planar ? 0.15 : 0.12;
    if (st.show.frames) { frame(I4(), S, '{s}'); frame(K.T, S * 0.8, '{b}'); }
    // links
    const fade = (a, b) => { const z = (P(a)[2] + P(b)[2]) / 2; return Math.max(0.4, Math.min(1, 0.85 - 0.9 * z)); };
    if (!robot.planar) for (let i = 0; i + 1 < K.skel.length; i++) { const a = K.skel[i], b = K.skel[i + 1]; const A = P([a[0], a[1], 0]), B = P([b[0], b[1], 0]); prims.push({ z: 1e8, f: () => { ctx.save(); ctx.globalAlpha = document.documentElement.getAttribute('data-theme') === 'light' ? 0.2 : 0.16; ctx.strokeStyle = document.documentElement.getAttribute('data-theme') === 'light' ? '#000' : muted; ctx.lineWidth = 8 * (A[3] + B[3]) / 2; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); ctx.restore(); } }); }
    for (let i = 0; i + 1 < K.skel.length; i++) { const a = K.skel[i], b = K.skel[i + 1]; seg(a, b, css('--link', '#7b8aa3'), (robot.planar ? 14 : 11) * (P(a)[3] + P(b)[3]) / 2, null, robot.planar ? 1 : fade(a, b)); }
    // joints
    K.axes.forEach((a, i) => { dot3(K.jp[i], 6, JC[i % JC.length], text); });
    dot3(K.p, 5, text);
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
      arrow(foot, K.p, '#805ad5', 3, 'r');
      if (norm(r) > 1e-4) { ring(foot, r, mul(unit(cross(a.w, r)), norm(r)), c, 1.2, [3, 4]); arrow(K.p, add(K.p, mul(vel, 0.35)), '#dd6b20', 3.5, 'v = ω × r'); }
      if (norm(a.v) > 1e-4) arrow([0, 0, 0], mul(a.v, 0.6), '#dd6b20', 2.5, 'v_i = −ω × q', [5, 4]);
    }
    // statics demo
    if (st.show.torque) {
      const f = [0, 0, st.weight]; // force the robot must apply to hold the weight
      arrow(K.p, add(K.p, [0, 0, -0.25]), '#e53e3e', 3, st.weight + ' N');
      K.axes.forEach((a, i) => { if (Math.abs(a.w[2]) > 0.99) return; const pt = K.jp[i]; const fp = [K.p[0], K.p[1], pt[2]]; if (robot.planar) seg(pt, [K.p[0], pt[1], pt[2]], JC[i % JC.length], 1.5, [4, 4]); else seg(pt, fp, JC[i % JC.length], 1.5, [4, 4]); });
      K.tau = K.Jp.map(c => dot(c, f));
    }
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
    if (st.show.cross) { const j = Math.min(st.crossJoint, n - 1), a = K.axes[j]; const foot = add(a.q, mul(a.w, dot(sub(K.p, a.q), a.w))); const r = norm(sub(K.p, foot)); h += `<div class="lab-ro-row"><span>|r| (distance to axis ${j + 1})</span><strong>${fmt(r, 3)} m → |v| = ${fmt(r, 3)} m/s</strong></div>`; }
    if (st.show.torque && K.tau) { const mx = Math.max(1e-9, ...K.tau.map(Math.abs)); h += `<div class="lab-ro-sub">Joint torques to hold ${st.weight} N</div>` + K.tau.map((t, i) => `<div class="lab-bar"><span>τ${i + 1}</span><div class="lab-bar-track"><div class="lab-bar-fill" style="width:${Math.abs(t) / Math.max(mx, st.weight * 1.2) * 100}%;background:${JC[i % JC.length]}"></div></div><strong>${fmt(t, 1)} N·m</strong></div>`).join(''); }
    el.innerHTML = h;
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
    const r = ROBOTS[st.robot], th = thetas();
    return r.joints.map((_, i) => `<label class="lab-slider"><span style="color:${JC[i % JC.length]}">θ${i + 1}</span><input type="range" min="-180" max="180" step="1" value="${th[i]}" data-lab-joint="${i}"><output id="labOut${i}">${Math.round(th[i] * 10) / 10}°</output></label>`).join('');
  }
  function poseButtons() {
    const r = ROBOTS[st.robot], names = { example: 'Example pose', singular: 'Singular pose', wrist: 'Wrist singularity', folded: 'Folded', elbow: 'Elbow swivel' };
    return `<button class="btn btn-sm" data-lab-pose="zero">Zero pose</button>` + Object.keys(r.poses).map(k => `<button class="btn btn-sm" data-lab-pose="${k}">${names[k] || k}</button>`).join('');
  }
  function html() {
    st = st || load();
    const r = ROBOTS[st.robot], sc = SCENES[st.scene] || SCENES.free;
    return `<div class="lab">
      <section class="panel">
        <h2>3D Lab</h2>
        <div class="chips">${Object.entries(SCENES).map(([k, s]) => `<button class="chip ${st.scene === k ? 'active' : ''}" data-lab-scene="${k}">${s.title}</button>`).join('')}</div>
        <div class="lab-explain" id="labExplain">${sc.text}</div>
      </section>
      <div class="lab-grid">
        <section class="panel lab-canvas-panel"><canvas id="labCanvas" aria-label="3D robot view"></canvas><div class="lab-readout" id="labReadout"></div><div class="hint">${esc(r.src)} · drag to rotate · scroll to zoom · double-click to reset</div></section>
        <section class="panel lab-controls">
          ${triesHtml()}
          <div class="field"><label for="labRobot">Robot</label><select id="labRobot">${Object.entries(ROBOTS).map(([k, x]) => `<option value="${k}" ${k === st.robot ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
          <div class="lab-poses">${poseButtons()}<button class="btn btn-sm btn-ghost" data-lab-view="reset">Reset view</button></div>
          <div class="lab-sliders" id="labSliders">${slidersHtml()}</div>
          <div class="lab-toggles">
            ${[['axes', 'Screw axes'], ['frames', 'Frames {s} and {b}'], ['manip', 'Manipulability ellipsoid'], ['force', 'Force ellipsoid'], ['cross', 'ω × r for joint'], ['torque', 'Weight at the tool']].map(([k, l]) => `<label class="lab-toggle"><input type="checkbox" data-lab-show="${k}" ${st.show[k] ? 'checked' : ''}> ${l}${k === 'cross' ? ` <select id="labCrossJoint">${r.joints.map((_, i) => `<option value="${i}" ${i === st.crossJoint ? 'selected' : ''}>${i + 1}</option>`).join('')}</select>` : ''}${k === 'torque' ? ` <input type="number" id="labWeight" min="0" max="500" step="5" value="${st.weight}" style="width:4.5em"> N` : ''}</label>`).join('')}
          </div>
        </section>
      </div>
    </div>`;
  }
  function triesList() { return TRIES[st.scene] || (st.scene === 'free' ? TRIES[st.robot] : null) || []; }
  function triesHtml() {
    const list = triesList(); if (!list.length) return '';
    return `<div class="lab-tries"><div class="lab-tries-head">Try this${st.scene === 'free' ? ' with the ' + esc(ROBOTS[st.robot].name) : ''}</div><ol>${list.map((t, i) => `<li><button class="btn btn-sm" data-lab-try="${i}">Do it</button><div><strong>${t.do}</strong> <span class="lab-see">→ You should see: ${t.see}</span></div></li>`).join('')}</ol></div>`;
  }
  function applyTry(i) {
    const t = triesList()[i]; if (!t) return;
    if (t.scene) { setScene(t.scene); return; }
    const s = t.set || {}; const robotChanged = s.robot && s.robot !== st.robot;
    if (s.robot) st.robot = s.robot;
    if (s.th) st.th[st.robot] = s.th.slice();
    if (s.show) Object.assign(st.show, s.show);
    if (s.crossJoint !== undefined) st.crossJoint = s.crossJoint;
    if (s.weight !== undefined) st.weight = s.weight;
    persist();
    if (robotChanged) { render(); return; }
    const sl = document.getElementById('labSliders'); if (sl) sl.innerHTML = slidersHtml();
    document.querySelectorAll('[data-lab-show]').forEach(c => { c.checked = !!st.show[c.dataset.labShow]; });
    const cj = document.getElementById('labCrossJoint'); if (cj) cj.value = String(st.crossJoint);
    const w = document.getElementById('labWeight'); if (w) w.value = st.weight;
    document.querySelectorAll('.lab-tries li').forEach((li, k) => li.classList.toggle('done', k === i));
    schedule();
  }
  function setScene(k) {
    const sc = SCENES[k]; if (!sc) return; st.scene = k;
    if (sc.robot) st.robot = sc.robot;
    if (sc.show) st.show = Object.assign({ axes: false, frames: false, manip: false, force: false, cross: false, torque: false }, sc.show);
    if (sc.crossJoint !== undefined) st.crossJoint = sc.crossJoint;
    if (sc.pose) { const r = ROBOTS[st.robot]; st.th[st.robot] = (r.poses[sc.pose] || r.joints.map(() => 0)).slice(); }
    st.view = null; persist(); render();
  }
  function mount(root) {
    st = st || load();
    canvas = root.querySelector('#labCanvas'); if (!canvas) return; ctx = canvas.getContext('2d');
    resize();
    const wrap = root.querySelector('.lab');
    wrap.addEventListener('input', (e) => {
      const t = e.target;
      if (t.dataset.labJoint !== undefined) { const th = thetas().slice(); th[+t.dataset.labJoint] = +t.value; st.th[st.robot] = th; const o = document.getElementById('labOut' + t.dataset.labJoint); if (o) o.textContent = t.value + '°'; persist(); schedule(); }
      else if (t.id === 'labWeight') { st.weight = Math.max(0, +t.value || 0); persist(); schedule(); }
    });
    wrap.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'labRobot') { st.robot = t.value; st.crossJoint = Math.min(st.crossJoint, ROBOTS[st.robot].joints.length - 1); st.view = null; persist(); render(); }
      else if (t.dataset.labShow) { st.show[t.dataset.labShow] = t.checked; persist(); schedule(); }
      else if (t.id === 'labCrossJoint') { st.crossJoint = +t.value; persist(); schedule(); }
    });
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lab-scene],[data-lab-pose],[data-lab-view],[data-lab-try]'); if (!b) return;
      if (b.dataset.labTry !== undefined) { applyTry(+b.dataset.labTry); return; }
      if (b.dataset.labView) { st.view = null; persist(); schedule(); return; }
      if (b.dataset.labScene) { setScene(b.dataset.labScene); return; }
      const r = ROBOTS[st.robot], k = b.dataset.labPose;
      st.th[st.robot] = (k === 'zero' ? r.joints.map(() => 0) : r.poses[k]).slice();
      document.getElementById('labSliders').innerHTML = slidersHtml(); persist(); schedule();
    });
    const ptrs = new Map(); let pinch = null;
    const curView = () => Object.assign({}, ROBOTS[st.robot].view, st.view || {});
    canvas.addEventListener('pointerdown', (e) => {
      ptrs.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), v: curView() }; dragging = null; }
      else if (ptrs.size === 1) dragging = { x: e.clientX, y: e.clientY, v: curView() };
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); st.view = Object.assign({}, pinch.v, { scale: Math.max(0.2, Math.min(6, pinch.v.scale * d / Math.max(10, pinch.d))) }); schedule(); return; }
      if (!dragging) return; const v = dragging.v;
      st.view = Object.assign({}, v, { yaw: v.yaw + (e.clientX - dragging.x) * 0.01, pitch: Math.max(-1.45, Math.min(1.45, v.pitch + (e.clientY - dragging.y) * 0.01)) }); schedule();
    });
    const end = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (ptrs.size === 0 && dragging !== undefined) { dragging = null; persist(); } };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); const v = Object.assign({}, ROBOTS[st.robot].view, st.view || {}); v.scale = Math.max(0.2, Math.min(6, v.scale * Math.exp(-e.deltaY * 0.0015))); st.view = v; persist(); schedule(); }, { passive: false });
    canvas.addEventListener('dblclick', () => { st.view = null; persist(); schedule(); });
    if (!window.__labResize) { window.__labResize = true; window.addEventListener('resize', () => resize()); }
    if (!window.__labTheme) { window.__labTheme = true; new MutationObserver(() => schedule()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }
    schedule();
  }
  window.LAB = { html, mount, kin, ROBOTS, _state: () => st, _set: (s) => { st = Object.assign(defaults(), s); } };
  try { if (typeof currentRoute !== 'undefined' && currentRoute === 'lab') render(); } catch (e) {}
})();

