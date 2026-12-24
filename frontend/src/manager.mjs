import { photoKey } from './collections.mjs';

export function manageCollections(host) {
  if (!host.hass.user.is_admin || !host._playback) return;
  const state = host._playback;
  const dialog = document.createElement('dialog');
  dialog.className = 'preferences';
  dialog.setAttribute('aria-label', 'Show on frame');
  dialog.innerHTML = `<header><strong>Show on frame</strong><button aria-label="Close collections">✕</button></header>
  <p>Collections control playback. Everyone signed in can browse the full library.</p>
  <label>Collection<select name="collection"><option value="">New collection</option></select></label>
  <label>Name<input name="label" maxlength="64" placeholder="Family"></label>
  <label>Include<select name="mode"><option value="photos">Individual photos</option><option value="folders">Folders and subfolders</option><option value="all">All photos</option></select></label>
  <section><div class="actions"><button class="include">Add results</button><button class="clear">Clear selection</button></div>
  <p class="count"></p><div class="choices"></div><button class="more-items">Load more</button></section>
  <label><input type="checkbox" name="default"> Household default</label>
  <p role="status"></p><div class="actions"><button class="delete">Delete</button><button class="save">Save collection</button></div>`;
  const get = (selector) => dialog.querySelector(selector);
  const list = get('[name=collection]'),
    mode = get('[name=mode]'),
    name = get('[name=label]'),
    defaultBox = get('[name=default]'),
    choices = get('.choices'),
    status = get('[role=status]');
  for (const row of state.lists) list.add(new Option(row.name, row.id));
  const folders = new Map();
  for (const p of host._photos)
    p.folders?.forEach((key, i) =>
      folders.set(key, p.folder_labels?.slice(0, i + 1).join(' › ') || p.folder),
    );
  const labels = [...folders].sort((a, b) => a[1].localeCompare(b[1]));
  let sets, limit;
  const update = () => {
    get('.count').textContent = sets[mode.value]?.size + ' selected · includes any offline selections';
  };
  function render() {
    const photos = mode.value === 'photos';
    get('section').hidden = mode.value === 'all';
    get('.include').hidden = !photos;
    get('.include').textContent = 'Add all ' + host._results.length + ' results';
    choices.replaceChildren();
    if (mode.value === 'all') return;
    update();
    const rows = photos ? host._results : labels;
    const set = sets[mode.value];
    for (const item of rows.slice(0, limit)) {
      const key = photos ? photoKey(item) : item[0];
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = set.has(key);
      input.onchange = () => {
        if (input.checked) set.add(key);
        else set.delete(key);
        update();
      };
      label.append(input);
      if (photos) {
        const image = new Image(60, 44);
        image.alt = '';
        image.dataset.id = item.id;
        image.dataset.version = item.version;
        label.append(image);
        host._queue.push(image);
      }
      label.append(
        document.createTextNode(
          photos
            ? [item.description, item.filename, item.taken?.slice(0, 10)].filter(Boolean).join(' · ')
            : item[1],
        ),
      );
      choices.append(label);
    }
    host._drain();
    get('.more-items').hidden = rows.length <= limit;
  }
  function edit() {
    const row = state.lists.find((r) => r.id === list.value);
    mode.value = row?.mode || 'photos';
    name.value = row?.name || '';
    defaultBox.checked = !!row && state.default === row.id;
    defaultBox.disabled = defaultBox.checked;
    sets = { photos: new Set(), folders: new Set() };
    if (row && row.mode !== 'all') sets[row.mode] = new Set(row.members);
    get('.delete').hidden = !row;
    status.textContent = '';
    limit = 40;
    render();
  }
  async function save(action) {
    if (action === 'delete' && !window.confirm('Delete this collection? Screens using it will pause.'))
      return;
    get('.save').disabled = get('.delete').disabled = true;
    try {
      const message = { type: 'photo_atlas/collection', action, revision: state.revision };
      if (list.value) message.key = list.value;
      if (action === 'save')
        Object.assign(message, {
          name: name.value,
          mode: mode.value,
          members: [...(sets[mode.value] || [])],
          make_default: defaultBox.checked,
        });
      host._playback = await host.hass.callWS(message);
      dialog.close();
      window.dispatchEvent(new Event('photo-atlas-collections'));
    } catch (error) {
      status.textContent = error.message || 'Could not save. Refresh Photos and retry.';
    } finally {
      get('.save').disabled = get('.delete').disabled = false;
    }
  }
  list.onchange = edit;
  mode.onchange = () => {
    limit = 40;
    render();
  };
  get('.include').onclick = () => {
    for (const p of host._results) sets.photos.add(photoKey(p));
    render();
  };
  get('.clear').onclick = () => {
    sets[mode.value].clear();
    render();
  };
  get('.more-items').onclick = () => {
    limit += 40;
    render();
  };
  get('.save').onclick = () => save('save');
  get('.delete').onclick = () => save('delete');
  get('header button').onclick = () => dialog.close();
  for (const type of ['input', 'keydown', 'click'])
    dialog.addEventListener(type, (event) => event.stopPropagation());
  dialog.onclose = () => dialog.remove();
  host.shadowRoot.append(dialog);
  dialog.showModal();
  edit();
}
