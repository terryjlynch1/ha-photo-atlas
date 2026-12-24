export function localeFor(hass) {
  return hass.locale?.language || hass.language || navigator.language;
}

export function timeOptions(hass) {
  const pref = hass.locale?.time_format;
  return {
    hour: 'numeric',
    minute: '2-digit',
    ...(['12', '24'].includes(pref) ? { hour12: pref === '12' } : {}),
  };
}

export function photoDate(value, hass, withTime = false) {
  if (!value) return '';
  // EXIF capture times are wall times. Keep them on the photographer's day.
  return new Date(value + 'Z').toLocaleString(localeFor(hass), {
    year: 'numeric',
    month: withTime ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
    ...(withTime ? timeOptions(hass) : {}),
  });
}

export async function fetchOriginal(hass, photo, signal) {
  const response = await hass.fetchWithAuth('/api/photo_atlas/original/' + photo.id + '/' + photo.version, {
    signal,
  });
  if (!response.ok) throw new Error('Photo unavailable');
  return response.blob();
}

export function openAlbum(photoId) {
  const target = new URL('/photo-atlas', location.origin);
  if (photoId) target.searchParams.set('photo', photoId);
  const inPanel = location.pathname === target.pathname;
  history[inPanel ? 'replaceState' : 'pushState'](
    inPanel ? history.state : { photoAtlasReturn: true },
    '',
    target,
  );
  window.dispatchEvent(new Event('location-changed'));
}
