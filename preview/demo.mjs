// No credentials, photos, tiles or Home Assistant connection are needed.
import '/photo_atlas_static/card.js';
import '/photo_atlas_static/panel.js';

const options = new URLSearchParams(location.search);
const settings = {
  title: 'My Photos',
  maps: options.has('maps'),
  trip_days: 5,
  shuffle: false,
  show_clock: true,
  idle_seconds: options.has('fast') ? 1 : 15,
  slide_seconds: 120,
  gallery_seconds: options.has('fast') ? 2 : 120,
  landscape_cover: true,
};
const places = [
  ['Lake District', 54.5, -3.1],
  ['Snowdonia', 53.1, -4.1],
  ['Highlands', 57.4, -4.2],
  ['Lake Como', 45.98, 9.26],
  ['Dolomites', 46.51, 12.04],
  ['Tuscany', 43.47, 11.25],
];
const names = [
  'Early mist',
  'The last of the light',
  'Over the pass',
  'Morning reflections',
  'At the water’s edge',
  'Blue hour',
];
const items = Array.from({ length: options.has('empty') ? 0 : 36 }, (_, i) => {
  const [place, lat, lon] = places[Math.floor(i / 6)];
  return {
    id: (i + 1).toString(16).padStart(32, '0'),
    version: '0'.repeat(20),
    frame: i % 5 !== 0,
    folders: [place],
    folder: place,
    folder_labels: [place],
    filename: 'example-' + i + '.jpg',
    description: names[i % 6] + ', ' + place,
    taken:
      i === 0
        ? null
        : new Date(Date.UTC(2025, Math.floor(i / 18) * 6, 1 + (Math.floor(i / 6) % 3), 6 + 2 * (i % 6)))
            .toISOString()
            .slice(0, 19),
    latitude: i === 0 ? null : lat + (i % 6) * 0.03,
    longitude: i === 0 ? null : lon + (i % 6) * 0.025,
  };
});
const playback = {
  revision: 1,
  default: 'family',
  lists: [
    {
      name: 'Family',
      id: 'family',
      mode: 'photos',
      members: items.filter((p) => p.frame).map((p) => p.id + ':' + p.version),
    },
    { name: 'Highlands', id: 'highlands', mode: 'folders', members: ['Highlands'] },
    { name: 'Everything', id: 'all', mode: 'all', members: [] },
  ],
};
const hearts = new Map();
const colours = [
  ['#41889a', '#f7e4bd', '#317682', '#113b4a'],
  ['#a35260', '#ffd5a1', '#ad5364', '#341935'],
  ['#738baf', '#f7e5d8', '#758199', '#253543'],
  ['#648a84', '#ffedcd', '#517d73', '#163a39'],
  ['#70557d', '#ffd09c', '#9e606e', '#392039'],
  ['#19335b', '#b7c3de', '#435a82', '#10233a'],
];

function landscape(index, thumb) {
  const canvas = document.createElement('canvas'),
    g = canvas.getContext('2d');
  const vertical = index % 7 === 0;
  const w = (canvas.width = thumb ? 400 : vertical ? 900 : 1440),
    h = (canvas.height = vertical ? w * 1.45 : (w * 2) / 3);
  let seed = index + 77;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const [top, sky, hill, front] = colours[(index + Math.floor(index / 6) * 3) % 6];
  const fill = g.createLinearGradient(0, 0, 0, h);
  [
    [0, top],
    [0.52, sky],
    [0.66, sky],
    [1, hill],
  ].forEach(([n, c]) => fill.addColorStop(n, c));
  g.fillStyle = fill;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff6ce';
  g.beginPath();
  g.arc(w * (0.15 + random() * 0.7), h * (0.19 + random() * 0.16), 0.067 * w, 0, Math.PI * 2);
  g.fill();
  const water = h * (0.61 + random() * 0.12);
  for (let l = 0; l < 5; l++) {
    const phase = random() * 10;
    g.fillStyle = l === 4 ? front : hill;
    g.globalAlpha = 0.32 + l * 0.135;
    g.beginPath();
    g.moveTo(0, water);
    let jitter = 0;
    for (let x = 0; x <= w; x += 2) {
      jitter = jitter * 0.95 + (random() - 0.5) * h * 0.016;
      const y =
        h *
          (0.44 +
            l * 0.052 +
            0.085 * Math.sin((7 * x) / w + phase) +
            0.036 * Math.sin((19 * x) / w + phase * 3)) +
        jitter;
      g.lineTo(x, Math.min(y, water));
    }
    g.lineTo(w, water);
    g.closePath();
    g.fill();
  }
  g.save();
  g.beginPath();
  g.rect(0, water, w, h - water);
  g.clip();
  g.translate(0, water * 1.7);
  g.scale(1, -0.7);
  g.globalAlpha = 0.48;
  g.drawImage(canvas, 0, 0);
  g.restore();
  for (let i = 0; i < 950; i++) {
    g.fillStyle = i % 2 ? sky : front;
    g.globalAlpha = 0.2 * random();
    g.fillRect(random() * w, water + random() * (h - water), random() * 0.085 * w, 1 + random() * 1.5);
  }
  g.globalAlpha = 1;
  g.fillStyle = front;
  if (index % 2) {
    g.translate(w, 0);
    g.scale(-1, 1);
  }
  for (let i = 0; i < 60; i++) {
    const x = random() * 0.45 * w,
      y = h * (0.92 + (0.26 * x) / w),
      sz = h * random() * 0.56 * (1 - x / (0.45 * w));
    for (let j = 0; j < 6; j++) {
      const width = sz * (0.04 + j * 0.021);
      g.beginPath();
      g.moveTo(x, y - sz + j * 0.14 * sz);
      g.lineTo(x + width, y - sz * 0.66 + j * 0.14 * sz);
      g.lineTo(x - width, y - sz * 0.66 + j * 0.14 * sz);
      g.closePath();
      g.fill();
    }
    g.fillRect(x - 0.003 * w, y - 0.15 * sz, 0.006 * w, h);
  }
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
}

