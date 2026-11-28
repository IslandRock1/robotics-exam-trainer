/* Quiz option rebalances for L1-L4. */
window.QUIZ_OPTION_REWRITES = window.QUIZ_OPTION_REWRITES || {};
Object.assign(window.QUIZ_OPTION_REWRITES, {
  /* ---------------- L1: configuration space ---------------- */
  'Q-L1-01': {
    options: [
      'A link is a rigid body; a joint connects two links and permits all relative motion.',
      'A link is a rigid body; a joint connects two links and constrains their relative motion.',
      'A link is a connection between bodies; a joint is a rigid body that transmits force.',
      'A link is a rigid body; a joint is an actuator that drives one link relative to another.',
    ],
    answer: 1,
  },
  'Q-L1-02': {
    options: [
      'The pose of the end-effector, including its position and orientation.',
      'The set of all possible mechanism designs and their link dimensions.',
      'A complete specification of the position of every point.',
      'The number of independent actuators required to move the robot.',
    ],
    answer: 2,
  },
  'Q-L1-03': {
    options: [
      'The smallest number of real coordinates needed to specify a configuration.',
      'The number of motors that are switched on during a robot motion.',
      'The number of rigid links that make up the whole robot mechanism.',
      'The maximum payload divided by the maximum reach of the fully extended arm.',
    ],
    answer: 0,
  },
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
  'Q-L1-08': {
    options: [
      'A 2R arm with a straight elbow, where the tip cannot move radially inward.',
      'A prismatic joint at its end stop, where all further motion is blocked by the hard stop.',
      'A 7R arm with more joints than task dimensions, so the Jacobian is rectangular.',
      'Latitude/longitude at the North Pole, where longitude is undefined and rates blow up.',
    ],
    answer: 3,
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
  'Q-L1-10': {
    options: [
      'The set of all control inputs that keep the robot stable.',
      'The set of all robot mechanism designs that satisfy the given task.',
      'The set of end-effector poses that the robot can actually reach.',
      'The space of joint torques available at the end-effector.',
    ],
    answer: 2,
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
  'Q-L1-14': {
    options: [
      'Because the links bend slightly, so the mechanism is not truly rigid.',
      'Because the mechanism is spatial, so the planar Grübler count does not apply at all.',
      'Because there are more actuators than degrees of freedom in the linkage.',
      'Because one joint constraint is redundant, so the constraints are not independent.',
    ],
    answer: 3,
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
  'Q-L2-02': {
    options: [
      'To turn a cross product into a matrix multiplication, [ω]p = ω × p.',
      'To invert a rotation matrix without computing its matrix transpose.',
      'To compute the determinant of a 4×4 homogeneous transform.',
      'To convert a unit quaternion into three Euler angles.',
    ],
    answer: 0,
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
  'Q-L2-04': {
    options: [
      'Rᵀ = R and R² = I for every rotation matrix in SO(3).',
      'RᵀR = I, so R⁻¹ = Rᵀ, and the columns are orthonormal.',
      'RᵀR = 0 for every rotation, because the axes are independent.',
      'Only planar rotations are orthogonal; spatial rotations are not.',
    ],
    answer: 1,
  },
  'Q-L2-05': {
    options: [
      'Translate a point, scale a vector, shear a rigid body in three-dimensional space.',
      'Measure force, measure torque, measure the mechanical power.',
      'Represent an orientation, change a reference frame, rotate a vector or frame.',
      'Solve inverse kinematics, compute dynamics, plan a trajectory.',
    ],
    answer: 2,
  },
  'Q-L2-06': {
    options: [
      'Rotation matrix, Jacobian matrix, Hessian matrix, and gradient of a scalar field',
      'Rotation matrix, axis-angle coordinates, Euler angles, unit quaternion',
      'Euler angles, homogeneous transform, wrench vector, twist vector',
      'Quaternion, skew-symmetric matrix, identity matrix, zero matrix',
    ],
    answer: 1,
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
  'Q-L2-08': {
    options: [
      'R_ab R_cd = R_ac for any choice of intermediate frames b and c.',
      'R_ab + R_bc = R_ac for all compatible frames a, b and c.',
      'R_ab R_bc = R_ac and R_ab p_b = p_a, with matching subscripts.',
      'R_ab p_a = p_b for every vector p and every pair of frames.',
    ],
    answer: 2,
  },
  'Q-L2-09': {
    options: [
      'The three Euler angles (α, β, γ) taken in ZYX order.',
      'The vector ω̂θ, where ω̂ is the unit axis and θ is the angle.',
      'The four components of a unit quaternion q = (q₀, q₁, q₂, q₃).',
      'The translation vector p of a homogeneous transform.',
    ],
    answer: 1,
  },
  'Q-L2-10': {
    options: [
      'It integrates a constant angular velocity to produce a rotation matrix.',
      'It converts a rotation matrix into three Euler angles in the ZYX convention.',
      'It computes the determinant and trace of a rotation matrix.',
      'It translates a vector along the instantaneous rotation axis.',
    ],
    answer: 0,
  },
  'Q-L2-11': {
    options: [
      'It squares the rotation matrix to double the rotation angle.',
      'It converts a quaternion into a homogeneous transform.',
      'It computes the angular velocity by differentiating R.',
      'It converts a rotation matrix to an axis-angle pair.',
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
  'Q-L2-13': {
    options: [
      'The robot physically loses one degree of freedom at gimbal lock.',
      'The rotation matrix itself becomes singular and can no longer be inverted at all.',
      'One orientation freedom is lost in the coordinates; α and γ are not unique.',
      'The unit quaternion norm becomes zero exactly at the singularity.',
    ],
    answer: 2,
  },
  'Q-L2-15': {
    options: [
      'Because they are always equal to the Euler angles divided by two.',
      'Because they use only three components and no trigonometric functions.',
      'Because they form a minimal three-parameter representation of SO(3).',
      'Because they use four numbers with one constraint and no gimbal lock.',
    ],
    answer: 3,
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
  'Q-L3-01': {
    options: [
      'Euler angles, unit quaternion, and rotation matrix with no position vector at all.',
      'Rotation matrix plus position vector, homogeneous transform, screw coordinates.',
      'Joint angles, joint velocities, and joint torques of the robot.',
      'Position vector, velocity vector, and force vector of the tool.',
    ],
    answer: 1,
  },
  'Q-L3-02': {
    options: [
      'A 4×4 matrix [[R, p], [0, 1]] with R ∈ SO(3) and p ∈ R³.',
      'A 3×3 rotation matrix that describes orientation only.',
      'A 6×6 adjoint matrix that transforms twists between frames.',
      'A four-vector quaternion that represents orientation only.',
    ],
    answer: 0,
  },
  'Q-L3-04': {
    options: [
      'Measure force, measure torque, measure mechanical power at a robot joint.',
      'Compute mass, inertia tensor, and friction of a robot link.',
      'Represent a pose, change a reference frame, displace a vector or frame.',
      'Plan a path, avoid an obstacle, generate a joint trajectory.',
    ],
    answer: 2,
  },
  'Q-L3-05': {
    options: [
      'Translate first in the parent frame, then rotate about the new body axis direction.',
      'Rotate and translate simultaneously, because the order does not matter.',
      'Translate first in the body frame, then rotate about the parent axis.',
      'Rotate first about the parent-frame axis, then translate in the parent frame.',
    ],
    answer: 3,
  },
  'Q-L3-06': {
    options: [
      'Every rotation matrix has determinant one and orthonormal columns.',
      'Every rigid-body displacement is a rotation and translation about a screw axis.',
      'Every twist is a pure translation along its instantaneous screw axis.',
      'Every homogeneous transform is a pure rotation about the origin of the space frame.',
    ],
    answer: 1,
  },
  'Q-L3-07': {
    options: [
      'A pure translation; q is the start point, ŝ is the end point, and h is the total vertical height.',
      'A joint type; q is the joint angle, ŝ is the link length, h is the offset.',
      'A rotation about an axis plus translation along it; q is a point, ŝ a direction, h the pitch.',
      'A wrench; q is the force magnitude, ŝ is the moment arm, h is the power.',
    ],
    answer: 2,
  },
  'Q-L3-08': {
    options: [
      'The angular part ω of the body twist V = (ω, v).',
      'The inverse of the rotation block R of a transform T.',
      'The translation p of a homogeneous transform in every case.',
      'The linear part v of the screw axis S = (ŝ, v).',
    ],
    answer: 3,
  },
  'Q-L3-09': {
    options: [
      'The axial term hŝθ̇, which points along the screw axis.',
      'The tangential term −ŝθ̇ × q, which is perpendicular to the axis.',
      'The radial term q × ŝθ̇, which points toward the axis.',
      'The translational term θ̇q, which points from the origin to q.',
    ],
    answer: 0,
  },
  'Q-L3-10': {
    options: [
      'The three Euler angles (α, β, γ) taken in the standard ZYX convention.',
      'The six-vector Sθ, where S is a screw axis and θ is the distance.',
      'The four components of a unit quaternion and a scalar time.',
      'The 4×4 homogeneous transform T itself, without any exponent.',
    ],
    answer: 1,
  },
  'Q-L3-11': {
    options: [
      'It converts a homogeneous transform into three Euler angles.',
      'It computes the inverse of a homogeneous transform in SE(3).',
      'It maps a screw axis and distance to a homogeneous transform T = e^{[S]θ}.',
      'It multiplies two rotation matrices together to compose their separate rotations.',
    ],
    answer: 2,
  },
  'Q-L3-12': {
    options: [
      'It converts a rotation matrix into a unit quaternion.',
      'It differentiates a transform to obtain a body twist.',
      'It computes the determinant of a 4×4 homogeneous transformation matrix.',
      'It takes T ∈ SE(3) and returns a screw axis S and distance θ.',
    ],
    answer: 3,
  },
  'Q-L3-13': {
    options: [
      'A six-vector packaging angular and linear velocity.',
      'A 4×4 pose matrix with rotation and translation.',
      'A scalar joint angle measured about a fixed rotational axis.',
      'A six-vector packaging a physical force and its moment.',
    ],
    answer: 0,
  },
  'Q-L3-14': {
    options: [
      'Inverting a rotation matrix by taking the transpose of its matrix block.',
      'Changing the frame of a twist and expressing screw axes or Jacobians.',
      'Computing the determinant of a 6×6 matrix in closed form.',
      'Converting a force vector into a position vector in space.',
    ],
    answer: 1,
  },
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
  'Q-L4-02': {
    options: [
      'Finding the end-effector pose from the given joint positions.',
      'Finding the joint angles that achieve a desired end-effector pose.',
      'Finding the joint forces and torques from the tool motion.',
      'Finding the mass matrix and inertia of the robot links.',
    ],
    answer: 0,
  },
  'Q-L4-03': {
    options: [
      'Euler angles and unit quaternions for orientation representation.',
      'The Jacobian matrix and the Hessian matrix of the robot.',
      'Denavit–Hartenberg parameters and the Product of Exponentials.',
      'Newton–Euler dynamics and Lagrangian dynamics formulations.',
    ],
    answer: 2,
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
  'Q-L4-05': {
    options: [
      'The mass matrix, the Jacobian matrix, and the inertia tensor of the links.',
      'The DH parameter table, the URDF file, and the visual mesh files.',
      'The motor torques, the gear ratios, and the friction coefficients.',
      'The zero-configuration pose M, the screw axes S_i, and the joint values θ.',
    ],
    answer: 3,
  },
  'Q-L4-06': {
    options: [
      'Because M and the screw axes are defined there as a common reference.',
      'Because it is always the robot’s physical shipping and rest pose.',
      'Because the robot is always at a kinematic singularity in that particular pose.',
      'Because it is the only pose where the Jacobian is invertible.',
    ],
    answer: 0,
  },
  'Q-L4-07': {
    options: [
      'A Python library used for numerical inverse kinematics solver implementations.',
      'A binary file format for storing motor torque and speed curves.',
      'An XML format used by ROS to describe a robot’s links, joints and geometry.',
      'A mathematical proof of the Product of Exponentials formula.',
    ],
    answer: 2,
  },
  'Q-L4-09': {
    options: [
      'B_i = [Ad_M]S_i, because the body screws use M directly.',
      'B_i = [Ad_{M⁻¹}]S_i, because the body screws use the inverse of M.',
      'B_i = M S_i, because a transform multiplies a screw directly.',
      'B_i = S_i M⁻¹, because the inverse transform acts on the right-hand side.',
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
