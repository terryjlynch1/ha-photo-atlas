# Photo Atlas architecture

## Scope

Photo Atlas ships as one Home Assistant custom integration with domain `photo_atlas`. It adds a sidebar panel and registers a dashboard card. The card is the sole source of automatic idle activation. The dashboard, its navigation, kiosk settings and device power policy belong to Home Assistant and the household.

```text
Home Assistant media aliases
    └─ selected folders → background scan → private catalogue + thumbnail cache
                                            ↕                    ↕
                       authenticated WebSocket commands     authenticated HTTP
                                            ↕                    ↕
                     sidebar Photos ← photo ID → frame and detail viewer
                                                  ↑
                                      selected dashboard card

Map view → authenticated Home Assistant relay → OpenFreeMap (optional)
```

## Server

All paths in this section are relative to `custom_components/photo_atlas/`.

| File | Responsibility |
| --- | --- |
| `manifest.json` and `const.py` | Domain, dependencies, version and settings defaults |
| `config_flow.py` and `translations/en.json` | Single user flow, media choices, validation, options with reload |
| `__init__.py` | Once-per-process routes, static modules, entry lifecycle, panel, card, interval and coalesced scans |
| `media.py` | Resolve configured aliases and reject unsafe or overlapping source directories |
| `catalogue.py` | Pillow metadata, version checks, SQLite transactions, thumbnails, paging and reactions |
| `collections.py` | Versioned household selection, named collections and opaque nested folder identifiers |
| `api.py` | Authenticated APIs and chunked delivery of checked files |
| `map_assets.py` | Fixed-origin relay for selected styles, tiles, sprites and fonts |

Setup resolves the media roots and opens the cache in HA executor jobs. It registers `photo-atlas-panel` at `/photo-atlas` and adds `card.js` to the frontend module list. Only compiled modules live under `/photo_atlas_static/`. Unload removes the panel and extra module, stops scheduling, signals the worker to stop, and waits for it to finish. Process-wide API routes remain registered and check for an active library.

Each folder has a namespace derived from its alias and relative directory. A photo ID is a 32-character hex digest of the namespaced relative path. Its 20-character version depends on byte count, inode, modification and change times. These are identity and cache keys. They cannot establish permission or prove file contents. Treat changes that preserve size and timestamps as a known invalidation limitation.

The selected source set, absolute roots and roles determine the private cache scope. Scans write in a SQLite transaction with WAL readers. Modified files get a new, orientation-corrected thumbnail of up to 480 pixels on each side. Offline roots are skipped during background scans. Losing all roots or failing midway preserves the previous revision. Individual unreadable files count as skipped. Stale thumbnails are pruned after commit. Heart updates use a separate database to remain available during a scan. See [Privacy](PRIVACY.md) for retention and access.

## API contracts

Use `hass.callWS` with these command types. Client messages use HA’s standard WebSocket envelope.

| Type | Input and result |
| --- | --- |
| `photo_atlas/settings` | Public display settings for the card. Folder configuration is omitted. |
| `photo_atlas/catalogue` | Offset, limit up to 500, optional revision. Returns items, total, revision, skipped count, progress, scanning, refresh_failed and settings. |
| `photo_atlas/hearts` | `photo_id` and optional boolean `add`. Returns shared count. Each successful addition increments it. |
| `photo_atlas/collection` | Admin only. A revision and a save, delete or default action. Concurrent stale writes are rejected. |
| `photo_atlas/rescan` | Admin only. Requests a scan, coalescing concurrent requests. |

The first page includes the household collections and their revision. Items have opaque folder keys, the immediate folder name and admin-only relative folder labels. Each item contains `id`, `version`, `filename`, `description`, `taken`, `latitude`, `longitude`, `width`, `height` and `frame`. Missing dates and coordinates are null. EXIF capture times are local camera times without a timezone. Keep calendar days unchanged when formatting. Each catalogue scope starts with an independent revision. On `catalogue_changed`, discard the partial result and restart at offset zero. The client limits this to three attempts.

Use `hass.fetchWithAuth` for `/api/photo_atlas/thumbnail/{id}/{version}` and `/api/photo_atlas/original/{id}/{version}`. The server looks up the active record, revalidates its source and streams only the selected image. Filesystem paths are never request parameters. The optional `/api/photo_atlas/map?asset=…` endpoint accepts a restricted asset path and rejects full URLs. It returns 404 when maps are disabled.

## Browser

Source lives in `frontend/src/`. Edit it there, then regenerate the installation tree with `npm run build`.

- `card.mjs` registers `photo-atlas-card`. A visible, connected card can arm the idle timer after browser opt-in. Editing, pointer holds, hidden tabs and an existing modal suppress automatic launch. A single dialog is shared across cards.
- `frame.mjs` owns the modal slideshow, tap, swipe, hold, zoom, clock and idle return. It imports the current catalogue, applies the active collection with `collections.mjs` and freezes the active photo for details. Closing the dialog removes its event handlers and returns to the original page.
- `manager.mjs` edits shared collections. `display.mjs` combines the chosen browser overrides with household preferences. `map-style.mjs` translates those preferences into map colours and categories.
- `panel.mjs` owns the panel, filtered grid, shared photo viewer, map overlays and itinerary controls. Frame-only instances reuse its viewer. A photo link selects the matching trip/day and marks the thumbnail. Opening from a dashboard adds a browser history entry so Back restores the originating view.
- `model.mjs` handles metadata paging, countries, normalized search, trip gaps, bounds and itinerary calculations. Browser memory still scales with the full metadata catalogue. The UI initially renders 60 results, fetches four thumbnails concurrently and limits its object URL cache to 120 entries.
- `common.mjs`, `hearts.mjs` and `metadata.mjs` handle shared navigation, localization, authenticated image fetches, count updates and exposure formatting.
- `map-layer.mjs` and `atlas.mjs` lazy-load MapLibre inside Leaflet. The custom protocol delegates asset loads through HA. The grid remains usable without WebGL or tiles. Country lookup uses bundled data and does not need an online map.

The frontend build uses esbuild with ES modules and shared chunks. `scripts/build.cjs` collects notices for bundled packages and adapts the legacy Leaflet heat plugin. `scripts/package_release.py` follows module imports from the card and panel and enforces the ZIP boundary. The [developer guide](DEVELOPMENT.md) covers testing, versioning and release.
