/* ============================================================
   Randomized numeric variants for the L5–L8 calculation quiz.
   One entry per numeric quiz id, exactly five variants each.
   app.js draws one variant at random when the quiz is started.
   Base quiz objects are left untouched.
   ============================================================ */

window.NUMERIC_VARIANTS = window.NUMERIC_VARIANTS || {};

Object.assign(window.NUMERIC_VARIANTS, {
  /* ---------------- L5: ellipsoids and Jacobians ---------------- */
  'Q-L5-14': [
    {
      question: 'A Jacobian has JJᵀ eigenvalues 49 and 16. What is the length of the minor semi-axis of the velocity ellipsoid?',
      numeric: { value: 4, tolerance: 0.01 },
      explanation: 'The velocity semi-axes are the square roots of the eigenvalues. The minor axis uses λ_min = 16: ℓ_min = √16 = 4. The major axis is √49 = 7.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 25 and 9. What is the length of the minor semi-axis of the velocity ellipsoid?',
      numeric: { value: 3, tolerance: 0.01 },
      explanation: 'The velocity semi-axes are √λ. The minor axis uses λ_min = 9: ℓ_min = √9 = 3. The major axis is √25 = 5.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 36 and 25. What is the length of the minor semi-axis of the velocity ellipsoid?',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: 'The velocity semi-axes are √λ. The minor axis uses λ_min = 25: ℓ_min = √25 = 5. The major axis is √36 = 6.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 64 and 49. What is the length of the minor semi-axis of the velocity ellipsoid?',
      numeric: { value: 7, tolerance: 0.01 },
      explanation: 'The velocity semi-axes are √λ. The minor axis uses λ_min = 49: ℓ_min = √49 = 7. The major axis is √64 = 8.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 81 and 36. What is the length of the minor semi-axis of the velocity ellipsoid?',
      numeric: { value: 6, tolerance: 0.01 },
      explanation: 'The velocity semi-axes are √λ. The minor axis uses λ_min = 36: ℓ_min = √36 = 6. The major axis is √81 = 9.',
    },
  ],

  'Q-L5-15': [
    {
      question: 'A Jacobian has JJᵀ eigenvalues 16 and 9. What is the length of the major semi-axis of the force ellipsoid?',
      numeric: { value: 0.333, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The major force axis corresponds to the minor velocity axis: 1/√9 = 1/3 ≈ 0.333. The other force axis is 1/√16 = 0.25.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 25 and 16. What is the length of the major semi-axis of the force ellipsoid?',
      numeric: { value: 0.25, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The major force axis corresponds to the minor velocity axis: 1/√16 = 1/4 = 0.25. The other force axis is 1/√25 = 0.2.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 36 and 25. What is the length of the major semi-axis of the force ellipsoid?',
      numeric: { value: 0.2, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The major force axis corresponds to the minor velocity axis: 1/√25 = 1/5 = 0.2. The other force axis is 1/√36 = 1/6 ≈ 0.167.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 49 and 36. What is the length of the major semi-axis of the force ellipsoid?',
      numeric: { value: 0.167, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The major force axis corresponds to the minor velocity axis: 1/√36 = 1/6 ≈ 0.167. The other force axis is 1/√49 = 1/7 ≈ 0.143.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 64 and 49. What is the length of the major semi-axis of the force ellipsoid?',
      numeric: { value: 0.143, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The major force axis corresponds to the minor velocity axis: 1/√49 = 1/7 ≈ 0.143. The other force axis is 1/√64 = 1/8 = 0.125.',
    },
  ],

  'Q-L5-16': [
    {
      question: 'A planar Jacobian is J = [[1, 0], [0, 1]]. For θ̇ = (3, 4), what is the speed ‖V‖ of the end-effector?',
      numeric: { value: 5, tolerance: 0.01 },
      explanation: 'V = Jθ̇ = (1·3, 1·4) = (3, 4). Then ‖V‖ = √(3² + 4²) = √25 = 5.',
    },
    {
      question: 'A planar Jacobian is J = [[5, 0], [0, 3]]. For θ̇ = (1, 4), what is the speed ‖V‖ of the end-effector?',
      numeric: { value: 13, tolerance: 0.01 },
      explanation: 'V = Jθ̇ = (5·1, 3·4) = (5, 12). Then ‖V‖ = √(5² + 12²) = √169 = 13.',
    },
    {
      question: 'A planar Jacobian is J = [[2, 0], [0, 5]]. For θ̇ = (4, 3), what is the speed ‖V‖ of the end-effector?',
      numeric: { value: 17, tolerance: 0.01 },
      explanation: 'V = Jθ̇ = (2·4, 5·3) = (8, 15). Then ‖V‖ = √(8² + 15²) = √289 = 17.',
    },
    {
      question: 'A planar Jacobian is J = [[7, 0], [0, 4]]. For θ̇ = (1, 6), what is the speed ‖V‖ of the end-effector?',
      numeric: { value: 25, tolerance: 0.01 },
      explanation: 'V = Jθ̇ = (7·1, 4·6) = (7, 24). Then ‖V‖ = √(7² + 24²) = √625 = 25.',
    },
    {
      question: 'A planar Jacobian is J = [[4, 0], [0, 7]]. For θ̇ = (5, 3), what is the speed ‖V‖ of the end-effector?',
      numeric: { value: 29, tolerance: 0.01 },
      explanation: 'V = Jθ̇ = (4·5, 7·3) = (20, 21). Then ‖V‖ = √(20² + 21²) = √841 = 29.',
    },
  ],

  'Q-L5-17': [
    {
      question: 'What is det J for J = [[1, 3], [2, 6]]?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'det J = 1·6 − 3·2 = 6 − 6 = 0. The second row is twice the first, so the rows are linearly dependent and the configuration is singular.',
    },
    {
      question: 'What is det J for J = [[2, 1], [4, 2]]?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'det J = 2·2 − 1·4 = 4 − 4 = 0. The second row is twice the first, so the rows are linearly dependent and the configuration is singular.',
    },
    {
      question: 'What is det J for J = [[3, 5], [6, 10]]?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'det J = 3·10 − 5·6 = 30 − 30 = 0. The second row is twice the first, so the rows are linearly dependent and the configuration is singular.',
    },
    {
      question: 'What is det J for J = [[4, 7], [8, 14]]?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'det J = 4·14 − 7·8 = 56 − 56 = 0. The second row is twice the first, so the rows are linearly dependent and the configuration is singular.',
    },
    {
      question: 'What is det J for J = [[5, 2], [10, 4]]?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'det J = 5·4 − 2·10 = 20 − 20 = 0. The second row is twice the first, so the rows are linearly dependent and the configuration is singular.',
    },
  ],

  'Q-L5-18': [
    {
      question: 'A Jacobian has JJᵀ eigenvalues 49 and 9. What is its condition number?',
      numeric: { value: 2.333, tolerance: 0.01 },
      explanation: 'The singular values are σ = √λ, so σ_max = √49 = 7 and σ_min = √9 = 3. The condition number is σ_max/σ_min = 7/3 ≈ 2.333.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 64 and 16. What is its condition number?',
      numeric: { value: 2, tolerance: 0.01 },
      explanation: 'The singular values are σ = √λ, so σ_max = √64 = 8 and σ_min = √16 = 4. The condition number is σ_max/σ_min = 8/4 = 2.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 81 and 36. What is its condition number?',
      numeric: { value: 1.5, tolerance: 0.01 },
      explanation: 'The singular values are σ = √λ, so σ_max = √81 = 9 and σ_min = √36 = 6. The condition number is σ_max/σ_min = 9/6 = 1.5.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 121 and 49. What is its condition number?',
      numeric: { value: 1.571, tolerance: 0.01 },
      explanation: 'The singular values are σ = √λ, so σ_max = √121 = 11 and σ_min = √49 = 7. The condition number is σ_max/σ_min = 11/7 ≈ 1.571.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 169 and 25. What is its condition number?',
      numeric: { value: 2.6, tolerance: 0.01 },
      explanation: 'The singular values are σ = √λ, so σ_max = √169 = 13 and σ_min = √25 = 5. The condition number is σ_max/σ_min = 13/5 = 2.6.',
    },
  ],

  'Q-L5-19': [
    {
      question: 'A Jacobian has JJᵀ eigenvalues 16 and 4. What is the length of the minor semi-axis of the force ellipsoid?',
      numeric: { value: 0.25, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The minor force axis corresponds to the major velocity axis: 1/√16 = 1/4 = 0.25. The major force axis would be 1/√4 = 0.5.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 25 and 9. What is the length of the minor semi-axis of the force ellipsoid?',
      numeric: { value: 0.2, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The minor force axis corresponds to the major velocity axis: 1/√25 = 1/5 = 0.2. The major force axis would be 1/√9 = 1/3 ≈ 0.333.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 36 and 16. What is the length of the minor semi-axis of the force ellipsoid?',
      numeric: { value: 0.167, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The minor force axis corresponds to the major velocity axis: 1/√36 = 1/6 ≈ 0.167. The major force axis would be 1/√16 = 0.25.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 49 and 9. What is the length of the minor semi-axis of the force ellipsoid?',
      numeric: { value: 0.143, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The minor force axis corresponds to the major velocity axis: 1/√49 = 1/7 ≈ 0.143. The major force axis would be 1/√9 = 1/3 ≈ 0.333.',
    },
    {
      question: 'A Jacobian has JJᵀ eigenvalues 64 and 25. What is the length of the minor semi-axis of the force ellipsoid?',
      numeric: { value: 0.125, tolerance: 0.01 },
      explanation: 'Force semi-axes are reciprocals of the velocity semi-axes. The minor force axis corresponds to the major velocity axis: 1/√64 = 1/8 = 0.125. The major force axis would be 1/√25 = 0.2.',
    },
  ],

  /* ---------------- L6: numerical differentiation and optimization ---------------- */
  'Q-L6-11': [
    {
      question: 'Use the forward difference with h = 0.01 to estimate the derivative of f(x) = x² at x = 2.',
      numeric: { value: 4.01, tolerance: 0.02 },
      explanation: '[f(2.01) − f(2)]/0.01 = (4.0401 − 4)/0.01 = 0.0401/0.01 = 4.01. The exact derivative is 4.',
    },
    {
      question: 'Use the forward difference with h = 0.01 to estimate the derivative of f(x) = x² at x = 3.',
      numeric: { value: 6.01, tolerance: 0.02 },
      explanation: '[f(3.01) − f(3)]/0.01 = (9.0601 − 9)/0.01 = 0.0601/0.01 = 6.01. The exact derivative is 6.',
    },
    {
      question: 'Use the forward difference with h = 0.01 to estimate the derivative of f(x) = x² at x = 4.',
      numeric: { value: 8.01, tolerance: 0.02 },
      explanation: '[f(4.01) − f(4)]/0.01 = (16.0801 − 16)/0.01 = 0.0801/0.01 = 8.01. The exact derivative is 8.',
    },
    {
      question: 'Use the forward difference with h = 0.01 to estimate the derivative of f(x) = x² at x = 6.',
      numeric: { value: 12.01, tolerance: 0.02 },
      explanation: '[f(6.01) − f(6)]/0.01 = (36.1201 − 36)/0.01 = 0.1201/0.01 = 12.01. The exact derivative is 12.',
    },
    {
      question: 'Use the forward difference with h = 0.02 to estimate the derivative of f(x) = x² at x = 5.',
      numeric: { value: 10.02, tolerance: 0.02 },
      explanation: '[f(5.02) − f(5)]/0.02 = (25.2004 − 25)/0.02 = 0.2004/0.02 = 10.02. The exact derivative is 10.',
    },
  ],

  'Q-L6-12': [
    {
      question: 'One Newton–Raphson step for g(x) = x² − 4 from x₀ = 3: what is x₁?',
      numeric: { value: 2.1667, tolerance: 0.01 },
      explanation: 'g(3) = 9 − 4 = 5 and g′(3) = 2·3 = 6. So x₁ = 3 − 5/6 ≈ 2.1667. The root is 2.',
    },
    {
      question: 'One Newton–Raphson step for g(x) = x² − 16 from x₀ = 5: what is x₁?',
      numeric: { value: 4.1, tolerance: 0.01 },
      explanation: 'g(5) = 25 − 16 = 9 and g′(5) = 2·5 = 10. So x₁ = 5 − 9/10 = 4.1. The root is 4.',
    },
    {
      question: 'One Newton–Raphson step for g(x) = x² − 25 from x₀ = 4: what is x₁?',
      numeric: { value: 5.125, tolerance: 0.01 },
      explanation: 'g(4) = 16 − 25 = −9 and g′(4) = 2·4 = 8. So x₁ = 4 − (−9/8) = 4 + 1.125 = 5.125. The root is 5.',
    },
    {
      question: 'One Newton–Raphson step for g(x) = x² − 36 from x₀ = 5: what is x₁?',
      numeric: { value: 6.1, tolerance: 0.01 },
      explanation: 'g(5) = 25 − 36 = −11 and g′(5) = 2·5 = 10. So x₁ = 5 − (−11/10) = 5 + 1.1 = 6.1. The root is 6.',
    },
    {
      question: 'One Newton–Raphson step for g(x) = x² − 49 from x₀ = 6: what is x₁?',
      numeric: { value: 7.0833, tolerance: 0.01 },
      explanation: 'g(6) = 36 − 49 = −13 and g′(6) = 2·6 = 12. So x₁ = 6 − (−13/12) = 6 + 1.0833 ≈ 7.0833. The root is 7.',
    },
  ],

  'Q-L6-13': [
    {
      question: 'Gradient descent on f(x) = (x−2)² with γ = 0.25 from x₀ = 6: what is x₁?',
      numeric: { value: 4, tolerance: 0.01 },
      explanation: 'f′(x) = 2(x−2), so f′(6) = 8. Then x₁ = 6 − 0.25·8 = 6 − 2 = 4. The minimum is at x = 2.',
    },
    {
      question: 'Gradient descent on f(x) = (x−1)² with γ = 0.5 from x₀ = 4: what is x₁?',
      numeric: { value: 1, tolerance: 0.01 },
      explanation: 'f′(x) = 2(x−1), so f′(4) = 6. Then x₁ = 4 − 0.5·6 = 4 − 3 = 1. The step lands exactly on the minimum.',
    },
    {
      question: 'Gradient descent on f(x) = (x−3)² with γ = 0.1 from x₀ = 8: what is x₁?',
      numeric: { value: 7, tolerance: 0.01 },
      explanation: 'f′(x) = 2(x−3), so f′(8) = 10. Then x₁ = 8 − 0.1·10 = 8 − 1 = 7. The minimum is at x = 3.',
    },
    {
      question: 'Gradient descent on f(x) = (x+2)² with γ = 0.25 from x₀ = 2: what is x₁?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'f′(x) = 2(x+2), so f′(2) = 8. Then x₁ = 2 − 0.25·8 = 2 − 2 = 0. The minimum is at x = −2.',
    },
    {
      question: 'Gradient descent on f(x) = x² with γ = 0.25 from x₀ = 4: what is x₁?',
      numeric: { value: 2, tolerance: 0.01 },
      explanation: 'f′(x) = 2x, so f′(4) = 8. Then x₁ = 4 − 0.25·8 = 4 − 2 = 2. The minimum is at x = 0.',
    },
  ],

  'Q-L6-15': [
    {
      question: 'Use the central difference with h = 0.1 to estimate the derivative of f(x) = x² at x = 2.',
      numeric: { value: 4, tolerance: 0.01 },
      explanation: '[f(2.1) − f(1.9)]/(2·0.1) = (4.41 − 3.61)/0.2 = 0.8/0.2 = 4. The exact derivative is 2x = 4, and the central difference is exact for a quadratic.',
    },
    {
      question: 'Use the central difference with h = 0.2 to estimate the derivative of f(x) = x² at x = 4.',
      numeric: { value: 8, tolerance: 0.01 },
      explanation: '[f(4.2) − f(3.8)]/(2·0.2) = (17.64 − 14.44)/0.4 = 3.2/0.4 = 8. The exact derivative is 2x = 8.',
    },
    {
      question: 'Use the central difference with h = 0.1 to estimate the derivative of f(x) = x² at x = 5.',
      numeric: { value: 10, tolerance: 0.01 },
      explanation: '[f(5.1) − f(4.9)]/(2·0.1) = (26.01 − 24.01)/0.2 = 2/0.2 = 10. The exact derivative is 2x = 10.',
    },
    {
      question: 'Use the central difference with h = 0.05 to estimate the derivative of f(x) = x² at x = 6.',
      numeric: { value: 12, tolerance: 0.01 },
      explanation: '[f(6.05) − f(5.95)]/(2·0.05) = (36.6025 − 35.4025)/0.1 = 1.2/0.1 = 12. The exact derivative is 2x = 12.',
    },
    {
      question: 'Use the central difference with h = 0.1 to estimate the derivative of f(x) = x² at x = 7.',
      numeric: { value: 14, tolerance: 0.01 },
      explanation: '[f(7.1) − f(6.9)]/(2·0.1) = (50.41 − 47.61)/0.2 = 2.8/0.2 = 14. The exact derivative is 2x = 14.',
    },
  ],

  'Q-L6-16': [
    {
      question: 'For f(x, y) = 2x² + 5y², what is the determinant of the Hessian?',
      numeric: { value: 40, tolerance: 0.01 },
      explanation: 'The Hessian is [[∂²f/∂x², ∂²f/∂x∂y], [∂²f/∂y∂x, ∂²f/∂y²]] = [[4, 0], [0, 10]]. Its determinant is 4·10 = 40. Both eigenvalues are positive, so the function is a bowl.',
    },
    {
      question: 'For f(x, y) = 3x² + y², what is the determinant of the Hessian?',
      numeric: { value: 12, tolerance: 0.01 },
      explanation: 'The Hessian is [[6, 0], [0, 2]], so its determinant is 6·2 = 12. Both eigenvalues are positive, so the function is a bowl.',
    },
    {
      question: 'For f(x, y) = 4x² + 3y², what is the determinant of the Hessian?',
      numeric: { value: 48, tolerance: 0.01 },
      explanation: 'The Hessian is [[8, 0], [0, 6]], so its determinant is 8·6 = 48. Both eigenvalues are positive, so the function is a bowl.',
    },
    {
      question: 'For f(x, y) = x² + 6y², what is the determinant of the Hessian?',
      numeric: { value: 24, tolerance: 0.01 },
      explanation: 'The Hessian is [[2, 0], [0, 12]], so its determinant is 2·12 = 24. Both eigenvalues are positive, so the function is a bowl.',
    },
    {
      question: 'For f(x, y) = 2x² + y², what is the determinant of the Hessian?',
      numeric: { value: 8, tolerance: 0.01 },
      explanation: 'The Hessian is [[4, 0], [0, 2]], so its determinant is 4·2 = 8. Both eigenvalues are positive, so the function is a bowl.',
    },
  ],

  'Q-L6-17': [
    {
      question: 'Gradient descent on f(x) = x² with γ = 0.1 from x₀ = 2: what is x₁?',
      numeric: { value: 1.6, tolerance: 0.01 },
      explanation: 'f′(x) = 2x, so f′(2) = 4. Then x₁ = 2 − 0.1·4 = 2 − 0.4 = 1.6. The minimum is at x = 0.',
    },
    {
      question: 'Gradient descent on f(x) = x² with γ = 0.25 from x₀ = 1: what is x₁?',
      numeric: { value: 0.5, tolerance: 0.01 },
      explanation: 'f′(x) = 2x, so f′(1) = 2. Then x₁ = 1 − 0.25·2 = 1 − 0.5 = 0.5. The minimum is at x = 0.',
    },
    {
      question: 'Gradient descent on f(x) = x² with γ = 0.2 from x₀ = 3: what is x₁?',
      numeric: { value: 1.8, tolerance: 0.01 },
      explanation: 'f′(x) = 2x, so f′(3) = 6. Then x₁ = 3 − 0.2·6 = 3 − 1.2 = 1.8. The minimum is at x = 0.',
    },
    {
      question: 'Gradient descent on f(x) = x² with γ = 0.05 from x₀ = 4: what is x₁?',
      numeric: { value: 3.6, tolerance: 0.01 },
      explanation: 'f′(x) = 2x, so f′(4) = 8. Then x₁ = 4 − 0.05·8 = 4 − 0.4 = 3.6. The minimum is at x = 0.',
    },
    {
      question: 'Gradient descent on f(x) = x² with γ = 0.15 from x₀ = 2: what is x₁?',
      numeric: { value: 1.4, tolerance: 0.01 },
      explanation: 'f′(x) = 2x, so f′(2) = 4. Then x₁ = 2 − 0.15·4 = 2 − 0.6 = 1.4. The minimum is at x = 0.',
    },
  ],

  'Q-L6-18': [
    {
      question: 'One Newton–Raphson step for g(x) = x³ − 27 from x₀ = 4: what is x₁?',
      numeric: { value: 3.229, tolerance: 0.01 },
      explanation: 'g(4) = 64 − 27 = 37 and g′(4) = 3·4² = 48. So x₁ = 4 − 37/48 = 155/48 ≈ 3.229. The root is 3.',
    },
    {
      question: 'One Newton–Raphson step for g(x) = x³ − 64 from x₀ = 5: what is x₁?',
      numeric: { value: 4.187, tolerance: 0.01 },
      explanation: 'g(5) = 125 − 64 = 61 and g′(5) = 3·5² = 75. So x₁ = 5 − 61/75 = 314/75 ≈ 4.187. The root is 4.',
    },
    {
      question: 'One Newton–Raphson step for g(x) = x³ − 1 from x₀ = 2: what is x₁?',
      numeric: { value: 1.417, tolerance: 0.01 },
      explanation: 'g(2) = 8 − 1 = 7 and g′(2) = 3·2² = 12. So x₁ = 2 − 7/12 = 17/12 ≈ 1.417. The root is 1.',
    },
    {
      question: 'One Newton–Raphson step for g(x) = x³ − 8 from x₀ = 4: what is x₁?',
      numeric: { value: 2.833, tolerance: 0.01 },
      explanation: 'g(4) = 64 − 8 = 56 and g′(4) = 3·4² = 48. So x₁ = 4 − 56/48 = 4 − 7/6 = 17/6 ≈ 2.833. The root is 2.',
    },
    {
      question: 'One Newton–Raphson step for g(x) = x³ − 27 from x₀ = 5: what is x₁?',
      numeric: { value: 3.693, tolerance: 0.01 },
      explanation: 'g(5) = 125 − 27 = 98 and g′(5) = 3·5² = 75. So x₁ = 5 − 98/75 = 277/75 ≈ 3.693. The root is 3.',
    },
  ],

  /* ---------------- L7: inverse kinematics ---------------- */
  'Q-L7-11': [
    {
      question: 'A numerical IK step has error e = 0.2 m and Jacobian J = 0.4 (scalar). What is Δθ?',
      numeric: { value: 0.5, tolerance: 0.01 },
      explanation: 'In one dimension the Newton step is Δθ = e/J = 0.2/0.4 = 0.5.',
    },
    {
      question: 'A numerical IK step has error e = 0.3 m and Jacobian J = 0.5 (scalar). What is Δθ?',
      numeric: { value: 0.6, tolerance: 0.01 },
      explanation: 'In one dimension the Newton step is Δθ = e/J = 0.3/0.5 = 0.6.',
    },
    {
      question: 'A numerical IK step has error e = 0.5 m and Jacobian J = 0.25 (scalar). What is Δθ?',
      numeric: { value: 2, tolerance: 0.01 },
      explanation: 'In one dimension the Newton step is Δθ = e/J = 0.5/0.25 = 2.',
    },
    {
      question: 'A numerical IK step has error e = 0.08 m and Jacobian J = 0.4 (scalar). What is Δθ?',
      numeric: { value: 0.2, tolerance: 0.01 },
      explanation: 'In one dimension the Newton step is Δθ = e/J = 0.08/0.4 = 0.2.',
    },
    {
      question: 'A numerical IK step has error e = 0.6 m and Jacobian J = 0.8 (scalar). What is Δθ?',
      numeric: { value: 0.75, tolerance: 0.01 },
      explanation: 'In one dimension the Newton step is Δθ = e/J = 0.6/0.8 = 0.75.',
    },
  ],

  'Q-L7-12': [
    {
      question: 'A 2R arm has L₁ = 1 m and L₂ = 2 m. A target is at distance 4 m from the base. How many IK solutions does it have?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 1 + 2 = 3 m. A target at 4 m is outside the workspace, so there are no solutions.',
    },
    {
      question: 'A 2R arm has L₁ = 2 m and L₂ = 3 m. A target is at distance 6 m from the base. How many IK solutions does it have?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 2 + 3 = 5 m. A target at 6 m is outside the workspace, so there are no solutions.',
    },
    {
      question: 'A 2R arm has L₁ = 2 m and L₂ = 2 m. A target is at distance 5 m from the base. How many IK solutions does it have?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 2 + 2 = 4 m. A target at 5 m is outside the workspace, so there are no solutions.',
    },
    {
      question: 'A 2R arm has L₁ = 3 m and L₂ = 1 m. A target is at distance 5 m from the base. How many IK solutions does it have?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 3 + 1 = 4 m. A target at 5 m is outside the workspace, so there are no solutions.',
    },
    {
      question: 'A 2R arm has L₁ = 2 m and L₂ = 2 m. A target is at distance 4.5 m from the base. How many IK solutions does it have?',
      numeric: { value: 0, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 2 + 2 = 4 m. A target at 4.5 m is outside the workspace, so there are no solutions.',
    },
  ],

  'Q-L7-15': [
    {
      question: 'A 2R planar arm has L₁ = 1 m and L₂ = 2 m. A target is exactly at distance 3 m from the base. How many IK solutions does it have?',
      numeric: { value: 1, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 1 + 2 = 3 m, so the target is on the workspace boundary. The elbow-up and elbow-down branches coincide in the fully stretched configuration, leaving exactly one solution.',
    },
    {
      question: 'A 2R planar arm has L₁ = 2 m and L₂ = 3 m. A target is exactly at distance 5 m from the base. How many IK solutions does it have?',
      numeric: { value: 1, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 2 + 3 = 5 m, so the target is on the workspace boundary. The two elbow branches coincide, leaving exactly one solution.',
    },
    {
      question: 'A 2R planar arm has L₁ = 2 m and L₂ = 2 m. A target is exactly at distance 4 m from the base. How many IK solutions does it have?',
      numeric: { value: 1, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 2 + 2 = 4 m, so the target is on the workspace boundary. The arm must be fully stretched, so the two elbow branches coincide and there is exactly one solution.',
    },
    {
      question: 'A 2R planar arm has L₁ = 3 m and L₂ = 1 m. A target is exactly at distance 4 m from the base. How many IK solutions does it have?',
      numeric: { value: 1, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 3 + 1 = 4 m, so the target is on the workspace boundary. The arm is fully stretched, the elbow branches coincide, and there is exactly one solution.',
    },
    {
      question: 'A 2R planar arm has L₁ = 1.5 m and L₂ = 2.5 m. A target is exactly at distance 4 m from the base. How many IK solutions does it have?',
      numeric: { value: 1, tolerance: 0.01 },
      explanation: 'The maximum reach is L₁ + L₂ = 1.5 + 2.5 = 4 m, so the target is on the workspace boundary. The arm is fully stretched, the elbow branches coincide, and there is exactly one solution.',
    },
  ],

  'Q-L7-16': [
    {
      question: 'A scalar numerical IK step has error e = 0.6 m and Jacobian J = 0.8. What is the joint update Δθ?',
      numeric: { value: 0.75, tolerance: 0.01 },
      explanation: 'In one dimension Δθ = e/J = 0.6/0.8 = 0.75. This is the Newton step.',
    },
    {
      question: 'A scalar numerical IK step has error e = 0.2 m and Jacobian J = 0.4. What is the joint update Δθ?',
      numeric: { value: 0.5, tolerance: 0.01 },
      explanation: 'In one dimension Δθ = e/J = 0.2/0.4 = 0.5. This is the Newton step.',
    },
    {
      question: 'A scalar numerical IK step has error e = 0.9 m and Jacobian J = 0.3. What is the joint update Δθ?',
      numeric: { value: 3, tolerance: 0.01 },
      explanation: 'In one dimension Δθ = e/J = 0.9/0.3 = 3. This is the Newton step.',
    },
    {
      question: 'A scalar numerical IK step has error e = 0.5 m and Jacobian J = 0.2. What is the joint update Δθ?',
      numeric: { value: 2.5, tolerance: 0.01 },
      explanation: 'In one dimension Δθ = e/J = 0.5/0.2 = 2.5. This is the Newton step.',
    },
    {
      question: 'A scalar numerical IK step has error e = 0.12 m and Jacobian J = 0.4. What is the joint update Δθ?',
      numeric: { value: 0.3, tolerance: 0.01 },
      explanation: 'In one dimension Δθ = e/J = 0.12/0.4 = 0.3. This is the Newton step.',
    },
  ],

  'Q-L7-17': [
    {
      question: 'A 2R arm has L₁ = 1 m and L₂ = 2 m. For a target at (x, y) = (2, 0), what is cos θ₂ from the law of cosines?',
      numeric: { value: -0.25, tolerance: 0.01 },
      explanation: 'c₂ = (x² + y² − L₁² − L₂²)/(2L₁L₂) = (4 + 0 − 1 − 4)/(2·1·2) = (−1)/4 = −0.25. The two signs of θ₂ give the elbow-up and elbow-down solutions.',
    },
    {
      question: 'A 2R arm has L₁ = 1 m and L₂ = 2 m. For a target at (x, y) = (1, 1), what is cos θ₂ from the law of cosines?',
      numeric: { value: -0.75, tolerance: 0.01 },
      explanation: 'c₂ = (x² + y² − L₁² − L₂²)/(2L₁L₂) = (1 + 1 − 1 − 4)/(2·1·2) = (−3)/4 = −0.75. The two signs of θ₂ give the elbow-up and elbow-down solutions.',
    },
    {
      question: 'A 2R arm has L₁ = 1 m and L₂ = 2 m. For a target at (x, y) = (2, 2), what is cos θ₂ from the law of cosines?',
      numeric: { value: 0.75, tolerance: 0.01 },
      explanation: 'c₂ = (x² + y² − L₁² − L₂²)/(2L₁L₂) = (4 + 4 − 1 − 4)/(2·1·2) = 3/4 = 0.75. The two signs of θ₂ give the elbow-up and elbow-down solutions.',
    },
    {
      question: 'A 2R arm has L₁ = 2 m and L₂ = 2 m. For a target at (x, y) = (3, 0), what is cos θ₂ from the law of cosines?',
      numeric: { value: 0.125, tolerance: 0.01 },
      explanation: 'c₂ = (x² + y² − L₁² − L₂²)/(2L₁L₂) = (9 + 0 − 4 − 4)/(2·2·2) = 1/8 = 0.125. The two signs of θ₂ give the elbow-up and elbow-down solutions.',
    },
    {
      question: 'A 2R arm has L₁ = 2 m and L₂ = 3 m. For a target at (x, y) = (4, 0), what is cos θ₂ from the law of cosines?',
      numeric: { value: 0.25, tolerance: 0.01 },
      explanation: 'c₂ = (x² + y² − L₁² − L₂²)/(2L₁L₂) = (16 + 0 − 4 − 9)/(2·2·3) = 3/12 = 0.25. The two signs of θ₂ give the elbow-up and elbow-down solutions.',
    },
  ],

  /* ---------------- L8: trajectory time scalings ---------------- */
  'Q-L8-11': [
    {
      question: 'A cubic time scaling has T = 1 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 1.5, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·1) = 1.5 s⁻¹. The peak occurs at t = T/2 = 0.5 s.',
    },
    {
      question: 'A cubic time scaling has T = 2 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.75, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·2) = 3/4 = 0.75 s⁻¹. The peak occurs at t = T/2 = 1 s.',
    },
    {
      question: 'A cubic time scaling has T = 3 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.5, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·3) = 3/6 = 0.5 s⁻¹. The peak occurs at t = T/2 = 1.5 s.',
    },
    {
      question: 'A cubic time scaling has T = 5 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.3, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·5) = 3/10 = 0.3 s⁻¹. The peak occurs at t = T/2 = 2.5 s.',
    },
    {
      question: 'A cubic time scaling has T = 6 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.25, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·6) = 3/12 = 0.25 s⁻¹. The peak occurs at t = T/2 = 3 s.',
    },
  ],

  'Q-L8-12': [
    {
      question: 'A quintic time scaling has T = 1 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 1.875, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·1) = 1.875 s⁻¹. The peak occurs at t = T/2 = 0.5 s.',
    },
    {
      question: 'A quintic time scaling has T = 2 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.9375, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·2) = 15/16 = 0.9375 s⁻¹. The peak occurs at t = T/2 = 1 s.',
    },
    {
      question: 'A quintic time scaling has T = 3 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.625, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·3) = 15/24 = 0.625 s⁻¹. The peak occurs at t = T/2 = 1.5 s.',
    },
    {
      question: 'A quintic time scaling has T = 5 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.375, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·5) = 15/40 = 0.375 s⁻¹. The peak occurs at t = T/2 = 2.5 s.',
    },
    {
      question: 'A quintic time scaling has T = 6 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.3125, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·6) = 15/48 = 0.3125 s⁻¹. The peak occurs at t = T/2 = 3 s.',
    },
  ],

  'Q-L8-13': [
    {
      question: 'A cubic trajectory has Δθ = 1 rad and T = 1 s. What is the peak joint acceleration?',
      numeric: { value: 6, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·1/1² = 6 rad/s². The peak occurs at the start and end of the cubic.',
    },
    {
      question: 'A cubic trajectory has Δθ = 2 rad and T = 1 s. What is the peak joint acceleration?',
      numeric: { value: 12, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·2/1² = 12 rad/s². The peak occurs at the start and end of the cubic.',
    },
    {
      question: 'A cubic trajectory has Δθ = 1 rad and T = 2 s. What is the peak joint acceleration?',
      numeric: { value: 1.5, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·1/2² = 6/4 = 1.5 rad/s². The peak occurs at the start and end of the cubic.',
    },
    {
      question: 'A cubic trajectory has Δθ = 3 rad and T = 2 s. What is the peak joint acceleration?',
      numeric: { value: 4.5, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·3/2² = 18/4 = 4.5 rad/s². The peak occurs at the start and end of the cubic.',
    },
    {
      question: 'A cubic trajectory has Δθ = 2 rad and T = 3 s. What is the peak joint acceleration?',
      numeric: { value: 1.333, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·2/3² = 12/9 ≈ 1.333 rad/s². The peak occurs at the start and end of the cubic.',
    },
  ],

  'Q-L8-15': [
    {
      question: 'A cubic time scaling has T = 1 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 1.5, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·1) = 1.5 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
    {
      question: 'A cubic time scaling has T = 3 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.5, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·3) = 0.5 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
    {
      question: 'A cubic time scaling has T = 5 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.3, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·5) = 0.3 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
    {
      question: 'A cubic time scaling has T = 8 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.1875, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·8) = 3/16 = 0.1875 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
    {
      question: 'A cubic time scaling has T = 10 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.15, tolerance: 0.01 },
      explanation: 'For a cubic time scaling, ṡ_max = 3/(2T) = 3/(2·10) = 3/20 = 0.15 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
  ],

  'Q-L8-16': [
    {
      question: 'A quintic time scaling has T = 1 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 1.875, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·1) = 1.875 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
    {
      question: 'A quintic time scaling has T = 3 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.625, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·3) = 15/24 = 0.625 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
    {
      question: 'A quintic time scaling has T = 5 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.375, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·5) = 15/40 = 0.375 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
    {
      question: 'A quintic time scaling has T = 8 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.234375, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·8) = 15/64 = 0.234375 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
    {
      question: 'A quintic time scaling has T = 10 s. What is the peak path velocity ṡ_max?',
      numeric: { value: 0.1875, tolerance: 0.01 },
      explanation: 'For a quintic time scaling, ṡ_max = 15/(8T) = 15/(8·10) = 15/80 = 0.1875 s⁻¹. The peak occurs at the midpoint t = T/2.',
    },
  ],

  'Q-L8-17': [
    {
      question: 'A cubic trajectory has Δθ = 1 rad and T = 1 s. What is the peak joint acceleration in rad/s²?',
      numeric: { value: 6, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·1/1² = 6 rad/s². The peak occurs at the endpoints of the cubic.',
    },
    {
      question: 'A cubic trajectory has Δθ = 1 rad and T = 2 s. What is the peak joint acceleration in rad/s²?',
      numeric: { value: 1.5, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·1/2² = 6/4 = 1.5 rad/s². The peak occurs at the endpoints of the cubic.',
    },
    {
      question: 'A cubic trajectory has Δθ = 3 rad and T = 2 s. What is the peak joint acceleration in rad/s²?',
      numeric: { value: 4.5, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·3/2² = 18/4 = 4.5 rad/s². The peak occurs at the endpoints of the cubic.',
    },
    {
      question: 'A cubic trajectory has Δθ = 2 rad and T = 2 s. What is the peak joint acceleration in rad/s²?',
      numeric: { value: 3, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·2/2² = 12/4 = 3 rad/s². The peak occurs at the endpoints of the cubic.',
    },
    {
      question: 'A cubic trajectory has Δθ = 1 rad and T = 4 s. What is the peak joint acceleration in rad/s²?',
      numeric: { value: 0.375, tolerance: 0.01, unit: 'rad/s²' },
      explanation: 'For a cubic, |θ̈_max| = 6|Δθ|/T² = 6·1/4² = 6/16 = 0.375 rad/s². The peak occurs at the endpoints of the cubic.',
    },
  ],

  'Q-L8-18': [
    {
      question: 'A trapezoidal profile moves a distance of 10 m with v_max = 2 m/s and a_max = 1 m/s². Assuming it reaches v_max, what is the total motion time?',
      numeric: { value: 7, tolerance: 0.01, unit: 's' },
      explanation: 't_acc = v_max/a_max = 2/1 = 2 s, and the acceleration phase covers ½·1·2² = 2 m. The deceleration phase is symmetric (2 m, 2 s), leaving 10 − 4 = 6 m of cruise at 2 m/s, which takes 3 s. Total time = 2 + 2 + 3 = 7 s.',
    },
    {
      question: 'A trapezoidal profile moves a distance of 12 m with v_max = 3 m/s and a_max = 1.5 m/s². Assuming it reaches v_max, what is the total motion time?',
      numeric: { value: 6, tolerance: 0.01, unit: 's' },
      explanation: 't_acc = v_max/a_max = 3/1.5 = 2 s, and the acceleration phase covers ½·1.5·2² = 3 m. The deceleration phase is symmetric (3 m, 2 s), leaving 12 − 6 = 6 m of cruise at 3 m/s, which takes 2 s. Total time = 2 + 2 + 2 = 6 s.',
    },
    {
      question: 'A trapezoidal profile moves a distance of 18 m with v_max = 4 m/s and a_max = 2 m/s². Assuming it reaches v_max, what is the total motion time?',
      numeric: { value: 6.5, tolerance: 0.01, unit: 's' },
      explanation: 't_acc = v_max/a_max = 4/2 = 2 s, and the acceleration phase covers ½·2·2² = 4 m. The deceleration phase is symmetric (4 m, 2 s), leaving 18 − 8 = 10 m of cruise at 4 m/s, which takes 2.5 s. Total time = 2 + 2 + 2.5 = 6.5 s.',
    },
    {
      question: 'A trapezoidal profile moves a distance of 6 m with v_max = 2 m/s and a_max = 2 m/s². Assuming it reaches v_max, what is the total motion time?',
      numeric: { value: 4, tolerance: 0.01, unit: 's' },
      explanation: 't_acc = v_max/a_max = 2/2 = 1 s, and the acceleration phase covers ½·2·1² = 1 m. The deceleration phase is symmetric (1 m, 1 s), leaving 6 − 2 = 4 m of cruise at 2 m/s, which takes 2 s. Total time = 1 + 1 + 2 = 4 s.',
    },
    {
      question: 'A trapezoidal profile moves a distance of 30 m with v_max = 5 m/s and a_max = 1 m/s². Assuming it reaches v_max, what is the total motion time?',
      numeric: { value: 11, tolerance: 0.01, unit: 's' },
      explanation: 't_acc = v_max/a_max = 5/1 = 5 s, and the acceleration phase covers ½·1·5² = 12.5 m. The deceleration phase is symmetric (12.5 m, 5 s), leaving 30 − 25 = 5 m of cruise at 5 m/s, which takes 1 s. Total time = 5 + 5 + 1 = 11 s.',
    },
  ],
});
