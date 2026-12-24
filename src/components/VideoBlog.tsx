import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface Props {
  src: string
  poster?: string | null
  titulo: string
}

export default function VideoBlog({ src, poster, titulo }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const [mostrarBoton, setMostrarBoton] = useState(false)

  // El reproductor nativo también funciona antes de que se cargue React.
  useEffect(() => {
    setMostrarBoton(!!video.current?.paused && !video.current?.currentTime)
  }, [src])

  return (
    <div className="relative overflow-hidden rounded-lg bg-black shadow-lg">
      <video
        ref={video}
        data-video-blog=""
        aria-label={titulo}
        className="block aspect-[9/16] w-full object-contain"
        controls
        playsInline
        preload="none"
        src={src}
        poster={poster || undefined}
        onPlay={({ currentTarget }) => {
          setMostrarBoton(false)
          currentTarget.ownerDocument
            .querySelectorAll('video')
            .forEach((otro) => {
              if (otro !== currentTarget) otro.pause()
            })
        }}
        onEnded={() => setMostrarBoton(true)}
      />
      {mostrarBoton && (
        <button
          type="button"
          aria-label={`Reproducir video: ${titulo}`}
          className="absolute left-1/2 top-1/2 grid h-[68px] w-[68px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-[#f5a91c] text-[#211a10] shadow-lg hover:bg-[#ffbd40] focus-visible:outline focus-visible:outline-4 focus-visible:outline-white"
          onClick={() => {
            void video.current?.play().catch(() => setMostrarBoton(false))
          }}
        >
          <Play
            aria-hidden="true"
            className="ml-1 h-7 w-7"
            fill="currentColor"
          />
        </button>
      )}
    </div>
  )
}
