import { useState, useEffect } from 'react'
import { Gift, Sparkles, X, Star, Zap } from 'lucide-react'
import { useCurrentWallet, useSignAndExecuteTransaction } from '@mysten/dapp-kit'
import { Transaction } from '@mysten/sui/transactions'
import rewardBoxService from '../services/rewardBoxService'
import { profileService } from '../services/profileService'

interface RewardBoxProps {
  profileId: string;
  currentXP: number;
  onXPUpdate: (newXP: number) => void;
}

export default function RewardBox({ profileId, currentXP, onXPUpdate }: RewardBoxProps) {
  const { currentWallet } = useCurrentWallet()
  const { mutate: signAndExecuteTransaction } = useSignAndExecuteTransaction()
  const address = currentWallet?.accounts?.[0]?.address || null

  const [isOpening, setIsOpening] = useState(false)
  const [isMinting, setIsMinting] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [rewardResult, setRewardResult] = useState<any>(null)
  const [unopenedBoxes, setUnopenedBoxes] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    if (address) {
      loadRewardStats()
    }
  }, [address])

  const loadRewardStats = async () => {
    if (!address) return

    try {
      const boxes = await rewardBoxService.getUnopenedRewardBoxes(address)
      setUnopenedBoxes(boxes)
      
      const stats = await rewardBoxService.getRewardStats(address)
      setStats(stats)
      
      console.log('🎁 Reward stats:', stats)
    } catch (error) {
      console.error('Error loading reward stats:', error)
    }
  }

  const executeTransaction = async (txb: any): Promise<any> => {
    return new Promise(async (resolve, reject) => {
      try {
        if (address) {
          txb.setSender(address);
        }
        
        const bytes = await txb.build({ client: profileService.getClient() });
        const transaction = Transaction.from(bytes);
        
        signAndExecuteTransaction(
          { transaction },
          {
            onSuccess: async (result) => {
              console.log('✅ Transaction success:', result);
              
              // Fetch full transaction details with retry logic
              const fetchWithRetry = async (retries = 5, delay = 1000) => {
                for (let i = 0; i < retries; i++) {
                  try {
                    console.log(`🔄 Attempt ${i + 1}/${retries} to fetch transaction details...`);
                    const txDetails = await profileService.getClient().getTransactionBlock({
                      digest: result.digest,
                      options: {
                        showObjectChanges: true,
                        showEffects: true,
                        showEvents: true,
                      }
                    });
                    
                    // Check if we got events
                    if (txDetails.events && txDetails.events.length > 0) {
                      console.log('✅ Got events:', txDetails.events);
                      return txDetails;
                    } else {
                      console.warn(`⚠️ No events yet on attempt ${i + 1}`);
                    }
                  } catch (error: any) {
                    console.warn(`⚠️ Attempt ${i + 1} failed:`, error.message);
                  }
                  
                  // Wait before retry (except on last attempt)
                  if (i < retries - 1) {
                    await new Promise(resolve => setTimeout(resolve, delay));
                  }
                }
                
                console.warn('⚠️ Could not fetch transaction details after retries. Using basic result.');
                return result;
              };

              try {
                const txDetails = await fetchWithRetry();
                resolve(txDetails as any);
              } catch (error) {
                console.warn('⚠️ Error in transaction details fetch, using basic result:', error);
                resolve(result as any);
              }
            },
            onError: (error) => {
              console.error('❌ Transaction error:', error);
              reject(error);
            }
          }
        );
      } catch (error) {
        reject(error);
      }
    })
  }

  const handleMintBox = async () => {
    setIsMinting(true)
    
    try {
      await rewardBoxService.mintRewardBox(executeTransaction)
      console.log('✅ Box minted!')
      
      // Reload stats
      setTimeout(() => {
        loadRewardStats()
      }, 2000)
    } catch (error: any) {
      console.error('Error minting box:', error)
      alert('Failed to mint RewardBox: ' + error.message)
    } finally {
      setIsMinting(false)
    }
  }

  const handleOpenBox = async () => {
    if (unopenedBoxes.length === 0) {
      // No box available, mint one first
      await handleMintBox()
      return
    }

    const box = unopenedBoxes[0]
    setIsOpening(true)
    
    try {
      const result = await rewardBoxService.openRewardBox(
        box.id,
        profileId,
        executeTransaction
      )
      
      console.log('✅ Reward result:', result)
      setRewardResult(result)
      setShowResult(true)
      
      // Update XP
      if (result.xp_earned > 0) {
        onXPUpdate(currentXP + result.xp_earned)
      }
      
      // Reload stats after opening
      setTimeout(() => {
        loadRewardStats()
      }, 2000)
    } catch (error: any) {
      console.error('Error opening box:', error)
      
      // Check for daily limit error
      if (error.message && error.message.includes('4')) {
        alert('⏰ Daily Limit Reached!\n\nYou can only open one RewardBox per day.\nPlease come back in 24 hours! 🎁')
      } else {
        alert('Failed to open RewardBox: ' + error.message)
      }
    } finally {
      setIsOpening(false)
    }
  }

  return (
    <>
      {/* Reward Box Button */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center">
              <Gift className="w-5 h-5 text-[#0E0E10]" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#E5E5E5]">Reward Box</h3>
              <p className="text-sm text-[#9CA3AF]">
                {unopenedBoxes.length > 0 
                  ? `${unopenedBoxes.length} box${unopenedBoxes.length > 1 ? 'es' : ''} ready to open!`
                  : 'Claim your daily reward'
                }
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-2xl font-bold gradient-text">{currentXP} XP</div>
            <div className="text-xs text-[#9CA3AF]">Total Experience</div>
          </div>
        </div>

        <button
          onClick={handleOpenBox}
          disabled={isOpening || isMinting}
          className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {isOpening ? (
            <>
              <div className="w-5 h-5 border-2 border-[#0E0E10] border-t-transparent rounded-full animate-spin"></div>
              <span>Opening Box...</span>
            </>
          ) : isMinting ? (
            <>
              <div className="w-5 h-5 border-2 border-[#0E0E10] border-t-transparent rounded-full animate-spin"></div>
              <span>Minting Box...</span>
            </>
          ) : (
            <>
              <Gift className="w-5 h-5" />
              <span>{unopenedBoxes.length > 0 ? 'Open Reward Box' : 'Claim New Box'}</span>
            </>
          )}
        </button>

        {stats && (
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="p-2 bg-[#1F1F23] rounded-lg">
              <div className="text-sm font-bold text-[#D4AF37]">{stats.totalBoxes}</div>
              <div className="text-xs text-[#9CA3AF]">Total</div>
            </div>
            <div className="p-2 bg-[#1F1F23] rounded-lg">
              <div className="text-sm font-bold text-[#10B981]">{stats.openedBoxes}</div>
              <div className="text-xs text-[#9CA3AF]">Opened</div>
            </div>
            <div className="p-2 bg-[#1F1F23] rounded-lg">
              <div className="text-sm font-bold text-[#6366F1]">{stats.unopenedBoxes}</div>
              <div className="text-xs text-[#9CA3AF]">Pending</div>
            </div>
          </div>
        )}
      </div>

      {/* Reward Result Modal */}
      {showResult && rewardResult && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="card max-w-md w-full p-8 text-center relative">
            <button
              onClick={() => setShowResult(false)}
              className="absolute top-4 right-4 text-[#9CA3AF] hover:text-[#E5E5E5]"
            >
              <X className="w-5 h-5" />
            </button>

            {rewardResult.slot_nft_rewarded ? (
              <>
                {/* SlotNFT Reward */}
                <div className="mb-6">
                  <div className="w-24 h-24 bg-gradient-to-r from-[#D4AF37] to-[#FFD369] rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <Sparkles className="w-12 h-12 text-[#0E0E10]" />
                  </div>
                  <h2 className="text-3xl font-bold gradient-text mb-2">🎉 JACKPOT!</h2>
                  <p className="text-xl text-[#E5E5E5] mb-4">You won a SlotNFT!</p>
                  <div className="p-4 bg-gradient-to-r from-[#D4AF37]/20 to-[#FFD369]/20 rounded-lg border border-[#D4AF37]/30">
                    <p className="text-[#D4AF37] font-semibold">+ 1 Extra Link Slot</p>
                    <p className="text-sm text-[#9CA3AF] mt-1">Plus {rewardResult.xp_earned} XP</p>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Regular XP Reward */}
                <div className="mb-6">
                  <div className="w-24 h-24 bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] rounded-full flex items-center justify-center mx-auto mb-4">
                    <Star className="w-12 h-12 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-[#E5E5E5] mb-2">Reward Claimed!</h2>
                  <div className="text-5xl font-bold gradient-text mb-2">+{rewardResult.xp_earned} XP</div>
                  <p className="text-[#9CA3AF]">
                    {rewardResult.xp_earned >= 71 ? '🔥 Legendary!' :
                     rewardResult.xp_earned >= 31 ? '⭐ Rare!' :
                     '✨ Common'}
                  </p>
                </div>
              </>
            )}

            <button
              onClick={() => setShowResult(false)}
              className="btn-primary w-full"
            >
              Awesome!
            </button>
          </div>
        </div>
      )}
    </>
  )
}

