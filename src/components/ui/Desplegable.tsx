import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Desplegable({
  titulo,
  children,
  clase,
  cabecera,
}: {
  titulo: ReactNode
  children: ReactNode
  clase?: string
  cabecera?: string
}) {
  return (
    <details className={cn('group/desplegable border-b', clase)}>
      <summary
        className={cn(
          'flex cursor-pointer list-none items-center justify-between gap-3 py-4 font-medium [&::-webkit-details-marker]:hidden',
          cabecera,
        )}
      >
        {titulo}
        <ChevronDown
          aria-hidden="true"
          className="h-4 w-4 shrink-0 transition-transform group-open/desplegable:rotate-180"
        />
      </summary>
      {children}
    </details>
  )
}
