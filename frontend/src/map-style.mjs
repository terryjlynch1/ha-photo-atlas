import { defaults, options } from './display.mjs';

const palettes = {
  Light: ['#fafbfc', '#bedff5', '#d9efdd', '#ffffff', '#e6e9ed', '#c4c9ce', '#30455c', '#ffffff', '#b0b8c3'],
  Dark: ['#1f2631', '#103e56', '#263f38', '#485463', '#323c48', '#788290', '#f3f5fa', '#1f2631', '#3b4653'],
  Muted: ['#efede7', '#b3cad0', '#cbd6bf', '#faf9f5', '#dad8d2', '#aaa69c', '#565953', '#f5f4ee', '#c6c3bc'],
};
export function scheme(settings, dark) {
  return settings.map_colour === 'Automatic' ? (dark ? 'Dark' : 'Light') : settings.map_colour;
}
export function categoriesFor(settings) {
  switch (settings.map_preset) {
    case 'Minimal':
      return ['Town names'];
    case 'Full':
      return options.map_categories;
    case 'Custom':
      return settings.map_categories;
    default:
      return defaults.map_categories;
  }
}
export function labelGroup(id) {
  if (id === 'rail_stations') return 'Stations';
  if (['airport', 'poi_transit'].includes(id)) return 'Airports';
  if (id.startsWith('label_')) return 'Town names';
  if (id.startsWith('highway-name-') || id.startsWith('road_label')) return 'Street names';
  if (id.startsWith('water_name_') || id === 'waterway_line_label') return 'Water names';
  if (id.startsWith('highway-shield-') || id === 'road_shield_us') return 'Road shields';
  if (id === 'house_numbers') return 'House numbers';
  if (id.startsWith('road_one_way_arrow')) return 'One-way arrows';
  if (id === 'ferry') return 'Ferries & terminals';
  if (id === 'aerialway') return 'Cable cars & ski lifts';
}
export function paints(layer, colour) {
  const palette = palettes[colour];
  const { id, type, paint = {} } = layer;
  const result = {};
  function set(key, n) {
    result[key] = palette ? palette[n] : (paint[key] ?? null);
  }
  if (type === 'background') set('background-color', 0);
  if (type === 'fill') {
    set('fill-color', id === 'water' ? 1 : /park|wood|grass|forest/.test(id) ? 2 : id === 'building' ? 4 : 0);
    if (paint['fill-outline-color']) set('fill-outline-color', 8);
  }
  if (type === 'line')
    set(
      'line-color',
      /water|ferry/.test(id) ? 1 : /rail|boundary|aero/.test(id) ? 5 : /casing/.test(id) ? 8 : 3,
    );
  if (type === 'symbol' && layer.layout?.['text-field']) {
    set('text-color', 6);
    set('text-halo-color', 7);
  }
  return result;
}
