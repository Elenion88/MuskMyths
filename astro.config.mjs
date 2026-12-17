import { defineConfig } from 'astro/config';

// Link previews need a full web address. Set SITE_URL when building for a custom domain.
export default defineConfig({
  site: process.env.SITE_URL ?? 'http://localhost:4321',
  devToolbar: { enabled: false },
  // When a story file is renamed, add its old link here so posts that used it still work:
  //   '/old-name': '/new-name',
  // Any other link that no longer exists goes to the home page (see src/pages/404.astro).
  redirects: {},
});
