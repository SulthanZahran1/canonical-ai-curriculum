#!/usr/bin/env python3
"""Verify curriculum integrity: JSON paths, heading anchors, lab files, and local links.

Standard library only (Python 3.11+). Exits non-zero with a clear list on any error.
"""

from __future__ import annotations

import json
import pathlib
import re
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
CURRICULUM_JSON = REPO_ROOT / "tutor" / "curriculum.json"
REQUIRED_LAB_FILES = ("README.md", "lab.py", "test_lab.py", "cmd/main.py")
LINK_RE = re.compile(r"(?<!!)\[[^\]]+\]\(([^)]+)\)")


def strip_code_fences(markdown_text: str) -> str:
    lines: list[str] = []
    fence_len = 0
    for line in markdown_text.splitlines():
        stripped = line.strip()
        match = re.match(r"^(`{3,})", stripped)
        if match:
            ticks = len(match.group(1))
            if fence_len == 0:
                fence_len = ticks
            elif ticks >= fence_len:
                fence_len = 0
            continue
        if fence_len == 0:
            lines.append(line)
    return "\n".join(lines)


def heading_slugs(markdown_text: str) -> set[str]:
    slugs: set[str] = set()
    for line in strip_code_fences(markdown_text).splitlines():
        match = re.match(r"^#{1,6}\s+(.+?)\s*$", line)
        if not match:
            continue
        title = match.group(1).strip().lower()
        title = re.sub(r"[^a-z0-9\s-]", "", title)
        slug = re.sub(r"\s+", "-", title).strip("-")
        if slug:
            slugs.add(slug)
    return slugs


def check_curriculum_json(errors: list[str]) -> tuple[int, int]:
    if not CURRICULUM_JSON.is_file():
        errors.append(f"Missing {CURRICULUM_JSON.relative_to(REPO_ROOT)}")
        return 0, 0

    with CURRICULUM_JSON.open("r", encoding="utf-8") as fh:
        data = json.load(fh)

    modules = data.get("modules", [])
    if not modules:
        errors.append("tutor/curriculum.json contains no modules")
        return 0, 0

    lesson_count = 0
    for mod in modules:
        mid = mod.get("id", "<unknown>")
        rel_path = mod.get("path", "")
        page_path = (REPO_ROOT / rel_path).resolve()
        if not page_path.is_file():
            errors.append(f"[{mid}] Missing curriculum page: {rel_path}")
        else:
            anchor = str(mod.get("anchor", "")).lstrip("#")
            if not anchor:
                errors.append(f"[{mid}] Empty anchor in curriculum.json")
            else:
                slugs = heading_slugs(page_path.read_text(encoding="utf-8"))
                if anchor not in slugs:
                    errors.append(
                        f"[{mid}] Anchor '#{anchor}' not found in {rel_path} "
                        f"(found: {', '.join(sorted(slugs))})"
                    )

        lessons = mod.get("lessons", [])
        if not isinstance(lessons, list) or not lessons:
            errors.append(f"[{mid}] Missing or empty lessons list in curriculum.json")
        else:
            for lesson_rel in lessons:
                lesson_path = (REPO_ROOT / lesson_rel).resolve()
                if not lesson_path.is_file():
                    errors.append(f"[{mid}] Missing lesson file: {lesson_rel}")
                else:
                    lesson_count += 1

        lab_rel = mod.get("lab", "")
        lab_dir = (REPO_ROOT / lab_rel).resolve()
        if not lab_dir.is_dir():
            errors.append(f"[{mid}] Missing lab directory: {lab_rel}")
        else:
            for req in REQUIRED_LAB_FILES:
                req_path = lab_dir / req
                if not req_path.is_file():
                    errors.append(f"[{mid}] Missing required lab file: {lab_rel}/{req}")

    return len(modules), lesson_count


def check_local_links(md_files: list[pathlib.Path], errors: list[str]) -> int:
    checked = 0
    slug_cache: dict[pathlib.Path, set[str]] = {}

    def get_slugs(p: pathlib.Path) -> set[str]:
        if p not in slug_cache:
            slug_cache[p] = heading_slugs(p.read_text(encoding="utf-8"))
        return slug_cache[p]

    for md_file in md_files:
        text = strip_code_fences(md_file.read_text(encoding="utf-8"))
        rel_src = md_file.relative_to(REPO_ROOT)
        for raw_target in LINK_RE.findall(text):
            target = raw_target.strip()
            if (
                not target
                or target.startswith(("http://", "https://", "mailto:", "tel:"))
            ):
                continue

            # Remove optional title after whitespace
            target = target.split()[0]
            checked += 1

            if "#" in target:
                file_part, frag = target.split("#", 1)
            else:
                file_part, frag = target, ""

            if file_part == "":
                resolved = md_file.resolve()
            else:
                resolved = (md_file.parent / file_part).resolve()

            if not resolved.exists():
                errors.append(f"[{rel_src}] Broken local link: '{raw_target}'")
                continue

            if frag and resolved.is_file() and resolved.suffix.lower() == ".md":
                slugs = get_slugs(resolved)
                if frag not in slugs:
                    errors.append(
                        f"[{rel_src}] Broken anchor '#{frag}' in link '{raw_target}'"
                    )

    return checked


def main() -> int:
    errors: list[str] = []
    module_count, lesson_count = check_curriculum_json(errors)

    md_files = [REPO_ROOT / "README.md"] + sorted(
        (REPO_ROOT / "curriculum").rglob("*.md")
    )
    missing_docs = [p for p in md_files if not p.is_file()]
    for p in missing_docs:
        errors.append(f"Missing markdown file: {p.relative_to(REPO_ROOT)}")
    existing_md = [p for p in md_files if p.is_file()]
    link_count = check_local_links(existing_md, errors)

    if errors:
        print("Curriculum check FAILED:")
        for err in errors:
            print(f"  - {err}")
        return 1

    print(
        f"Curriculum check OK: {module_count} modules, {lesson_count} lessons, "
        f"{module_count} labs (4 files each), "
        f"{link_count} local links across {len(existing_md)} markdown files."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
