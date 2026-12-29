import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// "./" lets the built page work from any folder of a website.
export default defineConfig({ base: './', plugins: [react()] });
