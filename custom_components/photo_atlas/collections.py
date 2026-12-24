"""Playback selections in HA's private cache, independent of originals and hearts."""

import hashlib
import json
import re
import secrets
import sqlite3
from contextlib import closing
from pathlib import PurePosixPath


def folder_chain(path, sources):
    parts = PurePosixPath(path).parts[:-1]
    root = parts[0]
    yield root, sources[root].path.name
    for end in range(2, len(parts) + 1):
        key = hashlib.sha256("/".join(parts[:end]).encode()).hexdigest()[:24]
        yield key, parts[end - 1]


def summary(state):
    return {**state, "lists": [{k: row[k] for k in ("id", "name")} for row in state["lists"]]}


class Collections:
    def __init__(self, cache, sources, initial):
        self.path = cache / "collections.sqlite"
        selected = [key for key, source in sources.items() if source.frame]
        row = {
            "name": "Preview folder" if initial else "All photos",
            "id": secrets.token_hex(12),
            "mode": "folders" if initial else "all",
            "members": selected if initial else [],
        }
        state = {"revision": secrets.randbits(48), "default": row["id"], "lists": [row]}
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute(
                "CREATE TABLE IF NOT EXISTS playback (id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL)"
            )
            db.execute("INSERT OR IGNORE INTO playback VALUES(1,?)", (json.dumps(state),))
            self.state = self.read(db)

    @staticmethod
    def read(db):
        return json.loads(db.execute("SELECT data FROM playback WHERE id=1").fetchone()[0])

    def update(self, change):
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("BEGIN IMMEDIATE")
            state = self.read(db)
            if change["revision"] != state["revision"]:
                raise ValueError("Collection changed. Refresh Photos before editing.")
            rows = state["lists"]
            key = change.get("key")
            row = next((r for r in rows if r["id"] == key), None)
            if (key or change["action"] != "save") and not row:
                raise ValueError("Collection unavailable")
            if change["action"] == "delete":
                rows.remove(row)
                if state["default"] == key:
                    state["default"] = None
            elif change["action"] == "default":
                state["default"] = key
            else:
                name = change.get("name", "").strip()
                if not (1 <= len(name) <= 64) or any(
                    r["name"].casefold() == name.casefold() and r != row for r in rows
                ):
                    raise ValueError("Use a unique collection name of up to 64 characters")
                mode = change.get("mode")
                pattern = {
                    "folders": r"[0-9a-f]{24}",
                    "photos": r"[0-9a-f]{32}:[0-9a-f]{20}",
                    "all": r"(?!)",
                }.get(mode)
                members = list(dict.fromkeys(change.get("members", [])))
                if not pattern or any(not re.fullmatch(pattern, key) for key in members):
                    raise ValueError("Invalid selection")
                if row is None:
                    row = {"id": secrets.token_hex(12)}
                    rows.append(row)
                row.update(name=name, mode=mode, members=members)
                if change.get("make_default"):
                    state["default"] = row["id"]
            state["revision"] += 1
            db.execute("UPDATE playback SET data=? WHERE id=1", (json.dumps(state),))
        self.state = state
        return state
