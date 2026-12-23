import type { FacebookPost } from 'types'

// El archivo de noticias tiene permisos de publicación independientes.
function urlPermitida(valor: unknown, dominio: string): valor is string {
  if (
    typeof valor !== 'string' ||
    !valor.startsWith('https://') ||
    valor.length > 8192
  )
    return false
  let url: URL
  try {
    url = new URL(valor)
  } catch {
    return false
  }
  return (
    url.protocol === 'https:' &&
    !url.username &&
    !url.password &&
    !url.port &&
    !url.searchParams.has('access_token') &&
    (url.hostname === dominio || url.hostname.endsWith('.' + dominio))
  )
}

function fotoValida(valor: unknown): valor is string {
  return urlPermitida(valor, 'fbcdn.net')
}

export async function fetchFacebookPosts(signal?: AbortSignal) {
  const url =
    'https://raw.githubusercontent.com/Aimecuador/AimeFacebookPosts/refs/heads/main/posts.json'

  const response = await fetch(url, {
    signal,
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
  })
  if (
    !response.ok ||
    Number(response.headers.get('content-length')) > 2000000
  ) {
    throw new Error('No se pudo leer el resumen de noticias')
  }
  return ordenarPublicaciones(await response.json())
}

export function ordenarPublicaciones(data: unknown): FacebookPost[] {
  if (!Array.isArray(data)) throw new Error('Formato de noticias no válido')
  const unicas = new Map<string, FacebookPost>()
  for (const entrada of data.slice(0, 50)) {
    if (!urlPermitida(entrada?.permalink_url, 'facebook.com')) continue
    const url = new URL(entrada.permalink_url)
    if (
      !['www.facebook.com', 'facebook.com', 'm.facebook.com'].includes(
        url.hostname,
      ) ||
      !/^\/(?:(?:686939690652511|145812602695267|aimecuador)\/(?:posts|videos|photos)|reel)\/[\w.-]+\/?$/i.test(
        url.pathname,
      )
    )
      continue
    if (
      typeof entrada.created_time !== 'string' ||
      !Number.isFinite(Date.parse(entrada.created_time))
    )
      continue
    if (entrada.message != null && typeof entrada.message !== 'string') continue
    const permalink_url =
      'https://www.facebook.com' + url.pathname.replace(/\/$/, '')
    const post: FacebookPost = {
      permalink_url,
      created_time: entrada.created_time,
      message: entrada.message?.trim().slice(0, 6000),
      full_picture: fotoValida(entrada.full_picture)
        ? entrada.full_picture
        : undefined,
      attachments: entrada.attachments,
    }
    const anterior = unicas.get(permalink_url)
    if (
      !anterior ||
      Date.parse(post.created_time) > Date.parse(anterior.created_time)
    )
      unicas.set(permalink_url, post)
  }
  return [...unicas.values()].sort(
    (a, b) => Date.parse(b.created_time) - Date.parse(a.created_time),
  )
}

export function extractGalleryImages(post: FacebookPost): string[] {
  const images: string[] = []

  const portada = fotoValida(post.full_picture) ? [post.full_picture] : []
  if (!Array.isArray(post.attachments?.data)) return portada

  for (const attachment of post.attachments.data) {
    if (
      attachment?.type === 'photo' &&
      fotoValida(attachment.media?.image?.src)
    ) {
      images.push(attachment.media.image.src)
    }

    if (
      attachment?.type === 'album' &&
      Array.isArray(attachment.subattachments?.data)
    ) {
      for (const sub of attachment.subattachments.data) {
        if (sub?.type === 'photo' && fotoValida(sub.media?.image?.src)) {
          images.push(sub.media.image.src)
        }
      }
    }
  }

  return images.length ? images : portada
}

export async function getLastPost() {
  const posts = await fetchFacebookPosts()
  const postsWithPicture = posts.filter((post) => post.full_picture)
  return postsWithPicture[0]
}
