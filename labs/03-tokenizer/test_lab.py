"""Unit tests for Lab 03: BPE Tokenizer."""

from __future__ import annotations

import importlib.util
import pathlib
import unittest


def _load_lab():
    path = pathlib.Path(__file__).resolve().parent / "lab.py"
    spec = importlib.util.spec_from_file_location("lab_03_tokenizer", path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


lab = _load_lab()


class TestTokenizerLab(unittest.TestCase):
    def setUp(self) -> None:
        self.corpus = (
            "the systems engineer read the primary source and built the engine. "
            "the engine ran the tests and the tests proved the system worked."
        )

    def test_round_trip_and_compression(self) -> None:
        merges = lab.train_bpe(self.corpus, vocab_size=50)
        encoded = lab.encode(self.corpus, merges)
        self.assertEqual(lab.decode(encoded), self.corpus)
        self.assertLess(len(encoded), len(self.corpus))

    def test_unseen_characters_survive_round_trip(self) -> None:
        merges = lab.train_bpe(self.corpus, vocab_size=45)
        novel = "the engine @ 100% #42!"
        encoded = lab.encode(novel, merges)
        self.assertEqual(lab.decode(encoded), novel)
        self.assertIn("@", encoded)
        self.assertIn("4", encoded)

    def test_vocab_size_respected(self) -> None:
        base_chars = len(set(self.corpus))
        target = base_chars + 5
        merges = lab.train_bpe(self.corpus, vocab_size=target)
        self.assertLessEqual(base_chars + len(merges), target)
        self.assertEqual(len(merges), 5)

        # Target below or equal to base vocab yields no merges
        self.assertEqual(lab.train_bpe(self.corpus, vocab_size=base_chars), [])

    def test_deterministic_tie_breaking(self) -> None:
        # "ab" and "cd" are the only repeated pairs (both count=2);
        # lexicographic tie-break picks ("a", "b") before ("c", "d").
        text = "abxcdyabzcd"
        base = len(set(text))
        merges_a = lab.train_bpe(text, vocab_size=base + 2)
        merges_b = lab.train_bpe(text, vocab_size=base + 2)
        self.assertEqual(merges_a, merges_b)
        self.assertEqual(merges_a, [("a", "b"), ("c", "d")])

    def test_vocab_from_merges(self) -> None:
        merges = [("t", "h"), ("th", "e")]
        vocab = lab.vocab_from_merges(merges)
        self.assertEqual(vocab, {"t", "h", "th", "e", "the"})

    def test_rejects_invalid_vocab_size(self) -> None:
        with self.assertRaises(ValueError):
            lab.train_bpe("abc", vocab_size=0)


if __name__ == "__main__":
    unittest.main()
