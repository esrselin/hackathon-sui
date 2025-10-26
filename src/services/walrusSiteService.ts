import { SuiClient } from '@mysten/sui/client'

// Walrus Site configuration
const WALRUS_CONFIG = {
  PACKAGE_ID: process.env.REACT_APP_WALRUS_PACKAGE_ID || '0x0',
  SITE_REGISTRY_ID: process.env.REACT_APP_SITE_REGISTRY_ID || '0x0',
  API_URL: 'https://api.wal.app',
}

export interface WalrusSite {
  id: string
  name: string
  description: string
  content: string
  owner: string
  createdAt: number
  updatedAt: number
  isPublic: boolean
  domain?: string
}

export interface SiteContent {
  title: string
  description: string
  sections: SiteSection[]
  theme: string
  customCSS?: string
}

export interface SiteSection {
  id: string
  type: 'hero' | 'links' | 'social' | 'custom'
  title: string
  content: any
  order: number
}

class WalrusSiteService {
  private client: SuiClient

  constructor(client: SuiClient) {
    this.client = client
  }

  // Create a new Walrus Site
  async createSite(
    name: string,
    description: string,
    content: SiteContent
  ): Promise<string> {
    try {
      // This would create a site using the Move contract
      // For now, return a mock digest
      console.log('Creating Walrus Site:', { name, description, content })
      return 'mock_digest'
    } catch (error) {
      console.error('Error creating Walrus Site:', error)
      throw error
    }
  }

  // Update site content
  async updateSite(
    siteId: string,
    capId: string,
    content: SiteContent
  ): Promise<string> {
    try {
      console.log('Updating Walrus Site:', { siteId, capId, content })
      return 'mock_digest'
    } catch (error) {
      console.error('Error updating Walrus Site:', error)
      throw error
    }
  }

  // Get site data
  async getSite(siteId: string): Promise<WalrusSite | null> {
    try {
      const object = await this.client.getObject({
        id: siteId,
        options: {
          showContent: true,
          showType: true,
        },
      })

      if (!object.data || !object.data.content || 'fields' in object.data.content === false) {
        return null
      }

      const fields = object.data.content.fields as any
      
      return {
        id: siteId,
        name: fields.name,
        description: fields.description,
        content: fields.content,
        owner: fields.owner,
        createdAt: parseInt(fields.created_at),
        updatedAt: parseInt(fields.updated_at),
        isPublic: fields.is_public,
        domain: fields.domain,
      }
    } catch (error) {
      console.error('Error fetching Walrus Site:', error)
      return null
    }
  }

  // Get sites by owner
  async getSitesByOwner(owner: string): Promise<WalrusSite[]> {
    try {
      const objects = await this.client.getOwnedObjects({
        owner,
        filter: {
          StructType: `${WALRUS_CONFIG.PACKAGE_ID}::walrus_site::Site`,
        },
        options: {
          showContent: true,
          showType: true,
        },
      })

      const sites: WalrusSite[] = []
      
      for (const object of objects.data) {
        if (object.data && object.data.content && 'fields' in object.data.content) {
          const fields = object.data.content.fields as any
          
          sites.push({
            id: object.data.objectId,
            name: fields.name,
            description: fields.description,
            content: fields.content,
            owner: fields.owner,
            createdAt: parseInt(fields.created_at),
            updatedAt: parseInt(fields.updated_at),
            isPublic: fields.is_public,
            domain: fields.domain,
          })
        }
      }

      return sites
    } catch (error) {
      console.error('Error fetching sites by owner:', error)
      return []
    }
  }

  // Set site domain (SuiNS integration)
  async setSiteDomain(
    siteId: string,
    capId: string,
    domain: string
  ): Promise<string> {
    try {
      console.log('Setting site domain:', { siteId, capId, domain })
      return 'mock_digest'
    } catch (error) {
      console.error('Error setting site domain:', error)
      throw error
    }
  }

  // Get site by domain
  async getSiteByDomain(domain: string): Promise<WalrusSite | null> {
    try {
      // This would query the SuiNS registry to find the site
      // For now, return null as placeholder
      console.log(`Looking up site by domain: ${domain}`)
      return null
    } catch (error) {
      console.error('Error fetching site by domain:', error)
      return null
    }
  }

  // Convert profile to Walrus Site
  async convertProfileToSite(
    profileId: string,
    capId: string
  ): Promise<string> {
    try {
      console.log('Converting profile to site:', { profileId, capId })
      return 'mock_digest'
    } catch (error) {
      console.error('Error converting profile to site:', error)
      throw error
    }
  }

  // Generate site URL
  generateSiteURL(siteId: string): string {
    return `https://${siteId}.wal.app`
  }

  // Generate site preview URL
  generateSitePreviewURL(siteId: string): string {
    return `https://preview.${siteId}.wal.app`
  }
}

export const walrusSiteService = new WalrusSiteService(
  new SuiClient({ url: 'https://fullnode.testnet.sui.io:443' })
)
export default WalrusSiteService
