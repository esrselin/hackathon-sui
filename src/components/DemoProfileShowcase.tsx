import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Users, ExternalLink, Sparkles, Zap, Globe, Heart, Share2, Eye } from 'lucide-react'

interface DemoProfile {
  id: string
  name: string
  title: string
  avatar: string
  bio: string
  links: Array<{
    title: string
    url: string
    icon: string
    color: string
  }>
  stats: {
    views: number
    clicks: number
    followers: number
  }
  nfts: number
  tokens: string[]
  isLive: boolean
}

const demoProfiles: DemoProfile[] = [
  {
    id: 'demo-1',
    name: 'Alex Chen',
    title: 'Web3 Developer & NFT Collector',
    avatar: '👨‍💻',
    bio: 'Building the future of decentralized applications. Passionate about blockchain technology and digital art.',
    links: [
      { title: 'Twitter', url: 'https://twitter.com', icon: '🐦', color: '#1DA1F2' },
      { title: 'GitHub', url: 'https://github.com', icon: '🐙', color: '#333' },
      { title: 'Portfolio', url: 'https://portfolio.com', icon: '💼', color: '#6366F1' },
      { title: 'Discord', url: 'https://discord.com', icon: '💬', color: '#5865F2' },
    ],
    stats: { views: 1247, clicks: 89, followers: 234 },
    nfts: 12,
    tokens: ['SUI', 'ETH', 'USDC'],
    isLive: true
  },
  {
    id: 'demo-2',
    name: 'Maya Rodriguez',
    title: 'DeFi Researcher & Content Creator',
    avatar: '👩‍🔬',
    bio: 'Exploring the depths of decentralized finance. Sharing insights on yield farming and protocol analysis.',
    links: [
      { title: 'YouTube', url: 'https://youtube.com', icon: '📺', color: '#FF0000' },
      { title: 'Medium', url: 'https://medium.com', icon: '📝', color: '#00AB6C' },
      { title: 'LinkedIn', url: 'https://linkedin.com', icon: '💼', color: '#0077B5' },
      { title: 'Telegram', url: 'https://telegram.org', icon: '✈️', color: '#0088CC' },
    ],
    stats: { views: 2156, clicks: 156, followers: 567 },
    nfts: 8,
    tokens: ['SUI', 'BTC', 'USDT'],
    isLive: false
  },
  {
    id: 'demo-3',
    name: 'Jordan Kim',
    title: 'NFT Artist & Community Builder',
    avatar: '🎨',
    bio: 'Creating digital art that bridges the physical and virtual worlds. Building communities around creativity.',
    links: [
      { title: 'OpenSea', url: 'https://opensea.io', icon: '🌊', color: '#2081E2' },
      { title: 'Instagram', url: 'https://instagram.com', icon: '📷', color: '#E4405F' },
      { title: 'Foundation', url: 'https://foundation.app', icon: '🏛️', color: '#000' },
      { title: 'SuperRare', url: 'https://superrare.com', icon: '💎', color: '#FF0050' },
    ],
    stats: { views: 3421, clicks: 234, followers: 1234 },
    nfts: 25,
    tokens: ['SUI', 'ETH', 'MATIC'],
    isLive: true
  }
]

