import { Calendar, Play } from 'lucide-react'
import type { CollectionEntry } from 'astro:content'

type Entrada = CollectionEntry<'mineria'>['data']['contenido']['temporadas'][number] & { enlace?: string | null; imagen?: string | null }
export default function MineriaEntradas({ grupo, entradas }: { grupo: 'temporadas' | 'episodios'; entradas: Entrada[] }) {
  if (!entradas.length) return null
  return (
    <div
      className={
        grupo === 'episodios'
          ? 'mt-10 grid gap-6 md:grid-cols-3'
          : 'grid gap-6 md:grid-cols-3'
      }
    >
      {entradas.map((item) => {
        const enlace = item.enlace
        const imagen = item.imagen
        return (
          <article
            key={item.id}
            className="flex flex-col gap-4 overflow-hidden rounded-md border bg-white p-4 shadow-md transition-shadow hover:shadow-xl"
          >
            {imagen && (
              <img
                src={imagen}
                alt=""
                className="aspect-video w-full rounded object-cover"
                loading="lazy"
              />
            )}
            <h3 className="text-xl font-bold">{item.titulo}</h3>
            {item.fecha && (
              <p className="flex items-center gap-2 text-sm">
                <Calendar size={16} className="text-primary" />
                {grupo === 'temporadas' ? 'Inicio: ' : ''}
                {item.fecha}
              </p>
            )}
            {item.descripcion && (
              <p className="whitespace-pre-line">{item.descripcion}</p>
            )}
            {enlace && (
              <a
                href={enlace}
                rel="noreferrer"
                target="_blank"
                className="flex items-center gap-2 font-semibold underline"
              >
                <Play size={16} />
                Ver episodio
              </a>
            )}
          </article>
        )
      })}
    </div>
  )
}
