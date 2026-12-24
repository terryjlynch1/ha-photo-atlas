"""Install the local ZIP in a fresh, temporary Home Assistant Core configuration."""

import argparse
import asyncio
import json
import sys
from importlib.metadata import version
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
from homeassistant import bootstrap, loader
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


async def check_endpoints(hass, photo, args):
    """Use Core's own authentication and WebSocket routing on loopback."""

    async def fixture_page(_request):
        return web.Response(content_type="text/html", text="<!doctype html><body></body>")

    hass.http.app.router.add_get("/fixture-dashboard", fixture_page)
    owner = await hass.auth.async_create_user("Owner")
    user = await hass.auth.async_create_user("Member")
    assert owner.is_admin and not user.is_admin
    refresh = await hass.auth.async_create_refresh_token(user, client_id="http://127.0.0.1/")
    token = hass.auth.async_create_access_token(refresh)
    async with TestClient(TestServer(hass.http.app)) as client:
        for module in ("card.js", "panel.js"):
            async with client.get("/photo_atlas_static/" + module) as response:
                assert response.status == 200 and "javascript" in response.content_type
        key = photo["id"] + "/" + photo["version"]
        url = "/api/photo_atlas/original/" + key
        async with client.get(url) as response:
            assert response.status == 401, response.status
        async with client.get(url, headers={"Authorization": "Bearer " + token}) as response:
            assert response.status == 200 and response.content_type == "image/jpeg"
            assert (await response.read()).startswith(bytes.fromhex("ffd8"))
        async with client.ws_connect("/api/websocket") as ws:
            assert (await ws.receive_json())["type"] == "auth_required"
            await ws.send_json({"type": "auth", "access_token": token})
            assert (await ws.receive_json())["type"] == "auth_ok"
            await ws.send_json({"id": 1, "type": "photo_atlas/catalogue"})
            result = await ws.receive_json()
            assert result["success"] and result["result"]["items"][0]["id"] == photo["id"]
            assert "folder_labels" not in result["result"]["items"][0]
            playback = result["result"]["playback"]
            await ws.send_json(
                {
                    "id": 3,
                    "type": "photo_atlas/collection",
                    "revision": playback["revision"],
                    "action": "delete",
                    "key": playback["default"],
                }
            )
            assert not (await ws.receive_json())["success"]
            await ws.send_json(
                {"id": 4, "type": "photo_atlas/hearts", "photo_id": photo["id"], "add": True}
            )
            result = await ws.receive_json()
            assert result["success"] and result["result"]["count"] == 1
        if args.browser or args.live_maps:
            refresh = await hass.auth.async_create_refresh_token(
                owner, client_id="http://127.0.0.1/"
            )
            token = hass.auth.async_create_access_token(refresh)
            # Pass a disposable token via stdin only. Never expose it in command lines or logs.
            proc = await asyncio.create_subprocess_exec(
                "node", str(ROOT / "tests" / "installed.mjs"), stdin=asyncio.subprocess.PIPE
            )
            try:
                payload = {
                    "origin": str(client.make_url("/")),
                    "token": token,
                    "cardUrl": sys.modules["custom_components.photo_atlas"].CARD,
                    "maps": args.live_maps,
                }
                await proc.communicate(json.dumps(payload).encode())
                assert proc.returncode == 0, "Installed browser check failed"
            finally:
                if proc.returncode is None:
                    proc.terminate()
                    await proc.wait()


async def check(directory, installed, args):
    hass = HomeAssistant(str(directory))
    hass.config.skip_pip = True
    loader.async_setup(hass)
    config = {
        "homeassistant": {"media_dirs": {"local": str(directory / "media")}, "time_zone": "UTC"},
        "http": {"server_host": "127.0.0.1"},
        "frontend": {},
    }
    try:
        assert await bootstrap.async_from_config_dict(config, hass)
        flow = hass.config_entries.flow
        form = await flow.async_init("photo_atlas", context={"source": "user"})
        assert form["type"] == "form", form["type"]
        result = await flow.async_configure(
            form["flow_id"], {"folders": ["local/Frame"], "maps": args.live_maps}
        )
        assert result["type"] == "create_entry", result.get("errors")
        entry = result["result"]
        await hass.async_block_till_done()
        assert entry.state is ConfigEntryState.LOADED, entry.state
        assert Path(sys.modules["custom_components.photo_atlas"].__file__).parent == installed
        library = hass.data["photo_atlas"]
        await library.task
        page = await hass.async_add_executor_job(library.store.page)
        assert page["total"] == 1 and page["items"][0]["frame"]
        await check_endpoints(hass, page["items"][0], args)
        options = hass.config_entries.options
        form = await options.async_init(entry.entry_id)
        result = await options.async_configure(
            form["flow_id"], {"folders": ["local/Frame"], "title": "Smoke test"}
        )
        assert result["type"] == "create_entry", result.get("errors")
        await hass.async_block_till_done()
        assert hass.data["photo_atlas"].settings["title"] == "Smoke test"
        assert await hass.config_entries.async_unload(entry.entry_id)
        assert "photo_atlas" not in hass.data
        print(
            "Installed ZIP on Core",
            version("homeassistant"),
            "· setup, scan, HTTP, WebSocket, options and unload passed",
        )
    finally:
        await hass.async_stop(force=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--browser", action="store_true", help="Run Chromium against the installed modules"
    )
    parser.add_argument(
        "--live-maps",
        action="store_true",
        help="Also contact OpenFreeMap using a synthetic London landmark fixture",
    )
    args = parser.parse_args()
    with TemporaryDirectory() as temp:
        directory = Path(temp)
        installed = directory / "custom_components" / "photo_atlas"
        with ZipFile(ROOT / "dist" / "photo_atlas.zip") as archive:
            archive.extractall(installed)
        media = directory / "media" / "Frame"
        media.mkdir(parents=True)
        exif = Image.Exif()
        exif[270] = "Synthetic fixture, London"
        exif[34665] = {36867: "2025:01:01 12:34:56"}
        exif[34853] = {1: "N", 2: (51, 30, 0), 3: "W", 4: (0, 7, 30)}
        Image.new("RGB", (48, 32), "teal").save(media / "fixture.jpg", exif=exif)
        sys.path.insert(0, temp)
        asyncio.run(asyncio.wait_for(check(directory, installed, args), timeout=90))
