/* Extra cards, quizzes and oral questions added in the Arena branch.

   These are the items that did not exist in newdaynewslay's fork. They are kept
   in a separate file so his per-lecture files can stay verbatim.

   Intentionally left out (his fork merged/removed them):
     cards: L5-21
     quiz:  Q-L5-09, Q-L5-11
*/

/* ---------------- L1 ---------------- */

window.CARDS.push(
  {
    "id": "L1-35",
    "lecture": "L1",
    "section": "L1.3",
    "type": "basic",
    "difficulty": 1,
    "front": "What is the C-space of a point constrained to the surface of a sphere?",
    "back": "<p><strong>S²</strong>, the two-dimensional surface of a sphere.</p>",
    "explanation": "Latitude and longitude are local coordinates on S², but they are singular at the poles. The sphere itself is smooth.",
    "tags": [
      "topology"
    ],
    "source": "Ch. 2.3.1"
  },
  {
    "id": "L1-36",
    "lecture": "L1",
    "section": "L1.2",
    "type": "basic",
    "difficulty": 2,
    "front": "Why is a helical joint 1 DOF while a cylindrical joint is 2 DOF?",
    "back": "<p>A <strong>helical joint</strong> couples rotation and translation through the screw pitch, so one input fixes both motions. A <strong>cylindrical joint</strong> allows independent sliding and spinning about the same axis, so it needs two inputs.</p>",
    "explanation": "The word “independent” is the key: two independent motions mean 2 DOF.",
    "tags": [
      "joints"
    ],
    "source": "Ch. 2.2.1; Table 2.1"
  },
  {
    "id": "L1-37",
    "lecture": "L1",
    "section": "L1.3",
    "type": "basic",
    "difficulty": 1,
    "front": "What is the C-space of a rigid body moving in the plane?",
    "back": "<p><span class=\"math\">R² × S¹</span>: two translations (x, y) and one rotation θ.</p>",
    "explanation": "The translation part is a plane and the orientation part is a circle, so the product is a cylinder-like three-dimensional space.",
    "tags": [
      "topology"
    ],
    "source": "Ch. 2.3.1"
  }
);

window.QUIZ.push(
  {
    "id": "Q-L1-15",
    "lecture": "L1",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which statement correctly distinguishes a helical joint from a cylindrical joint?",
    "options": [
      "A helical joint has 2 DOF because its rotation and translation are independent; a cylindrical joint has 1 DOF.",
      "A helical joint has 1 DOF because its axis is fixed; a cylindrical joint has 2 DOF because its axis can translate.",
      "A helical joint has 1 DOF because the pitch couples rotation to translation; a cylindrical joint has 2 independent DOF.",
      "A helical joint has 2 DOF because the screw pitch is variable; a cylindrical joint has 1 DOF because it is a screw joint."
    ],
    "answer": 2,
    "explanation": "The helical (screw) joint couples rotation and translation through the pitch, so one input determines both. The cylindrical joint allows independent sliding and spinning about the same axis, so it has 2 DOF.",
    "source": "Ch. 2.2.1; Table 2.1"
  },
  {
    "id": "Q-L1-16",
    "lecture": "L1",
    "type": "numeric",
    "difficulty": 2,
    "question": "A planar mechanism has N = 7 links including ground, J = 8 joints, and every joint has 1 DOF. Compute its DOF.",
    "numeric": {
      "value": 2,
      "tolerance": 0.01
    },
    "explanation": "dof = 3(7 − 1 − 8) + 8 = 3(−2) + 8 = 2. The mechanism has two independent inputs.",
    "source": "Proposition 2.2"
  },
  {
    "id": "Q-L1-17",
    "lecture": "L1",
    "type": "numeric",
    "difficulty": 2,
    "question": "A spatial mechanism has N = 7 links including ground, J = 7 joints, and every joint has 1 DOF. Compute its DOF.",
    "numeric": {
      "value": 1,
      "tolerance": 0.01
    },
    "explanation": "dof = 6(7 − 1 − 7) + 7 = 6(−1) + 7 = 1. This is a one-DOF spatial closed chain under the generic independent-constraint assumption.",
    "source": "Proposition 2.2"
  },
  {
    "id": "Q-L1-18",
    "lecture": "L1",
    "type": "mcq",
    "difficulty": 1,
    "question": "A point is constrained to move on the surface of a sphere. What is its configuration space?",
    "options": [
      "R²",
      "S²",
      "T²",
      "R³"
    ],
    "answer": 1,
    "explanation": "The surface of a sphere is two-dimensional and has the topology S². Two angles such as latitude and longitude are an explicit local representation, but they are singular at the poles.",
    "source": "Ch. 2.3.1"
  },
  {
    "id": "Q-L1-19",
    "lecture": "L1",
    "type": "mcq",
    "difficulty": 2,
    "question": "The course represents orientation by a 3×3 matrix R with RᵀR = I and det R = 1. Why is this an implicit rather than an explicit representation?",
    "options": [
      "Because it stores exactly three Euler angles and therefore needs no additional constraints at all.",
      "Because it stores nine numbers with six constraints instead of three independent ones.",
      "Because it also stores the translation of the body in the same 4×4 matrix.",
      "Because it uses four quaternion components with a single unit-norm constraint."
    ],
    "answer": 1,
    "explanation": "An implicit representation embeds the space in a higher-dimensional Euclidean space and imposes constraints. A rotation matrix has nine entries but only three independent ones; orthonormality and det R = 1 encode the constraints.",
    "source": "Ch. 2.3.2"
  },
  {
    "id": "Q-L1-20",
    "lecture": "L1",
    "type": "mcq",
    "difficulty": 1,
    "question": "What is the configuration space of a rigid body moving in the plane?",
    "options": [
      "R² × S¹, because it has two translations and one rotation.",
      "R², because the body can translate in two independent directions.",
      "S¹, because the body has one rotational degree of freedom.",
      "R³ × S² × S¹, because it has three translations and three rotations."
    ],
    "answer": 0,
    "explanation": "A planar rigid body needs two translations (x, y) and one rotation θ. The translations form R² and the angle forms S¹, so the C-space is R² × S¹.",
    "source": "Ch. 2.3.1"
  },
  {
    "id": "Q-L1-21",
    "lecture": "L1",
    "type": "mcq",
    "difficulty": 2,
    "question": "A spray-painting task cares about the nozzle position and the direction of the spray, but not rotation about the spray axis. Which task space fits this task?",
    "options": [
      "R², because the nozzle always moves over a flat horizontal work surface.",
      "R³, because only the nozzle position matters for the task.",
      "R³ × S², because position and spray direction matter but spin does not.",
      "SE(3), because the nozzle has a full position and orientation."
    ],
    "answer": 2,
    "explanation": "The nozzle position needs three coordinates in R³, and the spray direction is a point on the unit sphere S². The ignored spin about the spray axis is why the task space is five-dimensional rather than six-dimensional.",
    "source": "Example 2.10; Ch. 2.5"
  },
  {
    "id": "Q-L1-22",
    "lecture": "L1",
    "type": "mcq",
    "difficulty": 2,
    "question": "A spherical joint connects two spatial links. How many independent constraints does it impose?",
    "options": [
      "1",
      "2",
      "3",
      "5"
    ],
    "answer": 2,
    "explanation": "A free spatial body has 6 DOF. A spherical joint allows three independent rotations about a common point, so it removes the three translations and leaves 3 DOF: 6 − 3 = 3 constraints.",
    "source": "Ch. 2.2.1; Table 2.1"
  },
  {
    "id": "Q-L1-23",
    "lecture": "L1",
    "type": "mcq",
    "difficulty": 3,
    "question": "Grübler’s formula gives the Delta robot 15 DOF, yet its platform has only 3 translational DOF. Why?",
    "options": [
      "Because Grübler’s formula is invalid for every parallel mechanism.",
      "Because the platform truly has 15 DOF, but only 3 of them are actually actuated.",
      "Because the base and ground links were counted twice in the formula.",
      "Because the extra 12 DOF are internal torsions that do not move the platform."
    ],
    "answer": 3,
    "explanation": "The mechanism genuinely has 15 mathematical DOF, but the parallelogram legs allow internal twisting that leaves the platform parallel to the base. Only three of the freedoms produce useful platform translation.",
    "source": "Example 2.7"
  },
  {
    "id": "Q-L1-24",
    "lecture": "L1",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which pair of configuration spaces has the same dimension but different topology?",
    "options": [
      "R¹ and R², because both are flat Euclidean spaces with different dimensions.",
      "S¹ × S¹ and S², because both are two-dimensional but differ in connectivity.",
      "R² and R², because both are planes with the same dimension and shape.",
      "S² and R³, because both can be embedded in three-dimensional space."
    ],
    "answer": 1,
    "explanation": "The torus S¹ × S¹ and the sphere S² are both two-dimensional, but the torus has a hole and is not simply connected, while the sphere is simply connected. Dimension alone does not determine topology.",
    "source": "Ch. 2.3.1"
  }
);

window.ORAL.push(
  {
    "id": "O-L1-13",
    "lecture": "L1",
    "topic": "DOF analysis",
    "difficulty": 2,
    "time": 90,
    "projectLink": false,
    "question": "How would you determine the DOF of an unfamiliar mechanism, and how would you check that the answer is trustworthy?",
    "modelAnswer": "<p>First identify every link, including ground, and every joint. Classify each joint and write down its number of freedoms. Decide whether the mechanism is genuinely planar (m = 3) or spatial (m = 6), then apply Grübler’s formula dof = m(N − 1 − J) + Σ fᵢ. To check the result, look for redundant constraints, special geometry such as parallelogram linkages, and internal freedoms that do not affect the task. Compare the count with the number of independent inputs the mechanism actually needs, and if possible verify the motion physically or with a simulation.</p>",
    "rubric": [
      "Counts links including ground",
      "Classifies joints and their freedoms",
      "Chooses m = 3 or m = 6 correctly",
      "Checks redundant constraints or special geometry",
      "Interprets the result physically"
    ],
    "followups": [
      {
        "q": "What would make you distrust a Grübler result?",
        "a": "A result of zero or a negative number for a mechanism that visibly moves, or a count that disagrees with the number of independent inputs. That suggests redundant constraints or a special geometry."
      },
      {
        "q": "How does the Delta robot illustrate the difference between mathematical and task DOF?",
        "a": "Grübler counts 15 mathematical DOF, but 12 are internal torsions of the parallelogram legs; the platform has only the 3 translational DOF useful for the task."
      }
    ],
    "source": "Ch. 2.2; Examples 2.6–2.7"
  }
);

/* ---------------- L2 ---------------- */

window.CARDS.push(
  {
    "id": "L2-35",
    "lecture": "L2",
    "section": "L2.5",
    "type": "basic",
    "difficulty": 2,
    "front": "What is the double cover of unit quaternions?",
    "back": "<p>The quaternions <span class=\"math\">q</span> and <span class=\"math\">−q</span> represent the same rotation. The unit quaternion therefore covers SO(3) twice.</p>",
    "explanation": "When interpolating, flip the sign so the dot product with the previous quaternion is non-negative; that selects the shorter arc.",
    "tags": [
      "quaternion"
    ],
    "source": "App. B.3"
  },
  {
    "id": "L2-36",
    "lecture": "L2",
    "section": "L2.3",
    "type": "basic",
    "difficulty": 2,
    "front": "How are the space and body angular velocities related to Ṙ?",
    "back": "<p><span class=\"math\">Ṙ = [ω_s]R</span> and <span class=\"math\">[ω_b] = RᵀṘ</span>, so <span class=\"math\">ω_s = Rω_b</span>.</p>",
    "explanation": "The space angular velocity is expressed in the fixed frame; the body angular velocity is expressed in the moving body frame.",
    "tags": [
      "angular velocity"
    ],
    "source": "Ch. 3.2.2"
  },
  {
    "id": "L2-37",
    "lecture": "L2",
    "section": "L2.4",
    "type": "basic",
    "difficulty": 2,
    "front": "How do you find the rotation angle from the trace of a rotation matrix?",
    "back": "<p><span class=\"math\">cos θ = (tr R − 1) / 2</span>, with <span class=\"math\">θ ∈ [0, π]</span>.</p>",
    "explanation": "The trace determines the angle but not the axis. Once θ is known and θ is not 0 or π, the axis follows from R − Rᵀ = 2 sin θ [ω̂].",
    "tags": [
      "rotation",
      "trace"
    ],
    "source": "Ch. 3.2.3.3"
  }
);

