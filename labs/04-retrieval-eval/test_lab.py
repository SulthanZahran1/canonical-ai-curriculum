"""Unit tests for Lab 04: BM25 Retrieval and Offline Evaluation."""

from __future__ import annotations

import importlib.util
import math
import pathlib
import unittest


def _load_lab():
    path = pathlib.Path(__file__).resolve().parent / "lab.py"
    spec = importlib.util.spec_from_file_location("lab_04_retrieval_eval", path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


lab = _load_lab()


class TestRetrievalEvalLab(unittest.TestCase):
    def test_tokenize_lowercase_alphanumeric(self) -> None:
        self.assertEqual(
            lab.tokenize("BM25: Paged-Attention (v2)!"),
            ["bm25", "paged", "attention", "v2"],
        )

    def test_exact_term_document_ranks_first(self) -> None:
        docs = [
            "Distributed consensus protocols replicate logs across servers.",
            "PagedAttention eliminates KV cache fragmentation using memory blocks.",
            "Byte pair encoding merges frequent character pairs into tokens.",
        ]
        ranked = lab.bm25_rank("PagedAttention KV cache", docs)
        self.assertEqual(ranked[0][0], 1)
        self.assertGreater(ranked[0][1], ranked[1][1])

    def test_metrics_match_hand_computed_values(self) -> None:
        # Ranked docs: [2, 0, 1, 3], relevant set: {0, 3}
        # Rank 1: doc 2 (not rel)
        # Rank 2: doc 0 (rel) -> first hit at pos 2 -> MRR = 1/2 = 0.5
        # Top 3: [2, 0, 1] -> 1 of 2 relevant -> Recall@3 = 0.5
        # DCG@3 = 1/log2(3)
        # IDCG@3 (2 relevant) = 1/log2(2) + 1/log2(3)
        ranked = [(2, 3.0), (0, 2.0), (1, 1.0), (3, 0.5)]
        relevant = {0, 3}

        self.assertAlmostEqual(lab.recall_at_k(ranked, relevant, k=3), 0.5)
        self.assertAlmostEqual(lab.mrr(ranked, relevant), 0.5)

        expected_dcg = 1.0 / math.log2(3)
        expected_idcg = (1.0 / math.log2(2)) + (1.0 / math.log2(3))
        self.assertAlmostEqual(
            lab.ndcg_at_k(ranked, relevant, k=3),
            expected_dcg / expected_idcg,
            places=8,
        )

    def test_empty_query_returns_zeros(self) -> None:
        docs = ["raft consensus", "kv cache"]
        ranked = lab.bm25_rank("", docs)
        self.assertEqual(ranked, [(0, 0.0), (1, 0.0)])

        ranked_punct = lab.bm25_rank("!!! ---", docs)
        self.assertEqual(ranked_punct, [(0, 0.0), (1, 0.0)])

    def test_k_larger_than_ranking_is_handled(self) -> None:
        ranked = [1, 0]
        relevant = {0}
        self.assertAlmostEqual(lab.recall_at_k(ranked, relevant, k=10), 1.0)
        self.assertAlmostEqual(
            lab.ndcg_at_k(ranked, relevant, k=10),
            1.0 / math.log2(3),
            places=8,
        )
        self.assertEqual(lab.recall_at_k(ranked, relevant, k=0), 0.0)
        self.assertEqual(lab.ndcg_at_k(ranked, relevant, k=0), 0.0)


if __name__ == "__main__":
    unittest.main()
