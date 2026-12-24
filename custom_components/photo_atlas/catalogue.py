"""Read-only photo indexing with an application-owned SQLite thumbnail cache."""

import hashlib
import json
import math
import os
import secrets
import sqlite3
import warnings
from contextlib import closing, contextmanager
from datetime import datetime
from pathlib import Path
from threading import Event

from PIL import Image, ImageOps

from .collections import folder_chain

EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def description_text(value):
    if isinstance(value, bytes):
        try:
            value = value.decode("utf-8")
        except UnicodeDecodeError:
            value = value.decode("latin-1")
    elif isinstance(value, str):
        try:
            value = value.encode("latin-1").decode("utf-8")
        except (UnicodeEncodeError, UnicodeDecodeError):
            pass
    return str(value or "").replace("\x00", "").strip()[:20000]


def capture_date(value):
    try:
        return datetime.strptime(description_text(value), "%Y:%m:%d %H:%M:%S").isoformat()
    except ValueError:
        return None


def coordinate(values, reference, limit):
    try:
        degrees, minutes, seconds = (float(value) for value in values)
        reference = description_text(reference).upper()
        allowed = {"N", "S"} if limit == 90 else {"E", "W"}
        if reference not in allowed or not 0 <= minutes < 60 or not 0 <= seconds < 60:
            return None
        result = degrees + minutes / 60 + seconds / 3600
        if degrees < 0 or not math.isfinite(result) or result > limit:
            return None
        return -result if reference in {"S", "W"} else result
    except (TypeError, ValueError, ZeroDivisionError):
        return None


def metadata(image):
    exif = image.getexif()
    details = exif.get_ifd(34665)
    gps = exif.get_ifd(34853)
    latitude = coordinate(gps.get(2), gps.get(1), 90)
    longitude = coordinate(gps.get(4), gps.get(3), 180)
    return {
        "description": description_text(exif.get(270)),
        "taken": capture_date(details.get(36867, exif.get(36867))),
        "latitude": latitude if longitude is not None else None,
        "longitude": longitude if latitude is not None else None,
        "width": image.width,
        "height": image.height,
    }


