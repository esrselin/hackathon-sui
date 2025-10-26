import { useSuiClient } from '@mysten/dapp-kit'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Transaction } from '@mysten/sui/transactions'

// Types
export interface ObjectData {
  objectId: string
  type: string
  display?: Record<string, any>
  content?: any
  owner?: any
  version: string
  digest: string
}

export interface BalanceData {
  coinType: string
  coinObjectCount: number
  totalBalance: string
  lockedBalance: Record<string, string>
}

export interface TransactionData {
  digest: string
  timestamp?: string
  effects?: any
  objectChanges?: any[]
  balanceChanges?: any[]
}

// Hook for fetching object data
export function useObject(objectId: string | null) {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['object', objectId],
    queryFn: async (): Promise<ObjectData | null> => {
      if (!objectId) return null

      const response = await client.getObject({
        id: objectId,
        options: {
          showContent: true,
          showDisplay: true,
          showOwner: true,
          showType: true,
          showPreviousTransaction: true,
        },
      })

      if (!response.data) return null

      return {
        objectId: response.data.objectId,
        type: response.data.type || 'Unknown',
        display: response.data.display?.data || undefined,
        content: response.data.content,
        owner: response.data.owner,
        version: response.data.version,
        digest: response.data.digest,
      }
    },
    enabled: !!objectId,
    staleTime: 30000, // 30 seconds
  })
}

// Hook for fetching multiple objects
export function useObjects(objectIds: string[]) {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['objects', objectIds],
    queryFn: async (): Promise<ObjectData[]> => {
      if (objectIds.length === 0) return []

      const responses = await client.multiGetObjects({
        ids: objectIds,
        options: {
          showContent: true,
          showDisplay: true,
          showOwner: true,
          showType: true,
        },
      })

      return responses
        .filter(response => response.data)
        .map(response => ({
          objectId: response.data!.objectId,
          type: response.data!.type || 'Unknown',
          display: response.data!.display?.data || undefined,
          content: response.data!.content,
          owner: response.data!.owner,
          version: response.data!.version,
          digest: response.data!.digest,
        }))
    },
    enabled: objectIds.length > 0,
    staleTime: 30000,
  })
}

// Hook for fetching balance
export function useBalance(address: string | null, coinType: string = '0x2::sui::SUI') {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['balance', address, coinType],
    queryFn: async (): Promise<BalanceData | null> => {
      if (!address) return null

      const balance = await client.getBalance({
        owner: address,
        coinType,
      })

      return {
        coinType: balance.coinType,
        coinObjectCount: balance.coinObjectCount,
        totalBalance: balance.totalBalance,
        lockedBalance: balance.lockedBalance,
      }
    },
    enabled: !!address,
    staleTime: 10000, // 10 seconds
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}

// Hook for fetching all balances
export function useAllBalances(address: string | null) {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['allBalances', address],
    queryFn: async (): Promise<BalanceData[]> => {
      if (!address) return []

      const balances = await client.getAllBalances({
        owner: address,
      })

      return balances.map(balance => ({
        coinType: balance.coinType,
        coinObjectCount: balance.coinObjectCount,
        totalBalance: balance.totalBalance,
        lockedBalance: balance.lockedBalance,
      }))
    },
    enabled: !!address,
    staleTime: 10000,
    refetchInterval: 30000,
  })
}

// Hook for fetching owned objects
export function useOwnedObjects(
  address: string | null,
  objectType?: string,
  limit: number = 50
) {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['ownedObjects', address, objectType, limit],
    queryFn: async (): Promise<ObjectData[]> => {
      if (!address) return []

      const response = await client.getOwnedObjects({
        owner: address,
        filter: objectType ? { StructType: objectType } : undefined,
        options: {
          showContent: true,
          showDisplay: true,
          showOwner: true,
          showType: true,
        },
        limit,
      })

      return response.data
        .filter(item => item.data)
        .map(item => ({
          objectId: item.data!.objectId,
          type: item.data!.type || 'Unknown',
          display: item.data!.display?.data || undefined,
          content: item.data!.content,
          owner: item.data!.owner,
          version: item.data!.version,
          digest: item.data!.digest,
        }))
    },
    enabled: !!address,
    staleTime: 30000,
  })
}

