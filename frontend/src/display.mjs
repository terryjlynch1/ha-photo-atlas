import { photoCountry } from './model.mjs';
import { localeFor, photoDate, timeOptions } from './common.mjs';
export const defaults = {
  frame_caption: true,
  frame_date: true,
  grid_caption: true,
  caption_fallback: 'Blank',
  detail_fields: ['Description', 'Date', 'Time', 'Camera settings', 'Map shortcut'],
  map_colour: 'Classic',
  map_preset: 'Standard',
  map_categories: [
    'Town names',
    'Street names',
    'Water names',
    'Landmarks',
    'Stations',
    'Airports',
    'Road shields',
  ],
};
export const options = {
  caption_fallback: ['Blank', 'Country', 'Folder', 'Filename'],
  detail_fields: [
    'Description',
    'Date',
    'Time',
    'Camera settings',
    'Map shortcut',
    'Filename',
    'Camera make',
    'Camera model',
    'Lens',
    'Focal length',
  ],
  map_colour: ['Classic', 'Light', 'Dark', 'Muted', 'Automatic'],
  map_preset: ['Minimal', 'Standard', 'Full', 'Custom'],
  map_categories: [
    'Town names',
    'Street names',
    'Water names',
    'Landmarks',
    'Stations',
    'Airports',
    'Road shields',
    'Hotels & accommodation',
    'Restaurants',
    'Caf\u00e9s',
    'Pubs & bars',
    'Shops',
    'Shopping centres',
    'Supermarkets',
    'Places of worship',
    'Historic sites',
    'Hospitals & clinics',
    'Schools & universities',
    'Theatres & cinemas',
    'Sport & stadiums',
    'Zoos & aquariums',
    'Theme parks',
    'Public toilets',
    'Parking',
    'Petrol stations',
    'Metro, trams & buses',
    'Ferries & terminals',
    'Cable cars & ski lifts',
    'House numbers',
    'One-way arrows',
  ],
};
const key = (hass) => 'photo-atlas:display:' + hass.user.id;
export function displaySettings(settings, hass, storage) {
  const merged = { ...defaults, ...settings };
  try {
    const prefs = JSON.parse((storage || localStorage).getItem(key(hass)));
    for (const name of [...Object.keys(defaults), 'show_clock']) {
      const value = prefs?.[name];
      if (Array.isArray(defaults[name])) {
        if (Array.isArray(value)) merged[name] = value.filter((v) => options[name].includes(v));
      } else if (options[name] ? options[name].includes(value) : typeof value === 'boolean')
        merged[name] = value;
    }
  } catch {}
  return merged;
}
export function caption(photo, settings) {
  if (photo.description?.trim()) return photo.description;
  switch (settings.caption_fallback) {
    case 'Country':
      return photoCountry(photo) || '';
    case 'Folder':
      return photo.folder || '';
    case 'Filename':
      return photo.filename || '';
    default:
      return '';
  }
}
export function detailDate(photo, hass, fields) {
  if (!photo.taken) return '';
  if (fields.includes('Date')) return photoDate(photo.taken, hass, fields.includes('Time'));
  return fields.includes('Time')
    ? new Date(photo.taken + 'Z').toLocaleTimeString(localeFor(hass), {
        ...timeOptions(hass),
        timeZone: 'UTC',
      })
    : '';
}
export function displayDialog(host, mapsOnly = false) {
  const settings = host._settings;
  if (!settings) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'preferences';
  dialog.setAttribute('aria-label', 'Display preferences');
  dialog.innerHTML = `<header><strong>Display preferences</strong><button aria-label="Close preferences">✕</button></header><p>Only for your account on this browser.</p><div class="fields"></div><p role="status"></p><div class="actions"><button class="reset">Use household defaults</button><button class="save">Save</button></div>`;
  const fields = dialog.querySelector('.fields');
  const changes = {};
  function check(parent, title, checked, onchange) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = checked;
    input.onchange = () => onchange(input.checked);
    label.append(input, title);
    parent.append(label);
  }
  function pick(name, title) {
    const label = document.createElement('label');
    const select = document.createElement('select');
    select.name = name;
    for (const item of options[name]) select.add(new Option(item, item));
    select.value = settings[name];
    select.onchange = () => {
      changes[name] = select.value;
    };
    label.append(title, select);
    fields.append(label);
    return select;
  }
  function multiple(name, title) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = title;
    details.append(summary);
    const selected = new Set(settings[name]);
    for (const item of options[name])
      check(details, item, selected.has(item), (yes) => {
        if (yes) selected.add(item);
        else selected.delete(item);
        changes[name] = [...selected];
      });
    fields.append(details);
    return details;
  }
  if (!mapsOnly) {
    for (const [name, label] of [
      ['frame_caption', 'Frame description'],
      ['frame_date', 'Frame capture date'],
      ['show_clock', 'Clock'],
      ['grid_caption', 'Gallery captions'],
    ])
      check(fields, label, settings[name], (value) => (changes[name] = value));
    pick('caption_fallback', 'Missing description');
    multiple('detail_fields', 'Photo details');
  }
  if (settings.maps) {
    pick('map_colour', 'Map colours');
    const preset = pick('map_preset', 'Map markings');
    const custom = multiple('map_categories', 'Custom labels and places');
    const sync = () => (custom.hidden = preset.value !== 'Custom');
    preset.addEventListener('change', sync);
    sync();
  }
  function apply(reset) {
    try {
      const id = key(host.hass);
      const prior = JSON.parse(localStorage.getItem(id) || '{}') || {};
      if (reset) {
        if (mapsOnly) {
          for (const k of ['map_preset', 'map_colour', 'map_categories']) delete prior[k];
          localStorage.setItem(id, JSON.stringify(prior));
        } else localStorage.removeItem(id);
      } else localStorage.setItem(id, JSON.stringify({ ...prior, ...changes }));
      dialog.close();
      window.dispatchEvent(new Event('photo-atlas-display'));
    } catch {
      dialog.querySelector('[role=status]').textContent = 'Cannot save browser preferences.';
    }
  }
  dialog.querySelector('.save').onclick = () => apply(false);
  dialog.querySelector('.reset').onclick = () => apply(true);
  dialog.querySelector('header button').onclick = () => dialog.close();
  for (const type of ['input', 'keydown', 'click'])
    dialog.addEventListener(type, (event) => event.stopPropagation());
  dialog.onclose = () => dialog.remove();
  host.shadowRoot.append(dialog);
  dialog.showModal();
}
