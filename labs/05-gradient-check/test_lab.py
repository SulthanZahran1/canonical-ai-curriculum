"""Unit tests for Lab 05: Finite-Difference Gradient Check."""

from __future__ import annotations

import importlib.util
import pathlib
import unittest


def _load_lab():
    path = pathlib.Path(__file__).resolve().parent / "lab.py"
    spec = importlib.util.spec_from_file_location("lab_05_gradient_check", path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


lab = _load_lab()


def _dict_shape(d: dict) -> dict:
    return {
        k: (_dict_shape(v) if isinstance(v, dict) else "float")
        for k, v in d.items()
    }


class TestGradientCheckLab(unittest.TestCase):
    def test_relative_errors_below_1e_6(self) -> None:
        params = lab.default_params()
        x = [0.8, -0.4]
        y = 1.25
        errors = lab.check_gradients(params, x, y)
        self.assertGreater(len(errors), 0)
        for name, err in errors.items():
            self.assertLess(err, 1e-6, f"High relative error for {name}: {err}")

    def test_loss_decreases_after_gradient_step(self) -> None:
        params = lab.default_params()
        x = [0.8, -0.4]
        y = 1.25
        loss_before, _ = lab.forward(params, x, y)
        grads = lab.backward(params, x, y)
        next_params = lab.sgd_step(params, grads, lr=0.1)
        loss_after, _ = lab.forward(next_params, x, y)
        self.assertLess(loss_after, loss_before)

    def test_gradient_shapes_match_params(self) -> None:
        params = lab.default_params()
        x = [0.5, 0.2]
        y = -0.3
        ana = lab.backward(params, x, y)
        num = lab.numerical_gradient(params, x, y)
        self.assertEqual(_dict_shape(ana), _dict_shape(params))
        self.assertEqual(_dict_shape(num), _dict_shape(params))

    def test_zero_gradient_on_zero_target_handled(self) -> None:
        zero_params = {
            "w1": {"h0": {"0": 0.0, "1": 0.0}, "h1": {"0": 0.0, "1": 0.0}},
            "b1": {"h0": 0.0, "h1": 0.0},
            "w2": {"h0": 0.0, "h1": 0.0},
            "b2": {"out": 0.0},
        }
        x = [1.0, -2.0]
        loss, _ = lab.forward(zero_params, x)
        self.assertEqual(loss, 0.0)
        errors = lab.check_gradients(zero_params, x, y=0.0)
        for name, err in errors.items():
            self.assertEqual(err, 0.0, f"Expected zero error for {name}, got {err}")

    def test_relative_error_zero_pair(self) -> None:
        self.assertEqual(lab.relative_error(0.0, 0.0), 0.0)
        self.assertAlmostEqual(lab.relative_error(1.0, 1.0001), 0.0001 / 1.0001)


if __name__ == "__main__":
    unittest.main()
