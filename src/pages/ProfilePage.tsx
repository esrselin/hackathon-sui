import { ExternalLink, Copy, Share2, Twitter, Github, Linkedin, Instagram, Youtube, MessageCircle, Send, Eye, Zap, Globe, Shield, Star, TrendingUp, Users, Clock, MapPin, Briefcase, Award } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { profileService } from '../services/profileService'
import VipBar from '../components/VipBar'
import VipRewards from '../components/VipRewards'
import RewardBox from '../components/RewardBox'

// Enhanced demo profile data
const demoProfiles = {
  'demo-1': {
    objectId: 'demo-1',
    name: 'Alex Chen',
    title: 'Web3 Developer & NFT Collector',
    bio: 'Building the future of decentralized applications. Passionate about blockchain technology and digital art. Creating innovative solutions on Sui blockchain.',
    avatar: '👨‍💻',
    coverImage: 'https://images.unsplash.com/photo-1639322537228-f912d6b7b1b7?w=800&h=200&fit=crop',
    links: [
      {
        id: '1',
        title: 'Portfolio',
        url: 'https://alexchen.dev',
        description: 'My latest Web3 projects and experiments',
        icon: '💼',
        color: '#D4AF37'
      },
      {
        id: '2',
        title: 'NFT Collection',
        url: 'https://opensea.io/alexchen',
        description: 'Check out my digital art collection',
        icon: '🎨',
        color: '#FFD369'
      },
      {
        id: '3',
        title: 'Blog',
        url: 'https://blog.alexchen.dev',
        description: 'Thoughts on Web3 and blockchain technology',
        icon: '📝',
        color: '#1B263B'
      },
      {
        id: '4',
        title: 'DeFi Dashboard',
        url: 'https://defi.alexchen.dev',
        description: 'Track your DeFi portfolio',
        icon: '📊',
        color: '#D4AF37'
      }
    ],
    socialLinks: {
      twitter: 'alexchen_dev',
      github: 'alexchen',
      linkedin: 'alexchen-dev',
      discord: 'alexchen#1234',
      telegram: 'alexchen_dev'
    },
    stats: {
      views: 1247,
      clicks: 89,
      followers: 234,
      nfts: 12,
      tokens: ['SUI', 'ETH', 'USDC']
    },
    customFields: {
      location: 'San Francisco, CA',
      website: 'https://alexchen.dev',
      skills: 'React, TypeScript, Solidity, Sui, Move',
      experience: '5+ years in Web3',
      verified: true
    },
    isLive: true,
    lastActive: '2 minutes ago'
  },
  'demo-2': {
    objectId: 'demo-2',
    name: 'Maya Rodriguez',
    title: 'DeFi Researcher & Content Creator',
    bio: 'Exploring the depths of decentralized finance. Sharing insights on yield farming and protocol analysis. Building educational content for the Web3 community.',
    avatar: '👩‍🔬',
    coverImage: 'https://images.unsplash.com/photo-1639322537504-6427a16b0a28?w=800&h=200&fit=crop',
    links: [
      {
        id: '1',
        title: 'YouTube Channel',
        url: 'https://youtube.com/@mayarodriguez',
        description: 'DeFi tutorials and market analysis',
        icon: '📺',
        color: '#D4AF37'
      },
      {
        id: '2',
        title: 'Research Papers',
        url: 'https://research.mayarodriguez.com',
        description: 'In-depth DeFi protocol analysis',
        icon: '📚',
        color: '#FFD369'
      },
      {
        id: '3',
        title: 'Newsletter',
        url: 'https://newsletter.mayarodriguez.com',
        description: 'Weekly DeFi insights and updates',
        icon: '📧',
        color: '#1B263B'
      }
    ],
    socialLinks: {
      twitter: 'mayarodriguez_defi',
      github: '',
      linkedin: 'mayarodriguez-defi',
      discord: '',
      telegram: 'mayarodriguez_defi'
    },
    stats: {
      views: 2156,
      clicks: 156,
      followers: 567,
      nfts: 8,
      tokens: ['SUI', 'BTC', 'USDT']
    },
    customFields: {
      location: 'New York, NY',
      website: 'https://mayarodriguez.com',
      skills: 'DeFi, Research, Content Creation, Solidity',
      experience: '3+ years in DeFi',
      verified: true
    },
    isLive: false,
    lastActive: '1 hour ago'
  },
  'demo-3': {
    objectId: 'demo-3',
    name: 'Jordan Kim',
    title: 'NFT Artist & Community Builder',
    bio: 'Creating digital art that bridges the physical and virtual worlds. Building communities around creativity and supporting emerging artists in the Web3 space.',
    avatar: '🎨',
    coverImage: 'https://images.unsplash.com/photo-1639322537228-f912d6b7b1b7?w=800&h=200&fit=crop',
    links: [
      {
        id: '1',
        title: 'OpenSea Collection',
        url: 'https://opensea.io/jordankim',
        description: 'My latest NFT artworks',
        icon: '🌊',
        color: '#D4AF37'
      },
      {
        id: '2',
        title: 'Foundation',
        url: 'https://foundation.app/jordankim',
        description: 'Exclusive digital art pieces',
        icon: '🏛️',
        color: '#FFD369'
      },
      {
        id: '3',
        title: 'Art Gallery',
        url: 'https://gallery.jordankim.com',
        description: 'Physical and digital art showcase',
        icon: '🖼️',
        color: '#1B263B'
      },
      {
        id: '4',
        title: 'Artist Community',
        url: 'https://community.jordankim.com',
        description: 'Join our creative community',
        icon: '👥',
        color: '#D4AF37'
      }
    ],
    socialLinks: {
      twitter: 'jordankim_art',
      github: '',
      linkedin: '',
      discord: 'jordankim#5678',
      telegram: 'jordankim_art'
    },
    stats: {
      views: 3421,
      clicks: 234,
      followers: 1234,
      nfts: 25,
      tokens: ['SUI', 'ETH', 'MATIC']
    },
    customFields: {
      location: 'Los Angeles, CA',
      website: 'https://jordankim.com',
      skills: 'Digital Art, NFT Creation, Community Building',
      experience: '4+ years in digital art',
      verified: true
    },
    isLive: true,
    lastActive: '5 minutes ago'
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
  const { objectId } = useParams<{ objectId: string }>()
  const [copied, setCopied] = useState(false)
  const [viewCount, setViewCount] = useState(0)
  const [profile, setProfile] = useState(demoProfiles['demo-1'])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [profileXP, setProfileXP] = useState(0)
  
  // VIP Bar stats
  const [vipStats, setVipStats] = useState({
    views: 0,
    clicks: 0,
    followers: 0
  })

  // Calculate VIP level based on XP
  const calculateVipLevel = (views: number, clicks: number, followers: number) => {
    const totalXp = Math.floor(views * 0.1) + Math.floor(clicks * 0.5) + Math.floor(followers * 2)
    
    if (totalXp >= 5000) return 5 // Diamond
    if (totalXp >= 1500) return 4 // Platinum
    if (totalXp >= 500) return 3  // Gold
    if (totalXp >= 100) return 2  // Silver
    return 1 // Bronze
  }
  
  // Load real profile if objectId is not a demo
  useEffect(() => {
    const loadProfile = async () => {
      if (!objectId) return
      
      // Check if it's a demo profile
      if (objectId.startsWith('demo-')) {
        setProfile(demoProfiles[objectId as keyof typeof demoProfiles] || demoProfiles['demo-1'])
        return
      }
      
      // Load real profile from blockchain
      setIsLoading(true)
      setError(null)
      
      try {
        console.log('Loading profile with objectId:', objectId);
        const realProfile = await profileService.getProfile(objectId)
        console.log('Real profile loaded:', realProfile)
        if (realProfile) {
          // Convert blockchain profile to display format
          console.log('Converting profile for display...')
          setProfile({
            objectId: realProfile.id,
            name: realProfile.name,
            title: 'SuiNova Profile',
            bio: realProfile.bio,
            avatar: realProfile.avatar_url || '👤',
            coverImage: realProfile.cover_image_url || 'https://images.unsplash.com/photo-1639322537228-f912d6b7b1b7?w=800&h=200&fit=crop',
            links: Array.isArray(realProfile.links) ? realProfile.links.map((link: any) => {
              console.log('Mapping link:', link);
              return {
                id: (link.id || 0).toString(),
                title: link.title || '',
                url: link.url || '',
                description: link.description || '',
                icon: link.icon || '🌐',
                color: link.color || '#D4AF37'
              };
            }) : [],
            socialLinks: {
              twitter: realProfile.social_links.twitter || '',
              github: realProfile.social_links.github || '',
              linkedin: realProfile.social_links.linkedin || '',
              discord: realProfile.social_links.discord || '',
              telegram: realProfile.social_links.telegram || ''
            },
            customFields: {
              location: realProfile.custom_fields.location || '',
              website: realProfile.custom_fields.website || '',
              skills: realProfile.custom_fields.skills || '',
              experience: realProfile.custom_fields.experience || '',
              verified: realProfile.is_verified
            },
            stats: {
              views: realProfile.stats?.total_views || 0,
              clicks: realProfile.stats?.total_clicks || 0,
              followers: realProfile.stats?.total_followers || 0,
              nfts: realProfile.stats?.nft_count || 0,
              tokens: [(realProfile.stats?.token_count || 0).toString()]
            },
            isLive: realProfile.is_live,
            lastActive: 'Just now'
          } as any)
          
          // Set XP
          setProfileXP(realProfile.xp || 0)
        } else {
          setError('Profile not found')
        }
      } catch (error) {
        console.error('Error loading profile:', error)
        setError('Failed to load profile')
      } finally {
        setIsLoading(false)
      }
    }
    
    loadProfile()
  }, [objectId])

  // Update VIP stats when profile changes
  useEffect(() => {
    if (profile.stats) {
      setVipStats({
        views: profile.stats.views || 0,
        clicks: profile.stats.clicks || 0,
        followers: profile.stats.followers || 0
      })
    }
  }, [profile])

  useEffect(() => {
    // Simulate view count increment
    setViewCount(profile.stats.views)
    const interval = setInterval(() => {
      setViewCount(prev => prev + Math.floor(Math.random() * 3))
    }, 10000)
    return () => clearInterval(interval)
  }, [profile.stats.views])

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const shareProfile = async () => {
    const shareData = {
      title: `${profile.name} - SuiNova Profile`,
      text: profile.bio,
      url: window.location.href
    }

    try {
      // Use Web Share API if available (mobile/modern browsers)
      if (navigator.share) {
        await navigator.share(shareData)
        console.log('✅ Profile shared successfully')
      } else {
        // Fallback: Copy to clipboard
        await copyToClipboard()
        console.log('✅ Link copied to clipboard (share API not available)')
      }
    } catch (error) {
      console.error('❌ Error sharing profile:', error)
      // Fallback: just copy the link
      await copyToClipboard()
    }
  }

  const handleLinkClick = (link: any) => {
    // Track click for VIP system
    setVipStats(prev => ({
      ...prev,
      clicks: prev.clicks + 1
    }))
    
    // Open link in new tab
    window.open(link.url, '_blank', 'noopener,noreferrer')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0E0E10' }}>
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#E5E5E5]">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0E0E10' }}>
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn-primary"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0E0E10' }}>
      {/* Cover Image */}
      <div className="relative h-32 overflow-hidden">
        <img
          src={profile.coverImage}
          alt={`${profile.name} cover`}
          className="w-full h-full object-cover"
          onError={(e) => {
            // Fallback to gradient background if image fails to load
            e.currentTarget.style.display = 'none'
            e.currentTarget.parentElement!.style.background = 'linear-gradient(135deg, #D4AF37 0%, #FFD369 50%, #D4AF37 100%)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E10] via-[#0E0E10]/50 to-transparent"></div>
        
        {/* Live Status */}
        {profile.isLive && (
          <div className="absolute top-3 right-3 flex items-center space-x-2 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-full backdrop-blur-sm">
            <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
            <span className="text-xs font-medium text-red-400">LIVE</span>
          </div>
        )}
      </div>

      <div className="max-w-6xl mx-auto px-4 -mt-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-1 space-y-4">
            {/* VIP Bar */}
            <div className="card p-4">
              <VipBar 
                views={vipStats.views}
                clicks={vipStats.clicks}
                followers={vipStats.followers}
              />
            </div>

            {/* Profile Header */}
            <div className="card p-6">
              <div className="text-center">
                {/* Avatar */}
                <div className="relative inline-block mb-4">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#FFD369] flex items-center justify-center text-4xl border-4 border-[#0E0E10]">
                    {profile.avatar}
                  </div>
                  {profile.customFields.verified && (
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center border-2 border-[#0E0E10]">
                      <Shield className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
                
                {/* Profile Info */}
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <h1 className="text-2xl font-bold gradient-text">{profile.name}</h1>
                  {profile.customFields.verified && (
                    <Star className="w-5 h-5 text-blue-400" />
                  )}
                </div>
                <p className="text-[#D4AF37] font-medium mb-2">{profile.title}</p>
                <p className="text-[#9CA3AF] mb-4 text-sm">{profile.bio}</p>
                
                {/* Last Active */}
                <div className="flex items-center justify-center space-x-1 text-xs text-[#9CA3AF] mb-4">
                  <Clock className="w-3 h-3" />
                  <span>Last active {profile.lastActive}</span>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="btn-primary flex items-center justify-center space-x-2 group text-sm py-2"
                  >
                    <Copy className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                  </button>
                  <button 
                    onClick={shareProfile}
                    className="btn-secondary flex items-center justify-center space-x-2 group text-sm py-2"
                  >
                    <Share2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span>Share Profile</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="card p-4">
              <h3 className="text-sm font-semibold text-[#E5E5E5] mb-3 flex items-center">
                <TrendingUp className="w-4 h-4 mr-2 text-[#D4AF37]" />
                Statistics
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Eye className="w-4 h-4 text-[#D4AF37]" />
                    <span className="text-sm text-[#9CA3AF]">Views</span>
                  </div>
                  <span className="text-sm font-bold text-[#E5E5E5]">{viewCount.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Zap className="w-4 h-4 text-[#1B263B]" />
                    <span className="text-sm text-[#9CA3AF]">Clicks</span>
                  </div>
                  <span className="text-sm font-bold text-[#E5E5E5]">{profile.stats.clicks}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-[#FFD369]" />
                    <span className="text-sm text-[#9CA3AF]">Followers</span>
                  </div>
                  <span className="text-sm font-bold text-[#E5E5E5]">{profile.stats.followers}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Globe className="w-4 h-4 text-[#D4AF37]" />
                    <span className="text-sm text-[#9CA3AF]">NFTs</span>
                  </div>
                  <span className="text-sm font-bold text-[#E5E5E5]">{profile.stats.nfts}</span>
                </div>
              </div>
            </div>

            {/* VIP Rewards */}
            <div className="card p-4">
              <VipRewards 
                currentLevel={calculateVipLevel(vipStats.views, vipStats.clicks, vipStats.followers)}
                totalXp={Math.floor(vipStats.views * 0.1) + Math.floor(vipStats.clicks * 0.5) + Math.floor(vipStats.followers * 2)}
              />
            </div>

            {/* Reward Box - Only show for own profile */}
            {objectId && !objectId.startsWith('demo-') && (
              <RewardBox 
                profileId={objectId}
                currentXP={profileXP}
                onXPUpdate={setProfileXP}
              />
            )}

            {/* Web3 Assets */}
            <div className="card p-4">
              <h3 className="text-sm font-semibold text-[#E5E5E5] mb-3 flex items-center">
                <Globe className="w-4 h-4 mr-2 text-[#D4AF37]" />
                Web3 Assets
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.stats.tokens.map((token, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 text-xs font-medium bg-gradient-to-r from-[#D4AF37]/20 to-[#FFD369]/20 text-[#D4AF37] rounded-full border border-[#D4AF37]/30"
                  >
                    {token}
                  </span>
                ))}
              </div>
            </div>

            {/* Social Links */}
            {Object.entries(profile.socialLinks).some(([_, value]) => value) && (
              <div className="card p-4">
                <h3 className="text-sm font-semibold text-[#E5E5E5] mb-3 flex items-center">
                  <Users className="w-4 h-4 mr-2 text-[#1B263B]" />
                  Social Links
                </h3>
                <div className="flex flex-wrap gap-2">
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
                        className="w-10 h-10 rounded-full bg-[#1B263B] hover:bg-[#D4AF37]/20 border border-[#1B263B] hover:border-[#D4AF37]/50 flex items-center justify-center transition-all duration-300 hover:scale-110 group"
                      >
                        <Icon className="w-5 h-5 text-[#9CA3AF] group-hover:text-[#D4AF37] transition-colors" />
                      </a>
                    )
                  })}
                </div>
              </div>
            )}

            {/* About */}
            {Object.keys(profile.customFields).length > 0 && (
              <div className="card p-4">
                <h3 className="text-sm font-semibold text-[#E5E5E5] mb-3 flex items-center">
                  <Briefcase className="w-4 h-4 mr-2 text-[#FFD369]" />
                  About
                </h3>
                <div className="space-y-2">
                  {Object.entries(profile.customFields).map(([key, value]) => {
                    if (key === 'verified') return null
                    const iconMap: { [key: string]: any } = {
                      location: MapPin,
                      website: Globe,
                      skills: Award,
                      experience: TrendingUp
                    }
                    const Icon = iconMap[key] || Briefcase
                    
                    return (
                      <div key={key} className="flex items-center space-x-3 p-2 rounded-lg bg-[#1F1F23]/30 hover:bg-[#1F1F23]/50 transition-colors">
                        <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4 text-[#D4AF37]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium text-[#E5E5E5] capitalize mb-1">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </div>
                          <div className="text-xs text-[#9CA3AF] truncate">{value}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Links */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <h2 className="text-xl font-bold text-[#E5E5E5] mb-6 flex items-center">
                <ExternalLink className="w-5 h-5 mr-2 text-[#D4AF37]" />
                Links & Resources
              </h2>
              <div className="space-y-4">
                {profile.links.map((link, index) => (
                  <div
                    key={link.id}
                    onClick={() => handleLinkClick(link)}
                    className="block p-4 rounded-lg border border-[#1B263B] hover:border-[#D4AF37]/50 hover:bg-[#1F1F23]/30 transition-all duration-300 group cursor-pointer"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-center space-x-4">
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                        style={{ backgroundColor: `${link.color}20`, border: `1px solid ${link.color}40` }}
                      >
                        {link.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-[#E5E5E5] group-hover:text-[#D4AF37] transition-colors mb-1">
                          {link.title}
                        </h3>
                        {link.description && (
                          <p className="text-sm text-[#9CA3AF] mb-1">{link.description}</p>
                        )}
                        <p className="text-xs text-[#6B7280] truncate">{link.url}</p>
                      </div>
                      <ExternalLink className="w-5 h-5 text-[#9CA3AF] group-hover:text-[#D4AF37] transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-6 mt-6">
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-[#1E2329]/50 border border-[#2D3748]">
            <div className="w-2 h-2 bg-[#4FD1C5] rounded-full animate-pulse"></div>
            <span className="text-sm text-[#9CA3AF]">
              Powered by <span className="font-semibold text-[#4FD1C5]">SuiNova</span>
            </span>
          </div>
          <p className="text-xs text-[#6B7280] mt-2">
            Built on Sui Blockchain • Decentralized & Secure
          </p>
        </div>
      </div>
    </div>
  )
}