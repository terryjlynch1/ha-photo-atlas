import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choosePhotos, photoKey, preferenceKey } from '../frontend/src/collections.mjs';
const a = { id: 'a', version: '1', folders: ['A', 'sub'] },
  b = { id: 'b', version: '1', folders: ['B'] };
const state = {
  default: 'family',
  lists: [
    { id: 'family', mode: 'photos', members: [photoKey(a)] },
    { id: 'trips', mode: 'folders', members: ['A'] },
    { id: 'everything', mode: 'all' },
  ],
};
test('two displays follow shared edits independently without changing the gallery', () => {
  const items = [a, b];
  const s = structuredClone(state);
  assert.deepEqual(choosePhotos(items, s, ''), [a]);
  s.lists[0].members.push(photoKey(b));
  assert.deepEqual(choosePhotos(items, s, ''), [a, b]);
  assert.deepEqual(choosePhotos(items, s, 'trips'), [a]);
  s.default = 'everything';
  assert.deepEqual(choosePhotos(items, s, ''), items);
  assert.deepEqual(choosePhotos(items, s, 'trips'), [a]);
  assert.notEqual(preferenceKey({ user: { id: '1' } }), preferenceKey({ user: { id: '2' } }));
});
test('folder and all modes grow, individual choices exclude replacements and missing selections stop', () => {
  const next = { ...a, id: 'c' };
  const items = [{ ...a, version: '2' }, b, next];
  assert.deepEqual(choosePhotos(items, undefined, ''), []);
  assert.equal(choosePhotos(items, state, 'trips').length, 2);
  assert.equal(choosePhotos(items, state, 'everything').length, 3);
  for (const id of [null, 'deleted', '', 'family']) assert.deepEqual(choosePhotos(items, state, id), []);
  assert.deepEqual(choosePhotos([a, b], { ...state, default: null }, ''), []);
});
