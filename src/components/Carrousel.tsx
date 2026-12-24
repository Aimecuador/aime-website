import type { Diapositiva } from '@/lib/carrusel'
import { useEffect, useState } from 'react'
import PortadaDiapositiva from './PortadaDiapositiva'

export default function Carrousel({
  diapositivas,
}: {
  diapositivas: Diapositiva[]
}) {
  const [actual, setActual] = useState('')
  const [fallidas, setFallidas] = useState<string[]>([])
  const [pausado, setPausado] = useState(false)
  // El vídeo no debe arrancar antes de saber si el telón está abierto.
  const [telonAbierto, setTelonAbierto] = useState(true)
  const detenido = pausado || telonAbierto
  const [silenciado, setSilenciado] = useState(false)
  const visibles = diapositivas.filter(
    (slide) => !fallidas.includes(slide.id + slide.ruta),
  )
  const posicion = Math.max(
    0,
    visibles.findIndex((slide) => slide.id === actual),
  )
  const slide = visibles[posicion]

  const siguiente = visibles[posicion + 1]?.id ?? visibles[0]?.id

  useEffect(() => {
    const consultarTelon = () =>
      setTelonAbierto(!!document.querySelector('#telon-navidad[open]'))
    const alReproducir = (e: Event) => {
      if (
        e.target instanceof HTMLVideoElement &&
        e.target.matches('[data-video-blog]')
      )
        setPausado(true)
    }
    consultarTelon()
    document.addEventListener('aime:telon-abierto', consultarTelon)
    document.addEventListener('close', consultarTelon, true)
    document.addEventListener('play', alReproducir, true)
    return () => {
      document.removeEventListener('aime:telon-abierto', consultarTelon)
      document.removeEventListener('close', consultarTelon, true)
      document.removeEventListener('play', alReproducir, true)
    }
  }, [])

  function alternarPausa() {
    if (pausado)
      document
        .querySelectorAll<HTMLVideoElement>('video[data-video-blog]')
        .forEach((v) => v.pause())
    setPausado(!pausado)
  }

  useEffect(() => {
    if (
      !slide ||
      !siguiente ||
      slide.tipo === 'video' ||
      visibles.length < 2 ||
      detenido
    )
      return
    const segundos = Number.isFinite(slide.segundos)
      ? Math.max(3, Math.min(slide.segundos, 60))
      : 9
    const timer = window.setTimeout(() => setActual(siguiente), segundos * 1000)
    return () => clearTimeout(timer)
  }, [slide, visibles.length, siguiente, detenido])

  if (!slide) return <div id="inicio" />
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
        pausado={detenido}
        silenciado={silenciado}
        alCambiarSilencio={setSilenciado}
        alCambiarPausa={setPausado}
        repetir={visibles.length === 1}
        alTerminar={() => {
          if (siguiente) setActual(siguiente)
        }}
        alFallar={() => setFallidas((prev) => [...prev, slide.id + slide.ruta])}
      />
      {(visibles.length > 1 || slide.tipo === 'video') && (
        <button
          type="button"
          className="absolute right-4 top-4 z-30 rounded-md bg-black/65 px-3 py-2 text-sm text-white"
          onClick={alternarPausa}
        >
          {pausado ? 'Reanudar rotación' : 'Pausar rotación'}
        </button>
      )}
    </section>
  )
}
