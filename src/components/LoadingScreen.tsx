import { useState, useEffect } from 'react'

interface LoadingScreenProps {
  onComplete: () => void
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0)
  const [loadingText, setLoadingText] = useState('Initializing...')

  const loadingSteps = [
    { text: 'Connecting to Sui Network...', duration: 1000 },
    { text: 'Loading Web3 Components...', duration: 800 },
    { text: 'Preparing Your Experience...', duration: 600 },
    { text: 'Almost Ready...', duration: 400 }
  ]

  useEffect(() => {
    let currentStep = 0
    let currentProgress = 0
    const totalDuration = loadingSteps.reduce((acc, step) => acc + step.duration, 0)
    const progressIncrement = 100 / (totalDuration / 50)

    const interval = setInterval(() => {
      currentProgress += progressIncrement
      setProgress(Math.min(currentProgress, 100))

      // Update loading text based on progress
      const stepProgress = currentProgress / 25
      if (stepProgress > currentStep && currentStep < loadingSteps.length) {
        setLoadingText(loadingSteps[currentStep].text)
        currentStep++
      }

      if (currentProgress >= 100) {
        clearInterval(interval)
        setTimeout(() => {
          onComplete()
        }, 500)
      }
    }, 50)

    return () => clearInterval(interval)
  }, [onComplete])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: '#0E0E10' }}>
      {/* Animated background gradient */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-[#D4AF37] via-[#1B263B] to-[#FFD369] opacity-10 animate-spin" style={{ animationDuration: '20s' }}></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-[#FFD369] via-[#1B263B] to-[#D4AF37] opacity-10 animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }}></div>
      </div>

      {/* Main loading content */}
      <div className="relative z-10 text-center">
        {/* Sui Logo with animation */}
        <div className="mb-8">
          <div className="w-24 h-24 mx-auto mb-4 relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#FFD369] animate-pulse"></div>
            <div className="absolute inset-2 rounded-full flex items-center justify-center" style={{ backgroundColor: '#0E0E10' }}>
              <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L2 7L12 12L22 7L12 2Z"
                  stroke="#D4AF37"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-bounce"
                />
                <path
                  d="M2 17L12 22L22 17"
                  stroke="#FFD369"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-bounce"
                  style={{ animationDelay: '0.1s' }}
                />
                <path
                  d="M2 12L12 17L22 12"
                  stroke="#1B263B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-bounce"
                  style={{ animationDelay: '0.2s' }}
                />
              </svg>
            </div>
          </div>
        </div>

        {/* App Title */}
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] bg-clip-text text-transparent">
          SuiNova
        </h1>
        <p className="text-lg mb-8" style={{ color: '#9CA3AF' }}>
          Your Web3 Identity Platform
        </p>

        {/* Progress Bar */}
        <div className="w-80 mx-auto mb-4">
          <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: '#1F1F23' }}>
            <div
              className="h-full bg-gradient-to-r from-[#D4AF37] to-[#FFD369] transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Loading Text */}
        <p className="text-sm" style={{ color: '#9CA3AF' }}>
          {loadingText}
        </p>

        {/* Progress Percentage */}
        <p className="text-xs mt-2" style={{ color: '#6B7280' }}>
          {Math.round(progress)}%
        </p>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full animate-pulse"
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
  )
}
