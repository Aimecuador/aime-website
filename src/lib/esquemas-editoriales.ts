import { z } from 'astro/zod'
import { fecha, https, imagen, opcional, ventana, video } from './esquemas'

const identificador = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const memoria = z.object({
  fecha: z.string().min(1),
  orden: z.number().int(),
  imagenTarjeta: opcional(imagen),
  objetivo: opcional(z.string()),
  impacto: opcional(z.string()),
  frase: opcional(z.string()),
  mensaje: opcional(z.string()),
  organizadores: opcional(z.string()),
  comision: opcional(z.string()),
  compromiso: opcional(z.string()),
  destacados: z.array(z.string()).optional(),
  tematicas: z.array(z.string()).optional(),
  temas: z.array(z.string()).optional(),
  ejes: z.array(z.string()).optional(),
  pilares: z.array(z.string()).optional(),
  resultados: z.array(z.string()).optional(),
  equipo: z.array(z.string()).optional(),
  participantes: z.array(z.string()).optional(),
})

export const eventos = z
  .object({
    id: identificador,
    titulo: z.string().trim().min(1).max(120),
    lugar: opcional(z.string().max(180)),
    descripcion: opcional(z.string().max(4000)),
    inicio: fecha,
    fin: fecha,
    cierre: fecha,
    ...ventana,
    destacado: z.boolean().default(true),
    aprobado: z.boolean().default(false),
    oculto: z.boolean().default(false),
    imagen: opcional(imagen),
    poster: opcional(imagen),
    qr: opcional(imagen),
    enlace: opcional(https),
    memoria: z.preprocess(
      (value) =>
        value && typeof value === 'object' && !('fecha' in value && value.fecha)
          ? undefined
          : value,
      memoria.nullish(),
    ),
  })
  .superRefine((e, ctx) => {
    if (!e.aprobado || e.archivado || e.oculto) return
    const error = (message: string) => ctx.addIssue({ code: 'custom', message })
    if (!e.memoria && (!e.lugar || !e.imagen || !e.inicio || !e.fin))
      error('Completa lugar, imagen, inicio y fin para publicar.')
    if (e.fin && e.inicio && Date.parse(e.fin) <= Date.parse(e.inicio))
      error('El fin debe ser posterior al inicio.')
    if (
      e.retirar &&
      e.publicar &&
      Date.parse(e.retirar) <= Date.parse(e.publicar)
    )
      error('El retiro debe ser posterior a la publicación.')
    if (e.cierre && e.fin && Date.parse(e.cierre) > Date.parse(e.fin))
      error('El cierre debe ser anterior o igual al fin.')
  })

export const blog = z
  .object({
    id: identificador,
    titulo: z.string().trim().min(1).max(160),
    subtitulo: opcional(z.string().max(240)),
    firma: opcional(z.string().max(320)),
    video: opcional(video),
    resumen: opcional(z.string().max(320)),
    contenido: opcional(z.string().max(12000)),
    autor: opcional(z.string().max(120)),
    categorias: opcional(z.string().max(240)),
    migrado: z.boolean().default(false),
    imagen: opcional(imagen),
    imagenTarjeta: opcional(imagen),
    publicada: fecha,
    retirar: fecha,
    archivada: fecha,
    archivado: z.boolean().default(false),
    oculto: z.boolean().default(false),
  })
  .superRefine((p, ctx) => {
    if (p.publicada && !p.oculto && !p.archivado && !p.archivada) {
      if (!p.resumen?.trim() || (!p.migrado && !p.contenido?.trim()))
        ctx.addIssue({
          code: 'custom',
          message:
            'Completa el resumen y el texto antes de publicar el artículo.',
        })
      if (p.retirar && Date.parse(p.retirar) <= Date.parse(p.publicada))
        ctx.addIssue({
          code: 'custom',
          message: 'El retiro debe ser posterior a la publicación.',
        })
    }
  })

export const carrusel = z.object({
  id: z.literal(1),
  diapositivas: z
    .array(
      z
        .object({
          id: identificador,
          nombre: z.string().trim().min(1),
          tipo: z.enum(['imagen', 'video', 'institucional', 'afiliacion']),
          ruta: opcional(z.string()),
          ajuste: z.enum(['cover', 'contain']),
          visible: z.boolean().default(false),
          foco: z.enum(['center', 'left', 'right', 'top', 'bottom']),
          segundos: z.number().int().min(3).max(60),
          ...ventana,
        })
        .superRefine((slide, ctx) => {
          if (slide.tipo === 'imagen' || slide.tipo === 'video') {
            const recurso = slide.tipo === 'imagen' ? imagen : video
            if (!recurso.safeParse(slide.ruta).success)
              ctx.addIssue({
                code: 'custom',
                message:
                  'Adjunta un archivo compatible con el tipo de diapositiva.',
              })
          }
        }),
    )
    .default([]),
})
