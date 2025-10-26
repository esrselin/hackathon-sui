import { SuiClient, getFullnodeUrl } from '@mysten/sui/client'
import { Transaction } from '@mysten/sui/transactions'

// Contract addresses - these should be updated after deployment
const PACKAGE_ID = '0x0' // Will be updated after deployment

export interface ProfileData {
  name: string
  bio: string
  avatar: string
  links: string
  socialLinks: string
  customFields: string
}

export interface Profile {
  id: string
  name: string
  bio: string
  avatar: string
  links: string
  socialLinks: string
  customFields: string
  createdAt: number
  updatedAt: number
  owner: string
}

class SuiService {
  private client: SuiClient

  constructor(network: 'localnet' | 'devnet' | 'testnet' | 'mainnet' = 'testnet') {
    this.client = new SuiClient({ url: getFullnodeUrl(network) })
  }

  setNetwork(network: 'localnet' | 'devnet' | 'testnet' | 'mainnet') {
    this.client = new SuiClient({ url: getFullnodeUrl(network) })
  }

  // Create a new profile
  async createProfile(profileData: ProfileData, signAndExecuteTransactionBlock: any): Promise<string> {
    const txb = new Transaction()
    
    // Get clock object
    const clock = txb.object('0x6')
    
    // Create profile
    const [profile, cap] = txb.moveCall({
      target: `${PACKAGE_ID}::profile::create_profile`,
      arguments: [
        txb.pure.string(profileData.name),
        txb.pure.string(profileData.bio),
        txb.pure.string(profileData.avatar),
        txb.pure.string(profileData.links),
        txb.pure.string(profileData.socialLinks),
        txb.pure.string(profileData.customFields),
        clock,
      ],
    })

    // Transfer profile to sender
    txb.transferObjects([profile], txb.pure.address(await this.getCurrentAddress()))
    
    // Transfer capability to sender
    txb.transferObjects([cap], txb.pure.address(await this.getCurrentAddress()))

    const result = await signAndExecuteTransactionBlock({
      transactionBlock: txb,
    })

    return result.digest
  }

  // Update profile
  async updateProfile(
    profileId: string,
    capId: string,
    profileData: ProfileData,
    signAndExecuteTransactionBlock: any
  ): Promise<string> {
    const txb = new Transaction()
    
    // Get clock object
    const clock = txb.object('0x6')
    
    // Get profile and cap objects
    const profile = txb.object(profileId)
    const cap = txb.object(capId)
    
    // Update profile
    txb.moveCall({
      target: `${PACKAGE_ID}::profile::update_profile`,
      arguments: [
        profile,
        cap,
        txb.pure.string(profileData.name),
        txb.pure.string(profileData.bio),
        txb.pure.string(profileData.avatar),
        txb.pure.string(profileData.links),
        txb.pure.string(profileData.socialLinks),
        txb.pure.string(profileData.customFields),
        clock,
      ],
    })

    const result = await signAndExecuteTransactionBlock({
      transactionBlock: txb,
    })

    return result.digest
  }

  // Get profile data
  async getProfile(profileId: string): Promise<Profile | null> {
    try {
      const object = await this.client.getObject({
        id: profileId,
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
        id: profileId,
        name: fields.name,
        bio: fields.bio,
        avatar: fields.avatar,
        links: fields.links,
        socialLinks: fields.social_links,
        customFields: fields.custom_fields,
        createdAt: parseInt(fields.created_at),
        updatedAt: parseInt(fields.updated_at),
        owner: fields.owner,
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      return null
    }
  }

  // Get profiles by owner
  async getProfilesByOwner(owner: string): Promise<Profile[]> {
    try {
      const objects = await this.client.getOwnedObjects({
        owner,
        filter: {
          StructType: `${PACKAGE_ID}::profile::Profile`,
        },
        options: {
          showContent: true,
          showType: true,
        },
      })

      const profiles: Profile[] = []
      
      for (const object of objects.data) {
        if (object.data && object.data.content && 'fields' in object.data.content) {
          const fields = object.data.content.fields as any
          
          profiles.push({
            id: object.data.objectId,
            name: fields.name,
            bio: fields.bio,
            avatar: fields.avatar,
            links: fields.links,
            socialLinks: fields.social_links,
            customFields: fields.custom_fields,
            createdAt: parseInt(fields.created_at),
            updatedAt: parseInt(fields.updated_at),
            owner: fields.owner,
          })
        }
      }

      return profiles
    } catch (error) {
      console.error('Error fetching profiles by owner:', error)
      return []
    }
  }

  // Delete profile
  async deleteProfile(
    profileId: string,
    capId: string,
    signAndExecuteTransactionBlock: any
  ): Promise<string> {
    const txb = new Transaction()
    
    // Get profile and cap objects
    const profile = txb.object(profileId)
    const cap = txb.object(capId)
    
    // Delete profile
    txb.moveCall({
      target: `${PACKAGE_ID}::profile::delete_profile`,
      arguments: [profile, cap],
    })

    const result = await signAndExecuteTransactionBlock({
      transactionBlock: txb,
    })

    return result.digest
  }

  // Get current address (placeholder - should be implemented with wallet integration)
  private async getCurrentAddress(): Promise<string> {
    // This should be implemented with proper wallet integration
    throw new Error('getCurrentAddress not implemented - requires wallet integration')
  }

  // SuiNS integration - resolve .sui domain to address
  async resolveSuiNS(domain: string): Promise<string | null> {
    try {
      // This would integrate with SuiNS registry
      // For now, return null as placeholder
      console.log(`Resolving SuiNS domain: ${domain}`)
      return null
    } catch (error) {
      console.error('Error resolving SuiNS domain:', error)
      return null
    }
  }

  // Check if domain is available for registration
  async isDomainAvailable(domain: string): Promise<boolean> {
    try {
      // This would check SuiNS registry
      // For now, return true as placeholder
      console.log(`Checking domain availability: ${domain}`)
      return true
    } catch (error) {
      console.error('Error checking domain availability:', error)
      return false
    }
  }
}

export const suiService = new SuiService()
export default SuiService
