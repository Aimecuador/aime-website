import { z } from 'astro/zod'
import { imagen, pdf, https, mapa, opcional, ventana } from './lib/esquemas'

const fila = z.object({ id: z.string().min(1), ...ventana })
function seccion<T extends z.ZodRawShape>(id: string, campos: T) {
  return z.object({ id: z.literal(id), contenido: z.object(campos) })
}

export const secciones = {
  navidad: seccion('navidad', {
    telonNavidadActivo: z.boolean(),
    publicacionNavidadDestacada: z.boolean(),
  }),
  mineria: seccion('mineria', {
    titulo: z.string().trim().min(1),
    intro: z.string().trim().min(1),
    objetivo: z.string().trim().min(1),
    participacion: z.string().trim().min(1),
    tituloTemporadas: z.string().trim().min(1),
    tituloEpisodios: z.string().trim().min(1),
    tituloPlaylist: z.string().trim().min(1),
    episodiosTexto: z.string().trim().min(1),
    entrevistas: z.string().trim().min(1),
    organizacion: z.string().trim().min(1),
    tituloCanal: z.string().trim().min(1),
    tituloAcceso: z.string().trim().min(1),
    canalTexto: z.string().trim().min(1),
    logo: imagen,
    portada: imagen,
    miniatura: imagen,
    temporadas: z
      .array(
        fila.extend({
          titulo: z.string().trim().min(1),
          fecha: opcional(z.string().trim().min(1)),
          descripcion: opcional(z.string().trim().min(1)),
        }),
      )
      .default([]),
    episodios: z
      .array(
        fila.extend({
          titulo: z.string().trim().min(1),
          fecha: opcional(z.string().trim().min(1)),
          descripcion: opcional(z.string().trim().min(1)),
          imagen: opcional(imagen),
          enlace: https,
        }),
      )
      .default([]),
  }),
  contacto: seccion('contacto', {
    direccion: z.string().trim().min(1),
    telefono: z.string().trim().min(1),
    correo: z.string().email(),
    horario: z.string().trim().min(1),
    whatsapp: opcional(z.string().regex(/^[1-9][0-9]{7,14}$/)),
    facebook: opcional(https),
    instagram: opcional(https),
    linkedin: opcional(https),
    tiktok: opcional(https),
    twitter: opcional(https),
    youtube: opcional(https),
    facebookVideo: opcional(https),
    youtubeLista: opcional(https),
    mapa: mapa,
  }),
  institucion: seccion('institucion', {
    presidenciaTitulo: z.string().trim().min(1),
    presidenciaTexto: z.string().trim().min(1),
    presidenciaFoto: imagen,
    directivaFoto: imagen,
    presentacion: z.string().trim().min(1),
    proposito: z.string().trim().min(1),
    historia: z.string().trim().min(1),
    trayectoria: z.string().trim().min(1),
    historiaFoto: imagen,
    mision: z.string().trim().min(1),
    vision: z.string().trim().min(1),
  }),
  comisiones: seccion('comisiones', {
    comisiones: z
      .array(
        fila.extend({
          titulo: z.string().trim().min(1),
          director: z.string().trim().min(1),
          cargo: z.string().trim().min(1),
          descripcion: z.string().trim().min(1),
          funciones: z.string().trim().min(1),
        }),
      )
      .default([]),
  }),
  aliados: seccion('aliados', {
    rotulo: z.string().trim().min(1),
    tituloEmpresas: z.string().trim().min(1),
    descripcionEmpresas: opcional(z.string().trim().min(1)),
    mostrarEmpresas: opcional(z.enum(['si', 'no'])),
    tituloConvenios: z.string().trim().min(1),
    descripcionConvenios: opcional(z.string().trim().min(1)),
    mostrarConvenios: opcional(z.enum(['si', 'no'])),
    empresas: z
      .array(
        fila.extend({
          nombre: z.string().trim().min(1),
          logo: imagen,
          enlace: opcional(https),
          visible: opcional(z.enum(['si', 'no'])),
          escala: opcional(z.string()),
          margen: opcional(z.string()),
        }),
      )
      .default([]),
    convenios: z
      .array(
        fila.extend({
          nombre: z.string().trim().min(1),
          logo: imagen,
          enlace: opcional(https),
          visible: opcional(z.enum(['si', 'no'])),
          escala: opcional(z.string()),
          margen: opcional(z.string()),
        }),
      )
      .default([]),
  }),
  documentos: seccion('documentos', {
    estatutos: pdf,
    reglamento: pdf,
    revista: pdf,
    portadaRevista: imagen,
    edicionRevista: z.string().trim().min(1),
    resumenRevista: z.string().trim().min(1),
    boletinPiimu: pdf,
    publicaciones: z
      .array(
        fila.extend({
          titulo: z.string().trim().min(1),
          edicion: opcional(z.string().trim().min(1)),
          descripcion: opcional(z.string().trim().min(1)),
          archivo: pdf,
          portada: opcional(imagen),
        }),
      )
      .default([]),
  }),
}
