"""Resolve only explicit subfolders of configured HA media roots."""

from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path


@dataclass(frozen=True)
class Source:
    base: Path
    relative: str
    frame: bool
    key: str

    @property
    def path(self):
        return self.base / self.relative

    def validate(self):
        current = self.base
        for part in Path(self.relative).parts:
            current /= part
            if current.is_symlink() or getattr(current, "is_junction", lambda: False)():
                raise ValueError("Linked photo directory")
        if self.path.resolve(strict=True) != self.path or not self.path.is_dir():
            raise ValueError("Invalid photo directory")


def selected_folders(settings):
    """Read the preview layout without modifying the old entry or its identifiers."""
    if "folders" in settings:
        return settings["folders"]
    return [
        name.strip()
        for name in (
            settings.get("frame_folder", ""),
            *settings.get("library_folders", "").splitlines(),
        )
        if name.strip()
    ]


def resolve_sources(media_dirs, settings, allow_offline=False):
    """Use the HA media directory key and a nonempty relative path."""
    names = selected_folders(settings)
    if not names:
        raise ValueError("Choose at least one folder")
    initial = settings.get("initial_frame", settings.get("frame_folder"))
    sources = {}
    for name in names:
        name = name.strip().rstrip("/")
        alias, _, folder = name.partition("/")
        if (
            alias not in media_dirs
            or "\\" in folder
            or any(not part or part.startswith(".") for part in folder.split("/"))
        ):
            raise ValueError("Choose a subfolder of a configured media directory")
        base = Path(media_dirs[alias]).resolve(strict=not allow_offline)
        source = Source(
            base,
            folder,
            initial is None or name == initial.strip().rstrip("/"),
            sha256(name.encode()).hexdigest()[:24],
        )
        try:
            source.validate()
        except OSError:
            if not allow_offline:
                raise
        for other in sources.values():
            if source.path.is_relative_to(other.path) or other.path.is_relative_to(source.path):
                raise ValueError("Photo folders must not overlap")
        sources[source.key] = source
    return sources