window.QUIZ.push(
  {
    "id": "Q-L2-16",
    "lecture": "L2",
    "type": "numeric",
    "difficulty": 2,
    "question": "A rotation matrix has trace tr R = 0. What is its rotation angle θ ∈ [0, π] in degrees?",
    "numeric": {
      "value": 120,
      "tolerance": 0.1,
      "unit": "°"
    },
    "explanation": "tr R = 1 + 2 cos θ, so 0 = 1 + 2 cos θ gives cos θ = −1/2 and θ = 120°.",
    "source": "Ch. 3.2.3.3"
  },
  {
    "id": "Q-L2-17",
    "lecture": "L2",
    "type": "numeric",
    "difficulty": 2,
    "question": "For ω = (1, 2, 3), what is the entry in the second row and third column of the skew-symmetric matrix [ω]?",
    "numeric": {
      "value": -1,
      "tolerance": 0.01
    },
    "explanation": "[ω] = [[0, −3, 2], [3, 0, −1], [−2, 1, 0]]. The (2,3) entry is −ω₁ = −1.",
    "source": "Ch. 3.2.2"
  },
  {
    "id": "Q-L2-18",
    "lecture": "L2",
    "type": "mcq",
    "difficulty": 1,
    "question": "If R_ab is the orientation of frame b relative to frame a, what is R_ba?",
    "options": [
      "R_ba = R_abᵀ, because the inverse of a rotation matrix is its transpose.",
      "R_ba = R_ab, because the rotation is the same when viewed from either frame.",
      "R_ba = −R_ab, because reversing the frame reverses the axis directions.",
      "R_ba = R_ab², because reversing the frame applies the same rotation twice."
    ],
    "answer": 0,
    "explanation": "For a rotation matrix, the inverse is the transpose: R_ba = R_ab⁻¹ = R_abᵀ. This is the subscript cancellation rule with R_ab R_ba = R_aa = I.",
    "source": "Ch. 3.2.1"
  },
  {
    "id": "Q-L2-19",
    "lecture": "L2",
    "type": "mcq",
    "difficulty": 2,
    "question": "A body orientation is R_sb. What is the difference between pre-multiplying by a rotation R and post-multiplying by R?",
    "options": [
      "Pre-multiplication rotates about the body axes; post-multiplication about the space axes.",
      "Both orders produce the same rotation because 3D rotations commute.",
      "Pre-multiplication rotates about the space axes; post-multiplication about the body axes.",
      "Pre-multiplication translates the body; post-multiplication rotates the body."
    ],
    "answer": 2,
    "explanation": "R R_sb is a space-frame rotation, while R_sb R is a body-frame rotation. In three dimensions the order matters because rotations do not commute.",
    "source": "Ch. 3.2.1"
  },
  {
    "id": "Q-L2-20",
    "lecture": "L2",
    "type": "mcq",
    "difficulty": 2,
    "question": "A matrix has orthonormal columns. Which additional condition makes it a rotation matrix rather than a reflection?",
    "options": [
      "RᵀR = I, because orthonormal columns alone do not fix handedness.",
      "det R = +1, because a reflection has determinant −1.",
      "All entries lie between −1 and 1, because rotations are bounded.",
      "R = Rᵀ, because every valid rotation matrix is symmetric."
    ],
    "answer": 1,
    "explanation": "Orthonormal columns give RᵀR = I, but an orthogonal matrix can have determinant −1, which is a reflection. A rotation must have det R = +1.",
    "source": "Ch. 3.2.1"
  },
  {
    "id": "Q-L2-21",
    "lecture": "L2",
    "type": "mcq",
    "difficulty": 2,
    "question": "What does it mean that a unit quaternion and its negative represent the same rotation?",
    "options": [
      "The negative quaternion is invalid and must always be discarded.",
      "q and −q differ by a 180° rotation about the x-axis of the frame.",
      "Only the scalar part changes sign, so the represented rotation angle doubles.",
      "The quaternion double-covers SO(3): q and −q encode the same orientation."
    ],
    "answer": 3,
    "explanation": "The unit quaternion is a four-parameter double cover of SO(3). Both signs give the same rotation matrix, which is why interpolation must choose the sign that gives the shorter arc.",
    "source": "App. B.3"
  },
  {
    "id": "Q-L2-22",
    "lecture": "L2",
    "type": "mcq",
    "difficulty": 3,
    "question": "Why is the matrix logarithm of a rotation not unique when θ = π?",
    "options": [
      "Because the rotation axis can be either ŝ or −ŝ at 180°, giving the same matrix.",
      "Because the determinant of the matrix becomes zero when the angle reaches θ = π.",
      "Because the trace is undefined at θ = π for every rotation matrix.",
      "Because every rotation by θ = π is equal to the identity matrix."
    ],
    "answer": 0,
    "explanation": "At θ = π, a rotation by +π about ŝ equals a rotation by +π about −ŝ. The axis is therefore ambiguous. At θ = 0 the axis is arbitrary altogether.",
    "source": "Ch. 3.2.3.3"
  },
  {
    "id": "Q-L2-23",
    "lecture": "L2",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which equation relates the derivative of a rotation matrix to the space-frame angular velocity ω_s?",
    "options": [
      "Ṙ = R[ω_s]",
      "Ṙ = [ω_s]R",
      "Ṙ = [ω_s] + R",
      "Ṙ = Rᵀ[ω_s]"
    ],
    "answer": 1,
    "explanation": "Ṙ = [ω_s]R expresses the angular velocity in the fixed space frame. The body-frame version is [ω_b] = RᵀṘ, or Ṙ = R[ω_b].",
    "source": "Ch. 3.2.2"
  },
  {
    "id": "Q-L2-24",
    "lecture": "L2",
    "type": "mcq",
    "difficulty": 2,
    "question": "For R = R_z(α)R_y(β)R_x(γ), which elementary rotation is applied first when R acts on a vector?",
    "options": [
      "The x rotation R_x(γ), because matrix multiplication acts from the right.",
      "The y rotation R_y(β), because it is the middle factor in the product.",
      "The z rotation R_z(α), because it is written first in the product.",
      "All three simultaneously, because rotations about different axes commute."
    ],
    "answer": 0,
    "explanation": "Matrix multiplication acts from the right: R v = R_z(R_y(R_x v)). The x rotation is applied first, then y, then z. This is the ZYX convention.",
    "source": "App. B.1"
  },
  {
    "id": "Q-L2-25",
    "lecture": "L2",
    "type": "numeric",
    "difficulty": 2,
    "question": "R = R_x(90°). What is the z-component of R(0, 1, 0)ᵀ?",
    "numeric": {
      "value": 1,
      "tolerance": 0.01
    },
    "explanation": "A 90° rotation about x maps ŷ to ẑ, so R(0, 1, 0)ᵀ = (0, 0, 1)ᵀ. The z-component is 1.",
    "source": "Ch. 3.1–3.2"
  }
);

window.ORAL.push(
  {
    "id": "O-L2-13",
    "lecture": "L2",
    "topic": "Rotation representations",
    "difficulty": 2,
    "time": 90,
    "projectLink": true,
    "question": "How do the main representations of rotation relate, and how would you choose one for a given task?",
    "modelAnswer": "<p>The main representations are rotation matrices, axis–angle or exponential coordinates, Euler angles and roll–pitch–yaw, and unit quaternions, with Cayley–Rodrigues as another option. A rotation matrix is the computational workhorse because composition and vector rotation are matrix products and it has no representational singularity, but it uses nine numbers with constraints. Axis–angle is intuitive and compact, with singularities at θ = 0 and θ = π. Euler angles and RPY are human-readable and common in URDF, but they suffer gimbal lock. Unit quaternions are compact, compose well and are popular for interpolation, but they double-cover SO(3) and are less intuitive. I would use matrices for the core math and conversions, Euler/RPY at input/output boundaries, and quaternions for interpolation or storage.</p>",
    "rubric": [
      "Names at least four representations",
      "Explains matrix strengths and redundancy",
      "Mentions Euler-angle singularity",
      "Mentions quaternion double cover",
      "Gives a sensible choice for a task"
    ],
    "followups": [
      {
        "q": "Why not store every orientation as Euler angles?",
        "a": "Euler angles have gimbal lock and are not unique at the singularity. They are also awkward to compose and interpolate; they are best treated as a user-facing representation."
      },
      {
        "q": "How do you convert between them in code?",
        "a": "Go through the rotation matrix or the matrix exponential/logarithm: build R from the representation, then extract the other representation from R, handling the special cases θ = 0 and θ = π explicitly."
      }
    ],
    "source": "Ch. 3.2; App. B"
  }
);

/* ---------------- L3 ---------------- */

window.CARDS.push(
  {
    "id": "L3-33",
    "lecture": "L3",
    "section": "L3.1",
    "type": "basic",
    "difficulty": 1,
    "front": "What is the inverse of T = (R, p)?",
    "back": "<p><span class=\"math\">T⁻¹ = [[Rᵀ, −Rᵀp], [0, 1]]</span>.</p>",
    "explanation": "R⁻¹ = Rᵀ for a rotation matrix, and the inverse translation is −Rᵀp, not simply −p.",
    "tags": [
      "transform",
      "formula"
    ],
    "source": "Ch. 3.3.1"
  },
  {
    "id": "L3-34",
    "lecture": "L3",
    "section": "L3.5",
    "type": "basic",
    "difficulty": 2,
    "front": "What is the difference between a twist and a wrench?",
    "back": "<p>A <strong>twist</strong> packages angular and linear velocity, <span class=\"math\">V = (ω, v)</span>. A <strong>wrench</strong> packages moment and force, <span class=\"math\">F = (m, f)</span>. Twists transform with the adjoint; wrenches transform with the inverse-transpose adjoint so that power is invariant.</p>",
    "explanation": "Both are six-vectors, but they are dual objects with different transformation rules.",
    "tags": [
      "twist",
      "wrench"
    ],
    "source": "Ch. 3.3–3.4"
  },
  {
    "id": "L3-35",
    "lecture": "L3",
    "section": "L3.4",
    "type": "basic",
    "difficulty": 2,
    "front": "What is the matrix logarithm of a pure translation T = (I, p)?",
    "back": "<p>The screw axis has <span class=\"math\">ω = 0</span>, <span class=\"math\">v = p/‖p‖</span>, and <span class=\"math\">θ = ‖p‖</span>, so <span class=\"math\">Sθ = (0, p)</span>.</p>",
    "explanation": "This is the h = ∞ case: infinite pitch, so the screw is a pure translation.",
    "tags": [
      "logarithm",
      "translation"
    ],
    "source": "Ch. 3.3.3.2"
  }
);

