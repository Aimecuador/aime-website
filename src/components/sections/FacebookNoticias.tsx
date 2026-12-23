import { fetchFacebookPosts } from '@/services/facebookPosts'
import { useEffect, useState } from 'react'
import type { FacebookPost } from 'types'

function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleDateString('es-ES', {
    timeZone: 'America/Guayaquil',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export default function FacebookNoticias() {
  const [posts, setPosts] = useState<FacebookPost[]>([])

  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)
    fetchFacebookPosts(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setPosts(data.slice(0, 2))
      })
      .catch(() => {})
      .finally(() => clearTimeout(timeout))
    return () => {
      controller.abort()
      clearTimeout(timeout)
    }
  }, [])

  return (
    <>
      {posts.length > 0 && (
        <div className="mx-auto mt-10 grid max-w-4xl gap-6 sm:grid-cols-2 lg:gap-8">
          {posts.map((post) => (
            <a
              key={post.permalink_url}
              href={post.permalink_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative overflow-hidden bg-secondary shadow-lg transition-shadow hover:shadow-xl lg:h-[400px]"
            >
              <img
                src={post.full_picture ?? '/images/home/hero-1-lg.webp'}
                onError={(event) => {
                  const img = event.currentTarget
                  if (img.getAttribute('src') !== '/images/home/hero-1-lg.webp')
                    img.src = '/images/home/hero-1-lg.webp'
                }}
                loading="lazy"
                referrerPolicy="no-referrer"
                alt=""
                className="aspect-[3/2] size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-primary">
                  {formatDate(post.created_time)}
                </p>
                <h3 className="font-barlow line-clamp-2 text-lg font-bold leading-tight text-white">
                  {post.message || 'Publicación de Facebook'}
                </h3>
              </div>
            </a>
          ))}
        </div>
      )}
      <p className="mt-6 text-center">
        <a
          className="font-semibold text-secondary underline underline-offset-4"
          href="https://www.facebook.com/AimeEcuador/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver todas las publicaciones de AIME en Facebook
        </a>
      </p>
    </>
  )
}
