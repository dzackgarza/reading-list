export const formats = {
  textbook: ['Textbook', 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
  paper: ['Paper', 'M5 2h10l4 4v16H5z M14 2v5h5 M8 11h8 M8 15h8 M8 19h5'],
  preprint: ['Preprint', 'M9 21H4V3h14v6 M8 7h6 M8 11h2 M22 16a6 6 0 1 1-12 0 6 6 0 1 1 12 0 M16 13v3l2 1'],
  monograph: ['Monograph', 'M6 3h13v18H6q-3 0-3-3V6q0-3 3-3z M3 18q0-2 3-2h13 M7 3v13 M10 7h6'],
  notes: ['Lecture notes', 'M6 3h14v18H6z M3 7h5 M3 12h5 M3 17h5 M11 8h6 M11 12h6'],
  survey: ['Survey', 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M17 7l-3 7-7 3 3-7z'],
  thesis: ['Thesis', 'M1 9l11-5 11 5-11 5z M5 11v6q7 5 14 0v-6 M22 10v8'],
  manuscript: ['Manuscript', 'M3 21l2-7L17 2l5 5-12 12z M14 5l5 5 M5 14l5 5 M13 21h9'],
} as const;

export const topics = [
  'Algebra', 'Algebraic geometry', 'Algebraic topology', 'Analysis', 'Arithmetic geometry',
  'Automorphic forms', 'Automorphisms', 'Birational geometry', 'Category theory', 'Class field theory',
  'Combinatorics', 'Commutative algebra', 'Complex algebraic geometry', 'Complex analysis',
  'Computational mathematics', 'Derived categories', 'Differential geometry', 'Dynamics',
  'Elliptic fibrations', 'Formalization', 'Functional analysis', 'Geometric analysis',
  'Geometric topology', 'Group theory', 'Hodge theory', 'Homological algebra',
  'Homotopy theory', 'K3 surfaces', 'Lattices', 'Lean', 'Logic', 'Mathematical physics',
  'Measure theory', 'Mirror symmetry', 'Moduli spaces', 'Number theory', 'PDE',
  'Probability', 'Projective geometry', 'Representation theory', 'Riemannian geometry', 'Set theory',
  'Stochastic processes', 'Symplectic geometry', 'Type theory',
  'Coble surfaces', 'Enriques surfaces', 'Discriminant forms', 'Flat geometry',
  'Perfectoid spaces', 'Ricci flow', 'Topos theory', 'Translation surfaces', 'Vertex algebras',
] as const;
