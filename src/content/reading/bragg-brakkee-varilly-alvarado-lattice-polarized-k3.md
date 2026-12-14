---
title: "Moduli of lattice-polarized K3 surfaces and boundedness of Brauer groups"
authors: ["Danny Bragg", "Emma Brakkee", "Anthony Várilly-Alvarado"]
year: 2025
venue: "arXiv:2510.11477v1"
url: "https://arxiv.org/abs/2510.11477v1"
arxiv: "2510.11477v1"
doi: "10.48550/arXiv.2510.11477"
addedDate: "2026-12-13"
format: preprint
tags: ["K3 surfaces", "Moduli spaces", "Lattices", "Arithmetic geometry"]
reason: >-
  Fix a primitive embedding $e:L\hookrightarrow\Lambda_{\mathrm{K3}}$ of an even hyperbolic lattice and put $\Pi=e(L)^\perp$. For a subset $\mathcal A$ of an $e$-small ample cone with $\mathcal A\cap L\ne\varnothing$, the period morphism for primitively $(L,\mathcal A)$-polarized K3 surfaces of embedding type $[e]$ identifies the complex moduli stack with $[\mathcal D(\Pi)^\circ/\widetilde{\mathrm O}(\Pi)]$, where $\mathcal D(\Pi)^\circ$ omits the $(-2)$-root hyperplanes and $\widetilde{\mathrm O}(\Pi)$ is the discriminant kernel (Theorem 5.6). Definition 3.1 cuts the positive cone using ambient roots $\delta\notin e(L)^\perp$ with $\langle e(L),\delta\rangle$ hyperbolic; for $L=U(2)$ this accounts for the additional wall missed by the ordinary Weyl chamber. Taking a very small ample cone, defined using all primitive embedding types, yields separatedness of the closure of the primitive arithmetic moduli stack outside a closed substack supported on the supersingular locus (Theorem 3.13). Which cone data on the K3 cover are compatible with the involution and forgetting morphisms in the Coble moduli problem?
abstractUrl: "https://arxiv.org/abs/2510.11477v1"
---

## The extra wall for $U(2)$

[Alexeev–Engel, Example 4.12](https://arxiv.org/html/2505.22557v4#S4), gives the small-cone wall criterion for $U(n)$. Specialize to $n=2$ using the embedding and mixed-root calculation in [research #959](https://github.com/dzackgarza/research/issues/959).

Let $u_i,v_i$ be hyperbolic bases of two summands of $\Lambda_{\mathrm{K3}}$ and embed $L=U(2)$ by $p=u_1+u_2$, $q=v_1+v_2$. Its positive quadrant is $C=\{ap+bq:a,b>0\}$ and $(ap+bq)^2=4ab$, so $L$ has no roots of square $-2$.

The ambient root $\delta=u_1-v_1$ satisfies $(\delta,p)=-1$, $(\delta,q)=1$. Its projection to $L_{\mathbb Q}$ is $(p-q)/2$ of square $-1$; its perpendicular projection also has square $-1$. Hence $\langle L,\delta\rangle$ has signature $(1,2)$, and $\delta$ belongs to the wall set of [Definition 3.1](https://arxiv.org/html/2510.11477v1#S3).

$$
(ap+bq,\delta)=b-a.
$$

Thus $a=b$ is excluded from the small ample cones even though the ordinary positive Weyl chamber contains the whole quadrant. In fact every $\delta\in\Delta^e(\Lambda_{\mathrm{K3}})$ whose perpendicular meets $C$ gives this same wall: after changing its sign, write its pairings with $p,q$ as $-m,n$ with $m,n>0$. Its projection to $L_{\mathbb Q}$ has square $-mn$, and hyperbolicity of the enlarged lattice forces the nonzero complementary projection to have negative square $-2+mn$. Consequently $mn=1$ and $m=n=1$.

The inequality holds for every primitive embedding of $U(2)$: the complementary projection is nonzero by primitivity and the absence of roots in $L$. Thus even the union over all primitive embeddings in Definition 3.2 adds no further wall. Since the displayed embedding realizes $a=b$, the two very small ample cones in $C$ are exactly $\{a>b>0\}$ and $\{b>a>0\}$ in the coordinates $ap+bq$.

See the [explicit period-fibre calculation](https://github.com/dzackgarza/research/issues/959). Proposition 3.8 and Theorems 5.5–5.6 explain why fixing a small cone rather than the ordinary chamber changes the period identification.

## Integral polarization data

[Definition 2.1](https://arxiv.org/html/2510.11477v1#S2) requires that $j(\mathcal A)$ contain an integral ample class for the polarization $j:L\hookrightarrow\operatorname{Pic}(X)$. The hypotheses of Theorems 5.5–5.6 should therefore include $\mathcal A\cap L\ne\varnothing$. Indeed, for $L=U(2)$ take $\mathcal A=\{\sqrt{2}p+q\}$ inside the small cone $a>b>0$ computed above. Primitivity of $j$ implies $j(L_{\mathbb R})\cap\operatorname{Pic}(X)=j(L)$, so the moduli stack is empty. In contrast, $\Pi$ has signature $(2,18)$, so $\mathcal D(\Pi)$ is nonempty. The countable union of proper root hyperplanes cannot cover this complex manifold, by the Baire category theorem.

With $\mathcal A\cap L\ne\varnothing$, Proposition 3.8 identifies the $(L,\mathcal A)$-polarizations of type $[e]$ with those for the whole containing small cone: if one integral class in the cone maps to an ample class, the entire cone maps into the ample cone. The period identification for the whole cone then gives the stated quotient. This distinction also separates an integral polarization datum from the very irrational real vector used in the analytic construction of Alexeev–Engel.

## Arithmetic comparison

A very small ample cone refines the wall arrangement simultaneously for all primitive embedding types (Definition 3.2). Theorem 3.13 applies to the closure of the primitive polarization locus; Corollary 3.14 gives separatedness over $\mathbb Z[1/N]$ for some positive integer $N$ depending on the polarization data. For the [Coble moduli comparison](https://github.com/dzackgarza/research/issues/797), the remaining question is how the ample cone refinement interacts with the involution and the relative forgetting maps. These theorems concern lattice-polarized K3 surfaces; they do not themselves establish a separated moduli stack of Coble surfaces or identify its monodromy.
