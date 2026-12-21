import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://joyritaa.github.io',
  markdown: {
    shikiConfig: {
      // Code blocks follow the visitor's light/dark preference
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: true,
    },
  },
});
