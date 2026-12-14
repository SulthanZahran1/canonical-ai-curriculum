"""Unit tests for Lab 01: Tail Latency."""

from __future__ import annotations

import importlib.util
import pathlib
import unittest


def _load_lab():
    path = pathlib.Path(__file__).resolve().parent / "lab.py"
    spec = importlib.util.spec_from_file_location("lab_01_tail_latency", path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


lab = _load_lab()


class TestTailLatencyLab(unittest.TestCase):
    def test_percentile_nearest_rank(self) -> None:
        data = [15.0, 20.0, 35.0, 40.0, 50.0]
        self.assertEqual(lab.percentile(data, 0), 15.0)
        self.assertEqual(lab.percentile(data, 20), 15.0)
        self.assertEqual(lab.percentile(data, 50), 35.0)
        self.assertEqual(lab.percentile(data, 95), 50.0)
        self.assertEqual(lab.percentile(data, 100), 50.0)

        hundred = [float(i) for i in range(1, 101)]
        self.assertEqual(lab.percentile(hundred, 50), 50.0)
        self.assertEqual(lab.percentile(hundred, 95), 95.0)
        self.assertEqual(lab.percentile(hundred, 99), 99.0)

    def test_deterministic_seed(self) -> None:
        run_a = lab.simulate(n_shards=10, trials=500, seed=42)
        run_b = lab.simulate(n_shards=10, trials=500, seed=42)
        self.assertEqual(run_a, run_b)

    def test_p99_grows_with_shard_count(self) -> None:
        s1 = lab.summarize(lab.simulate(n_shards=1, trials=2000, seed=7))
        s10 = lab.summarize(lab.simulate(n_shards=10, trials=2000, seed=7))
        s100 = lab.summarize(lab.simulate(n_shards=100, trials=2000, seed=7))

        self.assertLess(s1["p99"], s10["p99"])
        self.assertLess(s10["p99"], s100["p99"])
        self.assertGreater(s100["p50"], 400.0)

    def test_rejects_zero_or_negative_shards(self) -> None:
        with self.assertRaises(ValueError):
            lab.simulate(n_shards=0)
        with self.assertRaises(ValueError):
            lab.simulate(n_shards=-3)

    def test_summarize_keys(self) -> None:
        stats = lab.summarize([10.0, 20.0, 30.0])
        self.assertEqual(set(stats.keys()), {"p50", "p95", "p99", "max", "mean"})
        self.assertAlmostEqual(stats["mean"], 20.0)
        self.assertEqual(stats["max"], 30.0)


if __name__ == "__main__":
    unittest.main()
