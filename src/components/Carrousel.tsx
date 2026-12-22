import type { Diapositiva } from '@/lib/carrusel'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import PortadaDiapositiva from './PortadaDiapositiva'

export default function Carrousel({ diapositivas }: { diapositivas: Diapositiva[] }) {
  const [actual, setActual] = useState('')
  const [fallidas, setFallidas] = useState<string[]>([])
  const [pausado, setPausado] = useState(false)
  const visibles = diapositivas.filter(
    (slide) => !fallidas.includes(slide.id + slide.ruta),
  )
  const posicion = Math.max(
    0,
    visibles.findIndex((slide) => slide.id === actual),
  )
  const slide = visibles[posicion]

  function mover(paso: number) {
    setActual(
      visibles[(posicion + paso + visibles.length) % visibles.length]?.id || '',
    )
  }

  useEffect(() => {
    if (!slide || slide.tipo === 'video' || visibles.length < 2 || pausado)
      return
    const segundos = Number.isFinite(slide.segundos)
      ? Math.max(3, Math.min(slide.segundos, 60))
      : 9
    const timer = window.setTimeout(
      () => setActual(visibles[(posicion + 1) % visibles.length].id),
      segundos * 1000,
    )
    return () => clearTimeout(timer)
  }, [slide, visibles.length, posicion, diapositivas, pausado])

  if (!slide) return <div id="inicio" />
  const flecha =
    'absolute top-1/2 z-30 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80'
  return (
    <section
      id="inicio"
      aria-label="Carrusel de portada"
      data-marco-portada
      className="relative min-h-[87dvh] overflow-hidden bg-secondary"
    >
      <PortadaDiapositiva
        key={slide.id + slide.ruta}
        slide={slide}
        alTerminar={() => {
          if (!pausado && visibles.length > 1) mover(1)
        }}
        alFallar={() => setFallidas((prev) => [...prev, slide.id + slide.ruta])}
      />
      {visibles.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => mover(-1)}
            className={flecha + ' left-3 md:left-12'}
            aria-label="Anterior"
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => mover(1)}
            className={flecha + ' right-3 md:right-12'}
            aria-label="Siguiente"
          >
            <ChevronRight />
          </button>
          <button
            type="button"
            className="absolute right-4 top-4 z-30 rounded-md bg-black/65 px-3 py-2 text-sm text-white"
            onClick={() => setPausado(!pausado)}
          >
            {pausado ? 'Reanudar rotación' : 'Pausar rotación'}
          </button>
        </>
      )}
    </section>
  )
}
