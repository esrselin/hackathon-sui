/**
 * Reward Box Service
 * 
 * Manages RewardBox NFT operations:
 * - Mint reward boxes
 * - Open boxes to claim XP
 * - Track rewards and prizes
 */

import { SuiClient } from '@mysten/sui.js/client';
import { TransactionBlock } from '@mysten/sui.js/transactions';
import { getFullnodeUrl } from '@mysten/sui.js/client';

const PACKAGE_ID = import.meta.env.VITE_PACKAGE_ID || '0x746bc5cffe7a2d259b280b228520872848e99fe04b27322ed015e611fc41b4f7';
const client = new SuiClient({ url: getFullnodeUrl('testnet') });

export interface RewardBox {
  id: string;
  owner: string;
  is_opened: boolean;
  xp_reward: number;
  minted_at: number;
}

export interface RewardResult {
  xp_earned: number;
  slot_nft_rewarded: boolean;
  total_xp: number;
}

/**
 * Get user's unopened RewardBoxes
 * @param userAddress User's Sui address
 * @returns Array of unopened RewardBoxes
 */
export async function getUnopenedRewardBoxes(userAddress: string): Promise<RewardBox[]> {
  try {
    console.log('🎁 Fetching RewardBoxes for:', userAddress);
    console.log('🎁 Current Package ID:', PACKAGE_ID);
    
    const objects = await client.getOwnedObjects({
      owner: userAddress,
      filter: {
        StructType: `${PACKAGE_ID}::profile::RewardBox`,
      },
      options: {
        showContent: true,
        showType: true,
      },
    });

    const boxes: RewardBox[] = objects.data
      .map((obj: any) => {
        const fields = obj.data?.content?.fields;
        const objectType = obj.data?.type;
        
        // Check if this box is from the current package
        const isCurrentPackage = objectType && objectType.includes(PACKAGE_ID);
        
        if (!isCurrentPackage) {
          console.log(`⚠️ Skipping box from old package: ${obj.data?.objectId}`);
          return null;
        }
        
        return {
          id: obj.data?.objectId || '',
          owner: fields?.owner || '',
          is_opened: fields?.is_opened || false,
          xp_reward: parseInt(fields?.xp_reward || '0'),
          minted_at: parseInt(fields?.minted_at || '0'),
        };
      })
      .filter(box => box !== null && !box.is_opened); // Only unopened boxes from current package

    console.log('✅ Found unopened RewardBoxes from current package:', boxes.length);
    return boxes;
  } catch (error) {
    console.error('❌ Error fetching RewardBoxes:', error);
    return [];
  }
}

/**
 * Get all user's RewardBoxes (opened and unopened)
 * @param userAddress User's Sui address
 * @returns Array of all RewardBoxes
 */
export async function getAllRewardBoxes(userAddress: string): Promise<RewardBox[]> {
  try {
    const objects = await client.getOwnedObjects({
      owner: userAddress,
      filter: {
        StructType: `${PACKAGE_ID}::profile::RewardBox`,
      },
      options: {
        showContent: true,
      },
    });

    const boxes: RewardBox[] = objects.data.map((obj: any) => {
      const fields = obj.data?.content?.fields;
      return {
        id: obj.data?.objectId || '',
        owner: fields?.owner || '',
        is_opened: fields?.is_opened || false,
        xp_reward: parseInt(fields?.xp_reward || '0'),
        minted_at: parseInt(fields?.minted_at || '0'),
      };
    });

    return boxes;
  } catch (error) {
    console.error('❌ Error fetching all RewardBoxes:', error);
    return [];
  }
}

/**
 * Mint a new RewardBox
 * @param signAndExecuteTransaction Function to sign and execute transaction
 * @returns Transaction result
 */
