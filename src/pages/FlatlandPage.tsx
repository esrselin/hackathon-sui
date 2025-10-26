import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { ArrowLeft, ExternalLink, Copy, Check } from 'lucide-react'
import { useSuiClient } from '@mysten/dapp-kit'
import { SuiObjectResponse } from '@mysten/sui/client'

interface FlatlandObject {
  objectId: string
  type: string
  display: {
    name?: string
    description?: string
    image_url?: string
    link?: string
  }
  content?: {
    fields?: Record<string, any>
  }
  owner?: {
    AddressOwner?: string
  }
}

export default function FlatlandPage() {
  const { objectId } = useParams<{ objectId: string }>()
  const navigate = useNavigate()
  const client = useSuiClient()
  
  const [object, setObject] = useState<FlatlandObject | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [isWalrusSite, setIsWalrusSite] = useState(false)
  const [walrusSiteUrl] = useState<string | null>(null)

  useEffect(() => {
    if (objectId) {
      fetchObjectData(objectId)
    }
  }, [objectId])

  const fetchObjectData = async (id: string) => {
    try {
      setLoading(true)
      setError(null)

      // Fetch object data from Sui blockchain
      const response: SuiObjectResponse = await client.getObject({
        id,
        options: {
          showContent: true,
          showDisplay: true,
          showOwner: true,
          showType: true,
        },
      })

      if (response.data) {
        const objectData: FlatlandObject = {
          objectId: response.data.objectId,
          type: response.data.type || 'Unknown',
          display: response.data.display?.data || {},
          content: response.data.content ? { fields: response.data.content } : undefined,
          owner: response.data.owner ? { AddressOwner: (response.data.owner as any).AddressOwner } : undefined,
        }
        
        setObject(objectData)

        // Check if this is a Walrus Site
        await checkWalrusSite()
      } else {
        setError('Object not found')
      }
    } catch (err) {
      console.error('Error fetching object:', err)
      setError('Failed to load object data')
    } finally {
      setLoading(false)
    }
  }

  const checkWalrusSite = async () => {
    try {
      // Check if this object is a Walrus Site
      // For now, we'll skip this check since getSiteById doesn't exist
      // const site = await walrusSiteService.getSiteById(id)
      // if (site) {
      //   setIsWalrusSite(true)
      //   setWalrusSiteUrl(site.url)
      // }
      setIsWalrusSite(false)
    } catch (error) {
      // Not a Walrus Site, that's okay
      setIsWalrusSite(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const getObjectTypeDisplay = (type: string) => {
    if (type.includes('Profile')) return '👤 Profile'
    if (type.includes('Site')) return '🌐 Walrus Site'
    if (type.includes('NFT')) return '🖼️ NFT'
    if (type.includes('Token')) return '🪙 Token'
    return '📦 Object'
  }

  const getOwnerDisplay = (owner: any) => {
    if (owner?.AddressOwner) {
      return `${owner.AddressOwner.slice(0, 6)}...${owner.AddressOwner.slice(-4)}`
    }
    return 'Unknown'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4FD1C5] mx-auto mb-4"></div>
          <p className="text-[#9CA3AF]">Loading object data...</p>
        </div>
      </div>
    )
  }

  if (error || !object) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-400 mb-4">Object Not Found</h1>
          <p className="text-[#9CA3AF] mb-6">{error || 'The requested object could not be found.'}</p>
          <button
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0D1117' }}>
      {/* Header */}
      <div className="border-b border-[#2D3748]">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="flex items-center text-[#9CA3AF] hover:text-[#E6E8EB] transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </button>
            
            <div className="flex items-center space-x-4">
              {isWalrusSite && walrusSiteUrl && (
                <a
                  href={walrusSiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary flex items-center"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Walrus Site
                </a>
              )}
              
              <button
                onClick={() => copyToClipboard(window.location.href)}
                className="btn-primary flex items-center"
              >
                {copied ? (
                  <Check className="w-4 h-4 mr-2" />
                ) : (
                  <Copy className="w-4 h-4 mr-2" />
                )}
                {copied ? 'Copied!' : 'Share'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Object Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Object Header */}
        <div className="card p-8 mb-8">
          <div className="flex items-start space-x-6">
            {object.display.image_url && (
              <img
                src={object.display.image_url}
                alt={object.display.name || 'Object'}
                className="w-24 h-24 rounded-lg object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            )}
            
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <span className="text-sm px-3 py-1 rounded-full" style={{ backgroundColor: 'rgba(79, 209, 197, 0.2)', color: '#4FD1C5' }}>
                  {getObjectTypeDisplay(object.type)}
                </span>
                <span className="text-sm text-[#9CA3AF]">
                  Owner: {getOwnerDisplay(object.owner)}
                </span>
              </div>
              
              <h1 className="text-3xl font-bold mb-2" style={{ color: '#E6E8EB' }}>
                {object.display.name || 'Untitled Object'}
              </h1>
              
              {object.display.description && (
                <p className="text-lg mb-4" style={{ color: '#9CA3AF' }}>
                  {object.display.description}
                </p>
              )}
              
              <div className="flex items-center space-x-4 text-sm text-[#9CA3AF]">
                <span>Object ID: {object.objectId.slice(0, 8)}...{object.objectId.slice(-8)}</span>
                <button
                  onClick={() => copyToClipboard(object.objectId)}
                  className="hover:text-[#4FD1C5] transition-colors"
                >
                  Copy Full ID
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Object Details */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Object Information */}
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4" style={{ color: '#E6E8EB' }}>
              Object Information
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-[#9CA3AF]">Type</label>
                <p className="font-mono text-sm" style={{ color: '#E6E8EB' }}>
                  {object.type}
                </p>
              </div>
              
              <div>
                <label className="text-sm text-[#9CA3AF]">Object ID</label>
                <p className="font-mono text-sm break-all" style={{ color: '#E6E8EB' }}>
                  {object.objectId}
                </p>
              </div>
              
              {object.owner && (
                <div>
                  <label className="text-sm text-[#9CA3AF]">Owner</label>
                  <p className="font-mono text-sm" style={{ color: '#E6E8EB' }}>
                    {object.owner.AddressOwner || 'Unknown'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Object Content */}
          {object.content?.fields && (
            <div className="card p-6">
              <h2 className="text-xl font-semibold mb-4" style={{ color: '#E6E8EB' }}>
                Content Fields
              </h2>
              
              <div className="space-y-3">
                {Object.entries(object.content.fields).map(([key, value]) => (
                  <div key={key}>
                    <label className="text-sm text-[#9CA3AF] capitalize">
                      {key.replace(/_/g, ' ')}
                    </label>
                    <p className="text-sm" style={{ color: '#E6E8EB' }}>
                      {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="card p-6 mt-8">
          <h2 className="text-xl font-semibold mb-4" style={{ color: '#E6E8EB' }}>
            Actions
          </h2>
          
          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => copyToClipboard(object.objectId)}
              className="btn-secondary"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Object ID
            </button>
            
            <button
              onClick={() => copyToClipboard(window.location.href)}
              className="btn-secondary"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Page URL
            </button>
            
            {object.display.link && (
              <a
                href={object.display.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Visit Link
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
