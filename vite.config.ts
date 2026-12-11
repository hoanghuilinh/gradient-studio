import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the build also works from a sub-folder or a static preview host.
export default defineConfig({ base: './', plugins: [react()] });
