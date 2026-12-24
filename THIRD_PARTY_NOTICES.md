# Origins and third-party notices

## Relationship to WallPanel

The earlier private dashboard used a separately installed [WallPanel](https://github.com/j-a-n/lovelace-wallpanel) screensaver. Its configuration mounted a custom gallery card over the active image using the [WallPanel info box](https://j-a-n.github.io/lovelace-wallpanel/info-box/). That overlay also read private slideshow state. It therefore depended on the specific WallPanel host. The photo catalogue and Photos library existed separately.

The available evidence supports an integration between components. It does not establish a Git fork or a complete authorship history. Photo Atlas adapts the separate catalogue, Photos interface, viewer, map and trip logic. Its own card and dialog implement idle detection and slide playback. This repository does not ship WallPanel’s JavaScript, dashboard configuration or private state hooks.

WallPanel is distributed under GPL-3.0. Credit goes to its contributors for the original screensaver inspiration. Keep upstream code and assets out of the MIT project unless their rights and licence obligations are separately resolved. Before public release the maintainer should confirm permission to redistribute the adapted local sources and all incorporated contributions. The local source history alone could not establish this.

## Included software

The repository’s [MIT licence](LICENSE) covers the original project work. The [generated notices](custom_components/photo_atlas/NOTICE.txt) accompany each ZIP and preserve separate dependency terms. The lockfile pins the JavaScript dependencies. Rerun the build and review the notices whenever the bundle changes.

| Use | Projects |
| --- | --- |
| Interactive maps | Leaflet, Leaflet.heat, MapLibre GL JS, MapLibre GL Leaflet, Supercluster |
| Country lookup, paths and trips | Rapid Editor country-coder, d3-geo and supporting spatial libraries |
| Image interaction and metadata | Panzoom and exifr |
| Icons | [Material Design Icons](https://pictogrammers.com/library/mdi/) from Pictogrammers, with Apache 2.0 terms included |

The build collects licence files from packages present in the esbuild input graph. Some packages bundle other projects internally. Check embedded notices as well as the generated list. Home Assistant and its Python dependencies are supplied by the host installation. Test and build tools are excluded from the release archive.

The Photo Atlas icon is drawn in [SVG](docs/icon.svg). README images are generated with the [local preview](preview/demo.mjs). The package contains no example photo library.

## Optional online map

The map uses the Liberty style and assets from [OpenFreeMap](https://openfreemap.org/) with local presentation changes. Credit [OpenFreeMap](https://openfreemap.org/), © [OpenMapTiles](https://openmaptiles.org/) and © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Keep attribution visible on both maps. No map tiles or downloaded style files are included in the release. Review the [provider terms](https://openfreemap.org/tos/) before changing request patterns or adding offline downloads.
