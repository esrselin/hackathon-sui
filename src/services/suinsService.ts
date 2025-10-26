import { SuiClient } from '@mysten/sui/client'
import { Transaction } from '@mysten/sui/transactions'

// SuiNS Configuration
const SUINS_CONFIG = {
  // SuiNS Registry Package IDs (these would be the actual deployed package IDs)
  REGISTRY_PACKAGE_ID: process.env.REACT_APP_SUINS_PACKAGE_ID || '0x2',
  REGISTRY_ID: process.env.REACT_APP_SUINS_REGISTRY_ID || '0x2',
  
  // Network-specific configurations
  NETWORKS: {
    testnet: {
      registryPackageId: '0x2',
      registryId: '0x2',
      reverseRegistryId: '0x2',
    },
    mainnet: {
      registryPackageId: '0x2',
      registryId: '0x2',
      reverseRegistryId: '0x2',
    },
  },
}

export interface SuiNSDomain {
  name: string
  nftId: string
  targetAddress: string
  expirationTime: number
  imageUrl?: string
  description?: string
}

export interface SuiNSRegistration {
  domain: string
  duration: number
  price: string
  available: boolean
}

class SuiNSService {
  private client: SuiClient
  private network: 'testnet' | 'mainnet'

  constructor(client: SuiClient, network: 'testnet' | 'mainnet' = 'testnet') {
    this.client = client
    this.network = network
  }

  setNetwork(network: 'testnet' | 'mainnet') {
    this.network = network
  }

  // Resolve .sui domain to address
  async resolveDomain(domain: string): Promise<string | null> {
    try {
      // Remove .sui suffix if present
      const cleanDomain = domain.replace(/\.sui$/, '')
      
      // Query the SuiNS registry
      const response = await this.client.getObject({
        id: this.getRegistryId(),
        options: {
          showContent: true,
        },
      })

      if (!response.data?.content) {
        return null
      }

      // This is a simplified implementation
      // In reality, you would query the SuiNS registry contract
      console.log(`Resolving SuiNS domain: ${cleanDomain}`)
      
      // For now, return null as we need the actual SuiNS contract
      return null
    } catch (error) {
      console.error('Error resolving SuiNS domain:', error)
      return null
    }
  }

  // Reverse resolve address to .sui domain
  async reverseResolve(address: string): Promise<string | null> {
    try {
      console.log(`Reverse resolving address: ${address}`)
      
      // Query the reverse registry
      // This would involve querying the SuiNS reverse registry contract
      
      return null
    } catch (error) {
      console.error('Error reverse resolving address:', error)
      return null
    }
  }

  // Check if domain is available for registration
  async isDomainAvailable(domain: string): Promise<boolean> {
    try {
      const cleanDomain = domain.replace(/\.sui$/, '')
      
      // Query the registry to check if domain exists
      const resolved = await this.resolveDomain(cleanDomain)
      
      return resolved === null
    } catch (error) {
      console.error('Error checking domain availability:', error)
      return false
    }
  }

  // Get domain registration price
  async getRegistrationPrice(domain: string, duration: number): Promise<string> {
    try {
      const cleanDomain = domain.replace(/\.sui$/, '')
      
      // This would query the SuiNS contract for pricing
      // For now, return a mock price
      const basePrice = 1000000000 // 1 SUI in MIST
      const lengthMultiplier = Math.max(1, 10 - cleanDomain.length)
      
      return (basePrice * lengthMultiplier * duration).toString()
    } catch (error) {
      console.error('Error getting registration price:', error)
      return '0'
    }
  }

  // Register a new .sui domain
  async registerDomain(
    domain: string,
    targetAddress: string,
    duration: number,
    signAndExecuteTransactionBlock: any
  ): Promise<string> {
    try {
      const cleanDomain = domain.replace(/\.sui$/, '')
      const price = await this.getRegistrationPrice(cleanDomain, duration)
      
      const txb = new Transaction()
      
      // Add SuiNS registration logic
      // This would call the SuiNS registry contract
      txb.moveCall({
        target: `${this.getRegistryPackageId()}::registry::register`,
        arguments: [
          txb.object(this.getRegistryId()),
          txb.pure.string(cleanDomain),
          txb.pure.address(targetAddress),
          txb.pure.u64(duration),
        ],
      })
      
      // Add payment
      const [coin] = txb.splitCoins(txb.gas, [txb.pure.u64(price)])
      txb.transferObjects([coin], targetAddress)
      
      const result = await signAndExecuteTransactionBlock({
        transactionBlock: txb,
      })
      
      return result.digest
    } catch (error) {
      console.error('Error registering domain:', error)
      throw error
    }
  }

