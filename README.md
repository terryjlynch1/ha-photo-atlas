# Photo Atlas for Home Assistant

Browse a local photo collection from **Photos** in your sidebar. Turn a dashboard tablet into a digital picture frame, press and hold a favourite image to see its details, then jump to the day it was taken. Your existing Home Assistant dashboard stays in place.

**0.2.0 · Release candidate branch** · [Release downloads](https://github.com/terryjlynch1/ha-photo-atlas/releases) · [Report a problem](https://github.com/terryjlynch1/ha-photo-atlas/issues/new/choose)

The 0.1.0 download uses a frame folder and optional extra gallery folders. The following setup describes the development version. [Read the 0.1.0 installation guide](https://github.com/terryjlynch1/ha-photo-atlas/blob/0.1.0/README.md) for the preview. See the [roadmap](ROADMAP.md).

![Photo Atlas gallery with date sorting, search, trip and day filters](docs/library.png)

The gallery, frame and viewer examples use generated landscapes and fictional photo records. No personal library is included.

## What you get

- A gallery of JPEG, PNG and WebP photos with lazy thumbnails, caption and country search, date sorting, automatic trips and day filters.
- A full-size viewer with swipe, pinch and double-tap zoom, shared hearts, camera settings, captions and capture dates when available.
- An independent slideshow with an optional clock, shuffle, landscape fill and a browser-specific idle timer on selected dashboard views.
- Optional online maps with a heatmap, location clusters, area search, a photo location view and animated trip playback. Browsing, trips and the frame work with maps off.

**Before selecting folders**, make sure everyone with a Home Assistant login may see the photos, filenames, original metadata and locations. The whole household shares one library. Maps start off. Turning them on allows [OpenFreeMap](https://openfreemap.org/) to see your server's public IP address and requested map areas. Read [Privacy](PRIVACY.md) for storage and removal details.

## Install on Home Assistant OS

Use Home Assistant Core **2026.11.0 or newer**, an administrator account and a modern browser. Take a backup before installing custom code. Choose one installation method. Photo Atlas includes both the panel and card. It needs no WallPanel installation, separate app, frontend resource entry or dashboard replacement.

### Install the preview ZIP

1. Open [GitHub Releases](https://github.com/terryjlynch1/ha-photo-atlas/releases). Under the technical preview, download **photo_atlas.zip** and **photo_atlas.zip.sha256**. GitHub’s automatic source archive has a different layout. Developers can also [build the ZIP](DEVELOPMENT.md#build-the-installation-zip).
2. Compare the archive’s SHA-256 with the checksum. On macOS or Linux, run `shasum -a 256 -c photo_atlas.zip.sha256` in the download folder. On Windows, compare `(Get-FileHash .\photo_atlas.zip).Hash` with the first value in the checksum file.
3. In your Home Assistant configuration directory create `custom_components/photo_atlas/`. Extract the **contents** of the ZIP there. Verify that `custom_components/photo_atlas/manifest.json` exists directly under that folder.
4. Restart Home Assistant and refresh the browser. Continue with **Choose photos** below.

The preview is distributed through GitHub. A searchable Marketplace listing requires a separate catalogue review. Do not install a second copy over a manual installation.

### Choose photos

1. Create a dedicated folder in [Home Assistant media](https://www.home-assistant.io/more-info/local-media/setup-media/). For example, place a few images in `/media/Frame` on HAOS. You can also use a network share that HA already exposes as media.
2. Go to **Settings → Devices & services → Add integration → Photo Atlas** or [start setup](https://my.home-assistant.io/redirect/config_flow_start/?domain=photo_atlas).
3. Use **Photo folders** to select one or more folders. The picker lists up to 500 suggestions including nested folders. Enter a path such as `local/Pictures/Holidays` for other folders. Choose a parent or its subfolders, never both. Hidden files and links are skipped.
4. Confirm all signed-in users may view these photos. New installations start with all photos eligible for the frame. Upgrading from 0.1.0 preserves the old frame folder and excludes browsing-only folders from initial playback.
5. Save, then open **Photos**. Large libraries take time to index. The refresh button starts a scan for admins and reloads the catalogue for other users.

Use the integration’s **Configure** action to change folders, title, map access, timing and display preferences. The defaults are a 15-minute scan interval, a five-day gap between trips, 15 seconds of dashboard inactivity, two minutes per slide and two minutes before returning from frame details. Reload open dashboard tabs after changing options.

## Choose what appears on the frame

Administrators can filter Photos by search, trip, day or map area, then open **Show on frame**. Name a new collection or select one to edit. Choose all photos, folders including their subfolders, or individual photos. Tick thumbnails one at a time or use **Add all results** for the filtered set. Save with **Household default** to set the shared selection.

Folder selections grow with each scan. Individual selections refer to the indexed version of each file. Re-select changed or moved files. Unavailable selections stay saved until cleared. Removing a collection pauses its screens until someone chooses another. Everyone can still browse the full gallery.

Use **Frame** on the dashboard card to follow the household or select a collection for the current user in this browser. The same choice applies to automatic and manual playback, including the Photos sidebar. Active frames check for collection edits every 30 seconds. Refresh the dashboard to see new names.

## Personalise captions, details and maps

An administrator sets household defaults in **Configure**. In **Photos**, open the gear beside search to adjust this browser for your signed-in account. **Use household defaults** clears your display overrides. The map button also opens map-only preferences. Resetting there keeps your photo settings.

- **Captions** use the image’s EXIF ImageDescription. Switch the gallery caption, frame description, capture date and clock independently. Missing descriptions stay blank unless you choose the country derived locally from GPS, the containing folder name or the filename.
- **Photo details** start with description, date, time, exposure settings and a map shortcut when maps are enabled and the image has coordinates. Choose extra metadata such as filename, camera make or model, lens and focal length. Missing fields stay hidden.
- **Colour** starts at Classic. Choose Light, Dark, Muted or Automatic to follow Home Assistant’s theme.
- **Markings** start at Standard. Minimal keeps town names, Full includes all supported categories and Custom lets you pick individual markings. Your custom choices persist across preset changes. Changing colours or markings leaves photo markers and trip lines alone.

## Put the frame on a dashboard

Add the **Photo Atlas** card to each chosen dashboard view. You can also add a manual card with [this YAML](examples/dashboard-card.yaml).

```yaml
type: custom:photo-atlas-card
```

Use **Start frame** to try it immediately. Tick **Screensaver on this browser** on the tablet where you want automatic playback. This preference is saved for the signed-in user on that browser and Home Assistant address. Other browsers start with it off. The timer runs only while a view with the card is displayed. The card cannot wake a sleeping tablet or change the device’s screen lock.

![Slideshow with clock, date and caption](docs/frame.png)

| In the frame | Result |
| --- | --- |
| Tap once | Show playback controls |
| Swipe sideways or press an arrow key | Change slides |
| Hold for about a second, choose View or press Enter | Show the current photo’s details |
| Choose Go to photo | Open Photos at that photo and its trip context |
| Double-tap an unzoomed slide, choose ✕ or press Escape | Return to the dashboard or panel underneath |

Close the detail viewer or leave it idle to resume the frame. In Photos, use the return button when you arrived from a dashboard, or your browser’s Back action. The sidebar also lets you start the frame manually.

![Photo details in the frame with a shared heart and Go to photo](docs/detail.png)

## Trips and maps

Trips split when consecutive EXIF capture times are at least the configured number of days apart. Missing dates appear under **Undated**. Search matches captions and locally derived country names. Use quotation marks for a phrase. The app leaves missing GPS and timestamps blank.

Enable maps in **Configure** to see **Map**. OpenFreeMap uses OpenStreetMap data and requires no API key. Use **Custom** to pick extra categories or **Full** for all available markings. Select a trip with dated GPS photos to play its itinerary. Connections illustrate the order of photographs and cannot reconstruct the route travelled. Open a geotagged photo and select its location for a closer view. The map requires WebGL 2 and internet access from Home Assistant. If tiles fail, switch back to the grid.

## Help test the preview

Try browsing, starting the frame and returning to the same photo in the gallery. Check that an excluded photo stays out of playback. Try removing the integration on a test system. [Report problems](https://github.com/terryjlynch1/ha-photo-atlas/issues/new/choose) with your Core version, browser, installation method, type of storage and approximate library size. Leave out real photos, paths, coordinates, tokens and private logs. See [Security](SECURITY.md) for sensitive reports.

## Troubleshooting and removal

| Symptom | Check |
| --- | --- |
| Integration or card missing | Confirm the extraction path, restart Core and hard-refresh the tab. Remove any duplicate manual resource for the card. |
| No photos | Check media alias, mount availability, file format, read permissions and available space for thumbnails. Try one small JPEG and an admin refresh. |
| Dates or places missing | Check EXIF DateTimeOriginal, ImageDescription and GPS fields. File modification dates do not determine trips. |
| Frame never starts | Confirm the card is on this view, the browser setting is checked, editing has ended and the tab stays visible. |
| Old photos after changing folders | Reload all tablets. A failed scan can leave the last catalogue visible while a mount is unavailable. |

For manual updates, replace only the integration folder with the new ZIP contents, restart and refresh tabs. Keep a copy of the previous ZIP for rollback. To uninstall, remove dashboard cards and the integration entry, remove only the installed component folder, then restart. To roll back, restore your pre-install backup or replace the component folder with your previous verified ZIP and restart. [Private caches](PRIVACY.md#removing-data) can remain after removal.

## Project information

- [Development and release steps](DEVELOPMENT.md) · [Architecture](ARCHITECTURE.md) · [Design](DESIGN.md)
- [Agent guide](AGENTS.md) · [Handover](HANDOVER.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Privacy](PRIVACY.md)
- [MIT licence](LICENSE) · [Origins and third-party notices](THIRD_PARTY_NOTICES.md)

Photo Atlas is a community project. Home Assistant and WallPanel are separate projects.
