"""Build one flat, allowlisted installation ZIP for Marketplace and manual installs."""

import json
import re
from hashlib import sha256
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
COMPONENT = ROOT / "custom_components" / "photo_atlas"
OUTPUT = ROOT / "dist" / "photo_atlas.zip"
FILES = (
    "__init__.py",
    "api.py",
    "catalogue.py",
    "collections.py",
    "config_flow.py",
    "const.py",
    "map_assets.py",
    "media.py",
    "manifest.json",
    "translations/en.json",
    "brand/icon.png",
    "NOTICE.txt",
)
IMPORT = re.compile(r"""(?:from\s*|import\s*\(?\s*)["']\./([a-zA-Z0-9_-]+\.js)["']""")
MODULE = re.compile(r"(?:card|panel|(?:atlas|chunk)-[A-Z0-9]{8})\.js")
PRIVATE = re.compile(
    rb"/Users/[^/\s]+/|/Volumes/|/home/[^/\s]+/|-----BEGIN [A-Z ]*PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{30,}"
)


def check(condition, message):
    if not condition:
        raise ValueError(message)


def collect():
    manifest = json.loads((COMPONENT / "manifest.json").read_bytes())
    hacs = json.loads((ROOT / "hacs.json").read_bytes())
    package = json.loads((ROOT / "package.json").read_bytes())
    lock = json.loads((ROOT / "package-lock.json").read_bytes())
    version = manifest["version"]
    check(manifest["domain"] == COMPONENT.name, "Unexpected integration domain")
    check(hacs["zip_release"] is True and hacs["filename"] == OUTPUT.name, "Check hacs.json")
    check(
        version == package["version"] == lock["version"] == lock["packages"][""]["version"],
        "Update all project versions together",
    )
    check(
        f'VERSION = "{version}"' in (COMPONENT / "__init__.py").read_text(),
        "Frontend cache version mismatch",
    )
    files = {"LICENSE": ROOT / "LICENSE"}
    files.update({name: COMPONENT / name for name in FILES})
    pending = ["card.js", "panel.js"]
    while pending:
        module = pending.pop()
        check(MODULE.fullmatch(module), f"Unrecognised module {module}")
        name = f"frontend/{module}"
        if name not in files:
            files[name] = COMPONENT / name
            pending.extend(IMPORT.findall(files[name].read_text(encoding="utf-8")))
    built = {f"frontend/{path.name}" for path in (COMPONENT / "frontend").iterdir()}
    check(
        built == {key for key in files if key.startswith("frontend/")},
        "Stale or missing frontend files",
    )
    check(any(key.startswith("frontend/atlas-") for key in files), "Missing map bundle")
    for name, path in files.items():
        check(path.resolve() == path and path.is_file(), f"Invalid or linked file {name}")
        contents = path.read_bytes()
        check(contents and not PRIVATE.search(contents), f"Empty or sensitive data in {name}")
        if name.endswith(".json"):
            json.loads(contents)
        if name.endswith(".py"):
            compile(contents, name, "exec")
    return version, files


def main():
    version, files = collect()
    OUTPUT.parent.mkdir(exist_ok=True)
    temporary = OUTPUT.with_suffix(".tmp")
    with ZipFile(temporary, "w") as archive:
        for name, path in sorted(files.items()):
            info = ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(temporary) as archive:
        check(
            archive.testzip() is None and archive.namelist() == sorted(files),
            "Invalid release archive",
        )
    temporary.replace(OUTPUT)
    digest = sha256(OUTPUT.read_bytes()).hexdigest()
    OUTPUT.with_suffix(".zip.sha256").write_text(f"{digest}  {OUTPUT.name}\n", encoding="ascii")
    print(f"Photo Atlas {version} · {len(files)} files · dist/{OUTPUT.name} · SHA-256 {digest}")


if __name__ == "__main__":
    main()
