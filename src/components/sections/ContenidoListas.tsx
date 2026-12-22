import { LogoMarquee } from '@/components/LogoMarquee'
import type { CollectionEntry } from 'astro:content'

type Aliados = CollectionEntry<'aliados'>['data']['contenido']
type Publicacion = CollectionEntry<'documentos'>['data']['contenido']['publicaciones'][number]

export function Organizaciones({ grupo, entradas }: { grupo: 'empresas' | 'convenios'; entradas: Aliados['empresas'] }) {
  const logos = entradas
    .map((fila) => ({
      name: fila.nombre ?? '',
      image: fila.logo,
      href: fila.enlace || undefined,
      scale: Number(fila.escala) || 1,
      marginLeft: Number(fila.margen) || 0,
    }))
    .filter((logo) => logo.name && logo.image)
  if (grupo === 'convenios') return <LogoMarquee logos={logos} />
  return (
    <div className="mt-14 grid grid-cols-2 items-center justify-items-center gap-6 bg-muted px-6 py-10 lg:flex lg:flex-wrap lg:justify-center lg:gap-20">
      {logos.map((logo, index) => (
        <a
          key={index}
          href={logo.href}
          target={logo.href ? '_blank' : undefined}
          rel="noopener noreferrer"
          className="transition-transform duration-300 hover:-translate-y-1"
        >
          <img
            src={logo.image}
            alt={logo.name}
            loading="lazy"
            className={
              index === 0
                ? 'max-h-[60px] w-auto object-contain contrast-125'
                : 'max-h-20 w-auto object-contain contrast-125'
            }
          />
        </a>
      ))}
    </div>
  )
}

export function PublicacionesAdicionales({ publicaciones }: { publicaciones: Publicacion[] }) {
  if (!publicaciones.length) return null
  return (
    <section className="mb-12">
      <h2 className="mb-5 text-2xl font-bold">Ediciones y documentos</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {publicaciones.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-md border bg-white shadow-md"
          >
            {item.portada && (
              <img
                className="h-56 w-full object-cover"
                src={item.portada}
                alt=""
                loading="lazy"
              />
            )}
            <div className="space-y-2 p-5">
              <h3 className="text-xl font-bold">{item.titulo}</h3>
              {item.edicion && (
                <p className="text-sm text-muted-foreground">{item.edicion}</p>
              )}
              {item.descripcion && (
                <p className="whitespace-pre-line">{item.descripcion}</p>
              )}
              <a
                className="inline-block font-semibold underline"
                href={item.archivo}
                target="_blank"
                rel="noreferrer"
              >
                Abrir PDF
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
