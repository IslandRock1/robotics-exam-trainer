/* Randomized calculation variants for the numeric quiz questions in L1–L4.
   Each entry provides exactly five alternatives. The base QUIZ objects are untouched. */

window.NUMERIC_VARIANTS = window.NUMERIC_VARIANTS || {};

Object.assign(window.NUMERIC_VARIANTS, {
  /* ---------------- L1 ---------------- */
  'Q-L1-11': [
    {
      question: 'A planar five-bar linkage has 5 links including ground and 5 revolute joints. Compute its DOF.',
      numeric: { value: 2, tolerance: 0.01 },
      explanation: 'dof = 3(5 − 1 − 5) + 5 = 3(−1) + 5 = 2.',
    },
    {
      question: 'A planar six-bar linkage has 6 links including ground and 6 revolute joints. Compute its DOF.',
      numeric: { value: 3, tolerance: 0.01 },
      explanation: 'dof = 3(6 − 1 − 6) + 6 = 3(−1) + 6 = 3.',
    },
    {
      question: 'A planar seven-bar linkage has 7 links including ground and 7 revolute joints. Compute its DOF.',
      numeric: { value: 4, tolerance: 0.01 },
      explanation: 'dof = 3(7 − 1 − 7) + 7 = 3(−1) + 7 = 4.',
    },
    {
      question: 'A planar eight-bar linkage has 8 links including ground and 8 revolute joints. Compute its DOF.',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: 'dof = 3(8 − 1 − 8) + 8 = 3(−1) + 8 = 5.',
    },
    {
      question: 'A planar closed-chain mechanism has N = 6 links including ground and J = 7 one-DOF joints. Compute its DOF.',
      numeric: { value: 1, tolerance: 0.01 },
      explanation: 'dof = 3(6 − 1 − 7) + 7 = 3(−2) + 7 = 1.',
    },
  ],

  'Q-L1-12': [
    {
      question: 'A planar four-bar linkage has N = 4 links including ground and J = 4 revolute joints. Compute its DOF.',
      numeric: { value: 1, tolerance: 0.01 },
      explanation: 'dof = 3(4 − 1 − 4) + 4 = 3(−1) + 4 = 1.',
    },
    {
      question: 'A planar six-bar linkage has N = 6 links including ground and J = 6 revolute joints. Compute its DOF.',
      numeric: { value: 3, tolerance: 0.01 },
      explanation: 'dof = 3(6 − 1 − 6) + 6 = 3(−1) + 6 = 3.',
    },
    {
      question: 'A planar seven-bar linkage has N = 7 links including ground and J = 7 revolute joints. Compute its DOF.',
      numeric: { value: 4, tolerance: 0.01 },
      explanation: 'dof = 3(7 − 1 − 7) + 7 = 3(−1) + 7 = 4.',
    },
    {
      question: 'A planar eight-bar linkage has N = 8 links including ground and J = 8 revolute joints. Compute its DOF.',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: 'dof = 3(8 − 1 − 8) + 8 = 3(−1) + 8 = 5.',
    },
    {
      question: 'A planar nine-bar linkage has N = 9 links including ground and J = 9 revolute joints. Compute its DOF.',
      numeric: { value: 6, tolerance: 0.01 },
      explanation: 'dof = 3(9 − 1 − 9) + 9 = 3(−1) + 9 = 6.',
    },
  ],

  'Q-L1-16': [
    {
      question: 'A planar mechanism has N = 6 links including ground, J = 7 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 1, tolerance: 0.01 },
      explanation: 'dof = 3(6 − 1 − 7) + 7 = 3(−2) + 7 = 1.',
    },
    {
      question: 'A planar mechanism has N = 8 links including ground, J = 9 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 3, tolerance: 0.01 },
      explanation: 'dof = 3(8 − 1 − 9) + 9 = 3(−2) + 9 = 3.',
    },
    {
      question: 'A planar mechanism has N = 9 links including ground, J = 10 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 4, tolerance: 0.01 },
      explanation: 'dof = 3(9 − 1 − 10) + 10 = 3(−2) + 10 = 4.',
    },
    {
      question: 'A planar mechanism has N = 10 links including ground, J = 11 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: 'dof = 3(10 − 1 − 11) + 11 = 3(−2) + 11 = 5.',
    },
    {
      question: 'A planar mechanism has N = 11 links including ground, J = 12 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 6, tolerance: 0.01 },
      explanation: 'dof = 3(11 − 1 − 12) + 12 = 3(−2) + 12 = 6.',
    },
  ],

  'Q-L1-17': [
    {
      question: 'A spatial mechanism has N = 8 links including ground, J = 8 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 2, tolerance: 0.01 },
      explanation: 'dof = 6(8 − 1 − 8) + 8 = 6(−1) + 8 = 2.',
    },
    {
      question: 'A spatial mechanism has N = 9 links including ground, J = 9 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 3, tolerance: 0.01 },
      explanation: 'dof = 6(9 − 1 − 9) + 9 = 6(−1) + 9 = 3.',
    },
    {
      question: 'A spatial mechanism has N = 10 links including ground, J = 10 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 4, tolerance: 0.01 },
      explanation: 'dof = 6(10 − 1 − 10) + 10 = 6(−1) + 10 = 4.',
    },
    {
      question: 'A spatial mechanism has N = 11 links including ground, J = 11 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: 'dof = 6(11 − 1 − 11) + 11 = 6(−1) + 11 = 5.',
    },
    {
      question: 'A spatial mechanism has N = 12 links including ground, J = 12 joints, and every joint has 1 DOF. Compute its DOF.',
      numeric: { value: 6, tolerance: 0.01 },
      explanation: 'dof = 6(12 − 1 − 12) + 12 = 6(−1) + 12 = 6.',
    },
  ],

  /* ---------------- L2 ---------------- */
  'Q-L2-14': [
    {
      question: 'A rotation about ẑ by 30° is applied. What is the trace of the resulting rotation matrix?',
      numeric: { value: 2.732, tolerance: 0.01 },
      explanation: 'tr R = 1 + 2 cos(30°) = 1 + 2(√3/2) = 1 + √3 ≈ 2.732.',
    },
    {
      question: 'A rotation about ẑ by 45° is applied. What is the trace of the resulting rotation matrix?',
      numeric: { value: 2.414, tolerance: 0.01 },
      explanation: 'tr R = 1 + 2 cos(45°) = 1 + 2(√2/2) = 1 + √2 ≈ 2.414.',
    },
    {
      question: 'A rotation about ẑ by 60° is applied. What is the trace of the resulting rotation matrix?',
      numeric: { value: 2, tolerance: 0.01 },
      explanation: 'tr R = 1 + 2 cos(60°) = 1 + 2(0.5) = 2.',
    },
    {
      question: 'A rotation about ẑ by 120° is applied. What is the trace of the resulting rotation matrix?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'tr R = 1 + 2 cos(120°) = 1 + 2(−0.5) = 0.',
    },
    {
      question: 'A rotation about ẑ by 180° is applied. What is the trace of the resulting rotation matrix?',
      numeric: { value: -1, tolerance: 0.01 },
      explanation: 'tr R = 1 + 2 cos(180°) = 1 + 2(−1) = −1.',
    },
  ],

  'Q-L2-16': [
    {
      question: 'A rotation matrix has trace tr R = 1 + √2. What is its rotation angle θ ∈ [0, π] in degrees?',
      numeric: { value: 45, tolerance: 0.1, unit: '°' },
      explanation: 'tr R = 1 + 2 cos θ, so 1 + √2 = 1 + 2 cos θ gives cos θ = √2/2 and θ = 45°.',
    },
    {
      question: 'A rotation matrix has trace tr R = 2. What is its rotation angle θ ∈ [0, π] in degrees?',
      numeric: { value: 60, tolerance: 0.1, unit: '°' },
      explanation: 'tr R = 1 + 2 cos θ, so 2 = 1 + 2 cos θ gives cos θ = 1/2 and θ = 60°.',
    },
    {
      question: 'A rotation matrix has trace tr R = 1. What is its rotation angle θ ∈ [0, π] in degrees?',
      numeric: { value: 90, tolerance: 0.1, unit: '°' },
      explanation: 'tr R = 1 + 2 cos θ, so 1 = 1 + 2 cos θ gives cos θ = 0 and θ = 90°.',
    },
    {
      question: 'A rotation matrix has trace tr R = 1 − √3. What is its rotation angle θ ∈ [0, π] in degrees?',
      numeric: { value: 150, tolerance: 0.1, unit: '°' },
      explanation: 'tr R = 1 + 2 cos θ, so 1 − √3 = 1 + 2 cos θ gives cos θ = −√3/2 and θ = 150°.',
    },
    {
      question: 'A rotation matrix has trace tr R = −1. What is its rotation angle θ ∈ [0, π] in degrees?',
      numeric: { value: 180, tolerance: 0.1, unit: '°' },
      explanation: 'tr R = 1 + 2 cos θ, so −1 = 1 + 2 cos θ gives cos θ = −1 and θ = 180°.',
    },
  ],

  'Q-L2-17': [
    {
      question: 'For ω = (2, −1, 4), what is the entry in the second row and third column of the skew-symmetric matrix [ω]?',
      numeric: { value: -2, tolerance: 0.01 },
      explanation: '[ω] = [[0, −4, −1], [4, 0, −2], [1, 2, 0]]. The (2,3) entry is −ω₁ = −2.',
    },
    {
      question: 'For ω = (−3, 5, 1), what is the entry in the first row and third column of the skew-symmetric matrix [ω]?',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: '[ω] = [[0, −1, 5], [1, 0, 3], [−5, −3, 0]]. The (1,3) entry is ω₂ = 5.',
    },
    {
      question: 'For ω = (4, 0, −2), what is the entry in the third row and second column of the skew-symmetric matrix [ω]?',
      numeric: { value: 4, tolerance: 0.01 },
      explanation: '[ω] = [[0, 2, 0], [−2, 0, −4], [0, 4, 0]]. The (3,2) entry is ω₁ = 4.',
    },
    {
      question: 'For ω = (−5, 1, 2), what is the entry in the first row and second column of the skew-symmetric matrix [ω]?',
      numeric: { value: -2, tolerance: 0.01 },
      explanation: '[ω] = [[0, −2, 1], [2, 0, 5], [−1, −5, 0]]. The (1,2) entry is −ω₃ = −2.',
    },
    {
      question: 'For ω = (0, 3, −6), what is the entry in the second row and first column of the skew-symmetric matrix [ω]?',
      numeric: { value: -6, tolerance: 0.01 },
      explanation: '[ω] = [[0, 6, 3], [−6, 0, 0], [−3, 0, 0]]. The (2,1) entry is ω₃ = −6.',
    },
  ],

  'Q-L2-25': [
    {
      question: 'R = R_z(90°). What is the x-component of R(0, 1, 0)ᵀ?',
      numeric: { value: -1, tolerance: 0.01 },
      explanation: 'A 90° rotation about z maps ŷ to −x̂, so R(0, 1, 0)ᵀ = (−1, 0, 0)ᵀ. The x-component is −1.',
    },
    {
      question: 'R = R_x(180°). What is the z-component of R(0, 1, 0)ᵀ?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'A 180° rotation about x maps ŷ to −ŷ, so R(0, 1, 0)ᵀ = (0, −1, 0)ᵀ. The z-component is 0.',
    },
    {
      question: 'R = R_x(30°). What is the z-component of R(0, 1, 0)ᵀ?',
      numeric: { value: 0.5, tolerance: 0.01 },
      explanation: 'R_x(30°)(0, 1, 0)ᵀ = (0, cos 30°, sin 30°)ᵀ = (0, √3/2, 0.5)ᵀ. The z-component is 0.5.',
    },
    {
      question: 'R = R_x(60°). What is the z-component of R(0, 1, 0)ᵀ?',
      numeric: { value: 0.866, tolerance: 0.01 },
      explanation: 'R_x(60°)(0, 1, 0)ᵀ = (0, cos 60°, sin 60°)ᵀ = (0, 0.5, √3/2)ᵀ. The z-component is √3/2 ≈ 0.866.',
    },
    {
      question: 'R = R_x(45°). What is the z-component of R(0, 1, 0)ᵀ?',
      numeric: { value: 0.707, tolerance: 0.01 },
      explanation: 'R_x(45°)(0, 1, 0)ᵀ = (0, cos 45°, sin 45°)ᵀ = (0, √2/2, √2/2)ᵀ. The z-component is √2/2 ≈ 0.707.',
    },
  ],

  /* ---------------- L3 ---------------- */
  'Q-L3-15': [
    {
      question: 'A pure translation is p = (5, 12, 0). What is the distance θ along the screw axis?',
      numeric: { value: 13, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(5² + 12² + 0²) = √169 = 13. The screw axis direction is p/‖p‖.',
    },
    {
      question: 'A pure translation is p = (8, 15, 0). What is the distance θ along the screw axis?',
      numeric: { value: 17, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(8² + 15² + 0²) = √289 = 17. The screw axis direction is p/‖p‖.',
    },
    {
      question: 'A pure translation is p = (7, 24, 0). What is the distance θ along the screw axis?',
      numeric: { value: 25, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(7² + 24² + 0²) = √625 = 25. The screw axis direction is p/‖p‖.',
    },
    {
      question: 'A pure translation is p = (9, 12, 0). What is the distance θ along the screw axis?',
      numeric: { value: 15, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(9² + 12² + 0²) = √225 = 15. The screw axis direction is p/‖p‖.',
    },
    {
      question: 'A pure translation is p = (2, 3, 6). What is the distance θ along the screw axis?',
      numeric: { value: 7, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(2² + 3² + 6²) = √49 = 7. The screw axis direction is p/‖p‖.',
    },
  ],

  'Q-L3-16': [
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (3, 1, 0), and h = 0. What is the second component of v = −ŝ × q + hŝ?',
      numeric: { value: -3, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (3, 1, 0) = (−1, 3, 0), so −ŝ × q = (1, −3, 0). With h = 0, v = (1, −3, 0). The second component is −3.',
    },
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (0, 2, 0), and h = 0. What is the second component of v = −ŝ × q + hŝ?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (0, 2, 0) = (−2, 0, 0), so −ŝ × q = (2, 0, 0). With h = 0, v = (2, 0, 0). The second component is 0.',
    },
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (−2, 1, 0), and h = 0. What is the second component of v = −ŝ × q + hŝ?',
      numeric: { value: 2, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (−2, 1, 0) = (−1, −2, 0), so −ŝ × q = (1, 2, 0). With h = 0, v = (1, 2, 0). The second component is 2.',
    },
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (5, −1, 0), and h = 1. What is the second component of v = −ŝ × q + hŝ?',
      numeric: { value: -5, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (5, −1, 0) = (1, 5, 0), so −ŝ × q = (−1, −5, 0). Adding hŝ = (0, 0, 1) gives v = (−1, −5, 1). The second component is −5.',
    },
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (−4, 2, 0), and h = 0. What is the second component of v = −ŝ × q + hŝ?',
      numeric: { value: 4, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (−4, 2, 0) = (−2, −4, 0), so −ŝ × q = (2, 4, 0). With h = 0, v = (2, 4, 0). The second component is 4.',
    },
  ],

  'Q-L3-17': [
    {
      question: 'For T = (R = I, p = (2, −3, 4)), what is the first component of the translation part of T⁻¹?',
      numeric: { value: -2, tolerance: 0.01 },
      explanation: 'For R = I, T⁻¹ has translation −p = (−2, 3, −4). The first component is −2.',
    },
    {
      question: 'For T = (R = I, p = (−5, 1, 2)), what is the first component of the translation part of T⁻¹?',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: 'For R = I, T⁻¹ has translation −p = (5, −1, −2). The first component is 5.',
    },
    {
      question: 'For T = (R = I, p = (4, 0, −1)), what is the first component of the translation part of T⁻¹?',
      numeric: { value: -4, tolerance: 0.01 },
      explanation: 'For R = I, T⁻¹ has translation −p = (−4, 0, 1). The first component is −4.',
    },
    {
      question: 'For T = (R = I, p = (7, 2, 3)), what is the first component of the translation part of T⁻¹?',
      numeric: { value: -7, tolerance: 0.01 },
      explanation: 'For R = I, T⁻¹ has translation −p = (−7, −2, −3). The first component is −7.',
    },
    {
      question: 'For T = (R = I, p = (−6, 3, 1)), what is the first component of the translation part of T⁻¹?',
      numeric: { value: 6, tolerance: 0.01 },
      explanation: 'For R = I, T⁻¹ has translation −p = (6, −3, −1). The first component is 6.',
    },
  ],

  'Q-L3-18': [
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (1, 3, 0), and h = 0. What is the first component of v = −ŝ × q + hŝ?',
      numeric: { value: 3, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (1, 3, 0) = (−3, 1, 0), so −ŝ × q = (3, −1, 0). With h = 0, v = (3, −1, 0). The first component is 3.',
    },
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (−2, −4, 0), and h = 0. What is the first component of v = −ŝ × q + hŝ?',
      numeric: { value: -4, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (−2, −4, 0) = (4, −2, 0), so −ŝ × q = (−4, 2, 0). With h = 0, v = (−4, 2, 0). The first component is −4.',
    },
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (3, 5, 0), and h = 1. What is the first component of v = −ŝ × q + hŝ?',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (3, 5, 0) = (−5, 3, 0), so −ŝ × q = (5, −3, 0). Adding hŝ = (0, 0, 1) gives v = (5, −3, 1). The first component is 5.',
    },
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (0, 7, 0), and h = −2. What is the first component of v = −ŝ × q + hŝ?',
      numeric: { value: 7, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (0, 7, 0) = (−7, 0, 0), so −ŝ × q = (7, 0, 0). Adding hŝ = (0, 0, −2) gives v = (7, 0, −2). The first component is 7.',
    },
    {
      question: 'A screw axis has ŝ = (0, 0, 1), q = (2, 0, 0), and h = 0. What is the first component of v = −ŝ × q + hŝ?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'ŝ × q = (0, 0, 1) × (2, 0, 0) = (0, 2, 0), so −ŝ × q = (0, −2, 0). With h = 0, v = (0, −2, 0). The first component is 0.',
    },
  ],

  'Q-L3-19': [
    {
      question: 'A pure translation has p = (3, 4, 0). What is the distance θ along its screw axis?',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(3² + 4² + 0²) = √25 = 5. The screw direction is the unit vector p/‖p‖.',
    },
    {
      question: 'A pure translation has p = (12, 16, 0). What is the distance θ along its screw axis?',
      numeric: { value: 20, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(12² + 16² + 0²) = √400 = 20. The screw direction is the unit vector p/‖p‖.',
    },
    {
      question: 'A pure translation has p = (20, 21, 0). What is the distance θ along its screw axis?',
      numeric: { value: 29, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(20² + 21² + 0²) = √841 = 29. The screw direction is the unit vector p/‖p‖.',
    },
    {
      question: 'A pure translation has p = (1, 2, 2). What is the distance θ along its screw axis?',
      numeric: { value: 3, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(1² + 2² + 2²) = √9 = 3. The screw direction is the unit vector p/‖p‖.',
    },
    {
      question: 'A pure translation has p = (4, 3, 12). What is the distance θ along its screw axis?',
      numeric: { value: 13, tolerance: 0.01 },
      explanation: 'θ = ‖p‖ = √(4² + 3² + 12²) = √169 = 13. The screw direction is the unit vector p/‖p‖.',
    },
  ],

  /* ---------------- L4 ---------------- */
  'Q-L4-11': [
    {
      question: 'A 2R planar arm has link lengths 0.5 m and 0.3 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 0.8, tolerance: 0.01, unit: 'm' },
      explanation: 'x = L₁ + L₂ = 0.5 + 0.3 = 0.8 m. This is the translation part of M.',
    },
    {
      question: 'A 2R planar arm has link lengths 1.2 m and 0.7 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 1.9, tolerance: 0.01, unit: 'm' },
      explanation: 'x = L₁ + L₂ = 1.2 + 0.7 = 1.9 m. This is the translation part of M.',
    },
    {
      question: 'A 2R planar arm has link lengths 0.75 m and 0.25 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 1, tolerance: 0.01, unit: 'm' },
      explanation: 'x = L₁ + L₂ = 0.75 + 0.25 = 1.0 m. This is the translation part of M.',
    },
    {
      question: 'A 2R planar arm has link lengths 0.9 m and 0.4 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 1.3, tolerance: 0.01, unit: 'm' },
      explanation: 'x = L₁ + L₂ = 0.9 + 0.4 = 1.3 m. This is the translation part of M.',
    },
    {
      question: 'A 2R planar arm has link lengths 0.6 m and 0.35 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 0.95, tolerance: 0.01, unit: 'm' },
      explanation: 'x = L₁ + L₂ = 0.6 + 0.35 = 0.95 m. This is the translation part of M.',
    },
  ],

  'Q-L4-12': [
    {
      question: 'A tool offset is T_ft with position (0, 0, 0.15) m and identity rotation. The flange pose is at (0.4, 0, 0.25) m with identity rotation. What is the z-coordinate of the tool pose?',
      numeric: { value: 0.4, tolerance: 0.01, unit: 'm' },
      explanation: 'T_st = T_sf T_ft. With identity rotations, positions add: z = 0.25 + 0.15 = 0.40 m.',
    },
    {
      question: 'A tool offset is T_ft with position (0, 0, 0.30) m and identity rotation. The flange pose is at (0.2, 0, 0.60) m with identity rotation. What is the z-coordinate of the tool pose?',
      numeric: { value: 0.9, tolerance: 0.01, unit: 'm' },
      explanation: 'T_st = T_sf T_ft. With identity rotations, positions add: z = 0.60 + 0.30 = 0.90 m.',
    },
    {
      question: 'A tool offset is T_ft with position (0, 0, 0.10) m and identity rotation. The flange pose is at (0.1, 0, 0.70) m with identity rotation. What is the z-coordinate of the tool pose?',
      numeric: { value: 0.8, tolerance: 0.01, unit: 'm' },
      explanation: 'T_st = T_sf T_ft. With identity rotations, positions add: z = 0.70 + 0.10 = 0.80 m.',
    },
    {
      question: 'A tool offset is T_ft with position (0, 0, 0.35) m and identity rotation. The flange pose is at (0, 0, 0.20) m with identity rotation. What is the z-coordinate of the tool pose?',
      numeric: { value: 0.55, tolerance: 0.01, unit: 'm' },
      explanation: 'T_st = T_sf T_ft. With identity rotations, positions add: z = 0.20 + 0.35 = 0.55 m.',
    },
    {
      question: 'A tool offset is T_ft with position (0, 0, 0.05) m and identity rotation. The flange pose is at (0, 0, 0.90) m with identity rotation. What is the z-coordinate of the tool pose?',
      numeric: { value: 0.95, tolerance: 0.01, unit: 'm' },
      explanation: 'T_st = T_sf T_ft. With identity rotations, positions add: z = 0.90 + 0.05 = 0.95 m.',
    },
  ],

  'Q-L4-13': [
    {
      question: 'A 3R planar arm has link lengths 0.4 m, 0.3 m and 0.1 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 0.8, tolerance: 0.01, unit: 'm' },
      explanation: 'At the zero configuration the links are collinear, so x = 0.4 + 0.3 + 0.1 = 0.8 m.',
    },
    {
      question: 'A 3R planar arm has link lengths 0.6 m, 0.2 m and 0.1 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 0.9, tolerance: 0.01, unit: 'm' },
      explanation: 'At the zero configuration the links are collinear, so x = 0.6 + 0.2 + 0.1 = 0.9 m.',
    },
    {
      question: 'A 3R planar arm has link lengths 0.25 m, 0.35 m and 0.15 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 0.75, tolerance: 0.01, unit: 'm' },
      explanation: 'At the zero configuration the links are collinear, so x = 0.25 + 0.35 + 0.15 = 0.75 m.',
    },
    {
      question: 'A 3R planar arm has link lengths 1.0 m, 0.5 m and 0.25 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 1.75, tolerance: 0.01, unit: 'm' },
      explanation: 'At the zero configuration the links are collinear, so x = 1.0 + 0.5 + 0.25 = 1.75 m.',
    },
    {
      question: 'A 3R planar arm has link lengths 0.8 m, 0.4 m and 0.3 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?',
      numeric: { value: 1.5, tolerance: 0.01, unit: 'm' },
      explanation: 'At the zero configuration the links are collinear, so x = 0.8 + 0.4 + 0.3 = 1.5 m.',
    },
  ],

  'Q-L4-14': [
    {
      question: 'A 2R planar arm has L₁ = 0.45 m and L₂ = 0.35 m. At θ₁ = 90° and θ₂ = 0°, what is the y-coordinate of the tool?',
      numeric: { value: 0.8, tolerance: 0.01, unit: 'm' },
      explanation: 'The arm is straight (θ₂ = 0) and rotated 90° from the x-axis, so it points along +y with length 0.45 + 0.35 = 0.8 m. The y-coordinate is 0.8 m.',
    },
    {
      question: 'A 2R planar arm has L₁ = 1.1 m and L₂ = 0.4 m. At θ₁ = 90° and θ₂ = 0°, what is the y-coordinate of the tool?',
      numeric: { value: 1.5, tolerance: 0.01, unit: 'm' },
      explanation: 'The arm is straight (θ₂ = 0) and rotated 90° from the x-axis, so it points along +y with length 1.1 + 0.4 = 1.5 m. The y-coordinate is 1.5 m.',
    },
    {
      question: 'A 2R planar arm has L₁ = 0.7 m and L₂ = 0.55 m. At θ₁ = 90° and θ₂ = 0°, what is the y-coordinate of the tool?',
      numeric: { value: 1.25, tolerance: 0.01, unit: 'm' },
      explanation: 'The arm is straight (θ₂ = 0) and rotated 90° from the x-axis, so it points along +y with length 0.7 + 0.55 = 1.25 m. The y-coordinate is 1.25 m.',
    },
    {
      question: 'A 2R planar arm has L₁ = 0.9 m and L₂ = 0.65 m. At θ₁ = 90° and θ₂ = 0°, what is the y-coordinate of the tool?',
      numeric: { value: 1.55, tolerance: 0.01, unit: 'm' },
      explanation: 'The arm is straight (θ₂ = 0) and rotated 90° from the x-axis, so it points along +y with length 0.9 + 0.65 = 1.55 m. The y-coordinate is 1.55 m.',
    },
    {
      question: 'A 2R planar arm has L₁ = 0.6 m and L₂ = 0.15 m. At θ₁ = 90° and θ₂ = 0°, what is the y-coordinate of the tool?',
      numeric: { value: 0.75, tolerance: 0.01, unit: 'm' },
      explanation: 'The arm is straight (θ₂ = 0) and rotated 90° from the x-axis, so it points along +y with length 0.6 + 0.15 = 0.75 m. The y-coordinate is 0.75 m.',
    },
  ],
});
