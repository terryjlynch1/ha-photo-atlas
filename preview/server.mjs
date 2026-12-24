import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function preview(port = 0) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    // Only the demo and built modules are public. Never serve the repository root.
    let file;
    if (/^\/(photo-atlas|dashboard)?$/.test(url.pathname)) file = 'index.html';
    if (url.pathname === '/demo.mjs') file = 'demo.mjs';
    if (/^\/photo_atlas_static\/[a-zA-Z0-9_-]+\.js$/.test(url.pathname)) {
      file = '../custom_components/photo_atlas/frontend/' + url.pathname.split('/').pop();
    }
    try {
      if (!file) throw Error();
      const data = await readFile(new URL(file, import.meta.url));
      res.writeHead(200, {
        'Content-Type': file.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript',
        'Cache-Control': 'no-store',
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =>
      resolve({ server, url: 'http://127.0.0.1:' + server.address().port }),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await preview(Number(process.env.PORT || 4173));
  console.log('Preview ' + url + '/photo-atlas   Dashboard ' + url + '/dashboard');
}
