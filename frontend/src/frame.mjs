import { caption, displaySettings } from './display.mjs';
import { selection, preferenceKey, choosePhotos } from './collections.mjs';
import { loadCatalogue } from './model.mjs';
import { localeFor, photoDate, timeOptions, fetchOriginal, openAlbum } from './common.mjs';
import css from './frame.css';
import Panzoom from '@panzoom/panzoom';

// The modal lives outside the dashboard layout. Closing it preserves the underlying view.
export function startFrame(owner) {
  if (document.querySelector('dialog[data-photo-atlas]') || !owner.isConnected) return;
  const dialog = document.createElement('dialog');
  dialog.dataset.photoAtlas = '';
  dialog.setAttribute('aria-label', 'Photo Atlas slideshow');
  dialog.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;margin:0;border:none;background:#111';
  const frame = document.createElement('photo-atlas-panel');
  frame.frameOnly = true;
  frame.setAttribute('frame-only', '');
  frame.hass = owner.hass;
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const close = () => {
    if (signal.aborted) return;
    lifetime.abort();
    dialog.close();
    dialog.remove();
    owner.closeFrame = null;
    window.dispatchEvent(new Event('photo-atlas-closed'));
  };
  owner.closeFrame = frame.closeFrame = close;
  dialog.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      close();
    },
    { signal },
  );
  for (const type of ['popstate', 'location-changed', 'pagehide'])
    window.addEventListener(type, close, { signal });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) close();
    },
    { signal },
  );
  dialog.append(frame);
  document.body.append(dialog);
  dialog.showModal();
  frame.shadowRoot.querySelector('.frame')?.focus({ preventScroll: true });
}

