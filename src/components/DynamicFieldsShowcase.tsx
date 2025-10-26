import { useState, useEffect } from 'react'
import { Zap, Database, Layers, Code, Shield, Rocket } from 'lucide-react'

interface DynamicField {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  color: string
  delay: number
}

export default function DynamicFieldsShowcase() {
  const [activeField, setActiveField] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  const dynamicFields: DynamicField[] = [
    {
      id: 'nft-gallery',
      title: 'NFT Gallery',
      description: 'Display your NFT collection with real-time metadata and floor prices',
      icon: <Layers className="w-6 h-6" />,
      color: 'from-[#D4AF37] to-[#FFD369]',
      delay: 0
    },
    {
      id: 'token-balance',
      title: 'Token Balance',
      description: 'Show live token balances and portfolio values across multiple chains',
      icon: <Database className="w-6 h-6" />,
      color: 'from-[#1B263B] to-[#D4AF37]',
      delay: 200
    },
    {
      id: 'social-links',
      title: 'Social Links',
      description: 'Connect all your social platforms with verified badges and metrics',
      icon: <Zap className="w-6 h-6" />,
      color: 'from-[#FFD369] to-[#1B263B]',
      delay: 400
    },
    {
      id: 'custom-blocks',
      title: 'Custom Blocks',
      description: 'Create custom content blocks with rich media and interactive elements',
      icon: <Code className="w-6 h-6" />,
      color: 'from-[#D4AF37] to-[#1B263B]',
      delay: 600
    },
    {
      id: 'verification',
      title: 'Verification',
      description: 'Get verified badges for your identity and achievements on Sui',
      icon: <Shield className="w-6 h-6" />,
      color: 'from-[#1B263B] to-[#FFD369]',
      delay: 800
    },
    {
      id: 'analytics',
      title: 'Analytics',
      description: 'Track profile views, link clicks, and engagement metrics',
      icon: <Rocket className="w-6 h-6" />,
      color: 'from-[#FFD369] to-[#D4AF37]',
      delay: 1000
    }
  ]

  useEffect(() => {
    setIsVisible(true)
    const interval = setInterval(() => {
      setActiveField((prev) => (prev + 1) % dynamicFields.length)
    }, 3000)

    return () => clearInterval(interval)
  }, [dynamicFields.length])

  return (
    <div className="py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          <span className="gradient-text">Dynamic Fields</span>
        </h2>
        <p className="text-lg text-[#9CA3AF] max-w-2xl mx-auto">
          Powered by Sui's dynamic fields technology, create flexible and extensible profiles that grow with your needs
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-center">
        {/* Dynamic Fields Grid */}
        <div className="grid grid-cols-2 gap-4">
          {dynamicFields.map((field, index) => (
            <div
              key={field.id}
              className={`card cursor-pointer transition-all duration-500 ${
                activeField === index ? 'scale-105 shadow-2xl' : 'hover:scale-102'
              }`}
              style={{
                animationDelay: `${field.delay}ms`,
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(20px)'
              }}
              onClick={() => setActiveField(index)}
            >
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${field.color} flex items-center justify-center mb-3 mx-auto`}>
                <div className="text-[#0E0E10]">
                  {field.icon}
                </div>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-center" style={{ color: '#E5E5E5' }}>
                {field.title}
              </h3>
              <p className="text-sm text-center" style={{ color: '#9CA3AF' }}>
                {field.description}
              </p>
            </div>
          ))}
        </div>

        {/* Active Field Showcase */}
        <div className="relative">
          <div className="card p-8 min-h-[400px] flex flex-col justify-center">
            <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${dynamicFields[activeField]?.color} flex items-center justify-center mb-6 mx-auto`}>
              <div className="text-2xl text-[#0E0E10]">
                {dynamicFields[activeField]?.icon}
              </div>
            </div>
            
            <h3 className="text-2xl font-bold mb-4 text-center gradient-text">
              {dynamicFields[activeField]?.title}
            </h3>
            
            <p className="text-lg text-center mb-6" style={{ color: '#9CA3AF' }}>
              {dynamicFields[activeField]?.description}
            </p>

            {/* Animated demo content */}
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#1B263B' }}>
                <span className="text-sm" style={{ color: '#E5E5E5' }}>Field Type</span>
                <span className="text-sm font-mono" style={{ color: '#D4AF37' }}>Dynamic</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#1B263B' }}>
                <span className="text-sm" style={{ color: '#E5E5E5' }}>Storage</span>
                <span className="text-sm font-mono" style={{ color: '#D4AF37' }}>On-Chain</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg" style={{ backgroundColor: '#1B263B' }}>
                <span className="text-sm" style={{ color: '#E5E5E5' }}>Updatable</span>
                <span className="text-sm font-mono" style={{ color: '#D4AF37' }}>Yes</span>
              </div>
            </div>
          </div>

          {/* Floating particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 rounded-full animate-pulse"
                style={{
                  backgroundColor: ['#D4AF37', '#FFD369', '#1B263B'][i % 3],
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${2 + Math.random() * 2}s`
                }}
              ></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
