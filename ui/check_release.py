"""Compare a static site to an independent offline rebuild, without serving it."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from ui.build_browser24 import build


def inventory(folder):
    """Reject links, non-regular files, missing entries and unlisted additions."""
    root = Path(folder)
    if root.is_symlink() or not root.is_dir():
        raise ValueError(f"Expected a directory: {root}")
    entries = {}
    for path in root.rglob("*"):
        name = path.relative_to(root).as_posix()
        if path.is_symlink() or not (path.is_file() or path.is_dir()):
            raise ValueError(f"Unsupported entry: {name}")
        if path.is_file() and name != "manifest.json":
            entries[name] = sha256(path.read_bytes()).hexdigest()
    manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
    if entries != manifest:
        raise ValueError("Files differ from manifest.json")
    return entries


def verify(folder, cache, *, links_only=False):
    # A replaced manifest must not be enough to accept a modified site.
    actual = inventory(folder)
    with TemporaryDirectory() as temp:
        reference = Path(temp) / "reference"
        build(reference, cache, offline=True, links_only=links_only)
        expected = inventory(reference)
        diff = sorted(k for k in set(actual) | set(expected)
                      if actual.get(k) != expected.get(k))
        if diff:
            raise ValueError("Offline rebuild differs: " + ", ".join(diff))
        if (Path(folder) / "manifest.json").read_bytes() != (reference / "manifest.json").read_bytes():
            raise ValueError("Manifest differs from the offline rebuild")
    return len(actual)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--cache", type=Path, default=Path.home() / ".cache/complexgeo24")
    parser.add_argument("--links-only", action="store_true")
    args = parser.parse_args()
    count = verify(args.folder, args.cache, links_only=args.links_only)
    print(f"Verified {count} files and manifest.json against the offline rebuild.")
