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
    
    const objects = await client.getOwnedObjects({
      owner: userAddress,
      filter: {
        StructType: `${PACKAGE_ID}::profile::RewardBox`,
      },
      options: {
        showContent: true,
      },
    });

    const boxes: RewardBox[] = objects.data
      .map((obj: any) => {
        const fields = obj.data?.content?.fields;
        return {
          id: obj.data?.objectId || '',
          owner: fields?.owner || '',
          is_opened: fields?.is_opened || false,
          xp_reward: parseInt(fields?.xp_reward || '0'),
          minted_at: parseInt(fields?.minted_at || '0'),
        };
      })
      .filter(box => !box.is_opened); // Only unopened boxes

    console.log('✅ Found unopened RewardBoxes:', boxes.length);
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

  if (!txResult.events) {
    return result;
  }

  for (const event of txResult.events) {
    console.log('🔍 Processing event:', event);
    
    // RewardOpened event
    if (event.type.includes('::profile::RewardOpened')) {
      const eventData = event.parsedJson as any;
      result.xp_earned = parseInt(eventData.xp_earned || '0');
      console.log('✅ XP Earned:', result.xp_earned);
    }
    
    // SlotNFTRewarded event
    if (event.type.includes('::profile::SlotNFTRewarded')) {
      result.slot_nft_rewarded = true;
      console.log('🎉 SlotNFT Rewarded!');
    }
  }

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
  const allBoxes = await getAllRewardBoxes(userAddress);
  const unopenedBoxes = allBoxes.filter(box => !box.is_opened);
  const openedBoxes = allBoxes.filter(box => box.is_opened);
  
  const totalXPEarned = openedBoxes.reduce((sum, box) => sum + box.xp_reward, 0);

  return {
    totalBoxes: allBoxes.length,
    unopenedBoxes: unopenedBoxes.length,
    openedBoxes: openedBoxes.length,
    totalXPEarned,
    hasUnopened: unopenedBoxes.length > 0,
  };
}

export default {
  getUnopenedRewardBoxes,
  getAllRewardBoxes,
  mintRewardBox,
  openRewardBox,
  canClaimReward,
  getRewardStats,
};