// Hook for fetching transaction
export function useTransaction(digest: string | null) {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['transaction', digest],
    queryFn: async (): Promise<TransactionData | null> => {
      if (!digest) return null

      const response = await client.getTransactionBlock({
        digest,
        options: {
          showEffects: true,
          showObjectChanges: true,
          showBalanceChanges: true,
          showInput: true,
        },
      })

      return {
        digest: response.digest,
        timestamp: response.timestampMs || undefined,
        effects: response.effects,
        objectChanges: response.objectChanges || undefined,
        balanceChanges: response.balanceChanges || undefined,
      }
    },
    enabled: !!digest,
    staleTime: 60000, // 1 minute
  })
}

// Hook for fetching recent transactions
export function useRecentTransactions(address: string | null, limit: number = 10) {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['recentTransactions', address, limit],
    queryFn: async (): Promise<TransactionData[]> => {
      if (!address) return []

      const response = await client.queryTransactionBlocks({
        filter: {
          FromAddress: address,
        },
        options: {
          showEffects: true,
          showObjectChanges: true,
          showBalanceChanges: true,
        },
        limit,
        order: 'descending',
      })

      return response.data.map(tx => ({
        digest: tx.digest,
        timestamp: tx.timestampMs || undefined,
        effects: tx.effects,
        objectChanges: tx.objectChanges || undefined,
        balanceChanges: tx.balanceChanges || undefined,
      }))
    },
    enabled: !!address,
    staleTime: 30000,
    refetchInterval: 60000, // Refetch every minute
  })
}

// Hook for executing transactions
export function useExecuteTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      transaction,
      signAndExecuteTransactionBlock,
    }: {
      transaction: Transaction
      signAndExecuteTransactionBlock: any
    }) => {
      const result = await signAndExecuteTransactionBlock({
        transactionBlock: transaction,
      })

      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['balance'] })
      queryClient.invalidateQueries({ queryKey: ['ownedObjects'] })
      queryClient.invalidateQueries({ queryKey: ['recentTransactions'] })

      return result
    },
  })
}

// Hook for dry run transactions
export function useDryRunTransaction() {
  return useMutation({
    mutationFn: async () => {
      // This would need a client instance, but we'll implement it when needed
      throw new Error('Dry run transaction not implemented yet')
    },
  })
}

// Hook for fetching coin metadata
export function useCoinMetadata(coinType: string | null) {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['coinMetadata', coinType],
    queryFn: async () => {
      if (!coinType) return null

      return await client.getCoinMetadata({
        coinType,
      })
    },
    enabled: !!coinType,
    staleTime: 300000, // 5 minutes
  })
}

// Hook for fetching network info
export function useNetworkInfo() {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['networkInfo'],
    queryFn: async () => {
      const [chainId, referenceGasPrice, totalSupply] = await Promise.all([
        client.getChainIdentifier(),
        client.getReferenceGasPrice(),
        client.getTotalSupply({ coinType: '0x2::sui::SUI' }),
      ])

      return {
        chainId,
        referenceGasPrice,
        totalSupply,
      }
    },
    staleTime: 60000, // 1 minute
    refetchInterval: 300000, // Refetch every 5 minutes
  })
}

// Hook for fetching validators
export function useValidators() {
  const client = useSuiClient()

  return useQuery({
    queryKey: ['validators'],
    queryFn: async () => {
      return await client.getLatestSuiSystemState()
    },
    staleTime: 300000, // 5 minutes
    refetchInterval: 600000, // Refetch every 10 minutes
  })
}
