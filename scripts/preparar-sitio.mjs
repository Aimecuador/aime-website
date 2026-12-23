import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync, unlinkSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const entorno = process.argv[2]
assert.ok(
  ['pruebas', 'produccion'].includes(entorno),
  'Falta el destino del sitio',
)
const oficial = entorno === 'produccion'
const host = oficial ? 'www.aimecuador.org' : 'pruebas.aimecuador.org'
const rama = oficial ? 'main' : 'feature/cms'
const base = fileURLToPath(new URL('../', import.meta.url))
const dist = resolve(base, 'dist')
const leer = (ruta) => readFileSync(join(dist, ruta), 'utf8')
const guardar = (ruta, texto) => writeFileSync(join(dist, ruta), texto)
const archivos = readdirSync(dist, { recursive: true, withFileTypes: true })
const html = []
const adjuntos = []
for (const archivo of archivos) {
  assert.ok(!archivo.isSymbolicLink(), 'Enlace inesperado en la compilación')
  if (!archivo.isFile()) continue
  const ruta = join(archivo.parentPath, archivo.name)
    .slice(dist.length + 1)
    .split(sep)
    .join('/')
  assert.ok(
    !/\.(ini|pem|key|env|p12|pfx|bak|sql)(\.|$)/i.test(ruta),
    'Hay un archivo privado en dist',
  )
  if (/\.(?:php\d*|phtml|phar|cgi|pl|py|shtml)(\.|$)/i.test(ruta)) {
    assert.equal(ruta, 'auth/callback.php', 'Script de servidor no autorizado')
  }
  if (/(^|\/)\.htaccess$/i.test(ruta)) {
    assert.ok(
      ['.htaccess', 'admin/.htaccess', 'auth/.htaccess', 'uploads/.htaccess'].includes(ruta),
      'Regla de servidor inesperada',
    )
  }
  if (ruta.endsWith('.html')) html.push(leer(ruta))
  if (
    ruta.startsWith('uploads/') &&
    !['uploads/.htaccess', 'uploads/.gitkeep'].includes(ruta)
  ) {
    assert.ok(
      /^uploads\/[^/]+(?:\/[^/]+)*\.(?:jpe?g|png|webp|gif|avif|svg|pdf|mp4|webm)$/i.test(
        ruta,
      ) && !/\.(?:php\d*|phtml|phar|cgi|pl|py|shtml|js|html?)\./i.test(ruta),
      'Hay un adjunto de tipo no permitido',
    )
    adjuntos.push(ruta)
  }
}

const original = leer('admin/config.yml').replaceAll('\r\n', '\n')
const inicio = original.indexOf('\nlocale: es\n')
assert.ok(
  inicio > 0 &&
    original.startsWith(
      'backend:\n  name: github\n  repo: Aimecuador/aime-website\n',
    ),
)
const config =
  [
    'backend:',
    '  name: github',
    '  repo: Aimecuador/aime-website',
    '  branch: ' + rama,
    '  base_url: https://' + host,
    '  auth_endpoint: auth/callback.php',
    '  auth_scope: public_repo',
  ].join('\n') + original.slice(inicio)
assert.ok(!config.includes('local_backend:') && !config.includes('127.0.0.1'))
guardar('admin/config.yml', config)
const callback = leer('auth/callback.php')
  .replace(
    "const EDITOR_HOST = 'pruebas.aimecuador.org';",
    "const EDITOR_HOST = '" + host + "';",
  )
  .replace('aime-decap-pruebas.ini', 'aime-decap-' + entorno + '.ini')
assert.ok(callback.includes("const EDITOR_HOST = '" + host + "';"))
assert.ok(
  callback.includes("const CONFIG_FILE = 'aime-decap-" + entorno + ".ini';"),
)
guardar('auth/callback.php', callback)
assert.ok(leer('admin/index.html').includes('/admin/config.yml'))
assert.ok(leer('admin/.htaccess').includes("frame-ancestors 'none'"))
assert.ok(callback.includes('const EDITOR_ID = 206944456;'))
assert.ok(leer('index.html').includes('AIME'))

if (oficial) {
  const paginas = html.join('\n')
  assert.doesNotMatch(
    paginas + config + callback,
    /pruebas\.aimecuador\.org|EVENTO PRUEBA|ESTE ES UN BLOG DE PRUEBA/i,
  )
  assert.doesNotMatch(leer('.htaccess'), /X-Robots-Tag.*noindex/i)
  // El servidor conserva sus reglas de redirección y configuración de PHP.
  // Los .htaccess de admin, auth y uploads sí forman parte del envío.
  unlinkSync(join(dist, '.htaccess'))
  // Omitir solo adjuntos de entradas archivadas que nadie más utiliza.
  const contenido = join(base, 'src/content')
  const archivados = []
  const activos = [paginas.replaceAll('\\/', '/').replaceAll('&#x2F;', '/')]
  for (const ruta of readdirSync(contenido, { recursive: true })) {
    if (!ruta.endsWith('.json')) continue
    const texto = readFileSync(join(contenido, ruta), 'utf8')
    const entrada = JSON.parse(texto)
    if (entrada.archivado || entrada.archivada) archivados.push(texto)
    else activos.push(texto)
  }
  for (const ruta of adjuntos) {
    const referencia = (texto) =>
      texto.includes(ruta) || texto.includes(encodeURI(ruta))
    if (archivados.some(referencia) && !activos.some(referencia)) {
      unlinkSync(join(dist, ruta))
    }
  }
} else {
  guardar(
    '.htaccess',
    leer('.htaccess') +
      '\n<IfModule mod_headers.c>\n  Header always set X-Robots-Tag "noindex, nofollow"\n</IfModule>\n',
  )
}
console.log('Destino verificado', host, rama, html.length, 'páginas')
