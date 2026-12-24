import { iso1A2Code } from '@rapideditor/country-coder';
import { geoInterpolate } from 'd3-geo';

export function normalize(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase();
}

export function searchTerms(query) {
  return [...normalize(query).matchAll(/"([^"]+)"|([^\s"]+)/g)].map((match) => match[1] || match[2]);
}

export function hasLocation(photo) {
  return (
    Number.isFinite(photo.latitude) &&
    Number.isFinite(photo.longitude) &&
    Math.abs(photo.latitude) <= 90 &&
    Math.abs(photo.longitude) <= 180
  );
}

export function isTravelPhoto(photo) {
  return /\([^)]*\b(?:en\s+route\b|towards?\b|after\b)[^)]*\)/i.test(photo.description || '');
}

export function withinBounds(photo, bounds) {
  if (!hasLocation(photo)) return false;
  const [west, south, east, north] = bounds;
  return (
    photo.latitude >= south &&
    photo.latitude <= north &&
    (west <= east
      ? photo.longitude >= west && photo.longitude <= east
      : photo.longitude >= west || photo.longitude <= east)
  );
}

function captureTimestamp(taken) {
  if (typeof taken !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(taken)) return null;
  const value = Date.parse(`${taken}Z`);
  return Number.isFinite(value) && new Date(value).toISOString().slice(0, 19) === taken ? value : null;
}

export function buildItinerary(photos) {
  const entries = photos
    .map((photo) => ({ photo, timestamp: captureTimestamp(photo.taken) }))
    .filter((entry) => entry.timestamp !== null && hasLocation(entry.photo))
    .sort(
      (first, second) => first.timestamp - second.timestamp || first.photo.id.localeCompare(second.photo.id),
    );
  let duration = 0;
  for (const [index, entry] of entries.entries()) {
    if (index) duration += Math.min(3600000, entry.timestamp - entries[index - 1].timestamp);
    entry.offset = duration;
  }
  return { entries, duration };
}

export function itineraryFrame(itinerary, progress) {
  const { entries, duration } = itinerary;
  const offset = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 1)) * duration;
  let count = 0;
  while (count < entries.length && entries[count].offset <= offset) count++;
  const current = entries[count - 1],
    next = entries[count];
  const fraction = next ? (offset - current.offset) / (next.offset - current.offset) : 0;
  return {
    count,
    fraction,
    timestamp: current
      ? current.timestamp + (next ? (next.timestamp - current.timestamp) * fraction : 0)
      : null,
  };
}

export function itineraryLeg(first, second) {
  const interpolate = geoInterpolate([first.longitude, first.latitude], [second.longitude, second.latitude]);
  const distance = interpolate.distance * 6371000;
  if (!distance) return [];
  const segments = distance < 250000 ? 1 : Math.ceil((interpolate.distance * 180) / Math.PI);
  const coordinates = [];
  let previous = first.longitude;
  for (let index = 0; index <= segments; index++) {
    const [longitude, latitude] =
      index === 0
        ? [first.longitude, first.latitude]
        : index === segments
          ? [second.longitude, second.latitude]
          : interpolate(index / segments);
    const unwrapped = longitude + 360 * Math.round((previous - longitude) / 360);
    coordinates.push([latitude, unwrapped]);
    previous = unwrapped;
  }
  return coordinates;
}

const countryNames = new Intl.DisplayNames('en', { type: 'region' });

export function photoCountry(photo) {
  if (!hasLocation(photo)) return null;
  const code = iso1A2Code([photo.longitude, photo.latitude]);
  return code ? countryNames.of(code) : null;
}

function decodeDescription(value) {
  let description = String(value ?? '');
  if (
    /[\u0080-\u00ff]/.test(description) &&
    [...description].every((character) => character.codePointAt(0) <= 255)
  ) {
    try {
      description = new TextDecoder('utf-8', { fatal: true }).decode(
        Uint8Array.from(description, (character) => character.charCodeAt(0)),
      );
    } catch {}
  }
  return description;
}

