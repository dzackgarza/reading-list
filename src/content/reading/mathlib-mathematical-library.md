---
title: "The Lean Mathematical Library"
authors: ["The mathlib Community"]
year: 2020
venue: "Proceedings of the 9th ACM SIGPLAN International Conference on Certified Programs and Proofs, 367–381"
url: "https://doi.org/10.1145/3372885.3373824"
doi: "10.1145/3372885.3373824"
addedDate: "2026-12-11"
tags: ["Lean","Formalization","Type theory"]
arxiv: "1910.09336"
format: "paper"
reason: >-
  Lean synthesizes an instance of a type class by applying a registered instance and recursively solving its instance arguments (§4).
  For a first-quadrant double complex $K$ in an abelian category, the antidiagonal $i+j=n$ has $n+1$ terms. A local finiteness instance lets Lean infer the existence of the coproduct $\bigoplus_{i+j=n}K_{i,j}$. For an unbounded double complex with finite support on each antidiagonal, indexing the sum by the nonzero terms again requires only finite coproducts.
---

In the [first-quadrant formalization](https://github.com/dzackgarza/lean-categories/blob/HEAD/FC05U045Probe.lean), both coordinates of each pair lie between $0$ and $n$. The injection into the finite square supplies the local `Finite` instance used by `firstQuadrantHasTotal`. The construction uses finiteness of the indexing set without choosing an ordering of its elements.
