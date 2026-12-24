const { build } = require('esbuild');
const { readFile, writeFile, mkdir, readdir } = require('node:fs/promises');
const path = require('node:path');

async function main() {
  const root = 'custom_components/photo_atlas';
  const outdir = root + '/frontend';
  await mkdir(outdir, { recursive: true });
  const result = await build({
    entryPoints: ['frontend/src/card.mjs', 'frontend/src/panel.mjs'],
    outdir,
    bundle: true,
    splitting: true,
    format: 'esm',
    chunkNames: '[name]-[hash]',
    minify: true,
    metafile: true,
    legalComments: 'eof',
    target: 'es2022',
    loader: { '.css': 'text' },
    plugins: [
      {
        name: 'leaflet-heat-module',
        setup(build) {
          build.onLoad({ filter: /leaflet\.heat[\\/]dist[\\/]leaflet-heat\.js$/ }, async ({ path: file }) => {
            const code = await readFile(file, 'utf8');
            return {
              contents:
                "const L = require('leaflet'); const window = {};\n" +
                code +
                '\nconst simpleheat = window.simpleheat; module.exports = L.HeatLayer;',
              loader: 'js',
              resolveDir: path.dirname(file),
            };
          });
        },
      },
    ],
  });
  const emitted = new Set(Object.keys(result.metafile.outputs).map((p) => path.basename(p)));
  // Retire generated chunks only. Never delete arbitrary files from a working tree.
  for (const file of await readdir(outdir)) {
    if (/^(chunk|atlas)-[A-Z0-9]{8}\.js$/.test(file) && !emitted.has(file)) {
      await require('node:fs/promises').unlink(path.join(outdir, file));
    }
  }
  const used = new Set();
  for (const file of Object.keys(result.metafile.inputs)) {
    const match = file.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//);
    if (match) used.add(match[1]);
  }
  const notices = ['Photo Atlas third-party notices'];
  for (const directory of [...used].sort()) {
    const pkg = JSON.parse(await readFile(directory + '/package.json', 'utf8'));
    const filenames = (await readdir(directory)).filter((n) =>
      /^(MIT-)?(licen[sc]e|notice)(\..*)?$/i.test(n),
    );
    if (!filenames.length) throw Error('Missing license for ' + pkg.name);
    notices.push(pkg.name + ' ' + pkg.version);
    // The published Leaflet.heat file embeds simpleheat, invisible to esbuild's input graph.
    // Both copies in this version use the same author, year and two-clause licence.
    if (pkg.name === 'leaflet.heat') {
      const source = await readFile(directory + '/' + pkg.main, 'utf8');
      if (pkg.version !== '0.2.0' || !source.includes('github.com/mourner/simpleheat'))
        throw Error('Review bundled simpleheat notices before upgrading Leaflet.heat');
      notices.push(
        'Includes simpleheat (c) 2014, Vladimir Agafonkin · https://github.com/mourner/simpleheat',
      );
    }
    for (const name of filenames.sort())
      notices.push((await readFile(directory + '/' + name, 'utf8')).trim());
  }
  const apache = await readFile('node_modules/playwright/LICENSE', 'utf8');
  if (!apache.includes('Apache License')) throw Error('Apache licence unavailable');
  notices.push('Apache 2.0 terms for Material Design Icons', apache.trim());
  await writeFile(root + '/NOTICE.txt', notices.join('\n\n').replace(/\r\n/g, '\n') + '\n');
  console.log('Built ' + [...emitted].join(', ') + ' with ' + used.size + ' dependency notices.');
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