export default function DemoProfileShowcase() {
  const [currentProfile, setCurrentProfile] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true)
      setTimeout(() => {
        setCurrentProfile((prev) => (prev + 1) % demoProfiles.length)
        setIsAnimating(false)
      }, 300)
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  const profile = demoProfiles[currentProfile]

  return (
    <div className="relative">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-gradient-to-r from-[#D4AF37]/20 to-transparent rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-gradient-to-l from-[#1B263B]/20 to-transparent rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 mb-4">
            <Sparkles className="w-6 h-6 text-[#D4AF37]" />
            <span className="text-lg font-semibold gradient-text">Live Demo Profiles</span>
            <Sparkles className="w-6 h-6 text-[#D4AF37]" />
          </div>
          <p className="text-[#9CA3AF] max-w-2xl mx-auto">
            See how real Web3 creators are using Sui LinkTree to showcase their digital identity
          </p>
        </div>

        {/* Demo Profile Card */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className={`card p-8 transition-all duration-500 ${isAnimating ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}>
            {/* Profile Header */}
            <div className="flex items-center space-x-6 mb-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#FFD369] flex items-center justify-center text-3xl">
                  {profile.avatar}
                </div>
                {profile.isLive && (
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-2xl font-bold" style={{ color: '#E5E5E5' }}>
                    {profile.name}
                  </h3>
                  {profile.isLive && (
                    <span className="px-2 py-1 text-xs font-medium bg-red-500/20 text-red-400 rounded-full border border-red-500/30">
                      LIVE
                    </span>
                  )}
                </div>
                <p className="text-[#D4AF37] font-medium mb-1">{profile.title}</p>
                <p className="text-sm text-[#9CA3AF]">{profile.bio}</p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 rounded-lg" style={{ backgroundColor: 'rgba(212, 175, 55, 0.1)' }}>
                <Eye className="w-5 h-5 text-[#D4AF37] mx-auto mb-1" />
                <div className="text-lg font-bold text-[#E5E5E5]">{profile.stats.views.toLocaleString()}</div>
                <div className="text-xs text-[#9CA3AF]">Views</div>
              </div>
              <div className="text-center p-3 rounded-lg" style={{ backgroundColor: 'rgba(27, 38, 59, 0.1)' }}>
                <Zap className="w-5 h-5 text-[#1B263B] mx-auto mb-1" />
                <div className="text-lg font-bold text-[#E5E5E5]">{profile.stats.clicks}</div>
                <div className="text-xs text-[#9CA3AF]">Clicks</div>
              </div>
              <div className="text-center p-3 rounded-lg" style={{ backgroundColor: 'rgba(255, 211, 105, 0.1)' }}>
                <Heart className="w-5 h-5 text-[#FFD369] mx-auto mb-1" />
                <div className="text-lg font-bold text-[#E5E5E5]">{profile.stats.followers}</div>
                <div className="text-xs text-[#9CA3AF]">Followers</div>
              </div>
            </div>

            {/* Links */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {profile.links.map((link, index) => (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 p-3 rounded-lg border border-[#2D3748] hover:border-[#D4AF37]/50 transition-all duration-300 hover:scale-105 group"
                >
                  <div className="text-2xl">{link.icon}</div>
                  <div className="flex-1">
                    <div className="font-medium text-[#E5E5E5] group-hover:text-[#D4AF37] transition-colors">
                      {link.title}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#D4AF37] transition-colors" />
                </a>
              ))}
            </div>

            {/* Web3 Assets */}
            <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: 'rgba(212, 175, 55, 0.1)' }}>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Globe className="w-5 h-5 text-[#D4AF37]" />
                  <span className="text-sm font-medium text-[#E5E5E5]">{profile.nfts} NFTs</span>
                </div>
                <div className="flex items-center space-x-1">
                  {profile.tokens.map((token, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 text-xs font-medium bg-[#2D3748] text-[#D4AF37] rounded-full"
                    >
                      {token}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Share2 className="w-4 h-4 text-[#9CA3AF]" />
                <span className="text-xs text-[#9CA3AF]">Share</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Indicators */}
        <div className="flex justify-center space-x-2 mb-8">
          {demoProfiles.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setIsAnimating(true)
                setTimeout(() => {
                  setCurrentProfile(index)
                  setIsAnimating(false)
                }, 300)
              }}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentProfile
                  ? 'bg-[#D4AF37] scale-125'
                  : 'bg-[#2D3748] hover:bg-[#D4AF37]/50'
              }`}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to={`/profile/${profile.id}`}
            className="btn-primary inline-flex items-center justify-center px-8 py-3 text-lg group"
          >
            <Users className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
            View Full Profile
            <ExternalLink className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
          
          <Link
            to="/create"
            className="btn-secondary inline-flex items-center justify-center px-8 py-3 text-lg group"
          >
            <Sparkles className="w-5 h-5 mr-2 group-hover:rotate-12 transition-transform" />
            Create Your Own
          </Link>
        </div>

        {/* Live Stats */}
        <div className="mt-8 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full" style={{ backgroundColor: 'rgba(212, 175, 55, 0.1)' }}>
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm text-[#9CA3AF]">
              <span className="text-[#D4AF37] font-medium">1,247</span> SuiNova profiles created today
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
