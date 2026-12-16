import { defineConfig } from 'astro/config';

// TODO: echte Domain eintragen, sobald sie feststeht.
export default defineConfig({
  site: 'https://www.example.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
