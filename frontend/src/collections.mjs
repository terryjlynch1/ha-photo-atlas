export const photoKey = (photo) => photo.id + ':' + photo.version;
export const preferenceKey = (hass) => 'photo-atlas:collection:' + hass.user.id;
export function selection(hass) {
  try {
    return localStorage.getItem(preferenceKey(hass)) || '';
  } catch {
    return null;
  }
}
export function choosePhotos(items, state, choice) {
  if (!state) return items.filter((p) => p.frame); // Legacy preview and development fixtures.
  if (choice === null) return [];
  const row = state.lists.find((c) => c.id === (choice || state.default));
  if (!row) return [];
  if (row.mode === 'all') return [...items];
  const selected = new Set(row.members);
  if (row.mode === 'photos') return items.filter((p) => selected.has(photoKey(p)));
  if (row.mode === 'folders') return items.filter((p) => p.folders?.some((key) => selected.has(key)));
  return [];
}

export function fillPicker(picker, hass, state) {
  const chosen = selection(hass);
  const household = state.lists.find((c) => c.id === state.default);
  picker.replaceChildren(
    new Option('Household · ' + (household?.name || 'No default'), ''),
    ...state.lists.map((c) => new Option(c.name, c.id)),
  );
  if (chosen && !state.lists.some((c) => c.id === chosen))
    picker.add(new Option('Collection unavailable', chosen));
  picker.value = chosen || '';
  picker.disabled = chosen === null;
}
