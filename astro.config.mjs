// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://sethwashere.com',
  integrations: [mdx(), react()],
  // Off: its entry script hangs in `astro dev` here, and page scripts (the home page's strip map,
  // the posts' charts) wait behind it and never run. Production builds never include it.
  devToolbar: { enabled: false },
});
