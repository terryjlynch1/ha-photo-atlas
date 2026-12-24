// Only this small launcher loads on dashboards. The album is imported on demand.
import { fillPicker, preferenceKey, selection } from './collections.mjs';
import { openAlbum } from './common.mjs';

const active = new Set();
const storageKey = (hass) => 'photo-atlas:auto:' + hass.user.id;

function enabled(hass) {
  try {
    return localStorage.getItem(storageKey(hass)) === 'on';
  } catch {
    return false;
  }
}

class AtlasCard extends HTMLElement {
  setConfig(config) {
    this.config = config;
  }
  static getStubConfig() {
    return {};
  }
  getCardSize() {
    return 3;
  }
  getGridOptions() {
    return { columns: 12, rows: 3, min_columns: 6 };
  }

  set hass(value) {
    const changed = this._hass?.user?.id !== value?.user?.id;
    this._hass = value;
    if (changed && this.isConnected) this.setup();
  }
  get hass() {
    return this._hass;
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' }).innerHTML = [
        '<style>ha-card{display:block;padding:12px;font:14px var(--primary-font-family,sans-serif)}',
        'div{display:flex;gap:8px}button{flex:1;min-height:44px;cursor:pointer;border-radius:14px;border:0;background:var(--primary-color,#675187);color:var(--text-primary-color,white);font:inherit}',
        'button:first-child{background:var(--secondary-background-color,#eee);color:var(--primary-text-color,#222)}',
        'select{min-width:0;flex:1;font:inherit;color:inherit;background:var(--card-background-color,white);padding:6px;border:1px solid var(--divider-color,#ccc);border-radius:8px}label[hidden]{display:none}label{display:flex;align-items:center;gap:8px;margin-top:10px;cursor:pointer}input{accent-color:var(--primary-color);width:18px;height:18px}</style>',
        '<ha-card><div><button>Photos</button><button>Start frame</button></div>',
        '<label hidden>Frame<select aria-label="Frame collection"></select></label>',
        '<label><input type="checkbox">Screensaver on this browser</label>',
        '<span role="status"></span></ha-card>',
      ].join('');
    }
    if (this.hass) this.setup();
  }

  disconnectedCallback() {
    this.events?.abort();
    active.delete(this);
    clearTimeout(this.timer);
    this.closeFrame?.();
    this.held?.clear();
  }

  setup() {
    this.disconnectedCallback();
    this.events = new AbortController();
    this.held = new Set();
    const { signal } = this.events;
    const listen = (node, type, fn) => node.addEventListener(type, fn, { capture: true, signal });
    const [library, start] = this.shadowRoot.querySelectorAll('button');
    this.checkbox = this.shadowRoot.querySelector('input');
    this.status = this.shadowRoot.querySelector('[role=status]');
    this.picker = this.shadowRoot.querySelector('select');
    this.picker.parentElement.hidden = true;
    this.checkbox.checked = enabled(this.hass);
    this.checkbox.disabled = true;
    this.delay = null;
    listen(this.picker, 'change', () => {
      try {
        localStorage.setItem(preferenceKey(this.hass), this.picker.value);
        for (const card of active) card.sync();
      } catch {
        this.status.textContent = 'Browser storage unavailable';
        this.sync();
      }
    });
    active.add(this);
    listen(library, 'click', () => openAlbum());
    listen(start, 'click', () => this.start(false));
    listen(this.checkbox, 'change', () => {
      try {
        localStorage.setItem(storageKey(this.hass), this.checkbox.checked ? 'on' : 'off');
      } catch {
        this.status.textContent = 'Browser storage unavailable';
      }
      for (const card of active) card.sync();
    });
    listen(window, 'storage', () => this.sync());
    listen(window, 'pointerdown', (event) => {
      this.held.add(event.pointerId);
      this.arm();
    });
    for (const type of ['pointerup', 'pointercancel'])
      listen(window, type, (event) => {
        this.held.delete(event.pointerId);
        this.arm();
      });
    for (const type of ['pointermove', 'keydown', 'wheel', 'scroll', 'focus', 'photo-atlas-closed']) {
      listen(window, type, () => this.arm());
    }
    for (const type of ['blur', 'popstate', 'location-changed'])
      listen(window, type, () => {
        this.held.clear();
        this.arm();
      });
    listen(document, 'visibilitychange', () => {
      this.held.clear();
      this.arm();
    });
    const refresh = () =>
      this.hass
        .callWS({ type: 'photo_atlas/settings' })
        .then((settings) => {
          if (!signal.aborted) {
            this.playback = settings.playback;
            this.checkbox.disabled = !settings.playback;
            this.delay = settings.idle_seconds * 1000;
            this.sync();
          }
        })
        .catch(() => {
          if (!signal.aborted) this.status.textContent = 'Photo Atlas unavailable. Reload this page.';
        });
    listen(window, 'photo-atlas-collections', refresh);
    listen(window, 'photo-atlas-closed', refresh);
    listen(window, 'focus', (event) => {
      if (event.target === window) refresh();
    });
    refresh();
  }

  sync() {
    if (this.playback) {
      fillPicker(this.picker, this.hass, this.playback);
      this.picker.parentElement.hidden = false;
      const key = selection(this.hass);
      const available =
        key !== null && this.playback.lists.some((c) => c.id === (key || this.playback.default));
      this.checkbox.disabled = !available;
      this.status.textContent = available ? '' : 'Playback paused. Choose an available collection.';
    }
    this.checkbox.checked = enabled(this.hass);
    this.arm();
  }

  eligible() {
    if (
      !this.isConnected ||
      document.hidden ||
      this.preview ||
      this.editMode ||
      this.held.size ||
      !this.getClientRects().length ||
      document.querySelector('dialog[open]') ||
      new URLSearchParams(location.search).has('edit')
    )
      return false;
    for (let node = this; node; node = node.parentElement || node.getRootNode()?.host) {
      if (
        node.editMode ||
        node.preview === true ||
        node.hasAttribute('inert') ||
        node.matches('hui-dialog-edit-card,hui-card-preview,hui-dialog-edit-view,[hidden]')
      )
        return false;
    }
    return true;
  }

  arm() {
    clearTimeout(this.timer);
    if (
      this.checkbox.disabled ||
      !this.checkbox.checked ||
      !this.delay ||
      this.held.size ||
      document.hidden ||
      !this.isConnected
    )
      return;
    this.timer = setTimeout(() => (this.eligible() ? this.start(true) : this.arm()), this.delay);
  }

  async start(automatic) {
    if (this.starting || this.preview || !this.isConnected) return;
    this.starting = true;
    const { signal } = this.events;
    try {
      const { startFrame } = await import('./panel.mjs');
      if (!signal.aborted && (!automatic || (this.checkbox.checked && this.eligible()))) {
        this.status.textContent = '';
        startFrame(this);
      }
    } catch {
      this.status.textContent = 'Cannot load the frame. Refresh Home Assistant.';
    } finally {
      this.starting = false;
      this.arm();
    }
  }
}

if (!customElements.get('photo-atlas-card')) customElements.define('photo-atlas-card', AtlasCard);
window.customCards ??= [];
if (!window.customCards.some((card) => card.type === 'photo-atlas-card')) {
  window.customCards.push({
    type: 'photo-atlas-card',
    name: 'Photo Atlas',
    description: 'Open Photos or run a screensaver on selected browsers.',
  });
}
