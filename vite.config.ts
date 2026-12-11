import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Social previews need an absolute image URL. On Vercel the production domain is
// known at build time; elsewhere set SITE_URL, or the tag falls back to a relative path.
const siteUrl = process.env.SITE_URL
  ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');

// Relative base so the build also works from a sub-folder or a static preview host.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl.replace(/\/$/, '')) },
  ],
  define: { __VERCEL__: JSON.stringify(!!process.env.VERCEL) },
});
