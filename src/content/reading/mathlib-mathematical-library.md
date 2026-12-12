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
reason: "Why can Lean form the total complex of a first-quadrant double complex without a new construction of direct sums? Each antidiagonal is finite. The library’s account of type classes explains how to make that local proof available to the general construction."
---

In [the first-quadrant calculation](https://github.com/dzackgarza/lean-categories/blob/HEAD/FC05U045Probe.lean), both coordinates of a pair with $i+j=n$ lie between zero and $n$, so the antidiagonal embeds into a finite square. Follow `firstQuadrantHasTotal` from the local `Finite` instance to `infer_instance`. The paper explains the design principle. The linked Lean code supplies the application.
