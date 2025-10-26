import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCurrentWallet, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { profileService } from '../services/profileService'
import slotNFTService from '../services/slotNFTService'
import { uploadImageToWalrus } from '../services/walrusService'
import { 
  ArrowLeft, 
  User, 
  Link as LinkIcon, 
  Trash2, 
  Plus, 
  Save, 
  X,
  Settings as SettingsIcon,
  Star,
  Sparkles,
  Upload,
  Image as ImageIcon
} from 'lucide-react'

interface LinkItem {
  id: string
  title: string
  url: string
  description?: string
  icon?: string
  color?: string
}


export default function SettingsPage() {
  const navigate = useNavigate()
  const { currentWallet, connectionStatus } = useCurrentWallet()
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction()
  const isConnected = connectionStatus === 'connected'
  const address = currentWallet?.accounts?.[0]?.address || null
  const walletName = currentWallet?.name || null

  const [formData, setFormData] = useState({
    name: 'My Web3 Profile',
    bio: 'Building the future of decentralized identity',
    avatar: '',
    coverImage: '',
    customFields: [] as Array<{ key: string; value: string }>
  })

  const [links, setLinks] = useState<LinkItem[]>([
    {
      id: '1',
      title: 'Portfolio',
      url: 'https://portfolio.example.com',
      description: 'My work and projects',
      icon: '💼',
      color: '#D4AF37'
    },
    {
      id: '2',
      title: 'GitHub',
      url: 'https://github.com/username',
      description: 'Code repositories',
      icon: '🐙',
      color: '#1B263B'
    }
  ])


  const [showAddLink, setShowAddLink] = useState(false)
  const [newLink, setNewLink] = useState<LinkItem>({
    id: '',
    title: '',
    url: '',
    description: '',
    icon: '🌐',
    color: '#D4AF37'
  })

  // Loading states
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingLink, setIsAddingLink] = useState(false)
  const [isRemovingLink, setIsRemovingLink] = useState<string | null>(null)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [isUploadingCover, setIsUploadingCover] = useState(false)
  
  // UI states
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [profileId, setProfileId] = useState<string | null>(null)
  
  // SlotNFT states
  const [nftStatus, setNftStatus] = useState<any>(null)
  const [isMintingNFT, setIsMintingNFT] = useState(false)


  const linkIcons = ['🌐', '🔗', '📱', '💻', '🎨', '📚', '🎵', '🎮', '💰', '🚀', '⚡', '🔥']
  const linkColors = ['#D4AF37', '#FFD369', '#1B263B', '#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

  /**
   * Handle avatar file upload
   */
  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('❌ Lütfen bir resim dosyası seçin (JPG, PNG, GIF, WEBP)')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('❌ Resim boyutu 5MB\'dan küçük olmalı\n\nDosya boyutu: ' + (file.size / 1024 / 1024).toFixed(2) + ' MB')
      return
    }

    setIsUploadingAvatar(true)
    try {
      console.log('📸 Uploading avatar...', {
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        type: file.type
      })
      
      const imageUrl = await uploadImageToWalrus(file)
      setFormData(prev => ({ ...prev, avatar: imageUrl }))
      
      alert('✅ Profil fotoğrafı yüklendi!\n\nURL: ' + imageUrl)
      console.log('✅ Avatar uploaded:', imageUrl)
    } catch (error: any) {
      console.error('❌ Avatar upload failed:', error)
      const errorMsg = error.message || error.toString()
      alert('❌ Profil fotoğrafı yüklenemedi!\n\nHata: ' + errorMsg + '\n\nLütfen:\n1. İnternet bağlantınızı kontrol edin\n2. Walrus servisinin çalıştığından emin olun\n3. Veya direkt URL girebilirsiniz')
    } finally {
      setIsUploadingAvatar(false)
      // Reset file input
      event.target.value = ''
    }
  }

  /**
   * Handle cover image file upload
   */
  const handleCoverUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('❌ Lütfen bir resim dosyası seçin (JPG, PNG, GIF, WEBP)')
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('❌ Resim boyutu 10MB\'dan küçük olmalı\n\nDosya boyutu: ' + (file.size / 1024 / 1024).toFixed(2) + ' MB')
      return
    }

    setIsUploadingCover(true)
    try {
      console.log('🖼️ Uploading cover image...', {
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        type: file.type
      })
      
      const imageUrl = await uploadImageToWalrus(file)
      setFormData(prev => ({ ...prev, coverImage: imageUrl }))
      
      alert('✅ Kapak fotoğrafı yüklendi!\n\nURL: ' + imageUrl)
      console.log('✅ Cover image uploaded:', imageUrl)
    } catch (error: any) {
      console.error('❌ Cover upload failed:', error)
      const errorMsg = error.message || error.toString()
      alert('❌ Kapak fotoğrafı yüklenemedi!\n\nHata: ' + errorMsg + '\n\nLütfen:\n1. İnternet bağlantınızı kontrol edin\n2. Walrus servisinin çalıştığından emin olun\n3. Veya direkt URL girebilirsiniz')
    } finally {
      setIsUploadingCover(false)
      // Reset file input
      event.target.value = ''
    }
  }

  useEffect(() => {
    if (!isConnected) {
      navigate('/')
    } else if (address) {
      loadProfile()
    }
  }, [isConnected, address, navigate])

  // Update NFT status when links change
  useEffect(() => {
    if (address && links.length >= 0) {
      loadNFTStatus()
    }
  }, [links.length, address])

  const loadNFTStatus = async () => {
    if (!address) return
    
    try {
      const status = await slotNFTService.getNFTStatus(address, links.length)
      console.log('📊 NFT Status loaded:', status)
      setNftStatus(status)
    } catch (error) {
      console.error('❌ Error loading NFT status:', error)
      // Set default status for free user
      setNftStatus({
        hasNFT: false,
        limit: 2,
        currentCount: links.length,
        remaining: Math.max(0, 2 - links.length),
        canAdd: links.length < 2,
        message: `🆓 Free Plan: ${Math.max(0, 2 - links.length)} of 2 links remaining`
      })
    }
  }

  const handleMintNFT = async () => {
    setIsMintingNFT(true)
    setError(null)
    
    try {
      await slotNFTService.mintSlotNFT(executeTransaction)
      showSuccessMessage('SlotNFT minted successfully! You can now add unlimited links.')
      
      // Reload NFT status
      setTimeout(() => {
        loadNFTStatus()
      }, 2000)
    } catch (error: any) {
      console.error('Error minting NFT:', error)
      setError(error.message || 'Failed to mint SlotNFT')
    } finally {
      setIsMintingNFT(false)
    }
  }

  const loadProfile = async () => {
    if (!address) return
    
    console.log('Loading profile for address:', address);
    setIsLoading(true)
    try {
      const profile = await profileService.getProfileByOwner(address)
      console.log('Profile loaded in Settings:', profile);
      if (profile) {
        setProfileId(profile.id)
        setFormData({
          name: profile.name,
          bio: profile.bio,
          avatar: profile.avatar_url,
          coverImage: profile.cover_image_url,
          customFields: Object.entries(profile.custom_fields).map(([key, value]) => ({ key, value }))
        })
        // Links array kontrolü
        console.log('Profile links:', profile.links);
        if (Array.isArray(profile.links)) {
          const mappedLinks = profile.links.map(link => ({
            id: link.id.toString(),
            title: link.title,
            url: link.url,
            description: link.description,
            icon: link.icon,
            color: link.color
          }));
          console.log('Mapped links:', mappedLinks);
          setLinks(mappedLinks);
        } else {
          console.warn('Profile links is not an array:', profile.links)
          setLinks([])
        }
      } else {
        setError('No profile found. Please create a profile first.')
      }
    } catch (error) {
      console.error('Error loading profile:', error)
      setError('Failed to load profile data')
    } finally {
      setIsLoading(false)
    }
  }


  /**
   * Prepare custom fields for blockchain update
   */
  const prepareCustomFields = (): Record<string, string> => {
    return formData.customFields.reduce((acc, field) => {
      if (field.key.trim() && field.value.trim()) {
        acc[field.key] = field.value
      }
      return acc
    }, {} as Record<string, string>)
  }

  const handleSave = async () => {
    // Validation
    if (!profileId) {
      setError('No profile found. Please create a profile first.')
      return
    }

    if (!formData.name.trim()) {
      setError('Display name is required.')
      return
    }

    setIsSaving(true)
    setError(null)
    setSuccess(null)

    try {
      console.log('💾 Starting settings save process...')
      
      // Update profile information
      console.log('📝 Updating profile information...')
      await profileService.updateProfile({
        profileId,
        name: formData.name.trim(),
        bio: formData.bio.trim(),
        avatar_url: formData.avatar.trim(),
        cover_image_url: formData.coverImage.trim(),
        custom_fields: prepareCustomFields()
      }, executeTransaction)
      
      // Show success message immediately
      showSuccessMessage('Settings saved successfully!')
      
      // Log transaction success (no state changes)
      console.log('✅ Settings saved to blockchain successfully')
      
    } catch (error: any) {
      console.error('❌ Error saving settings:', error)
      setError(error.message || 'Failed to save settings')
    } finally {
      setIsSaving(false)
    }
  }

  // ===== HELPER FUNCTIONS =====
  
  /**
   * Execute transaction with proper error handling
   */
  const executeTransaction = async (txb: any): Promise<any> => {
    return new Promise(async (resolve, reject) => {
      try {
        // Set sender
        if (address) {
          txb.setSender(address);
        }
        
        // Build and convert to new Transaction API
        const bytes = await txb.build({ client: profileService.getClient() });
        const { Transaction } = await import('@mysten/sui/transactions');
        const transaction = Transaction.from(bytes);
        
        // Send transaction
        signAndExecuteTransaction(
          { 
            transaction,
          },
          {
            onSuccess: async (result) => {
              console.log('✅ Transaction success:', result);
              
              // Fetch full transaction details with retry logic
              // Sometimes the transaction is not immediately indexed by the RPC node
              const fetchWithRetry = async (retries = 3, delay = 1000) => {
                for (let i = 0; i < retries; i++) {
                  try {
                    const txDetails = await profileService.getClient().getTransactionBlock({
                      digest: result.digest,
                      options: {
                        showObjectChanges: true,
                        showEffects: true,
                        showEvents: true,
                      }
                    });
                    return txDetails;
                  } catch (error: any) {
                    if (i === retries - 1) {
                      console.warn('⚠️ Could not fetch transaction details after retries. Using basic result.');
                      return result;
                    }
                    // Wait before retry
                    await new Promise(resolve => setTimeout(resolve, delay));
                  }
                }
                return result;
              };
              
              try {
                const txDetails = await fetchWithRetry();
                resolve(txDetails as any);
              } catch (error) {
                console.warn('⚠️ Error in transaction details fetch, using basic result:', error);
                resolve(result as any);
              }
            },
            onError: (error) => {
              console.error('❌ Transaction error:', error);
              reject(error);
            }
          }
        );
      } catch (error) {
        console.error('❌ Transaction error:', error);
        reject(error);
      }
    })
  }


  /**
   * Reset new link form to default state
   */
  const resetNewLinkForm = () => {
    setNewLink({ 
      id: '', 
      title: '', 
      url: '', 
      description: '', 
      icon: '🌐', 
      color: '#D4AF37' 
    })
    setShowAddLink(false)
  }

  /**
   * Show success message with auto-hide
   */
  const showSuccessMessage = (message: string) => {
    setSuccess(message)
    setTimeout(() => setSuccess(null), 3000)
  }

  // ===== MAIN FUNCTIONS =====

  const addLink = async () => {
    // Validation
    if (!profileId) {
      setError('No profile found. Please create a profile first.')
      return
    }

    if (!newLink.title || !newLink.url) {
      setError('Please fill in both title and URL fields.')
      return
    }

    // Check link limit
    if (nftStatus && !nftStatus.canAdd) {
      setError(`Link limit reached! ${nftStatus.message}`)
      return
    }

    setIsAddingLink(true)
    setError(null)

    try {
      console.log('🚀 Starting link addition process...')
      
      // Execute blockchain transaction
      const result = await profileService.addLink({
        profileId,
        title: newLink.title,
        url: newLink.url,
        description: newLink.description || '',
        icon: newLink.icon || '🌐',
        color: newLink.color || '#D4AF37'
      }, executeTransaction)

      console.log('✅ Transaction completed successfully')
      
      // Optimistic update - immediately show in UI
      const linkWithId = { 
        ...newLink, 
        id: (result as any).linkId || Date.now().toString() 
      }
      setLinks(prev => [...prev, linkWithId])
      
      // Reset form
      resetNewLinkForm()
      
      // NFT status will auto-update via useEffect
      
      // Show success message immediately
      showSuccessMessage('Link added successfully!')
      
      // Log transaction success (no state changes)
      console.log('✅ Link added to blockchain successfully')
      
      // Redirect to profile page after a short delay
      setTimeout(() => {
        if (profileId) {
          navigate(`/profile/${profileId}`)
        }
      }, 2000) // 2 second delay to show success message
      
    } catch (error: any) {
      console.error('❌ Error adding link:', error)
      setError(error.message || 'Failed to add link')
    } finally {
      setIsAddingLink(false)
    } 
  }

  const removeLink = async (id: string) => {
    // Validation
    if (!profileId) {
      setError('No profile found. Please create a profile first.')
      return
    }

    setIsRemovingLink(id)
    setError(null)

    try {
      console.log('🗑️ Starting link removal process...')
      
      const linkId = parseInt(id)
      
      // Execute blockchain transaction
      await profileService.removeLink(profileId, linkId, executeTransaction)
      
      console.log('✅ Link removal transaction completed')
      
      // Optimistic update - immediately remove from UI
      setLinks(prev => prev.filter(link => link.id !== id))
      
      // NFT status will auto-update via useEffect
      
      showSuccessMessage('Link removed successfully!')
      
    } catch (error: any) {
      console.error('❌ Error removing link:', error)
      setError(error.message || 'Failed to remove link')
    } finally {
      setIsRemovingLink(null)
    }
  }


  if (!isConnected) {
    return null
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0E0E10' }}>
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#D4AF37] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-[#E5E5E5]">Loading profile...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0E0E10' }}>
      {/* Header */}
      <div className="bg-gradient-to-r from-[#D4AF37]/10 to-[#FFD369]/10 border-b border-[#1B263B]">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center space-x-4 mb-6">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-lg bg-[#1F1F23] hover:bg-[#1B263B] transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-[#E5E5E5]" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center">
                <SettingsIcon className="w-5 h-5 text-[#0E0E10]" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-[#E5E5E5]">Settings</h1>
                <p className="text-[#9CA3AF]">Manage your profile and links</p>
              </div>
            </div>
          </div>

          {/* Wallet Info */}
          <div className="card p-4 bg-gradient-to-r from-[#D4AF37]/10 to-[#FFD369]/10 border-[#D4AF37]/30">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-[#0E0E10]" />
              </div>
              <div>
                <div className="text-[#E5E5E5] font-semibold">{walletName}</div>
                <div className="text-sm text-[#9CA3AF]">
                  {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'No address'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Error/Success Messages */}
        {error && (
          <div className="mb-6 card p-4 bg-gradient-to-r from-[#EF4444]/10 to-[#F59E0B]/10 border-[#EF4444]/30">
            <div className="text-[#E5E5E5]">{error}</div>
          </div>
        )}

        {success && (
          <div className="mb-6 card p-4 bg-gradient-to-r from-[#10B981]/10 to-[#059669]/10 border-[#10B981]/30">
            <div className="text-[#E5E5E5]">{success}</div>
          </div>
        )}

        {/* Basic Information */}
        <div className="card p-6 mb-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-8 h-8 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-[#0E0E10]" />
            </div>
            <h2 className="text-xl font-semibold text-[#E5E5E5]">Basic Information</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[#E5E5E5] mb-2">Display Name *</label>
              <input
                type="text"
                className="input"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Your display name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#E5E5E5] mb-2">Bio</label>
              <textarea
                className="input min-h-[100px] resize-none"
                value={formData.bio}
                onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Tell us about yourself"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#E5E5E5] mb-2">
                <ImageIcon className="w-4 h-4 inline mr-2" />
                Avatar Image
              </label>
              <div className="space-y-3">
                {/* Image Preview */}
                {formData.avatar && (
                  <div className="relative w-32 h-32 mx-auto rounded-lg overflow-hidden border-2 border-[#D4AF37]/30 bg-gradient-to-br from-[#1F1F23] to-[#1B263B]">
                    <img 
                      src={formData.avatar} 
                      alt="Avatar preview" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                        const parent = e.currentTarget.parentElement
                        if (parent && !parent.querySelector('.fallback-icon')) {
                          const fallback = document.createElement('div')
                          fallback.className = 'fallback-icon w-full h-full flex items-center justify-center text-4xl'
                          fallback.textContent = '👤'
                          parent.appendChild(fallback)
                        }
                      }}
                    />
                  </div>
                )}
                
                {/* File Upload */}
                <div>
                  <label className="btn-primary w-full flex items-center justify-center space-x-2 cursor-pointer">
                    {isUploadingAvatar ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#0E0E10] border-t-transparent rounded-full animate-spin"></div>
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>Upload from Computer</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      disabled={isUploadingAvatar}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-[#9CA3AF] mt-1 text-center">Max 5MB • JPG, PNG, GIF, WEBP</p>
                </div>

                {/* URL Input */}
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-[#9CA3AF]">or</span>
                </div>
                <input
                  type="url"
                  className="input"
                  value={formData.avatar}
                  onChange={(e) => setFormData(prev => ({ ...prev, avatar: e.target.value }))}
                  placeholder="Paste image URL"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#E5E5E5] mb-2">
                <ImageIcon className="w-4 h-4 inline mr-2" />
                Cover Image
              </label>
              <div className="space-y-3">
                {/* Image Preview */}
                {formData.coverImage && (
                  <div className="relative w-full h-32 rounded-lg overflow-hidden border-2 border-[#D4AF37]/30 bg-gradient-to-br from-[#1F1F23] to-[#1B263B]">
                    <img 
                      src={formData.coverImage} 
                      alt="Cover preview" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                        const parent = e.currentTarget.parentElement
                        if (parent && !parent.querySelector('.fallback-icon')) {
                          const fallback = document.createElement('div')
                          fallback.className = 'fallback-icon w-full h-full flex items-center justify-center text-4xl'
                          fallback.textContent = '🖼️'
                          parent.appendChild(fallback)
                        }
                      }}
                    />
                  </div>
                )}
                
                {/* File Upload */}
                <div>
                  <label className="btn-primary w-full flex items-center justify-center space-x-2 cursor-pointer">
                    {isUploadingCover ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#0E0E10] border-t-transparent rounded-full animate-spin"></div>
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>Upload from Computer</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      disabled={isUploadingCover}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-[#9CA3AF] mt-1 text-center">Max 10MB • JPG, PNG, GIF, WEBP</p>
                </div>

                {/* URL Input */}
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-[#9CA3AF]">or</span>
                </div>
                <input
                  type="url"
                  className="input"
                  value={formData.coverImage}
                  onChange={(e) => setFormData(prev => ({ ...prev, coverImage: e.target.value }))}
                  placeholder="Paste image URL"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Links Management */}
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-[#1B263B] to-[#D4AF37] rounded-full flex items-center justify-center">
                <LinkIcon className="w-4 h-4 text-[#E5E5E5]" />
              </div>
              <h2 className="text-xl font-semibold text-[#E5E5E5]">Links</h2>
            </div>
            <button
              onClick={() => setShowAddLink(true)}
              disabled={nftStatus && !nftStatus.canAdd}
              className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              <span>Add Link</span>
            </button>
          </div>

          {/* NFT Status Banner */}
          {nftStatus && (
            <div className={`mb-6 p-4 rounded-lg border ${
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
                        <>Mint SlotNFTs to unlock more link slots (1 NFT = 1 extra link)</>
                      )}
                    </div>
                  </div>
                </div>
                
                {!nftStatus.hasNFT && (
                  <button
                    onClick={handleMintNFT}
                    disabled={isMintingNFT}
                    className="btn-primary flex items-center space-x-2 text-sm disabled:opacity-50"
                  >
                    {isMintingNFT ? (
                      <>
                        <div className="w-4 h-4 border-2 border-[#0E0E10] border-t-transparent rounded-full animate-spin"></div>
                        <span>Minting...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Mint SlotNFT</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {links.map((link) => (
              <div key={link.id} className="flex items-center justify-between p-4 bg-[#1F1F23] rounded-lg border border-[#1B263B]">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg" style={{ backgroundColor: link.color + '20' }}>
                    {link.icon}
                  </div>
                  <div>
                    <div className="text-[#E5E5E5] font-medium">{link.title}</div>
                    <div className="text-sm text-[#9CA3AF]">{link.url}</div>
                    {link.description && (
                      <div className="text-xs text-[#9CA3AF]">{link.description}</div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => removeLink(link.id)}
                  disabled={isRemovingLink === link.id}
                  className="p-2 text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isRemovingLink === link.id ? (
                    <div className="w-4 h-4 border-2 border-[#EF4444] border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>


        {/* Action Buttons */}
        <div className="flex justify-between">
          {/* View Profile Button */}
          <button
            onClick={() => profileId && navigate(`/profile/${profileId}`)}
            disabled={!profileId}
            className="btn-secondary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <User className="w-4 h-4" />
            <span>View Profile</span>
          </button>
          
          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={isSaving || !formData.name}
            className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-[#0E0E10] border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Add Link Modal */}
      {showAddLink && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card max-w-md w-full p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#E5E5E5]">Add New Link</h3>
              <button
                onClick={() => setShowAddLink(false)}
                className="text-[#9CA3AF] hover:text-[#E5E5E5] p-1 rounded-lg hover:bg-[#1F1F23] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#E5E5E5] mb-1">Title *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Link title"
                  value={newLink.title}
                  onChange={(e) => setNewLink(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E5E5E5] mb-1">URL *</label>
                <input
                  type="url"
                  className="input"
                  placeholder="https://example.com"
                  value={newLink.url}
                  onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E5E5E5] mb-1">Description</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Optional description"
                  value={newLink.description}
                  onChange={(e) => setNewLink(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#E5E5E5] mb-2">Icon</label>
                <div className="grid grid-cols-6 gap-1">
                  {linkIcons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setNewLink(prev => ({ ...prev, icon }))}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all ${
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
                <label className="block text-sm font-medium text-[#E5E5E5] mb-2">Color</label>
                <div className="grid grid-cols-8 gap-1">
                  {linkColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewLink(prev => ({ ...prev, color }))}
                      className={`w-8 h-8 rounded-full transition-all ${
                        newLink.color === color ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-[#1B263B]">
                <button
                  type="button"
                  onClick={addLink}
                  disabled={!newLink.title || !newLink.url || isAddingLink}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {isAddingLink ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#0E0E10] border-t-transparent rounded-full animate-spin"></div>
                      <span>Adding...</span>
                    </>
                  ) : (
                    <span>Add Link</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddLink(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
