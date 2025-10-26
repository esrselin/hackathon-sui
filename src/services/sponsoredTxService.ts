import { SuiClient } from '@mysten/sui/client'
import { Transaction } from '@mysten/sui/transactions'

// Enoki configuration
const ENOKI_CONFIG = {
  API_KEY: process.env.REACT_APP_ENOKI_API_KEY || '',
  API_URL: 'https://api.enoki.mystenlabs.com',
  SPONSOR_ADDRESS: process.env.REACT_APP_SPONSOR_ADDRESS || '',
}

export interface SponsoredTxResult {
  digest: string
  sponsored: boolean
  gasUsed: string
  gasPrice: string
}

class SponsoredTxService {
  private client: SuiClient
  private apiKey: string

  constructor(client: SuiClient, apiKey: string = ENOKI_CONFIG.API_KEY) {
    this.client = client
    this.apiKey = apiKey
  }

  // Check if address is eligible for sponsored transactions
  async isEligibleForSponsoredTx(address: string): Promise<boolean> {
    try {
      const response = await fetch(`${ENOKI_CONFIG.API_URL}/v1/sponsor/eligibility`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          address,
        }),
      })

      const data = await response.json()
      return data.eligible || false
    } catch (error) {
      console.error('Error checking sponsored tx eligibility:', error)
      return false
    }
  }

  // Get sponsored transaction block
  async getSponsoredTxBlock(
    txb: Transaction,
    sender: string
  ): Promise<Transaction> {
    try {
      // Serialize the transaction block
      const txBytes = await txb.build({ client: this.client })
      const txBytesBase64 = Buffer.from(txBytes).toString('base64')

      // Request sponsorship
      const response = await fetch(`${ENOKI_CONFIG.API_URL}/v1/sponsor/transaction`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          transaction: txBytesBase64,
          sender,
          sponsor: ENOKI_CONFIG.SPONSOR_ADDRESS,
        }),
      })

      if (!response.ok) {
        throw new Error(`Sponsored transaction request failed: ${response.statusText}`)
      }

      const data = await response.json()
      
      // Create new transaction block with sponsorship
      const sponsoredTxb = Transaction.from(data.transaction)
      
      return sponsoredTxb
    } catch (error) {
      console.error('Error getting sponsored transaction block:', error)
      throw error
    }
  }

  // Execute sponsored transaction
  async executeSponsoredTx(
    txb: Transaction,
    sender: string,
    signAndExecuteTransactionBlock: any
  ): Promise<SponsoredTxResult> {
    try {
      // Check eligibility first
      const isEligible = await this.isEligibleForSponsoredTx(sender)
      
      if (!isEligible) {
        throw new Error('Address not eligible for sponsored transactions')
      }

      // Get sponsored transaction block
      const sponsoredTxb = await this.getSponsoredTxBlock(txb, sender)

      // Execute the sponsored transaction
      const result = await signAndExecuteTransactionBlock({
        transactionBlock: sponsoredTxb,
      })

      return {
        digest: result.digest,
        sponsored: true,
        gasUsed: result.effects?.gasUsed?.computationCost || '0',
        gasPrice: result.effects?.gasUsed?.storageCost || '0',
      }
    } catch (error) {
      console.error('Error executing sponsored transaction:', error)
      throw error
    }
  }

  // Create sponsored profile creation transaction
  async createSponsoredProfile(
    sender: string,
    signAndExecuteTransactionBlock: any
  ): Promise<SponsoredTxResult> {
    try {
      const txb = new Transaction()
      
      // Add profile creation logic here
      // This would be similar to the regular profile creation but with sponsorship
      
      return await this.executeSponsoredTx(txb, sender, signAndExecuteTransactionBlock)
    } catch (error) {
      console.error('Error creating sponsored profile:', error)
      throw error
    }
  }

  // Get sponsorship status
  async getSponsorshipStatus(): Promise<{
    eligible: boolean
    remainingGas: string
    dailyLimit: string
    usedToday: string
  }> {
    try {
      const response = await fetch(`${ENOKI_CONFIG.API_URL}/v1/sponsor/status`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        },
        // Add address as query parameter
      })

      const data = await response.json()
      
      return {
        eligible: data.eligible || false,
        remainingGas: data.remainingGas || '0',
        dailyLimit: data.dailyLimit || '0',
        usedToday: data.usedToday || '0',
      }
    } catch (error) {
      console.error('Error getting sponsorship status:', error)
      return {
        eligible: false,
        remainingGas: '0',
        dailyLimit: '0',
        usedToday: '0',
      }
    }
  }

  // Estimate gas for sponsored transaction
  async estimateSponsoredGas(
    txb: Transaction,
    sender: string
  ): Promise<{
    computationCost: string
    storageCost: string
    totalCost: string
  }> {
    try {
      const txBytes = await txb.build({ client: this.client })
      const txBytesBase64 = Buffer.from(txBytes).toString('base64')

      const response = await fetch(`${ENOKI_CONFIG.API_URL}/v1/sponsor/estimate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          transaction: txBytesBase64,
          sender,
        }),
      })

      const data = await response.json()
      
      return {
        computationCost: data.computationCost || '0',
        storageCost: data.storageCost || '0',
        totalCost: data.totalCost || '0',
      }
    } catch (error) {
      console.error('Error estimating sponsored gas:', error)
      return {
        computationCost: '0',
        storageCost: '0',
        totalCost: '0',
      }
    }
  }
}

export const sponsoredTxService = new SponsoredTxService(
  new SuiClient({ url: 'https://fullnode.testnet.sui.io:443' })
)
export default SponsoredTxService
