import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function moverPosicion<T>(lista: T[], indice: number, paso: number) {
  const destino = indice + paso
  if (
    indice < 0 ||
    indice >= lista.length ||
    destino < 0 ||
    destino >= lista.length
  )
    return lista
  const orden = [...lista]
  const [item] = orden.splice(indice, 1)
  orden.splice(destino, 0, item)
  return orden
}
