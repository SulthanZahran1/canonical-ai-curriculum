# Lab 05: Finite-Difference Gradient Check

## Predict before you run

You hand-write backpropagation for a two-layer multilayer perceptron (MLP) with `tanh` hidden units and squared error loss. If you accidentally omit the `1 - h^2` derivative of `tanh` in `backward`, which layer's gradients (`w2`/`b2` versus `w1`/`b1`) will fail the finite-difference check, and which will still pass? Write down your prediction before running the trace.

## The mechanism

Central finite differences estimate the partial derivative with respect to any scalar weight `theta` using only the forward pass:

```
  dL / dtheta  ~=  ( L(theta + eps) - L(theta - eps) ) / (2 * eps)
```

Because central differences cancel the second-order Taylor error term, `eps = 1e-5` in 64-bit floating point routinely matches an exact analytical derivative to a relative error below `1e-8`. Comparing every analytical gradient against its numerical twin catches sign errors, missing chain-rule factors, and indexing bugs immediately.

## Run

```bash
# Run the gradient check and one training step trace
make lab-05
# or directly:
python3 labs/05-gradient-check/cmd/main.py

# Run unit tests
python3 -m unittest labs/05-gradient-check/test_lab.py
```

## Socratic checks

1. Why does central difference `(L(theta + eps) - L(theta - eps)) / (2 * eps)` give much smaller truncation error than one-sided difference `(L(theta + eps) - L(theta)) / eps`?
2. Why does setting `eps = 1e-15` ruin the numerical gradient in IEEE 754 float64 arithmetic?
3. In the backward pass of `h = tanh(z)`, where does the factor `(1 - h^2)` come from?
4. Why is `relative_error(0.0, 0.0)` defined as `0.0` instead of computing `0.0 / 0.0`?
5. If layer 2 gradients pass (`< 1e-8`) while layer 1 gradients fail (`> 1e-1`), where in the chain rule should you look first?

## Done when

- `python3 -m unittest labs/05-gradient-check/test_lab.py` passes all checks with max relative error below `1e-6`.
- You can break one derivative in `backward`, watch `check_gradients` isolate the broken parameter group, and restore it.
- You have logged your verified level on `math-gradients` via `tutor/tutor.py`.
