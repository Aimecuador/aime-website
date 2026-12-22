import { TarjetaBlog } from './ArticuloBlog'
import { useState } from 'react'

type Noticia = {
  id: string
  titulo: string
  fecha: string
  imagen?: string | null
}
export default function NoticiasAime({ noticias }: { noticias: Noticia[] }) {
  const [limite, setLimite] = useState(9)
  return (
    <>
      {!!noticias.length && (
        <div className="my-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {noticias.slice(0, limite).map((noticia) => (
            <TarjetaBlog
              key={noticia.id}
              titulo={noticia.titulo}
              fecha={noticia.fecha}
              imagen={noticia.imagen}
              enlace={'/blog/' + noticia.id + '/'}
            />
          ))}
        </div>
      )}
      {noticias.length > limite && (
        <button
          type="button"
          className="mb-8 rounded-lg border px-4 py-2"
          onClick={() => setLimite(limite + 9)}
        >
          Cargar más noticias
        </button>
      )}
    </>
  )
}
