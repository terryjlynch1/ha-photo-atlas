export function installPhotoMapChoice(map, getHass, toolbar, ready, unavailable) {
  let cancel;
  map.once('unload', () => cancel?.());
  async function load() {
    cancel?.();
    const controller = new AbortController();
    let layer, removeControls;
    cancel = () => {
      controller.abort();
      clearTimeout(timer);
      removeControls?.();
      if (layer && map.hasLayer(layer) && map.getPane('tilePane')?.isConnected) {
        if (!layer.getMaplibreMap()) layer.onRemove = () => layer.getContainer()?.remove();
        map.removeLayer(layer);
      }
    };
    const failed = (error) => {
      if (controller.signal.aborted) return;
      cancel();
      console.warn('Atlas unavailable', error);
      unavailable();
    };
    const timer = setTimeout(() => failed(new Error('Atlas timed out')), 20000);
    try {
      if (!window.WebGL2RenderingContext) throw new Error('WebGL 2 unavailable');
      const renderer = await import('./atlas.mjs');
      if (controller.signal.aborted) return;
      layer = await renderer.englishLayer(controller.signal, getHass);
      if (controller.signal.aborted) return;
      layer.addTo(map);
      Object.assign(layer.getContainer().style, {
        position: 'relative',
        overflow: 'hidden',
        pointerEvents: 'none',
      });
      const gl = layer.getMaplibreMap();
      Object.assign(gl.getCanvas().style, { position: 'absolute', left: '0', top: '0' });
      gl.on('error', (event) => {
        if (!gl.isStyleLoaded() && !event.sourceId) failed(event.error);
        else console.warn('Atlas asset unavailable', event.error);
      });
      gl.once('load', () => {
        if (controller.signal.aborted) return;
        clearTimeout(timer);
        removeControls = renderer.detailControls(
          gl,
          toolbar,
          layer.atlasPlaces,
          map.zoomControl.getContainer(),
        );
        ready();
      });
    } catch (error) {
      failed(error);
    }
  }
  load();
  return load;
}