class Catalogue:
    def __init__(self, sources, cache):
        self.sources = sources
        self.cache = Path(cache).resolve()
        if any(
            source.path.is_relative_to(self.cache) or self.cache.is_relative_to(source.path)
            for source in sources.values()
        ):
            raise ValueError("Cache must be separate from all photo folders")
        self.progress = 0
        self.stopped = Event()
        self.cache.mkdir(parents=True, exist_ok=True)
        # A configuration change must never expose a previous folder's metadata.
        scope = hashlib.sha256(
            repr(sorted((k, str(v.path), v.frame) for k, v in sources.items())).encode()
        ).hexdigest()[:24]
        generation = self.cache / scope
        generation.mkdir(exist_ok=True)
        self.thumbnails = generation / "thumbnails"
        self.thumbnails.mkdir(exist_ok=True)
        self.database = generation / "catalogue.sqlite"
        # A thumbnail scan may hold the catalogue write lock for minutes.
        self.reactions = self.cache / "hearts.sqlite"
        with closing(sqlite3.connect(self.reactions)) as hearts:
            hearts.execute(
                "CREATE TABLE IF NOT EXISTS hearts (id TEXT PRIMARY KEY, count INTEGER NOT NULL)"
            )
        with self.connect() as database:
            database.execute("PRAGMA journal_mode=WAL")
            database.execute(
                "CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, path TEXT UNIQUE, version TEXT, record TEXT)"
            )
            database.execute(
                "CREATE TABLE IF NOT EXISTS status (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER, skipped INTEGER)"
            )
            # A reconfigured library must invalidate old client pages even at equal scan counts.
            database.execute(
                "INSERT OR IGNORE INTO status VALUES (1, ?, 0)", (secrets.randbits(48),)
            )

    @contextmanager
    def connect(self):
        database = sqlite3.connect(self.database, timeout=30)
        try:
            with database:
                yield database
        finally:
            database.close()

    def safe_source(self, relative):
        namespace, _, relative = relative.partition("/")
        source = self.sources.get(namespace)
        if source is None:
            raise ValueError("Unknown folder")
        root = source.path
        if Path(relative).is_absolute() or ".." in Path(relative).parts:
            raise ValueError("Photo path must stay inside its source folder")
        candidate = root / relative
        resolved = candidate.resolve(strict=True)
        if not resolved.is_relative_to(root) or not resolved.is_file():
            raise ValueError("Photo is outside the configured folder")
        current = candidate
        while current != root:
            if current.is_symlink() or (hasattr(current, "is_junction") and current.is_junction()):
                raise ValueError("Linked photos are excluded")
            current = current.parent
        return resolved

    def source_files(self, offline=()):
        for namespace, source in self.sources.items():
            if namespace in offline:
                continue
            root = source.path
            for directory, folders, files in os.walk(
                root, followlinks=False, onerror=self._walk_error
            ):
                folders[:] = [
                    name
                    for name in folders
                    if not name.startswith(".")
                    and not (Path(directory) / name).is_symlink()
                    and not (
                        hasattr(Path(directory) / name, "is_junction")
                        and (Path(directory) / name).is_junction()
                    )
                ]
                for name in files:
                    if name.startswith(".") or Path(name).suffix.lower() not in EXTENSIONS:
                        continue
                    relative = (Path(directory) / name).relative_to(root).as_posix()
                    storage_path = f"{namespace}/{relative}" if namespace else relative
                    yield storage_path, name, source.frame

    def scan(self, allow_partial=False):
        self.progress = 0
        offline = set()
        for key, source in self.sources.items():
            try:
                source.validate()
            except OSError:
                if not allow_partial:
                    raise
                offline.add(key)
        if len(offline) == len(self.sources):
            raise FileNotFoundError("All media folders are offline")
        seen = set()
        skipped = 0
        changed = 0
        with self.connect() as database:
            existing = {
                row[1]: row for row in database.execute("SELECT id,path,version,record FROM photos")
            }
            for relative, name, frame in self.source_files(offline):
                self.progress += 1
                if self.stopped.is_set():
                    raise InterruptedError("Catalogue is shutting down")
                try:
                    source = self.safe_source(relative)
                    stat = source.stat()
                    version = hashlib.sha256(
                        f"{stat.st_mtime_ns}:{stat.st_size}:{stat.st_ctime_ns}:{stat.st_ino}".encode()
                    ).hexdigest()[:20]
                    identifier = hashlib.sha256(relative.encode()).hexdigest()[:32]
                    thumbnail = self.thumbnails / f"{identifier}-{version}.jpg"
                    previous = existing.get(relative)
                    if previous and previous[2] == version and thumbnail.is_file():
                        seen.add(identifier)
                        continue
                    with warnings.catch_warnings():
                        warnings.simplefilter("error", Image.DecompressionBombWarning)
                        with Image.open(source, formats=("JPEG", "PNG", "WEBP")) as image:
                            record = metadata(image)
                            image.draft("RGB", (640, 480))
                            preview = ImageOps.exif_transpose(image)
                            preview.thumbnail((480, 480), Image.Resampling.LANCZOS)
                            preview = preview.convert("RGB")
                            temporary = thumbnail.with_suffix(".tmp")
                            try:
                                preview.save(temporary, format="JPEG", quality=80, optimize=True)
                                temporary.replace(thumbnail)
                            finally:
                                temporary.unlink(missing_ok=True)
                    if (
                        source.stat().st_mtime_ns != stat.st_mtime_ns
                        or source.stat().st_size != stat.st_size
                    ):
                        raise OSError("Photo changed during indexing")
                    record.update(id=identifier, filename=name, version=version, frame=frame)
                    database.execute(
                        "INSERT OR REPLACE INTO photos VALUES (?,?,?,?)",
                        (identifier, relative, version, json.dumps(record, ensure_ascii=False)),
                    )
                    seen.add(identifier)
                    changed += 1
                except (
                    OSError,
                    ValueError,
                    TypeError,
                    SyntaxError,
                    Image.DecompressionBombError,
                    Image.DecompressionBombWarning,
                ):
                    skipped += 1
            for key, folder in self.sources.items():
                if key not in offline:
                    folder.validate()
            if self.stopped.is_set():
                raise InterruptedError("Catalogue is shutting down")
            for identifier, relative, version, unused in existing.values():
                if identifier not in seen:
                    database.execute("DELETE FROM photos WHERE id=?", (identifier,))
                    changed += 1
            previous_skipped = database.execute("SELECT skipped FROM status WHERE id=1").fetchone()[
                0
            ]
            database.execute(
                "UPDATE status SET revision=revision+?, skipped=? WHERE id=1",
                (int(bool(changed or skipped != previous_skipped)), skipped),
            )
        try:
            self._prune_thumbnails()
        except OSError:
            pass  # Committed catalogue remains valid, retry pruning on the next scan.
        return {**self.page(limit=0), "changed": changed, "offline": len(offline)}

    @staticmethod
    def _walk_error(error):
        raise error

    def _prune_thumbnails(self):
        with self.connect() as database:
            keep = {
                f"{identifier}-{version}.jpg"
                for identifier, version in database.execute("SELECT id,version FROM photos")
            }
        for path in self.thumbnails.glob("*.jpg"):
            if (
                len(path.stem) == 53
                and path.stem[32] == "-"
                and all(character in "0123456789abcdef-" for character in path.stem)
                and path.name not in keep
            ):
                path.unlink(missing_ok=True)

    def page(self, offset=0, limit=500, revision=None):
        with self.connect() as database:
            database.execute("BEGIN")
            current, skipped = database.execute(
                "SELECT revision,skipped FROM status WHERE id=1"
            ).fetchone()
            if revision is not None and revision != current:
                raise ValueError("Catalogue changed; reload the first page")
            total = database.execute("SELECT COUNT(*) FROM photos").fetchone()[0]
            records = database.execute(
                "SELECT record,path FROM photos ORDER BY id LIMIT ? OFFSET ?",
                (min(500, max(0, limit)), max(0, offset)),
            )
            items = []
            for raw, path in records:
                record = json.loads(raw)
                chain = list(folder_chain(path, self.sources))
                record["folders"] = [key for key, _ in chain]
                record["folder"] = chain[-1][1]
                record["folder_labels"] = [name for _, name in chain]
                items.append(record)
                record["description"] = description_text(record.get("description"))
            return {"revision": current, "total": total, "skipped": skipped, "items": items}

    def photo_hearts(self, identifier, add=False):
        with self.connect() as database:
            row = database.execute("SELECT id FROM photos WHERE id=?", (identifier,)).fetchone()
            if not row:
                raise ValueError("Unknown photo")
        with closing(sqlite3.connect(self.reactions, timeout=30)) as hearts, hearts:
            if add:
                hearts.execute(
                    "INSERT INTO hearts VALUES (?,1) ON CONFLICT(id) DO UPDATE SET count=count+1",
                    row,
                )
            result = hearts.execute("SELECT count FROM hearts WHERE id=?", row).fetchone()
            return result[0] if result else 0

    def original(self, identifier, version):
        with self.connect() as database:
            row = database.execute(
                "SELECT path FROM photos WHERE id=? AND version=?", (identifier, version)
            ).fetchone()
        if not row:
            raise FileNotFoundError("Photo not found")
        self.sources[row[0].partition("/")[0]].validate()
        original = self.safe_source(row[0])
        stat = original.stat()
        current = hashlib.sha256(
            f"{stat.st_mtime_ns}:{stat.st_size}:{stat.st_ctime_ns}:{stat.st_ino}".encode()
        ).hexdigest()[:20]
        if current != version:
            raise FileNotFoundError("Stale photo")
        return original

    def thumbnail(self, identifier, version):
        self.original(identifier, version)
        return self.thumbnails / f"{identifier}-{version}.jpg"
