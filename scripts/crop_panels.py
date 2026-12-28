#!/usr/bin/env python3
"""Aqua: reproducible 16:9 triptych to three 1:1 step cards.

Uses the project's existing Node/sharp runtime for pixel-accurate cropping.
The 16:9 original must contain three CENTERED SQUARE panels side-by-side,
with clear top/bottom margins. It cannot be three full-height square panels.
Never overwrites an existing candidate or published image.
"""
from __future__ import annotations
import argparse
import re
import subprocess
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", help="16:9 triptych master image, already containing three centered square panels")
    parser.add_argument("--stem", required=True, help="e.g. 01_new_fish_acclimation")
    parser.add_argument("--output-dir", default="evals/visual-audit/triptych-candidates")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{1,110}", args.stem):
        parser.error("--stem must use letters/numbers/underscore/dash only")
    source = Path(args.source).expanduser().resolve()
    if not source.is_file():
        parser.error(f"Missing source image: {source}")
    root = Path(__file__).resolve().parent.parent
    output_dir = (root / args.output_dir).resolve()
    # Keep the new workflow candidate-only, never silently publish to official art.
    project = root.resolve()
    if not output_dir.is_relative_to(project):
        parser.error("--output-dir must remain inside the Aqua project")
    relative = output_dir.relative_to(project).as_posix()
    if not (relative.startswith("evals/visual-audit/") or relative.startswith("public/care-guides-handdrawn/rebuild-candidates/")):
        parser.error("Only QA or candidate paths may be written, not live public image paths")
    command = ["node", str(root / "scripts/crop_triptych_panels.mjs"), str(source), args.stem, str(output_dir)]
    if args.dry_run:
        command.append("--dry-run")
    return subprocess.call(command, cwd=root)


if __name__ == "__main__":
    raise SystemExit(main())