window.QUIZ.push(
  {
    "id": "Q-L3-17",
    "lecture": "L3",
    "type": "numeric",
    "difficulty": 2,
    "question": "For T = (R = I, p = (1, 2, 3)), what is the first component of the translation part of T⁻¹?",
    "numeric": {
      "value": -1,
      "tolerance": 0.01
    },
    "explanation": "For R = I, T⁻¹ has translation −p = (−1, −2, −3). The first component is −1.",
    "source": "Ch. 3.3.1"
  },
  {
    "id": "Q-L3-18",
    "lecture": "L3",
    "type": "numeric",
    "difficulty": 2,
    "question": "A screw axis has ŝ = (0, 0, 1), q = (0, 2, 0), and h = 0. What is the first component of v = −ŝ × q + hŝ?",
    "numeric": {
      "value": 2,
      "tolerance": 0.01
    },
    "explanation": "ŝ × q = (0, 0, 1) × (0, 2, 0) = (−2, 0, 0), so −ŝ × q = (2, 0, 0). The first component is 2.",
    "source": "Ch. 3.3.2"
  },
  {
    "id": "Q-L3-19",
    "lecture": "L3",
    "type": "numeric",
    "difficulty": 2,
    "question": "A pure translation has p = (6, 8, 0). What is the distance θ along its screw axis?",
    "numeric": {
      "value": 10,
      "tolerance": 0.01
    },
    "explanation": "θ = ‖p‖ = √(6² + 8² + 0²) = 10. The screw direction is the unit vector p/‖p‖.",
    "source": "Ch. 3.3.3.2"
  },
  {
    "id": "Q-L3-20",
    "lecture": "L3",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which is the correct block structure of the adjoint representation of T = (R, p)?",
    "options": [
      "[[R, 0], [0, R]], which applies R to both the angular and linear parts.",
      "[[R, 0], [[p]R, R]], which includes the moment arm of the translation.",
      "[[R, p], [0, 1]], which is the ordinary 4×4 homogeneous transform.",
      "[[R, [p]], [0, R]], which puts the skew matrix in the lower right block."
    ],
    "answer": 1,
    "explanation": "The 6×6 adjoint is Ad_T = [[R, 0], [[p]R, R]]. The lower-left block accounts for the moment arm of the translation, which is why G(θ)v is not simply θv.",
    "source": "Ch. 3.3.2"
  },
  {
    "id": "Q-L3-21",
    "lecture": "L3",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which relation correctly converts a body twist V_b to a space twist V_s?",
    "options": [
      "V_s = Ad_{T⁻¹} V_b, because the inverse transform changes frames.",
      "V_s = T V_b, because a homogeneous transform maps twist vectors directly.",
      "V_s = Ad_T V_b, where T = T_sb, because the adjoint changes frames.",
      "V_s = V_b for every pose, because a twist is frame-independent."
    ],
    "answer": 2,
    "explanation": "Twists change frame with the adjoint: V_s = Ad_{T_sb}V_b and V_b = Ad_{T_bs}V_s. The inverse relation uses Ad_{T⁻¹}.",
    "source": "Ch. 3.3.2"
  },
  {
    "id": "Q-L3-22",
    "lecture": "L3",
    "type": "mcq",
    "difficulty": 1,
    "question": "What is the inverse of T = (R, p)?",
    "options": [
      "[[Rᵀ, −Rᵀp], [0, 1]]",
      "[[Rᵀ, p], [0, 1]]",
      "[[R, −p], [0, 1]]",
      "[[R⁻¹, −p], [0, 1]]"
    ],
    "answer": 0,
    "explanation": "Because R is orthonormal, R⁻¹ = Rᵀ, and the inverse translation is −Rᵀp. This follows directly from T T⁻¹ = I.",
    "source": "Ch. 3.3.1"
  },
  {
    "id": "Q-L3-23",
    "lecture": "L3",
    "type": "mcq",
    "difficulty": 2,
    "question": "A screw has pitch h = ∞. What motion does it represent?",
    "options": [
      "A pure rotation about the screw axis, because its pitch is exactly zero.",
      "A helical motion with zero pitch, because translation dominates.",
      "No motion at all, because an infinite pitch is undefined.",
      "A pure translation along the screw axis, because no rotation occurs."
    ],
    "answer": 3,
    "explanation": "Infinite pitch means no rotation for a finite translation, so the screw is a pure translation. h = 0 is a pure rotation about the axis.",
    "source": "Ch. 3.3.2"
  },
  {
    "id": "Q-L3-24",
    "lecture": "L3",
    "type": "mcq",
    "difficulty": 2,
    "question": "For a pure translation T = (I, p) with p ≠ 0, what does the SE(3) matrix logarithm return?",
    "options": [
      "A screw with ω = 0, v = p/‖p‖ and θ = ‖p‖.",
      "A screw axis with ω = p/‖p‖, v = 0 and θ = ‖p‖.",
      "The identity screw with ω = 0, v = 0 and θ = 0.",
      "A rotation about p by 180°, with θ = π."
    ],
    "answer": 0,
    "explanation": "A pure translation is a screw with zero angular part. Its direction is p/‖p‖ and its distance is ‖p‖, so Sθ = (0, p) and the exponential returns the translation.",
    "source": "Ch. 3.3.3.2"
  },
  {
    "id": "Q-L3-25",
    "lecture": "L3",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which statement about a wrench is correct?",
    "options": [
      "It packages angular and linear velocity, and it transforms with the ordinary adjoint.",
      "It packages a moment and a force, and transforms with the inverse-transpose adjoint.",
      "It is a 4×4 homogeneous transform that encodes a rigid-body pose in SE(3).",
      "It is the same as a twist, but expressed with different physical units."
    ],
    "answer": 1,
    "explanation": "A wrench F = (m, f) is a force–moment pair. Power FᵀV must be frame-invariant, so wrenches transform with Ad^{-T} while twists transform with Ad.",
    "source": "Ch. 3.4; Ch. 5.2"
  },
  {
    "id": "Q-L3-26",
    "lecture": "L3",
    "type": "mcq",
    "difficulty": 1,
    "question": "Which quantity is preserved by a rigid-body transformation?",
    "options": [
      "The absolute position of every point in the space frame.",
      "The velocity of every point of the moving body.",
      "Distances between points and angles between vectors.",
      "The coordinate values of every point in every frame."
    ],
    "answer": 2,
    "explanation": "A rigid motion preserves lengths and angles; it changes absolute position and orientation. That is exactly what the rotation part R ∈ SO(3) guarantees.",
    "source": "Ch. 3 introduction"
  }
);

window.ORAL.push(
  {
    "id": "O-L3-13",
    "lecture": "L3",
    "topic": "Screw parameters",
    "difficulty": 2,
    "time": 90,
    "projectLink": false,
    "question": "Explain the screw parameters q, ŝ and h, and what happens in the special cases h = 0 and h = ∞.",
    "modelAnswer": "<p>A screw axis is described by a point q on the axis, a unit direction ŝ, and a pitch h. The pitch is the linear distance travelled along the axis per unit of rotation. For a finite pitch, the linear part of the screw is v = −ŝ × q + hŝ: the first term is the tangential velocity due to rotation about the axis through q, and hŝ is the translation along the axis. If h = 0 the screw is a pure rotation about the axis. If h = ∞ the screw is a pure translation along ŝ, and the point q no longer matters. Every rigid-body displacement can be represented as a rotation and translation about some screw axis by the Chasles–Mozzi theorem.</p>",
    "rubric": [
      "Defines q, ŝ and h",
      "Explains pitch as translation per rotation",
      "Writes or explains v = −ŝ × q + hŝ",
      "Explains h = 0 pure rotation",
      "Explains h = ∞ pure translation"
    ],
    "followups": [
      {
        "q": "What is the pitch of a standard revolute joint?",
        "a": "Zero. A revolute joint is a pure rotation about its axis, so h = 0."
      },
      {
        "q": "What is the pitch of a prismatic joint?",
        "a": "Infinite. A prismatic joint translates without rotating, which corresponds to h = ∞."
      }
    ],
    "source": "Ch. 3.3.2; Ch. 3.3.3"
  }
);

/* ---------------- L4 ---------------- */

window.CARDS.push(
  {
    "id": "L4-31",
    "lecture": "L4",
    "section": "L4.4",
    "type": "basic",
    "difficulty": 1,
    "front": "What is the difference between a revolute and a continuous joint in URDF?",
    "back": "<p>A <strong>revolute</strong> joint rotates but has lower and upper limits. A <strong>continuous</strong> joint is a revolute joint without limits and can rotate indefinitely.</p>",
    "explanation": "Both have one rotational DOF. The continuous type is appropriate for wheels or joints that can turn through multiple revolutions.",
    "tags": [
      "URDF"
    ],
    "source": "Ch. 4.2"
  },
  {
    "id": "L4-32",
    "lecture": "L4",
    "section": "L4.4",
    "type": "basic",
    "difficulty": 1,
    "front": "What is a fixed joint used for in URDF?",
    "back": "<p>A fixed joint connects two links with no relative motion. It is used to attach tools, sensors, camera frames and other rigidly mounted parts to the robot.</p>",
    "explanation": "A fixed joint contributes no DOF but still has an origin that places the child frame relative to the parent.",
    "tags": [
      "URDF"
    ],
    "source": "Ch. 4.2"
  },
  {
    "id": "L4-33",
    "lecture": "L4",
    "section": "L4.4",
    "type": "basic",
    "difficulty": 2,
    "front": "What is the difference between a URDF joint origin and a joint axis?",
    "back": "<p>The <strong>origin</strong> is the fixed pose of the child frame relative to the parent frame at the zero configuration. The <strong>axis</strong> is the direction in the child frame about which a revolute joint rotates or along which a prismatic joint translates.</p>",
    "explanation": "The origin says where the joint is; the axis says how it moves. Both are needed to build the screw axis of the joint.",
    "tags": [
      "URDF"
    ],
    "source": "Ch. 4.2"
  }
);

