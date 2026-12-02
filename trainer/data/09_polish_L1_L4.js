/* Quiz option rebalances for L1-L4. */
window.QUIZ_OPTION_REWRITES = window.QUIZ_OPTION_REWRITES || {};
Object.assign(window.QUIZ_OPTION_REWRITES, {
  /* ---------------- L1: configuration space ---------------- */
  'Q-L1-05': {
    options: [
      'Revolute, prismatic, helical, cylindrical, universal, Oldham coupling',
      'Linear, angular, circular, radial, spatial, free-floating',
      'Electric motor, gearbox, belt, pulley, chain drive, brake',
      'Revolute, prismatic, helical, cylindrical, universal, spherical',
    ],
    answer: 3,
  },
  'Q-L1-06': {
    options: [
      'The maximum payload that a mechanism can carry at its tool.',
      'The number of sensors needed to control a mechanism.',
      'The number of degrees of freedom of a mechanism.',
      'The reachable workspace volume of the mechanism.',
    ],
    answer: 2,
  },
  'Q-L1-07': {
    options: [
      'An open chain has no actuated joints; a closed chain has all joints actuated.',
      'An open chain has no closed loop; a closed chain contains at least one loop.',
      'An open chain is always planar; a closed chain is always spatial.',
      'An open chain has more links than a closed chain of the same DOF.',
    ],
    answer: 1,
  },
  'Q-L1-09': {
    options: [
      'The space in which the robot’s task is naturally expressed.',
      'The space of all configurations that the robot can actually reach.',
      'The space spanned by the robot’s joint angles at a given pose.',
      'The space of end-effector forces and torques the robot can exert.',
    ],
    answer: 0,
  },
  'Q-L1-13': {
    options: [
      'R², because each joint angle is an independent real number.',
      'T² = S¹ × S¹, because each joint angle is a circle.',
      'S², because the two angles define a direction on a sphere.',
      'R² × S¹, because the arm has a position and a heading.',
    ],
    answer: 1,
  },
  'Q-L1-15': {
    options: [
      'A helical joint has 2 DOF because its rotation and translation are independent; a cylindrical joint has 1 DOF.',
      'A helical joint has 1 DOF because its axis is fixed; a cylindrical joint has 2 DOF because its axis can translate.',
      'A helical joint has 1 DOF because the pitch couples rotation to translation; a cylindrical joint has 2 independent DOF.',
      'A helical joint has 2 DOF because the screw pitch is variable; a cylindrical joint has 1 DOF because it is a screw joint.',
    ],
    answer: 2,
  },
  'Q-L1-19': {
    options: [
      'Because it stores exactly three Euler angles and therefore needs no additional constraints at all.',
      'Because it stores nine numbers with six constraints instead of three independent ones.',
      'Because it also stores the translation of the body in the same 4×4 matrix.',
      'Because it uses four quaternion components with a single unit-norm constraint.',
    ],
    answer: 1,
  },
  'Q-L1-20': {
    options: [
      'R² × S¹, because it has two translations and one rotation.',
      'R², because the body can translate in two independent directions.',
      'S¹, because the body has one rotational degree of freedom.',
      'R³ × S² × S¹, because it has three translations and three rotations.',
    ],
    answer: 0,
  },
  'Q-L1-21': {
    options: [
      'R², because the nozzle always moves over a flat horizontal work surface.',
      'R³, because only the nozzle position matters for the task.',
      'R³ × S², because position and spray direction matter but spin does not.',
      'SE(3), because the nozzle has a full position and orientation.',
    ],
    answer: 2,
  },
  'Q-L1-23': {
    options: [
      'Because Grübler’s formula is invalid for every parallel mechanism.',
      'Because the platform truly has 15 DOF, but only 3 of them are actually actuated.',
      'Because the base and ground links were counted twice in the formula.',
      'Because the extra 12 DOF are internal torsions that do not move the platform.',
    ],
    answer: 3,
  },
  'Q-L1-24': {
    options: [
      'R¹ and R², because both are flat Euclidean spaces with different dimensions.',
      'S¹ × S¹ and S², because both are two-dimensional but differ in connectivity.',
      'R² and R², because both are planes with the same dimension and shape.',
      'S² and R³, because both can be embedded in three-dimensional space.',
    ],
    answer: 1,
  },

  /* ---------------- L2: rotations and orientations ---------------- */
  'Q-L2-01': {
    options: [
      'A single point in space that fixes the origin of the world.',
      'A 3×3 matrix whose determinant is zero and whose axes are arbitrary.',
      'An origin plus three mutually orthogonal right-handed unit axes.',
      'A coordinate system attached permanently to the moving body.',
    ],
    answer: 2,
  },
  'Q-L2-03': {
    options: [
      'Rows are the body axes in the reference frame; columns are the reference axes in the body frame.',
      'Rows and columns both list the same three body axes expressed in the reference frame.',
      'Rows and columns have no frame interpretation; only the matrix transpose does.',
      'Columns are the body axes in the reference frame; rows are the reference axes in the body frame.',
    ],
    answer: 3,
  },
  'Q-L2-07': {
    options: [
      'Rotation matrix, Jacobian matrix, twist vector, wrench vector',
      'Prismatic joint, revolute joint, spherical joint, universal joint',
      'Position vector, velocity vector, force vector, moment vector',
      'Rotation matrix, Euler angles, roll–pitch–yaw, unit quaternion',
    ],
    answer: 3,
  },
  'Q-L2-12': {
    options: [
      'The determinant, the trace, and the inverse of a 3×3 rotation matrix.',
      'The frame axes, the positive rotation sense, and the cross-product direction.',
      'The joint limits, the reachable workspace, and the task space.',
      'The mass, the inertia tensor, and the centre of gravity of a moving robot link.',
    ],
    answer: 1,
  },
  'Q-L2-18': {
    options: [
      'R_ba = R_abᵀ, because the inverse of a rotation matrix is its transpose.',
      'R_ba = R_ab, because the rotation is the same when viewed from either frame.',
      'R_ba = −R_ab, because reversing the frame reverses the axis directions.',
      'R_ba = R_ab², because reversing the frame applies the same rotation twice.',
    ],
    answer: 0,
  },
  'Q-L2-19': {
    options: [
      'Pre-multiplication rotates about the body axes; post-multiplication about the space axes.',
      'Both orders produce the same rotation because 3D rotations commute.',
      'Pre-multiplication rotates about the space axes; post-multiplication about the body axes.',
      'Pre-multiplication translates the body; post-multiplication rotates the body.',
    ],
    answer: 2,
  },
  'Q-L2-20': {
    options: [
      'RᵀR = I, because orthonormal columns alone do not fix handedness.',
      'det R = +1, because a reflection has determinant −1.',
      'All entries lie between −1 and 1, because rotations are bounded.',
      'R = Rᵀ, because every valid rotation matrix is symmetric.',
    ],
    answer: 1,
  },
  'Q-L2-21': {
    options: [
      'The negative quaternion is invalid and must always be discarded.',
      'q and −q differ by a 180° rotation about the x-axis of the frame.',
      'Only the scalar part changes sign, so the represented rotation angle doubles.',
      'The quaternion double-covers SO(3): q and −q encode the same orientation.',
    ],
    answer: 3,
  },
  'Q-L2-22': {
    options: [
      'Because the rotation axis can be either ŝ or −ŝ at 180°, giving the same matrix.',
      'Because the determinant of the matrix becomes zero when the angle reaches θ = π.',
      'Because the trace is undefined at θ = π for every rotation matrix.',
      'Because every rotation by θ = π is equal to the identity matrix.',
    ],
    answer: 0,
  },
  'Q-L2-24': {
    options: [
      'The x rotation R_x(γ), because matrix multiplication acts from the right.',
      'The y rotation R_y(β), because it is the middle factor in the product.',
      'The z rotation R_z(α), because it is written first in the product.',
      'All three simultaneously, because rotations about different axes commute.',
    ],
    answer: 0,
  },

  /* ---------------- L3: rigid motions ---------------- */
  'Q-L3-20': {
    options: [
      '[[R, 0], [0, R]], which applies R to both the angular and linear parts.',
      '[[R, 0], [[p]R, R]], which includes the moment arm of the translation.',
      '[[R, p], [0, 1]], which is the ordinary 4×4 homogeneous transform.',
      '[[R, [p]], [0, R]], which puts the skew matrix in the lower right block.',
    ],
    answer: 1,
  },
  'Q-L3-21': {
    options: [
      'V_s = Ad_{T⁻¹} V_b, because the inverse transform changes frames.',
      'V_s = T V_b, because a homogeneous transform maps twist vectors directly.',
      'V_s = Ad_T V_b, where T = T_sb, because the adjoint changes frames.',
      'V_s = V_b for every pose, because a twist is frame-independent.',
    ],
    answer: 2,
  },
  'Q-L3-23': {
    options: [
      'A pure rotation about the screw axis, because its pitch is exactly zero.',
      'A helical motion with zero pitch, because translation dominates.',
      'No motion at all, because an infinite pitch is undefined.',
      'A pure translation along the screw axis, because no rotation occurs.',
    ],
    answer: 3,
  },
  'Q-L3-24': {
    options: [
      'A screw with ω = 0, v = p/‖p‖ and θ = ‖p‖.',
      'A screw axis with ω = p/‖p‖, v = 0 and θ = ‖p‖.',
      'The identity screw with ω = 0, v = 0 and θ = 0.',
      'A rotation about p by 180°, with θ = π.',
    ],
    answer: 0,
  },
  'Q-L3-25': {
    options: [
      'It packages angular and linear velocity, and it transforms with the ordinary adjoint.',
      'It packages a moment and a force, and transforms with the inverse-transpose adjoint.',
      'It is a 4×4 homogeneous transform that encodes a rigid-body pose in SE(3).',
      'It is the same as a twist, but expressed with different physical units.',
    ],
    answer: 1,
  },
  'Q-L3-26': {
    options: [
      'The absolute position of every point in the space frame.',
      'The velocity of every point of the moving body.',
      'Distances between points and angles between vectors.',
      'The coordinate values of every point in every frame.',
    ],
    answer: 2,
  },

  /* ---------------- L4: forward kinematics ---------------- */
  'Q-L4-01': {
    options: [
      'The study of forces and torques that cause motion in robot mechanisms.',
      'The study of electrical circuits and sensors used in robots.',
      'The study of materials and manufacturing methods for robots.',
      'The study of motion without considering the forces that cause it.',
    ],
    answer: 3,
  },
  'Q-L4-04': {
    options: [
      'Euler-angle form and unit-quaternion form.',
      'Space/base form and body/end-effector form.',
      'Denavit–Hartenberg form and URDF form.',
      'Static form and dynamic form of the same mechanism.',
    ],
    answer: 1,
  },
  'Q-L4-10': {
    options: [
      'URDF only supports revolute and prismatic joint types.',
      'URDF has no concept of rigid links, only of joint axes and origins.',
      'URDF cannot store the joint axes and origins needed for a loop.',
      'URDF is a tree of links and joints and cannot encode closed loops.',
    ],
    answer: 3,
  },
  'Q-L4-16': {
    options: [
      'The current position and orientation of the end-effector.',
      'The mass, centre of mass and full inertia tensor of the child link.',
      'The pose of the child link frame relative to the parent at zero.',
      'The maximum velocity and effort that the joint can deliver.',
    ],
    answer: 2,
  },
  'Q-L4-17': {
    options: [
      'continuous, because it rotates without joint limits.',
      'revolute, because it rotates but has finite joint limits.',
      'prismatic, because it translates along a fixed axis.',
      'fixed, because it holds two links rigidly together.',
    ],
    answer: 0,
  },
  'Q-L4-18': {
    options: [
      'Because PoE ignores the individual joint axes and uses only the link lengths and offsets.',
      'Because PoE places each joint axis in the base or tool frame at zero, needing no link frames.',
      'Because DH is only valid for planar robots with revolute joints and rigid links, not spatial arms.',
      'Because PoE needs fewer joints than DH for the same physical robot arm geometry.',
    ],
    answer: 1,
  },
  'Q-L4-20': {
    options: [
      'Nothing is wrong at all; URDF supports arbitrary closed kinematic loops.',
      'The loop affects only the visual meshes and not the underlying kinematics.',
      'URDF can represent closed loops, but only when all joints are revolute.',
      'URDF represents a tree, so it cannot encode a loop; the file is invalid.',
    ],
    answer: 3,
  },
  'Q-L4-23': {
    options: [
      'Mass m, inertia I, centre of mass c, friction f.',
      'Position x, position y, position z, orientation θ.',
      'Link length a, link twist α, link offset d, joint angle θ.',
      'Screw axis ŝ, axis point q, screw pitch h, and joint angle θ.',
    ],
    answer: 2,
  },
  'Q-L4-24': {
    options: [
      'The mass, the inertia tensor, and the pose of the centre of mass.',
      'The joint limits, the joint axis, and the joint damping.',
      'The visual mesh, the collision mesh, and their colours.',
      'The screw axis, the zero configuration, and the tool offset transform.',
    ],
    answer: 0,
  },
});