const hass = {
  config: { time_zone: 'UTC' },
  user: { id: 'demo', is_admin: true },
  locale: { language: 'en-GB' },
  themes: { darkMode: options.has('dark') },
  async callWS(message) {
    switch (message.type) {
      case 'photo_atlas/catalogue':
        return {
          revision: 1,
          total: items.length,
          items: items.slice(message.offset, message.offset + message.limit),
          settings,
          playback,
        };
      case 'photo_atlas/settings':
        return { ...settings, playback };
      case 'photo_atlas/collection': {
        const id = message.key || crypto.randomUUID();
        playback.lists = playback.lists.filter((c) => c.id !== id);
        if (message.action === 'delete') {
          if (playback.default === id) playback.default = null;
        } else {
          playback.lists.push({ ...message, id });
          if (message.make_default) playback.default = id;
        }
        playback.revision++;
        return playback;
      }
      case 'photo_atlas/rescan':
        return;
      case 'photo_atlas/hearts': {
        const count = (hearts.get(message.photo_id) || 0) + Number(message.add);
        hearts.set(message.photo_id, count);
        return { count };
      }
      default:
        throw Error('Unexpected command');
    }
  },
  async fetchWithAuth(path) {
    if (path.startsWith('/api/photo_atlas/map?')) {
      if (!settings.maps || options.has('offline')) return new Response(null, { status: 503 });
      // A blank local vector source exercises the real renderer without a tile provider.
      const style = {
        version: 8,
        sources: {
          openmaptiles: {
            type: 'vector',
            tiles: ['https://tiles.openfreemap.org/planet/demo/{z}/{x}/{y}.pbf'],
          },
        },
        glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
        layers: [{ id: 'background', type: 'background' }],
      };
      return path.includes('liberty') ? Response.json(style) : new Response(new Uint8Array());
    }
    const [, , , kind, id] = path.split('/');
    const n = items.findIndex((item) => item.id === id);
    if (n < 0) throw Error('Unknown photo');
    return new Response(await landscape(n, kind === 'thumbnail'));
  },
};
function render() {
  const mount = document.querySelector('#mount');
  if (location.pathname === '/dashboard') {
    mount.innerHTML =
      '<main><h1>Dashboard preview</h1><p>Try the card, then enable idle mode on this browser. Double-tap the screen to exit the frame.</p><photo-atlas-card></photo-atlas-card><p>All images and data are synthetic. <a href="/photo-atlas?maps">Try the local map fixture</a></p></main>';
    const card = mount.querySelector('photo-atlas-card');
    card.setConfig({});
    card.hass = hass;
  } else if (!mount.querySelector('photo-atlas-panel')) {
    const panel = document.createElement('photo-atlas-panel');
    mount.replaceChildren(panel);
    panel.hass = hass;
  }
}
window.addEventListener('popstate', render);
window.addEventListener('location-changed', render);
window.addEventListener('hass-toggle-menu', () => {
  location.href = '/dashboard';
});
render();
