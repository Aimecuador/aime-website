import { defineCollection } from 'astro:content'
import type { z } from 'astro/zod'
import { glob } from 'astro/loaders'
import { eventos, blog, carrusel } from './lib/esquemas-editoriales'
import { secciones } from './esquemas-secciones'

function coleccion<T extends z.ZodTypeAny>(nombre: string, schema: T) {
  return defineCollection({
    loader: glob({ base: './src/content/' + nombre, pattern: '*.json' }),
    schema,
  })
}

export const collections = {
  eventos: coleccion('eventos', eventos),
  blog: coleccion('blog', blog),
  navidad: coleccion('navidad', secciones.navidad),
  carrusel: coleccion('carrusel', carrusel),
  mineria: coleccion('mineria', secciones.mineria),
  contacto: coleccion('contacto', secciones.contacto),
  institucion: coleccion('institucion', secciones.institucion),
  comisiones: coleccion('comisiones', secciones.comisiones),
  aliados: coleccion('aliados', secciones.aliados),
  documentos: coleccion('documentos', secciones.documentos),
}
