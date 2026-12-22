import { z } from 'astro/zod'

export function opcional<T extends z.ZodTypeAny>(schema: T) {
  return z.union([z.literal(''), z.null(), schema]).optional()
}

const ruta = z
  .string()
  .regex(/^\/(?:uploads|images|documentos|videos)\/[^?#<>\\]+$/)
  .refine(
    (value) =>
      !value.split('/').some((segment) => segment === '..' || segment === '.'),
    'Ruta de archivo inválida',
  )
export const imagen = ruta.refine(
  (value) => /\.(?:avif|webp|png|jpe?g|gif|svg)$/i.test(value),
  'Selecciona una imagen',
)
export const pdf = ruta.refine(
  (value) => /\.pdf$/i.test(value),
  'Selecciona un PDF',
)
export const video = ruta.refine(
  (value) => /\.(mp4|webm)$/i.test(value),
  'Selecciona un MP4 o WebM',
)
export const https = z
  .string()
  .url()
  .refine((value) => {
    if (!URL.canParse(value)) return false
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
  }, 'Usa una URL HTTPS')
export const mapa = https.refine(
  (value) =>
    URL.canParse(value) &&
    new URL(value).origin === 'https://www.google.com' &&
    new URL(value).pathname === '/maps/embed',
  'Usa la URL para insertar un mapa de Google',
)
export const fecha = opcional(z.string().datetime({ offset: true }))
export const ventana = {
  publicar: fecha,
  retirar: fecha,
  archivado: z.boolean().default(false),
}