  // Update domain target address
  async updateDomainTarget(
    _domain: string,
    newTargetAddress: string,
    nftId: string,
    signAndExecuteTransactionBlock: any
  ): Promise<string> {
    try {
      const txb = new Transaction()
      
      // Add SuiNS update logic
      txb.moveCall({
        target: `${this.getRegistryPackageId()}::registry::update_target`,
        arguments: [
          txb.object(this.getRegistryId()),
          txb.object(nftId),
          txb.pure.address(newTargetAddress),
        ],
      })
      
      const result = await signAndExecuteTransactionBlock({
        transactionBlock: txb,
      })
      
      return result.digest
    } catch (error) {
      console.error('Error updating domain target:', error)
      throw error
    }
  }

  // Renew domain
  async renewDomain(
    domain: string,
    duration: number,
    nftId: string,
    signAndExecuteTransactionBlock: any
  ): Promise<string> {
    try {
      const cleanDomain = domain.replace(/\.sui$/, '')
      const price = await this.getRegistrationPrice(cleanDomain, duration)
      
      const txb = new Transaction()
      
      // Add SuiNS renewal logic
      txb.moveCall({
        target: `${this.getRegistryPackageId()}::registry::renew`,
        arguments: [
          txb.object(this.getRegistryId()),
          txb.object(nftId),
          txb.pure.u64(duration),
        ],
      })
      
      // Add payment
      const [coin] = txb.splitCoins(txb.gas, [txb.pure.u64(price)])
      txb.transferObjects([coin], txb.pure.address(await this.getCurrentAddress()))
      
      const result = await signAndExecuteTransactionBlock({
        transactionBlock: txb,
      })
      
      return result.digest
    } catch (error) {
      console.error('Error renewing domain:', error)
      throw error
    }
  }

  // Get domain info
  async getDomainInfo(domain: string): Promise<SuiNSDomain | null> {
    try {
      // Query the registry for domain information
      // This would involve querying the SuiNS registry contract
      console.log('Getting domain info for:', domain)
      
      return null
    } catch (error) {
      console.error('Error getting domain info:', error)
      return null
    }
  }

  // Get domains owned by address
  async getDomainsByOwner(owner: string): Promise<SuiNSDomain[]> {
    try {
      // Query owned objects for SuiNS NFTs
      const response = await this.client.getOwnedObjects({
        owner,
        filter: {
          StructType: `${this.getRegistryPackageId()}::registry::DomainNft`,
        },
        options: {
          showContent: true,
          showDisplay: true,
        },
      })
      
      const domains: SuiNSDomain[] = []
      
      for (const item of response.data) {
        if (item.data?.content) {
          const content = item.data.content as any
          const fields = content.fields || {}
          
          domains.push({
            name: fields.name || '',
            nftId: item.data.objectId,
            targetAddress: fields.target_address || '',
            expirationTime: parseInt(fields.expiration_time || '0'),
            imageUrl: item.data.display?.data?.image_url,
            description: item.data.display?.data?.description,
          })
        }
      }
      
      return domains
    } catch (error) {
      console.error('Error getting domains by owner:', error)
      return []
    }
  }

  // Set domain for Walrus Site
  async setWalrusSiteDomain(
    siteId: string,
    domain: string,
    signAndExecuteTransactionBlock: any
  ): Promise<string> {
    try {
      // First, check if domain is available or owned by the user
      const isAvailable = await this.isDomainAvailable(domain)
      
      if (!isAvailable) {
        throw new Error('Domain is not available')
      }
      
      // Register the domain pointing to the Walrus Site
      const result = await this.registerDomain(
        domain,
        siteId,
        365, // 1 year
        signAndExecuteTransactionBlock
      )
      
      return result
    } catch (error) {
      console.error('Error setting Walrus Site domain:', error)
      throw error
    }
  }

  // Helper methods
  private getRegistryPackageId(): string {
    return SUINS_CONFIG.NETWORKS[this.network].registryPackageId
  }

  private getRegistryId(): string {
    return SUINS_CONFIG.NETWORKS[this.network].registryId
  }

  private async getCurrentAddress(): Promise<string> {
    // This would get the current connected address
    // For now, throw an error as this should be handled by the wallet
    throw new Error('getCurrentAddress not implemented - requires wallet integration')
  }

  // Validate domain name
  validateDomainName(domain: string): { valid: boolean; error?: string } {
    const cleanDomain = domain.replace(/\.sui$/, '')
    
    if (cleanDomain.length < 3) {
      return { valid: false, error: 'Domain must be at least 3 characters long' }
    }
    
    if (cleanDomain.length > 63) {
      return { valid: false, error: 'Domain must be less than 64 characters long' }
    }
    
    if (!/^[a-z0-9-]+$/.test(cleanDomain)) {
      return { valid: false, error: 'Domain can only contain lowercase letters, numbers, and hyphens' }
    }
    
    if (cleanDomain.startsWith('-') || cleanDomain.endsWith('-')) {
      return { valid: false, error: 'Domain cannot start or end with a hyphen' }
    }
    
    return { valid: true }
  }
}

export const suinsService = new SuiNSService(
  new SuiClient({ url: 'https://fullnode.testnet.sui.io:443' }),
  'testnet'
)

export default SuiNSService
