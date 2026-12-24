import { test } from 'node:test';
import assert from 'node:assert/strict';
const model = import('../frontend/src/model.mjs');
const photos = [
  {
    id: 'one',
    filename: '001.jpg',
    description: 'Caf\u00e9 sunset at the beach',
    taken: '2023-07-04T18:30:00',
    latitude: 0,
    longitude: 179,
  },
  {
    id: 'two',
    filename: '002.jpg',
    description: 'A beach at sunset',
    taken: '2024-08-04T18:30:00',
    latitude: 10,
    longitude: -179,
  },
  {
    id: 'three',
    filename: '003.jpg',
    description: 'Mountains',
    taken: null,
    latitude: null,
    longitude: null,
  },
];

test('description search handles accents, all terms and quoted phrases', async () => {
  const { filterPhotos } = await model;
  assert.deepEqual(
    filterPhotos(photos, { query: 'CAFE sunset' }).map((photo) => photo.id),
    ['one'],
  );
  assert.deepEqual(
    filterPhotos(photos, { query: '"at the beach"' }).map((photo) => photo.id),
    ['one'],
  );
  assert.equal(filterPhotos(photos, { query: '001.jpg' }).length, 0);
});

test('date taken sort and range never invent missing dates', async () => {
  const { filterPhotos } = await model;
  assert.deepEqual(
    filterPhotos(photos).map((photo) => photo.id),
    ['two', 'one', 'three'],
  );
  assert.deepEqual(
    filterPhotos(photos, { sort: 'oldest' }).map((photo) => photo.id),
    ['one', 'two', 'three'],
  );
  assert.deepEqual(
    filterPhotos(photos, { from: '2023-01-01', to: '2023-12-31' }).map((photo) => photo.id),
    ['one'],
  );
  assert.deepEqual(
    filterPhotos(photos, { undated: true }).map((photo) => photo.id),
    ['three'],
  );
});

test('itinerary orders dated GPS photos without mutating results or inventing missing data', async () => {
  const { buildItinerary, itineraryFrame } = await model;
  const input = [
    { ...photos[0], id: 'later', taken: '2026-01-02T08:00:00' },
    { ...photos[0], id: 'tie-b', taken: '2026-01-01T08:00:00' },
    { ...photos[0], id: 'tie-a', taken: '2026-01-01T08:00:00' },
    { ...photos[0], id: 'missing-date', taken: null },
    { ...photos[0], id: 'invalid-date', taken: '2026-02-30T08:00:00' },
    { ...photos[0], id: 'missing-gps', latitude: null },
    { ...photos[0], id: 'invalid-gps', longitude: 181 },
    { ...photos[0], id: 'middle', taken: '2026-01-01T08:30:00', latitude: 0, longitude: 0 },
  ];
  const before = structuredClone(input);
  const timeline = buildItinerary(input);
  assert.deepEqual(
    timeline.entries.map((entry) => entry.photo.id),
    ['tie-a', 'tie-b', 'middle', 'later'],
  );
  assert.deepEqual(
    timeline.entries.map((entry) => entry.offset),
    [0, 0, 1800000, 5400000],
    'Idle intervals longer than an hour are compressed',
  );
  assert.equal(timeline.duration, 5400000);
  assert.deepEqual(itineraryFrame(timeline, 0), {
    count: 2,
    fraction: 0,
    timestamp: Date.parse('2026-01-01T08:00:00Z'),
  });
  assert.deepEqual(itineraryFrame(timeline, 1 / 6), {
    count: 2,
    fraction: 0.5,
    timestamp: Date.parse('2026-01-01T08:15:00Z'),
  });
  assert.equal(itineraryFrame(timeline, 1).count, 4);
  assert.deepEqual(itineraryFrame(timeline, -1), itineraryFrame(timeline, 0));
  assert.deepEqual(itineraryFrame(timeline, 2), itineraryFrame(timeline, 1));
  assert.deepEqual(input, before);
});

test('empty and simultaneous itineraries have no artificial time span', async () => {
  const { buildItinerary, itineraryFrame } = await model;
  assert.deepEqual(itineraryFrame(buildItinerary([]), 0), { count: 0, fraction: 0, timestamp: null });
  const timeline = buildItinerary([
    { ...photos[0], id: 'first' },
    { ...photos[0], id: 'second' },
  ]);
  assert.equal(timeline.duration, 0);
  assert.equal(itineraryFrame(timeline, 0).count, 2);
  assert.ok(Number.isFinite(itineraryFrame(timeline, 0).timestamp));
});

