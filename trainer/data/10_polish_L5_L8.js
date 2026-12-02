/* Quiz option rebalances for L5-L8.
   Every entry keeps the original question, explanation, lecture, type, difficulty,
   source and id; only options and the answer index change. Options are written to
   be parallel in grammar and similar in length so that length does not reveal the
   correct answer. */
window.QUIZ_OPTION_REWRITES = window.QUIZ_OPTION_REWRITES || {};
Object.assign(window.QUIZ_OPTION_REWRITES, {
  /* Q-L5-08 and Q-L5-10 are intentionally not rewritten: newdaynewslay
     replaced those questions and their options with a clearer version.
     Q-L5-09 and Q-L5-11 were merged into those two and no longer exist. */
  'Q-L5-13': {
    options: [
      'The Jacobian loses rank, a motion direction is lost, and J⁻¹ fails with huge rates near it.',
      'The Jacobian hits a joint limit, the robot stops moving, and the controller must be reset.',
      'The Jacobian becomes non-square, so the pseudoinverse replaces J⁻¹ and rates stay finite.',
      'The Jacobian becomes symmetric, the motion direction reverses, and joint rates remain bounded.',
    ],
    answer: 0,
  },
  'Q-L5-20': {
    options: [
      'det J, because the determinant can be negative and its sign carries orientation.',
      '|det J|, because √det(JJᵀ) equals the absolute determinant for square J.',
      'tr(JᵀJ), because the trace sums the squared singular values of J.',
      'σ_max/σ_min, because it measures the axis ratio of the velocity ellipsoid.',
    ],
    answer: 1,
  },
  'Q-L5-21': {
    options: [
      'τ = JF, because the Jacobian maps joint torques to end-effector forces.',
      'τ = JᵀF, because power conservation requires the transpose map.',
      'F = Jᵀτ, because the wrench is obtained by transposing the torque map.',
      'τ = J⁻¹F, because the inverse Jacobian maps wrench to torque.',
    ],
    answer: 1,
  },
  'Q-L5-22': {
    options: [
      'Two revolute joint axes becoming collinear as the arm extends.',
      'Euler angles reaching gimbal lock when two wrist axes align exactly.',
      'Latitude and longitude failing near the geographic poles.',
      'A unit quaternion changing sign after a complete rotation.',
    ],
    answer: 0,
  },
  'Q-L5-23': {
    options: [
      'Because the Jacobians differ by an invertible adjoint, which preserves rank.',
      'Because the two Jacobians differ by a rotation, which preserves all eigenvalues.',
      'Because the Jacobian does not depend on the configuration, only on the frame.',
      'Because the joint angles are positive, so the columns stay linearly independent.',
    ],
    answer: 0,
  },
  'Q-L5-24': {
    options: [
      'They grow without bound because the Jacobian becomes ill-conditioned.',
      'They decrease to zero because the robot loses a motion direction near it.',
      'They remain constant because the task-space velocity is fixed.',
      'They become negative but keep the same magnitude as before.',
    ],
    answer: 0,
  },
  'Q-L5-25': {
    options: [
      'Null(J) holds joint velocities with no task twist; null(Jᵀ) holds wrenches with no joint torque.',
      'Null(J) holds wrenches with no joint torque; null(Jᵀ) holds joint velocities with no end-effector twist.',
      'Both null spaces hold joint velocities, but null(Jᵀ) also requires the wrenches to be orthogonal.',
      'Null(J) is always empty when J is square; null(Jᵀ) is the whole wrench space at every pose.',
    ],
    answer: 0,
  },
  'Q-L5-26': {
    options: [
      'The minor velocity axis, because the semi-axes are reciprocal.',
      'The major velocity axis, because both ellipsoids have the same shape.',
      'The velocity axis of zero length, which exists at every configuration.',
      'The joint-space axis whose actuator has the largest torque limit.',
    ],
    answer: 0,
  },
  'Q-L5-27': {
    options: [
      '0 directions are lost, because rank 5 still spans all six task directions.',
      '1 direction is lost, because the null space has dimension one.',
      '5 directions are lost, because five rows remain independent.',
      '6 directions are lost, because the Jacobian rank is strictly less than six.',
    ],
    answer: 1,
  },
  'Q-L6-06': {
    options: [
      'A local minimum, because the Hessian has at least one positive eigenvalue.',
      'A local maximum, because the Hessian has at least one negative eigenvalue.',
      'A saddle point, because the Hessian is indefinite with mixed signs.',
      'A global minimum, because the gradient is zero at the point.',
    ],
    answer: 2,
  },
  'Q-L6-19': {
    options: [
      'A local minimum, because a negative eigenvalue means the function curves upward.',
      'A strict local maximum, because the Hessian is negative definite at the point.',
      'A saddle point, because the Hessian has eigenvalues with mixed signs.',
      'A global maximum, because a negative definite Hessian is sufficient for one.',
    ],
    answer: 1,
  },
  'Q-L6-20': {
    options: [
      'A point no worse than all nearby feasible points, though a nearby point may tie it.',
      'A point strictly better than every nearby point, with no other point attaining its value.',
      'A stationary point whose Hessian is indefinite, so it is neither a min nor a max.',
      'The lowest point in the entire feasible set, including points arbitrarily far away.',
    ],
    answer: 0,
  },
  'Q-L6-21': {
    options: [
      'The steepest-ascent direction, perpendicular to the level sets.',
      'The direction of steepest descent, parallel to the level sets.',
      'The curvature in every direction, given by the Hessian eigenvalues.',
      'The nearest local minimum, found by following the level sets.',
    ],
    answer: 0,
  },
  'Q-L6-22': {
    options: [
      'Convergence is very slow, but the iteration still moves downhill each step.',
      'The iteration diverges immediately because the step overshoots the minimum.',
      'The gradient becomes exactly zero after one step, so the solver stops.',
      'The method turns into Newton–Raphson because the step length is small.',
    ],
    answer: 0,
  },
  'Q-L6-23': {
    options: [
      'Analytic uses exact derivatives or structure; numerical evaluates the function and iterates.',
      'Analytic uses function evaluations only; numerical uses exact derivatives and closed-form structure.',
      'Analytic always finds the global optimum, while numerical methods always find only a local one.',
      'Analytic works only in one dimension, while numerical methods require an exact Hessian.',
    ],
    answer: 0,
  },
  'Q-L6-24': {
    options: [
      'It minimizes the sum of squared residuals between a model and measured data.',
      'It maximizes the number of constraints that are active at the optimal solution.',
      'It finds a root of a function without defining any objective or residual.',
      'It always has a unique global minimum regardless of the model or data.',
    ],
    answer: 0,
  },
  'Q-L6-25': {
    options: [
      'The Jacobian holds first derivatives of a vector; the Hessian holds second derivatives of a scalar.',
      'The Jacobian holds second derivatives of a scalar; the Hessian holds first derivatives of a vector.',
      'The Jacobian is always square; the Hessian is rectangular and applies only to constraints.',
      'The Jacobian and the Hessian are the same matrix, written in different physical units.',
    ],
    answer: 0,
  },
  'Q-L6-26': {
    options: [
      'Because each column is the partial for one input, so inputs are varied one at a time.',
      'Because the Jacobian is symmetric, so only half of its columns need to be estimated.',
      'Because one perturbation moves every input, so a single experiment gives all columns.',
      'Because the Jacobian is constant, so a single perturbation at the origin gives every column.',
    ],
    answer: 0,
  },
  'Q-L7-18': {
    options: [
      'It uses the signs of both arguments to choose the quadrant and handles x = 0.',
      'It always returns an angle between 0 and π, so the quadrant never has to be checked.',
      'It is faster than atan for every input because it avoids the division y/x.',
      'It removes the need for a Jacobian, because the angle is obtained in closed form.',
    ],
    answer: 0,
  },
  'Q-L7-20': {
    options: [
      'The sign of θ₂: both branches reach the same position with opposite elbow sides.',
      'The sign of θ₁ only; θ₂ is the same on both branches and the positions differ.',
      'The link lengths: elbow-up uses L₁ and elbow-down uses L₂ for the forearm.',
      'The tool orientation: the positions differ, but the elbow stays on the same side.',
    ],
    answer: 0,
  },
  'Q-L7-21': {
    options: [
      'At most 1, since a general 6R pose has a unique joint solution.',
      'At most 6, one solution for each of the six joints of the arm.',
      'At most 16, since the solution is a degree-16 polynomial.',
      'Infinitely many, since a general 6R arm is always redundant.',
    ],
    answer: 2,
  },
  'Q-L7-22': {
    options: [
      'IK is multi-valued and each seed converges to a different solution branch.',
      'One solution must be wrong, because IK is unique for a given pose.',
      'The Jacobian was singular in one run, so the returned joint vector is arbitrary.',
      'The target pose must be outside the workspace, so both solutions are invalid.',
    ],
    answer: 0,
  },
  'Q-L7-23': {
    options: [
      'A weighted norm of the joint change, so some joints can be penalized more than others.',
      'The end-effector error only, so the joint motion is ignored in the cost.',
      'The number of joints that move, so as few joints as possible are used.',
      'The determinant of the forward-kinematics matrix, so the arm stays far from singularities.',
    ],
    answer: 0,
  },
  'Q-L7-24': {
    options: [
      'The body twist that takes the current pose to the desired pose.',
      'The joint torque needed to move from the current pose to the target.',
      'The space-frame position error only, with orientation ignored.',
      'The pseudoinverse of the body Jacobian at the current pose.',
    ],
    answer: 0,
  },
  'Q-L7-25': {
    options: [
      'The elbow-up and elbow-down branches coincide at full stretch or full fold.',
      'The Jacobian is infinite there, so the solver discards one of the two branches.',
      'The target has no orientation, so the IK problem becomes underdetermined.',
      'The law of cosines has no solution exactly on the outer workspace boundary.',
    ],
    answer: 0,
  },
  'Q-L7-26': {
    options: [
      'Because the solver enforces only the pose equation, not the robot’s limits or the environment.',
      'Because numerical IK ignores the joint ranges and returns every angle modulo 2π.',
      'Joint limits change the forward kinematics, so the solved pose is wrong until they are checked.',
      'Collision checking is only needed for redundant robots, never for a non-redundant 6R arm.',
    ],
    answer: 0,
  },
  'Q-L8-07': {
    options: [
      'Cubic polynomial, because it reaches the target without exceeding the limits.',
      'Quintic polynomial, because it is smoother and therefore always faster.',
      'Trapezoidal profile, because it saturates acceleration and then velocity.',
      'S-curve profile, because it bounds jerk and avoids acceleration jumps.',
    ],
    answer: 2,
  },
  'Q-L8-10': {
    options: [
      'A screw path, which follows one constant screw axis in SE(3).',
      'A decoupled path, with a linear origin and a rotational screw.',
      'A joint-space straight line, which is linear in every joint angle.',
      'A trapezoidal path, which uses a constant acceleration and velocity.',
    ],
    answer: 1,
  },
  'Q-L8-20': {
    options: [
      'It limits jerk by smoothing acceleration changes, at the cost of a longer move.',
      'It removes the constant-velocity phase, so the motion is always accelerating.',
      'It guarantees a lower peak velocity than any polynomial profile for the same T.',
      'It makes the tool path a perfectly straight line in task space by construction.',
    ],
    answer: 0,
  },
  'Q-L8-21': {
    options: [
      'Use quintic segments or splines that make acceleration continuous at the joins.',
      'Use a straight line between the via points, so there are no segment joins to smooth.',
      'Match only position at each via point, leaving the segment velocities free.',
      'Use a trapezoidal time scaling on each segment independently of the others.',
    ],
    answer: 0,
  },
  'Q-L8-22': {
    options: [
      'It gives local control and chosen smoothness without interpolating every point.',
      'It guarantees the shortest possible path through all of the via points in order.',
      'It removes the need for a time scaling, because the spline includes timing.',
      'It removes the need to choose any control points, because the via points define the curve.',
    ],
    answer: 0,
  },
  'Q-L8-23': {
    options: [
      'θ̈ = (d²θ/ds²)ṡ² + (dθ/ds)s̈',
      'θ̈ = (dθ/ds)ṡ² + (d²θ/ds²)s̈',
      'θ̈ = (d²θ/ds²)ṡ² − (dθ/ds)s̈',
      'θ̈ = (d²θ/ds²)ṡ + (dθ/ds)s̈²',
    ],
    answer: 0,
  },
  'Q-L8-24': {
    options: [
      'Because joint limits form a convex box, a segment between feasible points stays inside.',
      'Because joint limits are always symmetric about zero, so the midpoint remains feasible.',
      'Because the Jacobian is constant along a joint-space line, so no limit is crossed.',
      'Because the Jacobian stays full rank along the line, so no joint can reach a limit.',
    ],
    answer: 0,
  },
  'Q-L8-25': {
    options: [
      'The screw path is one screw motion; the decoupled path separates translation and rotation.',
      'The screw path keeps the tool origin straight, while the decoupled path curves it.',
      'The decoupled path is always a straight line in joint space, unlike the screw path in SE(3).',
      'The screw path cannot represent a pure translation, unlike the decoupled path in SE(3).',
    ],
    answer: 0,
  },
  'Q-L8-26': {
    options: [
      'Because velocity, acceleration, joint and collision limits can be violated mid-motion.',
      'Because the endpoint poses are the only configurations the controller ever checks along the path.',
      'Because a polynomial trajectory is fully determined by the positions at its two endpoints.',
      'Because the Jacobian is constant everywhere, so intermediate checks add nothing.',
    ],
    answer: 0,
  },
});
