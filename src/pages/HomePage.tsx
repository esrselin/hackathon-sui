import { Link } from 'react-router-dom'
import { Plus, Users, Link as LinkIcon, Zap, Sparkles } from 'lucide-react'
import LogoCarousel from '../components/LogoCarousel.tsx'
import DynamicFieldsShowcase from '../components/DynamicFieldsShowcase.tsx'
import DemoProfileShowcase from '../components/DemoProfileShowcase.tsx'

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16 relative">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-[#D4AF37]/10 to-transparent rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-l from-[#1B263B]/10 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        
        <div className="relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold mb-6" style={{ color: '#E5E5E5' }}>
            SuiNova
            <span className="block gradient-text">Your Web3 Identity</span>
          </h1>
          <p className="text-xl mb-8 max-w-3xl mx-auto" style={{ color: '#9CA3AF' }}>
            Own your digital identity. Break free from centralized platforms and build 
            a profile that's truly yours—permanent, censorship-resistant, and powered by 
            Sui's next-generation blockchain technology.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              to="/create"
              className="btn-primary inline-flex items-center justify-center px-8 py-3 text-lg group"
            >
              <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
              Create Your Profile
            </Link>
            <button
              onClick={() => {
                const demoSection = document.getElementById('demo-showcase')
                demoSection?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="btn-secondary inline-flex items-center justify-center px-8 py-3 text-lg group"
            >
              <Sparkles className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform duration-300" />
              See Live Demos
            </button>
          </div>
        </div>
      </div>

      {/* Logo Carousel */}
      <div className="mb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2" style={{ color: '#E5E5E5' }}>
            Powered by Leading DeFi Protocols
          </h2>
          <p className="text-[#9CA3AF]">
            Connecting the best of decentralized finance
          </p>
        </div>
        <LogoCarousel />
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-8 mb-16">
        <div className="card text-center float" style={{ animationDelay: '0s' }}>
          <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 pulse-glow" style={{ backgroundColor: 'rgba(212, 175, 55, 0.2)' }}>
            <LinkIcon className="w-6 h-6" style={{ color: '#D4AF37' }} />
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: '#E5E5E5' }}>All Your Links</h3>
          <p style={{ color: '#9CA3AF' }}>
            Organize all your important links in one place. Social media, websites, 
            projects, and more.
          </p>
        </div>

        <div className="card text-center float" style={{ animationDelay: '2s' }}>
          <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 pulse-glow" style={{ backgroundColor: 'rgba(212, 175, 55, 0.2)' }}>
            <Zap className="w-6 h-6" style={{ color: '#D4AF37' }} />
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: '#E5E5E5' }}>Lightning Fast</h3>
          <p style={{ color: '#9CA3AF' }}>
            Experience instant profile updates and blazing-fast load times. 
            No more waiting, just pure performance.
          </p>
        </div>

        <div className="card text-center float" style={{ animationDelay: '4s' }}>
          <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 pulse-glow" style={{ backgroundColor: 'rgba(255, 211, 105, 0.2)' }}>
            <Users className="w-6 h-6" style={{ color: '#FFD369' }} />
          </div>
          <h3 className="text-xl font-semibold mb-2" style={{ color: '#E5E5E5' }}>Web3 Native</h3>
          <p style={{ color: '#9CA3AF' }}>
            Built on Sui blockchain with wallet integration. Your profile is 
            truly yours and decentralized.
          </p>
        </div>
      </div>

      {/* Demo Profile Showcase */}
      <div id="demo-showcase" className="mb-16">
        <DemoProfileShowcase />
      </div>

      {/* Dynamic Fields Showcase */}
      <DynamicFieldsShowcase />

      {/* Live Stats Section */}
      <div className="mb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2" style={{ color: '#E5E5E5' }}>
            <span className="gradient-text">Real-time</span> Web3 Activity
          </h2>
          <p className="text-[#9CA3AF]">
            Live statistics from the Sui ecosystem
          </p>
        </div>
        
        <div className="grid md:grid-cols-4 gap-8">
          <div className="card text-center group hover:scale-105 transition-transform duration-300">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 pulse-glow" style={{ backgroundColor: 'rgba(212, 175, 55, 0.2)' }}>
              <Users className="w-6 h-6" style={{ color: '#D4AF37' }} />
            </div>
            <div className="text-3xl font-bold gradient-text mb-2">3,400+</div>
            <div className="text-sm" style={{ color: '#9CA3AF' }}>Active Profiles</div>
            <div className="text-xs text-green-400 mt-1">↗ +127 today</div>
          </div>
          
          <div className="card text-center group hover:scale-105 transition-transform duration-300">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 pulse-glow" style={{ backgroundColor: 'rgba(27, 38, 59, 0.2)' }}>
              <Zap className="w-6 h-6" style={{ color: '#1B263B' }} />
            </div>
            <div className="text-3xl font-bold gradient-text mb-2">680k+</div>
            <div className="text-sm" style={{ color: '#9CA3AF' }}>Total Clicks</div>
            <div className="text-xs text-green-400 mt-1">↗ +2.3k today</div>
          </div>
          
          <div className="card text-center group hover:scale-105 transition-transform duration-300">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 pulse-glow" style={{ backgroundColor: 'rgba(255, 211, 105, 0.2)' }}>
              <LinkIcon className="w-6 h-6" style={{ color: '#FFD369' }} />
            </div>
            <div className="text-3xl font-bold gradient-text mb-2">30+</div>
            <div className="text-sm" style={{ color: '#9CA3AF' }}>Block Types</div>
            <div className="text-xs text-blue-400 mt-1">↗ +2 this week</div>
          </div>
          
          <div className="card text-center group hover:scale-105 transition-transform duration-300">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4 pulse-glow" style={{ backgroundColor: 'rgba(212, 175, 55, 0.2)' }}>
              <Sparkles className="w-6 h-6" style={{ color: '#D4AF37' }} />
            </div>
            <div className="text-3xl font-bold gradient-text mb-2">1.4M+</div>
            <div className="text-sm" style={{ color: '#9CA3AF' }}>Monthly Views</div>
            <div className="text-xs text-green-400 mt-1">↗ +15% this month</div>
          </div>
        </div>
      </div>

      {/* How it Works */}
      <div className="card p-8 relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#D4AF37]/5 via-transparent to-[#FFD369]/5 animate-pulse"></div>
        
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-center mb-8 gradient-text">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center group">
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] text-[#0E0E10] group-hover:scale-110 transition-transform duration-300">
                1
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: '#E5E5E5' }}>Connect Wallet</h3>
              <p style={{ color: '#9CA3AF' }}>
                Connect your Sui wallet to get started with creating your profile.
              </p>
            </div>
            
            <div className="text-center group">
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 bg-gradient-to-r from-[#1B263B] to-[#D4AF37] text-[#E5E5E5] group-hover:scale-110 transition-transform duration-300">
                2
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: '#E5E5E5' }}>Create Profile</h3>
              <p style={{ color: '#9CA3AF' }}>
                Add your information, links, and customize your profile appearance.
              </p>
            </div>
            
            <div className="text-center group">
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 bg-gradient-to-r from-[#FFD369] to-[#1B263B] text-[#0E0E10] group-hover:scale-110 transition-transform duration-300">
                3
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: '#E5E5E5' }}>Share & Grow</h3>
              <p style={{ color: '#9CA3AF' }}>
                Share your profile link and let others discover your content.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
