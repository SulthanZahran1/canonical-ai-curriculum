# Lesson 5.3: Matrix calculus and backprop

## Why this lesson

Automatic differentiation frameworks compute gradients for you until you write a custom loss, a fused kernel, or a low-level layer from scratch. When a hand-written backward pass has a flipped sign, a dropped activation derivative, or a missing transpose, the program rarely throws an exception. The loss simply plateaus or drifts upward while every tensor shape still looks valid.

Knowing the multivariable chain rule lets you derive exact backward passes, and central finite-difference gradient checking gives you an independent mechanical oracle that pinpoints the exact broken parameter group down to floating-point precision.

## Read

- [Parr and Howard: The Matrix Calculus You Need For Deep Learning](https://explained.ai/matrix-calculus/).
  Read for: vector-by-vector Jacobians, elementwise activation derivatives, and applying the multivariable chain rule step by step.
- [Deisenroth, Faisal, and Ong: Mathematics for Machine Learning](https://mml-book.github.io/), Chapter 5 (vector calculus).
  Read for: partial derivatives, gradients, total derivatives, and backpropagation as reverse-mode automatic differentiation.
- [labs/05-gradient-check/lab.py](../../../labs/05-gradient-check/lab.py) source code.
  Read for: how a two-layer `tanh` multilayer perceptron (MLP) caches forward activations, applies the chain rule in `backward`, and verifies every leaf parameter with central finite differences.

## The mechanism

```text
  Forward pass:
    z1 = W1 x + b1   -->   h1 = tanh(z1)   -->   y_hat = W2 h1 + b2
    L  = 0.5 * (y_hat - y)^2

  Backward pass (reverse-mode chain rule):
    dL / dy_hat = (y_hat - y)
    dL / dW2    = (dL / dy_hat) * h1
    dL / dh1    = (dL / dy_hat) * W2
    dL / dz1    = (dL / dh1) * (1 - h1^2)     <-- derivative of tanh(z1)
    dL / dW1    = (dL / dz1) * x

  Numerical oracle (central difference, eps = 1e-5):
    num_grad = ( L(theta + eps) - L(theta - eps) ) / (2 * eps)
    rel_err  = |ana - num| / max(|ana|, |num|, 1e-12)
```

Backpropagation is reverse-mode automatic differentiation: it starts at the scalar loss (`dL / dL = 1`) and multiplies upstream gradients by each node's local derivative as it walks backward through the computation graph. Saving intermediate values like `h1` during the forward pass avoids recomputing them during backward.

Each local derivative follows elementary calculus. For `L = 0.5 * (y_hat - y)^2`, the factor `0.5` cancels the exponent `2`, leaving `dL / dy_hat = y_hat - y`. For `h1 = tanh(z1)`, the derivative is `1 - tanh(z1)^2 = 1 - h1^2`. Multiplying upstream `dL / dh1` by `1 - h1^2` produces `dL / dz1`, which then distributes into `b1` and `W1`.

Central finite differences test every scalar parameter `theta` using only `forward`: perturb `theta` by `+eps` and `-eps` and divide the loss change by `2 * eps`. Because the `+eps` and `-eps` Taylor expansions cancel the `O(eps)` second-order error term, truncation error drops to `O(eps^2)`.

Choosing `eps` balances truncation error against floating-point cancellation: too large (`1e-1`) misses curvature; too small (`1e-15` in 64-bit IEEE 754 floats) loses significant digits when subtracting two nearly equal losses. Relative error catches tiny-scale bugs while guarding the `0 / 0` case when both gradients are zero.

## Do

Run `make lab-05` (from [labs/05-gradient-check/README.md](../../../labs/05-gradient-check/README.md)) and record the clean baseline max relative error and loss drop.

Next, intentionally break the `tanh` derivative in `labs/05-gradient-check/lab.py` (for example, replace `1.0 - h1[h_key] * h1[h_key]` with `1.0`), run `python3 labs/05-gradient-check/cmd/main.py` and `python3 -m unittest labs/05-gradient-check/test_lab.py`, and record the exact failing parameter names and relative errors. Finally, restore the exact original line in `labs/05-gradient-check/lab.py`, re-run `make lab-05` and the unit tests, and confirm max relative error drops back below `1e-6` with all tests green. Save your before, broken, and restored output in a short verification log.

Acceptance checks:

1. Your log captures the clean `make lab-05` baseline (max relative error `< 1e-6`), the broken run showing layer-1 failures, and the restored green run.
2. Your log explains why `w2` and `b2` relative errors stay tiny during the broken `tanh` run while `w1` and `b1` fail.
3. `git diff labs/05-gradient-check/lab.py` is empty at the end and `python3 -m unittest labs/05-gradient-check/test_lab.py` passes cleanly.

## Socratic checks

1. Why does central difference `(L(theta + eps) - L(theta - eps)) / (2 * eps)` achieve much lower truncation error than one-sided difference `(L(theta + eps) - L(theta)) / eps`?
2. Why does picking `eps = 1e-15` in 64-bit floating point break numerical gradient checking?
3. In `labs/05-gradient-check`, if you break the `tanh` derivative inside `backward`, which parameter groups (`w1`, `b1`, `w2`, `b2`) do you predict fail the `1e-6` threshold and which still pass?
4. In `labs/05-gradient-check`, if `y = 0.0` and all weights are set so `y_hat = 0.0`, what do you predict both analytical and numerical gradients equal, and what does `relative_error` return?
5. Suppose all analytical gradients match central finite differences to `1e-10`, yet taking a gradient step with `lr = 10.0` makes the loss explode. What does that tell you about the bug?

## Done when

1. Your before/broken/restored gradient-check log passes all three acceptance checks and leaves `labs/05-gradient-check/lab.py` cleanly restored.
2. All unit tests in `labs/05-gradient-check/test_lab.py` pass locally.
3. Teach-back: derive `dL / dW1` for the two-layer `tanh` MLP on blank paper and explain how finite differences isolate backward-pass bugs.

## Next

Continue to [Lesson 5.4: Reading papers with math](04-reading-papers-with-math.md).
