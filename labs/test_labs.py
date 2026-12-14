"""Unittest discovery loader for hyphenated lab directories (01-* through 05-*)."""

from __future__ import annotations

import importlib.util
import pathlib
import unittest


def load_tests(
    loader: unittest.TestLoader,
    _tests: unittest.TestSuite,
    _pattern: str | None,
) -> unittest.TestSuite:
    suite = unittest.TestSuite()
    labs_root = pathlib.Path(__file__).resolve().parent
    for test_file in sorted(labs_root.glob("0*/test_lab.py")):
        mod_name = f"lab_tests_{test_file.parent.name.replace('-', '_')}"
        spec = importlib.util.spec_from_file_location(mod_name, test_file)
        if spec is None or spec.loader is None:
            raise RuntimeError(f"Could not load test module: {test_file}")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        suite.addTests(loader.loadTestsFromModule(module))
    return suite
