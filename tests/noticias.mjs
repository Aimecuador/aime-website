import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ordenarPublicaciones,
  extractGalleryImages,
} from '../src/services/facebookPosts.ts'

const enlace = 'https://www.facebook.com/686939690652511/posts/'
const post = (dia, extra = {}) => ({
  permalink_url: enlace + dia,
  created_time: '2026-09-0' + dia + 'T18:00:00+0000',
  ...extra,
})

test('La portada elige las dos últimas publicaciones únicas aunque falte una foto', () => {
  const fila = ordenarPublicaciones([
    post(1),
    post(3),
    post(2),
    post(3),
    post(1, { created_time: '2026-09-04T00:00:00+0000' }),
  ])
  assert.deepEqual(
    fila.slice(0, 2).map((p) => p.permalink_url),
    [enlace + 1, enlace + 3],
  )
})
test('Solo se enlazan publicaciones y videos válidos', () => {
  const datos = [
    null,
    post(1, { created_time: '--' }),
    post(2, { permalink_url: 'https://example.org/' }),
    post(3, { permalink_url: 'https://www.facebook.com/otra/posts/1' }),
    post(4, {
      permalink_url: 'https://www.facebook.com/reel/123/?ref=otra',
      full_picture: 'https://example.org/foto',
    }),
  ]
  const fila = ordenarPublicaciones(datos)
  assert.equal(fila.length, 1)
  assert.equal(fila[0].permalink_url, 'https://www.facebook.com/reel/123')
  assert.equal(fila[0].full_picture, undefined)
  assert.throws(() => ordenarPublicaciones({ error: 'sin datos' }))
})
test('La galería admite archivos de Meta y evita direcciones ajenas', () => {
  const foto = 'https://scontent.xx.fbcdn.net/foto.jpg'
  assert.deepEqual(extractGalleryImages(post(1, { full_picture: foto })), [
    foto,
  ])
  assert.deepEqual(
    extractGalleryImages(
      post(1, {
        attachments: {
          data: [
            null,
            {
              type: 'photo',
              media: { image: { src: 'https://example.org/f.jpg' } },
            },
          ],
        },
      }),
    ),
    [],
  )
})
