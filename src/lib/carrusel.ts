import type { CollectionEntry } from 'astro:content'

export type Diapositiva =
  CollectionEntry<'carrusel'>['data']['diapositivas'][number]