export async function mintRewardBox(
  signAndExecuteTransaction: (transaction: any) => Promise<any>
): Promise<any> {
  try {
    console.log('🎁 Minting RewardBox...');
    
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${PACKAGE_ID}::profile::mint_reward_box`,
      arguments: [],
    });

    console.log('📝 Executing mint transaction...');
    const result = await signAndExecuteTransaction(txb);
    
    console.log('✅ RewardBox minted successfully:', result);
    return result;
  } catch (error) {
    console.error('❌ Error minting RewardBox:', error);
    throw error;
  }
}

/**
 * Open a RewardBox and claim rewards
 * @param boxId RewardBox object ID
 * @param profileId User's Profile object ID
 * @param signAndExecuteTransaction Function to sign and execute transaction
 * @returns Reward result with XP and prizes
 */
export async function openRewardBox(
  boxId: string,
  profileId: string,
  signAndExecuteTransaction: (transaction: any) => Promise<any>
): Promise<RewardResult> {
  try {
    console.log('🎁 Opening RewardBox:', boxId);
    console.log('📋 Profile ID:', profileId);
    
    const txb = new TransactionBlock();
    
    txb.moveCall({
      target: `${PACKAGE_ID}::profile::open_reward_box`,
      arguments: [
        txb.object(boxId),      // RewardBox
        txb.object(profileId),  // Profile
      ],
    });

    console.log('📝 Executing open transaction...');
    const result = await signAndExecuteTransaction(txb);
    
    console.log('✅ RewardBox opened successfully:', result);
    
    // Parse events to get rewards
    const xpEarned = parseRewardEvents(result);
    
    return xpEarned;
  } catch (error) {
    console.error('❌ Error opening RewardBox:', error);
    throw error;
  }
}

/**
 * Parse transaction events to extract reward information
 * @param txResult Transaction result
 * @returns Reward details
 */
function parseRewardEvents(txResult: any): RewardResult {
  const result: RewardResult = {
    xp_earned: 0,
    slot_nft_rewarded: false,
    total_xp: 0,
  };

  console.log('🔍 Full transaction result:', JSON.stringify(txResult, null, 2));

  if (!txResult.events) {
    console.warn('⚠️ No events found in transaction result');
    return result;
  }

  console.log('📋 Events array:', txResult.events);

  for (const event of txResult.events) {
    console.log('🔍 Processing event:', JSON.stringify(event, null, 2));
    
    // RewardOpened event
    if (event.type.includes('::profile::RewardOpened')) {
      const eventData = event.parsedJson as any;
      console.log('📦 Event data:', eventData);
      
      // Try multiple ways to extract xp_earned
      const xpValue = eventData.xp_earned || eventData.xp || eventData.amount || 0;
      
      // Handle both string and number types
      if (typeof xpValue === 'string') {
        result.xp_earned = parseInt(xpValue);
      } else if (typeof xpValue === 'number') {
        result.xp_earned = xpValue;
      } else {
        console.warn('⚠️ Could not parse XP value:', xpValue);
      }
      
      console.log('✅ XP Earned:', result.xp_earned);
    }
    
    // SlotNFTRewarded event
    if (event.type.includes('::profile::SlotNFTRewarded')) {
      result.slot_nft_rewarded = true;
      console.log('🎉 SlotNFT Rewarded!');
    }
  }

  console.log('🎁 Final reward result:', result);
  return result;
}

/**
 * Check if user can claim a reward box
 * @param userAddress User's Sui address
 * @returns true if user has unopened boxes or can mint one
 */
export async function canClaimReward(userAddress: string): Promise<boolean> {
  const unopenedBoxes = await getUnopenedRewardBoxes(userAddress);
  return unopenedBoxes.length > 0 || true; // Always can mint new box
}

/**
 * Get reward statistics
 * @param userAddress User's Sui address
 * @returns Reward statistics
 */
export async function getRewardStats(userAddress: string) {
  try {
    // Get unopened boxes
    const unopenedBoxes = await getUnopenedRewardBoxes(userAddress);
    
    // Query RewardOpened events to count opened boxes
    // Since opened boxes are deleted, we need to count them via events
    const events = await client.queryEvents({
      query: {
        MoveEventType: `${PACKAGE_ID}::profile::RewardOpened`,
      },
    });
    
    console.log('📊 All RewardOpened events:', events);
    
    // Filter events for this user
    const userEvents = events.data.filter((event: any) => {
      const eventData = event.parsedJson as any;
      return eventData.owner === userAddress;
    });
    
    console.log(`📊 User's RewardOpened events (${userAddress}):`, userEvents.length);
    
    // Calculate total XP earned from events
    const totalXPEarned = userEvents.reduce((sum: number, event: any) => {
      const eventData = event.parsedJson as any;
      const xp = typeof eventData.xp_earned === 'string' 
        ? parseInt(eventData.xp_earned) 
        : (eventData.xp_earned || 0);
      return sum + xp;
    }, 0);
    
    const openedCount = userEvents.length;
    const unopenedCount = unopenedBoxes.length;
    const totalCount = openedCount + unopenedCount;

    return {
      totalBoxes: totalCount,
      unopenedBoxes: unopenedCount,
      openedBoxes: openedCount,
      totalXPEarned,
      hasUnopened: unopenedCount > 0,
    };
  } catch (error) {
    console.error('❌ Error getting reward stats:', error);
    
    // Fallback to basic stats
    const unopenedBoxes = await getUnopenedRewardBoxes(userAddress);
    return {
      totalBoxes: unopenedBoxes.length,
      unopenedBoxes: unopenedBoxes.length,
      openedBoxes: 0,
      totalXPEarned: 0,
      hasUnopened: unopenedBoxes.length > 0,
    };
  }
}

export default {
  getUnopenedRewardBoxes,
  getAllRewardBoxes,
  mintRewardBox,
  openRewardBox,
  canClaimReward,
  getRewardStats,
};