window.QUIZ.push(
  {
    "id": "Q-L4-13",
    "lecture": "L4",
    "type": "numeric",
    "difficulty": 2,
    "question": "A 3R planar arm has link lengths 0.5 m, 0.3 m and 0.2 m. At the zero configuration, stretched along x, what is the x-coordinate of the tool?",
    "numeric": {
      "value": 1,
      "tolerance": 0.01,
      "unit": "m"
    },
    "explanation": "At the zero configuration the links are collinear, so x = 0.5 + 0.3 + 0.2 = 1.0 m. This is the translation part of M.",
    "source": "Example 4.2"
  },
  {
    "id": "Q-L4-14",
    "lecture": "L4",
    "type": "numeric",
    "difficulty": 2,
    "question": "A 2R planar arm has L₁ = 0.8 m and L₂ = 0.6 m. At θ₁ = 90° and θ₂ = 0°, what is the y-coordinate of the tool?",
    "numeric": {
      "value": 1.4,
      "tolerance": 0.01,
      "unit": "m"
    },
    "explanation": "The arm is straight (θ₂ = 0) and rotated 90° from the x-axis, so it points along +y with length 0.8 + 0.6 = 1.4 m. The y-coordinate is 1.4 m.",
    "source": "Example 4.2"
  },
  {
    "id": "Q-L4-15",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which formula is the body form of the Product of Exponentials?",
    "options": [
      "T = e^{[B₁]θ₁}⋯e^{[Bₙ]θₙ}M",
      "T = M e^{[B₁]θ₁}⋯e^{[Bₙ]θₙ}",
      "T = M + e^{[B₁]θ₁} + ⋯ + e^{[Bₙ]θₙ}",
      "T = e^{[B₁]θ₁}⋯e^{[Bₙ]θₙ} + M"
    ],
    "answer": 1,
    "explanation": "The body form is T = M e^{[B₁]θ₁}⋯e^{[Bₙ]θₙ}, with M on the left. The space form is T = e^{[S₁]θ₁}⋯e^{[Sₙ]θₙ}M, with M on the right.",
    "source": "Eq. (4.15); Ch. 4.1.3"
  },
  {
    "id": "Q-L4-16",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 2,
    "question": "In a URDF, what does a joint’s origin (xyz, rpy) specify?",
    "options": [
      "The current position and orientation of the end-effector.",
      "The mass, centre of mass and full inertia tensor of the child link.",
      "The pose of the child link frame relative to the parent at zero.",
      "The maximum velocity and effort that the joint can deliver."
    ],
    "answer": 2,
    "explanation": "The joint origin places the child frame in the parent frame before joint motion is applied. The joint axis is expressed in the child frame, and the joint variable moves the child about or along that axis.",
    "source": "Ch. 4.2"
  },
  {
    "id": "Q-L4-17",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 1,
    "question": "Which URDF joint type allows unlimited rotation?",
    "options": [
      "continuous, because it rotates without joint limits.",
      "revolute, because it rotates but has finite joint limits.",
      "prismatic, because it translates along a fixed axis.",
      "fixed, because it holds two links rigidly together."
    ],
    "answer": 0,
    "explanation": "A revolute joint has limits; a continuous joint is a revolute joint without limits and can rotate indefinitely. Prismatic joints translate and fixed joints do not move.",
    "source": "Ch. 4.2"
  },
  {
    "id": "Q-L4-18",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 2,
    "question": "Why does the Product of Exponentials need only M and the screw axes, while Denavit–Hartenberg needs a link frame at every joint?",
    "options": [
      "Because PoE ignores the individual joint axes and uses only the link lengths and offsets.",
      "Because PoE places each joint axis in the base or tool frame at zero, needing no link frames.",
      "Because DH is only valid for planar robots with revolute joints and rigid links, not spatial arms.",
      "Because PoE needs fewer joints than DH for the same physical robot arm geometry."
    ],
    "answer": 1,
    "explanation": "PoE is frame-free in the sense that only the fixed base/end-effector frames and the screw axes are needed. DH attaches a frame to every link and uses four parameters per joint, which is more bookkeeping.",
    "source": "Ch. 4.1; Ch. 4.2"
  },
  {
    "id": "Q-L4-19",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 2,
    "question": "In the space form of PoE, in which frame are the screw axes S_i expressed?",
    "options": [
      "In the fixed base frame, at the zero configuration.",
      "In the moving tool frame at the current configuration.",
      "In the frame of the previous link at the current configuration.",
      "In the world frame after the final joint has moved."
    ],
    "answer": 0,
    "explanation": "The space screws are fixed in the base frame and are defined at the zero configuration. The body screws are the same axes expressed in the tool frame at the zero configuration.",
    "source": "Ch. 4.1.1–4.1.2"
  },
  {
    "id": "Q-L4-20",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 2,
    "question": "A URDF file describes a mechanism whose links form a closed loop. What is the problem?",
    "options": [
      "Nothing is wrong at all; URDF supports arbitrary closed kinematic loops.",
      "The loop affects only the visual meshes and not the underlying kinematics.",
      "URDF can represent closed loops, but only when all joints are revolute.",
      "URDF represents a tree, so it cannot encode a loop; the file is invalid."
    ],
    "answer": 3,
    "explanation": "A URDF is a tree of links and joints with one parent per link. A closed chain such as a Stewart platform or four-bar needs loop-closure constraints that URDF cannot express.",
    "source": "Ch. 4.2"
  },
  {
    "id": "Q-L4-21",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 1,
    "question": "A tool has pose T_ft relative to the flange and the flange has pose T_sf in the space frame. What is the tool pose T_st?",
    "options": [
      "T_sf T_ft",
      "T_ft T_sf",
      "T_sf T_ft⁻¹",
      "T_sf⁻¹ T_ft"
    ],
    "answer": 0,
    "explanation": "The tool transform is applied in the flange body frame, so it multiplies on the right: T_st = T_sf T_ft. For IK, invert it to get T_sf = T_st T_ft⁻¹.",
    "source": "Assignment 2 T.3"
  },
  {
    "id": "Q-L4-22",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which of these is NOT a standard URDF joint type?",
    "options": [
      "revolute",
      "continuous",
      "prismatic",
      "spherical"
    ],
    "answer": 3,
    "explanation": "URDF supports revolute, continuous, prismatic, fixed, floating and planar joints. It has no spherical joint type; spherical wrists are modelled as combinations of revolute joints.",
    "source": "Ch. 4.2"
  },
  {
    "id": "Q-L4-23",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which four parameters make up a Denavit–Hartenberg joint description?",
    "options": [
      "Mass m, inertia I, centre of mass c, friction f.",
      "Position x, position y, position z, orientation θ.",
      "Link length a, link twist α, link offset d, joint angle θ.",
      "Screw axis ŝ, axis point q, screw pitch h, and joint angle θ."
    ],
    "answer": 2,
    "explanation": "DH uses a, α, d and θ. Each joint has one variable (θ for revolute, d for prismatic) and three constant link parameters. PoE instead uses screw axes and the zero-configuration pose M.",
    "source": "Ch. 4.2"
  },
  {
    "id": "Q-L4-24",
    "lecture": "L4",
    "type": "mcq",
    "difficulty": 2,
    "question": "What does the inertial element of a URDF link contain?",
    "options": [
      "The mass, the inertia tensor, and the pose of the centre of mass.",
      "The joint limits, the joint axis, and the joint damping.",
      "The visual mesh, the collision mesh, and their colours.",
      "The screw axis, the zero configuration, and the tool offset transform."
    ],
    "answer": 0,
    "explanation": "The inertial element describes mass properties for dynamics: mass, a 3×3 inertia tensor, and the origin of the centre of mass. It does not affect forward kinematics, which depends on the joint origins and axes.",
    "source": "Ch. 4.2"
  }
);

window.ORAL.push(
  {
    "id": "O-L4-11",
    "lecture": "L4",
    "topic": "PoE derivation",
    "difficulty": 2,
    "time": 120,
    "projectLink": false,
    "question": "For a 2R planar arm at the zero configuration stretched along x, derive M and the space screw axes, then write the PoE formula.",
    "modelAnswer": "<p>Let the link lengths be L₁ and L₂. At the zero configuration the arm lies along the x-axis, so the tool frame has identity rotation and position (L₁ + L₂, 0, 0): M = (I, (L₁ + L₂, 0, 0)). Both joints rotate about the z-axis, so ω₁ = ω₂ = (0, 0, 1). Joint 1 is at the origin, so its screw axis has q₁ = 0 and v₁ = −ω₁ × q₁ = 0, giving S₁ = (0, 0, 1, 0, 0, 0). Joint 2 is at (L₁, 0, 0), so v₂ = −(0, 0, 1) × (L₁, 0, 0) = (0, −L₁, 0), giving S₂ = (0, 0, 1, 0, −L₁, 0). The space-form PoE is T(θ) = e^{[S₁]θ₁} e^{[S₂]θ₂} M. This reproduces the usual planar forward kinematics and shows how the screw axes encode the joint locations.</p>",
    "rubric": [
      "Writes M correctly",
      "Uses ω = z for both joints",
      "Computes S₁ at the origin",
      "Computes S₂ with the moment arm L₁",
      "Assembles the space-form PoE in the correct order"
    ],
    "followups": [
      {
        "q": "Why does M multiply on the right in the space form?",
        "a": "The space screws move the tool from its zero-configuration pose M. Each exponential is applied in the fixed base frame, so M is the rightmost factor."
      },
      {
        "q": "How would the body screws differ?",
        "a": "Use B_i = [Ad_{M⁻¹}]S_i. The body form is T = M e^{[B₁]θ₁}e^{[B₂]θ₂}, which gives the same result but expresses the axes in the tool frame at the zero configuration."
      }
    ],
    "source": "Ch. 4.1; Example 4.2"
  }
);

/* ---------------- L5 ---------------- */

window.CARDS.push(
  {
    "id": "L5-36",
    "lecture": "L5",
    "section": "L5.4",
    "type": "formula",
    "difficulty": 2,
    "front": "What is the manipulability measure for a square Jacobian?",
    "back": "<p><span class=\"math\">w = √det(JJᵀ) = |det J|</span>.</p>",
    "explanation": "It is the volume of the velocity ellipsoid. It is zero at a singularity and grows when the robot can move easily in many directions.",
    "tags": [
      "manipulability",
      "formula"
    ],
    "source": "Ch. 5.4"
  },
  {
    "id": "L5-37",
    "lecture": "L5",
    "section": "L5.2",
    "type": "basic",
    "difficulty": 3,
    "front": "What is the difference between the null space of J and the null space of Jᵀ?",
    "back": "<p><strong>Null(J):</strong> joint velocities with <span class=\"math\">Jθ̇ = 0</span>, i.e. self-motion that does not move the end-effector. <strong>Null(Jᵀ):</strong> wrenches with <span class=\"math\">JᵀF = 0</span>, i.e. loads the structure can resist without joint torques.</p>",
    "explanation": "The first is a velocity-space concept; the second is a force-space concept. They are dual to each other.",
    "tags": [
      "null space",
      "statics"
    ],
    "source": "Ch. 5.2–5.3"
  },
  {
    "id": "L5-38",
    "lecture": "L5",
    "section": "L5.4",
    "type": "basic",
    "difficulty": 2,
    "front": "How does the condition number describe proximity to a singularity?",
    "back": "<p><span class=\"math\">κ = σ_max/σ_min</span>. A value near 1 means an almost isotropic ellipsoid; a very large value means the ellipsoid is thin and the configuration is near a singularity.</p>",
    "explanation": "At a singularity σ_min = 0, so the condition number is infinite. Near a singularity it is large but finite.",
    "tags": [
      "manipulability",
      "singularity"
    ],
    "source": "Ch. 5.4"
  }
);