export function mountFrame(host, { signal }) {
  const root = host.shadowRoot;
  const surface = document.createElement('section');
  surface.className = 'frame';
  surface.tabIndex = 0;
  surface.innerHTML = [
    '<style>' + css + '</style><div class="shade"></div>',
    '<div class="clock"><strong></strong><span></span></div>',
    '<div class="caption"><span></span><small></small></div>',
    '<div class="notice" role="status">Opening frame…</div>',
    '<nav aria-label="Slideshow controls"><button data-do="previous" aria-label="Previous photo">←</button>',
    '<button data-do="pause">Pause</button><button data-do="next" aria-label="Next photo">→</button>',
    '<button data-do="detail">View</button><button data-do="album">Photos</button>',
    '<button data-do="exit" aria-label="Exit frame">✕</button></nav>',
  ].join('');
  root.append(surface);
  const get = (selector) => surface.querySelector(selector);
  const nav = get('nav'),
    notice = get('.notice');
  const jump = document.createElement('button');
  jump.textContent = 'Go to photo';
  jump.className = 'jump';
  host._viewer.querySelector('.spacer').after(jump);
  let playlist = [],
    index = -1,
    current,
    paused = false,
    slideTimer,
    returnTimer,
    hideTimer,
    hold,
    tap;
  let selectionRevision,
    choice,
    revision,
    refreshTimer,
    job,
    sourceUrl,
    zoom,
    epoch = 0,
    first,
    zoomed = false;
  const pointers = new Map();
  const listen = (target, type, fn) => target.addEventListener(type, fn, { signal });
  const settings = () => host._settings;
  const viewing = () => !host._viewer.hidden;
  const clock = () => {
    const now = new Date(),
      locale = localeFor(host.hass);
    const zone = host.hass.locale?.time_zone === 'local' ? undefined : host.hass.config?.time_zone;
    get('.clock strong').textContent = now.toLocaleTimeString(locale, {
      ...timeOptions(host.hass),
      timeZone: zone,
    });
    get('.clock span').textContent = now.toLocaleDateString(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: zone,
    });
  };
  clock();
  const clockTimer = setInterval(clock, 1000);
  function controls(show = true) {
    nav.hidden = !show;
    clearTimeout(hideTimer);
    if (show && current)
      hideTimer = setTimeout(() => {
        nav.hidden = true;
      }, 6000);
  }
  function schedule() {
    clearTimeout(slideTimer);
    if (!paused && !viewing() && !zoomed && !pointers.size && playlist.length > 1) {
      slideTimer = setTimeout(() => {
        slideTimer = null;
        show(index + 1);
      }, settings().slide_seconds * 1000);
    }
  }
  function activity() {
    clearTimeout(returnTimer);
    if (!viewing() || host._holds.size || pointers.size) return;
    returnTimer = setTimeout(() => host._closeViewer(), settings().gallery_seconds * 1000);
  }
  function resume() {
    surface.hidden = false;
    surface.focus({ preventScroll: true });
    controls(false);
    clearTimeout(returnTimer);
    schedule();
  }
  function openCurrent() {
    if (!current || viewing()) return;
    clearTimeout(slideTimer);
    clearTimeout(tap);
    tap = null;
    job?.abort();
    epoch++;
    surface.hidden = true;
    host._results = [current];
    host._openPhoto(0, surface);
    activity();
  }
  function album() {
    const id = current?.id;
    host.closeFrame();
    openAlbum(id);
  }
  function resetZoom() {
    clearTimeout(returnTimer);
    zoom?.reset({ animate: false });
    zoomed = false;
    surface.classList.remove('zoomed');
    schedule();
  }
  async function show(next, skipped = 0) {
    if (!playlist.length || viewing() || signal.aborted) return;
    const token = ++epoch;
    job?.abort();
    job = new AbortController();
    clearTimeout(slideTimer);
    const position = (next + playlist.length) % playlist.length;
    const photo = playlist[position];
    let url;
    try {
      const blob = await fetchOriginal(host.hass, photo, job.signal);
      if (token !== epoch || signal.aborted) return;
      url = URL.createObjectURL(blob);
      const img = new Image();
      img.className = 'slide';
      img.src = url;
      img.alt = photo.description || photo.filename;
      await img.decode();
      if (token !== epoch || signal.aborted || viewing()) return;
      img.style.objectFit =
        settings().landscape_cover && img.naturalWidth >= img.naturalHeight ? 'cover' : 'contain';
      const previous = get('.slide:not(.outgoing)'),
        previousUrl = sourceUrl;
      zoom?.destroy();
      // Paint the incoming image above the old one, below the clock and controls.
      get('.shade').before(img);
      if (previous) {
        previous.className = 'slide outgoing';
        const release = () => {
          previous.remove();
          URL.revokeObjectURL(previousUrl);
        };
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) release();
        else setTimeout(release, 750);
      }
      sourceUrl = url;
      url = null;
      current = photo;
      index = position;
      zoom = Panzoom(img, { noBind: true, maxScale: 4, minScale: 1, cursor: 'default', contain: 'outside' });
      notice.textContent = '';
      get('.caption span').textContent = settings().frame_caption ? caption(photo, settings()) : '';
      get('.caption small').textContent = settings().frame_date ? photoDate(photo.taken, host.hass) : '';
      get('.clock').hidden = !settings().show_clock;
      controls(false);
      schedule();
    } catch {
      if (token !== epoch || signal.aborted) return;
      if (skipped + 1 < Math.min(playlist.length, 5)) return show(position + 1, skipped + 1);
      notice.textContent = 'Photos unavailable. Retrying shortly.';
      controls();
      slideTimer = setTimeout(() => show(position + 1), 15000);
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  }
  function clearSlide() {
    clearTimeout(slideTimer);
    playlist = [];
    current = null;
    surface.querySelectorAll('.slide').forEach((img) => img.remove());
    job?.abort();
    epoch++;
    zoom?.destroy();
    zoom = null;
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    sourceUrl = null;
    get('.caption span').textContent = get('.caption small').textContent = '';
    controls();
  }
  let loading = false;
  async function refresh() {
    if (loading || signal.aborted) return;
    loading = true;
    clearTimeout(refreshTimer);
    let delay = 300000;
    try {
      const result = await loadCatalogue(host.hass, () => !signal.aborted);
      if (signal.aborted) return;
      if (viewing() || zoomed || pointers.size) {
        delay = 15000;
        return;
      }
      const chosen = selection(host.hass);
      const unchanged =
        selectionRevision === result.playback?.revision &&
        choice === chosen &&
        revision === result.revision &&
        playlist.length &&
        host._settings.shuffle === result.settings.shuffle &&
        host._settings.slide_seconds === result.settings.slide_seconds;
      host._baseSettings = result.settings;
      host._settings = displaySettings(result.settings, host.hass);
      if (current) {
        get('.caption span').textContent = settings().frame_caption ? caption(current, settings()) : '';
        get('.caption small').textContent = settings().frame_date ? photoDate(current.taken, host.hass) : '';
      }
      get('.clock').hidden = !settings().show_clock;
      if (unchanged) {
        if (current && notice.textContent.startsWith('Library unavailable')) notice.textContent = '';
        return;
      }
      revision = result.revision;
      choice = chosen;
      selectionRevision = result.playback?.revision;
      const photos = choosePhotos(result.items, result.playback, choice);
      if (!photos.length) {
        notice.textContent = result.scanning
          ? 'Indexing photos…'
          : result.playback
            ? 'Playback paused. Collection empty or unavailable. Choose a collection on the dashboard card.'
            : 'No photos in the frame folder';
        clearSlide();
        delay = 15000;
        return;
      }
      if (settings().shuffle) {
        for (let i = photos.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [photos[i], photos[j]] = [photos[j], photos[i]];
        }
      } else
        photos.sort(
          (a, b) => (a.taken || '~').localeCompare(b.taken || '~') || a.filename.localeCompare(b.filename),
        );
      playlist = photos;
      index = photos.findIndex((item) => item.id === current?.id && item.version === current?.version);
      if (index < 0) {
        if (current) {
          clearSlide();
          playlist = photos;
        }
        await show(0);
      } else schedule();
    } catch {
      if (!signal.aborted) {
        clearSlide();
        notice.textContent = 'Library unavailable. Retrying shortly.';
        delay = 15000;
      }
    } finally {
      loading = false;
      if (!signal.aborted) refreshTimer = setTimeout(refresh, delay);
    }
  }
  function action(name) {
    clearTimeout(tap);
    tap = null;
    controls();
    if (name === 'exit') return host.closeFrame();
    if (name === 'album') return album();
    if (name === 'detail') return openCurrent();
    if (name === 'next' || name === 'previous') return show(index + (name === 'next' ? 1 : -1));
    if (name === 'pause') {
      paused = !paused;
      get('[data-do=pause]').textContent = paused ? 'Play' : 'Pause';
      schedule();
    }
  }
  listen(nav, 'click', (e) => action(e.target.closest('button')?.dataset.do));
  listen(jump, 'click', album);
  listen(surface, 'contextmenu', (event) => event.preventDefault());
  listen(surface, 'pointerdown', (event) => {
    if (event.button !== 0 || event.target.closest('nav')) return;
    surface.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
    clearTimeout(hold);
    clearTimeout(slideTimer);
    clearTimeout(returnTimer);
    if (pointers.size === 1) {
      first = event;
      if (!zoomed)
        hold = setTimeout(() => {
          first = null;
          openCurrent();
        }, 900);
    } else {
      first = null;
      clearTimeout(tap);
      tap = null;
      if (zoom) {
        zoomed = true;
        surface.classList.add('zoomed');
      }
    }
    zoom?.handleDown(event);
  });
  listen(surface, 'pointermove', (event) => {
    if (!pointers.has(event.pointerId)) return;
    if (first && Math.hypot(event.clientX - first.clientX, event.clientY - first.clientY) > 12)
      clearTimeout(hold);
    if (zoomed) zoom?.handleMove(event);
  });
  function release(event) {
    if (!pointers.delete(event.pointerId)) return;
    clearTimeout(hold);
    zoom?.handleUp(event);
    if (viewing()) {
      activity();
      return;
    }
    if (pointers.size) return;
    const dx = event.clientX - first?.clientX,
      dy = event.clientY - first?.clientY;
    if (event.type === 'pointerup' && first) {
      if (!zoomed && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) {
        clearTimeout(tap);
        tap = null;
        show(index + (dx < 0 ? 1 : -1));
        return;
      }
      if (Math.hypot(dx, dy) < 12) {
        if (tap) {
          clearTimeout(tap);
          tap = null;
          if (zoomed) resetZoom();
          else host.closeFrame();
          return;
        }
        tap = setTimeout(() => {
          tap = null;
          if (zoomed) zoom?.reset();
          else controls(nav.hidden);
          if (zoomed) returnTimer = setTimeout(resetZoom, 5000);
        }, 300);
      }
    }
    if (zoomed && zoom?.getScale() <= 1.001) returnTimer = setTimeout(resetZoom, 5000);
    schedule();
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(surface, event, release);
  listen(surface, 'keydown', (event) => {
    if (event.target.closest('button')) return;
    if (zoomed && event.key === 'Escape') {
      event.preventDefault();
      resetZoom();
      return;
    }
    if (zoomed) return;
    if (event.key === 'ArrowRight') action('next');
    if (event.key === 'ArrowLeft') action('previous');
    if (event.key === 'Enter') {
      event.preventDefault();
      action('detail');
    }
    if (event.key === ' ') {
      event.preventDefault();
      action('pause');
    }
    if (event.key === 'Tab') controls();
  });
  listen(window, 'storage', (event) => {
    if (!event.key || event.key === preferenceKey(host.hass)) host.closeFrame();
  });
  const checkTimer = setInterval(async () => {
    if (loading || signal.aborted || !selectionRevision || viewing()) return;
    try {
      const data = await host.hass.callWS({ type: 'photo_atlas/settings' });
      if (data.playback?.revision !== selectionRevision) refresh();
    } catch {
      refresh();
    }
  }, 30000);
  surface.focus();
  refresh();
  return {
    activity,
    resume,
    destroy() {
      job?.abort();
      zoom?.destroy();
      clearInterval(clockTimer);
      clearInterval(checkTimer);
      for (const timer of [refreshTimer, slideTimer, hideTimer, returnTimer, hold, tap]) clearTimeout(timer);
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    },
  };
}
