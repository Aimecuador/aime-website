import type { Diapositiva } from '@/lib/carrusel'
import { useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import './portada-diapositiva.css'

function SlideImage() {
  return (
    <div className="absolute inset-0">
      <picture>
        <img
          src="/images/home/hero-1-lg.webp"
          srcSet="/images/home/hero-1-sm.webp 640w, /images/home/hero-1-lg.webp 1024w, /images/home/hero-1-xl.webp 1920w"
          alt="Minería en Ecuador"
          width={1920}
          height={1080}
          loading="eager"
          className="h-full w-full object-cover"
        />
      </picture>
      <div className="absolute inset-0 bg-black/50" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="container mx-auto flex h-[70%] max-w-3xl flex-col items-center justify-around text-center text-white">
          <div
            className="animate__animated animate__fadeInDown flex items-center justify-center space-x-2"
            style={{ animationDelay: '100ms' }}
          >
            <div className="h-1 w-10 bg-primary" />
            <span className="font-medium uppercase tracking-wider">AIME</span>
            <div className="h-1 w-10 bg-primary" />
          </div>
          <h1
            className="portada-titulo animate__animated animate__fadeInDown text-4xl font-bold tracking-tighter sm:text-5xl lg:text-[55px]"
            style={{ animationDelay: '200ms' }}
          >
            Asociación de Ingenieros de{' '}
            <span className="text-primary">Minas</span> del Ecuador
          </h1>
          <p
            className="portada-texto animate__animated animate__lightSpeedInRight text-lg md:text-2xl"
            style={{ animationDelay: '2s' }}
          >
            Promoviendo el desarrollo <strong>sostenible</strong> de la minería
            en Ecuador
          </p>
          <div className="flex flex-col justify-center gap-2 pt-4 sm:flex-row sm:gap-4">
            <a
              href="/contacto"
              className="animate__animated animate__zoomIn inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-base font-medium text-white transition-all duration-300 hover:scale-105"
              style={{ animationDelay: '1s' }}
            >
              Contáctanos
            </a>
            <a
              href="/quienes-somos"
              className="animate__animated animate__zoomIn group inline-flex h-11 items-center justify-center rounded-md border border-input bg-background/20 px-8 text-base font-medium transition-all duration-300 hover:scale-105 hover:bg-background/40"
              style={{ animationDelay: '1s' }}
            >
              Conoce más
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

function SlideJoin() {
  return (
    <div className="absolute inset-0">
      <img
        src="/images/home/hero-banner-3.jpeg"
        alt="Únete a AIME"
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="container mx-auto flex h-[70%] max-w-3xl flex-col items-center justify-around text-center text-white">
          <h1
            className="portada-titulo animate__animated animate__fadeInTopLeft font-barlow text-5xl font-bold tracking-tighter sm:text-7xl lg:text-8xl"
            style={{ animationDelay: '200ms' }}
          >
            ¡Únete a AIME!
          </h1>
          <p className="portada-texto text-lg md:text-2xl lg:text-3xl">
            Sé parte del cambio hacia una minería{' '}
            <strong>responsable, sostenible e innovadora</strong> en el país
          </p>
          <div
            className="animate__animated animate__bounceInUp flex flex-col justify-center gap-2 pt-4 sm:flex-row sm:gap-4"
            style={{ animationDelay: '1s' }}
          >
            <a
              href="/contacto"
              className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-base font-medium text-white transition-all duration-300 hover:scale-105"
            >
              Afíliate ahora
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function PortadaDiapositiva({
  slide,
  previa = false,
  alTerminar,
  alFallar,
}: {
  slide: Diapositiva
  previa?: boolean
  alTerminar?: () => void
  alFallar?: () => void
}) {
  const reproductor = useRef<HTMLVideoElement>(null)
  const [silenciado, setSilenciado] = useState(true)

  if (slide.tipo === 'institucional') return <SlideImage />
  if (slide.tipo === 'afiliacion') return <SlideJoin />
  const src = slide.ruta || undefined
  const saludo = src === '/videos/navidad-aime-2026.mp4'
  const style = {
    objectFit: slide.ajuste === 'contain' ? 'contain' : 'cover',
    objectPosition: ['center', 'left', 'right', 'top', 'bottom'].includes(
      slide.foco,
    )
      ? slide.foco
      : 'center',
  } as const
  const clase = 'absolute inset-0 h-full w-full bg-black'
  return slide.tipo === 'video' ? (
    <>
      <video
        ref={reproductor}
        className={saludo ? clase + ' portada-saludo' : clase}
        src={saludo ? src + '?v=campanillas' : src}
        style={style}
        aria-label={slide.nombre}
        poster={saludo ? '/images/portada-navidad-2026.jpg' : undefined}
        aria-description={
          saludo
            ? 'Música instrumental. Esta Navidad pensamos en quienes pasan las fiestas lejos de casa. Gracias a cada socio y a su familia por otro año juntos. Que la luz de estas fiestas los acompañe en cada turno. ¡Feliz Navidad y un próspero Año Nuevo! 2027. Asociación de Ingenieros de Minas del Ecuador.'
            : undefined
        }
        muted={silenciado}
        onVolumeChange={(event) => setSilenciado(event.currentTarget.muted)}
        playsInline
        controls
        autoPlay={!previa}
        preload={previa ? 'metadata' : 'auto'}
        onEnded={alTerminar}
        onError={alFallar}
      />
      {saludo && !previa && (
        <button
          type="button"
          className="absolute left-3 top-4 z-30 inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-2 text-sm text-white hover:bg-black/85 sm:left-auto sm:right-48 sm:px-3"
          onClick={() => {
            const video = reproductor.current
            if (!video) return
            video.muted = !video.muted
            if (!video.muted && video.paused) void video.play().catch(() => {})
          }}
        >
          {silenciado ? (
            <VolumeX size={17} aria-hidden />
          ) : (
            <Volume2 size={17} aria-hidden />
          )}
          {silenciado ? 'Activar sonido' : 'Silenciar'}
        </button>
      )}
    </>
  ) : (
    <img
      className={clase}
      style={style}
      src={src}
      alt={slide.nombre}
      onError={alFallar}
    />
  )
}
