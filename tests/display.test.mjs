import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { caption, displaySettings, defaults, options, detailDate } from '../frontend/src/display.mjs';
import { categoriesFor, paints, scheme, labelGroup } from '../frontend/src/map-style.mjs';
const hass = { user: { id: 'family' }, locale: { language: 'en', time_format: '24' } };
test('descriptions, blank defaults, fallback choices, missing dates and time-only details', () => {
  const p = { filename: 'blue.jpg', folder: 'Ocean', taken: '2021-06-15T15:30:00' };
  assert.equal(caption(p, defaults), '');
  assert.equal(caption(p, { caption_fallback: 'Country' }), '');
  assert.equal(caption(p, { caption_fallback: 'Filename' }), 'blue.jpg');
  assert.equal(caption(p, { caption_fallback: 'Folder' }), 'Ocean');
  assert.equal(
    caption({ ...p, description: 'View from above' }, { caption_fallback: 'Folder' }),
    'View from above',
  );
  assert.equal(detailDate({}, hass, defaults.detail_fields), '');
  assert.equal(detailDate(p, hass, ['Time']), '15:30');
  assert.equal(detailDate(p, hass, []), '');
  assert.match(detailDate(p, hass, ['Date']), /2021/);
});
test('browser settings are scoped and cannot turn on maps', () => {
  const store = new Map([
    [
      'photo-atlas:display:family',
      JSON.stringify({
        maps: true,
        map_colour: 'Dark',
        map_categories: ['Cafés', 'unknown'],
        frame_date: false,
      }),
    ],
  ]);
  const storage = { getItem: (key) => store.get(key) };
  const original = { maps: false, map_colour: 'Muted' };
  const current = displaySettings(original, hass, storage);
  assert.equal(current.maps, false);
  assert.equal(current.map_colour, 'Dark');
  assert.deepEqual(current.map_categories, ['Cafés']);
  assert.equal(displaySettings(original, { user: { id: 'guest' } }, storage).map_colour, 'Muted');
  assert.equal(displaySettings(original, hass, { getItem: () => null }).map_colour, 'Muted');
  store.clear();
  assert.equal(displaySettings(original, hass, storage).map_colour, 'Muted');
});
test('palette and markings vary independently, including automatic dark mode', () => {
  const water = { type: 'fill', id: 'water', paint: { 'fill-color': '#91ceef' } };
  for (const map_preset of options.map_preset) {
    const colours = new Set();
    for (const map_colour of options.map_colour) {
      const settings = { ...defaults, map_preset, map_colour, map_categories: ['Cafés'] };
      const selection = categoriesFor(settings);
      assert.equal(selection.includes('Cafés'), ['Full', 'Custom'].includes(map_preset));
      assert.equal(selection.includes('Street names'), ['Standard', 'Full'].includes(map_preset));
      colours.add(paints(water, scheme(settings, false))['fill-color']);
      if (map_colour === 'Automatic') {
        assert.equal(scheme(settings, true), 'Dark');
        assert.equal(scheme(settings, false), 'Light');
      }
    }
    assert.equal(colours.size, 4);
  }
  assert.equal(labelGroup('rail_stations'), 'Stations');
  assert.equal(labelGroup('label_city'), 'Town names');
  const style = readFileSync(new URL('../frontend/src/atlas.mjs', import.meta.url), 'utf8');
  for (const name of options.map_categories.slice(7)) assert.ok(style.includes(name));
});
