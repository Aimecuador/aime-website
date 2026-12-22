// El lanzador de Windows reutiliza los servicios que ya pertenecen al sitio.
import { basename } from 'node:path'

const esPanel = process.argv[2] === 'cms'
const url = esPanel ? 'http://127.0.0.1:8082/api/v1' : 'http://127.0.0.1:4322/admin/'
const request = esPanel
  ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'info' }) }
  : {}

try {
  const response = await fetch(url, { ...request, signal: AbortSignal.timeout(3000) })
  if (!response.ok) process.exit(1)
  if (esPanel) {
    const info = await response.json()
    process.exitCode = info.type === 'local_fs' && info.repo === basename(process.cwd()) ? 0 : 1
  } else {
    process.exitCode = (await response.text()).includes('<title>Administración del sitio | AIME</title>') ? 0 : 1
  }
} catch {
  process.exitCode = 1
}
