import { useState, useEffect } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import { useCurrentWallet, useDisconnectWallet } from '@mysten/dapp-kit'
import { User, Settings, LogOut, Plus } from 'lucide-react'
import { profileService } from './services/profileService'
import HomePage from './pages/HomePage'
import ProfilePage from './pages/ProfilePage'
import CreateProfilePage from './pages/CreateProfilePage'
import FlatlandPage from './pages/FlatlandPage'
import SettingsPage from './pages/SettingsPage'
import LoadingScreen from './components/LoadingScreen'
import SimpleWalletModal from './components/SimpleWalletModal'
import { Providers } from './providers/Providers'

function AppContent() {
  const [isLoading, setIsLoading] = useState(true)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [userProfileId, setUserProfileId] = useState<string | null>(null)
  const { currentWallet, connectionStatus } = useCurrentWallet()
  const { mutate: disconnect } = useDisconnectWallet()

  const isConnected = connectionStatus === 'connected'
  const address = currentWallet?.accounts?.[0]?.address || null
  const walletName = currentWallet?.name || null

  const handleLoadingComplete = () => {
    setIsLoading(false)
  }

  // Load user profile ID when connected
  useEffect(() => {
    const loadUserProfile = async () => {
      if (isConnected && address) {
        try {
          console.log('Loading user profile for address:', address);
          const profile = await profileService.getProfileByOwner(address)
          console.log('User profile loaded:', profile);
          if (profile) {
            console.log('Setting userProfileId to:', profile.id);
            setUserProfileId(profile.id)
          } else {
            console.log('No profile found, setting userProfileId to null');
            setUserProfileId(null)
          }
        } catch (error) {
          console.error('Error loading user profile:', error)
          setUserProfileId(null)
        }
      } else {
        console.log('Not connected or no address, setting userProfileId to null');
        setUserProfileId(null)
      }
    }

    loadUserProfile()
  }, [isConnected, address])

  const handleLogout = () => {
    setShowUserMenu(false)
    setUserProfileId(null)
    disconnect()
    // Navigate to home page after disconnect
    setTimeout(() => {
      window.location.href = '/'
    }, 100)
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0E0E10' }}>
      {isLoading && <LoadingScreen onComplete={handleLoadingComplete} />}
      
      <nav className="shadow-lg border-b relative" style={{ backgroundColor: '#1F1F23', borderColor: '#1B263B' }}>
        {/* Animated background gradient */}
        <div className="bg-gradient-to-r from-[#F4F4F5] to-transparent h-full w-[300px] absolute z-20 -left-1/2 sm:left-0"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-30">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
              {/* Sui Logo */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#FFD369] flex items-center justify-center">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2L2 7L12 12L22 7L12 2Z"
                    stroke="#0E0E10"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M2 17L12 22L22 17"
                    stroke="#0E0E10"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M2 12L12 17L22 12"
                    stroke="#0E0E10"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-[#D4AF37] to-[#FFD369] bg-clip-text text-transparent">
                SuiNova
              </h1>
            </Link>
            <div className="flex items-center space-x-4">
              {isConnected ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#FFD369] text-[#0E0E10] font-semibold hover:from-[#FFD369] hover:to-[#D4AF37] transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <User className="w-4 h-4" />
                    <span className="hidden sm:block">
                      {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Profile'}
                    </span>
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-[#1F1F23] border border-[#1B263B] rounded-lg shadow-xl z-50">
                      <div className="py-2">
                        <div className="px-4 py-2 border-b border-[#1B263B]">
                          <div className="text-sm text-[#E5E5E5] font-medium">{walletName}</div>
                          <div className="text-xs text-[#9CA3AF]">
                            {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'No address'}
                          </div>
                        </div>
                        
                        <Link
                          to={userProfileId ? `/profile/${userProfileId}` : "/create"}
                          className="flex items-center space-x-3 px-4 py-3 text-[#E5E5E5] hover:bg-[#1B263B] transition-colors"
                          onClick={() => setShowUserMenu(false)}
                        >
                          <User className="w-4 h-4" />
                          <span>{userProfileId ? 'My Profile' : 'Create Profile'}</span>
                        </Link>
                        
                        <Link
                          to="/settings"
                          className="flex items-center space-x-3 px-4 py-3 text-[#E5E5E5] hover:bg-[#1B263B] transition-colors"
                          onClick={() => setShowUserMenu(false)}
                        >
                          <Settings className="w-4 h-4" />
                          <span>Settings</span>
                        </Link>
                        
                        <button
                          onClick={handleLogout}
                          className="flex items-center space-x-3 px-4 py-3 text-[#EF4444] hover:bg-[#1B263B] transition-colors w-full text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link
                    to="/create"
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gradient-to-r from-[#1F1F23] to-[#1B263B] text-[#E5E5E5] border border-[#D4AF37] hover:from-[#1B263B] hover:to-[#D4AF37] hover:text-[#0E0E10] transition-all duration-300"
                  >
                    <Plus className="w-4 h-4" />
                    <span className="hidden sm:block">Create Profile</span>
                  </Link>
                  <SimpleWalletModal />
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreateProfilePage />} />
          <Route path="/profile/:objectId" element={<ProfilePage />} />
          <Route path="/object/:objectId" element={<FlatlandPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <Providers>
      <AppContent />
    </Providers>
  )
}

export default App
