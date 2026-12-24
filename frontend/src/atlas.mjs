import { displayDialog } from './display.mjs';
import { scheme, categoriesFor, labelGroup, paints } from './map-style.mjs';
import { maplibreGL } from '@maplibre/maplibre-gl-leaflet';
import { addProtocol } from 'maplibre-gl';

let currentHass;

async function fetchAsset(path, signal) {
  const hass = currentHass;
  const response = await hass.fetchWithAuth(`/api/photo_atlas/map?asset=${encodeURIComponent(path)}`, {
    signal,
  });
  if (!response.ok) throw new Error(`Map asset HTTP ${response.status}`);
  return response;
}

// MapLibre workers forward custom protocols to the page, where HA handles auth.
addProtocol('photo-atlas-map', async ({ url, type }, { signal }) => {
  const response = await fetchAsset(decodeURIComponent(url.slice('photo-atlas-map://'.length)), signal);
  return { data: type === 'json' ? await response.json() : await response.arrayBuffer() };
});

// MapLibre zoom is one level below the Leaflet toolbar's zoom.
const roads = {
  motorway: { colour: '#ffbf67', edge: '#df9e38', zoom: 6, width: 5.5 },
  trunk_primary: { colour: '#ffdf75', edge: '#eac05d', zoom: 7, width: 4 },
  secondary_tertiary: { colour: '#fff2af', edge: '#e8d69b', zoom: 10, width: 2.6 },
  motorway_link: { colour: '#ffbf67', edge: '#df9e38', zoom: 12, width: 2 },
  link: { colour: '#ffdf75', edge: '#eac05d', zoom: 13, width: 1.6 },
};

function atlasLayer(layer) {
  const { id, layout } = layer;
  const waterLabel = id.startsWith('water_name_') || id === 'waterway_line_label';
  const land = '#f8f7f4';
  const water = '#91ceef';
  const fills = {
    park: '#94d481',
    landcover_wood: '#74b96d',
    landcover_grass: '#b6e39b',
    landcover_sand: '#f4e7cf',
    landcover_ice: '#f5fafb',
    water,
    building: '#e4e2df',
  };
  const paint = (layer.paint ??= {});
  const road = roads[id.replace(/^(road|bridge|tunnel)_/, '').replace(/_casing$/, '')];
  if (id === 'background') {
    paint['background-color'] = land;
  } else if (Object.hasOwn(fills, id)) {
    paint['fill-color'] = fills[id];
    if (['park', 'landcover_wood', 'landcover_grass'].includes(id)) paint['fill-opacity'] = 0.85;
    if (id === 'building') {
      layer.minzoom = 14;
      delete layer.maxzoom;
      paint['fill-opacity'] = ['interpolate', ['linear'], ['zoom'], 14, 0.45, 17, 1];
      paint['fill-outline-color'] = '#c6c5c3';
    }
  } else if (id === 'waterway_river' || id === 'waterway_other') {
    layer.minzoom = id === 'waterway_river' ? 7 : 13;
    paint['line-color'] = water;
  } else if (id === 'aeroway_fill') {
    paint['fill-color'] = ['match', ['get', 'class'], 'runway', '#858f9c', 'taxiway', '#bac2ca', '#e0e4e8'];
  } else if (id === 'aeroway_runway') {
    layer.minzoom = 10;
    paint['line-color'] = '#858f9c';
    paint['line-width'] = ['interpolate', ['exponential', 1.6], ['zoom'], 10, 2, 14, 9, 18, 90];
  } else if (id === 'aeroway_taxiway') {
    layer.minzoom = 12;
    paint['line-color'] = '#bac2ca';
    paint['line-width'] = ['interpolate', ['exponential', 1.6], ['zoom'], 12, 1, 14, 3, 18, 32];
  } else if (id.startsWith('boundary_')) {
    paint['line-color'] = '#998b7b';
    paint['line-opacity'] = 0.55;
  } else if (/^(road|bridge|tunnel)_(major|transit)_rail$/.test(id)) {
    layer.minzoom = id.endsWith('major_rail') ? 9 : 11;
    paint['line-color'] = '#777985';
    paint['line-width'] = ['interpolate', ['linear'], ['zoom'], 9, 0.7, 14, 1.3, 18, 2];
    if (id.startsWith('tunnel_')) paint['line-dasharray'] = [3, 3];
  } else if (road) {
    const casing = id.endsWith('_casing');
    const extra = casing ? 1 : 0;
    layer.minzoom = road.zoom;
    paint['line-color'] = casing ? road.edge : road.colour;
    paint['line-width'] = [
      'interpolate',
      ['linear'],
      ['zoom'],
      road.zoom,
      0.8 + extra * 0.5,
      14,
      road.width + extra,
      18,
      road.width * 2 + extra,
    ];
  } else if (/^(road|bridge|tunnel)_(minor|street)$/.test(id)) {
    layer.minzoom = 13;
    paint['line-color'] = '#ffffff';
    paint['line-width'] = ['interpolate', ['linear'], ['zoom'], 14, 1, 18, 3];
  } else if (
    id.startsWith('label_') ||
    waterLabel ||
    id.startsWith('highway-name-') ||
    layer['source-layer'] === 'poi'
  ) {
    if (id === 'waterway_line_label') {
      layout['text-letter-spacing'] = 0.04;
      layout['symbol-spacing'] = 240;
      layer.filter = ['all', layer.filter, ['any', ['==', ['get', 'class'], 'river'], ['>=', ['zoom'], 14]]];
    }
    if (id === 'label_other') layer.minzoom = 11;
    if (id === 'highway-name-path' || id === 'highway-name-minor') layer.minzoom = 14;
    if (layer['source-layer'] === 'poi') {
      layer.minzoom = { poi_transit: 13, poi_r1: 12, poi_r7: 14, poi_r20: 14 }[id] ?? 14;
      if (id === 'poi_transit') layer.filter = ['==', ['get', 'class'], 'airport'];
      layout['icon-image'] = ['coalesce', ['image', layout['icon-image']], ['image', 'marker']];
      layout['icon-optional'] = true;
      if (id.startsWith('poi_r')) {
        // Unranked places belong to the lowest priority group.
        const rank = ['max', 1, ['to-number', ['coalesce', ['get', 'rank'], 100]]];
        const bounds = { poi_r1: [1, 7], poi_r7: [7, 20], poi_r20: [20, Infinity] }[id];
        if (bounds) {
          layer.filter = ['all', ['==', ['geometry-type'], 'Point'], ['>=', rank, bounds[0]]];
          if (Number.isFinite(bounds[1])) layer.filter.push(['<', rank, bounds[1]]);
        }
      }
      layout['text-optional'] = true;
    }
    paint['text-color'] = waterLabel ? '#375e70' : '#41433f';
    paint['text-halo-color'] = land;
    paint['text-halo-width'] = 1.5;
    layout['text-field'] = [
      'coalesce',
      ...['name:en', 'name_en', 'name:latin', 'name'].map((key) => ['get', key]),
    ];
  } else if (id.startsWith('highway-shield-') || id === 'road_shield_us') {
    // Unnumbered streets have no numeric ref_length for Liberty's shield filter.
    layer.filter = ['all', ['==', ['typeof', ['get', 'ref_length']], 'number'], layer.filter];
  } else if (id === 'airport') {
    layout['text-field'] = [
      'coalesce',
      ['get', 'name:en'],
      ['get', 'name_en'],
      ['get', 'name:latin'],
      ['get', 'name'],
      ['get', 'iata'],
    ];
  } else {
    // Preserve Liberty's roads, paths, shields and land use under the Atlas palette.
    return id !== 'natural_earth' && id !== 'building-3d';
  }
  return true;
}

