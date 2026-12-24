# Photo Atlas for Home Assistant

Browse a local photo collection from **Photos** in your sidebar. Turn a dashboard tablet into a digital picture frame, press and hold a favourite image to see its details, then jump to the day it was taken. Your existing Home Assistant dashboard stays in place.

**0.1.0 is a local beta candidate.** Use the manual instructions with a locally built ZIP until there is a [GitHub release](https://github.com/terryjlynch1/ha-photo-atlas/releases) containing `photo_atlas.zip`. The repository is set up for distribution as one custom integration.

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

### Marketplace / HACS

After the first published release, [open the custom repository in Home Assistant](https://my.home-assistant.io/redirect/marketplace_repository/?owner=terryjlynch1&repository=ha-photo-atlas&category=integration). The [Marketplace](https://www.home-assistant.io/integrations/marketplace/) handles HACS repositories on supported Core versions.

1. In Marketplace, choose **Add from link** and connect GitHub if prompted.
2. Enter `https://github.com/terryjlynch1/ha-photo-atlas` and choose **Integration**.
3. Install **Photo Atlas**, restart Home Assistant and refresh the browser.

A custom repository can be installed directly once published. Inclusion in the public catalogue is a separate process.

### Manual ZIP

1. Get the release asset `photo_atlas.zip` or [build it locally](DEVELOPMENT.md#build-the-installation-zip). GitHub's automatic source archive has a different layout.
2. In your Home Assistant configuration directory, create `custom_components/photo_atlas/`. Extract the **contents** of the ZIP there. Check that `custom_components/photo_atlas/manifest.json` exists directly under that folder.
3. Restart Home Assistant and refresh the browser.

### Choose photos

1. Create a dedicated folder in [Home Assistant media](https://www.home-assistant.io/more-info/local-media/setup-media/). For example, place a few images in `/media/Frame` on HAOS. You can also use a network share that HA already exposes as media.
2. Go to **Settings → Devices & services → Add integration → Photo Atlas** or [start setup](https://my.home-assistant.io/redirect/config_flow_start/?domain=photo_atlas).
3. Choose **Frame and library folder**. For the example above, use `local/Frame` when the configured media root is `local`. Choose the alias shown by your installation. A nested path such as `local/Pictures/Frame` works too.
4. Optionally enter extra library folders, one per line, such as `local/Albums`. They appear only in Photos. Choose distinct folders without overlap. Hidden files, hidden folders and symbolic links are excluded.
5. Save, then open **Photos**. Large libraries take time to index. The refresh button starts a scan for admins and reloads the catalogue for other users.

Use the integration’s **Configure** action to change folders, title, map access, timing and display preferences. The defaults are a 15-minute scan interval, a five-day gap between trips, 15 seconds of dashboard inactivity, two minutes per slide and two minutes before returning from frame details. Reload open dashboard tabs after changing options.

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

Enable maps in **Configure** to see **Map**. Select a trip with dated GPS photos to play its itinerary. Connections illustrate the order of photographs and cannot reconstruct the route travelled. Open a geotagged photo and select its location for a closer view. The map requires WebGL 2 and internet access from Home Assistant. If tiles fail, switch back to the grid.

## Troubleshooting and removal

| Symptom | Check |
| --- | --- |
| Integration or card missing | Confirm the extraction path, restart Core and hard-refresh the tab. Remove any duplicate manual resource for the card. |
| No photos | Check media alias, mount availability, file format, read permissions and available space for thumbnails. Try one small JPEG and an admin refresh. |
| Dates or places missing | Check EXIF DateTimeOriginal, ImageDescription and GPS fields. File modification dates do not determine trips. |
| Frame never starts | Confirm the card is on this view, the browser setting is checked, editing has ended and the tab stays visible. |
| Old photos after changing folders | Reload all tablets. A failed scan can leave the last catalogue visible while a mount is unavailable. |

For manual updates, replace only the integration folder with the new ZIP contents, restart and refresh tabs. Keep a copy of the previous ZIP for rollback. To uninstall, remove dashboard cards and the integration entry, uninstall through Marketplace or remove the manually installed component folder, then restart. [Private caches](PRIVACY.md#removing-data) can remain after removal.

## Project information

- [Development and release steps](DEVELOPMENT.md) · [Architecture](ARCHITECTURE.md) · [Design](DESIGN.md)
- [Agent guide](AGENTS.md) · [Handover](HANDOVER.md) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Privacy](PRIVACY.md)
- [MIT licence](LICENSE) · [Origins and third-party notices](THIRD_PARTY_NOTICES.md)

Photo Atlas is a community project. Home Assistant and WallPanel are separate projects.
