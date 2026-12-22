import type { FacebookPost } from 'types'

export async function fetchFacebookPosts(signal?: AbortSignal) {
  const url =
    'https://raw.githubusercontent.com/Aimecuador/AimeFacebookPosts/refs/heads/main/posts.json'

  try {
    const response = await fetch(url, { signal })
    const data: FacebookPost[] = await response.json()

    if (!response.ok || !Array.isArray(data)) {
      throw new Error('Error al obtener las publicaciones')
    }

    return data
  } catch (error) {
    throw error
  }
}

export function extractGalleryImages(post: FacebookPost): string[] {
  const images: string[] = []

  if (!post.attachments?.data) return post.full_picture ? [post.full_picture] : images

  for (const attachment of post.attachments.data) {
    if (attachment.type === 'photo' && attachment.media?.image?.src) {
      images.push(attachment.media.image.src)
    }

    if (attachment.type === 'album' && attachment.subattachments?.data) {
      for (const sub of attachment.subattachments.data) {
        if (sub.type === 'photo' && sub.media?.image?.src) {
          images.push(sub.media.image.src)
        }
      }
    }
  }

  return images.length || !post.full_picture ? images : [post.full_picture]
}

export async function getLastPost() {
  const posts = await fetchFacebookPosts()
  const postsWithPicture = posts.filter((post) => post.full_picture)
  return postsWithPicture[1]
}
