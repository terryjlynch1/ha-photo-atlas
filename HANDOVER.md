# Maintainer handover

## Current state

Photo Atlas 0.1.0 is the [technical preview](https://github.com/terryjlynch1/ha-photo-atlas/releases). Confirm the release status and [hosted checks](https://github.com/terryjlynch1/ha-photo-atlas/actions) on GitHub. Preview installations use the manually extracted ZIP. Marketplace catalogue inclusion follows later.

The product boundary is settled. A single Home Assistant custom integration supplies a local Photos sidebar, gallery, photo viewer, maps, trips, shared hearts, independent frame and an optional dashboard card. Existing dashboard controls remain entirely outside the project. Keep the preview ZIP as an upgrade fixture.

## Start here

1. Read [AGENTS.md](AGENTS.md) and [README.md](README.md). Check the working tree before making edits.
2. Run `npm ci` and `npm run preview`. Open [the dashboard demo](http://127.0.0.1:4173/dashboard?fast) and click **Start frame**. Hold on the image, press **Go to photo**, inspect the highlighted trip day and return to the card.
3. Try [the local map fixture](http://127.0.0.1:4173/photo-atlas?maps). It deliberately has no street data. Select a trip and start playback. See [Development](DEVELOPMENT.md) for all setup, test and packaging commands.
4. Build `dist/photo_atlas.zip` with `npm run package`. Use `scripts/smoke_install.py` for a disposable Core setup. Review [Architecture](ARCHITECTURE.md) before touching data access and [Design](DESIGN.md) before changing gestures.

## Local verification of this candidate

| Coverage | Evidence and scope |
| --- | --- |
| Component and catalogue | 23 Python tests per Core version cover read-only media, missing mounts, invalid photos, links, multiple source roles, scope changes, scan interruption, thumbnails, versions, paging, shared counters and permissions. |
| Installation | The extracted ZIP loaded in fresh temporary Core 2026.11.0 and 2026.12.3 configurations with their matching frontend packages. Real config flow, indexing, static files, HTTP authentication, WebSocket catalogue and hearts, options reload and unload were exercised. |
| Browser model | 17 Node tests include 5,000 and 25,000 synthetic metadata records. These measure neither physical scan performance nor tablet memory use. |
| UI | Chromium checked responsive grid and viewer, search, zoom, hearts, trips, the dashboard card, manual and idle playback, held input, return, links, empty state, local WebGL fixture, itinerary and simulated map outage. |
| Network | A separate Chromium test used the installed card, viewer and linked panel against Core’s real HTTP and WebSocket routes. The live map check retrieved style, fonts, sprites and vector tiles through the relay for a synthetic London photo. It verified attribution. This used a minimal host page. Full HAOS and Lovelace testing remains open. |
| Packaging | The build emits a flat ZIP and SHA-256 file. The local dependency audit and formatting checks ran. The preview packaging check matched the embedded simpleheat licence with Leaflet.heat and added explicit credit. The original missing topics check passed after adding four repository topics. |

## Next work in priority order

- The maintainer confirmed the origin of the local code in [Origins](THIRD_PARTY_NOTICES.md). Repeat the notice review on dependency changes.
- Run the [disposable HAOS checklist](DEVELOPMENT.md#check-a-candidate-on-a-disposable-haos-instance), especially a genuine tablet browser, real network mounts, map labels and attribution, reconnects, physical touch and prolonged idle use.
- Measure initial scan time and storage on representative hardware with an appropriately licensed test collection. The client holds metadata for the whole library. Thumbnails and inactive scopes consume private disk space.
- Inspect HACS and hassfest on GitHub when publication is authorised. Verify repository description, topics, issue reporting and release asset names. Test installation from the custom link after the first release, then consider public catalogue submission.

The original build is unnecessary for these steps. There is no importer for previous private catalogues, heart counts, dashboards or WallPanel configuration. Keep any migration a separate, explicitly scoped task.
