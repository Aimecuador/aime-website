import {
  Scale,
  Mountain,
  Database,
  Shield,
  Cpu,
  FileSearch,
  ClipboardCheck,
  User,
} from 'lucide-react'
import { Desplegable } from '@/components/ui/Desplegable'

import type { CollectionEntry } from 'astro:content'
const iconos: Record<string, typeof User> = {
  legal: Scale,
  geotecnia: Mountain,
  recursos: Database,
  ssa: Shield,
  tecnologia: Cpu,
  peritos: FileSearch,
  auditores: ClipboardCheck,
}

export function AccordionComisiones({ comisiones }: { comisiones: CollectionEntry<'comisiones'>['data']['contenido']['comisiones'] }) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="w-full">
        {comisiones.map((comision) => {
          const Icon = iconos[comision.id] ?? User
          return (
            <Desplegable
              key={comision.id}
              cabecera="group p-4 hover:no-underline group-open/desplegable:bg-muted"
              titulo={
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-start">
                    <h2 className="text-left text-xl font-semibold transition-colors group-open/desplegable:text-primary">
                      {comision.titulo}
                    </h2>
                    <span className="flex items-center text-[13px] text-muted-foreground">
                      <User className="mr-1 h-3 w-3" />
                      {comision.director}
                    </span>
                  </div>
                </div>
              }
            >
              <div className="px-4">
                <div className="pb-4 pt-2">
                  {/* Director de la comisión */}
                  <div className="mb-6 flex flex-col gap-4 rounded-lg p-4 sm:flex-row">
                    <div className="grid flex-shrink-0 place-items-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex flex-col justify-center">
                      <h3 className="text-lg font-semibold text-primary">
                        {comision.director}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {comision.cargo}
                      </p>
                    </div>
                  </div>

                  <p className="mb-4">{comision.descripcion}</p>

                  <div>
                    <h3 className="mb-3 flex items-center text-lg font-semibold">
                      <div className="mr-2 h-1 w-6 bg-primary"></div>
                      Funciones principales
                    </h3>
                    <ul className="list-disc space-y-2 pl-6">
                      {(comision.funciones || '')
                        .split('\n')
                        .filter(Boolean)
                        .map((funcion, index) => (
                          <li key={index} className="text-muted-foreground">
                            {funcion}
                          </li>
                        ))}
                    </ul>
                  </div>
                </div>
              </div>
            </Desplegable>
          )
        })}
      </div>
    </div>
  )
}
