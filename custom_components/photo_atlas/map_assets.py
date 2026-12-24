"""Fetch only the OpenFreeMap assets needed by the photo viewers."""

import asyncio
import re

import aiohttp
from aiohttp import web

ASSET = re.compile(
    r"styles/liberty|planet|sprites/ofm_[a-zA-Z0-9]+/ofm(?:@2x)?\.(?:json|png)"
    r"|fonts/[A-Za-z0-9 ,_-]{1,160}/[0-9]{1,6}-[0-9]{1,6}\.pbf"
    r"|planet/[a-zA-Z0-9_-]{1,48}/[0-9]{1,2}/[0-9]{1,5}/[0-9]{1,5}\.pbf"
    r"|natural_earth/ne2sr/[0-6]/[0-9]{1,2}/[0-9]{1,2}\.png"
)


async def map_asset(session, path):
    if not ASSET.fullmatch(path):
        raise web.HTTPNotFound
    try:
        async with session.get(
            f"https://tiles.openfreemap.org/{path}",
            allow_redirects=False,
            headers={
                "User-Agent": "PhotoAtlas/0.2 (+https://github.com/terryjlynch1/ha-photo-atlas)"
            },
            timeout=aiohttp.ClientTimeout(total=10),
        ) as response:
            if response.status != 200:
                raise web.HTTPBadGateway(reason=f"Map provider HTTP {response.status}")
            body = bytearray()
            async for chunk in response.content.iter_chunked(65536):
                body.extend(chunk)
                if len(body) > 8 * 1024 * 1024:
                    raise web.HTTPBadGateway(reason="Map asset too large")
            headers = {
                "X-Content-Type-Options": "nosniff",
                "Cache-Control": "private, max-age=3600",
            }
            return web.Response(
                body=bytes(body), content_type="application/octet-stream", headers=headers
            )
    except (aiohttp.ClientError, asyncio.TimeoutError) as error:
        raise web.HTTPBadGateway(reason="Map provider unavailable") from error
