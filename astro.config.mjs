import { defineConfig } from 'astro/config';

// Link previews need a full web address. Set SITE_URL when building for a custom domain.
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  devToolbar: { enabled: false },
});