test('itinerary connections are direct nearby and great-circle arcs at distance, without world-spanning date-line jumps', async () => {
  const { itineraryLeg } = await model;
  const point = (latitude, longitude) => ({ latitude, longitude });
  assert.deepEqual(itineraryLeg(point(0, 0), point(0, 0)), []);
  assert.deepEqual(
    itineraryLeg(point(0, 0), point(0, 0.0001)),
    [
      [0, 0],
      [0, 0.0001],
    ],
    'Nearby photo positions stay connected instead of leaving gaps',
  );
  const closePhotos = [
    point(51.5, -0.1),
    point(51.5001, -0.10005),
    point(51.502, -0.103),
    point(51.50201, -0.10302),
    point(51.51, -0.12),
  ];
  const closeLegs = closePhotos.slice(1).map((photo, index) => itineraryLeg(closePhotos[index], photo));
  for (const [index, leg] of closeLegs.entries()) {
    assert.deepEqual(leg[0], [closePhotos[index].latitude, closePhotos[index].longitude]);
    assert.deepEqual(leg.at(-1), [closePhotos[index + 1].latitude, closePhotos[index + 1].longitude]);
    if (index)
      assert.deepEqual(
        closeLegs[index - 1].at(-1),
        leg[0],
        'Adjacent lines meet at exactly the same camera coordinate',
      );
  }
  assert.equal(itineraryLeg(point(51.5, 0), point(51.6, 0.1)).length, 2);
  const ocean = itineraryLeg(point(51.5, -0.1), point(40.7, -74));
  assert.ok(ocean.length > 20);
  assert.ok(
    ocean[Math.floor(ocean.length / 2)][0] > Math.max(51.5, 40.7),
    'Long-distance path follows the globe, not a bowed road guess',
  );
  assert.deepEqual(ocean[0], [51.5, -0.1]);
  assert.deepEqual(ocean.at(-1), [40.7, -74]);
  for (const [first, second] of [
    [point(10, 179), point(10, -179)],
    [point(75, -80), point(75, 80)],
    [point(0, 0), point(0, 180)],
  ]) {
    const leg = itineraryLeg(first, second);
    assert.ok(leg.flat().every(Number.isFinite));
    assert.ok(leg.every((coordinate, index) => !index || Math.abs(coordinate[1] - leg[index - 1][1]) <= 180));
  }
  const crossing = itineraryLeg(point(10, 179), point(10, -179));
  assert.ok(Math.abs(crossing.at(-1)[1] - 181) < 1e-8);
});

test('location suggestions use the complete catalogue, narrow by prefix and normalize accents', async () => {
  const { buildLocationIndex, locationSuggestions, filterPhotos } = await model;
  const input = [
    {
      ...photos[0],
      id: 'london',
      description: 'Greenwich, London, United Kingdom',
      country: 'United Kingdom',
    },
    { ...photos[0], id: 'liverpool', description: 'Liverpool, United Kingdom', country: 'United Kingdom' },
    { ...photos[0], id: 'duplicate', description: 'London, United Kingdom', country: 'United Kingdom' },
    { ...photos[0], id: 'malmo', description: 'Malm\u00f6, Sweden', country: 'Sweden' },
    { ...photos[0], id: 'country-only', description: 'A lovely sunset', country: 'Japan' },
    {
      ...photos[0],
      id: 'route',
      description: 'London to Oslo (en route), United Kingdom',
      country: 'United Kingdom',
    },
  ];
  const before = structuredClone(input);
  const index = buildLocationIndex(input, (photo) => photo.country);
  assert.deepEqual(locationSuggestions(index, ' L '), ['Liverpool', 'London']);
  assert.deepEqual(locationSuggestions(index, 'LO'), ['London']);
  assert.deepEqual(locationSuggestions(index, 'malmo'), ['Malm\u00f6']);
  assert.deepEqual(locationSuggestions(index, 'Ja'), ['Japan']);
  assert.deepEqual(locationSuggestions(index, ''), []);
  assert.deepEqual(locationSuggestions(index, 'nothing matches'), []);
  assert.ok(
    !index.locations.some((label) => /en route|lovely sunset/.test(label)),
    'Prose and route captions are not offered as city names',
  );
  assert.deepEqual(
    filterPhotos(input, { query: 'London', countries: index.countries }).map((photo) => photo.id),
    ['route', 'london', 'duplicate'],
    'Selecting a suggestion keeps existing description-search matches',
  );
  assert.deepEqual(
    filterPhotos(input, { query: 'Japan', countries: index.countries }).map((photo) => photo.id),
    ['country-only'],
    'An inferred-country suggestion actually finds its photos',
  );
  assert.deepEqual(
    filterPhotos(input, { query: 'Japan', countries: index.countries, tripIds: new Set(['london']) }),
    [],
    'Other active filters still apply',
  );
  assert.deepEqual(input, before);
});

