import { defineConfig } from 'astro/config'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import react from '@astrojs/react'
import * as path from 'path'
import instanciaAstro from './scripts/instancia-astro.mjs'

export default defineConfig({
  server: { port: 4322 },
  integrations: [instanciaAstro, react()],

  vite: {
    css: { postcss: { plugins: [tailwindcss(), autoprefixer()] } },
    server: { strictPort: true },
    resolve: {
      alias: {
        '@': path.resolve('src'),
      },
    },
  },
})
