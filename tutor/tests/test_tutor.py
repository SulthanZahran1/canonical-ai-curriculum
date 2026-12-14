"""Unit tests for tutor/tutor.py and tutor/curriculum.json."""

from __future__ import annotations

import contextlib
import datetime as dt
import io
import json
import pathlib
import re
import sys
import tempfile
import unittest

TUTOR_DIR = pathlib.Path(__file__).resolve().parents[1]
REPO_ROOT = TUTOR_DIR.parent
if str(TUTOR_DIR) not in sys.path:
    sys.path.insert(0, str(TUTOR_DIR))

import tutor  # noqa: E402


def heading_slugs(markdown_text: str) -> set[str]:
    slugs: set[str] = set()
    for line in markdown_text.splitlines():
        match = re.match(r"^#{1,6}\s+(.+?)\s*$", line)
        if not match:
            continue
        title = match.group(1).strip().lower()
        title = re.sub(r"[^a-z0-9\s-]", "", title)
        slug = re.sub(r"\s+", "-", title).strip("-")
        if slug:
            slugs.add(slug)
    return slugs


class TestTutorCLI(unittest.TestCase):
    def setUp(self) -> None:
        self._tmpdir = tempfile.TemporaryDirectory()
        self.progress_path = pathlib.Path(self._tmpdir.name) / "progress.json"

    def tearDown(self) -> None:
        self._tmpdir.cleanup()

    def run_cli(self, *args: str) -> tuple[int, str, str]:
        out = io.StringIO()
        err = io.StringIO()
        argv = ["--progress", str(self.progress_path), *args]
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            rc = tutor.main(argv)
        return rc, out.getvalue(), err.getvalue()

    def test_curriculum_loads_and_paths_and_anchors_exist(self) -> None:
        curriculum = tutor.load_curriculum()
        self.assertEqual(curriculum["target_level"], 4)
        ids = [m["id"] for m in curriculum["modules"]]
        self.assertEqual(
            ids,
            [
                "systems-tail",
                "inference-kv",
                "research-tokenizer",
                "engineering-retrieval",
                "math-gradients",
            ],
        )
        for mod in curriculum["modules"]:
            page = REPO_ROOT / mod["path"]
            self.assertTrue(page.is_file(), f"Missing page {page}")
            slugs = heading_slugs(page.read_text(encoding="utf-8"))
            anchor = mod["anchor"].lstrip("#")
            self.assertIn(anchor, slugs, f"Anchor #{anchor} missing in {page}")

    def test_status_shows_five_modules_and_blocks(self) -> None:
        rc, out, err = self.run_cli("status")
        self.assertEqual(rc, 0, err)
        for mod_id in [
            "systems-tail",
            "inference-kv",
            "research-tokenizer",
            "engineering-retrieval",
            "math-gradients",
        ]:
            self.assertIn(mod_id, out)
        self.assertIn(tutor.LIGHT_BLOCK, out)
        self.assertIn("0%", out)
        self.assertFalse(
            self.progress_path.exists(),
            "status must not create progress.json",
        )

    def test_log_updates_level_and_review_dates(self) -> None:
        rc, out, err = self.run_cli(
            "log",
            "systems-tail",
            "3",
            "--evidence",
            "Derived 1-(1-p)^N",
            "--note",
            "Check hedged requests next",
            "--date",
            "2026-05-01",
        )
        self.assertEqual(rc, 0, err)
        self.assertIn(tutor.FILLED_BLOCK, out)
        data = json.loads(self.progress_path.read_text(encoding="utf-8"))
        entry = data["modules"]["systems-tail"]
        self.assertEqual(entry["level"], 3)
        self.assertEqual(entry["last_reviewed"], "2026-05-01")
        self.assertEqual(entry["next_review"], "2026-05-08")
        self.assertEqual(len(entry["evidence"]), 1)
        self.assertEqual(len(entry["notes"]), 1)

        rc, _, err = self.run_cli(
            "log", "systems-tail", "4", "--date", "2026-05-10"
        )
        self.assertEqual(rc, 0, err)
        data = json.loads(self.progress_path.read_text(encoding="utf-8"))
        entry = data["modules"]["systems-tail"]
        self.assertEqual(entry["level"], 4)
        self.assertEqual(entry["next_review"], "2026-05-31")

    def test_empty_progress_file_is_treated_as_fresh(self) -> None:
        self.progress_path.write_text("", encoding="utf-8")
        rc, out, err = self.run_cli("status")
        self.assertEqual(rc, 0, err)
        self.assertIn("0%", out)

    def test_invalid_progress_json_reports_error(self) -> None:
        self.progress_path.write_text("{not json", encoding="utf-8")
        rc, _, err = self.run_cli("status")
        self.assertEqual(rc, 2)
        self.assertIn("Invalid progress JSON", err)

    def test_invalid_levels_rejected(self) -> None:
        for bad in ("-1", "6"):
            rc, _, err = self.run_cli("log", "systems-tail", bad)
            self.assertNotEqual(rc, 0)
            self.assertIn("Invalid level", err)

    def test_next_picks_first_module_below_target(self) -> None:
        rc, out, _ = self.run_cli("next")
        self.assertEqual(rc, 0)
        self.assertIn("systems-tail", out)
        self.assertIn("make lab-01", out)

        self.run_cli("log", "systems-tail", "4", "--date", "2026-05-01")
        rc, out, _ = self.run_cli("next")
        self.assertEqual(rc, 0)
        self.assertIn("inference-kv", out)
        self.assertIn("make lab-02", out)

    def test_review_picks_oldest_reviewed_module_level_ge_2(self) -> None:
        rc, out, _ = self.run_cli("review")
        self.assertEqual(rc, 0)
        self.assertIn("No module is ready", out)

        self.run_cli("log", "systems-tail", "1", "--date", "2026-01-01")
        self.run_cli("log", "inference-kv", "3", "--date", "2026-05-10")
        self.run_cli("log", "research-tokenizer", "2", "--date", "2026-05-02")

        rc, out, _ = self.run_cli("review")
        self.assertEqual(rc, 0)
        self.assertIn("Spaced review: research-tokenizer", out)
        self.assertIn("Socratic checks", out)

    def test_reset_requires_yes_and_restores_zeros(self) -> None:
        self.run_cli("log", "systems-tail", "4", "--date", "2026-05-01")

        rc, _, err = self.run_cli("reset")
        self.assertNotEqual(rc, 0)
        self.assertIn("--yes", err)

        rc, _, err = self.run_cli("reset", "--yes")
        self.assertEqual(rc, 0, err)
        data = json.loads(self.progress_path.read_text(encoding="utf-8"))
        for mod_entry in data["modules"].values():
            self.assertEqual(mod_entry["level"], 0)
            self.assertIsNone(mod_entry["last_reviewed"])
            self.assertIsNone(mod_entry["next_review"])

    def test_session_dry_run_and_agent_none(self) -> None:
        rc, out, err = self.run_cli("session", "inference-kv", "--dry-run")
        self.assertEqual(rc, 0, err)
        self.assertIn("inference-kv", out)
        self.assertIn("ONE question at a time", out)
        self.assertIn("Pillar 2: Inference", out)

        rc2, out2, err2 = self.run_cli("session", "--agent", "none")
        self.assertEqual(rc2, 0, err2)
        self.assertIn("systems-tail", out2)

    def test_diagnostic_prints_five_questions(self) -> None:
        rc, out, err = self.run_cli("diagnostic")
        self.assertEqual(rc, 0, err)
        for mod_id in [
            "systems-tail",
            "engineering-retrieval",
            "research-tokenizer",
            "inference-kv",
            "math-gradients",
        ]:
            self.assertIn(mod_id, out)


if __name__ == "__main__":
    unittest.main()
