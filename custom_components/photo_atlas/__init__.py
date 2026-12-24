"""Manage the Photo Atlas library and its two frontend entry points."""

import asyncio
import logging
from datetime import timedelta
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from homeassistant.core import callback
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.event import async_track_time_interval

from .api import register_api
from .catalogue import Catalogue
from .collections import Collections
from .const import DEFAULTS, DOMAIN, PANEL
from .media import resolve_sources

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
LOGGER = logging.getLogger(__name__)
ASSETS = "/photo_atlas_static"
VERSION = "0.2.0"
CARD = f"{ASSETS}/card.js?v={VERSION}"


class Library:
    """Run one background scan at a time, keeping the previous revision readable."""

    def __init__(self, hass, store, settings, collections):
        self.collections = collections
        self.collection_lock = asyncio.Lock()
        self.hass = hass
        self.store = store
        self.settings = {k: settings[k] for k in DEFAULTS}
        self.task = None
        self.error = False
        self.closed = False

    @property
    def scanning(self):
        return self.task is not None and not self.task.done()

    @callback
    def refresh(self, unused=None):
        if not self.closed and not self.scanning:
            self.store.progress = 0
            self.task = self.hass.async_create_background_task(self.scan(), "Photo Atlas scan")

    async def scan(self):
        try:
            result = await self.hass.async_add_executor_job(self.store.scan, True)
            self.error = bool(result["offline"])
        except Exception as error:
            if not self.closed:
                self.error = True
                LOGGER.error(
                    "Photo scan failed (%s), previous revision retained", type(error).__name__
                )

    async def close(self, unused=None):
        self.closed = True
        self.store.stopped.set()
        if self.task:
            await asyncio.shield(self.task)


async def async_setup(hass, config):
    """Register routes once, even across options reloads."""
    register_api(hass)
    await hass.http.async_register_static_paths(
        [StaticPathConfig(ASSETS, str(Path(__file__).parent / "frontend"), False)]
    )
    return True


async def async_setup_entry(hass, entry):
    settings = {**DEFAULTS, **entry.data, **entry.options}
    try:
        sources = await hass.async_add_executor_job(
            resolve_sources, hass.config.media_dirs, settings, True
        )
        store = await hass.async_add_executor_job(
            Catalogue, sources, hass.config.path(".storage", DOMAIN)
        )
        collections = await hass.async_add_executor_job(
            Collections,
            store.cache,
            sources,
            bool(settings.get("initial_frame") or settings.get("frame_folder")),
        )
    except (OSError, ValueError) as error:
        raise ConfigEntryNotReady("Check Photo Atlas media folders and cache") from error
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL,
        webcomponent_name="photo-atlas-panel",
        sidebar_title="Photos",
        sidebar_icon="mdi:image-multiple-outline",
        module_url=f"{ASSETS}/panel.js?v={VERSION}",
        require_admin=False,
    )
    frontend.add_extra_js_url(hass, CARD)
    library = hass.data[DOMAIN] = Library(hass, store, settings, collections)
    entry.async_on_unload(
        async_track_time_interval(
            hass, library.refresh, timedelta(minutes=settings["scan_minutes"])
        )
    )
    entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, library.close))
    library.refresh()
    return True


async def async_unload_entry(hass, entry):
    library = hass.data.pop(DOMAIN, None)
    if library:
        frontend.async_remove_panel(hass, PANEL)
        frontend.remove_extra_js_url(hass, CARD)
        await library.close()
    return True
