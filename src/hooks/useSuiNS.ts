import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { suinsService, SuiNSDomain } from '../services/suinsService'
import { useCurrentWallet, useSignAndExecuteTransaction } from '@mysten/dapp-kit'

// Hook for resolving .sui domain to address
export function useResolveDomain(domain: string | null) {
  return useQuery({
    queryKey: ['resolveDomain', domain],
    queryFn: async () => {
      if (!domain) return null
      return await suinsService.resolveDomain(domain)
    },
    enabled: !!domain,
    staleTime: 300000, // 5 minutes
  })
}

// Hook for reverse resolving address to .sui domain
export function useReverseResolve(address: string | null) {
  return useQuery({
    queryKey: ['reverseResolve', address],
    queryFn: async () => {
      if (!address) return null
      return await suinsService.reverseResolve(address)
    },
    enabled: !!address,
    staleTime: 300000, // 5 minutes
  })
}

// Hook for checking domain availability
export function useDomainAvailability(domain: string | null) {
  return useQuery({
    queryKey: ['domainAvailability', domain],
    queryFn: async () => {
      if (!domain) return false
      return await suinsService.isDomainAvailable(domain)
    },
    enabled: !!domain,
    staleTime: 60000, // 1 minute
  })
}

// Hook for getting domain registration price
export function useDomainPrice(domain: string | null, duration: number = 365) {
  return useQuery({
    queryKey: ['domainPrice', domain, duration],
    queryFn: async () => {
      if (!domain) return '0'
      return await suinsService.getRegistrationPrice(domain, duration)
    },
    enabled: !!domain,
    staleTime: 300000, // 5 minutes
  })
}

// Hook for getting domain info
export function useDomainInfo(domain: string | null) {
  return useQuery({
    queryKey: ['domainInfo', domain],
    queryFn: async () => {
      if (!domain) return null
      return await suinsService.getDomainInfo(domain)
    },
    enabled: !!domain,
    staleTime: 300000, // 5 minutes
  })
}

// Hook for getting domains owned by current user
export function useOwnedDomains() {
  const { currentWallet } = useCurrentWallet()
  const address = currentWallet?.accounts?.[0]?.address || null
  
  return useQuery({
    queryKey: ['ownedDomains', address],
    queryFn: async (): Promise<SuiNSDomain[]> => {
      if (!address) return []
      return await suinsService.getDomainsByOwner(address)
    },
    enabled: !!address,
    staleTime: 300000, // 5 minutes
  })
}

// Hook for registering a new domain
export function useRegisterDomain() {
  const queryClient = useQueryClient()
  const { mutate: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction()
  
  return useMutation({
    mutationFn: async ({
      domain,
      targetAddress,
      duration,
    }: {
      domain: string
      targetAddress: string
      duration: number
    }) => {
      return await suinsService.registerDomain(
        domain,
        targetAddress,
        duration,
        signAndExecuteTransactionBlock
      )
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['ownedDomains'] })
      queryClient.invalidateQueries({ queryKey: ['domainAvailability'] })
      queryClient.invalidateQueries({ queryKey: ['domainInfo'] })
    },
  })
}

// Hook for updating domain target
export function useUpdateDomainTarget() {
  const queryClient = useQueryClient()
  const { mutate: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction()
  
  return useMutation({
    mutationFn: async ({
      domain,
      newTargetAddress,
      nftId,
    }: {
      domain: string
      newTargetAddress: string
      nftId: string
    }) => {
      return await suinsService.updateDomainTarget(
        domain,
        newTargetAddress,
        nftId,
        signAndExecuteTransactionBlock
      )
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['ownedDomains'] })
      queryClient.invalidateQueries({ queryKey: ['domainInfo'] })
      queryClient.invalidateQueries({ queryKey: ['resolveDomain'] })
    },
  })
}

// Hook for renewing domain
export function useRenewDomain() {
  const queryClient = useQueryClient()
  const { mutate: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction()
  
  return useMutation({
    mutationFn: async ({
      domain,
      duration,
      nftId,
    }: {
      domain: string
      duration: number
      nftId: string
    }) => {
      return await suinsService.renewDomain(
        domain,
        duration,
        nftId,
        signAndExecuteTransactionBlock
      )
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['ownedDomains'] })
      queryClient.invalidateQueries({ queryKey: ['domainInfo'] })
    },
  })
}

// Hook for setting Walrus Site domain
export function useSetWalrusSiteDomain() {
  const queryClient = useQueryClient()
  const { mutate: signAndExecuteTransactionBlock } = useSignAndExecuteTransaction()
  
  return useMutation({
    mutationFn: async ({
      siteId,
      domain,
    }: {
      siteId: string
      domain: string
    }) => {
      return await suinsService.setWalrusSiteDomain(
        siteId,
        domain,
        signAndExecuteTransactionBlock
      )
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['ownedDomains'] })
      queryClient.invalidateQueries({ queryKey: ['domainAvailability'] })
    },
  })
}

// Hook for domain validation
export function useValidateDomain(domain: string | null) {
  return useQuery({
    queryKey: ['validateDomain', domain],
    queryFn: async () => {
      if (!domain) return { valid: false, error: 'Domain is required' }
      return suinsService.validateDomainName(domain)
    },
    enabled: !!domain,
    staleTime: Infinity, // Validation result doesn't change
  })
}

// Hook for getting domain registration info
export function useDomainRegistration(domain: string | null) {
  const availability = useDomainAvailability(domain)
  const price = useDomainPrice(domain)
  const validation = useValidateDomain(domain)
  
  return {
    available: availability.data,
    price: price.data,
    validation: validation.data,
    loading: availability.isLoading || price.isLoading || validation.isLoading,
    error: availability.error || price.error || validation.error,
  }
}
