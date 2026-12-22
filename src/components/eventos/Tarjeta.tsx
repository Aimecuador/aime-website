import { useRef, useState } from 'react'
import { Calendar, MapPin } from 'lucide-react'
import { fecha, ficha, type Evento } from '@/lib/agenda'

export default function Tarjeta({
  evento: e,
  detalle = false,
  previa = false,
}: {
  evento: Evento
  detalle?: boolean
  previa?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [media, setMedia] = useState({ url: '', titulo: '' })
  function abrir(url: string, titulo: string) {
    setMedia({ url, titulo })
    dialog.current?.showModal()
  }
  const btn = 'rounded-lg border px-4 py-2 text-sm font-semibold'
  return (
    <article className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-lg border bg-white md:grid-cols-2">
      {e.imagen && (
        <img
          className="h-full max-h-[450px] min-h-48 w-full bg-muted object-contain"
          src={e.imagen}
          alt={e.titulo}
        />
      )}
      <div className="flex flex-col justify-center gap-3 p-6">
        <span className="w-fit rounded-full bg-muted px-3 py-1 text-sm font-semibold">
          {e.historico ? 'Historial de eventos' : 'Evento AIME'}
        </span>
        <h2 className="font-barlow text-3xl font-bold">
          {e.titulo || 'Título del evento'}
        </h2>
        <p className="flex items-center gap-2">
          <Calendar size={18} />
          {fecha(e)}
        </p>
        <p className="flex items-center gap-2">
          <MapPin size={18} />
          {e.lugar}
        </p>
        {detalle && (
          <p className="whitespace-pre-line break-words">{e.descripcion}</p>
        )}
        <div className="flex flex-wrap gap-2">
          {e.enlace?.startsWith('https://') && (
            <a
              className={btn + ' bg-primary'}
              href={e.enlace}
              target="_blank"
              rel="noopener noreferrer"
            >
              Inscribirme
            </a>
          )}
          {e.qr && (
            <button
              type="button"
              className={btn}
              onClick={() => abrir(e.qr!, 'QR de inscripción')}
            >
              Escanear QR
            </button>
          )}
          {e.poster && (
            <button
              type="button"
              className={btn}
              onClick={() => abrir(e.poster!, 'Póster del evento')}
            >
              Ver póster
            </button>
          )}
          {!detalle && !previa && (
            <a className={btn} href={ficha(e.id)}>
              Ver ficha
            </a>
          )}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="m-auto max-h-[92vh] max-w-[94vw] rounded-xl p-4 backdrop:bg-black/70"
      >
        <button
          type="button"
          className={btn}
          onClick={() => dialog.current?.close()}
        >
          Cerrar
        </button>
        {media.url && (
          <img
            className="mx-auto max-h-[75vh] object-contain"
            src={media.url}
            alt={media.titulo}
          />
        )}
      </dialog>
    </article>
  )
}
