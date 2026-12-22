import { defineConfig } from 'astro/config'
import tailwind from '@astrojs/tailwind'
import react from '@astrojs/react'
import * as path from 'path'
import instanciaAstro from './scripts/instancia-astro.mjs'

export default defineConfig({
  server: { port: 4322 },
  integrations: [instanciaAstro, tailwind(), react()],

  vite: {
    server: { strictPort: true },
    resolve: {
      alias: {
        '@': path.resolve('src'),
      },
    },
  },
})
