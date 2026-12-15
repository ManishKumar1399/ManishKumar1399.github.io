import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Production target is a GitHub Pages USER site (ManishKumar1399.github.io),
// so no `base` is needed: user sites serve from the domain root.
// See research/MANISH-GITHUB-PAGES-HOSTING-RESEARCH.md and
// research/MANISH-PORTFOLIO-TECHNOLOGY-COMPARISON.md for why.
export default defineConfig({
  site: 'https://manishkumar1399.github.io',
  output: 'static',
  integrations: [sitemap()],
});
