import { createHash } from 'node:crypto'
import { realpathSync } from 'node:fs'
import { createServer } from 'node:net'

export default {
  name: 'aime-instancia-local',
  hooks: {
    async 'astro:config:setup'({ command, config }) {
      if (command !== 'dev' || process.platform !== 'win32') return

      const root = realpathSync.native(config.root).toLowerCase()
      const id = createHash('sha256').update(root).digest('hex')
      const lock = Symbol.for(`aime.astro.${id}`)
      // Astro vuelve a cargar esta configuración en el mismo proceso al editarla.
      if (process[lock]) return

      const server = createServer((socket) => socket.destroy())
      try {
        await new Promise((resolve, reject) => {
          server.once('error', reject)
          server.listen(`\\\\.\\pipe\\aime-astro-${id}`, resolve)
        })
      } catch (error) {
        if (error.code !== 'EADDRINUSE') throw error
        throw new Error('Astro ya está abierto para esta carpeta. Usa la dirección de la primera ventana.')
      }
      // Windows libera la tubería automáticamente al cerrar la instancia.
      process[lock] = server.unref()
    },
  },
}
