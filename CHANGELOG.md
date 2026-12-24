# Changelog

## 0.2.0 · In development

- Pick multiple nested media folders in one selector. Preserve preview settings and continue scanning local photos if a network folder goes offline.

- Add shared administrator-managed collections, bulk and individual selection, a household default and per-user browser choices.

- Choose captions, missing-description fallback, viewer fields, five map colour modes and four marking presets. Store per-browser display overrides by user.

## 0.1.0 · Technical preview

- Added one configurable Home Assistant integration with a Photos sidebar panel and a dashboard card.
- Added read-only local media scanning, thumbnails, a shared gallery, EXIF details, camera settings, hearts, search, trip and day browsing.
- Added an independent dashboard frame with per-browser opt-in, touch controls, a clock and a link back to the displayed photo.
- Added optional OpenFreeMap views, photo locations, heatmap, area filtering and itinerary playback.
- Added a synthetic preview, automated tests, a ZIP installer with checksum and maintainer documentation.

- Added automated checks for a disposable Home Assistant OS installation and listed Photo Atlas in the documents and photos category.

### Installation notes

Requires Home Assistant Core 2026.11.0 or later. Maps and automatic dashboard playback start disabled. All signed-in users share access to photos and metadata. No previous dashboard or library state is imported.