window.QUIZ.push(
  {
    "id": "Q-L5-16",
    "lecture": "L5",
    "type": "numeric",
    "difficulty": 2,
    "question": "A planar Jacobian is J = [[1, 0], [0, 2]]. For θ̇ = (1, 1), what is the speed ‖V‖ of the end-effector?",
    "numeric": {
      "value": 2.236,
      "tolerance": 0.01
    },
    "explanation": "V = Jθ̇ = (1, 2), so ‖V‖ = √(1² + 2²) = √5 ≈ 2.236. The Jacobian scales the two joint rates differently.",
    "source": "Ch. 5.1"
  },
  {
    "id": "Q-L5-17",
    "lecture": "L5",
    "type": "numeric",
    "difficulty": 1,
    "question": "What is det J for J = [[1, 2], [2, 4]]?",
    "numeric": {
      "value": 0,
      "tolerance": 0.01
    },
    "explanation": "det J = 1·4 − 2·2 = 0. The rows are proportional, so J loses rank and the configuration is singular.",
    "source": "Ch. 5.3"
  },
  {
    "id": "Q-L5-18",
    "lecture": "L5",
    "type": "numeric",
    "difficulty": 2,
    "question": "A Jacobian has JJᵀ eigenvalues 25 and 4. What is its condition number?",
    "numeric": {
      "value": 2.5,
      "tolerance": 0.01
    },
    "explanation": "The singular values are σ = √λ, so σ_max = 5 and σ_min = 2. The condition number is σ_max/σ_min = 5/2 = 2.5.",
    "source": "Ch. 5.4"
  },
  {
    "id": "Q-L5-19",
    "lecture": "L5",
    "type": "numeric",
    "difficulty": 2,
    "question": "A Jacobian has JJᵀ eigenvalues 9 and 4. What is the length of the minor semi-axis of the force ellipsoid?",
    "numeric": {
      "value": 0.333,
      "tolerance": 0.01
    },
    "explanation": "The force semi-axes are reciprocals of the velocity semi-axes. The force minor axis is 1/√9 = 1/3 ≈ 0.333, corresponding to the major velocity axis.",
    "source": "Ch. 5.4"
  },
  {
    "id": "Q-L5-20",
    "lecture": "L5",
    "type": "mcq",
    "difficulty": 2,
    "question": "For a square, nonsingular Jacobian, what is the manipulability measure?",
    "options": [
      "det J, because the determinant can be negative and its sign carries orientation.",
      "|det J|, because √det(JJᵀ) equals the absolute determinant for square J.",
      "tr(JᵀJ), because the trace sums the squared singular values of J.",
      "σ_max/σ_min, because it measures the axis ratio of the velocity ellipsoid."
    ],
    "answer": 1,
    "explanation": "The manipulability measure is √det(JJᵀ) = |det J| for a square J. It is the volume of the velocity ellipsoid. It goes to zero at a singularity.",
    "source": "Ch. 5.4"
  },
  {
    "id": "Q-L5-21",
    "lecture": "L5",
    "type": "mcq",
    "difficulty": 1,
    "question": "Which is the correct static relation between joint torques τ and an end-effector wrench F?",
    "options": [
      "τ = JF, because the Jacobian maps joint torques to end-effector forces.",
      "τ = JᵀF, because power conservation requires the transpose map.",
      "F = Jᵀτ, because the wrench is obtained by transposing the torque map.",
      "τ = J⁻¹F, because the inverse Jacobian maps wrench to torque."
    ],
    "answer": 1,
    "explanation": "Virtual work gives τ = JᵀF when J and F are expressed in the same frame. The transpose is essential: it maps a task-space wrench back into joint torques.",
    "source": "Ch. 5.2"
  },
  {
    "id": "Q-L5-22",
    "lecture": "L5",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which of these is a kinematic singularity of a robot?",
    "options": [
      "Two revolute joint axes becoming collinear as the arm extends.",
      "Euler angles reaching gimbal lock when two wrist axes align exactly.",
      "Latitude and longitude failing near the geographic poles.",
      "A unit quaternion changing sign after a complete rotation."
    ],
    "answer": 0,
    "explanation": "Two collinear revolute axes is one of the book’s five kinematic singularity cases: the Jacobian loses rank and the robot loses a motion direction. The other options are representational singularities.",
    "source": "Ch. 5.3"
  },
  {
    "id": "Q-L5-23",
    "lecture": "L5",
    "type": "mcq",
    "difficulty": 2,
    "question": "Why is the rank of the Jacobian, and therefore whether a configuration is singular, independent of the frame used?",
    "options": [
      "Because the Jacobians differ by an invertible adjoint, which preserves rank.",
      "Because the two Jacobians differ by a rotation, which preserves all eigenvalues.",
      "Because the Jacobian does not depend on the configuration, only on the frame.",
      "Because the joint angles are positive, so the columns stay linearly independent."
    ],
    "answer": 0,
    "explanation": "J_s = Ad_T J_b and Ad_T is invertible, so rank(J_s) = rank(J_b). A singularity is a physical property of the configuration, not an artefact of the frame.",
    "source": "Ch. 5.3"
  },
  {
    "id": "Q-L5-24",
    "lecture": "L5",
    "type": "mcq",
    "difficulty": 2,
    "question": "As a robot approaches a singularity while following a fixed task-space velocity, what happens to the required joint velocities?",
    "options": [
      "They grow without bound because the Jacobian becomes ill-conditioned.",
      "They decrease to zero because the robot loses a motion direction near it.",
      "They remain constant because the task-space velocity is fixed.",
      "They become negative but keep the same magnitude as before."
    ],
    "answer": 0,
    "explanation": "Solving θ̇ = J⁻¹V requires inverting a nearly singular matrix, so θ̇ can become arbitrarily large. In practice the robot cannot follow the command and may saturate or vibrate.",
    "source": "Ch. 5.3"
  },
  {
    "id": "Q-L5-25",
    "lecture": "L5",
    "type": "mcq",
    "difficulty": 3,
    "question": "What is the difference between the null space of J and the null space of Jᵀ?",
    "options": [
      "Null(J) holds joint velocities with no task twist; null(Jᵀ) holds wrenches with no joint torque.",
      "Null(J) holds wrenches with no joint torque; null(Jᵀ) holds joint velocities with no end-effector twist.",
      "Both null spaces hold joint velocities, but null(Jᵀ) also requires the wrenches to be orthogonal.",
      "Null(J) is always empty when J is square; null(Jᵀ) is the whole wrench space at every pose."
    ],
    "answer": 0,
    "explanation": "Null(J) describes self-motion: Jθ̇ = 0. Null(Jᵀ) describes task-space wrenches that are resisted by the structure without requiring joint torques: JᵀF = 0. They are dual concepts.",
    "source": "Ch. 5.2–5.3"
  },
  {
    "id": "Q-L5-26",
    "lecture": "L5",
    "type": "mcq",
    "difficulty": 2,
    "question": "The major axis of the force ellipsoid points in the direction where the robot can exert the largest force. Which velocity-ellipsoid axis does it correspond to?",
    "options": [
      "The minor velocity axis, because the semi-axes are reciprocal.",
      "The major velocity axis, because both ellipsoids have the same shape.",
      "The velocity axis of zero length, which exists at every configuration.",
      "The joint-space axis whose actuator has the largest torque limit."
    ],
    "answer": 0,
    "explanation": "The force ellipsoid is reciprocal to the velocity ellipsoid: a direction where the robot moves easily is a direction where it cannot exert much force, and vice versa. The major force axis aligns with the minor velocity axis.",
    "source": "Ch. 5.4"
  },
  {
    "id": "Q-L5-27",
    "lecture": "L5",
    "type": "mcq",
    "difficulty": 2,
    "question": "A 6×6 Jacobian has rank 5. How many independent task-space motion directions are instantaneously lost?",
    "options": [
      "0 directions are lost, because rank 5 still spans all six task directions.",
      "1 direction is lost, because the null space has dimension one.",
      "5 directions are lost, because five rows remain independent.",
      "6 directions are lost, because the Jacobian rank is strictly less than six."
    ],
    "answer": 1,
    "explanation": "The rank is the number of independent task-space directions the robot can still move in. A 6×6 Jacobian of rank 5 has a one-dimensional null space, so one motion direction is lost.",
    "source": "Ch. 5.3"
  }
);

window.ORAL.push(
  {
    "id": "O-L5-13",
    "lecture": "L5",
    "topic": "Ellipsoid interpretation",
    "difficulty": 2,
    "time": 90,
    "projectLink": true,
    "question": "Interpret the velocity and force ellipsoids for a 2R planar arm as it approaches a fully stretched configuration.",
    "modelAnswer": "<p>For a 2R arm the Jacobian maps the unit circle of joint velocities to an ellipse of achievable end-effector velocities. When the arm is bent, the ellipse has two comparable axes and the arm can move in both directions. As the elbow straightens, the two joint axes become nearly collinear in their effect at the tool, so one singular value of J goes to zero. The velocity ellipsoid collapses in the radial direction: the arm cannot move farther outward instantaneously. The force ellipsoid is reciprocal, so it becomes extremely long in that same radial direction: the structure can resist a large outward force without joint torque. The condition number grows, and joint velocities required to follow a fixed task-space motion blow up. At the exact stretched configuration the velocity ellipsoid has zero area and the force ellipsoid is unbounded in the singular direction.</p>",
    "rubric": [
      "Describes velocity ellipsoid as image of unit joint-velocity sphere",
      "Identifies the lost radial direction",
      "Explains force ellipsoid as reciprocal",
      "Mentions condition number or joint-velocity blow-up",
      "Connects to the stretched singularity"
    ],
    "followups": [
      {
        "q": "Which joint would you actuate to move the tool outward at the stretched configuration?",
        "a": "None instantaneously: the radial direction is in the lost direction of the Jacobian. A finite motion requires changing the configuration first, for example by bending the elbow."
      },
      {
        "q": "Why is the force ellipsoid not physically infinite?",
        "a": "The mathematics says infinite resistance in the singular direction, but real links and joints would break or deform long before that. The model is an ideal rigid-body approximation."
      }
    ],
    "source": "Ch. 5.3–5.4"
  }
);

/* ---------------- L6 ---------------- */

window.CARDS.push(
  {
    "id": "L6-38",
    "lecture": "L6",
    "section": "L6.2",
    "type": "basic",
    "difficulty": 1,
    "front": "What is the Hessian, and what does it tell you?",
    "back": "<p>The Hessian is the matrix of second partial derivatives of a scalar function, <span class=\"math\">H_ij = ∂²f/∂x_i∂x_j</span>. It describes the local curvature: positive definite is a bowl, negative definite is a hill, and indefinite is a saddle.</p>",
    "explanation": "The Hessian is used in the second-order optimality test and in Newton methods for minimization. The course’s Newton–Raphson root-finder uses the Jacobian, not the Hessian.",
    "tags": [
      "derivatives",
      "Hessian"
    ],
    "source": "Ch. 1.4–1.6"
  },
  {
    "id": "L6-39",
    "lecture": "L6",
    "section": "L6.3",
    "type": "basic",
    "difficulty": 1,
    "front": "What is a stationary point?",
    "back": "<p>A point where the gradient is zero, <span class=\"math\">∇f(x) = 0</span>. It can be a local minimum, a local maximum or a saddle point; the Hessian or higher-order information distinguishes them.</p>",
    "explanation": "Stationarity is a necessary condition for an unconstrained local optimum, but it is not sufficient. A zero gradient alone does not tell you which type of point you have.",
    "tags": [
      "optima"
    ],
    "source": "Ch. 1.6"
  },
  {
    "id": "L6-40",
    "lecture": "L6",
    "section": "L6.4",
    "type": "basic",
    "difficulty": 2,
    "front": "What is a least-squares problem?",
    "back": "<p>An optimization problem that minimizes the sum of squared residuals, <span class=\"math\">min_x ‖r(x)‖² = Σ_i r_i(x)²</span>, where r(x) measures the mismatch between a model and data.</p>",
    "explanation": "Linear least squares has a closed-form solution; nonlinear least squares is solved iteratively, often with Gauss–Newton or Levenberg–Marquardt.",
    "tags": [
      "least squares"
    ],
    "source": "Ch. 2.3"
  }
);

