import { defineConfig } from 'astro/config';
import rehypeDefang from './src/lib/rehype-defang.mjs';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://joyritaa.github.io',
  markdown: {
    shikiConfig: {
      // Code blocks follow the site's light/dark theme
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: true,
    },
    // Auto-defang anything under an "IOCs" / "Indicators of compromise" heading
    rehypePlugins: [rehypeDefang],
  },
});
