import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Plus, 
  X, 
  ArrowLeft, 
  User, 
  Link as LinkIcon, 
  Share2, 
  Sparkles, 
  Zap,
  Shield,
  Globe,
  Image as ImageIcon,
  CheckCircle,
  ExternalLink,
  Wallet,
  AlertCircle,
  Star
} from 'lucide-react'
import { useCurrentWallet, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import { profileService } from '../services/profileService'
import slotNFTService from '../services/slotNFTService'

interface LinkItem {
  id: string
  title: string
  url: string
  description?: string
  icon?: string
  color?: string
}

interface SocialPlatform {
  key: string
  label: string
  placeholder: string
  icon: string
  color: string
}

export default function CreateProfilePage() {
  const navigate = useNavigate()
  
  // Real wallet state from @mysten/dapp-kit
  const { currentWallet, connectionStatus } = useCurrentWallet()
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction()
  const isConnected = connectionStatus === 'connected'
  const address = currentWallet?.accounts?.[0]?.address || null
  const walletName = currentWallet?.name || null
  
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    avatar: '',
    coverImage: '',
    links: [] as LinkItem[],
    socialLinks: {
      twitter: '',
      discord: '',
      telegram: '',
      github: '',
      linkedin: '',
      instagram: '',
      youtube: '',
      tiktok: '',
    },
    customFields: {} as Record<string, string>
  })

  const [newLink, setNewLink] = useState({
    title: '',
    url: '',
    description: '',
    icon: '🌐',
    color: '#D4AF37'
  })

  const [showAddLink, setShowAddLink] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [previewMode, setPreviewMode] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [nftStatus, setNftStatus] = useState<any>(null)

  const socialPlatforms: SocialPlatform[] = [
    { key: 'twitter', label: 'Twitter', placeholder: '@username', icon: '🐦', color: '#1DA1F2' },
    { key: 'discord', label: 'Discord', placeholder: 'username#1234', icon: '💬', color: '#5865F2' },
    { key: 'telegram', label: 'Telegram', placeholder: '@username', icon: '✈️', color: '#0088CC' },
    { key: 'github', label: 'GitHub', placeholder: 'username', icon: '🐙', color: '#333333' },
    { key: 'linkedin', label: 'LinkedIn', placeholder: 'username', icon: '💼', color: '#0077B5' },
    { key: 'instagram', label: 'Instagram', placeholder: '@username', icon: '📷', color: '#E4405F' },
    { key: 'youtube', label: 'YouTube', placeholder: 'Channel URL', icon: '📺', color: '#FF0000' },
    { key: 'tiktok', label: 'TikTok', placeholder: '@username', icon: '🎵', color: '#000000' },
  ]

  const linkIcons = ['🌐', '🔗', '📱', '💻', '🎨', '📚', '🎵', '🎮', '💰', '🚀', '⚡', '🔥']
  const linkColors = ['#D4AF37', '#FFD369', '#1B263B', '#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

  // Load NFT status when address is available (first time)
  useEffect(() => {
    if (address) {
      loadNFTStatus()
    }
  }, [address])

  // Update NFT status when links change
  useEffect(() => {
    if (address) {
      loadNFTStatus()
    }
  }, [formData.links.length])

  const loadNFTStatus = async () => {
    if (!address) return
    
    try {
      const status = await slotNFTService.getNFTStatus(address, formData.links.length)
      console.log('📊 NFT Status loaded:', status)
      setNftStatus(status)
    } catch (error) {
      console.error('❌ Error loading NFT status:', error)
      // Set default status for free user
      setNftStatus({
        hasNFT: false,
        limit: 2,
        currentCount: formData.links.length,
        remaining: Math.max(0, 2 - formData.links.length),
        canAdd: formData.links.length < 2,
        message: `🆓 Free Plan: ${Math.max(0, 2 - formData.links.length)} of 2 links remaining`
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    
    // Wallet kontrolü
    if (!isConnected) {
      setError('Please connect your wallet first to create a profile on the blockchain.')
      return
    }
    
    // Required alanları kontrol et
    if (!formData.name.trim()) {
      setError('Please enter a display name.')
      return
    }
    
    if (!formData.bio.trim()) {
      setError('Please enter a bio/description.')
      return
    }
    
    // En az bir link eklenmiş olmalı
    if (formData.links.length === 0) {
      setError('Please add at least one link to your profile.')
      return
    }
    
    // Link'lerin geçerli olup olmadığını kontrol et
    for (const link of formData.links) {
      if (!link.title.trim()) {
        setError('All links must have a title.')
        return
      }
      if (!link.url.trim()) {
        setError('All links must have a URL.')
        return
      }
      // URL format kontrolü
      try {
        new URL(link.url)
      } catch {
        setError(`Invalid URL format: ${link.url}`)
        return
      }
    }
    
    setIsSubmitting(true)
    
    try {
      // Real blockchain integration
      console.log('Creating profile with wallet:', { walletName, address })
      console.log('Profile data:', formData)
      
      // Create profile on blockchain
      if (!address) {
        throw new Error('Wallet address not found');
      }
      
      const result = await profileService.createProfile({
        name: formData.name,
        bio: formData.bio,
        avatar_url: formData.avatar,
        cover_image_url: formData.coverImage,
        custom_fields: formData.customFields
      }, async (txb) => {
        return new Promise(async (resolve, reject) => {
          try {
            // Set sender
            if (address) {
              txb.setSender(address);
            }
            
            // Build and serialize the transaction
            const bytes = await txb.build({ client: profileService.getClient() });
            
            // Create new Transaction from bytes
            const transaction = Transaction.from(bytes);
            
            // Send transaction
            signAndExecuteTransaction(
              { 
                transaction,
              },
              {
                onSuccess: async (result) => {
                  console.log('✅ Transaction success:', result)
                  console.log('✅ Transaction digest:', result.digest)
                  
                  // Fetch full transaction details with objectChanges
                  try {
                    const txDetails = await profileService.getClient().getTransactionBlock({
                      digest: result.digest,
                      options: {
                        showObjectChanges: true,
                        showEffects: true,
                        showEvents: true,
                      }
                    });
                    
                    console.log('✅ Full transaction details:', txDetails)
                    resolve(txDetails as any)
                  } catch (error) {
                    console.error('❌ Error fetching transaction details:', error)
                    resolve(result as any)
                  }
                },
                onError: (error) => {
                  console.error('❌ Transaction error:', error)
                  reject(error)
                }
              }
            )
          } catch (error) {
            console.error('❌ Transaction error:', error)
            reject(error)
          }
        })
      }, address)
      
      console.log('Profile created:', result)
      
      if (!result.profileId) {
        throw new Error('Profile creation failed: No profile ID returned')
      }
      
      // Add links to profile
      for (const link of formData.links) {
        await profileService.addLink({
          profileId: result.profileId,
          title: link.title,
          url: link.url,
          description: link.description || '',
          icon: link.icon || '🌐',
          color: link.color || '#D4AF37'
        }, async (txb) => {
          return new Promise(async (resolve, reject) => {
            try {
              if (address) {
                txb.setSender(address);
              }
              
              const bytes = await txb.build({ client: profileService.getClient() });
              const transaction = Transaction.from(bytes);
              
              signAndExecuteTransaction(
                { 
                  transaction,
                },
                {
                  onSuccess: (result) => resolve(result as any),
                  onError: (error) => reject(error)
                }
              )
            } catch (error) {
              console.error('❌ Transaction error:', error)
              reject(error)
            }
          })
        })
      }
      
      // Add social links to profile
      for (const [platform, value] of Object.entries(formData.socialLinks)) {
        if (value.trim()) {
          await profileService.setSocialLink({
            profileId: result.profileId,
            platform,
            value: value.trim()
          }, async (txb) => {
            return new Promise(async (resolve, reject) => {
              try {
                if (address) {
                  txb.setSender(address);
                }
                
                const bytes = await txb.build({ client: profileService.getClient() });
                const transaction = Transaction.from(bytes);
                
                signAndExecuteTransaction(
                  { 
                    transaction,
                  },
                  {
                    onSuccess: (result) => resolve(result as any),
                    onError: (error) => reject(error)
                  }
                )
              } catch (error) {
                console.error('❌ Transaction error:', error)
                reject(error)
              }
            })
          })
        }
      }
      
      setSuccess(`Profile created successfully! Connected with ${walletName} wallet.`)
      
      // Başarı mesajı ve yönlendirme
      setTimeout(() => {
        navigate(`/profile/${result.profileId}`)
      }, 2000)
      
    } catch (error: any) {
      console.error('Error creating profile:', error)
      
      // Fee iadesi için kullanıcıyı bilgilendir
      if (error.message?.includes('Profile ID not found')) {
        setError('Profile creation failed but transaction was processed. The fee has been deducted. Please contact support for a refund or try again.')
      } else {
        setError(error.message || 'Failed to create profile. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const addLink = () => {
    if (newLink.title && newLink.url) {
      // Check link limit
      const currentLinkCount = formData.links.length;
      const limit = nftStatus?.limit || 2; // Default to 2 if not loaded
      const canAdd = nftStatus?.canAdd !== undefined ? nftStatus.canAdd : (currentLinkCount < 2);
      
      console.log('🔍 Add link check:', { 
        currentLinkCount, 
        limit, 
        canAdd, 
        nftStatus 
      });
      
      if (!canAdd) {
        const message = nftStatus?.message || `🆓 Free Plan: 0 of 2 links remaining`;
        setError(`Link limit reached! ${message}. Mint a SlotNFT to add more links.`)
        setShowAddLink(false)
        return
      }

      setFormData(prev => ({
        ...prev,
        links: [...prev.links, { ...newLink, id: Date.now().toString() }]
      }))
      setNewLink({ title: '', url: '', description: '', icon: '🌐', color: '#D4AF37' })
      setShowAddLink(false)
      
      // NFT status will auto-update via useEffect
    }
  }

  const removeLink = (index: number) => {
    setFormData(prev => ({
      ...prev,
      links: prev.links.filter((_, i) => i !== index)
    }))
    
    // NFT status will auto-update via useEffect
  }

  const updateSocialLink = (platform: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      socialLinks: {
        ...prev.socialLinks,
        [platform]: value
      }
    }))
  }

  const handleAvatarClick = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        // For demo purposes, we'll use a URL. In production, you'd upload to IPFS/Walrus
        const reader = new FileReader()
        reader.onload = (e) => {
          const result = e.target?.result as string
          setFormData(prev => ({ ...prev, avatar: result }))
        }
        reader.readAsDataURL(file)
      }
    }
    input.click()
  }

  const renderWalletStatus = () => (
    <div className="mb-6">
      {isConnected ? (
        <div className="card p-4 bg-gradient-to-r from-[#D4AF37]/10 to-[#FFD369]/10 border-[#D4AF37]/30">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center">
              <Wallet className="w-5 h-5 text-[#0E0E10]" />
            </div>
            <div>
              <div className="text-[#E5E5E5] font-semibold">Wallet Connected</div>
              <div className="text-sm text-[#9CA3AF]">
                {walletName || 'Unknown'} • {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'No address'}
              </div>
            </div>
            <div className="ml-auto">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-4 bg-gradient-to-r from-[#EF4444]/10 to-[#F59E0B]/10 border-[#EF4444]/30">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-[#EF4444] to-[#F59E0B] rounded-full flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-[#E5E5E5] font-semibold">Wallet Not Connected</div>
              <div className="text-sm text-[#9CA3AF]">
                Connect your wallet to create a profile on the blockchain
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      <div className="flex items-center space-x-4">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
              currentStep >= step 
                ? 'bg-gradient-to-r from-[#D4AF37] to-[#FFD369] text-[#0E0E10] shadow-lg' 
                : 'bg-[#1F1F23] text-[#9CA3AF] border border-[#1B263B]'
            }`}>
              {currentStep > step ? <CheckCircle className="w-5 h-5" /> : step}
            </div>
            {step < 3 && (
              <div className={`w-16 h-0.5 mx-2 transition-all duration-300 ${
                currentStep > step ? 'bg-gradient-to-r from-[#D4AF37] to-[#FFD369]' : 'bg-[#1B263B]'
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  )

  const renderBasicInfo = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full mb-4">
          <User className="w-8 h-8 text-[#0E0E10]" />
        </div>
        <h2 className="text-2xl font-bold text-[#E5E5E5] mb-2">Basic Information</h2>
        <p className="text-[#9CA3AF]">Let's start with the essentials</p>
      </div>

      {/* Avatar Upload */}
      <div className="text-center">
        <div className="relative inline-block">
          <div className="w-24 h-24 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center mb-4 mx-auto overflow-hidden">
            {formData.avatar ? (
              <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <ImageIcon className="w-8 h-8 text-[#0E0E10]" />
            )}
          </div>
          <button
            type="button"
            onClick={handleAvatarClick}
            className="absolute -bottom-2 -right-2 w-8 h-8 bg-[#1B263B] rounded-full flex items-center justify-center border-2 border-[#0E0E10] hover:bg-[#D4AF37] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#E5E5E5]" />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#E5E5E5] mb-2 flex items-center">
            <User className="w-4 h-4 mr-2 text-[#D4AF37]" />
            Display Name *
          </label>
          <input
            type="text"
            required
            className="input"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Your name or brand"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#E5E5E5] mb-2 flex items-center">
            <Globe className="w-4 h-4 mr-2 text-[#D4AF37]" />
            Bio *
          </label>
          <textarea
            required
            className="input min-h-[120px] resize-none"
            value={formData.bio}
            onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
            placeholder="Tell the world about yourself..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#E5E5E5] mb-2 flex items-center">
            <ImageIcon className="w-4 h-4 mr-2 text-[#D4AF37]" />
            Avatar URL
          </label>
          <input
            type="url"
            className="input"
            value={formData.avatar}
            onChange={(e) => setFormData(prev => ({ ...prev, avatar: e.target.value }))}
            placeholder="https://example.com/avatar.jpg"
          />
        </div>
      </div>
    </div>
  )

  const renderLinks = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full mb-4">
          <LinkIcon className="w-8 h-8 text-[#0E0E10]" />
        </div>
        <h2 className="text-2xl font-bold text-[#E5E5E5] mb-2">Your Links</h2>
        <p className="text-[#9CA3AF]">Share what matters to you</p>
      </div>

      {/* NFT Status Banner */}
      {nftStatus && (
        <div className={`p-4 rounded-lg border mb-4 ${
          nftStatus.hasNFT 
            ? 'bg-gradient-to-r from-[#D4AF37]/10 to-[#FFD369]/10 border-[#D4AF37]/30' 
            : 'bg-gradient-to-r from-[#1B263B]/10 to-[#6366F1]/10 border-[#1B263B]/30'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {nftStatus.hasNFT ? (
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              ) : (
                <Star className="w-5 h-5 text-[#6366F1]" />
              )}
              <div>
                <div className="text-[#E5E5E5] font-semibold">{nftStatus.message}</div>
                <div className="text-sm text-[#9CA3AF]">
                  {nftStatus.hasNFT ? (
                    `Each SlotNFT adds 1 extra link slot (${nftStatus.nftCount} NFT${nftStatus.nftCount > 1 ? 's' : ''} owned)`
                  ) : (
                    'Mint SlotNFTs to unlock more link slots (1 NFT = 1 extra link)'
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Links List */}
      <div className="space-y-3">
        {formData.links.map((link, index) => (
          <div key={link.id} className="card p-4 hover:border-[#D4AF37]/50 transition-all duration-300">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-lg"
                  style={{ backgroundColor: link.color || '#D4AF37' }}
                >
                  {link.icon || '🔗'}
                </div>
                <div>
                  <div className="font-semibold text-[#E5E5E5]">{link.title}</div>
                  <div className="text-sm text-[#9CA3AF] flex items-center">
                    <ExternalLink className="w-3 h-3 mr-1" />
                    {link.url}
                  </div>
                  {link.description && (
                    <div className="text-sm text-[#9CA3AF] mt-1">{link.description}</div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeLink(index)}
                className="text-[#9CA3AF] hover:text-[#EF4444] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Link Button */}
      <button
        type="button"
        onClick={() => setShowAddLink(true)}
        disabled={nftStatus && !nftStatus.canAdd}
        className="w-full card p-6 border-2 border-dashed border-[#1B263B] hover:border-[#D4AF37]/50 transition-all duration-300 text-center group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-[#1B263B]"
      >
        <Plus className="w-8 h-8 text-[#9CA3AF] group-hover:text-[#D4AF37] mx-auto mb-2 transition-colors" />
        <div className="text-[#E5E5E5] font-medium">
          {nftStatus && !nftStatus.canAdd ? 'Link Limit Reached' : 'Add New Link'}
        </div>
        <div className="text-sm text-[#9CA3AF]">
          {nftStatus && !nftStatus.canAdd 
            ? 'Mint a SlotNFT to add more links' 
            : 'Connect your world'
          }
        </div>
      </button>

    </div>
  )

  const renderSocialLinks = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full mb-4">
          <Share2 className="w-8 h-8 text-[#0E0E10]" />
        </div>
        <h2 className="text-2xl font-bold text-[#E5E5E5] mb-2">Social Links</h2>
        <p className="text-[#9CA3AF]">Connect your social presence</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {socialPlatforms.map((platform) => (
          <div key={platform.key} className="card p-4 hover:border-[#D4AF37]/30 transition-all duration-300">
            <div className="flex items-center space-x-3 mb-3">
              <div 
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                style={{ backgroundColor: platform.color }}
              >
                {platform.icon}
              </div>
              <label className="text-sm font-medium text-[#E5E5E5]">
                {platform.label}
              </label>
            </div>
            <input
              type="text"
              className="input"
              placeholder={platform.placeholder}
              value={formData.socialLinks[platform.key as keyof typeof formData.socialLinks] || ''}
              onChange={(e) => updateSocialLink(platform.key, e.target.value)}
            />
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0E0E10]">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-[#D4AF37]/10 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-[#1B263B]/10 to-transparent rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center text-[#9CA3AF] hover:text-[#E5E5E5] mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </button>
          
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full mb-6">
              <Sparkles className="w-10 h-10 text-[#0E0E10]" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-[#D4AF37] to-[#FFD369] bg-clip-text text-transparent mb-4">
              Create Your SuiNova Profile
            </h1>
            <p className="text-[#9CA3AF] text-lg max-w-2xl mx-auto">
              Build your Web3 identity, showcase your links, and connect with the decentralized world
            </p>
          </div>
        </div>

        {/* Wallet Status */}
        {renderWalletStatus()}

        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 card p-4 bg-gradient-to-r from-[#EF4444]/10 to-[#F59E0B]/10 border-[#EF4444]/30">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-5 h-5 text-[#EF4444] flex-shrink-0" />
              <div className="text-[#E5E5E5]">{error}</div>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 card p-4 bg-gradient-to-r from-[#10B981]/10 to-[#059669]/10 border-[#10B981]/30">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-5 h-5 text-[#10B981] flex-shrink-0" />
              <div className="text-[#E5E5E5]">{success}</div>
            </div>
          </div>
        )}

        {/* Step Indicator */}
        {renderStepIndicator()}

        {/* Main Content */}
        <div className="card p-8">
          <form onSubmit={handleSubmit}>
            {currentStep === 1 && renderBasicInfo()}
            {currentStep === 2 && renderLinks()}
            {currentStep === 3 && renderSocialLinks()}

            {/* Navigation */}
            <div className="flex justify-between items-center mt-12 pt-6 border-t border-[#1B263B]">
              <button
                type="button"
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1}
                className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <div className="flex items-center space-x-4">
                <button
                  type="button"
                  onClick={() => setPreviewMode(!previewMode)}
                  className="text-[#9CA3AF] hover:text-[#E5E5E5] transition-colors flex items-center"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Preview
                </button>
              </div>

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep(Math.min(3, currentStep + 1))}
                  disabled={
                    (currentStep === 1 && (!formData.name.trim() || !formData.bio.trim())) ||
                    (currentStep === 2 && formData.links.length === 0)
                  }
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting || !formData.name.trim() || !formData.bio.trim() || formData.links.length === 0 || !isConnected}
                  className="btn-primary inline-flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#0E0E10] border-t-transparent rounded-full animate-spin mr-2"></div>
                      Creating Profile...
                    </>
                  ) : !isConnected ? (
                    <>
                      <Wallet className="w-4 h-4 mr-2" />
                      Connect Wallet First
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Create Profile
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Web3 Features */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-[#0E0E10]" />
            </div>
            <h3 className="text-lg font-semibold text-[#E5E5E5] mb-2">On-Chain Security</h3>
            <p className="text-[#9CA3AF] text-sm">Your profile is secured by Sui blockchain</p>
          </div>

          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-6 h-6 text-[#0E0E10]" />
            </div>
            <h3 className="text-lg font-semibold text-[#E5E5E5] mb-2">Lightning Fast</h3>
            <p className="text-[#9CA3AF] text-sm">Instant transactions and updates</p>
          </div>

          <div className="card p-6 text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center mx-auto mb-4">
              <Globe className="w-6 h-6 text-[#0E0E10]" />
            </div>
            <h3 className="text-lg font-semibold text-[#E5E5E5] mb-2">Global Access</h3>
            <p className="text-[#9CA3AF] text-sm">Accessible from anywhere in the world</p>
          </div>
        </div>
      </div>

      {/* Add Link Modal - Outside of all containers */}
      {showAddLink && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="card max-w-3xl w-full p-8 my-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-[#E5E5E5]">Add New Link</h3>
              <button
                onClick={() => setShowAddLink(false)}
                className="text-[#9CA3AF] hover:text-[#E5E5E5] p-1 rounded-lg hover:bg-[#1F1F23] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#E5E5E5] mb-2">Title *</label>
                <input
                  type="text"
                  className="input w-full"
                  placeholder="Site Name"
                  value={newLink.title}
                  onChange={(e) => setNewLink(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E5E5E5] mb-2">URL *</label>
                <input
                  type="url"
                  className="input w-full"
                  placeholder="https://example.com"
                  value={newLink.url}
                  onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E5E5E5] mb-2">Description</label>
                <input
                  type="text"
                  className="input w-full"
                  placeholder="Description (optional)"
                  value={newLink.description}
                  onChange={(e) => setNewLink(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E5E5E5] mb-3">Icon</label>
                <div className="grid grid-cols-6 md:grid-cols-8 gap-3">
                  {linkIcons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setNewLink(prev => ({ ...prev, icon }))}
                      className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl transition-all ${
                        newLink.icon === icon 
                          ? 'ring-2 ring-[#D4AF37] bg-[#D4AF37]/20' 
                          : 'hover:bg-[#1F1F23] border border-[#1B263B]'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E5E5E5] mb-3">Color</label>
                <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                  {linkColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewLink(prev => ({ ...prev, color }))}
                      className={`w-14 h-14 rounded-full transition-all ${
                        newLink.color === color ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-6 border-t border-[#1B263B]">
                <button
                  type="button"
                  onClick={() => setShowAddLink(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={addLink}
                  disabled={!newLink.title || !newLink.url}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