window.QUIZ.push(
  {
    "id": "Q-L6-15",
    "lecture": "L6",
    "type": "numeric",
    "difficulty": 2,
    "question": "Use the central difference with h = 0.1 to estimate the derivative of f(x) = x² at x = 3.",
    "numeric": {
      "value": 6,
      "tolerance": 0.01
    },
    "explanation": "[f(3.1) − f(2.9)]/(2·0.1) = (9.61 − 8.41)/0.2 = 6. The exact derivative is 2x = 6, and the central difference is exact for a quadratic.",
    "source": "Ch. 2.3.1"
  },
  {
    "id": "Q-L6-16",
    "lecture": "L6",
    "type": "numeric",
    "difficulty": 2,
    "question": "For f(x, y) = x² + 3y², what is the determinant of the Hessian?",
    "numeric": {
      "value": 12,
      "tolerance": 0.01
    },
    "explanation": "The Hessian is [[2, 0], [0, 6]], so its determinant is 2·6 = 12. Both eigenvalues are positive, so the function is a bowl and the origin is a strict local minimum.",
    "source": "Ch. 1.4–1.6"
  },
  {
    "id": "Q-L6-17",
    "lecture": "L6",
    "type": "numeric",
    "difficulty": 2,
    "question": "Gradient descent on f(x) = x² with γ = 0.1 from x₀ = 1: what is x₁?",
    "numeric": {
      "value": 0.8,
      "tolerance": 0.01
    },
    "explanation": "f′(x) = 2x, so f′(1) = 2. x₁ = 1 − 0.1·2 = 0.8. The minimum is at x = 0.",
    "source": "Exercise 6 T.3"
  },
  {
    "id": "Q-L6-18",
    "lecture": "L6",
    "type": "numeric",
    "difficulty": 2,
    "question": "One Newton–Raphson step for g(x) = x³ − 8 from x₀ = 3: what is x₁?",
    "numeric": {
      "value": 2.296,
      "tolerance": 0.01
    },
    "explanation": "g(3) = 27 − 8 = 19 and g′(3) = 3·3² = 27, so x₁ = 3 − 19/27 ≈ 2.296. The root is x = 2.",
    "source": "Ch. 2.2; Exercise 6 T.1"
  },
  {
    "id": "Q-L6-19",
    "lecture": "L6",
    "type": "mcq",
    "difficulty": 2,
    "question": "A stationary point has a Hessian with all eigenvalues negative. What kind of point is it?",
    "options": [
      "A local minimum, because a negative eigenvalue means the function curves upward.",
      "A strict local maximum, because the Hessian is negative definite at the point.",
      "A saddle point, because the Hessian has eigenvalues with mixed signs.",
      "A global maximum, because a negative definite Hessian is sufficient for one."
    ],
    "answer": 1,
    "explanation": "A negative definite Hessian curves downward in every direction, so the stationary point is a strict local maximum. Positive definite is a strict local minimum; indefinite is a saddle.",
    "source": "Ch. 1.6"
  },
  {
    "id": "Q-L6-20",
    "lecture": "L6",
    "type": "mcq",
    "difficulty": 2,
    "question": "What is a weak local minimum?",
    "options": [
      "A point no worse than all nearby feasible points, though a nearby point may tie it.",
      "A point strictly better than every nearby point, with no other point attaining its value.",
      "A stationary point whose Hessian is indefinite, so it is neither a min nor a max.",
      "The lowest point in the entire feasible set, including points arbitrarily far away."
    ],
    "answer": 0,
    "explanation": "A weak local minimum allows equality nearby; a strong local minimum has f(x*) < f(x) for every sufficiently close x ≠ x*. A global minimum compares the whole feasible set.",
    "source": "Ch. 1.6"
  },
  {
    "id": "Q-L6-21",
    "lecture": "L6",
    "type": "mcq",
    "difficulty": 1,
    "question": "What does the gradient of a function represent geometrically?",
    "options": [
      "The steepest-ascent direction, perpendicular to the level sets.",
      "The direction of steepest descent, parallel to the level sets.",
      "The curvature in every direction, given by the Hessian eigenvalues.",
      "The nearest local minimum, found by following the level sets."
    ],
    "answer": 0,
    "explanation": "The gradient points uphill and is perpendicular to the level set through the point. Gradient descent moves in the opposite direction, −∇f.",
    "source": "Ch. 1.4"
  },
  {
    "id": "Q-L6-22",
    "lecture": "L6",
    "type": "mcq",
    "difficulty": 1,
    "question": "What happens in gradient descent if the step length is much too small?",
    "options": [
      "Convergence is very slow, but the iteration still moves downhill each step.",
      "The iteration diverges immediately because the step overshoots the minimum.",
      "The gradient becomes exactly zero after one step, so the solver stops.",
      "The method turns into Newton–Raphson because the step length is small."
    ],
    "answer": 0,
    "explanation": "A small γ gives a small downhill step, so convergence is slow. A too-large γ can oscillate or diverge, as in the 2/L condition for a quadratic.",
    "source": "Exercise 6 T.3"
  },
  {
    "id": "Q-L6-23",
    "lecture": "L6",
    "type": "mcq",
    "difficulty": 2,
    "question": "What is the main difference between analytic and numerical optimization?",
    "options": [
      "Analytic uses exact derivatives or structure; numerical evaluates the function and iterates.",
      "Analytic uses function evaluations only; numerical uses exact derivatives and closed-form structure.",
      "Analytic always finds the global optimum, while numerical methods always find only a local one.",
      "Analytic works only in one dimension, while numerical methods require an exact Hessian."
    ],
    "answer": 0,
    "explanation": "Analytic optimization exploits exact gradients, Hessians or algebraic structure. Numerical optimization uses function evaluations, finite differences or automatic differentiation and iterates toward a solution. Each can be local or global depending on the problem and method.",
    "source": "Ch. 1–2; Exercise 6"
  },
  {
    "id": "Q-L6-24",
    "lecture": "L6",
    "type": "mcq",
    "difficulty": 2,
    "question": "What characterizes a least-squares problem?",
    "options": [
      "It minimizes the sum of squared residuals between a model and measured data.",
      "It maximizes the number of constraints that are active at the optimal solution.",
      "It finds a root of a function without defining any objective or residual.",
      "It always has a unique global minimum regardless of the model or data."
    ],
    "answer": 0,
    "explanation": "Least squares minimizes ‖r(x)‖² = Σ r_i(x)², where r is the residual vector. Linear least squares has a closed-form solution via the normal equations; nonlinear least squares is solved iteratively.",
    "source": "Ch. 2.3; Exercise 6"
  },
  {
    "id": "Q-L6-25",
    "lecture": "L6",
    "type": "mcq",
    "difficulty": 2,
    "question": "What is the difference between the Jacobian and the Hessian?",
    "options": [
      "The Jacobian holds first derivatives of a vector; the Hessian holds second derivatives of a scalar.",
      "The Jacobian holds second derivatives of a scalar; the Hessian holds first derivatives of a vector.",
      "The Jacobian is always square; the Hessian is rectangular and applies only to constraints.",
      "The Jacobian and the Hessian are the same matrix, written in different physical units."
    ],
    "answer": 0,
    "explanation": "For a vector function g: Rⁿ → Rᵐ, J is m×n of first partials. For a scalar f: Rⁿ → R, H is n×n of second partials. Newton–Raphson uses J; the second-order optimality test uses H.",
    "source": "Ch. 1.4–1.5"
  },
  {
    "id": "Q-L6-26",
    "lecture": "L6",
    "type": "mcq",
    "difficulty": 2,
    "question": "Why does a numerical Jacobian require perturbing each input variable separately?",
    "options": [
      "Because each column is the partial for one input, so inputs are varied one at a time.",
      "Because the Jacobian is symmetric, so only half of its columns need to be estimated.",
      "Because one perturbation moves every input, so a single experiment gives all columns.",
      "Because the Jacobian is constant, so a single perturbation at the origin gives every column."
    ],
    "answer": 0,
    "explanation": "A finite-difference Jacobian estimates ∂g_i/∂x_j by perturbing x_j and observing the change in every output g_i. That gives one column per input and requires at least n extra evaluations for a one-sided difference.",
    "source": "Ch. 2.3.1"
  }
);

window.ORAL.push(
  {
    "id": "O-L6-11",
    "lecture": "L6",
    "topic": "Local vs global optima",
    "difficulty": 2,
    "time": 75,
    "projectLink": false,
    "question": "How do you decide whether an optimization result is a local or global minimum, and why does the distinction matter in robotics?",
    "modelAnswer": "<p>A local minimum is no worse than nearby feasible points; a global minimum is the best point in the entire feasible set. First-order conditions (zero gradient) and second-order conditions (positive semidefinite Hessian) can certify a local minimum, but they say nothing about other basins. To argue global optimality you need additional structure, such as convexity, or a global search or multi-start strategy. In robotics this matters because inverse kinematics can have multiple solutions and optimization-based planning can get stuck in a local minimum. A solution that is locally optimal may be a bad robot configuration, violate task preferences, or require a large detour. Practical responses include seeding from the current configuration, using multiple initial guesses, adding constraints, or using a global method.</p>",
    "rubric": [
      "Defines local and global correctly",
      "Mentions first/second-order conditions for local",
      "Explains that local conditions do not prove global",
      "Mentions multi-start or convexity",
      "Connects to IK or robot planning"
    ],
    "followups": [
      {
        "q": "Does a zero gradient prove a minimum?",
        "a": "No. It proves a stationary point, which can be a minimum, maximum or saddle. The Hessian or higher-order information is needed to classify it."
      },
      {
        "q": "Why is a convex problem easier?",
        "a": "For a convex objective over a convex feasible set, every local minimum is global. That removes the basin-of-attraction problem and makes the solution much more reliable."
      }
    ],
    "source": "Ch. 1.6; Ch. 2"
  }
);

/* ---------------- L7 ---------------- */

window.CARDS.push(
  {
    "id": "L7-33",
    "lecture": "L7",
    "section": "L7.1",
    "type": "formula",
    "difficulty": 2,
    "front": "Write the law-of-cosines expression for cos θ₂ in 2R planar IK.",
    "back": "<p><span class=\"math\">cos θ₂ = (x² + y² − L₁² − L₂²) / (2L₁L₂)</span>.</p>",
    "explanation": "The two signs of θ₂ give the elbow-up and elbow-down solutions. At the workspace boundary cos θ₂ = ±1 and the branches coincide.",
    "tags": [
      "IK",
      "2R",
      "formula"
    ],
    "source": "Ch. 6 intro"
  },
  {
    "id": "L7-34",
    "lecture": "L7",
    "section": "L7.1",
    "type": "basic",
    "difficulty": 2,
    "front": "Why does a target on the workspace boundary have one IK solution for a 2R arm?",
    "back": "<p>The elbow-up and elbow-down branches coincide when the arm is fully stretched or fully folded, so <span class=\"math\">θ₂ = 0</span> or <span class=\"math\">π</span> and there is only one configuration.</p>",
    "explanation": "Inside the workspace there are two branches; outside there are none. The boundary is the transition case.",
    "tags": [
      "IK",
      "workspace"
    ],
    "source": "Ch. 6 intro"
  },
  {
    "id": "L7-35",
    "lecture": "L7",
    "section": "L7.4",
    "type": "basic",
    "difficulty": 2,
    "front": "What is a weighted pseudoinverse used for in IK?",
    "back": "<p>It minimizes a weighted joint change, <span class=\"math\">ΔθᵀWΔθ</span>, instead of the ordinary Euclidean norm. This lets you penalize motion in selected joints, for example to stay away from joint limits.</p>",
    "explanation": "The ordinary pseudoinverse is the special case W = I. The weighting changes which of the redundant solutions is selected, not whether the pose is reached.",
    "tags": [
      "pseudoinverse",
      "redundancy"
    ],
    "source": "Ch. 6.3"
  }
);

