import type { CollectionEntry } from 'astro:content'

export type Evento = CollectionEntry<'eventos'>['data'] & { historico: boolean }

export function ficha(id: string) {
  const slug = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)
    ? 'e-' + id
    : id
  return '/eventos/' + slug + '/'
}
export function fecha(evento: Evento) {
  if (!evento.inicio || !evento.fin) return ''
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'America/Guayaquil',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }
  const format = new Intl.DateTimeFormat('es-EC', options)
  const start = new Date(evento.inicio),
    end = new Date(evento.fin)
  if (!Number.isFinite(+start) || !Number.isFinite(+end) || start > end)
    return ''
  if (evento.id === 'xi-cumbre-internacional-minera')
    return format.formatRange(start, end)
  return new Intl.DateTimeFormat('es-EC', {
    ...options,
    hour: '2-digit',
    minute: '2-digit',
  }).formatRange(start, end)
}
