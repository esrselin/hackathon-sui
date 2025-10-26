import { Link } from 'react-router-dom'
import { Plus, Users, Link as LinkIcon, Zap } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
          Your Web3 Identity
          <span className="text-primary-600 block">Starts Here</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
          Create your decentralized LinkTree on Sui blockchain. Connect your wallet, 
          build your profile, and share your links with the world.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/create"
            className="btn-primary inline-flex items-center justify-center px-8 py-3 text-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Your Profile
          </Link>
          <Link
            to="/profile/demo"
            className="btn-secondary inline-flex items-center justify-center px-8 py-3 text-lg"
          >
            <Users className="w-5 h-5 mr-2" />
            View Demo Profile
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <div className="card text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <LinkIcon className="w-6 h-6 text-primary-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">All Your Links</h3>
          <p className="text-gray-600">
            Organize all your important links in one place. Social media, websites, 
            projects, and more.
          </p>
        </div>

        <div className="card text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Zap className="w-6 h-6 text-primary-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Dynamic Fields</h3>
          <p className="text-gray-600">
            Use Sui's dynamic fields to create flexible, extensible profiles 
            that grow with your needs.
          </p>
        </div>

        <div className="card text-center">
          <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
            <Users className="w-6 h-6 text-primary-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Web3 Native</h3>
          <p className="text-gray-600">
            Built on Sui blockchain with wallet integration. Your profile is 
            truly yours and decentralized.
          </p>
        </div>
      </div>

      {/* How it Works */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
        <h2 className="text-3xl font-bold text-center mb-8">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              1
            </div>
            <h3 className="text-xl font-semibold mb-2">Connect Wallet</h3>
            <p className="text-gray-600">
              Connect your Sui wallet to get started with creating your profile.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              2
            </div>
            <h3 className="text-xl font-semibold mb-2">Create Profile</h3>
            <p className="text-gray-600">
              Add your information, links, and customize your profile appearance.
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
              3
            </div>
            <h3 className="text-xl font-semibold mb-2">Share & Grow</h3>
            <p className="text-gray-600">
              Share your profile link and let others discover your content.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
