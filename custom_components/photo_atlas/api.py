"""Authenticated endpoints. Only a validated catalogue key can select a file."""

import os
import re
import stat

import probatio as schema
from aiohttp import web
from homeassistant.components import websocket_api
from homeassistant.components.http import KEY_HASS, HomeAssistantView
from homeassistant.core import callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .collections import summary
from .const import DOMAIN
from .map_assets import map_asset


@callback
def register_api(hass):
    for command in (catalogue_page, hearts, settings, rescan, edit_collection):
        websocket_api.async_register_command(hass, command)
    hass.http.register_view(PhotoView())
    hass.http.register_view(MapView())


def _library(hass, connection, message):
    library = hass.data.get(DOMAIN)
    if not library:
        connection.send_error(message["id"], "not_ready", "Photo Atlas is not ready")
    return library


@websocket_api.websocket_command({schema.Required("type"): "photo_atlas/settings"})
@callback
def settings(hass, connection, message):
    if library := _library(hass, connection, message):
        connection.send_result(
            message["id"], {**library.settings, "playback": summary(library.collections.state)}
        )


@websocket_api.websocket_command(
    {
        schema.Required("type"): "photo_atlas/collection",
        schema.Required("revision"): int,
        schema.Required("action"): schema.In(("save", "delete", "default")),
        schema.Optional("key"): str,
        schema.Optional("name"): str,
        schema.Optional("mode"): schema.In(("all", "folders", "photos")),
        schema.Optional("members"): [str],
        schema.Optional("make_default"): bool,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def edit_collection(hass, connection, message):
    if not (library := _library(hass, connection, message)):
        return
    async with library.collection_lock:
        try:
            state = await hass.async_add_executor_job(library.collections.update, message)
        except ValueError as error:
            connection.send_error(message["id"], "invalid_collection", str(error))
            return
        connection.send_result(message["id"], state)


@websocket_api.websocket_command({schema.Required("type"): "photo_atlas/rescan"})
@websocket_api.require_admin
@callback
def rescan(hass, connection, message):
    if library := _library(hass, connection, message):
        library.refresh()
        connection.send_result(message["id"])


@websocket_api.websocket_command(
    {
        schema.Required("type"): "photo_atlas/catalogue",
        schema.Optional("offset", default=0): schema.All(int, schema.Range(min=0)),
        schema.Optional("limit", default=500): schema.All(int, schema.Range(min=1, max=500)),
        schema.Optional("revision"): schema.All(int, schema.Range(min=0)),
    }
)
@websocket_api.async_response
async def catalogue_page(hass, connection, message):
    if not (library := _library(hass, connection, message)):
        return
    try:
        result = await hass.async_add_executor_job(
            library.store.page, message["offset"], message["limit"], message.get("revision")
        )
    except ValueError:
        connection.send_error(message["id"], "catalogue_changed", "Restart paging")
        return
    if not message["offset"]:
        result["playback"] = library.collections.state
    if not connection.user.is_admin:
        for item in result["items"]:
            item.pop("folder_labels", None)
    result.update(
        scanning=library.scanning,
        refresh_failed=library.error,
        progress=library.store.progress,
        settings=library.settings,
    )
    connection.send_result(message["id"], result)


@websocket_api.websocket_command(
    {
        schema.Required("type"): "photo_atlas/hearts",
        schema.Required("photo_id"): str,
        schema.Optional("add", default=False): bool,
    }
)
@websocket_api.async_response
async def hearts(hass, connection, message):
    if not (library := _library(hass, connection, message)):
        return
    try:
        count = await hass.async_add_executor_job(
            library.store.photo_hearts, message["photo_id"], message["add"]
        )
    except ValueError:
        connection.send_error(message["id"], "not_found", "Unknown photo")
        return
    connection.send_result(message["id"], {"count": count})


class MapView(HomeAssistantView):
    url = "/api/photo_atlas/map"
    name = "api:photo_atlas:map"
    requires_auth = True

    async def get(self, request):
        hass = request.app[KEY_HASS]
        library = hass.data.get(DOMAIN)
        if not library or not library.settings["maps"]:
            raise web.HTTPNotFound
        return await map_asset(async_get_clientsession(hass), request.query.get("asset", ""))


def _open_image(method, identifier, version):
    """Open only the checked image, never a compressed sibling selected by HTTP."""
    path = method(identifier, version)
    stream = open(
        path,
        "rb",
        opener=lambda name, flags: os.open(
            name, flags | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0)
        ),
    )
    try:
        info = os.fstat(stream.fileno())
        if not stat.S_ISREG(info.st_mode) or not os.path.samestat(info, path.stat()):
            raise FileNotFoundError
        media_type = {".png": "image/png", ".webp": "image/webp"}.get(
            path.suffix.lower(), "image/jpeg"
        )
        return stream, info.st_size, media_type
    except Exception:
        stream.close()
        raise


class PhotoView(HomeAssistantView):
    url = "/api/photo_atlas/{kind}/{identifier}/{version}"
    name = "api:photo_atlas:photo"
    requires_auth = True

    async def get(self, request, kind, identifier, version):
        hass = request.app[KEY_HASS]
        library = hass.data.get(DOMAIN)
        if (
            not library
            or kind not in ("thumbnail", "original")
            or not re.fullmatch("[0-9a-f]{32}", identifier)
            or not re.fullmatch("[0-9a-f]{20}", version)
        ):
            raise web.HTTPNotFound
        method = library.store.thumbnail if kind == "thumbnail" else library.store.original
        try:
            stream, size, media_type = await hass.async_add_executor_job(
                _open_image, method, identifier, version
            )
        except (OSError, ValueError, KeyError):
            raise web.HTTPNotFound from None
        response = web.StreamResponse(
            headers={
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
            }
        )

        try:
            response.content_length = size
            response.content_type = media_type
            await response.prepare(request)
            remaining = size
            while remaining and request.method != "HEAD":
                data = await hass.async_add_executor_job(stream.read, min(remaining, 256 * 1024))
                if not data:
                    break
                await response.write(data)
                remaining -= len(data)
            await response.write_eof()
            return response
        finally:
            await hass.async_add_executor_job(stream.close)
