# Working on Photo Atlas

This repository is the complete development workspace for a community Home Assistant integration. Begin with [Handover](HANDOVER.md), [README](README.md) and [Architecture](ARCHITECTURE.md). The developer commands and release checklist live in [Development](DEVELOPMENT.md).

## Boundaries

- Keep one integration, domain `photo_atlas`, one sidebar panel at `/photo-atlas` and one optional `custom:photo-atlas-card`. Do not replace a dashboard, require WallPanel or depend on a separately installed card.
- Use only the files in this project and synthetic fixtures for normal development. Never import personal media, snapshots, HA configuration, tokens, internal hosts or local paths. Keep the repository safe for public review.
- Keep photos read-only, data paths private and all media and catalogue access authenticated. Preserve the admin boundary for scans and options. All signed-in users share photo and location access. See [Privacy](PRIVACY.md) and [Security](SECURITY.md).
- Keep maps disabled by default and automatic playback opt-in per user and browser on a selected view. Preserve a clear exit to the underlying dashboard.
- Do not connect to or deploy on an actual household installation, publish a release, push commits or submit to a catalogue unless the maintainer requests it. Keep local development independent of private infrastructure.

## Editing and checks

1. Run `git status --short` and preserve unrelated work. Look for the relevant behaviour in [Design](DESIGN.md) and the open work in [Roadmap](ROADMAP.md).
2. Edit Python in `custom_components/photo_atlas/` and JavaScript/CSS in `frontend/src/`. Edit `docs/icon.svg` for branding. Rebuild generated modules and notices. Avoid hand edits in `custom_components/photo_atlas/frontend/` or `NOTICE.txt`.
3. Use `npm ci` for a clean frontend environment, `npm run preview` for a demo, and `npm run format` to format source. The browser suite needs Playwright Chromium. Run `npm run build` before `npm run test:browser`. Run `npm test` for model changes.
4. Run `.venv/bin/python -m unittest discover -s tests` for backend tests. Run `npm run package` and then `.venv/bin/python scripts/smoke_install.py` for the installed ZIP. Repeat with `.venv-min` for compatibility. See [Development](DEVELOPMENT.md) to provision fresh environments.
5. Keep `manifest.json`, the frontend cache version, npm versions, minimum Core version, docs and CI in agreement. Update the release allowlist if adding a runtime file. Keep generated modules and notices with the source changes. Leave local ZIPs and temporary files ignored.
6. Record real test results and limitations in [Handover](HANDOVER.md). Distinguish the synthetic browser demo, isolated Core tests, physical HAOS testing and hosted validation. Review privacy and [third-party notices](THIRD_PARTY_NOTICES.md) before any distribution.
