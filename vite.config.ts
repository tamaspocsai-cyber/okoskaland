import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' → relatív útvonalak, így a GitHub Pages alkönyvtár alól is működik
export default defineConfig({
  base: './',
  plugins: [react()],
});
