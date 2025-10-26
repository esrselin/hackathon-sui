import { ExternalLink, Copy, Share2, Twitter, Github, Linkedin, Instagram, Youtube, MessageCircle, Send } from 'lucide-react'
import { useState } from 'react'

// Demo profile data
const demoProfile = {
  objectId: 'demo',
  name: 'John Doe',
  bio: 'Web3 Developer & Blockchain Enthusiast. Building the future of decentralized applications.',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
  links: [
    {
      id: '1',
      title: 'My Portfolio',
      url: 'https://johndoe.dev',
      description: 'Check out my latest projects and work'
    },
    {
      id: '2',
      title: 'Blog',
      url: 'https://blog.johndoe.dev',
      description: 'Thoughts on Web3 and blockchain technology'
    },
    {
      id: '3',
      title: 'GitHub',
      url: 'https://github.com/johndoe',
      description: 'Open source projects and contributions'
    }
  ],
  socialLinks: {
    twitter: 'johndoe',
    github: 'johndoe',
    linkedin: 'johndoe',
    instagram: 'johndoe',
    youtube: 'https://youtube.com/@johndoe',
    discord: 'johndoe#1234',
    telegram: 'johndoe'
  },
  customFields: {
    location: 'San Francisco, CA',
    website: 'https://johndoe.dev',
    skills: 'React, TypeScript, Solidity, Sui'
  }
}

const socialIcons = {
  twitter: Twitter,
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  youtube: Youtube,
  discord: MessageCircle,
  telegram: Send,
}

export default function ProfilePage() {
  const [copied, setCopied] = useState(false)
  
  // For demo purposes, use demo profile data
  const profile = demoProfile

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="text-center mb-8">
        {profile.avatar && (
          <img
            src={profile.avatar}
            alt={profile.name}
            className="w-32 h-32 rounded-full mx-auto mb-4 object-cover border-4 border-white shadow-lg"
          />
        )}
        
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{profile.name}</h1>
        {profile.bio && (
          <p className="text-gray-600 mb-4">{profile.bio}</p>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center gap-2 mb-6">
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <Copy className="w-4 h-4" />
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      </div>

      {/* Social Links */}
      {Object.entries(profile.socialLinks).some(([_, value]) => value) && (
        <div className="mb-6">
          <div className="flex justify-center gap-3">
            {Object.entries(profile.socialLinks).map(([platform, value]) => {
              if (!value) return null
              const Icon = socialIcons[platform as keyof typeof socialIcons]
              if (!Icon) return null

              return (
                <a
                  key={platform}
                  href={platform === 'twitter' ? `https://twitter.com/${value.replace('@', '')}` :
                        platform === 'github' ? `https://github.com/${value}` :
                        platform === 'linkedin' ? `https://linkedin.com/in/${value}` :
                        platform === 'instagram' ? `https://instagram.com/${value.replace('@', '')}` :
                        platform === 'youtube' ? value :
                        platform === 'discord' ? `https://discord.com/users/${value}` :
                        platform === 'telegram' ? `https://t.me/${value.replace('@', '')}` :
                        value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                >
                  <Icon className="w-5 h-5 text-gray-700" />
                </a>
              )
            })}
          </div>
        </div>
      )}

      {/* Links */}
      <div className="space-y-3">
        {profile.links.map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-4 bg-white rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                  {link.title}
                </h3>
                {link.description && (
                  <p className="text-sm text-gray-600 mt-1">{link.description}</p>
                )}
                <p className="text-xs text-gray-500 mt-1 truncate">{link.url}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-primary-600 transition-colors flex-shrink-0 ml-2" />
            </div>
          </a>
        ))}
      </div>

      {/* Custom Fields */}
      {Object.keys(profile.customFields).length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Additional Info</h2>
          <div className="space-y-2">
            {Object.entries(profile.customFields).map(([key, value]) => (
              <div key={key} className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm font-medium text-gray-700 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </div>
                <div className="text-sm text-gray-600">{value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center mt-8 pt-6 border-t border-gray-200">
        <p className="text-xs text-gray-500">
          Powered by <span className="font-semibold">Walrus LinkTree</span>
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Built on Sui Blockchain
        </p>
      </div>
    </div>
  )
}
