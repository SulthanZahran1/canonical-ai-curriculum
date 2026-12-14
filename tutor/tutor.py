#!/usr/bin/env python3
"""Command-line Socratic tutor for canonical-ai-curriculum.

Standard library only (Python 3.11+).
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import pathlib
import subprocess
import sys
from typing import Any

TUTOR_DIR = pathlib.Path(__file__).resolve().parent
REPO_ROOT = TUTOR_DIR.parent
CURRICULUM_PATH = TUTOR_DIR / "curriculum.json"
DEFAULT_PROGRESS_PATH = TUTOR_DIR / "progress.json"
SKILL_PATH = TUTOR_DIR / "SKILL.md"
PROMPTS_DIR = TUTOR_DIR / "prompts"

FILLED_BLOCK = "\u2588"
LIGHT_BLOCK = "\u2591"
DEFAULT_AGENT_CMD = [
    "agy",
    "-i",
    "{prompt}",
    "--dangerously-skip-permissions",
]


def load_curriculum(path: pathlib.Path = CURRICULUM_PATH) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as fh:
        data = json.load(fh)
    if "modules" not in data or not isinstance(data["modules"], list):
        raise ValueError("curriculum.json must contain a 'modules' list")
    return data


def empty_progress(curriculum: dict[str, Any]) -> dict[str, Any]:
    return {
        "version": 1,
        "modules": {
            mod["id"]: {
                "level": 0,
                "last_reviewed": None,
                "next_review": None,
                "evidence": [],
                "notes": [],
            }
            for mod in curriculum["modules"]
        },
    }


def resolve_progress_path(cli_path: str | None) -> pathlib.Path:
    if cli_path:
        return pathlib.Path(cli_path).expanduser().resolve()
    env_path = os.environ.get("TUTOR_PROGRESS")
    if env_path:
        return pathlib.Path(env_path).expanduser().resolve()
    return DEFAULT_PROGRESS_PATH


def load_progress(
    progress_path: pathlib.Path, curriculum: dict[str, Any]
) -> dict[str, Any]:
    base = empty_progress(curriculum)
    if not progress_path.exists() or progress_path.stat().st_size == 0:
        return base
    with progress_path.open("r", encoding="utf-8") as fh:
        try:
            stored = json.load(fh)
        except json.JSONDecodeError as exc:
            raise ValueError(
                f"Invalid progress JSON at {progress_path}: {exc}"
            ) from exc
    stored_mods = stored.get("modules", {})
    for mod in curriculum["modules"]:
        mid = mod["id"]
        if mid in stored_mods and isinstance(stored_mods[mid], dict):
            entry = base["modules"][mid]
            entry.update(stored_mods[mid])
    return base


def save_progress(progress_path: pathlib.Path, progress: dict[str, Any]) -> None:
    progress_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = progress_path.with_suffix(progress_path.suffix + ".tmp")
    with tmp_path.open("w", encoding="utf-8") as fh:
        json.dump(progress, fh, indent=2)
        fh.write("\n")
    tmp_path.replace(progress_path)


def render_bar(level: int, max_level: int = 5, width: int = 10) -> str:
    clamped = max(0, min(max_level, level))
    filled = round((clamped / max_level) * width)
    return (FILLED_BLOCK * filled) + (LIGHT_BLOCK * (width - filled))


def get_target_level(curriculum: dict[str, Any], mod: dict[str, Any]) -> int:
    return int(mod.get("target_level", curriculum.get("target_level", 4)))


def first_below_target(
    curriculum: dict[str, Any], progress: dict[str, Any]
) -> dict[str, Any] | None:
    for mod in curriculum["modules"]:
        level = int(progress["modules"][mod["id"]]["level"])
        if level < get_target_level(curriculum, mod):
            return mod
    return None


def format_status(curriculum: dict[str, Any], progress: dict[str, Any]) -> str:
    modules = curriculum["modules"]
    total_levels = sum(int(progress["modules"][m["id"]]["level"]) for m in modules)
    max_total = 5 * len(modules)
    pct = round((total_levels / max_total) * 100) if max_total else 0
    overall_bar = render_bar(total_levels, max_level=max_total, width=10)
    focus = first_below_target(curriculum, progress)
    focus_id = focus["id"] if focus else None

    lines = [
        f"Canonical AI Curriculum                 overall: {overall_bar} {pct:3d}%",
        "-" * 67,
    ]
    for mod in modules:
        mid = mod["id"]
        entry = progress["modules"][mid]
        level = int(entry["level"])
        target = get_target_level(curriculum, mod)
        bar = render_bar(level, max_level=5, width=10)
        tag = ""
        if mid == focus_id:
            tag = "  <- current focus"
        elif level >= 5:
            tag = "  * mastery"
        elif level >= target:
            tag = "  * independent"
        lines.append(f"{mid:<22}[{bar}]  {level}/5{tag}")
    lines.append("-" * 67)
    if focus:
        lines.append(f"Current focus: {focus['id']} ({focus['title']})")
    else:
        lines.append("All modules at or above target level. Ready for examiner.md.")
    return "\n".join(lines)


def cmd_status(
    curriculum: dict[str, Any], progress: dict[str, Any], _args: argparse.Namespace
) -> int:
    print(format_status(curriculum, progress))
    return 0


def cmd_next(
    curriculum: dict[str, Any], progress: dict[str, Any], _args: argparse.Namespace
) -> int:
    mod = first_below_target(curriculum, progress)
    if mod is None:
        print("All five modules have reached the target level (4/5).")
        print("Next step: run the final exam in tutor/prompts/examiner.md")
        print("and pick a capstone from curriculum/06-capstones.md.")
        return 0

    entry = progress["modules"][mod["id"]]
    target = get_target_level(curriculum, mod)
    level = int(entry["level"])
    prereqs = mod.get("prereqs", [])
    prereq_note = ", ".join(prereqs) if prereqs else "none"
    lab_cmd = mod.get("lab_command", f"python3 {mod['lab']}/cmd/main.py")
    source = mod.get("primary_source", mod["path"])

    lines = [
        f"Next module: {mod['id']} - {mod['title']}",
        f"Current level: {level}/5 (target: {target}/5)",
        f"Why: first module below target level (prerequisites: {prereq_note}).",
        f"Curriculum page: {mod['path']}#{mod['anchor']}",
        f"Primary source: {source}",
        f"Lab command: {lab_cmd}",
        f"Start session: python3 tutor/tutor.py session {mod['id']}",
    ]
    print("\n".join(lines))
    return 0


def find_module(curriculum: dict[str, Any], module_id: str) -> dict[str, Any]:
    for mod in curriculum["modules"]:
        if mod["id"] == module_id:
            return mod
    valid = ", ".join(m["id"] for m in curriculum["modules"])
    raise ValueError(f"Unknown module '{module_id}'. Valid modules: {valid}")


def build_session_prompt(
    curriculum: dict[str, Any],
    progress: dict[str, Any],
    mod: dict[str, Any],
) -> str:
    skill_text = SKILL_PATH.read_text(encoding="utf-8").strip()
    template = (PROMPTS_DIR / "session.md").read_text(encoding="utf-8").strip()
    module_page = (REPO_ROOT / mod["path"]).read_text(encoding="utf-8").strip()

    skills_bullets = "\n".join(f"- {s}" for s in mod.get("skills", []))
    entry = progress["modules"][mod["id"]]
    progress_block = (
        f"{format_status(curriculum, progress)}\n\n"
        f"Module record ({mod['id']}):\n"
        f"{json.dumps(entry, indent=2)}"
    )

    filled = (
        template.replace("{{module}}", f"{mod['id']} ({mod['title']})")
        .replace("{{skills}}", skills_bullets)
        .replace("{{lab}}", mod["lab"])
        .replace("{{progress}}", progress_block)
    )

    sections = [
        skill_text,
        "\n---\n",
        filled,
        "\n---\n",
        f"# Reference curriculum page: {mod['path']}#{mod['anchor']}\n",
        module_page,
    ]
    return "\n".join(sections).strip() + "\n"


def cmd_session(
    curriculum: dict[str, Any], progress: dict[str, Any], args: argparse.Namespace
) -> int:
    if args.module_id:
        try:
            mod = find_module(curriculum, args.module_id)
        except ValueError as exc:
            print(str(exc), file=sys.stderr)
            return 2
    else:
        mod = first_below_target(curriculum, progress) or curriculum["modules"][0]

    prompt = build_session_prompt(curriculum, progress, mod)
    if args.dry_run or args.agent == "none":
        print(prompt, end="")
        return 0

    cmd = [part.replace("{prompt}", prompt) for part in DEFAULT_AGENT_CMD]
    model = os.environ.get("AGY_MODEL")
    if model:
        cmd.extend(["--model", model])
    try:
        completed = subprocess.run(cmd, check=False)
        return completed.returncode
    except FileNotFoundError:
        print(
            "Agent binary 'agy' was not found on PATH. "
            "Run with --dry-run or --agent none to print the session prompt.",
            file=sys.stderr,
        )
        return 127


def cmd_log(
    curriculum: dict[str, Any],
    progress: dict[str, Any],
    args: argparse.Namespace,
    progress_path: pathlib.Path,
) -> int:
    try:
        mod = find_module(curriculum, args.module_id)
    except ValueError as exc:
        print(str(exc), file=sys.stderr)
        return 2

    if args.level < 0 or args.level > 5:
        print(
            f"Invalid level {args.level}: must be an integer between 0 and 5.",
            file=sys.stderr,
        )
        return 2

    if args.date:
        try:
            today = dt.date.fromisoformat(args.date)
        except ValueError:
            print(
                f"Invalid --date '{args.date}': expected YYYY-MM-DD.",
                file=sys.stderr,
            )
            return 2
    else:
        today = dt.date.today()

    interval_days = 21 if args.level >= 4 else 7
    next_review = today + dt.timedelta(days=interval_days)

    entry = progress["modules"][mod["id"]]
    entry["level"] = args.level
    entry["last_reviewed"] = today.isoformat()
    entry["next_review"] = next_review.isoformat()
    if args.evidence:
        entry.setdefault("evidence", []).append(
            {"date": today.isoformat(), "level": args.level, "text": args.evidence}
        )
    if args.note:
        entry.setdefault("notes", []).append(
            {"date": today.isoformat(), "text": args.note}
        )

    save_progress(progress_path, progress)
    print(
        f"Logged {mod['id']} at level {args.level}/5 "
        f"(last_reviewed={entry['last_reviewed']}, next_review={entry['next_review']})."
    )
    print(format_status(curriculum, progress))
    return 0


def select_review_module(
    curriculum: dict[str, Any], progress: dict[str, Any]
) -> dict[str, Any] | None:
    candidates: list[tuple[str, int, dict[str, Any]]] = []
    for idx, mod in enumerate(curriculum["modules"]):
        entry = progress["modules"][mod["id"]]
        if int(entry["level"]) >= 2:
            reviewed = entry.get("last_reviewed") or ""
            candidates.append((reviewed, idx, mod))
    if not candidates:
        return None
    candidates.sort(key=lambda item: (item[0], item[1]))
    return candidates[0][2]


def extract_socratic_checks(page_text: str) -> str:
    lines = page_text.splitlines()
    start = None
    for idx, line in enumerate(lines):
        if line.strip().lower() == "## socratic checks":
            start = idx
            break
    if start is None:
        return ""
    out = [lines[start]]
    for line in lines[start + 1 :]:
        if line.startswith("## "):
            break
        out.append(line)
    return "\n".join(out).strip()


def cmd_review(
    curriculum: dict[str, Any], progress: dict[str, Any], _args: argparse.Namespace
) -> int:
    mod = select_review_module(curriculum, progress)
    if mod is None:
        print(
            "No module is ready for spaced review yet (requires level 2 or higher). "
            "Run 'python3 tutor/tutor.py next' to work on your next module."
        )
        return 0

    entry = progress["modules"][mod["id"]]
    page_text = (REPO_ROOT / mod["path"]).read_text(encoding="utf-8")
    checks = extract_socratic_checks(page_text)
    lines = [
        f"# Spaced review: {mod['id']} ({mod['title']})",
        "",
        f"Current level: {entry['level']}/5",
        f"Last reviewed: {entry['last_reviewed'] or 'never'}",
        f"Scheduled next review: {entry['next_review'] or 'unscheduled'}",
        f"Lab: {mod['lab']} ({mod.get('lab_command', '')})",
        "",
        "Review rules:",
        "- Ask ONE unprompted question at a time without showing notes first.",
        "- If the learner misses the review, lower the recorded level by 1 and revisit the mechanism.",
        f"- Record the outcome with: python3 tutor/tutor.py log {mod['id']} <level> --evidence \"...\"",
        "",
        checks,
    ]
    print("\n".join(lines).strip())
    return 0


def cmd_diagnostic(_args: argparse.Namespace) -> int:
    text = (PROMPTS_DIR / "diagnostic.md").read_text(encoding="utf-8")
    print(text, end="")
    return 0


def cmd_reset(
    curriculum: dict[str, Any],
    args: argparse.Namespace,
    progress_path: pathlib.Path,
) -> int:
    if not args.yes:
        print(
            "Refusing to reset progress without --yes. "
            "Run: python3 tutor/tutor.py reset --yes",
            file=sys.stderr,
        )
        return 2
    fresh = empty_progress(curriculum)
    save_progress(progress_path, fresh)
    print(f"Reset progress at {progress_path} to level 0 across all modules.")
    return 0


def build_parser() -> argparse.ArgumentParser:
    sub_common = argparse.ArgumentParser(add_help=False)
    sub_common.add_argument(
        "--progress",
        default=argparse.SUPPRESS,
        help="Path to progress JSON file (overrides TUTOR_PROGRESS).",
    )

    parser = argparse.ArgumentParser(
        prog="tutor.py",
        description="Local Socratic tutor CLI for canonical-ai-curriculum.",
    )
    parser.add_argument(
        "--progress",
        default=None,
        help="Path to progress JSON file (overrides TUTOR_PROGRESS).",
    )
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("status", parents=[sub_common], help="Show ASCII skill map.")
    sub.add_parser("next", parents=[sub_common], help="Show first module below target.")

    p_session = sub.add_parser(
        "session", parents=[sub_common], help="Build and run a tutoring session."
    )
    p_session.add_argument("module_id", nargs="?", default=None, help="Module ID.")
    p_session.add_argument(
        "--dry-run",
        action="store_true",
        help="Print the assembled prompt without launching an agent.",
    )
    p_session.add_argument(
        "--agent",
        choices=["agy", "none"],
        default="agy",
        help="Agent runner to invoke (default: agy; use none to print only).",
    )

    p_log = sub.add_parser(
        "log", parents=[sub_common], help="Record a level update and schedule review."
    )
    p_log.add_argument("module_id", help="Module ID.")
    p_log.add_argument("level", type=int, help="New level (0-5).")
    p_log.add_argument("--evidence", default=None, help="Observable evidence text.")
    p_log.add_argument("--note", default=None, help="Optional study note.")
    p_log.add_argument(
        "--date",
        default=None,
        help="Override review date (YYYY-MM-DD), useful for testing.",
    )

    sub.add_parser(
        "review",
        parents=[sub_common],
        help="Pick oldest reviewed module (level >= 2) and print review prompt.",
    )
    sub.add_parser(
        "diagnostic",
        parents=[sub_common],
        help="Print the five placement diagnostic questions.",
    )

    p_reset = sub.add_parser(
        "reset", parents=[sub_common], help="Reset progress back to level 0."
    )
    p_reset.add_argument(
        "--yes",
        action="store_true",
        help="Confirm resetting progress to zeros.",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    curriculum = load_curriculum()
    progress_path = resolve_progress_path(args.progress)
    try:
        progress = load_progress(progress_path, curriculum)
    except (OSError, ValueError) as exc:
        print(f"Could not read progress: {exc}", file=sys.stderr)
        return 2

    if args.command == "status":
        return cmd_status(curriculum, progress, args)
    if args.command == "next":
        return cmd_next(curriculum, progress, args)
    if args.command == "session":
        return cmd_session(curriculum, progress, args)
    if args.command == "log":
        return cmd_log(curriculum, progress, args, progress_path)
    if args.command == "review":
        return cmd_review(curriculum, progress, args)
    if args.command == "diagnostic":
        return cmd_diagnostic(args)
    if args.command == "reset":
        return cmd_reset(curriculum, args, progress_path)
    parser.print_help()
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
