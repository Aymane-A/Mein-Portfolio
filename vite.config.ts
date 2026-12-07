/**
 * Configuration du bundler Vite (`vite.config.ts`)
 *
 * Responsabilité :
 * Définir le point d'entrée HTML (`index.html`), le chemin de base configurable
 * (`VITE_BASE_PATH`) et le découpage du bundle de production (`manualChunks`)
 * afin d'isoler Three.js dans un chunk vendeur dédié (`three-vendor`).
 */

import { defineConfig } from 'vite'

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
      },
      output: {
        // Sépare Three.js du code applicatif pour optimiser la mise en cache navigateur.
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three-vendor'
        },
      },
    },
  },
})
