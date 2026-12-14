# Pillar 5: Advanced ML math

## Why this exists

Machine learning papers look intimidating mostly because they compress matrix shapes, probability distributions, and chain-rule derivatives into dense notation. Software engineers often either skip the equations entirely or try to re-read four years of undergraduate math textbooks before writing a line of code.

This pillar focuses only on the math required to read papers and debug training code: linear algebra for tensor shapes, probability for loss functions and sampling, and matrix calculus for backpropagation. Every analytical derivative gets checked against a numerical finite difference so silent sign or shape bugs never survive.

## The sequence

| Step | Source | Focus |
| --- | --- | --- |
| 1 | Parr and Howard, *The Matrix Calculus You Need For Deep Learning* | Vector and matrix derivatives, Jacobians, and the chain rule used in backpropagation |
| 2 | Deisenroth, Faisal, and Ong, *Mathematics for Machine Learning* | Linear algebra, matrix decompositions, vector calculus, probability, and optimization |
| 3 | MIT 6.042J: Mathematics for Computer Science | Proofs, discrete structures, counting, and discrete probability foundations |
| 4 | Harvard Stat 110: Probability | Random variables, conditioning, Bayes' rule, expectation, variance, and distributions |
| 5 | Kevin Murphy, *Probabilistic Machine Learning* | Probabilistic modeling, maximum likelihood, cross-entropy, and inference |

## Lesson sequence

1. [Lesson 5.1: Linear algebra for shapes](lessons/05-math/01-linear-algebra-for-shapes.md) - Matrix multiplication rules, batched attention shapes, and catching silent broadcasts.
2. [Lesson 5.2: Probability and losses](lessons/05-math/02-probability-and-losses.md) - Maximum likelihood estimation, stable softmax, and categorical cross-entropy versus squared error.
3. [Lesson 5.3: Matrix calculus and backprop](lessons/05-math/03-matrix-calculus-and-backprop.md) - Reverse-mode chain rule and central finite-difference gradient verification.
4. [Lesson 5.4: Reading papers with math](lessons/05-math/04-reading-papers-with-math.md) - Four-part paper breakdowns and 50-line equation reimplementations.

## The mechanism

```
  Forward pass:   x --> [ W1, b1 ] --> tanh(z1) --> [ W2, b2 ] --> y_hat --> L = 0.5*(y_hat - y)^2

  Analytical gradient (chain rule):   dL / dtheta   via backward pass

  Numerical gradient (central diff):  ( L(theta + eps) - L(theta - eps) ) / (2 * eps)

  Relative error:                     |ana - num| / max(|ana|, |num|, 1e-12)
```

Backpropagation is the chain rule applied from the scalar loss back to every weight in a network. Writing it by hand is error-prone because a single missing transpose, dropped factor of `1 - h^2`, or flipped sign produces a model that still runs without crashing while silently failing to learn. Central finite differences perturb each scalar parameter by `+eps` and `-eps` and measure how much the forward loss moves, giving a slow but independent ground truth. When every parameter's analytical gradient matches its numerical gradient to a relative error below `1e-6`, you have verified both your calculus and your code.

## Build

Lab: [labs/05-gradient-check/README.md](../labs/05-gradient-check/README.md) | Interactive companion: [Math decoder](https://labs.zahranm.dev/curriculum/interactive/math-decoder/) (in [Interactive labs](https://labs.zahranm.dev/curriculum/interactive/))

Command:

```bash
make lab-05
```

Acceptance criteria:

1. `python3 -m unittest labs/05-gradient-check/test_lab.py` passes all tests, confirming relative error below `1e-6`, loss decrease after one gradient step, matching gradient dict shapes, and safe handling of a zero gradient on a zero target.
2. Running `make lab-05` prints the maximum relative error across all parameters plus the loss before and after one gradient descent step.
3. You can intentionally introduce one bug in `backward` (such as omitting the `tanh` derivative), watch `check_gradients` pinpoint the exact parameter group, and fix it.

## Socratic checks

Answer each question without looking at your notes.

1. Why does central difference `(f(x + eps) - f(x - eps)) / (2 * eps)` beat one-sided difference `(f(x + eps) - f(x)) / eps` for gradient checking?
2. What happens to the numerical gradient if `eps` is chosen too large (like `1e-1`) versus too small (like `1e-15` in 64-bit floating point)?
3. In a two-layer multilayer perceptron (MLP) with `tanh` hidden activation, why does the backward pass multiply the upstream gradient by `1 - h^2`?
4. Why do we check relative error instead of absolute difference when comparing analytical and numerical gradients?
5. If a parameter's analytical gradient and numerical gradient are both `0.0`, why does a naive formula `|a - b| / (|a| + |b|)` crash, and how should you handle it?
6. When reading a machine learning paper, what four items must you extract before claiming you understand it?

## Done when

1. All tests in `labs/05-gradient-check/test_lab.py` pass and you can derive every derivative in the two-layer MLP by hand on paper.
2. You reach level 4/5 on `math-gradients` in `tutor/tutor.py` across at least two independent checks.
3. You have written a four-part paper note (problem, mechanism, evidence, failure mode) and reimplemented one core equation or algorithm from a primary paper in the curriculum.

## Sources

- [Parr and Howard: The Matrix Calculus You Need For Deep Learning](https://explained.ai/matrix-calculus/) - Free online
- [Deisenroth, Faisal, and Ong: Mathematics for Machine Learning](https://mml-book.github.io/) - Free PDF
- [MIT 6.042J: Mathematics for Computer Science](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/) - Free
- [Harvard Stat 110: Probability](https://stat110.hsites.harvard.edu/) - Free
- [Kevin Murphy: Probabilistic Machine Learning](https://probml.github.io/pml-book/) - Free online PDF
