import { Calendar, Tag, User } from 'lucide-react'
import VideoBlog from '../VideoBlog'

export function ArticuloBlog({
  titulo,
  fecha,
  autor,
  categorias,
  imagen,
  video,
  subtitulo,
  firma,
  resumen,
  contenido,
}: {
  titulo: string
  fecha: string
  autor: string
  categorias: string
  imagen?: string | null
  video?: string | null
  subtitulo?: string | null
  firma?: string | null
  resumen?: string
  contenido?: string
}) {
  return (
    <article className="mx-auto max-w-4xl">
      <header className="mb-8 text-center">
        <h1 className="mb-8 break-words text-3xl font-bold md:text-4xl">
          {titulo}
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-4 text-muted-foreground">
          <span className="flex items-center">
            <Calendar className="mr-2 h-4 w-4 text-primary" />
            {fecha}
          </span>
          <span className="flex items-center">
            <User className="mr-2 h-4 w-4 text-primary" />
            {autor || 'Equipo AIME'}
          </span>
          {categorias && (
            <span className="flex items-center">
              <Tag className="mr-2 h-4 w-4 text-primary" />
              {categorias}
            </span>
          )}
        </div>
      </header>
      {video ? (
        <div className="mx-auto mb-8 max-w-sm">
          <VideoBlog src={video} poster={imagen} titulo={titulo} />
        </div>
      ) : (
        imagen && (
          <div className="mb-8">
            <div className="relative mx-auto w-full max-w-4xl overflow-hidden rounded-lg pt-5 shadow-md">
              <img
                src={imagen}
                alt={titulo}
                width={1200}
                height={800}
                className="h-auto w-full object-contain"
              />
            </div>
          </div>
        )
      )}
      {(resumen || contenido || subtitulo || firma) && (
        <div className="mx-auto max-w-3xl space-y-5 break-words leading-relaxed">
          {subtitulo && <h2 className="text-xl font-bold">{subtitulo}</h2>}
          {resumen && <p className="text-lg font-semibold">{resumen}</p>}
          {contenido?.split(/\n\s*\n/).map((parrafo, index) => (
            <p key={index} className="whitespace-pre-line">
              {parrafo}
            </p>
          ))}
          {firma && (
            <p className="whitespace-pre-line font-semibold">{firma}</p>
          )}
        </div>
      )}
    </article>
  )
}
export function TarjetaBlog({
  titulo,
  fecha,
  imagen,
  enlace,
}: {
  titulo: string
  fecha: string
  imagen?: string | null
  enlace: string
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-md border border-gray-200 pb-1 shadow-md transition-shadow hover:shadow-lg">
      {imagen && (
        <a href={enlace} className="block overflow-hidden rounded-t-md">
          <img
            src={imagen}
            alt={titulo}
            width={600}
            height={400}
            loading="lazy"
            className="w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </a>
      )}
      <div className="flex flex-1 flex-col px-4">
        <p className="mt-3 text-sm text-muted-foreground">{fecha}</p>
        <a
          href={enlace}
          className="mb-2 mt-2.5 line-clamp-3 text-2xl font-semibold leading-none tracking-tight hover:text-blue-500 hover:underline"
        >
          {titulo}
        </a>
        <a
          href={enlace}
          className="mb-2 mt-1.5 text-sm text-blue-600 hover:text-primary hover:underline"
        >
          Leer más
        </a>
      </div>
    </article>
  )
}
