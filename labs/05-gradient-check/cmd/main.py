#!/usr/bin/env python3
"""Runnable trace for Lab 05: Finite-Difference Gradient Check."""

from __future__ import annotations

import pathlib
import sys

LAB_DIR = pathlib.Path(__file__).resolve().parents[1]
if str(LAB_DIR) not in sys.path:
    sys.path.insert(0, str(LAB_DIR))

import lab  # noqa: E402


def main() -> None:
    params = lab.default_params()
    x = [0.8, -0.4]
    y = 1.25

    errors = lab.check_gradients(params, x, y, eps=1e-5)
    max_name, max_err = max(errors.items(), key=lambda kv: kv[1])

    loss_before, _ = lab.forward(params, x, y)
    grads = lab.backward(params, x, y)
    updated = lab.sgd_step(params, grads, lr=0.1)
    loss_after, _ = lab.forward(updated, x, y)

    print("Lab 05: Two-Layer tanh MLP Gradient Check (eps=1e-5)")
    print(f"{'Parameter':<12}  {'Rel Error':>14}")
    print("-" * 28)
    for name in sorted(errors):
        print(f"{name:<12}  {errors[name]:>14.3e}")

    print(f"\nMax relative error: {max_err:.3e} ({max_name}) [threshold < 1e-6]")
    print(f"Loss before step: {loss_before:.6f} -> after step (lr=0.1): {loss_after:.6f}")


if __name__ == "__main__":
    main()
