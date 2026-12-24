import { localeFor, timeOptions, photoDate, fetchOriginal } from './common.mjs';
import { displaySettings, displayDialog, caption as photoCaption, detailDate } from './display.mjs';
import { manageCollections } from './manager.mjs';
import { startFrame, mountFrame } from './frame.mjs';
import L from 'leaflet';
import HeatLayer from 'leaflet.heat';
import Supercluster from 'supercluster';
import Panzoom from '@panzoom/panzoom';
import { parse } from 'exifr';
import leafletCss from 'leaflet/dist/leaflet.css';
import styles from './panel.css';
import { installPhotoHearts } from './hearts.mjs';
import { installPhotoMapChoice } from './map-layer.mjs';
import {
  mdiCogOutline,
  mdiPresentationPlay,
  mdiMenu,
  mdiClockStart,
  mdiArrowRight,
  mdiArrowExpand,
  mdiArrowCollapse,
  mdiChevronDown,
  mdiClose,
  mdiMapOutline,
  mdiMapMarkerOutline,
  mdiViewGridOutline,
  mdiRefresh,
  mdiMagnifyPlusOutline,
  mdiMagnifyMinusOutline,
  mdiImageFilterCenterFocus,
  mdiCrosshairsGps,
  mdiFilterRemoveOutline,
  mdiPlay,
  mdiPause,
  mdiReplay,
  mdiVectorPolyline,
  mdiClockOutline,
} from '@mdi/js';
import {
  buildTrips,
  photoCountry,
  filterPhotos,
  hasLocation,
  withinBounds,
  loadCatalogue,
  linkedPhotoContext,
  buildItinerary,
  itineraryFrame,
  itineraryLeg,
} from './model.mjs';
import { formatGalleryCameraSettings } from './metadata.mjs';

const paths = {
  preferences: mdiCogOutline,
  frame: mdiPresentationPlay,
  menu: mdiMenu,
  home: mdiClose,
  oldest: mdiClockStart,
  newest: mdiClockStart,
  next: mdiArrowRight,
  close: mdiClose,
  day: mdiChevronDown,
  map: mdiMapOutline,
  pin: mdiMapMarkerOutline,
  grid: mdiViewGridOutline,
  refresh: mdiRefresh,
  plus: mdiMagnifyPlusOutline,
  minus: mdiMagnifyMinusOutline,
  fit: mdiImageFilterCenterFocus,
  locate: mdiCrosshairsGps,
  clear: mdiFilterRemoveOutline,
  'map-center': mdiCrosshairsGps,
  'map-expand': mdiArrowExpand,
  'map-collapse': mdiArrowCollapse,
  'map-close': mdiClose,
  'map-retry': mdiRefresh,
};
Object.assign(paths, {
  'itinerary-play': mdiPlay,
  'itinerary-pause': mdiPause,
  'itinerary-replay': mdiReplay,
  'itinerary-lines': mdiVectorPolyline,
  'itinerary-toggle': mdiClockOutline,
});
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"></path></svg>`;
const button = (name, title, extra = '') =>
  `<button type="button" class="icon" data-action="${name}" title="${title}" aria-label="${title}" ${extra}>${icon(name)}</button>`;

class PhotosHeatLayer extends HeatLayer {
  _initCanvas() {
    super._initCanvas();
    const contourOpacity = Uint8ClampedArray.from({ length: 256 }, (unused, alpha) => {
      if (alpha <= 16) return 0;
      if (alpha < 32) return ((alpha - 16) / 16) * 168;
      if (alpha <= 56) return 168;
      if (alpha < 107) return 168 + ((alpha - 56) / 51) * (107 - 168);
      return alpha;
    });
    const colorize = this._heat._colorize.bind(this._heat);
    this._heat._colorize = (pixels, gradient) => {
      colorize(pixels, gradient);
      for (let offset = 3; offset < pixels.length; offset += 4)
        pixels[offset] = contourOpacity[pixels[offset]];
    };
  }

  onAdd(map) {
    super.onAdd(map);
    this._canvas.style.transformOrigin = '0 0';
    map.on('resize', this._reset, this);
    map.on('zoom', this._onZoom, this);
  }

  _onZoom() {
    this._animateZoom({ center: this._map.getCenter(), zoom: this._map.getZoom() });
  }

  _animateZoom(event) {
    if (!this._drawnTopLeft) return;
    const scale = this._map.getZoomScale(event.zoom, this._drawnZoom);
    const offset = this._map._latLngToNewLayerPoint(this._drawnTopLeft, event.zoom, event.center);
    L.DomUtil.setTransform(this._canvas, offset, scale);
  }

  _reset() {
    if (this._map._animatingZoom || this._map.touchZoom?._zooming) return;
    super._reset();
  }

  _redraw() {
    const size = this._map?.getSize();
    if (!size?.x || !size.y || this._map._animatingZoom || this._map.touchZoom?._zooming) {
      this._frame = null;
      return;
    }
    L.DomUtil.setPosition(this._canvas, this._map.containerPointToLayerPoint([0, 0]));
    this._drawnTopLeft = this._map.containerPointToLatLng([0, 0]);
    this._drawnZoom = this._map.getZoom();
    super._redraw();
  }

  onRemove(map) {
    L.Util.cancelAnimFrame(this._frame);
    this._frame = null;
    map.off('resize', this._reset, this);
    map.off('zoom', this._onZoom, this);
    super.onRemove(map);
  }
}

class PhotoAtlasPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._photos = [];
    this._filters = { query: '', trip: '', day: '', sort: 'newest' };
    this._trips = [];
    this._mode = 'grid';
    this._cache = new Map();
    this._queue = [];
    this._requests = 0;
    this._epoch = 0;
    this._viewerEpoch = 0;
    this._viewerPointers = new Map();
    this._holds = new Set();
    this._limit = 60;
    this._itineraryProgress = 1;
    this._itinerarySpeed = 1;
    this._itineraryLines = false;
    this._itineraryExpanded = false;
  }

  set narrow(value) {
    this.toggleAttribute('narrow', Boolean(value));
  }
  set hass(hass) {
    const changed = this._hass?.themes?.darkMode !== hass.themes?.darkMode;
    this._hass = hass;
    if (changed && this._settings?.map_colour === 'Automatic') this.dispatchEvent(new Event('atlas-theme'));
    this.toggleAttribute('dark', Boolean(hass.themes?.darkMode));
    if (this.isConnected && !this._started) this._start();
  }
  get hass() {
    return this._hass;
  }

  connectedCallback() {
    if (!this._root) this._build();
    if (this._hass && !this._started) this._start();
  }

  disconnectedCallback() {
    if (!this.frameOnly) this.closeFrame?.();
    this._pauseItinerary(false);
    this._frameController?.destroy();
    this._frameController = null;
    this._started = false;
    this._loading = null;
    this._holds.clear();
    this._fitted = false;
    this._epoch++;
    this._viewerEpoch++;
    this._events?.abort();
    this._abort?.abort();
    this._observer?.disconnect();
    this._resize?.disconnect();
    this._panzoom?.destroy();
    this._map?.remove();
    this._map = null;
    this._heat = null;
    this._itineraryLine = null;
    this._itineraryEndpoints = null;
    this._retryAtlas = null;
    this._closeViewer();
    for (const name of ['_idle', '_refreshTimer', '_searchTimer']) clearTimeout(this[name]);
    for (const url of this._cache.values()) URL.revokeObjectURL(url);
    this._cache.clear();
    this._queue = [];
  }

  _build() {
    const template = document.createElement('template');
    template.innerHTML = `<style>${leafletCss}\n${styles}</style>
      <main class="app">
        <header>${button('menu', 'Open sidebar')}<div class="album-title"><h1>My Photos</h1><div class="count"></div></div>
          <div class="modes" role="group" aria-label="Photo view"><button data-mode="map" aria-label="Map" aria-pressed="true">${icon('map')}<span>Map</span></button><button data-mode="grid" aria-label="Photos" aria-pressed="false">${icon('grid')}<span>Photos</span></button></div>${button('frame', 'Start slideshow')}${button('refresh', 'Refresh photos')}${button('home', 'Return to dashboard')}
        </header>
        <div class="search-row"><input name="query" type="search" placeholder="Search captions or countries" aria-label="Search captions or countries"><button data-action="collections" hidden>Show on frame</button>${button('preferences', 'Display preferences')}</div>
        <div class="filters">
          <label class="trip">Select trip<select name="trip"><option value="">All trips</option></select></label>
          <div class="filter-options">
            <label class="day">View by day<select name="day" disabled><option value="">All days</option></select></label>
            <div class="sort" role="group" aria-label="Sort by capture time">${button('newest', 'Newest first', 'aria-pressed="true"')}${button('oldest', 'Oldest first', 'aria-pressed="false"')}</div>${button('clear', 'Clear filters')}
          </div>
        </div>
        <div class="filter-note" hidden><span></span>${button('close', 'Clear map selection')}</div>
        <p class="status" role="status" aria-live="polite">Loading photos...</p>
        <div class="workspace"><section class="map-wrap" aria-label="Photo locations"><div class="map-surface"><div class="map"></div><div class="map-actions"><button class="area-search" data-action="area"><span>Search this area</span><span class="area-count" role="status" aria-live="polite">0 photos in view</span></button>${button('locate', 'Show all matching locations')}</div>${button('itinerary-toggle', 'Show itinerary controls', 'aria-expanded="false" aria-controls="itinerary-controls" hidden')}<div class="map-error" hidden><span>Map unavailable</span>${button('refresh', 'Retry map')}</div>
          <div class="itinerary" id="itinerary-controls" role="group" aria-label="Itinerary playback" hidden>
            <div class="itinerary-controls">${button('itinerary-play', 'Play itinerary')}${button('itinerary-replay', 'Replay itinerary')}<output class="itinerary-time" aria-live="off"></output><select class="itinerary-speed" aria-label="Playback speed" title="Playback speed"><option value="1" selected>1x</option><option value="2">2x</option><option value="4">4x</option></select><label class="itinerary-lines" title="Show photo connections"><input type="checkbox" aria-label="Show photo connections">${icon('itinerary-lines')}</label></div>
            <input class="itinerary-scrubber" type="range" min="0" max="1000" step="1" value="1000" aria-label="Itinerary time">
          </div></div></section>
          <section class="results" aria-label="Photo results"><div class="grid"></div><p class="empty" hidden>No matching photos</p><button class="more" data-action="more" hidden>Load more</button></section>
        </div>
      </main>
      <section class="viewer" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden>
        <header><button type="button" class="hearts" hidden></button><span class="spacer"></span><label class="viewer-day" hidden><span class="viewer-day-text" aria-hidden="true"></span>${icon('day')}<select aria-label="Trip day"></select></label><span class="viewer-position"></span>${button('close', 'Back to results')}</header>
        <div class="stage"><img alt="" draggable="false"><div class="viewer-message" role="status" hidden></div></div>
        <section class="viewer-map-panel" role="region" aria-label="Photo location map" hidden>
          <div class="viewer-map-toolbar"><div class="viewer-map-layers"></div>${button('map-center', 'Centre on photo')}${button('map-expand', 'Expand map', 'aria-expanded="false"')}${button('map-close', 'Close map')}</div>
          <div class="viewer-map-canvas" aria-label="Map of photo location"></div>
          <div class="viewer-map-status" role="status" hidden><span></span>${button('map-retry', 'Retry map')}</div>
        </section>
        <footer><div class="viewer-description"><p></p><div class="gallery-camera-settings" hidden></div><time></time><button type="button" class="location-caption" data-action="map" title="Show photo location" aria-label="Show photo location" hidden>${icon('pin')}<span class="location-text"></span></button></div></footer>
      </section>`;
    this.shadowRoot.append(template.content);
    this._root = this.shadowRoot.querySelector('.app');
    this._resultsNode = this.shadowRoot.querySelector('.results');
    this._viewer = this.shadowRoot.querySelector('.viewer');
    this._showHearts = installPhotoHearts(this._viewer.querySelector('.hearts'), () => this._hass);
    this._image = this._viewer.querySelector('img');
    this._viewerMapPanel = this._viewer.querySelector('.viewer-map-panel');
    this._statusNode = this.shadowRoot.querySelector('.status');
    this._itineraryControls = this.shadowRoot.querySelector('.itinerary');
  }

  _start() {
    this._started = true;
    try {
      this._mode = sessionStorage.getItem('photo-atlas-view') || 'grid';
    } catch {}
    this._epoch++;
    this._events = new AbortController();
    this._abort = new AbortController();
    const options = { signal: this._events.signal };
    const update = () => {
      if (!this._baseSettings) return;
      this._settings = displaySettings(this._baseSettings, this.hass);
      if (!this.frameOnly && this._results) this._renderResults(true);
      this.dispatchEvent(new Event('atlas-theme'));
    };
    window.addEventListener('photo-atlas-display', update, options);
    window.addEventListener(
      'storage',
      (e) => {
        if (!e.key || e.key.startsWith('photo-atlas:display:')) update();
      },
      options,
    );
    this._motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
    this._motionQuery.addEventListener(
      'change',
      () => {
        if (this._motionQuery.matches) {
          this._pauseItinerary(false);
          this._itineraryProgress = 1;
          this._drawMap();
        }
      },
      options,
    );
    this._pendingPhoto = this.frameOnly ? null : new URLSearchParams(location.search).get('photo');
    this._linkedMedia = this._pendingPhoto;
    const followPhoto = () => {
      const mediaId =
        location.pathname === '/photo-atlas' ? new URLSearchParams(location.search).get('photo') : null;
      if (mediaId === this._linkedMedia) return;
      this._pauseItinerary(false);
      this._itineraryProgress = 1;
      this._linkedMedia = this._pendingPhoto = mediaId;
      this._linkedPhotoId = null;
      if (mediaId && !this._loading && this._photos.length) this._applyPhotoLink();
      else if (this._photos.length) this._renderResults(true);
    };
    if (!this.frameOnly)
      for (const type of ['location-changed', 'popstate'])
        window.addEventListener(type, followPhoto, options);
    this.shadowRoot.addEventListener('click', (event) => this._click(event), options);
    this.shadowRoot.addEventListener(
      'input',
      (event) => {
        if (event.target.matches('.itinerary-scrubber')) {
          const progress = Number(event.target.value) / 1000;
          this._pauseItinerary(false);
          this._itineraryProgress = progress;
          this._drawMap();
          return;
        }
        if (event.target.matches('.itinerary-speed')) {
          this._itinerarySpeed = Number(event.target.value);
          return;
        }
        if (event.target.matches('.itinerary-lines input')) {
          this._itineraryLines = event.target.checked;
          this._drawItinerary();
          return;
        }
        if (!event.target.name) return;
        this._filters[event.target.name] = event.target.value;
        this._filters.selected = null;
        if (event.target.name === 'trip' || event.target.name === 'day' || event.target.name === 'query') {
          if (event.target.name === 'trip') this._filters.day = '';
          this._filters.bounds = null;
          this._fitted = false;
          this._updateTripControls();
        }
        clearTimeout(this._searchTimer);
        this._searchTimer = setTimeout(() => this._renderResults(), 0);
      },
      options,
    );
    this._viewer
      .querySelector('.viewer-day select')
      .addEventListener('change', (event) => this._selectViewerDay(event.target.value), options);
    this.shadowRoot.addEventListener('keydown', (event) => this._key(event), options);
    this.shadowRoot.addEventListener(
      'pointerdown',
      (event) => {
        this._holds.add(event.pointerId);
        this._activity();
      },
      { ...options, capture: true },
    );
    this._viewerMapPanel.addEventListener(
      'pointerdown',
      (event) => {
        this._holds.add(event.pointerId);
        this._activity();
      },
      { ...options, capture: true },
    );
    for (const type of ['wheel', 'keydown'])
      this._viewerMapPanel.addEventListener(type, () => this._activity(), { ...options, capture: true });
    for (const type of ['pointerup', 'pointercancel'])
      window.addEventListener(
        type,
        (event) => {
          this._holds.delete(event.pointerId);
          this._activity();
        },
        options,
      );
    for (const type of ['pointermove', 'keydown', 'wheel'])
      this.shadowRoot.addEventListener(type, () => this._activity(), options);
    window.addEventListener(
      'blur',
      () => {
        this._pauseItinerary();
        this._holds.clear();
        this._activity();
      },
      options,
    );
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) this._pauseItinerary();
        else {
          this._activity();
        }
      },
      options,
    );
    this._viewer.addEventListener('pointerdown', (event) => this._viewerDown(event), options);
    this._viewer.addEventListener('pointermove', (event) => this._viewerMove(event), options);
    this._viewer.addEventListener('pointerup', (event) => this._viewerUp(event), options);
    for (const type of ['pointercancel', 'lostpointercapture'])
      this._viewer.addEventListener(type, (event) => this._viewerUp(event, true), options);
    window.addEventListener('blur', () => this._clearViewerGesture(), options);
    this._observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            this._observer.unobserve(entry.target);
            this._queue.push(entry.target);
          }
        this._drain();
      },
      { root: this._resultsNode, rootMargin: '160px' },
    );
    this._resize = new ResizeObserver(() => {
      this._layoutViewport();
      this._map?.invalidateSize({ animate: false });
      this._viewerMap?.invalidateSize({ pan: true, animate: false });
      this._layoutViewerCaption();
    });
    this._resize.observe(this);
    this._resize.observe(this.shadowRoot.querySelector('.map'));
    this._resize.observe(this._viewerMapPanel.querySelector('.viewer-map-canvas'));
    this._resize.observe(this._viewer.querySelector('.viewer-description p'));
    if (this.frameOnly) {
      this._root.hidden = true;
      this._frameController = mountFrame(this, options);
      return;
    }
    window.addEventListener('resize', () => this._layoutViewport(), options);
    this._layoutViewport();
    this.shadowRoot.querySelector('.modes').hidden = true;
    this.shadowRoot.querySelector('[data-action="home"]').hidden = !history.state?.photoAtlasReturn;
    this.shadowRoot.querySelector('.map-wrap').hidden = true;
    this._reload();
  }

  _layoutViewport() {
    if (!this.isConnected || !this._root) return;
    const top = `${Math.max(0, this._root.getBoundingClientRect().top)}px`;
    if (this.style.getPropertyValue('--photos-top') !== top) this.style.setProperty('--photos-top', top);
  }

  _activity() {
    this._frameController?.activity();
  }

  _home() {
    if (history.state?.photoAtlasReturn) history.back();
  }

  _status(message = '', error = false) {
    this._statusNode.textContent = message;
    this._statusNode.hidden = !message;
    this._statusNode.dataset.error = String(error);
  }

  async _reload() {
    if (this._loading) return;
    const request = Symbol();
    this._loading = request;
    const epoch = this._epoch;
    this.shadowRoot.querySelector('header [data-action="refresh"]').disabled = true;
    try {
      const result = await loadCatalogue(this._hass, () => this.isConnected && epoch === this._epoch);
      if (!this.isConnected || epoch !== this._epoch) return;
      this._baseSettings = result.settings;
      this._settings = displaySettings(result.settings, this.hass);
      this.shadowRoot.querySelector('h1').textContent = this._settings.title;
      this.shadowRoot.querySelector('.modes').hidden = !this._settings.maps;
      if (!this._settings.maps && this._map) {
        this._map.remove();
        this._map = this._heat = this._itineraryLine = this._itineraryEndpoints = null;
        this._closeViewerMap();
        this._filters.bounds = null;
      }
      this._setMode(this._mode);
      this._photos = result.items;
      this._playback = result.playback;
      this.shadowRoot.querySelector('[data-action=collections]').hidden =
        !result.playback || !this.hass.user?.is_admin;
      const countryById = new Map(this._photos.map((photo) => [photo.id, photoCountry(photo)]));
      this._countries = countryById;
      const countries = new Set([...countryById.values()].filter(Boolean)).size;
      const total = this._photos.length;
      this.shadowRoot.querySelector('.count').textContent =
        `${countries.toLocaleString()} ${countries === 1 ? 'country' : 'countries'} \u00b7 ${total.toLocaleString()} ${total === 1 ? 'photo' : 'photos'}`;
      const previousTrip = this._trips.find((trip) => trip.id === this._filters.trip);
      this._trips = buildTrips(
        this._photos,
        (photo) => countryById.get(photo.id),
        this._settings.trip_days,
        localeFor(this._hass),
      );
      if (this._filters.trip && !this._trips.some((trip) => trip.id === this._filters.trip)) {
        const replacement =
          previousTrip && this._trips.find((trip) => [...previousTrip.ids].some((id) => trip.ids.has(id)));
        this._filters.trip = replacement?.id || '';
      }
      this._updateTripControls();
      this._status(
        result.refresh_failed
          ? 'Some folders could not be refreshed. Check the media mounts and retry.'
          : result.scanning
            ? 'Indexing photos… ' + result.progress + ' checked'
            : result.skipped
              ? `${result.skipped} files could not be indexed`
              : '',
        result.refresh_failed,
      );
      this._renderResults(true);
      this._applyPhotoLink(result.scanning);
      clearTimeout(this._refreshTimer);
      this._refreshTimer = setTimeout(() => this._reload(), result.scanning ? 5000 : 300000);
    } catch (error) {
      if (epoch === this._epoch && this.isConnected) {
        this._status('Photo Atlas unavailable. Retrying in 15 seconds.', true);
        clearTimeout(this._refreshTimer);
        this._refreshTimer = setTimeout(() => this._reload(), 15000);
      }
    } finally {
      if (this._loading === request) {
        this._loading = null;
        this.shadowRoot.querySelector('header [data-action="refresh"]').disabled = false;
      }
    }
  }

  _click(event) {
    const target = event.target.closest('button');
    if (!target || target.disabled) return;
    this._activity();
    if (target.dataset.mode) return this._setMode(target.dataset.mode);
    if (target.dataset.photo)
      return this._openPhoto(
        this._results.findIndex((photo) => photo.id === target.dataset.photo),
        target,
      );
    const action = target.dataset.action;
    if (action === 'preferences') return displayDialog(this);
    if (action === 'collections') return manageCollections(this);
    if (action === 'frame') {
      this._pauseItinerary();
      startFrame(this);
      return;
    }
    if (action === 'menu') {
      this.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true }));
      return;
    }
    if (action === 'itinerary-toggle') {
      this._setItineraryExpanded(!this._itineraryExpanded);
      this._drawMap();
      return;
    }
    if (action === 'itinerary-play')
      return this._itineraryPlaying ? this._pauseItinerary() : this._playItinerary();
    if (action === 'itinerary-replay') return this._playItinerary(true);
    if (target.closest('.viewer')) {
      if (action === 'close') this._closeViewer();
      if (action === 'map') this._openViewerMap();
      if (action === 'map-close') this._closeViewerMap(true);
      if (action === 'map-center') this._centerViewerMap();
      if (action === 'map-expand') {
        this._clearViewerGesture();
        const expanded = this._viewerMapPanel.toggleAttribute('data-expanded');
        this._viewer.querySelector('header [data-action="close"]').disabled = expanded;
        this._viewer.querySelector('.hearts').disabled = expanded;
        this._viewer.querySelector('.viewer-day select').disabled = expanded;
        target.title = expanded ? 'Collapse map' : 'Expand map';
        target.setAttribute('aria-label', target.title);
        target.setAttribute('aria-expanded', String(expanded));
        target.innerHTML = icon(expanded ? 'map-collapse' : 'map-expand');
        this._viewerMap?.invalidateSize({ pan: true, animate: false });
        this._viewerMap?.setView(this._viewerMapCoordinates, this._viewerMap.getZoom(), { animate: false });
      }
      if (action === 'map-retry') {
        this._closeViewerMap();
        this._openViewerMap();
      }
      return;
    }
    if (action === 'home') return this._home();
    if (action === 'oldest' || action === 'newest') {
      if (this._filters.sort === action) return;
      this._filters.sort = action;
      this._filters.selected = null;
      this._updateTripControls();
      return this._renderResults();
    }
    if (action === 'refresh') {
      if (target.closest('.map-error')) return this._retryAtlas?.();
      if (!this._hass.user?.is_admin) return this._reload();
      this._hass.callWS({ type: 'photo_atlas/rescan' }).then(
        () => this._reload(),
        () => this._status('Could not start a rescan. Try again.', true),
      );
    }
    if (action === 'clear') {
      clearTimeout(this._searchTimer);
      const clearLinkedPhoto = this._results.some((photo) => photo.id === this._linkedPhotoId);
      this._pendingPhoto = this._linkedPhotoId = this._linkedMedia = null;
      const url = new URL(location.href);
      url.searchParams.delete('photo');
      history.replaceState(history.state, '', url);
      if (clearLinkedPhoto) {
        this._renderResults(true);
        return;
      }
      this._filters = {
        query: '',
        trip: this._filters.day ? this._filters.trip : '',
        day: '',
        sort: 'newest',
      };
      for (const field of this.shadowRoot.querySelectorAll('[name]')) field.value = this._filters[field.name];
      this._fitted = false;
      this._updateTripControls();
      this._renderResults();
    }
    if (action === 'close') {
      this._filters.bounds = null;
      this._filters.selected = null;
      this._renderResults();
    }
    if (action === 'area' && this._map) {
      this._pauseItinerary(false);
      this._filters.bounds = this._mapBounds();
      this._filters.selected = null;
      this._renderResults();
    }
    if (action === 'locate') this._fitMap();
    if (action === 'more') {
      this._limit += 60;
      this._renderGrid(true);
    }
  }

  _applyPhotoLink(scanning = false) {
    if (!this._pendingPhoto) return;
    const context = linkedPhotoContext(this._photos, this._trips, this._pendingPhoto);
    if (!context) {
      if (!scanning) {
        this._pendingPhoto = null;
        this._linkedPhotoId = null;
        this._renderResults(true);
        this._status('This photo is not available in Photos.', true);
      }
      return;
    }
    const { photo, trip, day } = context;
    this._pauseItinerary(false);
    this._itineraryProgress = 1;
    this._itineraryExpanded = false;
    this._pendingPhoto = null;
    this._linkedPhotoId = photo.id;
    this._closeViewer();
    clearTimeout(this._searchTimer);
    this._filters = { query: '', trip, day, sort: 'oldest' };
    this.shadowRoot.querySelector('[name=query]').value = '';
    this._fitted = hasLocation(photo);
    this._updateTripControls();
    this._renderResults();
    const index = this._results.findIndex((item) => item.id === photo.id);
    if (index >= this._limit) {
      this._limit = Math.ceil((index + 1) / 60) * 60;
      this._renderGrid(true);
    }
    this._setMode(hasLocation(photo) ? 'map' : 'grid');
    if (this._settings.maps && hasLocation(photo))
      this._map?.setView([photo.latitude, photo.longitude], 15, { animate: false });
    this._drawMap();
    const tile = [...this.shadowRoot.querySelectorAll('.photo')].find(
      (tile) => tile.dataset.photo === photo.id,
    );
    tile?.scrollIntoView({ block: 'center', inline: 'nearest' });
    tile?.focus({ preventScroll: true });
    this._activity();
  }

  _setMode(mode) {
    if (!this._settings.maps || !['map', 'grid'].includes(mode)) mode = 'grid';
    if (mode !== 'map') this._pauseItinerary();
    this._mode = mode;
    try {
      sessionStorage.setItem('photo-atlas-view', mode);
    } catch {}
    for (const button of this.shadowRoot.querySelectorAll('[data-mode]'))
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    this.shadowRoot.querySelector('.workspace').classList.toggle('grid-only', mode === 'grid');
    this.shadowRoot.querySelector('.map-wrap').hidden = mode !== 'map';
    if (mode === 'map') {
      this._ensureMap();
      this._map?.invalidateSize({ animate: false });
      if (!this._fitted && this._mapPhotos?.length) {
        this._fitMap();
        this._fitted = true;
      }
    }
  }

  _updateTripControls() {
    const option = (value, text) => {
      const element = document.createElement('option');
      element.value = value;
      element.textContent = text;
      return element;
    };
    const labels = new Map();
    for (const trip of this._trips) labels.set(trip.label, (labels.get(trip.label) || 0) + 1);
    const trips = this.shadowRoot.querySelector('[name="trip"]');
    trips.replaceChildren(
      option('', 'All trips'),
      ...this._trips.map((trip) => {
        const dates =
          labels.get(trip.label) > 1 ? ` (${trip.start.slice(0, 10)} to ${trip.end.slice(0, 10)})` : '';
        return option(trip.id, `${trip.label}${dates} (${trip.ids.size.toLocaleString()} photos)`);
      }),
    );
    trips.value = this._filters.trip;
    trips.title = trips.selectedOptions[0]?.textContent || '';
    const trip = this._trips.find((trip) => trip.id === this._filters.trip);
    if (!trip?.days.some((day) => day.date === this._filters.day)) this._filters.day = '';
    const days = this.shadowRoot.querySelector('[name="day"]');
    days.replaceChildren(
      option('', 'All days'),
      ...(trip?.days || []).map((day) => option(day.date, day.label)),
    );
    days.value = this._filters.day;
    days.disabled = !trip?.days.length;
    days.title = days.selectedOptions[0]?.textContent || '';
    const sort = this.shadowRoot.querySelector('.sort');
    const order = this._filters.day ? 'oldest' : this._filters.sort;
    for (const button of sort.querySelectorAll('button')) {
      button.disabled = Boolean(this._filters.day);
      button.setAttribute('aria-pressed', String(button.dataset.action === order));
    }
    this._updateViewerDay();
  }

  _updateViewerDay() {
    const control = this._viewer.querySelector('.viewer-day');
    const trip = this._trips.find((trip) => trip.id === this._filters.trip);
    control.hidden = !trip?.days.length || !this._filters.day;
    if (control.hidden) return;
    const matches = filterPhotos(this._photos, {
      ...this._filters,
      countries: this._countries,
      day: '',
      tripIds: trip.ids,
      selected: null,
      bounds: null,
    });
    const dates = new Set(matches.map((photo) => photo.taken?.slice(0, 10)));
    const select = control.querySelector('select');
    select.replaceChildren(
      ...trip.days.map((day) => {
        const option = document.createElement('option');
        option.value = day.date;
        option.textContent = day.label;
        option.disabled = !dates.has(day.date);
        return option;
      }),
    );
    select.value = this._filters.day;
    select.disabled = this._viewerMapPanel.hasAttribute('data-expanded');
    select.setAttribute('aria-description', trip.label);
    control.title = `${trip.label}, ${select.selectedOptions[0]?.textContent || ''}`;
    control.querySelector('.viewer-day-text').textContent = control.title;
  }

  _selectViewerDay(day) {
    if (this._viewer.hidden || !this._filters.day || this._viewerMapPanel.hasAttribute('data-expanded'))
      return;
    const option = [...this._viewer.querySelector('.viewer-day select').options].find(
      (option) => option.value === day && !option.disabled,
    );
    if (!option || day === this._filters.day) return;
    clearTimeout(this._searchTimer);
    this._filters.day = day;
    this._filters.bounds = null;
    this._filters.selected = null;
    this._fitted = false;
    this._activity();
    this._updateTripControls();
    this._renderResults();
    this._selection = [...this._results];
    this._index = 0;
    this._opener = this.shadowRoot.querySelector('.photo');
    this._showPhoto();
  }

  _renderResults(preservePosition = false) {
    const scroll = preservePosition ? this._resultsNode.scrollTop : 0;
    const trip = this._trips.find((trip) => trip.id === this._filters.trip);
    const filters = { ...this._filters, tripIds: trip?.ids, countries: this._countries };
    this._results = filterPhotos(this._photos, filters);
    if (!preservePosition) this._limit = 60;
    const note = this.shadowRoot.querySelector('.filter-note');
    note.hidden = !this._filters.bounds && !this._filters.selected;
    note.querySelector('span').textContent = this._filters.selected
      ? `${this._results.length} photos at this location`
      : 'Within selected map area';
    this._renderGrid();
    this._resultsNode.scrollTop = scroll;
    const mapPhotos = filterPhotos(this._photos, { ...filters, selected: null, bounds: null }).filter(
      hasLocation,
    );
    this._mapPhotos = mapPhotos;
    this._syncItinerary();
    this._clusters = new Supercluster({ radius: 56, maxZoom: 18 }).load(
      mapPhotos.map((photo) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: [photo.longitude, photo.latitude] },
        properties: { photoId: photo.id },
      })),
    );
    this._drawMap();
    if (this._map && this._mode === 'map' && !this._fitted && mapPhotos.length) {
      this._fitMap();
      this._fitted = true;
    }
  }

  _syncItinerary() {
    const context = JSON.stringify([this._filters.trip, this._filters.day]);
    if (context !== this._itineraryContext) {
      this._itineraryExpanded = false;
      this._itineraryLines = false;
      this._itinerarySpeed = 1;
      this._itineraryContext = context;
    }
    const timeline = buildItinerary(
      this._filters.trip && this._filters.trip !== 'undated' ? this._mapPhotos : [],
    );
    const key = JSON.stringify([
      this._filters.trip,
      this._filters.day,
      this._filters.query,
      timeline.entries.map(({ photo }) => [photo.id, photo.taken, photo.latitude, photo.longitude]),
    ]);
    if (key !== this._itineraryKey) {
      this._pauseItinerary(false);
      this._itineraryProgress = this._itineraryExpanded ? 0 : 1;
      this._itineraryKey = key;
      this._itinerary = {
        ...timeline,
        legs: timeline.entries.map((entry, index) =>
          index ? itineraryLeg(timeline.entries[index - 1].photo, entry.photo) : [],
        ),
      };
    }
    const available = timeline.duration > 0 && timeline.entries.length >= 2;
    this.shadowRoot.querySelector('[data-action="itinerary-toggle"]').hidden = !available;
    this._setItineraryExpanded(available && this._itineraryExpanded);
  }

  _setItineraryExpanded(expanded) {
    const next = Boolean(expanded && this._itinerary?.duration);
    if (next && !this._itineraryExpanded) {
      this._pauseItinerary(false);
      this._itineraryProgress = 0;
    }
    this._itineraryExpanded = next;
    if (!this._itineraryExpanded) this._pauseItinerary(false);
    this._itineraryControls.hidden = !this._itineraryExpanded;
    const toggle = this.shadowRoot.querySelector('[data-action="itinerary-toggle"]');
    toggle.setAttribute('aria-expanded', String(this._itineraryExpanded));
    toggle.title = this._itineraryExpanded ? 'Hide itinerary controls' : 'Show itinerary controls';
    toggle.setAttribute('aria-label', toggle.title);
    this._updateItineraryControls();
  }

  _updateItineraryControls() {
    if (!this._itineraryControls) return;
    this._itineraryControls.querySelector('.itinerary-lines input').checked = this._itineraryLines;
    this._itineraryControls.querySelector('.itinerary-speed').value = String(this._itinerarySpeed);
    if (this._itineraryControls.hidden) return;
    const play = this._itineraryControls.querySelector('[data-action="itinerary-play"]');
    const title = this._itineraryPlaying ? 'Pause itinerary' : 'Play itinerary';
    if (play.title !== title) {
      play.title = title;
      play.setAttribute('aria-label', title);
      play.innerHTML = icon(this._itineraryPlaying ? 'itinerary-pause' : 'itinerary-play');
    }
    const frame = itineraryFrame(this._itinerary, this._itineraryProgress);
    const text = new Date(frame.timestamp).toLocaleString(localeFor(this._hass), {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...timeOptions(this._hass),
      timeZone: 'UTC',
    });
    this._itineraryControls.querySelector('.itinerary-time').textContent = text;
    const scrubber = this._itineraryControls.querySelector('.itinerary-scrubber');
    scrubber.value = Math.round(this._itineraryProgress * 1000);
    scrubber.setAttribute('aria-valuetext', text);
  }

  _pauseItinerary(redraw = true) {
    cancelAnimationFrame(this._itineraryAnimation);
    this._itineraryAnimation = null;
    this._itineraryPlaying = false;
    if (redraw) this._drawMap();
    else this._updateItineraryControls();
  }

  _playItinerary(restart = false) {
    if (
      this._itineraryControls.hidden ||
      this._mode !== 'map' ||
      !this._viewer.hidden ||
      document.hidden ||
      !this.isConnected
    )
      return;
    this._pauseItinerary(false);
    if (restart || this._itineraryProgress >= 1) {
      this._itineraryProgress = 0;
      this._fitMap();
    }
    this._itineraryPlaying = true;
    this._drawMap();
    let previous, painted;
    const tick = (now) => {
      if (!this._itineraryPlaying) return;
      if (previous !== undefined)
        this._itineraryProgress = Math.min(
          1,
          this._itineraryProgress + ((now - previous) * this._itinerarySpeed) / 12000,
        );
      previous = now;
      if (this._itineraryProgress >= 1) {
        this._pauseItinerary(false);
        this._drawMap();
        return;
      }
      if (painted === undefined || now - painted >= 32) {
        this._drawItinerary();
        painted = now;
      }
      this._itineraryAnimation = requestAnimationFrame(tick);
    };
    this._itineraryAnimation = requestAnimationFrame(tick);
  }

  _drawItinerary() {
    if (!this._map || !this._heat) return;
    const center = this._map.getCenter().lng;
    const nearCenter = (longitude) => longitude + 360 * Math.round((center - longitude) / 360);
    const available = this._itinerary?.duration > 0;
    const frame = available ? itineraryFrame(this._itinerary, this._itineraryProgress) : null;
    const photos =
      available && this._itineraryProgress < 1
        ? this._itinerary.entries.slice(0, frame.count).map((entry) => entry.photo)
        : this._mapPhotos || [];
    const heat = photos.map((photo) => [photo.latitude, nearCenter(photo.longitude), 1]);
    if (frame?.fraction > 0) {
      const photo = this._itinerary.entries[frame.count].photo;
      heat.push([photo.latitude, nearCenter(photo.longitude), frame.fraction]);
    }
    this._heat.setLatLngs(heat);
    const lines = [];
    if (available && this._itineraryLines) {
      for (let index = 1; index <= frame.count && index < this._itinerary.legs.length; index++) {
        const leg = this._itinerary.legs[index];
        if (!leg.length || (index === frame.count && !frame.fraction)) continue;
        const progress = index < frame.count ? leg.length - 1 : (leg.length - 1) * frame.fraction;
        const complete = Math.floor(progress);
        const coordinates = leg.slice(0, complete + 1);
        if (complete < leg.length - 1) {
          const fraction = progress - complete;
          coordinates.push(
            leg[complete].map((value, axis) => value + (leg[complete + 1][axis] - value) * fraction),
          );
        }
        const shift = nearCenter(leg[0][1]) - leg[0][1];
        lines.push(coordinates.map(([latitude, longitude]) => [latitude, longitude + shift]));
      }
    }
    this._itineraryLine?.setLatLngs(lines);
    if (this._itineraryEndpoints) {
      const endpoints =
        available && this._itineraryLines
          ? [this._itinerary.entries[0].photo, this._itinerary.entries.at(-1).photo].map((photo) => [
              photo.latitude,
              nearCenter(photo.longitude),
            ])
          : [];
      this._itineraryEndpoints.forEach((marker, index) => {
        if (!endpoints.length) {
          this._map.removeLayer(marker);
          return;
        }
        marker.setLatLng(endpoints[index]);
        if (index === 1 && frame.count < this._itinerary.entries.length) {
          this._map.removeLayer(marker);
          return;
        }
        if (!this._map.hasLayer(marker)) {
          marker.addTo(this._map);
          const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
          title.textContent = index ? 'Last photo' : 'First photo';
          marker.getElement().append(title);
          marker.getElement().setAttribute('role', 'img');
          marker.getElement().setAttribute('aria-label', title.textContent);
        }
      });
    }
    this._updateItineraryControls();
  }

  _renderGrid(append = false) {
    const grid = this.shadowRoot.querySelector('.grid');
    if (!append) {
      this._observer.disconnect();
      grid.replaceChildren();
      this._queue = [];
    }
    const start = append ? grid.childElementCount : 0;
    for (const photo of this._results.slice(start, this._limit)) {
      const tile = document.createElement('button');
      tile.className = 'photo';
      tile.dataset.photo = photo.id;
      if (photo.id === this._linkedPhotoId) tile.setAttribute('data-linked', '');
      tile.title = this._settings.grid_caption ? photoCaption(photo, this._settings) : '';
      const wrap = document.createElement('span');
      wrap.className = 'image-wrap';
      const image = document.createElement('img');
      image.alt = photo.description || photo.filename;
      image.dataset.id = photo.id;
      image.dataset.version = photo.version;
      image.decoding = 'async';
      image.addEventListener('load', () =>
        image.toggleAttribute('data-portrait', image.naturalHeight > image.naturalWidth),
      );
      wrap.append(image);
      const caption = document.createElement('span');
      caption.className = 'caption';
      caption.textContent = tile.title;
      const date = document.createElement('time');
      date.textContent = photoDate(photo.taken, this._hass) || 'Undated';
      tile.append(wrap, caption, date);
      grid.append(tile);
      this._observer.observe(image);
    }
    this.shadowRoot.querySelector('.empty').hidden = this._results.length !== 0;
    this.shadowRoot.querySelector('.more').hidden = this._limit >= this._results.length;
  }

  async _drain() {
    while (this._queue.length && this._requests < 4 && this.isConnected) {
      const image = this._queue.shift();
      if (!image.isConnected) continue;
      const key = `${image.dataset.id}/${image.dataset.version}`;
      if (this._cache.has(key)) {
        image.src = this._cache.get(key);
        continue;
      }
      this._requests++;
      const epoch = this._epoch;
      this._hass
        .fetchWithAuth(`/api/photo_atlas/thumbnail/${key}`, { signal: this._abort.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error('Thumbnail unavailable');
          const blob = await response.blob();
          if (epoch !== this._epoch || !this.isConnected) return;
          const url = URL.createObjectURL(blob);
          if (this._cache.has(key)) URL.revokeObjectURL(this._cache.get(key));
          this._cache.set(key, url);
          if (image.isConnected) image.src = url;
          while (this._cache.size > 120) {
            const oldest = this._cache.keys().next().value;
            URL.revokeObjectURL(this._cache.get(oldest));
            this._cache.delete(oldest);
          }
        })
        .catch(() => {
          if (image.isConnected) image.alt = 'Preview unavailable';
        })
        .finally(() => {
          this._requests--;
          this._drain();
        });
    }
  }

  _ensureMap() {
    if (this._map) return;
    this._map = L.map(this.shadowRoot.querySelector('.map'), {
      zoomControl: true,
      attributionControl: true,
      maxZoom: 19,
      zoomSnap: 0,
      worldCopyJump: true,
    }).setView([25, 0], 2);
    const palette = getComputedStyle(this);
    this._heat = new PhotosHeatLayer([], {
      radius: 22,
      blur: 12,
      max: 12,
      maxZoom: 1,
      minOpacity: 0.42,
      gradient: {
        0.42: palette.getPropertyValue('--cp-heat-low').trim(),
        0.65: palette.getPropertyValue('--cp-heat-mid').trim(),
        0.85: palette.getPropertyValue('--cp-heat-warm').trim(),
        1: palette.getPropertyValue('--cp-heat-high').trim(),
      },
    }).addTo(this._map);
    this._markers = L.layerGroup().addTo(this._map);
    this._itineraryLine = L.polyline([], {
      color: palette.getPropertyValue('--cp-heat-low').trim(),
      weight: 2,
      opacity: 0.9,
      interactive: false,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(this._map);
    this._itineraryEndpoints = ['--cp-success', '--cp-danger'].map((token, index) =>
      L.circleMarker([0, 0], {
        radius: 6,
        weight: 2,
        color: palette.getPropertyValue('--cp-surface').trim(),
        fillColor: palette.getPropertyValue(token).trim(),
        fillOpacity: 1,
        opacity: 1,
        interactive: false,
        className: index ? 'itinerary-end' : 'itinerary-start',
      }),
    );
    this._map.on('dragstart zoomstart', () => this._pauseItinerary());
    this._map.on('moveend', () => this._drawMap());
    this._drawMap();
    const error = this.shadowRoot.querySelector('.map-error');
    this._retryAtlas = installPhotoMapChoice(
      this,
      this._map,
      () => this._hass,
      this.shadowRoot.querySelector('.map-actions'),
      () => {
        error.hidden = true;
      },
      () => {
        error.hidden = false;
      },
    );
    if (this._mapPhotos?.length) this._fitMap();
  }

  _fitMap() {
    if (!this._map || !this._mapPhotos?.length) return;
    const size = this._map.getSize();
    const coordinates = this._mapPhotos.map((photo) => [photo.latitude, photo.longitude]);
    if (this._itinerary?.duration) {
      const reference = this._itinerary.entries[0].photo.longitude;
      for (const coordinate of coordinates)
        coordinate[1] += 360 * Math.round((reference - coordinate[1]) / 360);
      for (const leg of this._itinerary.legs) {
        if (!leg.length) continue;
        const shift = 360 * Math.round((reference - leg[0][1]) / 360);
        coordinates.push(...leg.map(([latitude, longitude]) => [latitude, longitude + shift]));
      }
    }
    const bounds = L.latLngBounds(coordinates);
    const hasSpread = !bounds.getSouthWest().equals(bounds.getNorthEast(), 0);
    this._map.fitBounds(bounds, {
      padding: [size.x / 6, size.y / 6],
      maxZoom: hasSpread ? this._map.getMaxZoom() : Math.min(this._map.getMaxZoom(), 14 + Math.log2(4 / 3)),
      animate: false,
    });
  }

  _mapBounds() {
    const bounds = this._map.getBounds();
    const wrap = (value) => ((((value + 180) % 360) + 360) % 360) - 180;
    const longitude =
      bounds.getEast() - bounds.getWest() >= 360
        ? [-180, 180]
        : [wrap(bounds.getWest()), wrap(bounds.getEast())];
    return [longitude[0], bounds.getSouth(), longitude[1], bounds.getNorth()];
  }

  _drawMap() {
    if (!this._map || !this._clusters) return;
    this._markers.clearLayers();
    const bounds = this._mapBounds();
    const count = this._mapPhotos.reduce((total, photo) => total + Number(withinBounds(photo, bounds)), 0);
    const countNode = this.shadowRoot.querySelector('.area-count');
    const label = `${count.toLocaleString()} ${count === 1 ? 'photo' : 'photos'} in view`;
    if (countNode.textContent !== label) countNode.textContent = label;
    const center = this._map.getCenter().lng;
    const nearCenter = (longitude) => longitude + 360 * Math.round((center - longitude) / 360);
    this._drawItinerary();
    const partial = this._itinerary?.duration && this._itineraryProgress < 1;
    const clusters = partial
      ? new Supercluster({ radius: 56, maxZoom: 18 }).load(
          this._itinerary.entries
            .slice(0, itineraryFrame(this._itinerary, this._itineraryProgress).count)
            .map(({ photo }) => ({
              type: 'Feature',
              geometry: { type: 'Point', coordinates: [photo.longitude, photo.latitude] },
              properties: { photoId: photo.id },
            })),
        )
      : this._clusters;
    const features = this._itineraryPlaying
      ? []
      : clusters.getClusters(
          [bounds[0], Math.max(-85, bounds[1]), bounds[2], Math.min(85, bounds[3])],
          Math.min(18, Math.round(this._map.getZoom())),
        );
    for (const feature of features) {
      const clustered = feature.properties.cluster;
      const count = clustered ? feature.properties.point_count : 1;
      const title = `Show ${count} ${count === 1 ? 'photo' : 'photos'} at this location`;
      const marker = L.marker(
        [feature.geometry.coordinates[1], nearCenter(feature.geometry.coordinates[0])],
        {
          icon: L.divIcon({
            html: `<button type="button" class="heat-target" aria-label="${title}"></button>`,
            className: 'photo-marker',
            iconSize: [44, 44],
            iconAnchor: [22, 22],
          }),
          keyboard: false,
          title,
        },
      ).addTo(this._markers);
      marker.on('click', () => {
        this._pauseItinerary(false);
        const ids = clustered
          ? clusters.getLeaves(feature.properties.cluster_id, Infinity).map((item) => item.properties.photoId)
          : [feature.properties.photoId];
        this._filters.bounds = null;
        this._filters.selected = new Set(ids);
        this._renderResults();
      });
    }
    const linked = this._results?.find((photo) => photo.id === this._linkedPhotoId && hasLocation(photo));
    if (linked) {
      const marker = L.marker([linked.latitude, nearCenter(linked.longitude)], {
        icon: L.divIcon({
          html: '<button type="button" class="linked-photo-target" aria-label="Open linked photo" title="Open linked photo"></button>',
          className: 'linked-photo-marker',
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        }),
        keyboard: false,
        zIndexOffset: 1000,
      }).addTo(this._markers);
      marker.on('click', () =>
        this._openPhoto(
          this._results.findIndex((photo) => photo.id === linked.id),
          [...this.shadowRoot.querySelectorAll('.photo')].find((tile) => tile.dataset.photo === linked.id),
        ),
      );
    }
  }

  _openPhoto(index, opener) {
    if (index < 0) return;
    this._pauseItinerary();
    this._selection = [...this._results];
    this._index = index;
    this._opener = opener;
    this._root.inert = true;
    this._viewer.hidden = false;
    this._updateViewerDay();
    this._viewer.querySelector('[data-action="close"]').focus();
    this._showPhoto();
  }

  _clearViewerTap() {
    clearTimeout(this._viewerTapTimer);
    this._viewerTap = null;
  }

  _clearViewerGesture() {
    this._clearViewerTap();
    const pointers = [...this._viewerPointers.keys()];
    this._viewerPointers.clear();
    this._viewerPinch = null;
    for (const pointerId of pointers)
      if (this._viewer?.hasPointerCapture(pointerId)) this._viewer.releasePointerCapture(pointerId);
  }

  _insideViewerPhoto(event) {
    const frame = this._viewer.querySelector('.stage').getBoundingClientRect();
    return (
      event.clientX >= frame.left - 5 / 6 &&
      event.clientX <= frame.right + 5 / 6 &&
      event.clientY >= frame.top - 5 / 6 &&
      event.clientY <= frame.bottom + 5 / 6
    );
  }

  _boundViewerPan(scale, x, y) {
    const frame = this._viewer.querySelector('.stage');
    const width = this._image.naturalWidth,
      height = this._image.naturalHeight;
    const ratio = Math.min(frame.clientWidth / width, frame.clientHeight / height);
    const limitX = Math.max(0, (width * ratio * scale - frame.clientWidth) / (2 * scale));
    const limitY = Math.max(0, (height * ratio * scale - frame.clientHeight) / (2 * scale));
    return { x: Math.max(-limitX, Math.min(limitX, x)), y: Math.max(-limitY, Math.min(limitY, y)) };
  }

  _zoomViewerAt(scale, point, animate = false) {
    const frame = this._viewer.querySelector('.stage').getBoundingClientRect();
    this._panzoom?.zoom(scale, {
      force: true,
      animate,
      focal: {
        x: (point.clientX - frame.left - frame.width / 2) * scale,
        y: (point.clientY - frame.top - frame.height / 2) * scale,
      },
    });
  }

  _viewerSingleTap(inPhoto = true) {
    if (!this._viewerMapPanel.hidden) return;
    if ((this._panzoom?.getScale() ?? 1) > 1.000001) this._panzoom.reset({ animate: true });
    else if (this.frameOnly && !inPhoto) this._closeViewer();
  }

  _viewerDown(event) {
    if (
      (this.frameOnly && !this._viewerMapPanel.hidden) ||
      this._viewer.hidden ||
      this._viewerMapPanel.hasAttribute('data-expanded') ||
      event.button !== 0 ||
      event.target.closest('button,a,input,select,.viewer-map-panel')
    )
      return;
    event.preventDefault();
    clearTimeout(this._viewerTapTimer);
    this._viewerPointers.set(event.pointerId, {
      event,
      x: event.clientX,
      y: event.clientY,
      time: Date.now(),
      moved: false,
      multiple: false,
      inPhoto: this._insideViewerPhoto(event),
      navigation: (this._panzoom?.getScale() ?? 1) <= 1.000001,
    });
    if (this._viewerPointers.size > 1) {
      this._clearViewerTap();
      for (const pointer of this._viewerPointers.values()) pointer.multiple = true;
    }
    this._viewer.setPointerCapture(event.pointerId);
    if (this._viewerPointers.size === 2) {
      const [first, second] = [...this._viewerPointers.values()].map((pointer) => pointer.event);
      this._viewerPinch = {
        ids: [first.pointerId, second.pointerId],
        scale: this._panzoom?.getScale() ?? 1,
        distance: Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY),
        clientX: (first.clientX + second.clientX) / 2,
        clientY: (first.clientY + second.clientY) / 2,
      };
    }
  }

  _viewerMove(event) {
    const pointer = this._viewerPointers.get(event.pointerId);
    if (!pointer) return;
    const previous = pointer.event;
    pointer.event = event;
    if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) >= 12) {
      pointer.moved = true;
      this._clearViewerTap();
    }
    event.preventDefault();
    if (!this._panzoom || !this._viewerMapPanel.hidden) return;
    if (this._viewerPinch) {
      const [first, second] = this._viewerPinch.ids.map((id) => this._viewerPointers.get(id)?.event);
      if (!first || !second || !this._viewerPinch.distance) return;
      const distance = Math.hypot(second.clientX - first.clientX, second.clientY - first.clientY);
      this._zoomViewerAt(
        Math.max(1, Math.min(4, (this._viewerPinch.scale * distance) / this._viewerPinch.distance)),
        this._viewerPinch,
      );
    } else if (this._viewerPointers.size === 1 && this._panzoom.getScale() > 1.000001) {
      const scale = this._panzoom.getScale(),
        pan = this._panzoom.getPan();
      const bounded = this._boundViewerPan(
        scale,
        pan.x + (event.clientX - previous.clientX) / scale,
        pan.y + (event.clientY - previous.clientY) / scale,
      );
      this._panzoom.pan(bounded.x, bounded.y, { force: true, animate: false });
    }
  }

  _viewerUp(event, cancelled = false) {
    const pointer = this._viewerPointers.get(event.pointerId);
    if (!pointer) return;
    const deltaX = event.clientX - pointer.x,
      deltaY = event.clientY - pointer.y;
    const single = !cancelled && this._viewerPointers.size === 1 && !pointer.multiple;
    const swipe =
      !this._viewerMapPanel.hasAttribute('data-expanded') &&
      single &&
      pointer.navigation &&
      Math.abs(deltaX) > 70 &&
      Math.abs(deltaX) > Math.abs(deltaY);
    const tap =
      single && !pointer.moved && Date.now() - pointer.time <= 500 && Math.hypot(deltaX, deltaY) < 12;
    this._viewerPointers.delete(event.pointerId);
    if (this._viewerPointers.size < 2) this._viewerPinch = null;
    for (const remaining of this._viewerPointers.values()) remaining.multiple = true;
    if (this._viewer.hasPointerCapture(event.pointerId)) this._viewer.releasePointerCapture(event.pointerId);
    if (swipe) {
      this._clearViewerTap();
      this._step(deltaX < 0 ? 1 : -1);
      return;
    }
    if (!tap || !this._viewerMapPanel.hidden) {
      this._clearViewerTap();
      return;
    }
    const now = Date.now(),
      inPhoto = pointer.inPhoto || this._insideViewerPhoto(event),
      pending = this._viewerTap;
    if (
      pending &&
      now - pending.time <= 300 &&
      pending.type === event.pointerType &&
      Math.hypot(event.clientX - pending.x, event.clientY - pending.y) <= 40
    ) {
      this._clearViewerTap();
      if (pending.inPhoto && inPhoto && (this._panzoom?.getScale() ?? 1) <= 1.000001)
        this._zoomViewerAt(4, event, true);
      else this._viewerSingleTap();
      return;
    }
    if (pending) {
      this._clearViewerTap();
      this._viewerSingleTap();
      if (this._viewer.hidden) return;
    }
    this._viewerTap = { x: event.clientX, y: event.clientY, type: event.pointerType, time: now, inPhoto };
    this._viewerTapTimer = setTimeout(() => {
      this._viewerTap = null;
      this._viewerSingleTap(inPhoto);
    }, 300);
  }

  _closeViewer() {
    const returning = this._viewer && !this._viewer.hidden && this.isConnected;
    this._viewerEpoch++;
    this._clearViewerGesture();
    this._closeViewerMap();
    this._panzoom?.destroy();
    this._panzoom = null;
    this._clearOriginal();
    if (this._viewer) this._viewer.hidden = true;
    if (this._root) this._root.inert = false;
    const opener = this._opener?.isConnected
      ? this._opener
      : [...this.shadowRoot.querySelectorAll('.photo')].find(
          (node) => node.dataset.photo === this._opener?.dataset.photo,
        );
    if (returning && this.frameOnly) this._frameController?.resume();
    if (returning) opener?.focus({ preventScroll: true });
  }

  _openViewerMap() {
    const photo = this._selection?.[this._index];
    if (this._viewer.hidden || !this._settings.maps || !hasLocation(photo) || !this._viewerMapPanel.hidden)
      return;
    this._clearViewerGesture();
    this._viewerMapPanel.hidden = false;
    this._viewer.querySelector('.location-caption').setAttribute('aria-expanded', 'true');
    this._viewerMapCoordinates = [photo.latitude, photo.longitude];
    const map = (this._viewerMap = L.map(this._viewerMapPanel.querySelector('.viewer-map-canvas'), {
      zoomControl: true,
      attributionControl: true,
      maxZoom: 19,
      scrollWheelZoom: true,
      touchZoom: true,
      dragging: true,
    }).setView(this._viewerMapCoordinates, 15));
    map.on('zoomstart', () => {
      if (this._viewerMap === map) this._viewerMapZooming = true;
    });
    map.on('zoomend', () => {
      if (this._viewerMap !== map) return;
      this._viewerMapZooming = false;
      if (this._viewerMapRecenterPending) this._centerViewerMap();
    });
    this._viewerMapMarker = L.marker(this._viewerMapCoordinates, {
      icon: L.divIcon({
        className: 'viewer-photo-pin',
        html: '<span></span>',
        iconSize: [24, 32],
        iconAnchor: [12, 30],
      }),
      title: 'Photo location',
      alt: 'Photo location',
      keyboard: true,
    }).addTo(map);
    this._viewerMapMarker.bindTooltip('Photo location', { direction: 'top', offset: [0, -28] });
    this._viewerMapStatus('Loading map...');
    this._viewerMapPanel.querySelector('[data-action="map-center"]').focus({ preventScroll: true });
    installPhotoMapChoice(
      this,
      map,
      () => this._hass,
      this._viewerMapPanel.querySelector('.viewer-map-layers'),
      () => this._viewerMapStatus(''),
      () => this._viewerMapStatus('Atlas unavailable', true),
    );
  }

  _centerViewerMap() {
    if (!this._viewerMap) return;
    this._viewerMapRecenterPending = this._viewerMapZooming;
    if (!this._viewerMapRecenterPending)
      this._viewerMap.setView(this._viewerMapCoordinates, 15, { animate: false });
  }

  _viewerMapStatus(text, retry = false, tileError = false) {
    const status = this._viewerMapPanel.querySelector('.viewer-map-status');
    status.hidden = !text;
    status.querySelector('span').textContent = text;
    status.querySelector('button').hidden = !retry;
    status.classList.toggle('tile-error', tileError);
  }

  _closeViewerMap(restoreFocus = false) {
    this._viewerMap?.remove();
    this._viewerMap = this._viewerMapMarker = this._viewerMapCoordinates = null;
    this._viewerMapZooming = this._viewerMapRecenterPending = false;
    if (!this._viewerMapPanel) return;
    this._viewerMapPanel.hidden = true;
    this._viewer.querySelector('header [data-action="close"]').disabled = false;
    this._viewer.querySelector('.hearts').disabled = false;
    this._viewer.querySelector('.viewer-day select').disabled = false;
    this._viewerMapPanel.removeAttribute('data-expanded');
    const expand = this._viewerMapPanel.querySelector('[data-action="map-expand"]');
    expand.title = 'Expand map';
    expand.setAttribute('aria-label', expand.title);
    expand.setAttribute('aria-expanded', 'false');
    expand.innerHTML = icon('map-expand');
    const opener = this._viewer.querySelector('.location-caption');
    opener.setAttribute('aria-expanded', 'false');
    if (restoreFocus && !opener.hidden) opener.focus({ preventScroll: true });
  }

  _clearOriginal() {
    this._photoAbort?.abort();
    this._photoAbort = null;
    this._image?.removeAttribute('src');
    if (this._originalUrl) URL.revokeObjectURL(this._originalUrl);
    this._originalUrl = null;
  }

  _layoutViewerCaption() {
    if (!this._viewer || this._viewer.hidden) return;
    const opener = this._viewer.querySelector('.location-caption');
    if (opener.hidden) return;
    const description = this._viewer.querySelector('.viewer-description p').getBoundingClientRect();
    const date = this._viewer.querySelector('time').getBoundingClientRect();
    opener.style.width = `${description.width}px`;
    opener.style.height = `${description.height}px`;
    opener.style.setProperty(
      '--location-hit-width',
      `${Math.max(description.width, date.right - description.left) + 16}px`,
    );
    opener.style.setProperty(
      '--location-hit-height',
      `${Math.max(description.height, date.bottom - description.top) + 20}px`,
    );
  }

  _step(direction) {
    const index = this._index + direction;
    if (index < 0 || index >= this._selection.length) return;
    this._index = index;
    this._showPhoto();
  }

  async _showPhoto() {
    const epoch = ++this._viewerEpoch;
    this._clearViewerGesture();
    const photo = this._selection[this._index];
    this._showHearts(photo.id);
    this._closeViewerMap();
    this._panzoom?.destroy();
    this._panzoom = null;
    this._clearOriginal();
    const controller = (this._photoAbort = new AbortController());
    this._image.style.visibility = 'hidden';
    this._image.style.transform = '';
    this._image.alt = photo.description || photo.filename;
    const caption = this._viewer.querySelector('.viewer-description');
    const fields = this._settings.detail_fields;
    const description = fields.includes('Description') ? photoCaption(photo, this._settings) : '';
    const located = fields.includes('Map shortcut') && this._settings.maps && hasLocation(photo);
    caption.querySelector('p').textContent = description;
    caption.toggleAttribute('data-located', located);
    caption.querySelector('.location-text').textContent = description || 'Show on map';
    const date = caption.querySelector('time');
    date.textContent = detailDate(photo, this.hass, fields);
    date.dateTime = photo.taken || '';
    date.hidden = !date.textContent;
    const settings = caption.querySelector('.gallery-camera-settings');
    settings.replaceChildren();
    settings.hidden = true;
    this._viewer.querySelector('.viewer-position').textContent =
      `${this._index + 1} / ${this._selection.length}`;
    this._viewer.querySelector('[data-action="map"]').hidden = !located;
    this._layoutViewerCaption();
    const message = this._viewer.querySelector('.viewer-message');
    message.hidden = false;
    message.textContent = 'Loading photo...';
    try {
      const original = await fetchOriginal(this._hass, photo, controller.signal);
      if (epoch !== this._viewerEpoch || !this.isConnected) return;
      const metadata = parse(original, {
        pick: [
          'FNumber',
          'ExposureTime',
          'ISO',
          'ExposureCompensation',
          'Make',
          'Model',
          'LensModel',
          'FocalLength',
        ],
        translateValues: false,
      }).catch(() => null);
      this._originalUrl = URL.createObjectURL(original);
      this._image.src = this._originalUrl;
      await this._image.decode();
      if (epoch !== this._viewerEpoch || !this.isConnected) return;
      message.hidden = true;
      this._image.style.visibility = 'visible';
      this._panzoom = Panzoom(this._image, {
        noBind: true,
        maxScale: 4,
        minScale: 1,
        cursor: 'default',
        duration: 220,
        easing: 'ease-in-out',
        setTransform: (element, { scale, x, y }) => {
          if (epoch !== this._viewerEpoch || !this.isConnected) return;
          const bounded = this._boundViewerPan(scale, x, y);
          element.style.transform = `scale(${scale}) translate(${bounded.x}px, ${bounded.y}px)`;
        },
      });
      const exif = await metadata;
      if (epoch !== this._viewerEpoch || !this.isConnected) return;
      const exposure = formatGalleryCameraSettings({
        aperture: exif?.FNumber,
        shutter: exif?.ExposureTime,
        iso: exif?.ISO,
        exposureBias: exif?.ExposureCompensation ?? '',
      });
      const text = [
        fields.includes('Camera settings') && exposure,
        fields.includes('Camera make') && exif?.Make,
        fields.includes('Camera model') && exif?.Model,
        fields.includes('Lens') && exif?.LensModel,
        fields.includes('Focal length') && Number(exif?.FocalLength) > 0 && exif.FocalLength + ' mm',
        fields.includes('Filename') && photo.filename !== description && photo.filename,
      ]
        .filter(Boolean)
        .join(' · ');
      if (text.startsWith('f/')) {
        const prefix = document.createElement('i');
        prefix.textContent = 'f';
        settings.replaceChildren(prefix, text.slice(1));
      } else settings.textContent = text;
      settings.hidden = !text;
      this._layoutViewerCaption();
    } catch {
      if (epoch !== this._viewerEpoch) return;
      message.textContent = 'Photo unavailable';
      const retry = document.createElement('button');
      retry.textContent = 'Retry';
      retry.onclick = () => this._showPhoto();
      message.append(document.createElement('br'), retry);
    }
  }

  _key(event) {
    if (this._viewer.hidden) return;
    if (event.target.closest('.viewer-day select') && event.key !== 'Tab') return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this._viewerMapPanel.hidden ? this._closeViewer() : this._closeViewerMap(true);
    }
    const inMap = Boolean(event.target.closest('.viewer-map-panel'));
    if (!inMap && event.key === 'ArrowRight') {
      event.preventDefault();
      this._step(1);
    }
    if (!inMap && event.key === 'ArrowLeft') {
      event.preventDefault();
      this._step(-1);
    }
    if (event.key === 'Tab') {
      const controls = [
        ...this._viewer.querySelectorAll(
          'button:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]',
        ),
      ].filter((node) => node.getClientRects().length);
      const index = controls.indexOf(this.shadowRoot.activeElement);
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        controls.at(-1).focus();
      } else if (!event.shiftKey && index === controls.length - 1) {
        event.preventDefault();
        controls[0].focus();
      }
    }
  }
}

if (!customElements.get('photo-atlas-panel')) customElements.define('photo-atlas-panel', PhotoAtlasPanel);
export { startFrame };
