import { eventos, blog, carrusel } from '@/lib/esquemas-editoriales'
import { secciones } from '@/esquemas-secciones'
import { createRoot, type Root } from 'react-dom/client'
import type { ReactNode } from 'react'
import Tarjeta from '../eventos/Tarjeta'
import { ArticuloBlog } from '../sections/ArticuloBlog'
import PortadaDiapositiva from '../PortadaDiapositiva'
import type { Evento } from '@/lib/agenda'
import type { Diapositiva } from '@/lib/carrusel'
import estilos from '@/styles/globals.css?inline'
import portada from '../portada-diapositiva.css?inline'
import { useEffect, useState } from 'react'

interface Preview<T> {
  entry: { get(key: 'data'): { toJS(): T } }
  getAsset(path: string): { toString(): string }
}
type Render<T> = (data: T, asset: (path?: string | null) => string) => ReactNode
type Contenedor<T> = {
  props: Preview<T>
  nodo: HTMLDivElement
  raiz: Root
  actualizar(): void
}
interface Decap {
  registerEventListener(evento: {
    name: 'preSave'
    handler: (evento: {
      entry: {
        get(key: 'collection'): string
        get(key: 'data'): { toJS(): unknown }
      }
    }) => void
  }): void
  init(): void
  registerPreviewTemplate(nombre: string, componente: unknown): void
  registerPreviewStyle(css: string, opciones: { raw: boolean }): void
}
declare global {
  interface Window {
    CMS: Decap
    h: (elemento: string, props: object) => unknown
    createClass: (opciones: object) => unknown
  }
}

// Decap monta su propio React. La raíz local permite reutilizar las tarjetas con sus hooks.
function registrar<T>(nombre: string, vista: Render<T>) {
  window.CMS.registerPreviewTemplate(
    nombre,
    window.createClass({
      componentDidMount(this: Contenedor<T>) {
        this.raiz = createRoot(this.nodo)
        this.actualizar()
      },
      componentDidUpdate(this: Contenedor<T>) {
        this.actualizar()
      },
      componentWillUnmount(this: Contenedor<T>) {
        this.raiz.unmount()
      },
      actualizar(this: Contenedor<T>) {
        const asset = (path?: string | null) =>
          path ? String(this.props.getAsset(path) || path) : ''
        this.raiz.render(vista(this.props.entry.get('data').toJS(), asset))
      },
      render(this: Contenedor<T>) {
        return window.h('div', {
          ref: (nodo: HTMLDivElement) => {
            this.nodo = nodo
          },
        })
      },
    }),
  )
}

function VistaCarrusel({ diapositivas }: { diapositivas: Diapositiva[] }) {
  const [movil, setMovil] = useState(false)
  const [soloVisibles, setSoloVisibles] = useState(false)
  const lista = soloVisibles
    ? diapositivas.filter((d) => d.visible && !d.archivado)
    : diapositivas
  return (
    <div className="space-y-4 p-3">
      <div className="flex flex-wrap gap-3">
        <button onClick={() => setMovil(!movil)}>
          {movil ? 'Escritorio' : 'Móvil'}
        </button>
        <label>
          <input
            type="checkbox"
            checked={soloVisibles}
            onChange={(e) => setSoloVisibles(e.target.checked)}
          />{' '}
          Revisar orden visible
        </label>
      </div>
      {lista.map((d, i) => (
        <figure key={d.id || i}>
          <figcaption>
            {i + 1}. {d.nombre}
          </figcaption>
          <div
            data-marco-portada
            className={
              'relative overflow-hidden bg-secondary ' +
              (movil ? 'aspect-[9/16] max-w-[280px]' : 'aspect-video')
            }
          >
            <PortadaDiapositiva slide={d} previa />
          </div>
        </figure>
      ))}
    </div>
  )
}
function iniciarEditor() {
  const esquemas = { eventos, blog, carrusel, ...secciones }
  window.CMS.registerEventListener({
    name: 'preSave',
    handler: ({ entry }) => {
      const esquema = esquemas[entry.get('collection') as keyof typeof esquemas]
      const resultado = esquema.safeParse(
        JSON.parse(JSON.stringify(entry.get('data').toJS())),
      )
      if (!resultado.success) {
        throw new Error(
          resultado.error.issues
            .map((i) =>
              [i.path.join('.'), i.message].filter(Boolean).join(' — '),
            )
            .join('\n'),
        )
      }
    },
  })
  window.CMS.registerPreviewStyle(estilos + '\n' + portada, { raw: true })
  registrar<Evento>('eventos', (e, asset) => (
    <Tarjeta
      detalle
      previa
      evento={{
        ...e,
        imagen: asset(e.imagen),
        poster: asset(e.poster),
        qr: asset(e.qr),
        historico: Boolean(
          e.memoria?.fecha ||
            (e.retirar && Date.parse(e.retirar) <= Date.now()) ||
            (e.fin && Date.parse(e.fin) <= Date.now()),
        ),
      }}
    />
  ))
  registrar<{
    titulo: string
    publicada?: string
    autor: string
    categorias: string
    imagen?: string
    subtitulo?: string
    firma?: string
    video?: string
    resumen?: string
    contenido?: string
  }>('blog', (p, asset) => (
    <ArticuloBlog
      {...p}
      imagen={asset(p.imagen)}
      video={asset(p.video)}
      fecha={
        p.publicada
          ? new Date(p.publicada).toLocaleDateString('es-EC', {
              timeZone: 'America/Guayaquil',
              dateStyle: 'long',
            })
          : 'Borrador'
      }
    />
  ))
  registrar<{ diapositivas?: Diapositiva[] }>('portada', (p, asset) => (
    <VistaCarrusel
      diapositivas={(p.diapositivas || []).map((d) => ({
        ...d,
        ruta: asset(d.ruta),
      }))}
    />
  ))
  window.CMS.init()
}

export default function Editor() {
  useEffect(() => {
    if (!document.getElementById('nc-root')) iniciarEditor()
  }, [])
  return null
}