test('bracketed travel captions can be excluded from maps without hiding result photos', async () => {
  const { isTravelPhoto, filterPhotos } = await model;
  const captions = [
    'London to York (en route)',
    'North Sea (toward Norway)',
    'London (TOWARDS Paris)',
    'London (after York)',
    'London (AFTER the station)',
    'London (station)',
    'London en route to York',
    'London after sunset',
    'London (afternoon)',
    null,
  ];
  const input = captions.map((description, index) => ({ ...photos[0], id: String(index), description }));
  assert.deepEqual(input.map(isTravelPhoto), [
    true,
    true,
    true,
    true,
    true,
    false,
    false,
    false,
    false,
    false,
  ]);
  assert.equal(filterPhotos(input).length, input.length, 'Travel classification does not exclude any result');
  assert.ok(
    filterPhotos(input, { query: 'London' }).some((photo) => photo.id === '0'),
    'Route photos remain searchable',
  );
});

test('location filters retain zero and handle the antimeridian', async () => {
  const { filterPhotos } = await model;
  assert.deepEqual(
    filterPhotos(photos, { bounds: [170, -10, -170, 20] }).map((photo) => photo.id),
    ['two', 'one'],
  );
  assert.deepEqual(
    filterPhotos(photos, { location: 'missing' }).map((photo) => photo.id),
    ['three'],
  );
  assert.deepEqual(
    filterPhotos(photos, { selected: new Set(['one']) }).map((photo) => photo.id),
    ['one'],
  );
});

test('trips split at a minimum five-day gap without changing photos', async () => {
  const { buildTrips } = await model;
  const input = [
    { id: 'first', taken: '2026-01-01T08:00:00' },
    { id: 'second', taken: '2026-01-02T09:00:00' },
    { id: 'third', taken: '2026-01-06T09:00:00' },
    { id: 'new', taken: '2026-01-11T09:00:00' },
    { id: 'missing', taken: null },
    { id: 'invalid', taken: '2026-02-30T12:00:00' },
  ];
  const before = structuredClone(input);
  const trips = buildTrips([...input].reverse());
  assert.deepEqual(
    trips.map((trip) => trip.id),
    ['new', 'first', 'undated'],
  );
  assert.deepEqual([...trips[1].ids], ['first', 'second', 'third']);
  assert.deepEqual(
    trips[1].days.map((day) => ({ date: day.date, number: day.number })),
    [
      { date: '2026-01-01', number: 1 },
      { date: '2026-01-02', number: 2 },
      { date: '2026-01-06', number: 6 },
    ],
  );
  assert.deepEqual([...trips[2].ids].sort(), ['invalid', 'missing']);
  assert.deepEqual(input, before);
  assert.deepEqual(buildTrips([]), []);
  assert.equal(
    buildTrips([input[0], { id: 'near', taken: '2026-01-06T07:59:59' }]).length,
    1,
    'A gap one second under five days stays together',
  );
  assert.equal(
    buildTrips([input[0], { id: 'exact', taken: '2026-01-06T08:00:00' }]).length,
    2,
    'Exactly five days starts a new trip',
  );
});

test('trip and day filters combine with search, map bounds and chronological viewer order', async () => {
  const { buildTrips, filterPhotos } = await model;
  const input = [
    {
      id: 'late',
      filename: '1.jpg',
      description: 'Beach',
      taken: '2026-01-01T20:00:00',
      latitude: 10,
      longitude: 106,
    },
    {
      id: 'early',
      filename: '2.jpg',
      description: 'Beach',
      taken: '2026-01-01T08:00:00',
      latitude: 10,
      longitude: 106,
    },
    {
      id: 'next',
      filename: '3.jpg',
      description: 'Beach',
      taken: '2026-01-02T08:00:00',
      latitude: 10,
      longitude: 106,
    },
    {
      id: 'other',
      filename: '4.jpg',
      description: 'Beach',
      taken: '2026-02-01T08:00:00',
      latitude: 10,
      longitude: 106,
    },
  ];
  const trip = buildTrips(input)[1];
  assert.deepEqual(
    filterPhotos(input, { tripIds: trip.ids, day: '2026-01-01', sort: 'newest' }).map((photo) => photo.id),
    ['early', 'late'],
  );
  assert.deepEqual(
    filterPhotos(input, {
      tripIds: trip.ids,
      day: '2026-01-01',
      sort: 'filename',
      query: 'beach',
      bounds: [100, 0, 110, 20],
    }).map((photo) => photo.id),
    ['early', 'late'],
  );
  assert.deepEqual(
    filterPhotos(input, { tripIds: trip.ids, sort: 'newest' }).map((photo) => photo.id),
    ['next', 'late', 'early'],
  );
  assert.deepEqual(
    filterPhotos(input, { tripIds: new Set() }).map((photo) => photo.id),
    [],
  );
});

