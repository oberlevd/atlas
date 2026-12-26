import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [{
    name: 'atlas-offline-shell',
    apply: 'build',
    generateBundle(_options, bundle) {
      const worker = readFileSync(new URL('./src/service-worker.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(worker);
      const assets = Object.keys(bundle).sort();
      for (const name of assets) {
        const entry = bundle[name];
        hash.update(entry.type === 'asset' ? entry.source : entry.code);
      }
      this.emitFile({
        type: 'asset',
        fileName: 'service-worker.js',
        source: worker.replace('__VERSION__', hash.digest('hex').slice(0, 16))
          .replace('__ASSETS__', JSON.stringify(['/', '/theme-init.js', ...assets.filter(name => name !== 'index.html').map(name => '/' + name)])),
      });
    },
  }],
});
