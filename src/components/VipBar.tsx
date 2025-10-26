import { useState, useEffect } from 'react'
import { Crown, Star, Zap, Eye, MousePointer } from 'lucide-react'

interface VipBarProps {
  views: number
  clicks: number
  followers: number
  level?: number
  xp?: number
  maxXp?: number
}

interface VipLevel {
  level: number
  name: string
  color: string
  icon: React.ReactNode
  requiredXp: number
  benefits: string[]
}

const vipLevels: VipLevel[] = [
  {
    level: 1,
    name: 'Bronze',
    color: '#CD7F32',
    icon: <Star className="w-4 h-4" />,
    requiredXp: 0,
    benefits: ['Basic profile customization']
  },
  {
    level: 2,
    name: 'Silver',
    color: '#C0C0C0',
    icon: <Star className="w-4 h-4" />,
    requiredXp: 100,
    benefits: ['Enhanced analytics', 'Custom themes']
  },
  {
    level: 3,
    name: 'Gold',
    color: '#FFD700',
    icon: <Crown className="w-4 h-4" />,
    requiredXp: 500,
    benefits: ['Priority support', 'Advanced customization', 'Premium icons']
  },
  {
    level: 4,
    name: 'Platinum',
    color: '#E5E4E2',
    icon: <Crown className="w-4 h-4" />,
    requiredXp: 1500,
    benefits: ['Exclusive features', 'Early access', 'VIP badge']
  },
  {
    level: 5,
    name: 'Diamond',
    color: '#B9F2FF',
    icon: <Zap className="w-4 h-4" />,
    requiredXp: 5000,
    benefits: ['All features', 'Custom domain', 'Analytics API']
  }
]

export default function VipBar({ views, clicks, followers, level: currentLevel, xp: currentXp, maxXp: currentMaxXp }: VipBarProps) {
  const [vipLevel, setVipLevel] = useState<VipLevel>(vipLevels[0])
  const [xp, setXp] = useState(0)
  const [maxXp, setMaxXp] = useState(100)
  const [progress, setProgress] = useState(0)
  const [showTooltip, setShowTooltip] = useState(false)

  // Calculate XP based on activities
  const calculateXp = () => {
    const viewXp = Math.floor(views * 0.1) // 0.1 XP per view
    const clickXp = Math.floor(clicks * 0.5) // 0.5 XP per click
    const followerXp = Math.floor(followers * 2) // 2 XP per follower
    
    return viewXp + clickXp + followerXp
  }

  // Determine VIP level based on XP
  const getVipLevel = (totalXp: number): VipLevel => {
    for (let i = vipLevels.length - 1; i >= 0; i--) {
      if (totalXp >= vipLevels[i].requiredXp) {
        return vipLevels[i]
      }
    }
    return vipLevels[0]
  }

  // Calculate progress to next level
  const getProgressToNextLevel = (totalXp: number, currentLevel: VipLevel) => {
    const nextLevel = vipLevels.find(l => l.level === currentLevel.level + 1)
    if (!nextLevel) {
      return { progress: 100, xpToNext: 0 }
    }
    
    const xpInCurrentLevel = totalXp - currentLevel.requiredXp
    const xpNeededForNext = nextLevel.requiredXp - currentLevel.requiredXp
    const progress = Math.min((xpInCurrentLevel / xpNeededForNext) * 100, 100)
    const xpToNext = Math.max(nextLevel.requiredXp - totalXp, 0)
    
    return { progress, xpToNext }
  }

  useEffect(() => {
    const totalXp = calculateXp()
    const level = getVipLevel(totalXp)
    const { progress, xpToNext } = getProgressToNextLevel(totalXp, level)
    
    setVipLevel(level)
    setXp(totalXp)
    setMaxXp(level.requiredXp + (vipLevels.find(l => l.level === level.level + 1)?.requiredXp || level.requiredXp) - level.requiredXp)
    setProgress(progress)
  }, [views, clicks, followers])

  const nextLevel = vipLevels.find(l => l.level === vipLevel.level + 1)

  return (
    <div className="relative">
      {/* VIP Bar */}
      <div 
        className="relative bg-gradient-to-r from-gray-800 to-gray-900 rounded-full p-1 shadow-lg border border-gray-700"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {/* Progress Bar */}
        <div className="relative h-6 rounded-full overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gray-700 rounded-full"></div>
          
          {/* Progress Fill */}
          <div 
            className="absolute inset-0 rounded-full transition-all duration-1000 ease-out"
            style={{
              background: `linear-gradient(90deg, ${vipLevel.color} 0%, ${vipLevel.color}CC 100%)`,
              width: `${progress}%`,
              boxShadow: `0 0 20px ${vipLevel.color}40`
            }}
          ></div>
          
          {/* Shine Effect */}
          <div 
            className="absolute inset-0 rounded-full opacity-30"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
              width: `${progress}%`,
              animation: 'shine 2s infinite'
            }}
          ></div>
        </div>
        
        {/* Level Info */}
        <div className="absolute inset-0 flex items-center justify-between px-3">
          <div className="flex items-center space-x-2">
            <div 
              className="flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-bold"
              style={{ 
                backgroundColor: `${vipLevel.color}20`,
                color: vipLevel.color,
                border: `1px solid ${vipLevel.color}40`
              }}
            >
              {vipLevel.icon}
              <span>{vipLevel.name}</span>
            </div>
            <span className="text-xs text-gray-300 font-medium">
              Level {vipLevel.level}
            </span>
          </div>
          
          <div className="text-xs text-gray-300 font-medium">
            {xp.toLocaleString()} XP
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-gray-900 border border-gray-700 rounded-lg p-4 shadow-xl z-50">
          <div className="space-y-3">
            {/* Current Level */}
            <div className="flex items-center space-x-3">
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${vipLevel.color}20`, color: vipLevel.color }}
              >
                {vipLevel.icon}
              </div>
              <div>
                <h3 className="font-bold text-white">{vipLevel.name} Level {vipLevel.level}</h3>
                <p className="text-sm text-gray-400">{xp.toLocaleString()} XP</p>
              </div>
            </div>

            {/* Progress to Next Level */}
            {nextLevel && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Progress to {nextLevel.name}</span>
                  <span className="text-gray-300">{progress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${progress}%`,
                      background: `linear-gradient(90deg, ${nextLevel.color} 0%, ${nextLevel.color}CC 100%)`
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-400">
                  {Math.max(nextLevel.requiredXp - xp, 0).toLocaleString()} XP to next level
                </p>
              </div>
            )}

            {/* Benefits */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-2">Current Benefits:</h4>
              <ul className="space-y-1">
                {vipLevel.benefits.map((benefit, index) => (
                  <li key={index} className="text-xs text-gray-300 flex items-center space-x-2">
                    <div className="w-1 h-1 bg-green-400 rounded-full"></div>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Activity Stats */}
            <div className="border-t border-gray-700 pt-3">
              <h4 className="text-sm font-semibold text-white mb-2">Activity Breakdown:</h4>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="flex items-center space-x-1">
                  <Eye className="w-3 h-3 text-blue-400" />
                  <span className="text-gray-300">{views} views</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MousePointer className="w-3 h-3 text-green-400" />
                  <span className="text-gray-300">{clicks} clicks</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="w-3 h-3 text-yellow-400" />
                  <span className="text-gray-300">{followers} followers</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSS Animation */}
      <style jsx>{`
        @keyframes shine {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  )
}
