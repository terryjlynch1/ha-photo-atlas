export function installPhotoHearts(button, getHass) {
  let photoId;
  let count;
  const show = (value, label) => {
    button.textContent = `\u2665 ${value}`;
    button.title = label;
    button.setAttribute('aria-label', label);
  };
  const request = async (add) => {
    const key = photoId;
    if (!key) return;
    try {
      const result = await getHass().callWS({ type: 'photo_atlas/hearts', photo_id: key, add });
      if (photoId !== key) return;
      if (!Number.isSafeInteger(result?.count) || result.count < 0) throw new Error('Invalid heart count');
      // The initial read and rapid taps can finish out of order.
      count = Math.max(count, result.count);
      show(count, `Add a heart. ${count} ${count === 1 ? 'heart' : 'hearts'}`);
    } catch (error) {
      console.warn('Photo heart request failed', error);
      if (photoId === key) show('!', add ? 'Heart not confirmed' : 'Count unavailable. Tap to add a heart');
    }
  };
  button.setAttribute('aria-live', 'polite');
  button.addEventListener('click', () => request(true));
  return (key) => {
    photoId = key;
    count = 0;
    button.hidden = !key;
    if (!key) return;
    show('...', 'Add a heart. Loading count');
    request(false);
  };
}
