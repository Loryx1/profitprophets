import { defineConfig } from 'astro/config';

// TODO: echte Domain eintragen, sobald sie feststeht.
export default defineConfig({
  site: 'https://www.profitprophets.de',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
