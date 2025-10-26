import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ProfilePage from './pages/ProfilePage'
import CreateProfilePage from './pages/CreateProfilePage'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Walrus LinkTree</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button className="btn-primary">
                Connect Wallet
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreateProfilePage />} />
          <Route path="/profile/:objectId" element={<ProfilePage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
