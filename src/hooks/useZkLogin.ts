import { useState, useEffect, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { zkLoginService, ZkLoginUser } from '../services/zkLoginService'

// Hook for zkLogin authentication
export function useZkLogin() {
  const [user, setUser] = useState<ZkLoginUser | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Check if user is already authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedUser = localStorage.getItem('zkLoginUser')
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser)
          setUser(parsedUser)
          setIsAuthenticated(true)
        }
      } catch (err) {
        console.error('Error checking zkLogin auth:', err)
        localStorage.removeItem('zkLoginUser')
      }
    }

    checkAuth()
  }, [])

  // Generate Google OAuth URL
  const generateOAuthURL = useCallback(() => {
    return zkLoginService.generateGoogleOAuthURL()
  }, [])

  // Handle OAuth callback
  const handleOAuthCallback = useCallback(async (jwt: string) => {
    try {
      setLoading(true)
      setError(null)

      const zkLoginUser = await zkLoginService.createZkLoginUser(jwt)
      
      // Store user in localStorage
      localStorage.setItem('zkLoginUser', JSON.stringify(zkLoginUser))
      
      setUser(zkLoginUser)
      setIsAuthenticated(true)
      
      return zkLoginUser
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Authentication failed'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Logout
  const logout = useCallback(() => {
    localStorage.removeItem('zkLoginUser')
    setUser(null)
    setIsAuthenticated(false)
    setError(null)
  }, [])

  // Verify zkLogin signature
  const verifySignature = useCallback(async () => {
    if (!user) return false

    try {
      setLoading(true)
      setError(null)
      
      const isValid = await zkLoginService.verifyZkLoginSignature(user)
      
      if (!isValid) {
        logout()
      }
      
      return isValid
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Verification failed'
      setError(errorMessage)
      return false
    } finally {
      setLoading(false)
    }
  }, [user, logout])

  // Get zkLogin proof
  const getProof = useCallback(async () => {
    if (!user) throw new Error('User not authenticated')

    try {
      setLoading(true)
      setError(null)
      
      return await zkLoginService.getZkLoginProof(user)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get proof'
      setError(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [user])

  return {
    // State
    user,
    isAuthenticated,
    loading,
    error,
    
    // Actions
    generateOAuthURL,
    handleOAuthCallback,
    logout,
    verifySignature,
    getProof,
  }
}

// Hook for zkLogin transaction signing
export function useZkLoginTransaction() {
  const { user, isAuthenticated } = useZkLogin()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      transaction,
      useZkLogin = true,
    }: {
      transaction: any
      useZkLogin?: boolean
    }) => {
      if (useZkLogin && !isAuthenticated) {
        throw new Error('zkLogin authentication required')
      }

      if (useZkLogin && user) {
        // Get zkLogin proof
        const proof = await zkLoginService.getZkLoginProof(user)
        
        // Add zkLogin proof to transaction
        // This would depend on the specific transaction structure
        transaction.setSender(user.address)
        
        // Add zkLogin proof as input
        transaction.pure(proof.proof)
      }

      // This would execute the transaction with zkLogin proof
      // For now, return a mock result
      return {
        digest: 'mock_zklogin_digest',
        effects: null,
      }
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['balance'] })
      queryClient.invalidateQueries({ queryKey: ['ownedObjects'] })
      queryClient.invalidateQueries({ queryKey: ['recentTransactions'] })
    },
  })
}

// Hook for zkLogin profile creation
export function useZkLoginProfile() {
  const { user, isAuthenticated } = useZkLogin()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      profileData,
    }: {
      profileData: {
        name: string
        bio?: string
        avatar?: string
        links?: Array<{ title: string; url: string }>
      }
    }) => {
      if (!isAuthenticated || !user) {
        throw new Error('zkLogin authentication required')
      }

      // Create profile with zkLogin user data
      const profileWithZkLogin = {
        ...profileData,
        zkLoginAddress: user.address,
        zkLoginEmail: user.email,
        zkLoginName: user.name,
        zkLoginPicture: user.picture,
      }
      
      console.log('Creating profile with zkLogin data:', profileWithZkLogin)

      // This would call the profile creation service
      // For now, return a mock result
      return {
        digest: 'mock_digest',
        profileId: 'mock_profile_id',
      }
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['ownedObjects'] })
      queryClient.invalidateQueries({ queryKey: ['recentTransactions'] })
    },
  })
}

// Hook for checking zkLogin session validity
export function useZkLoginSession() {
  const { user, isAuthenticated, verifySignature } = useZkLogin()

  return useQuery({
    queryKey: ['zkLoginSession', user?.address],
    queryFn: async () => {
      if (!isAuthenticated || !user) return false
      
      // Check if JWT is still valid
      const jwtExpiry = user.jwt ? JSON.parse(atob(user.jwt.split('.')[1])).exp * 1000 : 0
      const now = Date.now()
      
      if (now > jwtExpiry) {
        return false
      }
      
      // Verify zkLogin signature
      return await verifySignature()
    },
    enabled: isAuthenticated && !!user,
    staleTime: 60000, // 1 minute
    refetchInterval: 300000, // 5 minutes
  })
}

// Hook for zkLogin user info
export function useZkLoginUserInfo() {
  const { user, isAuthenticated } = useZkLogin()

  return useQuery({
    queryKey: ['zkLoginUserInfo', user?.address],
    queryFn: async () => {
      if (!isAuthenticated || !user) return null
      
      return {
        address: user.address,
        email: user.email,
        name: user.name,
        picture: user.picture,
        maxEpoch: user.maxEpoch,
        jwtRandomness: user.jwtRandomness,
      }
    },
    enabled: isAuthenticated && !!user,
    staleTime: 300000, // 5 minutes
  })
}
