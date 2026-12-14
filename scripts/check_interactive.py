#!/usr/bin/env python3
"""Structural validator for site/interactive/ and site integration links.

Standard library only (Python 3.11+). Checks file layout, shared modules,
internal link targets, absence of em dashes, absence of placeholder markers,
and static/local-only constraints. Does not execute behavioral tests.
"""

from __future__ import annotations

from html.parser import HTMLParser
import pathlib
import re
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
SITE_DIR = REPO_ROOT / "site"
INTERACTIVE_DIR = SITE_DIR / "interactive"

LAB_SLUGS = (
    "math-decoder",
    "latency-numbers",
    "tokenizer-context",
    "inference-memory",
    "rag-chunking",
    "agent-control-room",
    "sampling-playground",
    "eval-confidence",
)

REQUIRED_SHARED_FILES = (
    INTERACTIVE_DIR / "index.html",
    INTERACTIVE_DIR / "hub.js",
    INTERACTIVE_DIR / "interactive.css",
    INTERACTIVE_DIR / "lib" / "format.js",
    INTERACTIVE_DIR / "lib" / "math-decoder.js",
    INTERACTIVE_DIR / "lib" / "latency.js",
    INTERACTIVE_DIR / "lib" / "tokenizer.js",
    INTERACTIVE_DIR / "lib" / "inference-memory.js",
    INTERACTIVE_DIR / "lib" / "rag-chunking.js",
    INTERACTIVE_DIR / "lib" / "agent-control-room.js",
    INTERACTIVE_DIR / "lib" / "sampling.js",
    INTERACTIVE_DIR / "lib" / "eval-confidence.js",
)

PLACEHOLDER_PATTERNS = (
    re.compile(r"\bTODO\b"),
    re.compile(r"\bTBD\b"),
    re.compile(r"\bFIXME\b"),
    re.compile(r"lorem ipsum", re.IGNORECASE),
    re.compile(r"\bXXX\b"),
)


class LinkCollector(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.refs: list[tuple[str, str, str]] = []
        self.ids: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr_map = dict(attrs)
        if attr_map.get("id"):
            self.ids.add(str(attr_map["id"]))
        for attr in ("href", "src", "poster"):
            val = attr_map.get(attr)
            if val is not None:
                self.refs.append((tag, attr, val))


def resolve_site_target(html_file: pathlib.Path, target: str) -> pathlib.Path | None:
    clean = target.split("?", 1)[0]
    file_part, _frag = (clean.split("#", 1) + [""])[:2]
    if file_part == "":
        return html_file.resolve()

    resolved = (html_file.parent / file_part).resolve()

    # Deploy script copies presentation/ into site_root/deck/
    deck_virtual = (SITE_DIR / "deck").resolve()
    if resolved == deck_virtual or str(resolved).startswith(str(deck_virtual) + "/"):
        rel_inside = resolved.relative_to(deck_virtual)
        mapped = (REPO_ROOT / "presentation" / rel_inside).resolve()
        if mapped.is_dir():
            return mapped / "index.html"
        return mapped

    if resolved.is_dir():
        return resolved / "index.html"
    return resolved


def check_required_files(errors: list[str]) -> list[pathlib.Path]:
    html_files: list[pathlib.Path] = []
    for req in REQUIRED_SHARED_FILES:
        if not req.is_file():
            errors.append(f"Missing required shared file: {req.relative_to(REPO_ROOT)}")

    if (INTERACTIVE_DIR / "index.html").is_file():
        html_files.append(INTERACTIVE_DIR / "index.html")

    for slug in LAB_SLUGS:
        lab_dir = INTERACTIVE_DIR / slug
        for name in ("index.html", "lab.js"):
            p = lab_dir / name
            if not p.is_file():
                errors.append(f"Missing lab file: {p.relative_to(REPO_ROOT)}")
            elif name == "index.html":
                html_files.append(p)

    return html_files


def check_text_rules(paths: list[pathlib.Path], errors: list[str]) -> None:
    for path in paths:
        rel = path.relative_to(REPO_ROOT)
        text = path.read_text(encoding="utf-8")
        if "\u2014" in text:
            errors.append(f"[{rel}] Contains em dash (U+2014)")
        for pat in PLACEHOLDER_PATTERNS:
            if pat.search(text):
                errors.append(f"[{rel}] Contains placeholder marker matching {pat.pattern}")
        if path.suffix == ".js" and "innerHTML" in text:
            errors.append(f"[{rel}] Uses innerHTML; use textContent and DOM helpers instead")


def check_html_links(html_files: list[pathlib.Path], errors: list[str]) -> int:
    checked = 0
    for html_file in html_files:
        rel = html_file.relative_to(REPO_ROOT)
        parser = LinkCollector()
        parser.feed(html_file.read_text(encoding="utf-8"))

        for tag, attr, raw_val in parser.refs:
            val = raw_val.strip()
            if not val:
                continue
            if tag == "script" and attr == "src" and val.startswith(("http://", "https://")):
                errors.append(f"[{rel}] External script disallowed: {val}")
                continue
            if val.startswith(("http://", "https://", "mailto:", "tel:", "data:")):
                continue

            checked += 1
            if val.startswith("#"):
                frag = val[1:]
                if frag and frag not in parser.ids:
                    errors.append(f"[{rel}] Broken same-page anchor: {val}")
                continue

            resolved = resolve_site_target(html_file, val)
            if resolved is None or not resolved.exists():
                errors.append(f"[{rel}] Broken internal {attr} target: '{val}'")

    return checked


def main() -> int:
    errors: list[str] = []
    interactive_html = check_required_files(errors)

    all_interactive_files = sorted(
        p for p in INTERACTIVE_DIR.rglob("*") if p.is_file() and p.suffix in {".html", ".css", ".js"}
    )
    fanout_map = REPO_ROOT / "docs" / "fanout-map.md"
    if not fanout_map.is_file():
        errors.append("Missing docs/fanout-map.md")
    else:
        all_interactive_files.append(fanout_map)

    check_text_rules(all_interactive_files, errors)

    html_to_check = list(interactive_html)
    site_index = SITE_DIR / "index.html"
    if site_index.is_file():
        html_to_check.append(site_index)
    link_count = check_html_links(html_to_check, errors)

    if errors:
        print("Interactive check FAILED:")
        for err in errors:
            print(f"  - {err}")
        return 1

    print(
        f"Interactive check OK: 1 hub, {len(LAB_SLUGS)} labs, "
        f"{len(REQUIRED_SHARED_FILES) - 3} shared modules, "
        f"{link_count} internal links verified across {len(html_to_check)} HTML pages."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
