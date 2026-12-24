# Maintainer handover

## Current state

Photo Atlas 0.1.0 is the [technical preview](https://github.com/terryjlynch1/ha-photo-atlas/releases). Confirm the release status and [hosted checks](https://github.com/terryjlynch1/ha-photo-atlas/actions) on GitHub. Preview installations use the manually extracted ZIP. Marketplace catalogue inclusion follows later.

The product boundary is settled. A single Home Assistant custom integration supplies a local Photos sidebar, gallery, photo viewer, maps, trips, shared hearts, independent frame and an optional dashboard card. Existing dashboard controls remain entirely outside the project. Keep the preview ZIP as an upgrade fixture.

## Release candidate 0.2.0

This branch adds multiple sources, administrator-managed playback collections, per-user browser choices, captions, metadata and map controls. Keep the published preview separate while testing. **Do not publish a stable release or request catalogue review yet.**

- [0.1.0 validation](https://github.com/terryjlynch1/ha-photo-atlas/actions/runs/51492219982) passed all five jobs. [HAOS 18.4 with Core 2026.12.3](https://github.com/terryjlynch1/ha-photo-atlas/actions/runs/51492213966) passed setup, indexing, serving both modules and removal. Early QEMU and networking checks failed. Testing inside the guest and resolving Core’s onboarding redirect to port 80 fixed the test harness. The published ZIP and checksum both matched the tested files. ZIP SHA-256 is `008588ca4bddb06d202e8edb38084fe768000c8919c24230d35435b42e4cb365`.
- The 0.2.0 candidate passed 27 Python tests per Core version and 22 Node tests locally. Both the minimum and current Core environments exercised the ZIP and a separate four-process upgrade, restart and rollback using a synthetic fixture. The upgraded library retained the chosen folder, three-day custom gap, title, shuffle preference and hearts. Original bytes were unchanged.
- A local macOS run used 500 copies of one synthetic 1600 × 1200 noise JPEG, about 549 MB of input. Initial scan took 6.85 seconds, the unchanged rescan 0.03 seconds. Thumbnails occupied 26,641,000 bytes and the database file 225,280 bytes. This is a reproducible workload description, not a forecast for a NAS or a low-powered host.
- Still open are a physical tablet and Lovelace test, browser memory and 24-hour playback measurements, a real network share disconnect and reconnect, checking live labels on both maps, and custom repository installation. The hosted VM uses synthetic local media. The offline-share test uses a renamed temporary directory.

## Start here

1. Read [AGENTS.md](AGENTS.md) and [README.md](README.md). Check the working tree before making edits.
2. Run `npm ci` and `npm run preview`. Open [the dashboard demo](http://127.0.0.1:4173/dashboard?fast) and click **Start frame**. Hold on the image, press **Go to photo**, inspect the highlighted trip day and return to the card.
3. Try [the local map fixture](http://127.0.0.1:4173/photo-atlas?maps). It deliberately has no street data. Select a trip and start playback. See [Development](DEVELOPMENT.md) for all setup, test and packaging commands.
4. Build `dist/photo_atlas.zip` with `npm run package`. Use `scripts/smoke_install.py` for a disposable Core setup. Review [Architecture](ARCHITECTURE.md) before touching data access and [Design](DESIGN.md) before changing gestures.

## Technical preview baseline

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
