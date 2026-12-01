import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// The app source lives in src/ so the live (legacy) root index.html stays
// untouched until we flip GitHub Pages to deploy from the Action.
// onitsujj.github.io is served at the domain root, so base is '/'.
export default defineConfig({
  root: 'src',
  base: '/',
  publicDir: '../public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'es2020',
    // 404.html is a second page: GitHub Pages serves it for any missing path
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'src/index.html'),
        404: resolve(import.meta.dirname, 'src/404.html'),
      },
    },
  },
})
