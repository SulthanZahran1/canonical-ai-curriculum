"""Lab 05: Two-layer tanh MLP backpropagation and finite-difference gradient check."""

from __future__ import annotations

import copy
import math
from typing import Any


def default_params() -> dict[str, Any]:
    """Return a deterministic 2-input -> 3-hidden (tanh) -> 1-output parameter dict."""
    return {
        "w1": {
            "h0": {"0": 0.45, "1": -0.35},
            "h1": {"0": -0.25, "1": 0.60},
            "h2": {"0": 0.30, "1": 0.15},
        },
        "b1": {"h0": 0.10, "h1": -0.05, "h2": 0.02},
        "w2": {"h0": 0.50, "h1": -0.40, "h2": 0.35},
        "b2": {"out": 0.05},
    }


def forward(
    params: dict[str, Any], x: list[float] | tuple[float, ...], y: float = 0.0
) -> tuple[float, dict[str, Any]]:
    """Run forward pass and return (squared_error_loss, cache)."""
    z1: dict[str, float] = {}
    h1: dict[str, float] = {}
    for h_key, row in params["w1"].items():
        acc = params["b1"][h_key]
        for i_key, weight in row.items():
            acc += weight * x[int(i_key)]
        z1[h_key] = acc
        h1[h_key] = math.tanh(acc)

    y_hat = params["b2"]["out"]
    for h_key, weight in params["w2"].items():
        y_hat += weight * h1[h_key]

    diff = y_hat - y
    loss = 0.5 * diff * diff
    cache = {"x": list(x), "y": float(y), "z1": z1, "h1": h1, "y_hat": y_hat}
    return loss, cache


def backward(
    params: dict[str, Any], x: list[float] | tuple[float, ...], y: float
) -> dict[str, Any]:
    """Compute exact analytical gradients matching the nested dict shape of params."""
    _, cache = forward(params, x, y)
    h1 = cache["h1"]
    d_yhat = cache["y_hat"] - y

    grad_b2 = {"out": d_yhat}
    grad_w2: dict[str, float] = {}
    grad_b1: dict[str, float] = {}
    grad_w1: dict[str, dict[str, float]] = {}

    for h_key, row in params["w1"].items():
        grad_w2[h_key] = d_yhat * h1[h_key]
        d_h = d_yhat * params["w2"][h_key]
        d_z = d_h * (1.0 - h1[h_key] * h1[h_key])
        grad_b1[h_key] = d_z
        grad_w1[h_key] = {
            i_key: d_z * x[int(i_key)] for i_key in row
        }

    return {"w1": grad_w1, "b1": grad_b1, "w2": grad_w2, "b2": grad_b2}


def _iter_leaf_paths(tree: dict[str, Any], prefix: tuple[str, ...] = ()):
    for key, val in tree.items():
        path = prefix + (key,)
        if isinstance(val, dict):
            yield from _iter_leaf_paths(val, path)
        else:
            yield path, float(val)


def _get_path(tree: dict[str, Any], path: tuple[str, ...]) -> float:
    node: Any = tree
    for key in path:
        node = node[key]
    return float(node)


def _set_path(tree: dict[str, Any], path: tuple[str, ...], value: float) -> None:
    node: Any = tree
    for key in path[:-1]:
        node = node[key]
    node[path[-1]] = value


def numerical_gradient(
    params: dict[str, Any],
    x: list[float] | tuple[float, ...],
    y: float,
    eps: float = 1e-5,
) -> dict[str, Any]:
    """Compute central finite-difference gradients for every leaf float in params."""
    if eps <= 0.0:
        raise ValueError("eps must be positive")
    work = copy.deepcopy(params)
    grads = copy.deepcopy(params)

    for path, orig in _iter_leaf_paths(params):
        _set_path(work, path, orig + eps)
        loss_plus, _ = forward(work, x, y)
        _set_path(work, path, orig - eps)
        loss_minus, _ = forward(work, x, y)
        _set_path(work, path, orig)
        _set_path(grads, path, (loss_plus - loss_minus) / (2.0 * eps))

    return grads


def relative_error(a: float, b: float) -> float:
    """Return relative error between two scalar derivatives, handling 0 safely."""
    if a == 0.0 and b == 0.0:
        return 0.0
    return abs(a - b) / max(abs(a), abs(b), 1e-12)


def check_gradients(
    params: dict[str, Any],
    x: list[float] | tuple[float, ...],
    y: float,
    eps: float = 1e-5,
) -> dict[str, float]:
    """Map dotted parameter name to relative error between analytical and numerical grad."""
    ana = backward(params, x, y)
    num = numerical_gradient(params, x, y, eps=eps)
    errors: dict[str, float] = {}
    for path, _ in _iter_leaf_paths(params):
        name = ".".join(path)
        errors[name] = relative_error(_get_path(ana, path), _get_path(num, path))
    return errors


def sgd_step(params: dict[str, Any], grads: dict[str, Any], lr: float = 0.1) -> dict[str, Any]:
    """Return updated parameters after one gradient descent step."""
    updated = copy.deepcopy(params)
    for path, val in _iter_leaf_paths(params):
        g = _get_path(grads, path)
        _set_path(updated, path, val - lr * g)
    return updated
