# Privacy and data handling

## Who can see your photos

Every signed-in Home Assistant user can access the same catalogue, original pictures, thumbnails, captions, filenames, GPS coordinates and shared hearts. Hiding a card or sidebar item does not restrict access. Anyone standing near a running frame can see its slides and interact with the signed-in display. Use dedicated folders containing material appropriate for that audience. Only administrators can configure the integration or trigger an immediate server scan.

Before testing, choose a dedicated media folder with non-sensitive pictures. The public issue tracker is visible to everyone. Share only synthetic examples and remove all location and household details.

Administrators manage playback collections. All users can see their names and membership, filenames and containing folder names. A viewer can still reach them by opening Photos. Turning off maps leaves geotags available to authenticated users and to the local country lookup. Remove sensitive metadata from **copies** before adding them if that matters to your household.

## What stays where

| Location | Data |
| --- | --- |
| Configured media folders | Read-only sources. The integration never writes captions, reactions or thumbnails into these folders. |
| Home Assistant config entry | Media aliases and relative folders, title and preferences. |
| `.storage/photo_atlas/<scope>/` | SQLite catalogue, relative paths, filenames, descriptions, capture times, dimensions, GPS and generated JPEG thumbnails. A different folder selection gets a different scope. |
| `.storage/photo_atlas/hearts.sqlite` | Shared counters keyed by a path-derived ID. Renaming or moving a file may change its ID. Reusing a path may reuse its counter. |
| `.storage/photo_atlas/collections.sqlite` | Collection names, opaque folder or photo identifiers, file versions and household selection. |
| Browser | In-memory catalogue and images, per-user collection ID in `photo-atlas:collection:<user ID>`, frame preference in `photo-atlas:auto:<user ID>`, the tab’s `photo-atlas-view` selection, per-user display and map preferences in `photo-atlas:display:<user ID>`, and photo IDs in panel URLs and history. |

Treat backups containing configuration and caches as private. Check your backup coverage for the original media separately. When a source is offline the previous catalogue can remain visible. A successful scan prunes stale thumbnails in the active scope. Previous scopes and counters can remain on disk.

## Network behaviour

With maps disabled, Photo Atlas fetches photos and application assets from your Home Assistant instance. It includes local country data and has no built-in telemetry, external image hosts or cloud geocoder. Remote access to Home Assistant still uses whichever network and access services you configured.

Maps are optional. Home Assistant relays requests to [OpenFreeMap](https://openfreemap.org/) for map styles, tiles, fonts and sprites. The provider receives the server’s public IP and requested asset paths. Tile coordinates and zoom levels can reveal sensitive places, even without a photo or GPS field in the request. The relay does not forward photo files, captions, Home Assistant credentials or browser cookies. Map assets may be privately cached for an hour. Installing or updating through Marketplace uses its own GitHub connection.

## Removing data

1. Turn off automatic playback, remove cards, close other sessions and remove the integration entry.
2. After a backup, stop Core before deleting only the `.storage/photo_atlas/` directory from the configuration volume. This permanently clears all generated catalogues, thumbnails and heart counts. Never delete the whole `.storage` directory.
3. Restart Home Assistant and clear the Photo Atlas browser preferences and history if needed. Clearing all site data also signs you out. Handle old backups separately.

Removal leaves source images in place. If you change which photos a household may see, close any open viewers and check other ways the same users might access the media share.