const stationFilter = [
  'any',
  ['==', ['get', 'class'], 'rail'],
  ['all', ['==', ['get', 'class'], 'railway'], ['==', ['get', 'subclass'], 'station']],
];

export async function englishLayer(signal, getHass, settings) {
  currentHass = getHass();
  const response = await fetchAsset('styles/liberty', signal);
  const style = await response.json();
  style.layers = style.layers.filter(atlasLayer);
  const river = style.layers.findIndex((l) => l.id === 'waterway_line_label');
  if (river >= 0) {
    const [label] = style.layers.splice(river, 1);
    style.layers.splice(
      style.layers.findIndex((l) => l.id === 'label_other'),
      0,
      label,
    );
  }
  const transit = style.layers.find((layer) => layer.id === 'poi_transit');
  if (transit) {
    // Keep stations visible from zoom 13 with the usual transit styling and priority.
    style.layers.splice(style.layers.indexOf(transit) + 1, 0, {
      ...transit,
      id: 'rail_stations',
      minzoom: 12,
      filter: stationFilter,
      layout: { ...transit.layout, 'icon-image': 'railway' },
    });
  }
  style.layers.splice(
    style.layers.findIndex((l) => l.id === 'road_minor'),
    0,
    ...['ferry', 'aerialway'].map((kind) => ({
      id: kind,
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: kind === 'ferry' ? 8 : 12,
      filter: ['==', ['get', 'class'], kind],
      paint: {
        'line-color': kind === 'ferry' ? '#367bad' : '#777985',
        'line-width': 1.5,
        'line-dasharray': [4, 3],
      },
    })),
  );
  style.layers.splice(
    style.layers.findIndex((l) => l.id === 'poi_r20'),
    0,
    {
      id: 'house_numbers',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'housenumber',
      minzoom: 17,
      layout: {
        'text-field': ['to-string', ['get', 'housenumber']],
        'text-font': ['Noto Sans Regular'],
        'text-size': 11,
      },
      paint: { 'text-color': '#676762', 'text-halo-color': '#f8f7f4', 'text-halo-width': 1 },
    },
  );
  delete style.sources.ne2_shaded;
  // Set filters before the first paint, and retain the unfiltered rank rules for switching.
  const places = style.layers
    .filter((l) => l.id.startsWith('poi_r'))
    .map(({ id, filter }) => ({ id, filter }));
  const base = structuredClone(style.layers);
  const index = new Map(style.layers.map((layer) => [layer.id, layer]));
  applyStyle(base, places, settings, getHass().themes?.darkMode, {
    filter: (id, value) => {
      index.get(id).filter = value;
    },
    visibility: (id, value) => {
      (index.get(id).layout ??= {}).visibility = value;
    },
    paint: (id, key, value) => {
      if (value !== null) (index.get(id).paint ??= {})[key] = value;
    },
  });
  const layer = maplibreGL({
    style,
    interactive: false,
    minZoom: -1,
    maxZoom: 19,
    transformRequest: (url) => {
      const asset = new URL(url);
      if (asset.origin !== 'https://tiles.openfreemap.org') throw new Error('Unexpected map source');
      return { url: 'photo-atlas-map://' + asset.pathname.slice(1) };
    },
    attributionControl: {
      customAttribution:
        '<a href="https://openfreemap.org/">OpenFreeMap</a> &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
  });
  layer.atlasPlaces = places;
  layer.atlasBase = base;
  return layer;
}

const categories = {
  'Hotels & accommodation': 'lodging hotel motel hostel guest_house apartment camp_site caravan_site',
  Restaurants: 'restaurant fast_food food_court',
  Cafés: 'cafe coffee_shop',
  'Pubs & bars': 'pub bar biergarten nightclub',
  Shops:
    'shop clothing clothes bakery convenience department_store books gifts gift florist hairdresser shoes electronics furniture bicycle cosmetics',
  'Shopping centres': 'mall shopping_centre shopping_center',
  Supermarkets: 'supermarket grocery',
  'Places of worship': 'place_of_worship church mosque synagogue temple',
  'Historic sites': 'historic ruins archaeological_site memorial fort heritage',
  'Hospitals & clinics': 'hospital clinic doctors pharmacy',
  'Schools & universities': 'school university college kindergarten',
  'Theatres & cinemas': 'theatre cinema arts_centre',
  'Sport & stadiums': 'stadium sports_centre pitch swimming_pool golf_course sport',
  'Zoos & aquariums': 'zoo aquarium',
  'Theme parks': 'theme_park amusement_park',
  'Public toilets': 'toilets toilet',
  Parking: 'parking parking_space parking_entrance',
  'Petrol stations': 'fuel petrol_station',
  'Metro, trams & buses':
    'bus bus_stop bus_station tram_stop subway subway_entrance halt public_transport platform light_rail',
  'Ferries & terminals': 'ferry ferry_terminal',
  'Cable cars & ski lifts': 'aerialway cable_car gondola chair_lift',
  'House numbers': '',
  'One-way arrows': '',
};

function applyStyle(base, places, settings, dark, update) {
  const selected = categoriesFor(settings);
  const colour = scheme(settings, dark);
  for (const layer of base) {
    const group = labelGroup(layer.id);
    if (group) update.visibility(layer.id, selected.includes(group) ? 'visible' : 'none');
    for (const [key, value] of Object.entries(paints(layer, colour))) update.paint(layer.id, key, value);
  }
  const types = [
    ...(selected.includes('Landmarks')
      ? ['attraction', 'museum', 'monument', 'castle', 'viewpoint', 'art_gallery']
      : []),
    ...selected.flatMap((k) => (categories[k] || '').split(' ').filter(Boolean)),
  ];
  const matches = (field) => ['in', ['get', field], ['literal', types]];
  for (const layer of places) {
    const filter = ['all', layer.filter, ['!=', ['get', 'class'], 'airport'], ['!', stationFilter]];
    if (settings.map_preset !== 'Full' && types.length)
      filter.push(['any', matches('class'), matches('subclass')]);
    update.visibility(layer.id, types.length ? 'visible' : 'none');
    update.filter(layer.id, filter);
  }
}

export function detailControls(gl, toolbar, layer, host) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'map-choice';
  toggle.title = 'Map colours and markings';
  toggle.onclick = () => displayDialog(host, true);
  toolbar.append(toggle);
  function apply() {
    const settings = host._settings;
    toggle.textContent = settings.map_preset + ' ▾';
    toggle.setAttribute(
      'aria-label',
      'Map preferences · ' + settings.map_colour + ' · ' + settings.map_preset,
    );
    applyStyle(layer.atlasBase, layer.atlasPlaces, settings, host.hass.themes?.darkMode, {
      filter: (id, value) => gl.setFilter(id, value),
      visibility: (id, value) => gl.setLayoutProperty(id, 'visibility', value),
      paint: (id, key, value) => gl.setPaintProperty(id, key, value),
    });
  }
  host.addEventListener('atlas-theme', apply);
  apply();
  return () => {
    host.removeEventListener('atlas-theme', apply);
    toggle.remove();
  };
}
