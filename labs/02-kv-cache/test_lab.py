"""Unit tests for Lab 02: KV Cache and Roofline."""

from __future__ import annotations

import importlib.util
import pathlib
import unittest


def _load_lab():
    path = pathlib.Path(__file__).resolve().parent / "lab.py"
    spec = importlib.util.spec_from_file_location("lab_02_kv_cache", path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


lab = _load_lab()
GIB = 1024**3


class TestKVCacheLab(unittest.TestCase):
    def test_llama3_8b_single_sequence_is_1_gib(self) -> None:
        size = lab.kv_cache_bytes(
            layers=32,
            kv_heads=8,
            head_dim=128,
            seq_len=8192,
            batch=1,
            bytes_per_elem=2,
        )
        self.assertEqual(size, GIB)

    def test_linear_scaling_in_seq_len_and_batch(self) -> None:
        base = lab.kv_cache_bytes(32, 8, 128, 1024, 1, 2)
        double_seq = lab.kv_cache_bytes(32, 8, 128, 2048, 1, 2)
        quad_batch = lab.kv_cache_bytes(32, 8, 128, 1024, 4, 2)
        self.assertEqual(double_seq, 2 * base)
        self.assertEqual(quad_batch, 4 * base)

    def test_max_batch_rounds_down(self) -> None:
        # 2.9 GiB budget with 1 GiB per sequence -> max batch 2
        budget = int(2.9 * GIB)
        max_b = lab.max_batch_for_budget(budget, 32, 8, 128, 8192, 2)
        self.assertEqual(max_b, 2)

        # Less than 1 sequence -> 0
        self.assertEqual(
            lab.max_batch_for_budget(GIB - 1, 32, 8, 128, 8192, 2),
            0,
        )

    def test_decode_step_roofline_h100(self) -> None:
        step_ms = lab.decode_step_ms(16e9, 3.35e12)
        self.assertAlmostEqual(step_ms, 4.7761194, places=5)

    def test_rejects_non_positive_values(self) -> None:
        with self.assertRaises(ValueError):
            lab.kv_cache_bytes(0, 8, 128, 8192, 1)
        with self.assertRaises(ValueError):
            lab.kv_cache_bytes(32, -1, 128, 8192, 1)
        with self.assertRaises(ValueError):
            lab.kv_cache_bytes(32, 8, 128, 8192, 0)
        with self.assertRaises(ValueError):
            lab.max_batch_for_budget(0, 32, 8, 128, 8192)
        with self.assertRaises(ValueError):
            lab.decode_step_ms(0, 3.35e12)
        with self.assertRaises(ValueError):
            lab.decode_step_ms(16e9, -1.0)


if __name__ == "__main__":
    unittest.main()
