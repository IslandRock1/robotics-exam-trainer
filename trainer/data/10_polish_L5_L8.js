/* Quiz option rebalances for L5-L8.
   Every entry keeps the original question, explanation, lecture, type, difficulty,
   source and id; only options and the answer index change. Options are written to
   be parallel in grammar and similar in length so that length does not reveal the
   correct answer. */
window.QUIZ_OPTION_REWRITES = window.QUIZ_OPTION_REWRITES || {};
Object.assign(window.QUIZ_OPTION_REWRITES, {
  'Q-L5-01': {
    options: [
      'The matrix of partial derivatives that maps joint rates to end-effector twist.',
      'The matrix of joint torques that balances the end-effector wrench at equilibrium.',
      'The matrix of link masses and inertias used in the rigid-body dynamics.',
      'The matrix of Euler-angle rates that maps orientation coordinates to angular velocity.',
    ],
    answer: 0,
  },
  'Q-L5-03': {
    options: [
      'Multiply by the adjoint of the current end-effector pose: J_s = Ad_{T_sb}J_b.',
      'Multiply by the adjoint of the robot’s zero-configuration pose: J_s = Ad_M J_b.',
      'Multiply by the inverse transpose of the current pose: J_s = Ad_{T_bs}⁻ᵀJ_b.',
      'Multiply by the rotation block of the current pose: J_s = R J_b Rᵀ.',
    ],
    answer: 0,
  },
  'Q-L5-04': {
    options: [
      'The end-effector wrenches achievable with unit joint torque; long axes are strong directions.',
      'The end-effector twists achievable with unit joint velocity; long axes are fast motion directions.',
      'The joint torques required for a unit end-effector force; long axes are weak directions.',
      'The joint velocities required for a unit end-effector twist; long axes are slow directions.',
    ],
    answer: 0,
  },
  'Q-L5-05': {
    options: [
      'The end-effector twists achievable with unit joint velocity; long axes are fast directions.',
      'The end-effector wrenches achievable with unit joint torque; long axes are strong directions.',
      'The joint torques required for a unit end-effector force; long axes are weak directions.',
      'The joint velocities required for a unit end-effector twist; long axes are slow directions.',
    ],
    answer: 0,
  },
  'Q-L5-06': {
    options: [
      'Velocity from A = JJᵀ with axes √λ; force from A⁻¹ with reciprocal axes 1/√λ.',
      'Velocity from A = JᵀJ with axes λ; force from A⁻¹ with the same axes λ.',
      'Velocity from A = JJᵀ with axes λ²; force from A⁻¹ with reciprocal axes 1/λ².',
      'Velocity from A = (JJᵀ)⁻¹ with axes 1/√λ; force from JJᵀ with axes √λ.',
    ],
    answer: 0,
  },
  'Q-L5-07': {
    options: [
      'Check whether rank J drops below its maximum; for square J, check det J = 0.',
      'Check whether trace J is zero; for square J, check that all principal minors vanish.',
      'Check whether the diagonal entries vanish; for square J, check that det J is positive.',
      'Check whether the mass matrix is singular; for square J, check that J is positive definite.',
    ],
    answer: 0,
  },
  'Q-L5-08': {
    options: [
      'It becomes very long in the lost-motion direction and very thin in the orthogonal direction.',
      'It becomes very thin in the lost-motion direction and very long in the orthogonal direction.',
      'It remains nearly spherical but rotates so that its axes align with the lost-motion direction.',
      'It collapses uniformly in every direction while keeping the same axis ratio and orientation.',
    ],
    answer: 0,
  },
  'Q-L5-09': {
    options: [
      'It becomes infinitely long in the lost-motion direction, giving infinite theoretical force resistance.',
      'It becomes infinitely thin in the lost-motion direction, giving zero theoretical force resistance there.',
      'It becomes infinitely long in the orthogonal direction, giving infinite theoretical force resistance.',
      'It becomes zero-width in the orthogonal direction, giving no theoretical force resistance there.',
    ],
    answer: 0,
  },
  'Q-L5-10': {
    options: [
      'It collapses in the lost direction and its volume goes to zero.',
      'It expands in the lost direction and its volume goes to infinity.',
      'It collapses in every direction and its volume goes to zero.',
      'It stays unchanged in shape but its principal axes rotate by 90 degrees.',
    ],
    answer: 0,
  },
  'Q-L5-11': {
    options: [
      'It becomes very thin in one direction and its condition number becomes large.',
      'It becomes very round in one direction and its condition number approaches one.',
      'It expands uniformly in all directions and its condition number stays constant.',
      'It becomes very thin in one direction and its condition number approaches one.',
    ],
    answer: 0,
  },
  'Q-L5-12': {
    options: [
      'Kinematic/configuration singularities and representational/mathematical singularities.',
      'Mechanical/joint-limit singularities and electrical/actuator-saturation singularities.',
      'Static/equilibrium singularities and dynamic/inertial singularities of the mechanism.',
      'Forward/position singularities and inverse/orientation singularities of the mechanism.',
    ],
    answer: 0,
  },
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
  'Q-L6-01': {
    options: [
      'Finding the design point that minimizes or maximizes an objective under constraints.',
      'Solving a system of linear equations that has no objective and no inequality constraints.',
      'Measuring the force and torque at a joint and converting them to motor currents.',
      'Converting Euler angles to quaternions and then to a rotation matrix.',
    ],
    answer: 0,
  },
  'Q-L6-02': {
    options: [
      'Local: lowest in a neighbourhood. Global: lowest everywhere feasible. Saddle: stationary but neither.',
      'Local: lowest in the feasible set. Global: lowest in a neighbourhood. Saddle: always a maximum.',
      'Local: lowest on the boundary. Global: lowest in a neighbourhood. Saddle: any nonzero-gradient point.',
      'Local: lowest in a neighbourhood. Global: lowest on the boundary. Saddle: always a minimum.',
    ],
    answer: 0,
  },
  'Q-L6-03': {
    options: [
      'GD steps along −∇f with a step length; NR linearizes and jumps to zero with J⁻¹.',
      'GD steps along −∇f with a step length; NR measures curvature and jumps with the Hessian.',
      'GD linearizes g and jumps to its zero; NR steps along −∇f with a step length.',
      'GD uses the Hessian and a step length; NR uses only the function value and no derivative.',
    ],
    answer: 0,
  },
  'Q-L6-04': {
    options: [
      'It gives the steepest-ascent direction, so GD steps along its negative.',
      'It gives the direction of steepest descent, so GD steps along it directly.',
      'It gives the curvature in each direction, so GD divides the step by it.',
      'It gives the exact minimizer, so GD reaches the solution in a single step.',
    ],
    answer: 0,
  },
  'Q-L6-05': {
    options: [
      'To linearize the error and solve JΔx = −e, using J⁻¹ or the pseudoinverse.',
      'To choose the step length γ by comparing the error with the gradient norm.',
      'To compute the function value at the root from the current linear model.',
      'To guarantee global convergence by bounding the second derivative of the error.',
    ],
    answer: 0,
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
  'Q-L6-07': {
    options: [
      'Forward difference, because it uses one evaluation and has error O(h).',
      'Backward difference, because it uses one evaluation and has truncation error O(h²).',
      'Central difference, because it cancels the O(h) term and has error O(h²).',
      'All three have the same order, because they use the same step h.',
    ],
    answer: 2,
  },
  'Q-L6-08': {
    options: [
      'Because the tangent may point away from the root or the slope may vanish.',
      'Because the function is linear everywhere, so the tangent never crosses zero.',
      'Because the Jacobian is always singular, so the step direction is undefined.',
      'Because NR requires a positive definite Hessian, which a bad seed destroys.',
    ],
    answer: 0,
  },
  'Q-L6-09': {
    options: [
      'It diverges, with the error growing on each successive iteration.',
      'It converges faster, with the error shrinking on each iteration.',
      'It oscillates with constant error, never growing or shrinking.',
      'It finds the global minimum exactly in a single iteration of the method.',
    ],
    answer: 0,
  },
  'Q-L6-10': {
    options: [
      'It gives the minimum-norm or least-squares step, so the iteration stays defined.',
      'It squares the Jacobian, so that the usual inverse can be applied to the product JᵀJ.',
      'It guarantees that the error reaches zero even for an unreachable target.',
      'It computes the Hessian so that a Newton minimization step can be taken.',
    ],
    answer: 0,
  },
  'Q-L6-14': {
    options: [
      'Because the force–position map is a black box, so its Jacobian is estimated.',
      'Because the force–position map is linear, so its Jacobian is constant and known.',
      'Because the force sensor already provides the Jacobian, so no perturbation is needed.',
      'Because the force is independent of position, so the Jacobian is the identity.',
    ],
    answer: 0,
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
  'Q-L7-01': {
    options: [
      'Analytic uses closed-form geometry; numerical iterates from a seed using the Jacobian.',
      'Analytic iterates from a seed using the Jacobian; numerical solves in closed form from geometry.',
      'Analytic works only for redundant robots; numerical works only for non-redundant 6R arms.',
      'Analytic needs a seed and may converge locally; numerical is exact and robot-specific.',
    ],
    answer: 0,
  },
  'Q-L7-02': {
    options: [
      'Yes for special geometry such as a spherical wrist; a general 6R has up to 16 solutions.',
      'No, because a general 6R arm can never be solved analytically, so only numerical IK applies.',
      'Yes, because every 6R arm shares the same simple closed form that gives all 16 solutions.',
      'Only if the arm has more than six joints, so that the extra joints remove the complexity.',
    ],
    answer: 0,
  },
  'Q-L7-03': {
    options: [
      'When J is non-square or singular, to obtain a minimum-norm or least-squares step.',
      'Only when J is square and invertible, to replace the ordinary inverse exactly in every case.',
      'Only in forward kinematics, to map joint positions to the end-effector pose.',
      'Only when the robot has more joints than task coordinates, so the Jacobian is wide.',
    ],
    answer: 0,
  },
  'Q-L7-04': {
    options: [
      'Up to two, corresponding to the elbow-up and elbow-down branches.',
      'Exactly one, because the law of cosines gives only a single angle value.',
      'Up to four, from the two shoulder and two elbow branches.',
      'Infinitely many, because a planar arm is always redundant.',
    ],
    answer: 0,
  },
  'Q-L7-05': {
    options: [
      'The first three joints position the wrist centre; the last three orient the tool.',
      'The first three joints orient the tool; the last three position the wrist centre.',
      'All six joints are solved together as one linear system in the joint angles.',
      'The wrist centre is chosen first, and all six joints follow from a single atan2.',
    ],
    answer: 0,
  },
  'Q-L7-06': {
    options: [
      'V_b = log(T_sb⁻¹T_sd); θ ← θ + J_b†V_b',
      'V_b = T_sd − T_sb; θ ← θ + J_b V_b',
      'V_b = log(T_sd T_sb⁻¹); θ ← θ + J_b V_b',
      'V_b = T_sb T_sd⁻¹; θ ← θ + J_b⁻¹V_b',
    ],
    answer: 0,
  },
  'Q-L7-07': {
    options: [
      'The Euclidean norm of the joint change, that is, ‖Δθ‖.',
      'The end-effector error, ‖e‖, rather than the joint change.',
      'The number of joints that move, rather than their amplitudes.',
      'The joint torques, weighted by the mass matrix of the arm.',
    ],
    answer: 0,
  },
  'Q-L7-08': {
    options: [
      'Self-motion: changing internal configuration while the tool pose stays fixed.',
      'Extra end-effector motion: moving the tool without changing the joint angles.',
      'Singularity avoidance: making the Jacobian square by deleting a row.',
      'Joint-limit removal: allowing every joint to exceed its physical range.',
    ],
    answer: 0,
  },
  'Q-L7-09': {
    options: [
      'Because it may violate limits or collide; the solver enforces only the pose equation.',
      'Because numerical solutions are always wrong whenever the target is reachable by the arm.',
      'Because IK is not needed for robots that already have forward kinematics.',
      'Because forward kinematics is not unique, so the pose cannot be checked.',
    ],
    answer: 0,
  },
  'Q-L7-10': {
    options: [
      'T_sf = T_st T_ft⁻¹, because the tool pose is T_st = T_sf T_ft.',
      'T_sf = T_st T_ft, because the offset is applied on the left.',
      'T_sf = T_ft T_st, because the tool frame is the fixed frame.',
      'T_sf = T_st⁻¹ T_ft, because the desired pose must be inverted first.',
    ],
    answer: 0,
  },
  'Q-L7-13': {
    options: [
      'It is likely in the same basin, so the new solution is close and converges quickly.',
      'It guarantees the global optimum, so the solver cannot converge to any other branch.',
      'It removes the need for a Jacobian, because the seed already determines the step.',
      'It makes the Jacobian square, so the ordinary inverse can be used instead.',
    ],
    answer: 0,
  },
  'Q-L7-14': {
    options: [
      'Always, because that geometry allows position and orientation decoupling.',
      'Never, because only numerical IK works for arms with a spherical wrist.',
      'Only if it has seven joints, so that one joint can resolve the redundancy.',
      'Only if the tool offset is zero, so that the wrist centre equals the tool point.',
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
  'Q-L8-01': {
    options: [
      'A path is geometric; a trajectory adds a time scaling to the path.',
      'A path includes timing; a trajectory is purely geometric and has no timing.',
      'A path and a trajectory are the same thing, differing only in notation.',
      'A trajectory is only for the end-effector; a path is only for the joints.',
    ],
    answer: 0,
  },
  'Q-L8-02': {
    options: [
      'A straight line in joint space, because joint limits form a convex box.',
      'A screw path in SE(3), because it uses one constant screw axis.',
      'A decoupled task-space path with linear position and screw orientation.',
      'A circular path in task space, because a circle stays inside the workspace.',
    ],
    answer: 0,
  },
  'Q-L8-03': {
    options: [
      'Because it may leave the workspace or pass a singularity, requiring huge joint rates.',
      'Because a robot cannot move its tool in a straight line under any circumstances at all.',
      'Because a straight task-space line always maps to a straight joint-space line.',
      'Because joint limits form a convex box, so a straight task line is always feasible.',
    ],
    answer: 0,
  },
  'Q-L8-04': {
    options: [
      'Because the result is generally not in SE(3), since R is not in SO(3).',
      'Because matrix addition is not defined for 4×4 matrices with a rotation block.',
      'Because SE(3) is a vector space, so the average of two poses is another pose.',
      'Because the translation is always zero, so only the rotation block changes.',
    ],
    answer: 0,
  },
  'Q-L8-05': {
    options: [
      's(t) = 3(t/T)² − 2(t/T)³, with zero endpoint velocities',
      's(t) = 10(t/T)³ − 15(t/T)⁴ + 6(t/T)⁵, with zero endpoint accelerations',
      's(t) = 2(t/T)³ − 3(t/T)², with zero endpoint velocities',
      's(t) = 3(t/T) − 2(t/T)³, with zero endpoint velocities',
    ],
    answer: 0,
  },
  'Q-L8-06': {
    options: [
      'It makes endpoint accelerations zero, reducing acceleration jumps and jerk.',
      'It always has a lower peak velocity, so the motion is faster for the same T.',
      'It removes the acceleration discontinuity without changing the peak velocity.',
      'It guarantees the global minimum time for any velocity and acceleration limits.',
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
  'Q-L8-08': {
    options: [
      'Position and velocity are continuous; acceleration is discontinuous.',
      'Position, velocity and acceleration are all continuous across every via point.',
      'Only position is continuous; velocity and acceleration both jump at via points.',
      'None of them is continuous, because each segment is fitted independently.',
    ],
    answer: 0,
  },
  'Q-L8-09': {
    options: [
      'Because every joint uses the same s(t) and reaches s = 1 at time T.',
      'Because all joints have the same displacement, so they need the same time.',
      'Because the tool path is straight, so all joints travel equal distances.',
      'Because the Jacobian is constant along the path, so joint rates are equal.',
    ],
    answer: 0,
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
  'Q-L8-14': {
    options: [
      'The coefficients of a cubic segment between two consecutive via points.',
      'The time scaling of the whole trajectory from its start to its final time.',
      'The inverse kinematics of the robot at each via point along the path.',
      'The Jacobian of the robot evaluated at each via point along the path.',
    ],
    answer: 0,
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
