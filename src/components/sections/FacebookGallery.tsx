import {
  extractGalleryImages,
  fetchFacebookPosts,
} from '@/services/facebookPosts'
import { useEffect, useState } from 'react'
import { ImageModal } from '../ui/image-modal'
import { Button } from '../ui/button'

const archivo = [
  [
    'ii-seminario-de-geotecnia-y-mecanica-de-rocas-2025',
    'Seminario de Geotecnia y Mecánica de Rocas',
  ],
  [
    'resultados-laboratorio-social-innovacion',
    'Laboratorio Social de Innovación',
  ],
  [
    'iv-taller-multisectorial-gobernanza-ibarra',
    'Taller de gobernanza en Ibarra',
  ],
  [
    'iii-taller-multisectorial-sobre-gobernanza-en-el-sector-minero',
    'Taller de gobernanza del sector minero',
  ],
  ['xix-encuentro-anual-de-mineria-enaep-2024', 'Encuentro Anual de Minería'],
  [
    'revision-tecnica-del-estandar-consolidado-para-mineria',
    'Revisión técnica del estándar de minería',
  ],
].map(([archivo, alt]) => ({
  src: '/images/eventos/' + archivo + '.webp',
  alt,
}))

export function FacebookGallery({
  limit,
  initialVisibleCount = 16,
}: {
  limit?: number
  initialVisibleCount?: number
}) {
  const [automaticas, setAutomaticas] = useState<typeof archivo>([])
  const [fallidas, setFallidas] = useState<string[]>([])
  const [seleccion, setSeleccion] = useState<(typeof archivo)[number]>()
  const [cantidad, setCantidad] = useState(initialVisibleCount)

  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)
    fetchFacebookPosts(controller.signal)
      .then((posts) => {
        if (controller.signal.aborted) return
        const fotos = posts
          .flatMap((post) =>
            extractGalleryImages(post).map((src) => ({
              src,
              alt: 'Foto de una publicación de AIME',
            })),
          )
          .filter((item) => {
            try {
              return new URL(item.src).protocol === 'https:'
            } catch {
              return false
            }
          })
        setAutomaticas([
          ...new Map(fotos.map((foto) => [foto.src, foto])).values(),
        ])
      })
      .catch(() => {})
      .finally(() => clearTimeout(timeout))
    return () => {
      controller.abort()
      clearTimeout(timeout)
    }
  }, [])
  const fotos = [...automaticas, ...archivo].filter(
    (foto) => !fallidas.includes(foto.src),
  )
  const disponibles = limit ? fotos.slice(0, limit) : fotos
  return (
    <>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {disponibles.slice(0, cantidad).map((foto) => (
          <button
            type="button"
            key={foto.src}
            className="group relative aspect-square cursor-pointer overflow-hidden rounded-md"
            onClick={() => setSeleccion(foto)}
          >
            <img
              src={foto.src}
              alt={foto.alt}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
              onError={() => {
                setFallidas((prev) => [...prev, foto.src])
                setSeleccion((prev) =>
                  prev?.src === foto.src ? undefined : prev,
                )
              }}
            />
          </button>
        ))}
      </div>
      {disponibles.length > cantidad && (
        <div className="mt-6 flex justify-center">
          <Button variant="outline" onClick={() => setCantidad((n) => n + 16)}>
            Mostrar más imágenes
          </Button>
        </div>
      )}
      {seleccion && (
        <ImageModal
          src={seleccion.src}
          alt={seleccion.alt}
          onClose={() => setSeleccion(undefined)}
        />
      )}
    </>
  )
}