function photoLocality(photo) {
  const description = decodeDescription(photo.description).trim();
  if (/\ben\s+route\b/i.test(description)) return { route: true, parts: [] };
  const components = description.split(',').map((part) => part.trim());
  const region = /^(.+?)\s+\(towards?\s+[^)]+\)$/i.exec(components[0]);
  const parts = region ? [region[1], ...components.slice(1)] : components.length > 1 ? components : [];
  return { route: false, parts: parts.map((part) => part.trim()).filter(Boolean) };
}

export function buildLocationIndex(photos, countryForPhoto = photoCountry) {
  const locations = new Map(),
    countries = new Map();
  for (const photo of photos) {
    const country = countryForPhoto(photo);
    if (country) countries.set(photo.id, country);
    const places = isTravelPhoto(photo) ? [] : photoLocality(photo).parts;
    for (const label of [...places, country].filter(Boolean)) {
      const key = normalize(label);
      if (!locations.has(key)) locations.set(key, label);
    }
  }
  return {
    locations: [...locations.values()].sort((first, second) =>
      first.localeCompare(second, 'en', { sensitivity: 'base' }),
    ),
    countries,
  };
}

export function locationSuggestions(index, query) {
  const prefix = normalize(query).trim();
  return prefix ? index.locations.filter((label) => normalize(label).startsWith(prefix)) : [];
}

export function buildTrips(photos, countryForPhoto = photoCountry, gapDays = 5, locale = 'en-GB') {
  const dated = [],
    undated = [];
  for (const photo of photos) {
    const timestamp = captureTimestamp(photo.taken);
    if (timestamp === null) undated.push(photo);
    else dated.push({ photo, timestamp });
  }
  dated.sort(
    (first, second) => first.timestamp - second.timestamp || first.photo.id.localeCompare(second.photo.id),
  );
  const groups = [];
  let previous;
  for (const entry of dated) {
    if (!previous || entry.timestamp - previous.timestamp >= gapDays * 24 * 60 * 60 * 1000) groups.push([]);
    groups.at(-1).push(entry.photo);
    previous = entry;
  }
  const details = new Map(
    dated.map(({ photo }) => [photo.id, { ...photoLocality(photo), country: countryForPhoto(photo) }]),
  );
  const knownPlaces = new Set(
    [...details.values()].flatMap((detail) => detail.parts.slice(0, 1)).map(normalize),
  );
  const parentPlaces = new Map(
    [...details.values()]
      .filter((detail) => !detail.route && detail.parts.length)
      .map((detail) => [
        normalize(detail.parts[0]),
        [...detail.parts].reverse().find((part) => knownPlaces.has(normalize(part))) || detail.parts[0],
      ]),
  );
  const month = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });
  const dayLabel = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const trips = groups
    .map((items) => {
      const start = items[0].taken,
        end = items.at(-1).taken;
      const countries = [...new Set(items.map((p) => details.get(p.id).country).filter(Boolean))];
      const startMonth = month.format(new Date(`${start}Z`)),
        endMonth = month.format(new Date(`${end}Z`));
      const period =
        start.slice(0, 7) === end.slice(0, 7)
          ? `${start.slice(0, 4)} - ${startMonth}`
          : start.slice(0, 4) === end.slice(0, 4)
            ? `${start.slice(0, 4)} - ${startMonth}/${endMonth}`
            : `${start.slice(0, 4)} ${startMonth}/${end.slice(0, 4)} ${endMonth}`;
      const firstDay = Date.parse(`${start.slice(0, 10)}T00:00:00Z`);
      const byDay = new Map();
      for (const photo of items) {
        const date = photo.taken.slice(0, 10);
        if (!byDay.has(date)) byDay.set(date, []);
        byDay.get(date).push(details.get(photo.id));
      }
      const days = [...byDay.keys()].map((date) => {
        const timestamp = Date.parse(`${date}T00:00:00Z`);
        const number = Math.round((timestamp - firstDay) / 86400000) + 1;
        const dayDetails = byDay.get(date).filter((detail) => !detail.route);
        const places = dayDetails.flatMap((detail) =>
          [parentPlaces.get(normalize(detail.parts[0]))].filter(Boolean),
        );
        const locations = [
          ...new Map(
            (places.length ? places : dayDetails.map((detail) => detail.country).filter(Boolean)).map(
              (place) => [normalize(place), place],
            ),
          ).values(),
        ];
        const overview =
          locations.slice(0, 3).join(' + ') + (locations.length > 3 ? ` + ${locations.length - 3} more` : '');
        return {
          date,
          number,
          locations,
          label: `Day ${number} (${dayLabel.format(new Date(timestamp))})${overview ? ` - ${overview}` : ''}`,
        };
      });
      return {
        id: items[0].id,
        ids: new Set(items.map((photo) => photo.id)),
        start,
        end,
        countries,
        days,
        label: `${period} - ${countries.join(' + ') || 'Unknown location'}`,
      };
    })
    .reverse();
  if (undated.length)
    trips.push({
      id: 'undated',
      ids: new Set(undated.map((photo) => photo.id)),
      start: null,
      end: null,
      countries: [],
      days: [],
      label: 'Undated',
    });
  return trips;
}

