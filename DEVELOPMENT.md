# Development and release guide

Start in the `ha-photo-atlas` repository. All examples run from its root. No connection to a household Home Assistant installation is needed.

## Run the local preview

Use Node.js 22 and npm with the checked-in lockfile.

```sh
npm ci
npm run preview
```

Open [Photos](http://127.0.0.1:4173/photo-atlas) or the [sample dashboard](http://127.0.0.1:4173/dashboard). The preview uses an in-memory HA adapter, canvas illustrations and fictional metadata. It serves only the preview and built JavaScript on loopback. Stop it with Ctrl+C. Rebuild after editing source. Set `PORT` to change the port.

| Preview URL | Exercise |
| --- | --- |
| `/photo-atlas?dark` | Dark palette and responsive grid |
| `/dashboard?fast` | One-second idle launch after opt-in and two-second return from details |
| `/photo-atlas?empty` | Empty library and frame |
| `/photo-atlas?maps` | WebGL controls, heatmap and itinerary against a blank local tile fixture |
| `/photo-atlas?maps&offline` | Simulated failed style request and grid recovery |

## Test the frontend

```sh
npx playwright install chromium --only-shell
npm run build
npm run format:check
npm test
npm run test:browser
npm audit --audit-level=high
```

Use `npx playwright install --with-deps chromium --only-shell` on a Linux runner lacking browser libraries. Browser tests launch their own server, block external requests and save screenshots in ignored `test-results/`. The simulated offline case logs a 503. Pushes to release/candidate-* branches also call the public OpenFreeMap service via an isolated Core instance using a synthetic London photo to test both maps and their credits. Review the rendered pictures before copying selected synthetic screenshots into `docs/`. Regenerate the icon with `node scripts/icon.cjs` after editing `docs/icon.svg`.

## Build the installation ZIP

```sh
npm run package
unzip -l dist/photo_atlas.zip
(cd dist && shasum -a 256 -c photo_atlas.zip.sha256)
```

This uses npm dependencies and `python3`. On Linux you can use `sha256sum -c` for the checksum. The output `dist/photo_atlas.zip` has `manifest.json` at its root. The second file is its SHA-256 checksum. The packager includes selected runtime files, reachable JavaScript, the project licence, third-party notices, English translation and icon. It rejects unexpected frontend output, missing files, symlinks, version drift and some common sensitive strings. Human review is still necessary.

## Test Home Assistant Core

Use Python 3.14 and two isolated environments with the matching frontend packages. Install the test dependencies on the development machine only. HAOS users install the integration ZIP.

```sh
python3.14 -m venv .venv
.venv/bin/python -m pip install -r requirements-test.txt
.venv/bin/ruff check custom_components scripts tests
.venv/bin/ruff format --check custom_components scripts tests
.venv/bin/python -m unittest discover -s tests
.venv/bin/python scripts/smoke_install.py

python3.14 -m venv .venv-min
.venv-min/bin/python -m pip install -r requirements-min.txt
.venv-min/bin/python -m unittest discover -s tests
.venv-min/bin/python scripts/smoke_install.py
```

Build the ZIP first. The smoke test extracts it to a temporary configuration, generates a JPEG and boots Core’s integration machinery. It exercises the actual config flow, scan, static modules, authenticated HTTP, WebSocket catalogue and hearts, options reload and unload. Its temporary user and requests exist only inside the isolated test. Core logs its standard custom-integration warning. The HTTP unit fixture may also emit an aiohttp request-key warning.

### Run the installed card against Core

Once Playwright is installed, run `.venv/bin/python scripts/smoke_install.py --browser`. A minimal page on the disposable server imports the packaged card, opens the slideshow and viewer and follows the photo link to the panel. Chromium uses the temporary Core WebSocket and authenticated HTTP routes. This checks the installed modules with maps disabled. It does not exercise the complete Lovelace shell.

For an optional **online check**, run `.venv/bin/python scripts/smoke_install.py --live-maps`. It uses one generated photo at a fixed public London location. The temporary server contacts OpenFreeMap for style, font, sprite and vector tile data. Your network address and the test area are visible to that provider. This check stays out of CI.

## Automated OS installation check

The [HAOS workflow](.github/workflows/haos.yml) runs on release branches or manual dispatch. It boots a disposable, checksum-verified x86-64 Home Assistant OS disk in QEMU with KVM. The guest agent runs the installation probe inside Core using loopback. No guest port is forwarded. The workflow installs the packaged files and a synthetic photo, starts the config flow, checks thumbnail creation and frontend modules, then removes the entry. It discards the runner and VM after the job. Never aim this fixture at an existing installation.

For a technical preview, mark the release as a pre-release and publish manual ZIP instructions. Check the exact version, digest and contents of both downloaded assets. Only advertise a custom repository install after a clean install succeeds. Save an ordinary release and catalogue submission for the final phase.

## Check a candidate on a disposable HAOS instance

1. Take a backup. Use a clean test system and synthetic media. Verify one manual install and one custom repository install after a release is available. Confirm no other custom cards or manual resources are needed.
2. Exercise setup and options, both folder roles, an admin and a regular user, a missing share, a changed image, a restart and a rescan. Check retained hearts. Verify a direct unauthenticated media request fails.
3. Place the card on one view only. Test opted-in and opted-out browsers, edits, a long press, a held touch, a pinch, two-finger release, automatic return, swipe, Back and a full day of idle playback. Try a narrow phone, a tablet and a desktop.
4. Check map traffic with maps off. With permission, enable maps using only fictional locations. Verify live basemap labels and attribution, photo pin, cluster selection, playback, offline recovery and disabled maps after reload.
5. Test upgrade and rollback. Confirm original media stays untouched and the integration does not change existing dashboards or other integrations. Record Core, OS, browser and device versions in the handover.

## Exercise the upgrade

Build the current ZIP, download the official [0.1.0 preview ZIP](https://github.com/terryjlynch1/ha-photo-atlas/releases/download/0.1.0/photo_atlas.zip) separately, then run `python scripts/check_upgrade.py /path/to/preview/photo_atlas.zip` in a test environment. The script checks the preview digest, creates two synthetic media folders and starts four separate Core processes in one disposable configuration. It verifies settings, playback, hearts and original bytes through upgrade, restart and rollback.

## Prepare a public release

1. Check [origins and licences](THIRD_PARTY_NOTICES.md), [privacy](PRIVACY.md) and the release blockers in [Handover](HANDOVER.md). Inspect `git status --short` and `git ls-files --cached --others --exclude-standard`. Review all proposed files and commit identity for private content.
2. Set one version in `package.json`, the lockfile root and root package, `manifest.json` and `VERSION` in the integration’s `__init__.py`. Update `hacs.json` and the tested Core matrix if the minimum changes. Update [Changelog](CHANGELOG.md) and the README release status.
3. Run the checks above. Include the generated frontend and `NOTICE.txt` in the reviewed source change. Leave `dist/`, virtual environments, local media and test output out of Git.
4. With maintainer approval, push the reviewed change. Inspect [validation CI](.github/workflows/validate.yml). The workflow builds an artifact and runs Core, browser, hassfest and HACS checks. It never publishes. Some repository checks require public metadata or a published release. Resolve them before catalogue submission.
5. With approval, publish a GitHub release tagged to match the manifest version, for example `0.1.0`. Attach **photo_atlas.zip** and **photo_atlas.zip.sha256** as separate assets from the same build. Extract them from the CI artifact wrapper if necessary. A tag by itself will not provide the release ZIP to users. See the [official release guide](https://contributors.home-assistant.io/marketplace/guides/releases/).
6. Test the [custom repository link](https://my.home-assistant.io/redirect/marketplace_repository/?owner=terryjlynch1&repository=ha-photo-atlas&category=integration). Later, follow the [catalogue submission process](https://contributors.home-assistant.io/marketplace/guides/catalog/) after HACS and hassfest pass without skipped checks. See the [integration packaging guide](https://contributors.home-assistant.io/marketplace/guides/integrations/) for repository rules.