test('catalogue decodes Pillow Latin-1 captions for display and search without changing source records', async () => {
  const { loadCatalogue, filterPhotos } = await model;
  const expected = [
    'H\u00e0 N\u1ed9i, Vietnam',
    'Malm\u00f6, Sweden',
    '\u6771\u4eac, Japan',
    'Caf\u00e9',
    '\u00a9 2026',
    'Paris',
    'H\u00e0 N\u1ed9i, Vietnam',
  ];
  const input = expected.map((description, index) => ({
    ...photos[0],
    id: String(index),
    description: index === 0 ? Buffer.from(description, 'utf8').toString('latin1') : description,
  }));
  const before = structuredClone(input);
  const result = await loadCatalogue({
    callWS: async () => ({ revision: 1, total: input.length, items: input }),
  });
  assert.deepEqual(
    result.items.map((photo) => photo.description),
    expected,
  );
  assert.deepEqual(
    filterPhotos(result.items, { query: 'ha noi' }).map((photo) => photo.id),
    ['6', '0'],
  );
  assert.deepEqual(
    filterPhotos(result.items, { query: '"H\u00e0 N\u1ed9i"' }).map((photo) => photo.id),
    ['6', '0'],
  );
  assert.deepEqual(input, before);
});

test('catalogue restarts pagination when its revision changes', async () => {
  const { loadCatalogue } = await model;
  let calls = 0;
  const result = await loadCatalogue({
    callWS: async (message) => {
      calls++;
      if (calls === 2) throw { code: 'catalogue_changed' };
      if (calls === 1) return { revision: 1, total: 2, items: [photos[0]] };
      assert.equal(message.offset, 0);
      return { revision: 2, total: 1, items: [photos[1]] };
    },
  });
  assert.deepEqual(result.items, [photos[1]]);
  assert.equal(calls, 3);
});

test('catalogue cancellation and empty-page protection', async () => {
  const { loadCatalogue } = await model;
  await assert.rejects(
    loadCatalogue({ callWS: async () => assert.fail() }, () => false),
    /cancelled/,
  );
  await assert.rejects(
    loadCatalogue({ callWS: async () => ({ revision: 1, total: 3, items: [] }) }),
    /Invalid catalogue/,
  );
});

test('link by ID including portrait and undated photographs', async () => {
  const { loadCatalogue, linkedPhotoContext, buildTrips } = await model;
  const source = photos.map((item) => ({ ...item, filename: 'Portrait.jpg' }));
  const { items } = await loadCatalogue({ callWS: async () => ({ revision: 1, total: 3, items: source }) });
  const trips = buildTrips(items);
  assert.equal(items.length, 3);
  assert.equal(linkedPhotoContext(items, trips, 'two').day, '2024-08-04');
  assert.equal(linkedPhotoContext(items, trips, 'three').trip, 'undated');
  assert.equal(linkedPhotoContext(items, trips, 'unknown'), null);
});

test('configurable trip gap, local country lookup and no personal stopover rules', async () => {
  const { photoCountry, buildTrips } = await model;
  assert.equal(photoCountry({ latitude: 51.5, longitude: -0.1 }), 'United Kingdom');
  const input = [
    { id: 'a', taken: '2025-03-03T10:00:00' },
    { id: 'b', taken: '2025-03-05T10:00:00' },
  ];
  assert.equal(buildTrips(input, (p) => p.id, 2).length, 2);
  assert.deepEqual(buildTrips(input, (p) => p.id, 3)[0].countries, ['a', 'b']);
});

for (const count of [5000, 25000])
  test('large catalogue ' + count, async () => {
    const { loadCatalogue, buildTrips, filterPhotos } = await model;
    const records = Array.from({ length: count }, (_, n) => ({
      id: String(n),
      filename: n + '.jpg',
      taken: new Date(Date.UTC(2020, 1, 1, 0, 60 * n)).toISOString().slice(0, 19),
    }));
    const { items } = await loadCatalogue({
      callWS: async ({ offset, limit }) => ({
        total: count,
        revision: 1,
        items: records.slice(offset, offset + limit),
      }),
    });
    assert.equal(buildTrips(items)[0].ids.size, count);
    assert.equal(filterPhotos(items).length, count);
  });
