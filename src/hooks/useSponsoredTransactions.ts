import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { sponsoredTxService, SponsoredTxResult } from '../services/sponsoredTxService'
import { useCurrentWallet, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'

// Hook for checking sponsored transaction eligibility
export function useSponsoredTxEligibility(address: string | null) {
  return useQuery({
    queryKey: ['sponsoredTxEligibility', address],
    queryFn: async () => {
      if (!address) return false
      return await sponsoredTxService.isEligibleForSponsoredTx(address)
    },
    enabled: !!address,
    staleTime: 300000, // 5 minutes
    refetchInterval: 600000, // 10 minutes
  })
}

// Hook for getting sponsorship status
export function useSponsorshipStatus() {
  return useQuery({
    queryKey: ['sponsorshipStatus'],
    queryFn: async () => {
      return await sponsoredTxService.getSponsorshipStatus()
    },
    staleTime: 60000, // 1 minute
    refetchInterval: 300000, // 5 minutes
  })
}

// Hook for estimating sponsored transaction gas
export function useEstimateSponsoredGas() {
  const { currentWallet } = useCurrentWallet()
  const address = currentWallet?.accounts?.[0]?.address || null

  return useMutation({
    mutationFn: async (transaction: Transaction) => {
      if (!address) throw new Error('Address required for gas estimation')
      
      return await sponsoredTxService.estimateSponsoredGas(transaction, address)
    },
  })
}

// Hook for executing sponsored transactions
export function useExecuteSponsoredTransaction() {
  const { currentWallet } = useCurrentWallet()
  const { mutate: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction()
  const queryClient = useQueryClient()
  
  const address = currentWallet?.accounts?.[0]?.address || null

  return useMutation({
    mutationFn: async ({
      transaction,
      forceSponsored = false,
    }: {
      transaction: Transaction
      forceSponsored?: boolean
    }) => {
      if (!address) throw new Error('Address required for sponsored transaction')

      // Check eligibility first
      const isEligible = await sponsoredTxService.isEligibleForSponsoredTx(address)
      
      if (!isEligible && !forceSponsored) {
        throw new Error('Address not eligible for sponsored transactions')
      }

      if (isEligible || forceSponsored) {
        // Execute as sponsored transaction
        return await sponsoredTxService.executeSponsoredTx(
          transaction,
          address,
          signAndExecuteTransactionBlock
        )
      } else {
        // Execute as regular transaction
        return await signAndExecuteTransactionBlock({
          transaction: transaction,
        })
      }
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['balance'] })
      queryClient.invalidateQueries({ queryKey: ['ownedObjects'] })
      queryClient.invalidateQueries({ queryKey: ['recentTransactions'] })
      queryClient.invalidateQueries({ queryKey: ['sponsorshipStatus'] })
    },
  })
}

// Hook for creating sponsored profile
export function useCreateSponsoredProfile() {
  const { currentWallet } = useCurrentWallet()
  const { mutate: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction()
  const address = currentWallet?.accounts?.[0]?.address || null
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      if (!address) throw new Error('Address required for profile creation')

      return await sponsoredTxService.createSponsoredProfile(
        address,
        signAndExecuteTransactionBlock
      )
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['ownedObjects'] })
      queryClient.invalidateQueries({ queryKey: ['recentTransactions'] })
      queryClient.invalidateQueries({ queryKey: ['sponsorshipStatus'] })
    },
  })
}

// Hook for sponsored transaction with fallback
export function useSmartTransaction() {
  const { currentWallet } = useCurrentWallet()
  const { mutate: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction()
  const address = currentWallet?.accounts?.[0]?.address || null
  const queryClient = useQueryClient()
  const eligibility = useSponsoredTxEligibility(address)

  return useMutation({
    mutationFn: async ({
      transaction,
      preferSponsored = true,
    }: {
      transaction: Transaction
      preferSponsored?: boolean
    }) => {
      if (!address) throw new Error('Address required for transaction')

      const isEligible = eligibility.data || false

      if (preferSponsored && isEligible) {
        try {
          // Try sponsored transaction first
          return await sponsoredTxService.executeSponsoredTx(
            transaction,
            address,
            signAndExecuteTransactionBlock
          )
        } catch (error) {
          console.warn('Sponsored transaction failed, falling back to regular transaction:', error)
          
          // Fallback to regular transaction
          return await signAndExecuteTransactionBlock({
            transaction: transaction,
          })
        }
      } else {
        // Execute as regular transaction
        return await signAndExecuteTransactionBlock({
          transaction: transaction,
        })
      }
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['balance'] })
      queryClient.invalidateQueries({ queryKey: ['ownedObjects'] })
      queryClient.invalidateQueries({ queryKey: ['recentTransactions'] })
      queryClient.invalidateQueries({ queryKey: ['sponsorshipStatus'] })
    },
  })
}

// Hook for batch sponsored transactions
export function useBatchSponsoredTransactions() {
  const { currentWallet } = useCurrentWallet()
  const { mutate: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction()
  const address = currentWallet?.accounts?.[0]?.address || null
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      transactions,
      maxSponsored = 5,
    }: {
      transactions: Transaction[]
      maxSponsored?: number
    }) => {
      if (!address) throw new Error('Address required for batch transactions')

      const isEligible = await sponsoredTxService.isEligibleForSponsoredTx(address)
      const results: SponsoredTxResult[] = []

      for (let i = 0; i < transactions.length; i++) {
        const transaction = transactions[i]
        
        try {
          if (isEligible && i < maxSponsored) {
            // Execute as sponsored transaction
            const result = await sponsoredTxService.executeSponsoredTx(
              transaction,
              address,
              signAndExecuteTransactionBlock
            )
            results.push(result)
          } else {
            // Execute as regular transaction
            const result = await signAndExecuteTransactionBlock({
              transaction: transaction,
            })
            results.push({
              digest: (result as any).digest || 'unknown',
              sponsored: false,
              gasUsed: (result as any).effects?.gasUsed?.computationCost || '0',
              gasPrice: (result as any).effects?.gasUsed?.storageCost || '0',
            })
          }
        } catch (error) {
          console.error(`Transaction ${i} failed:`, error)
          throw error
        }
      }

      return results
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['balance'] })
      queryClient.invalidateQueries({ queryKey: ['ownedObjects'] })
      queryClient.invalidateQueries({ queryKey: ['recentTransactions'] })
      queryClient.invalidateQueries({ queryKey: ['sponsorshipStatus'] })
    },
  })
}

// Hook for sponsored transaction analytics
export function useSponsoredTxAnalytics() {
  const { currentWallet } = useCurrentWallet()
  const address = currentWallet?.accounts?.[0]?.address || null

  return useQuery({
    queryKey: ['sponsoredTxAnalytics', address],
    queryFn: async () => {
      if (!address) return null

      // This would fetch analytics data from a backend service
      // For now, return mock data
      return {
        totalSponsored: 0,
        totalSaved: '0',
        dailyLimit: '1000000000', // 1 SUI in MIST
        usedToday: '0',
        remainingToday: '1000000000',
      }
    },
    enabled: !!address,
    staleTime: 60000, // 1 minute
    refetchInterval: 300000, // 5 minutes
  })
}
