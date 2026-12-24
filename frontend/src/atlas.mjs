import { DomEvent } from 'leaflet';
import { mdiCogOutline, mdiSwapHorizontal } from '@mdi/js';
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

export async function englishLayer(signal, getHass) {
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
  const initial = readSettings();
  configure(
    places,
    initial,
    (id, filter) => {
      style.layers.find((l) => l.id === id).filter = filter;
    },
    (id, visibility) => {
      const item = style.layers.find((l) => l.id === id);
      if (item) (item.layout ??= {}).visibility = visibility;
    },
  );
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
const storageKey = 'photo-atlas-detail';
function preferences(raw) {
  try {
    const { full, selected } = JSON.parse(raw);
    return {
      full: full === true,
      selected: Array.isArray(selected) ? selected.filter((k) => Object.hasOwn(categories, k)) : [],
    };
  } catch {
    return { full: false, selected: [] };
  }
}

function readSettings() {
  try {
    return preferences(localStorage.getItem(storageKey));
  } catch {
    return preferences(null);
  }
}

function configure(places, { full, selected }, setFilter, setVisibility) {
  const extras = {
    ferry: 'Ferries & terminals',
    aerialway: 'Cable cars & ski lifts',
    house_numbers: 'House numbers',
    road_one_way_arrow: 'One-way arrows',
    road_one_way_arrow_opposite: 'One-way arrows',
  };
  const types = [
    'attraction',
    'museum',
    'monument',
    'castle',
    'viewpoint',
    'art_gallery',
    ...selected.flatMap((k) => categories[k].split(' ').filter(Boolean)),
  ];
  const matches = (field) => ['in', ['get', field], ['literal', types]];
  for (const layer of places) {
    const filter = ['all', layer.filter, ['!=', ['get', 'class'], 'airport'], ['!', stationFilter]];
    if (!full) filter.push(['any', matches('class'), matches('subclass')]);
    setFilter(layer.id, filter);
  }
  for (const [id, name] of Object.entries(extras)) {
    setVisibility(id, full || selected.includes(name) ? 'visible' : 'none');
  }
}

export function detailControls(gl, toolbar, places, zoom) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'map-choice';
  // Fixed columns keep the arrows and adjacent controls still when the weight swaps.
  toggle.style.cssText =
    'display:inline-grid;grid-template-columns:50px 20px 26px;align-items:center;justify-items:center;gap:3px;white-space:nowrap;box-sizing:border-box;width:118px;min-width:118px;padding:0 6px;font-size:13px';
  toggle.style.background = toolbar.classList.contains('map-actions')
    ? 'var(--cp-panel-strong)'
    : 'var(--cp-surface)';
  toggle.style.setProperty('-webkit-tap-highlight-color', 'transparent');
  toggle.style.appearance = 'none';
  toggle.innerHTML = `<span>Custom</span><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" style="width:20px;height:20px;opacity:.8"><path d="${mdiSwapHorizontal}"/></svg><span>Full</span>`;
  const labels = toggle.querySelectorAll('span');
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'atlas-settings';
  settings.title = 'Choose categories for Custom';
  settings.setAttribute('aria-label', settings.title);
  const plus = getComputedStyle(zoom.querySelector('.leaflet-control-zoom-in'));
  settings.style.cssText = `display:flex;align-items:center;justify-content:center;box-sizing:border-box;
    padding:0;border:0;border-radius:${plus.borderTopLeftRadius};
    width:${plus.width};min-width:0;min-height:0;height:${plus.height};cursor:pointer;
    background:${plus.backgroundColor};color:${plus.color}`;
  settings.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" style="width:20px;height:20px"><path d="${mdiCogOutline}"/></svg>`;
  toolbar.append(toggle);
  // Separate Leaflet controls share the same top margin, including in touch mode.
  const gear = document.createElement('div');
  gear.className = 'leaflet-control leaflet-bar';
  DomEvent.disableClickPropagation(gear);
  DomEvent.disableScrollPropagation(gear);
  gear.append(settings);
  zoom.before(gear);
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Atlas map settings');
  dialog.style.cssText =
    'pointer-events:auto;width:min(360px,88vw);max-height:80dvh;padding:0;border:0;border-radius:14px;color:var(--cp-text,#303530);background:var(--cp-surface,#fff);box-shadow:0 12px 48px #0004;font:15px/1.4 system-ui;text-align:left;overflow:auto;overscroll-behavior:contain';
  dialog.innerHTML = `<div style="padding:18px 20px 10px"><strong style="font-size:19px">Atlas · Custom</strong>
    <div style="margin-top:6px;font-size:13px">Streets, paths, landmarks, stations and airports are always shown where available. Choose extra categories below.</div></div>
    <div class="atlas-options" style="padding:0 20px"></div>
    <div style="position:sticky;bottom:0;display:flex;justify-content:space-between;padding:10px 14px;background:inherit;border-top:1px solid #8884">
    <button type="button">Clear extras</button><button type="button" style="background:var(--cp-accent,#285937);color:var(--cp-accent-fg,white);padding:0 16px;border-radius:8px">Done</button></div>`;
  const boxes = Object.keys(categories).map((name) => {
    const row = document.createElement('label');
    row.style.cssText =
      'display:flex;flex-direction:row;font:inherit;color:inherit;align-items:center;min-height:44px;gap:12px;border-top:1px solid #8883;cursor:pointer';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.value = name;
    box.style.cssText =
      'width:19px;height:19px;min-height:0;padding:0;margin:0;accent-color:var(--cp-accent,#285937)';
    row.append(box, name);
    dialog.querySelector('.atlas-options').append(row);
    return box;
  });
  toolbar.getRootNode().appendChild(dialog);
  for (const event of ['keydown', 'click', 'pointerdown', 'touchstart', 'change'])
    dialog.addEventListener(event, (e) => e.stopPropagation());
  let state;
  function apply(next) {
    state = next;
    const { full, selected } = state;
    labels.forEach((label, index) => {
      const active = full === (index === 1);
      label.style.fontWeight = active ? '600' : '400';
      label.style.opacity = active ? '1' : '0.6';
    });
    toggle.setAttribute(
      'aria-label',
      (full ? 'Full' : 'Custom') + ' detail. Atlas · Switch to ' + (full ? 'Custom' : 'Full'),
    );
    boxes.forEach((box) => (box.checked = selected.includes(box.value)));
    configure(
      places,
      state,
      (id, filter) => gl.setFilter(id, filter),
      (id, value) => {
        if (gl.getLayer(id)) gl.setLayoutProperty(id, 'visibility', value);
      },
    );
  }
  function save(next) {
    const value = JSON.stringify(next);
    try {
      localStorage.setItem(storageKey, value);
    } catch {}
    window.dispatchEvent(new CustomEvent(storageKey, { detail: value }));
  }
  toggle.onclick = () => save({ ...state, full: !state.full });
  settings.onclick = () => {
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  const [clear, done] = dialog.querySelectorAll('button');
  clear.onclick = () => boxes.forEach((box) => (box.checked = false));
  done.onclick = () => {
    save({ full: false, selected: boxes.filter((box) => box.checked).map((box) => box.value) });
    dialog.close();
  };
  const changed = (e) => apply(preferences(e.detail));
  const stored = (e) => {
    if (e.key === storageKey) apply(preferences(e.newValue));
  };
  window.addEventListener(storageKey, changed);
  window.addEventListener('storage', stored);
  apply(readSettings());
  return () => {
    window.removeEventListener(storageKey, changed);
    window.removeEventListener('storage', stored);
    toggle.remove();
    DomEvent.off(gear);
    gear.remove();
    dialog.remove();
  };
}
