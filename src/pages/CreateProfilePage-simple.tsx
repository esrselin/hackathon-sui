import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, X, Save, ArrowLeft } from 'lucide-react'

interface LinkItem {
  id: string
  title: string
  url: string
  description?: string
}

export default function CreateProfilePage() {
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    avatar: '',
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
    description: ''
  })

  const [showAddLink, setShowAddLink] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    console.log('Profile created:', formData)
    alert('Profile created successfully! (Demo mode)')
    navigate('/')
    
    setIsSubmitting(false)
  }

  const addLink = () => {
    if (newLink.title && newLink.url) {
      setFormData(prev => ({
        ...prev,
        links: [...prev.links, { ...newLink, id: Date.now().toString() }]
      }))
      setNewLink({ title: '', url: '', description: '' })
      setShowAddLink(false)
    }
  }

  const removeLink = (index: number) => {
    setFormData(prev => ({
      ...prev,
      links: prev.links.filter((_, i) => i !== index)
    }))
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

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Create Your Profile</h1>
        <p className="text-gray-600 mt-2">Build your Web3 identity and share your links</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name *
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio
              </label>
              <textarea
                className="input min-h-[100px] resize-none"
                value={formData.bio}
                onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="Tell us about yourself..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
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

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Links</h2>
            <button
              type="button"
              onClick={() => setShowAddLink(true)}
              className="btn-primary inline-flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Link
            </button>
          </div>

          {formData.links.map((link, index) => (
            <div key={link.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-2">
              <div>
                <div className="font-medium">{link.title}</div>
                <div className="text-sm text-gray-600">{link.url}</div>
                {link.description && (
                  <div className="text-sm text-gray-500">{link.description}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeLink(index)}
                className="text-red-600 hover:text-red-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}

          {showAddLink && (
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="space-y-3">
                <input
                  type="text"
                  className="input"
                  placeholder="Link title"
                  value={newLink.title}
                  onChange={(e) => setNewLink(prev => ({ ...prev, title: e.target.value }))}
                />
                <input
                  type="url"
                  className="input"
                  placeholder="https://example.com"
                  value={newLink.url}
                  onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))}
                />
                <input
                  type="text"
                  className="input"
                  placeholder="Description (optional)"
                  value={newLink.description}
                  onChange={(e) => setNewLink(prev => ({ ...prev, description: e.target.value }))}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={addLink}
                    className="btn-primary"
                  >
                    Add Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddLink(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Social Links</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'twitter', label: 'Twitter', placeholder: '@username' },
              { key: 'discord', label: 'Discord', placeholder: 'username#1234' },
              { key: 'telegram', label: 'Telegram', placeholder: '@username' },
              { key: 'github', label: 'GitHub', placeholder: 'username' },
              { key: 'linkedin', label: 'LinkedIn', placeholder: 'username' },
              { key: 'instagram', label: 'Instagram', placeholder: '@username' },
              { key: 'youtube', label: 'YouTube', placeholder: 'Channel URL' },
              { key: 'tiktok', label: 'TikTok', placeholder: '@username' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {label}
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder={placeholder}
                  value={formData.socialLinks[key as keyof typeof formData.socialLinks] || ''}
                  onChange={(e) => updateSocialLink(key, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary flex-1 inline-flex items-center justify-center"
          >
            {isSubmitting ? (
              'Creating...'
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Create Profile
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
