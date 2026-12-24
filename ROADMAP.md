# Photo Atlas release plan

Each phase keeps a single Home Assistant integration, a Photos sidebar and an optional dashboard card. The preview includes the current folder model. Later phases describe planned features.

| Phase | Work | Acceptance check |
| --- | --- | --- |
| 1. Technical preview | Validate the package, review notices, test a disposable system and publish the 0.1.0 ZIP as a GitHub pre-release. | The attached archive passes checksum and install checks. Browsing and the frame work without online maps. |
| 2. Library | Browse local and mounted network folders. Scan automatically. Show shared access in setup. Keep a configurable five-day trip gap. | Upgrade a preview installation without changing its frame folder, preferences or originals. Test duplicate paths, missing mounts and recovery. |
| 3. Collections | Administrators manage collections of all photos, selected folders or individual pictures. Each browser can follow the household default or select another collection. | Two screens share edits while keeping separate choices. A missing collection cannot silently expand playback. |
| 4. Presentation | Configure captions, dates, clock and photo details. Add Classic, Light, Dark, Muted and Automatic maps with independent detail presets and per-browser overrides. | Test missing EXIF fields, themes, map outages, per-user reset and the map shortcut. |
| 5. Release candidate | Verify devices, upgrades, recovery, performance, accessibility and documentation. | Check a real tablet, mounted storage, a full day of playback, restart and rollback. Record timings, memory and disk use. |
| 6. Catalogue | Publish a full release with verified ZIP and checksum. Test installation from a custom repository link and submit to hacs/default. | Track external review and verify search and installation after acceptance. |

## Boundaries

Keep photos read-only. All signed-in users can browse every configured photo, including locations. Collections change playback only. Keep automatic playback and online maps opt-in. OpenFreeMap needs no API key.

Household automation controls, dashboard replacement, cloud photo accounts, editing originals, face recognition, legacy dashboard migration and device wake management remain outside this release.
