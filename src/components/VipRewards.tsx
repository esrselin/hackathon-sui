import { useState } from 'react'
import { Crown, Star, Zap, Gift, Sparkles, Trophy, Medal, Award } from 'lucide-react'

interface VipReward {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  unlocked: boolean
  level: number
  type: 'feature' | 'cosmetic' | 'analytics' | 'special'
}

interface VipRewardsProps {
  currentLevel: number
  totalXp: number
}

const vipRewards: VipReward[] = [
  {
    id: 'bronze-badge',
    title: 'Bronze Badge',
    description: 'Show your Bronze status with a special badge',
    icon: <Medal className="w-6 h-6" />,
    unlocked: true,
    level: 1,
    type: 'cosmetic'
  },
  {
    id: 'custom-themes',
    title: 'Custom Themes',
    description: 'Unlock premium color themes for your profile',
    icon: <Sparkles className="w-6 h-6" />,
    unlocked: false,
    level: 2,
    type: 'cosmetic'
  },
  {
    id: 'enhanced-analytics',
    title: 'Enhanced Analytics',
    description: 'Get detailed insights about your profile performance',
    icon: <Zap className="w-6 h-6" />,
    unlocked: false,
    level: 2,
    type: 'analytics'
  },
  {
    id: 'priority-support',
    title: 'Priority Support',
    description: 'Get faster response times from our support team',
    icon: <Star className="w-6 h-6" />,
    unlocked: false,
    level: 3,
    type: 'feature'
  },
  {
    id: 'premium-icons',
    title: 'Premium Icons',
    description: 'Access to exclusive icon library',
    icon: <Gift className="w-6 h-6" />,
    unlocked: false,
    level: 3,
    type: 'cosmetic'
  },
  {
    id: 'early-access',
    title: 'Early Access',
    description: 'Be the first to try new features',
    icon: <Crown className="w-6 h-6" />,
    unlocked: false,
    level: 4,
    type: 'feature'
  },
  {
    id: 'custom-domain',
    title: 'Custom Domain',
    description: 'Use your own domain for your profile',
    icon: <Trophy className="w-6 h-6" />,
    unlocked: false,
    level: 5,
    type: 'special'
  },
  {
    id: 'analytics-api',
    title: 'Analytics API',
    description: 'Access your data via API for custom integrations',
    icon: <Award className="w-6 h-6" />,
    unlocked: false,
    level: 5,
    type: 'analytics'
  }
]

export default function VipRewards({ currentLevel, totalXp }: VipRewardsProps) {
  const [showAll, setShowAll] = useState(false)

  const getRewardsByLevel = (level: number) => {
    return vipRewards.filter(reward => reward.level <= level)
  }

  const getUnlockedRewards = () => {
    return vipRewards.filter(reward => reward.level <= currentLevel)
  }

  const getNextReward = () => {
    return vipRewards.find(reward => reward.level > currentLevel)
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'feature': return 'text-blue-400'
      case 'cosmetic': return 'text-purple-400'
      case 'analytics': return 'text-green-400'
      case 'special': return 'text-yellow-400'
      default: return 'text-gray-400'
    }
  }

  const getTypeBg = (type: string) => {
    switch (type) {
      case 'feature': return 'bg-blue-400/10 border-blue-400/20'
      case 'cosmetic': return 'bg-purple-400/10 border-purple-400/20'
      case 'analytics': return 'bg-green-400/10 border-green-400/20'
      case 'special': return 'bg-yellow-400/10 border-yellow-400/20'
      default: return 'bg-gray-400/10 border-gray-400/20'
    }
  }

  const unlockedRewards = getUnlockedRewards()
  const nextReward = getNextReward()
  const displayRewards = showAll ? vipRewards : unlockedRewards

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white flex items-center">
          <Crown className="w-5 h-5 mr-2 text-yellow-400" />
          VIP Rewards
        </h3>
        <button
          onClick={() => setShowAll(!showAll)}
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          {showAll ? 'Show Unlocked' : 'Show All'}
        </button>
      </div>

      {/* Next Reward Preview */}
      {nextReward && (
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-lg p-4 border border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-gray-500">
              {nextReward.icon}
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-white">Next Reward</h4>
              <p className="text-sm text-gray-400">{nextReward.title}</p>
              <p className="text-xs text-gray-500 mt-1">{nextReward.description}</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-yellow-400">Level {nextReward.level}</div>
              <div className="text-xs text-gray-400">Coming Soon</div>
            </div>
          </div>
        </div>
      )}

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 gap-3">
        {displayRewards.map((reward) => {
          const isUnlocked = reward.level <= currentLevel
          const isNext = reward.level === currentLevel + 1
          
          return (
            <div
              key={reward.id}
              className={`p-3 rounded-lg border transition-all duration-300 ${
                isUnlocked 
                  ? `${getTypeBg(reward.type)} border-opacity-50` 
                  : 'bg-gray-800/50 border-gray-700 opacity-60'
              } ${isNext ? 'ring-2 ring-yellow-400/30' : ''}`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isUnlocked 
                    ? getTypeColor(reward.type).replace('text-', 'bg-').replace('-400', '-400/20')
                    : 'bg-gray-700 text-gray-500'
                }`}>
                  {reward.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className={`font-semibold ${
                      isUnlocked ? 'text-white' : 'text-gray-500'
                    }`}>
                      {reward.title}
                    </h4>
                    {isUnlocked && (
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    )}
                    {isNext && (
                      <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                    )}
                  </div>
                  <p className={`text-sm ${
                    isUnlocked ? 'text-gray-300' : 'text-gray-600'
                  }`}>
                    {reward.description}
                  </p>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-bold ${
                    isUnlocked ? getTypeColor(reward.type) : 'text-gray-600'
                  }`}>
                    Level {reward.level}
                  </div>
                  {isUnlocked && (
                    <div className="text-xs text-green-400">Unlocked</div>
                  )}
                  {isNext && (
                    <div className="text-xs text-yellow-400">Next</div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Progress Summary */}
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Rewards Progress</span>
          <span className="text-sm font-bold text-white">
            {unlockedRewards.length} / {vipRewards.length}
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div 
            className="h-2 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full transition-all duration-500"
            style={{ width: `${(unlockedRewards.length / vipRewards.length) * 100}%` }}
          ></div>
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {vipRewards.length - unlockedRewards.length} more rewards to unlock
        </p>
      </div>
    </div>
  )
}