window.QUIZ.push(
  {
    "id": "Q-L7-15",
    "lecture": "L7",
    "type": "numeric",
    "difficulty": 1,
    "question": "A 2R planar arm has L₁ = L₂ = 1 m. A target is exactly at distance 2 m from the base. How many IK solutions does it have?",
    "numeric": {
      "value": 1,
      "tolerance": 0.01
    },
    "explanation": "The maximum reach is L₁ + L₂ = 2 m, so the target is on the workspace boundary. The elbow-up and elbow-down solutions coincide in the fully stretched configuration, leaving one solution.",
    "source": "Ch. 6 intro"
  },
  {
    "id": "Q-L7-16",
    "lecture": "L7",
    "type": "numeric",
    "difficulty": 2,
    "question": "A scalar numerical IK step has error e = 0.3 m and Jacobian J = 0.6. What is the joint update Δθ?",
    "numeric": {
      "value": 0.5,
      "tolerance": 0.01
    },
    "explanation": "In one dimension Δθ = e/J = 0.3/0.6 = 0.5. This is the Newton step; the sign convention depends on how the error is defined.",
    "source": "Ch. 6.2.2"
  },
  {
    "id": "Q-L7-17",
    "lecture": "L7",
    "type": "numeric",
    "difficulty": 2,
    "question": "A 2R arm has L₁ = L₂ = 1 m. For a target at (x, y) = (1, 1), what is cos θ₂ from the law of cosines?",
    "numeric": {
      "value": 0,
      "tolerance": 0.01
    },
    "explanation": "c₂ = (x² + y² − L₁² − L₂²)/(2L₁L₂) = (2 − 1 − 1)/2 = 0, so θ₂ = ±90°. The two signs give the elbow-up and elbow-down solutions.",
    "source": "Ch. 6 intro"
  },
  {
    "id": "Q-L7-18",
    "lecture": "L7",
    "type": "mcq",
    "difficulty": 1,
    "question": "Why is atan2(y, x) preferred over atan(y/x) in inverse kinematics?",
    "options": [
      "It uses the signs of both arguments to choose the quadrant and handles x = 0.",
      "It always returns an angle between 0 and π, so the quadrant never has to be checked.",
      "It is faster than atan for every input because it avoids the division y/x.",
      "It removes the need for a Jacobian, because the angle is obtained in closed form."
    ],
    "answer": 0,
    "explanation": "atan(y/x) loses the quadrant information and fails at x = 0. atan2(y, x) returns the full angle in (−π, π] and handles the axes correctly.",
    "source": "Ch. 6 intro"
  },
  {
    "id": "Q-L7-19",
    "lecture": "L7",
    "type": "mcq",
    "difficulty": 2,
    "question": "For a 2R planar arm, which expression gives cos θ₂ from the law of cosines?",
    "options": [
      "(x² + y² − L₁² − L₂²)/(2L₁L₂)",
      "(x² + y² + L₁² + L₂²)/(2L₁L₂)",
      "(x² + y² − L₁² + L₂²)/(2L₁L₂)",
      "(L₁² + L₂² − x² − y²)/(2L₁L₂)"
    ],
    "answer": 0,
    "explanation": "The distance from the base to the target is r² = x² + y². The law of cosines gives r² = L₁² + L₂² + 2L₁L₂ cos θ₂, so cos θ₂ = (r² − L₁² − L₂²)/(2L₁L₂).",
    "source": "Ch. 6 intro"
  },
  {
    "id": "Q-L7-20",
    "lecture": "L7",
    "type": "mcq",
    "difficulty": 2,
    "question": "In the 2R planar IK solution, what distinguishes the elbow-up and elbow-down branches?",
    "options": [
      "The sign of θ₂: both branches reach the same position with opposite elbow sides.",
      "The sign of θ₁ only; θ₂ is the same on both branches and the positions differ.",
      "The link lengths: elbow-up uses L₁ and elbow-down uses L₂ for the forearm.",
      "The tool orientation: the positions differ, but the elbow stays on the same side."
    ],
    "answer": 0,
    "explanation": "The two values θ₂ = ±arccos(c₂) correspond to the elbow bending one way or the other. Both reach the same target position, but the intermediate links and often the orientation differ.",
    "source": "Ch. 6 intro"
  },
  {
    "id": "Q-L7-21",
    "lecture": "L7",
    "type": "mcq",
    "difficulty": 2,
    "question": "How many solutions can a general 6R serial manipulator have for a given pose?",
    "options": [
      "At most 1, since a general 6R pose has a unique joint solution.",
      "At most 6, one solution for each of the six joints of the arm.",
      "At most 16, since the solution is a degree-16 polynomial.",
      "Infinitely many, since a general 6R arm is always redundant."
    ],
    "answer": 2,
    "explanation": "A general 6R arm can have up to 16 inverse-kinematics solutions. Special geometries such as a PUMA with a spherical wrist have fewer and admit clean closed-form solutions.",
    "source": "Ch. 6.1"
  },
  {
    "id": "Q-L7-22",
    "lecture": "L7",
    "type": "mcq",
    "difficulty": 2,
    "question": "Two runs of a numerical IK solver with different initial guesses return two different joint vectors, both of which reach the target. What is the explanation?",
    "options": [
      "IK is multi-valued and each seed converges to a different solution branch.",
      "One solution must be wrong, because IK is unique for a given pose.",
      "The Jacobian was singular in one run, so the returned joint vector is arbitrary.",
      "The target pose must be outside the workspace, so both solutions are invalid."
    ],
    "answer": 0,
    "explanation": "Numerical IK is a local method: each seed converges to a solution in its basin of attraction. Different basins can contain different valid configurations. Both can be correct; choose based on joint limits, collisions and proximity to the current configuration.",
    "source": "Ch. 6.2.2"
  },
  {
    "id": "Q-L7-23",
    "lecture": "L7",
    "type": "mcq",
    "difficulty": 2,
    "question": "What does a weighted pseudoinverse optimize compared with the ordinary Moore–Penrose pseudoinverse?",
    "options": [
      "A weighted norm of the joint change, so some joints can be penalized more than others.",
      "The end-effector error only, so the joint motion is ignored in the cost.",
      "The number of joints that move, so as few joints as possible are used.",
      "The determinant of the forward-kinematics matrix, so the arm stays far from singularities."
    ],
    "answer": 0,
    "explanation": "The ordinary pseudoinverse minimizes ‖Δθ‖. A weighted pseudoinverse minimizes ΔθᵀWΔθ, which is useful for favouring or avoiding motion in particular joints, for example near joint limits.",
    "source": "Ch. 6.3"
  },
  {
    "id": "Q-L7-24",
    "lecture": "L7",
    "type": "mcq",
    "difficulty": 2,
    "question": "In the body-twist form of numerical IK, what does log(T_sb⁻¹T_sd) represent?",
    "options": [
      "The body twist that takes the current pose to the desired pose.",
      "The joint torque needed to move from the current pose to the target.",
      "The space-frame position error only, with orientation ignored.",
      "The pseudoinverse of the body Jacobian at the current pose."
    ],
    "answer": 0,
    "explanation": "T_sb⁻¹T_sd is the desired pose expressed in the current body frame. Its SE(3) logarithm is the body twist error V_b. The update θ ← θ + J_b†V_b drives that twist to zero.",
    "source": "Ch. 6.2.2"
  },
  {
    "id": "Q-L7-25",
    "lecture": "L7",
    "type": "mcq",
    "difficulty": 2,
    "question": "Why does a 2R target exactly on the workspace boundary have one IK solution rather than two?",
    "options": [
      "The elbow-up and elbow-down branches coincide at full stretch or full fold.",
      "The Jacobian is infinite there, so the solver discards one of the two branches.",
      "The target has no orientation, so the IK problem becomes underdetermined.",
      "The law of cosines has no solution exactly on the outer workspace boundary."
    ],
    "answer": 0,
    "explanation": "At the boundary, cos θ₂ = ±1, so θ₂ = 0 or π. The two branches merge into the same configuration. Inside the workspace, cos θ₂ lies strictly between −1 and 1 and gives two distinct branches.",
    "source": "Ch. 6 intro"
  },
  {
    "id": "Q-L7-26",
    "lecture": "L7",
    "type": "mcq",
    "difficulty": 2,
    "question": "Why must a numerical IK result be checked against joint limits and collisions before it is sent to the robot?",
    "options": [
      "Because the solver enforces only the pose equation, not the robot’s limits or the environment.",
      "Because numerical IK ignores the joint ranges and returns every angle modulo 2π.",
      "Joint limits change the forward kinematics, so the solved pose is wrong until they are checked.",
      "Collision checking is only needed for redundant robots, never for a non-redundant 6R arm."
    ],
    "answer": 0,
    "explanation": "IK is a mathematical pose-matching problem. A solution can be geometrically valid but physically impossible because a joint is past its limit or a link intersects an obstacle. These constraints must be added or checked separately.",
    "source": "Assignment 3 T.2"
  }
);

window.ORAL.push(
  {
    "id": "O-L7-11",
    "lecture": "L7",
    "topic": "IK as optimization",
    "difficulty": 2,
    "time": 90,
    "projectLink": false,
    "question": "How is inverse kinematics formulated as an optimization problem, and what does the solver actually minimize?",
    "modelAnswer": "<p>IK asks for joint coordinates θ such that the forward kinematics reaches a desired pose T_d. In optimization form we minimize a measure of the pose error, for example the squared norm of the body twist e(θ) = log(T(θ)⁻¹T_d), possibly subject to joint limits and collision constraints. A numerical solver linearizes the error using the Jacobian and takes a step such as Δθ = J†e, which is a Gauss–Newton or Newton-type step. For a redundant robot the pseudoinverse chooses the minimum-norm step among the exact solutions, and the null space can be used for secondary objectives. The solver stops when the error norm is below a tolerance or when it can no longer reduce the error. The result must still be checked for joint limits and collisions.</p>",
    "rubric": [
      "Defines a pose-error objective",
      "Mentions body twist or SE(3) log",
      "Mentions Jacobian linearization",
      "Mentions pseudoinverse for redundancy",
      "Mentions constraints and stopping criteria"
    ],
    "followups": [
      {
        "q": "Why not minimize the raw difference between two 4×4 matrices?",
        "a": "A raw matrix difference is not a meaningful pose metric: it mixes rotation and translation with different units and does not respect the geometry of SE(3). A twist error or a weighted position/orientation error is better."
      },
      {
        "q": "What does the null space add to the optimization?",
        "a": "It allows self-motion that does not change the end-effector pose, so a secondary objective such as joint-limit avoidance or manipulability can be optimized without sacrificing the task."
      }
    ],
    "source": "Ch. 6.2–6.3; Syllabus"
  }
);

/* ---------------- L8 ---------------- */

window.CARDS.push(
  {
    "id": "L8-33",
    "lecture": "L8",
    "section": "L8.3",
    "type": "basic",
    "difficulty": 2,
    "front": "What is jerk, and why does an S-curve profile limit it?",
    "back": "<p>Jerk is the derivative of acceleration, <span class=\"math\">j = da/dt</span>. A trapezoidal profile jumps in acceleration, giving infinite jerk. An S-curve ramps acceleration smoothly, so jerk stays bounded and the motion is gentler on the mechanics.</p>",
    "explanation": "Bounded jerk reduces vibration, wear and excitation of flexible modes. The cost is a longer motion for the same velocity and acceleration limits.",
    "tags": [
      "S-curve",
      "jerk"
    ],
    "source": "Ch. 9.2.2.2; Supplementary Ch. 3.4"
  },
  {
    "id": "L8-34",
    "lecture": "L8",
    "section": "L8.2",
    "type": "basic",
    "difficulty": 2,
    "front": "What is the difference between the screw path and the decoupled path?",
    "back": "<p>The <strong>screw path</strong> follows one screw motion, <span class=\"math\">T(s) = T_start exp(log(T_start⁻¹T_end)s)</span>. The <strong>decoupled path</strong> translates the origin linearly, <span class=\"math\">p(s) = p_start + sΔp</span>, while rotating separately about an axis.</p>",
    "explanation": "The screw path keeps the motion geometrically consistent as a single rigid-body motion. The decoupled path makes the tool origin follow a straight line but the combined motion is not a single screw.",
    "tags": [
      "path",
      "screw"
    ],
    "source": "Ch. 9.2.1"
  },
  {
    "id": "L8-35",
    "lecture": "L8",
    "section": "L8.2",
    "type": "basic",
    "difficulty": 2,
    "front": "Why does a joint-space straight line stay within joint limits if both endpoints do?",
    "back": "<p>Joint limits form a convex box. Any convex combination <span class=\"math\">(1−s)θ_start + sθ_end</span> with <span class=\"math\">s ∈ [0,1]</span> stays inside that box.</p>",
    "explanation": "This is a major advantage of joint-space straight lines. The tool path is generally curved, and the line can still pass near a singularity or collision even if every joint is within limits.",
    "tags": [
      "joint space",
      "limits"
    ],
    "source": "Ch. 9.2.1"
  }
);

