import { Twitter, Github, Linkedin, Instagram, Youtube, MessageCircle, Send, Globe } from 'lucide-react'

const socialIcons = {
  twitter: Twitter,
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  youtube: Youtube,
  discord: MessageCircle,
  telegram: Send,
  website: Globe,
}

interface SocialLinksProps {
  socialLinks: Record<string, string>
  size?: 'sm' | 'md' | 'lg'
}

export default function SocialLinks({ socialLinks, size = 'md' }: SocialLinksProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  }

  const iconSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  }

  const getSocialUrl = (platform: string, value: string) => {
    switch (platform) {
      case 'twitter':
        return `https://twitter.com/${value.replace('@', '')}`
      case 'github':
        return `https://github.com/${value}`
      case 'linkedin':
        return `https://linkedin.com/in/${value}`
      case 'instagram':
        return `https://instagram.com/${value.replace('@', '')}`
      case 'youtube':
        return value.startsWith('http') ? value : `https://youtube.com/@${value}`
      case 'discord':
        return `https://discord.com/users/${value}`
      case 'telegram':
        return `https://t.me/${value.replace('@', '')}`
      default:
        return value.startsWith('http') ? value : `https://${value}`
    }
  }

  return (
    <div className="flex justify-center gap-3">
      {Object.entries(socialLinks).map(([platform, value]) => {
        if (!value) return null
        const Icon = socialIcons[platform as keyof typeof socialIcons] || Globe

        return (
          <a
            key={platform}
            href={getSocialUrl(platform, value)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${sizeClasses[size]} bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors group`}
            title={`${platform.charAt(0).toUpperCase() + platform.slice(1)}: ${value}`}
          >
            <Icon className={`${iconSizeClasses[size]} text-gray-700 group-hover:text-primary-600 transition-colors`} />
          </a>
        )
      })}
    </div>
  )
}
