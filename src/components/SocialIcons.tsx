import { Youtube } from 'lucide-react'
import { cn } from '@/lib/utils'
import FacebookIcon from './icons/facebook'
import InstagramIcon from './icons/instagram'
import LinkedInIcon from './icons/linkedin'
import TikTokIcon from './icons/tiktok'
import TwitterXIcon from './icons/twitter-x'

const redes = [
  {
    nombre: 'Facebook',
    clave: 'facebook',
    Icon: FacebookIcon,
    fondo: 'bg-blue-600',
  },
  {
    nombre: 'Instagram',
    clave: 'instagram',
    Icon: InstagramIcon,
    fondo: 'bg-pink-500',
  },
  {
    nombre: 'LinkedIn',
    clave: 'linkedin',
    Icon: LinkedInIcon,
    fondo: 'bg-sky-700',
  },
  { nombre: 'TikTok', clave: 'tiktok', Icon: TikTokIcon, fondo: 'bg-black' },
  {
    nombre: 'X / Twitter',
    clave: 'twitter',
    Icon: TwitterXIcon,
    fondo: 'bg-black',
  },
  { nombre: 'YouTube', clave: 'youtube', Icon: Youtube, fondo: 'bg-red-600' },
]
interface SocialIconsProps {
  contacto: Record<string, unknown>
  className?: string
  iconClassName?: string
  iconColor?: string
  lateral?: boolean
}

export default function SocialIcons({
  contacto,
  className = '',
  iconClassName = 'h-5 w-5',
  iconColor = 'text-white',
  lateral = false,
}: SocialIconsProps) {
  return (
    <div
      className={cn(
        lateral
          ? 'fixed left-0 top-1/2 z-50 hidden -translate-y-1/2 flex-col md:flex'
          : 'flex flex-wrap gap-2 lg:gap-4',
        className,
      )}
    >
      {redes.filter(({ clave }) => contacto[clave]).map(({ nombre, clave, Icon, fondo }) => (
        <a
          key={clave}
          href={String(contacto[clave])}
          target="_blank"
          rel="noopener noreferrer"
          className={
            lateral
              ? 'flex size-10 items-center justify-center text-white hover:brightness-150 ' +
                fondo
              : 'transition-colors ' + iconColor
          }
          aria-label={nombre}
        >
          <Icon className={iconClassName} />
        </a>
      ))}
    </div>
  )
}