export function linkedPhotoContext(photos, trips, id) {
  const photo = photos.find((item) => item.id === id);
  if (!photo) return null;
  const trip = trips.find((item) => item.ids.has(id));
  const day = trip?.days.find((item) => item.date === photo.taken?.slice(0, 10));
  return { photo, trip: trip?.id || '', day: day?.date || '' };
}

export function filterPhotos(photos, filters = {}) {
  const terms = searchTerms(filters.query);
  const items = photos.filter((photo) => {
    const text = normalize(`${photo.description || ''} ${filters.countries?.get(photo.id) || ''}`);
    if (!terms.every((term) => text.includes(term))) return false;
    if (filters.tripIds && !filters.tripIds.has(photo.id)) return false;
    if (filters.day && photo.taken?.slice(0, 10) !== filters.day) return false;
    if (filters.location === 'missing' && hasLocation(photo)) return false;
    if (filters.location === 'present' && !hasLocation(photo)) return false;
    if (filters.from && (!photo.taken || photo.taken.slice(0, 10) < filters.from)) return false;
    if (filters.to && (!photo.taken || photo.taken.slice(0, 10) > filters.to)) return false;
    if (filters.undated && photo.taken) return false;
    if (filters.bounds && !withinBounds(photo, filters.bounds)) return false;
    if (filters.selected && !filters.selected.has(photo.id)) return false;
    return true;
  });
  return items.sort((first, second) => {
    if (!filters.day && filters.sort === 'filename')
      return (
        first.filename.localeCompare(second.filename, undefined, { numeric: true }) ||
        first.id.localeCompare(second.id)
      );
    if (!first.taken || !second.taken)
      return Number(!first.taken) - Number(!second.taken) || first.id.localeCompare(second.id);
    const order = first.taken.localeCompare(second.taken) || first.id.localeCompare(second.id);
    return filters.day || filters.sort === 'oldest' ? order : -order;
  });
}

export async function loadCatalogue(hass, active = () => true) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const items = [];
    let first;
    try {
      do {
        if (!active()) throw new Error('cancelled');
        const message = { type: 'photo_atlas/catalogue', offset: items.length, limit: 500 };
        if (first) message.revision = first.revision;
        const result = await hass.callWS(message);
        if (!active()) throw new Error('cancelled');
        first ??= result;
        if (result.revision !== first.revision)
          throw Object.assign(new Error('changed'), { code: 'catalogue_changed' });
        if (
          !Array.isArray(result.items) ||
          !Number.isInteger(result.total) ||
          result.total < 0 ||
          (!result.items.length && items.length < result.total)
        )
          throw new Error('Invalid catalogue page');
        items.push(
          ...result.items.map((photo) => ({ ...photo, description: decodeDescription(photo.description) })),
        );
      } while (items.length < first.total);
      return { ...first, items };
    } catch (error) {
      if (error.code !== 'catalogue_changed' || attempt === 2) throw error;
    }
  }
}
