import type { Evento } from '@/lib/agenda'
import Tarjeta from './Tarjeta'

type Vista = 'portada' | 'agenda' | 'historial'
export default function Agenda({
  vista,
  eventos,
}: {
  vista: Vista
  eventos: Evento[]
}) {
  if (!eventos.length && vista === 'historial') return null
  return (
    <div className="space-y-5">
      {eventos.map((e) => (
        <Tarjeta key={e.id} evento={e} />
      ))}
      {!eventos.length && (
        <p className="text-center text-muted-foreground">
          Por el momento no hay eventos anunciados.{' '}
          {vista === 'portada' && (
            <a className="underline" href="/eventos/">
              Ver la agenda y el historial
            </a>
          )}
        </p>
      )}
    </div>
  )
}
