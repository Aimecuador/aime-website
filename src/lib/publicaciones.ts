import { getCollection, getEntry, type CollectionEntry } from 'astro:content'
import { ficha } from './agenda'

type Ventana = {
  publicar?: string | null
  retirar?: string | null
  archivado?: boolean
}
const ahora = import.meta.env.PROD ? Date.now() : undefined
function vigente(item: Ventana, instante: number) {
  return (
    !item.archivado &&
    (!item.publicar || Date.parse(item.publicar) <= instante) &&
    (!item.retirar || instante < Date.parse(item.retirar))
  )
}

type Seccion =
  | 'navidad'
  | 'contacto'
  | 'mineria'
  | 'institucion'
  | 'comisiones'
  | 'aliados'
  | 'documentos'
export async function leerSeccion<K extends Seccion>(nombre: K) {
  const registro = await getEntry(nombre, 'principal')
  if (!registro) throw new Error('Falta la sección ' + nombre)
  const contenido = { ...registro.data.contenido }
  const instante = ahora ?? Date.now()
  for (const [clave, valor] of Object.entries(contenido)) {
    if (Array.isArray(valor))
      Object.assign(contenido, {
        [clave]: valor.filter(
          (fila) =>
            vigente(fila, instante) &&
            (!('visible' in fila) || fila.visible !== 'no'),
        ),
      })
  }
  return contenido as CollectionEntry<K>['data']['contenido']
}
export async function leerCarrusel() {
  const registro = await getEntry('carrusel', 'principal')
  if (!registro) throw new Error('Falta el carrusel de portada')
  const instante = ahora ?? Date.now()
  return registro.data.diapositivas.filter(
    (d) => d.visible && vigente(d, instante),
  )
}

export async function leerEventos(instante = ahora ?? Date.now()) {
  const registros = await getCollection('eventos')
  return registros
    .flatMap(({ data: e }) => {
      if (
        !e.aprobado ||
        e.oculto ||
        e.archivado ||
        (e.publicar && Date.parse(e.publicar) > instante)
      )
        return []
      const finPortada = Math.min(
        e.fin ? Date.parse(e.fin) : Infinity,
        e.retirar ? Date.parse(e.retirar) : Infinity,
      )
      const historico = Boolean(e.memoria) || instante >= finPortada
      const inscripcion =
        !historico && (!e.cierre || instante < Date.parse(e.cierre))
      return [
        {
          ...e,
          historico,
          qr: inscripcion ? e.qr : null,
          enlace: inscripcion ? e.enlace : null,
          url: ficha(e.id),
        },
      ]
    })
    .sort((a, b) => {
      if (a.historico !== b.historico) return a.historico ? 1 : -1
      const diferencia = Date.parse(a.inicio || '') - Date.parse(b.inicio || '')
      return (
        (a.historico ? -diferencia : diferencia) || a.id.localeCompare(b.id)
      )
    })
}
export const idSaludoNavidad = 'saludo-navidad-aime-2026'
export type PublicacionBlog = Awaited<ReturnType<typeof leerBlog>>[number]

export async function leerBlog(instante = ahora ?? Date.now()) {
  const registros = await getCollection('blog')
  return registros
    .flatMap(({ data: p }) => {
      if (
        !p.publicada ||
        p.oculto ||
        p.archivada ||
        !vigente({ ...p, publicar: p.publicada }, instante)
      )
        return []
      return [
        {
          ...p,
          publicada: p.publicada,
          fecha: new Intl.DateTimeFormat('es-EC', {
            dateStyle: 'long',
            timeZone: 'America/Guayaquil',
          }).format(new Date(p.publicada)),
        },
      ]
    })
    .sort(
      (a, b) =>
        Date.parse(b.publicada) - Date.parse(a.publicada) ||
        a.id.localeCompare(b.id),
    )
}