window.QUIZ.push(
  {
    "id": "Q-L8-15",
    "lecture": "L8",
    "type": "numeric",
    "difficulty": 2,
    "question": "A cubic time scaling has T = 2 s. What is the peak path velocity ṡ_max?",
    "numeric": {
      "value": 0.75,
      "tolerance": 0.01
    },
    "explanation": "ṡ_max = 3/(2T) = 3/4 = 0.75 s⁻¹. The peak occurs at the midpoint t = T/2.",
    "source": "Ch. 9.2.2.1"
  },
  {
    "id": "Q-L8-16",
    "lecture": "L8",
    "type": "numeric",
    "difficulty": 2,
    "question": "A quintic time scaling has T = 2 s. What is the peak path velocity ṡ_max?",
    "numeric": {
      "value": 0.9375,
      "tolerance": 0.01
    },
    "explanation": "ṡ_max = 15/(8T) = 15/16 = 0.9375 s⁻¹. The quintic has a higher peak velocity than the cubic for the same duration.",
    "source": "Ch. 9.2.2.1"
  },
  {
    "id": "Q-L8-17",
    "lecture": "L8",
    "type": "numeric",
    "difficulty": 2,
    "question": "A cubic trajectory has Δθ = 2 rad and T = 4 s. What is the peak joint acceleration in rad/s²?",
    "numeric": {
      "value": 0.75,
      "tolerance": 0.01,
      "unit": "rad/s²"
    },
    "explanation": "|θ̈_max| = 6|Δθ|/T² = 6·2/16 = 0.75 rad/s². The peak occurs at the endpoints of the cubic.",
    "source": "Ch. 9.2.2.1"
  },
  {
    "id": "Q-L8-18",
    "lecture": "L8",
    "type": "numeric",
    "difficulty": 3,
    "question": "A trapezoidal profile moves a distance of 8 m with v_max = 2 m/s and a_max = 1 m/s². Assuming it reaches v_max, what is the total motion time?",
    "numeric": {
      "value": 6,
      "tolerance": 0.01,
      "unit": "s"
    },
    "explanation": "t_acc = v_max/a_max = 2 s, and the acceleration phase covers ½·1·2² = 2 m. The deceleration phase is symmetric (2 m, 2 s), leaving 4 m of cruise at 2 m/s, which takes 2 s. Total time = 2 + 2 + 2 = 6 s.",
    "source": "Ch. 9.2.2.2"
  },
  {
    "id": "Q-L8-19",
    "lecture": "L8",
    "type": "mcq",
    "difficulty": 2,
    "question": "Which motion profile has discontinuous acceleration at the start and end of the constant-velocity phase?",
    "options": [
      "Cubic polynomial",
      "Quintic polynomial",
      "Trapezoidal profile",
      "Double-S profile"
    ],
    "answer": 2,
    "explanation": "The trapezoidal profile switches acceleration abruptly between +a_max, 0 and −a_max, so acceleration is discontinuous and jerk is infinite at those instants. Cubic and quintic polynomials are continuous, and the S-curve bounds jerk.",
    "source": "Ch. 9.2.2.2; Supplementary Ch. 3.4"
  },
  {
    "id": "Q-L8-20",
    "lecture": "L8",
    "type": "mcq",
    "difficulty": 2,
    "question": "What does an S-curve profile add compared with a trapezoidal profile?",
    "options": [
      "It limits jerk by smoothing acceleration changes, at the cost of a longer move.",
      "It removes the constant-velocity phase, so the motion is always accelerating.",
      "It guarantees a lower peak velocity than any polynomial profile for the same T.",
      "It makes the tool path a perfectly straight line in task space by construction."
    ],
    "answer": 0,
    "explanation": "A double-S profile ramps the acceleration smoothly, so jerk is bounded and the motion is gentler. The price is a longer time or a lower achieved velocity for the same acceleration limit.",
    "source": "Ch. 9.2.2.2; Supplementary Ch. 3.4"
  },
  {
    "id": "Q-L8-21",
    "lecture": "L8",
    "type": "mcq",
    "difficulty": 2,
    "question": "Cubic via-point interpolation gives continuous position and velocity but discontinuous acceleration. What is the standard way to also make acceleration continuous?",
    "options": [
      "Use quintic segments or splines that make acceleration continuous at the joins.",
      "Use a straight line between the via points, so there are no segment joins to smooth.",
      "Match only position at each via point, leaving the segment velocities free.",
      "Use a trapezoidal time scaling on each segment independently of the others."
    ],
    "answer": 0,
    "explanation": "A cubic has four coefficients per segment, which fixes position and velocity at both ends. To also match acceleration you need at least a quintic (six coefficients) or a higher-order spline. B-splines provide smoothness by construction.",
    "source": "Ch. 9.3"
  },
  {
    "id": "Q-L8-22",
    "lecture": "L8",
    "type": "mcq",
    "difficulty": 2,
    "question": "What is a practical advantage of using a B-spline for a via-point trajectory?",
    "options": [
      "It gives local control and chosen smoothness without interpolating every point.",
      "It guarantees the shortest possible path through all of the via points in order.",
      "It removes the need for a time scaling, because the spline includes timing.",
      "It removes the need to choose any control points, because the via points define the curve."
    ],
    "answer": 0,
    "explanation": "B-splines are built from control points and basis functions. Moving one control point affects only a local part of the curve, and the degree controls continuity. They may approximate rather than interpolate the via points, which can be an advantage or a limitation.",
    "source": "Ch. 9.3"
  },
  {
    "id": "Q-L8-23",
    "lecture": "L8",
    "type": "mcq",
    "difficulty": 2,
    "question": "Along a path θ(s) with time scaling s(t), which chain-rule expression gives the joint acceleration?",
    "options": [
      "θ̈ = (d²θ/ds²)ṡ² + (dθ/ds)s̈",
      "θ̈ = (dθ/ds)ṡ² + (d²θ/ds²)s̈",
      "θ̈ = (d²θ/ds²)ṡ² − (dθ/ds)s̈",
      "θ̈ = (d²θ/ds²)ṡ + (dθ/ds)s̈²"
    ],
    "answer": 0,
    "explanation": "Differentiating θ̇ = (dθ/ds)ṡ gives θ̈ = (d²θ/ds²)ṡ² + (dθ/ds)s̈. Both the curvature of the path and the path acceleration contribute.",
    "source": "Ch. 9.1"
  },
  {
    "id": "Q-L8-24",
    "lecture": "L8",
    "type": "mcq",
    "difficulty": 2,
    "question": "Why does a straight line between two joint configurations stay inside the joint limits if both endpoints do?",
    "options": [
      "Because joint limits form a convex box, a segment between feasible points stays inside.",
      "Because joint limits are always symmetric about zero, so the midpoint remains feasible.",
      "Because the Jacobian is constant along a joint-space line, so no limit is crossed.",
      "Because the Jacobian stays full rank along the line, so no joint can reach a limit."
    ],
    "answer": 0,
    "explanation": "Each joint has an interval [θ_min, θ_max], and the product of intervals is a convex box. A convex combination (1−s)θ_start + sθ_end is feasible for every s ∈ [0,1]. The tool path, however, is generally curved.",
    "source": "Ch. 9.2.1"
  },
  {
    "id": "Q-L8-25",
    "lecture": "L8",
    "type": "mcq",
    "difficulty": 2,
    "question": "What is the difference between the screw path and the decoupled path between two poses?",
    "options": [
      "The screw path is one screw motion; the decoupled path separates translation and rotation.",
      "The screw path keeps the tool origin straight, while the decoupled path curves it.",
      "The decoupled path is always a straight line in joint space, unlike the screw path in SE(3).",
      "The screw path cannot represent a pure translation, unlike the decoupled path in SE(3)."
    ],
    "answer": 0,
    "explanation": "The screw path is T(s) = T_start exp(log(T_start⁻¹T_end)s), a single rigid-body screw motion. The decoupled path uses p(s) = p_start + s(p_end − p_start) and a separate rotational interpolation. They generally produce different tool paths.",
    "source": "Ch. 9.2.1"
  },
  {
    "id": "Q-L8-26",
    "lecture": "L8",
    "type": "mcq",
    "difficulty": 2,
    "question": "Why should a generated trajectory be checked at intermediate times, not only at its endpoints?",
    "options": [
      "Because velocity, acceleration, joint and collision limits can be violated mid-motion.",
      "Because the endpoint poses are the only configurations the controller ever checks along the path.",
      "Because a polynomial trajectory is fully determined by the positions at its two endpoints.",
      "Because the Jacobian is constant everywhere, so intermediate checks add nothing."
    ],
    "answer": 0,
    "explanation": "A polynomial can overshoot, and a path can pass near a singularity or an obstacle between via points. Sampling the trajectory and checking limits and collisions is part of validating the design.",
    "source": "Ch. 9; Assignment 3 T.5"
  }
);

window.ORAL.push(
  {
    "id": "O-L8-11",
    "lecture": "L8",
    "topic": "Via-point design",
    "difficulty": 2,
    "time": 90,
    "projectLink": true,
    "question": "How would you design a smooth trajectory through several via points?",
    "modelAnswer": "<p>First choose the geometric path and the via configurations, then decide what must be continuous at each via point. Cubic segments can match position and velocity, which gives C¹ continuity but generally discontinuous acceleration. If acceleration continuity is required, use quintic segments or a higher-order spline, or a B-spline whose degree controls smoothness. Assign segment durations, either fixed or derived from velocity and acceleration limits, and apply a time scaling. Finally, sample the whole trajectory at intermediate times and check joint limits, velocity and acceleration limits, singularities and collisions. The design is a trade-off: higher-order polynomials are smoother but can overshoot, while lower-order segments are simpler but may excite vibration at the via points.</p>",
    "rubric": [
      "Chooses via configurations and segment structure",
      "Explains position/velocity continuity for cubic",
      "Mentions quintic or spline for acceleration continuity",
      "Assigns timing or time scaling",
      "Checks limits and collisions at intermediate times"
    ],
    "followups": [
      {
        "q": "Why can a higher-order polynomial be dangerous?",
        "a": "It can overshoot or oscillate between via points, and the extra coefficients may produce large velocities or accelerations that were not obvious from the endpoints."
      },
      {
        "q": "What is the advantage of a B-spline here?",
        "a": "It provides local control and a chosen degree of continuity, so moving one control point does not change the whole trajectory. The trade-off is that it may not interpolate every via point exactly."
      }
    ],
    "source": "Ch. 9.3; Supplementary Ch. 2.1"
  }
);

