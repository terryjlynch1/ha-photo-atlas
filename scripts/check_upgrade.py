"""Exercise a real preview / candidate / rollback cycle in an isolated Core config."""

import asyncio
import hashlib
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from homeassistant import bootstrap, loader
from homeassistant.core import HomeAssistant
from PIL import Image

PREVIEW = "008588ca4bddb06d202e8edb38084fe768000c8919c24230d35435b42e4cb365"


async def exercise(root, step):
    sys.path.insert(0, str(root))
    hass = HomeAssistant(str(root))
    hass.config.skip_pip = True
    loader.async_setup(hass)
    config = {
        "homeassistant": {"media_dirs": {"local": str(root / "media")}, "time_zone": "UTC"},
        "http": {"server_host": "127.0.0.1"},
        "frontend": {},
    }
    try:
        assert await bootstrap.async_from_config_dict(config, hass)
        if step == "preview":
            flow = hass.config_entries.flow
            form = await flow.async_init("photo_atlas", context={"source": "user"})
            result = await flow.async_configure(
                form["flow_id"],
                {
                    "frame_folder": "local/Family",
                    "library_folders": "local/Extra",
                    "trip_days": 3,
                    "title": "Fixture",
                    "shuffle": False,
                },
            )
            assert result["type"] == "create_entry"
        await hass.async_block_till_done()
        library = hass.data["photo_atlas"]
        assert (
            Path(sys.modules["custom_components.photo_atlas"].__file__).parent
            == root / "custom_components" / "photo_atlas"
        )
        await library.task
        assert not library.error
        assert (
            library.settings["trip_days"] == 3
            and not library.settings["shuffle"]
            and library.settings["title"] == "Fixture"
        )
        items = (await hass.async_add_executor_job(library.store.page))["items"]
        assert len(items) == 2 and [p["filename"] for p in items if p["frame"]] == ["included.jpg"]
        selected = next(p for p in items if p["frame"])
        count = await hass.async_add_executor_job(
            library.store.photo_hearts, selected["id"], step == "preview"
        )
        assert count == 1
        if step in ("upgrade", "restart"):
            state = library.collections.state
            default = next(row for row in state["lists"] if row["id"] == state["default"])
            assert default["mode"] == "folders" and default["members"] == selected["folders"]
            assert library.settings["map_colour"] == "Classic"
        print(step, "passed")
    finally:
        await hass.async_stop(force=True)


def run(preview):
    assert hashlib.sha256(preview.read_bytes()).hexdigest() == PREVIEW
    candidate = Path(__file__).resolve().parents[1] / "dist" / "photo_atlas.zip"
    with TemporaryDirectory() as tmp:
        root = Path(tmp).resolve()
        installed = root / "custom_components" / "photo_atlas"
        files = {}
        for folder, name in (("Family", "included.jpg"), ("Extra", "browse.jpg")):
            photo = root / "media" / folder / name
            photo.parent.mkdir(parents=True)
            Image.new("RGB", (60, 40), "teal").save(photo)
            files[photo] = photo.read_bytes()
        for step, package in (
            ("preview", preview),
            ("upgrade", candidate),
            ("restart", candidate),
            ("rollback", preview),
        ):
            if installed.exists():
                shutil.rmtree(installed)
            with ZipFile(package) as archive:
                archive.extractall(installed)
            subprocess.run(
                [sys.executable, str(Path(__file__).resolve()), "--stage", step],
                cwd=root,
                check=True,
                timeout=100,
            )
            assert all(p.read_bytes() == data for p, data in files.items())


if __name__ == "__main__":
    if len(sys.argv) == 2:
        run(Path(sys.argv[1]))
    elif (
        len(sys.argv) == 3
        and sys.argv[1] == "--stage"
        and Path("custom_components/photo_atlas").is_dir()
    ):
        asyncio.run(exercise(Path.cwd(), sys.argv[2]))
    else:
        raise SystemExit("Pass the verified 0.1.0 photo_atlas.zip path")
