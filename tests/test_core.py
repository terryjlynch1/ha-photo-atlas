"""Exercise actual Home Assistant registrations with temporary media and HTTP fixtures."""

import tempfile
from pathlib import Path
from types import SimpleNamespace
from unittest import IsolatedAsyncioTestCase
from unittest.mock import AsyncMock, Mock

from aiohttp import web
from aiohttp.test_utils import TestClient, TestServer
from homeassistant.components import frontend
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers.http import KEY_AUTHENTICATED, KEY_HASS
from PIL import Image

from custom_components import photo_atlas as atlas
from custom_components.photo_atlas import api, config_flow
from custom_components.photo_atlas.map_assets import map_asset


class CoreTests(IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name)
        self.hass = hass = HomeAssistant(temp.name)
        hass.data[frontend.DATA_EXTRA_MODULE_URL] = frontend.UrlManager(lambda *_: None, [])
        hass.config.media_dirs = {"local": str(base)}
        (base / "Frame").mkdir()
        Image.new("RGB", (30, 20), "cyan").save(base / "Frame" / "image.jpg")
        self.data = config_flow.form_schema({}, ["local/Frame"])({"folders": ["local/Frame"]})
        self.entry = SimpleNamespace(data=self.data, options={}, async_on_unload=self.addCleanup)

        @web.middleware
        async def fixture(request, handler):
            if request.headers.get("X-Test") == "yes":
                request[KEY_AUTHENTICATED] = True
            return await handler(request)

        app = web.Application(middlewares=[fixture])
        app[KEY_HASS] = hass
        hass.http = SimpleNamespace(
            register_view=lambda view: view.register(hass, app, app.router),
            async_register_static_paths=AsyncMock(),
        )
        await atlas.async_setup(hass, {})
        await self.load()
        self.client = TestClient(TestServer(app))
        await self.client.start_server()
        self.addAsyncCleanup(self.client.close)
        self.addAsyncCleanup(atlas.async_unload_entry, hass, self.entry)

    async def load(self):
        await atlas.async_setup_entry(self.hass, self.entry)
        self.library = self.hass.data[atlas.DOMAIN]
        await self.library.task
        self.record = self.library.store.page()["items"][0]

    async def test_panel_card_and_reload(self):
        self.assertIn(atlas.PANEL, self.hass.data[frontend.DATA_PANELS])
        modules = self.hass.data[frontend.DATA_EXTRA_MODULE_URL]
        self.assertIn(atlas.CARD, modules.urls)
        self.assertFalse(self.library.settings["maps"])
        self.assertNotIn("frame_folder", self.library.settings)
        self.library.store.photo_hearts(self.record["id"], True)
        await atlas.async_unload_entry(self.hass, self.entry)
        self.assertNotIn(atlas.PANEL, self.hass.data[frontend.DATA_PANELS])
        self.assertNotIn(atlas.CARD, modules.urls)
        self.entry.options = {"title": "Updated"}
        await self.load()
        self.assertEqual(self.library.settings["title"], "Updated")
        self.assertEqual(self.library.store.photo_hearts(self.record["id"]), 1)

    async def test_authenticated_media_and_disabled_maps(self):
        key = self.record["id"] + "/" + self.record["version"]
        for path in ["/api/photo_atlas/thumbnail/" + key, "/api/photo_atlas/original/" + key]:
            self.assertEqual((await self.client.get(path)).status, 401)
            response = await self.client.get(path, headers={"X-Test": "yes"})
            self.assertEqual(response.status, 200)
            self.assertEqual((await response.read())[:2], bytes.fromhex("ffd8"))
        for path in ["/api/photo_atlas/original/bad/id", "/api/photo_atlas/map?asset=planet"]:
            self.assertEqual((await self.client.get(path, headers={"X-Test": "yes"})).status, 404)

    async def test_only_the_catalogued_file_is_served(self):
        import gzip

        key = self.record["id"], self.record["version"]
        path = self.library.store.original(*key)
        path.with_suffix(".jpg.gz").write_bytes(gzip.compress(b"unrelated"))
        headers = {"X-Test": "yes", "Accept-Encoding": "gzip"}
        url = "/api/photo_atlas/original/" + "/".join(key)
        response = await self.client.get(url, headers=headers)
        self.assertEqual(await response.read(), path.read_bytes())
        self.assertEqual(response.headers["Content-Type"], "image/jpeg")
        self.assertIn("no-store", response.headers["Cache-Control"])

    async def test_registered_ws_schemas_and_permissions(self):
        cmds = self.hass.data["websocket_api"]
        _, validate = cmds["photo_atlas/catalogue"]
        msg = validate({"id": 1, "type": "photo_atlas/catalogue"})
        self.assertEqual((msg["offset"], msg["limit"]), (0, 500))
        client = Mock()
        client.user.is_admin = False
        with self.assertRaises(Unauthorized):
            api.rescan(self.hass, client, {"id": 1})
        client.user.is_admin = True
        api.rescan(self.hass, client, {"id": 2})
        client.send_result.assert_called_once_with(2)
        await self.library.task

    async def test_map_only_allows_known_assets(self):
        session = Mock()
        for path in ["https://example.org", "../file", "planet/../../foo", "fonts/../x.pbf"]:
            with self.assertRaises(web.HTTPNotFound):
                await map_asset(session, path)
        session.get.assert_not_called()

    async def test_picker_and_preview_upgrade(self):
        from custom_components.photo_atlas.media import resolve_sources, selected_folders

        roots = self.hass.config.media_dirs
        root = Path(roots["local"])
        (root / "Albums" / "Holiday").mkdir(parents=True)
        (root / ".hidden").mkdir()
        (root / "Linked").symlink_to(root / "Frame")
        self.assertEqual(
            config_flow.folder_choices(roots),
            ["local/Albums", "local/Albums/Holiday", "local/Frame"],
        )
        old = {"frame_folder": "local/Frame", "library_folders": "local/Albums", "trip_days": 3}
        new = config_flow.form_schema(old, [])({})
        self.assertEqual(new["folders"], selected_folders(old))
        self.assertEqual(new["trip_days"], 3)
        new["initial_frame"] = old["frame_folder"]
        self.assertEqual(resolve_sources(roots, new), resolve_sources(roots, old))
        for bad in [
            [],
            ["local/Frame", "local/Frame"],
            ["local/Albums", "local/Albums/Holiday"],
            ["local/Linked"],
        ]:
            with self.assertRaises(ValueError):
                resolve_sources(roots, {"folders": bad})

    async def test_collection_permissions_and_conflict(self):
        client = Mock()
        client.user.is_admin = False
        state = self.library.collections.state
        msg = {
            "id": 1,
            "type": "photo_atlas/collection",
            "action": "save",
            "name": "Kitchen",
            "revision": state["revision"],
            "mode": "photos",
            "members": [self.record["id"] + ":" + self.record["version"]],
            "make_default": True,
        }
        with self.assertRaises(Unauthorized):
            api.edit_collection(self.hass, client, msg)
        client.user.is_admin = True
        api.edit_collection(self.hass, client, msg)
        await self.hass.async_block_till_done(True)
        revised = self.library.collections.state
        self.assertEqual(revised["default"], revised["lists"][-1]["id"])
        api.edit_collection(self.hass, client, msg)
        await self.hass.async_block_till_done(True)
        client.send_error.assert_called_once()
        await atlas.async_unload_entry(self.hass, self.entry)
        await self.load()
        self.assertEqual(self.library.collections.state, revised)
        api.edit_collection(
            self.hass,
            client,
            {
                "id": 2,
                "action": "delete",
                "revision": revised["revision"],
                "key": revised["default"],
            },
        )
        await self.hass.async_block_till_done(True)
        self.assertIsNone(self.library.collections.state["default"])
